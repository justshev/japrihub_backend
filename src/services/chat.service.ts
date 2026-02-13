import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/helpers";
import { getSkip, buildPagination } from "../utils/pagination";

export class ChatService {
  async getConversations(userId: string) {
    const participations = await prisma.conversationParticipant.findMany({
      where: { userId },
      include: {
        conversation: {
          include: {
            participants: {
              where: { userId: { not: userId } },
              include: {
                user: {
                  select: {
                    id: true,
                    fullName: true,
                    avatar: true,
                    farmer: { select: { isVerified: true } },
                  },
                },
              },
            },
            messages: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { content: true, createdAt: true, senderId: true },
            },
          },
        },
      },
      orderBy: { conversation: { updatedAt: "desc" } },
    });

    return participations.map((p) => {
      const otherParticipant = p.conversation.participants[0];
      const lastMessage = p.conversation.messages[0];

      return {
        id: p.conversationId,
        lastMessage: lastMessage
          ? {
              content: lastMessage.content,
              createdAt: lastMessage.createdAt,
              senderId: lastMessage.senderId,
            }
          : null,
        unreadCount: p.unreadCount,
        participant: otherParticipant
          ? {
              id: otherParticipant.user.id,
              fullName: otherParticipant.user.fullName,
              avatar:
                otherParticipant.user.avatar ||
                otherParticipant.user.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2),
              isVerified: otherParticipant.user.farmer?.isVerified || false,
            }
          : null,
      };
    });
  }

  async createOrGet(userId: string, participantId: string, productId?: string) {
    // Check if conversation already exists between these two users
    const existing = await prisma.conversation.findFirst({
      where: {
        participants: {
          every: {
            userId: { in: [userId, participantId] },
          },
        },
        ...(productId ? { productId } : {}),
      },
      include: { participants: true },
    });

    if (existing && existing.participants.length === 2) {
      return { id: existing.id, isNew: false };
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        productId,
        participants: {
          create: [{ userId }, { userId: participantId }],
        },
      },
    });

    return { id: conversation.id, isNew: true };
  }

  async getMessages(
    conversationId: string,
    userId: string,
    page: number,
    limit: number,
  ) {
    // Verify participant
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant)
      throw new AppError(403, "FORBIDDEN", "Bukan peserta conversation ini");

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        select: {
          id: true,
          senderId: true,
          content: true,
          type: true,
          metadata: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    return {
      messages: messages.reverse(),
      pagination: buildPagination(page, limit, total),
    };
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    data: { content: string; type?: string; metadata?: any },
  ) {
    // Verify participant
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: senderId } },
    });
    if (!participant)
      throw new AppError(403, "FORBIDDEN", "Bukan peserta conversation ini");

    const message = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const msg = await tx.message.create({
          data: {
            conversationId,
            senderId,
            content: data.content,
            type: data.type || "text",
            metadata: data.metadata || undefined,
          },
        });

        // Update conversation timestamp
        await tx.conversation.update({
          where: { id: conversationId },
          data: { updatedAt: new Date() },
        });

        // Increment unread count for other participants
        await tx.conversationParticipant.updateMany({
          where: { conversationId, userId: { not: senderId } },
          data: { unreadCount: { increment: 1 } },
        });

        return msg;
      },
    );

    return message;
  }

  async markAsRead(conversationId: string, userId: string) {
    await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { unreadCount: 0, lastReadAt: new Date() },
    });
    return { unreadCount: 0 };
  }
}

export const chatService = new ChatService();
