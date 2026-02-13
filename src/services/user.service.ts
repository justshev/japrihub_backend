import prisma from "../config/prisma";
import { AppError } from "../utils/helpers";

export class UserService {
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        farmer: {
          select: {
            id: true,
            specialty: true,
            isVerified: true,
          },
        },
      },
    });

    if (!user) throw new AppError(404, "NOT_FOUND", "User tidak ditemukan");
    return user;
  }

  async updateMe(
    userId: string,
    data: { fullName?: string; phone?: string; avatar?: string },
  ) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });
    return user;
  }

  async getPublicProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        avatar: true,
        isFarmer: true,
        createdAt: true,
      },
    });

    if (!user) throw new AppError(404, "NOT_FOUND", "User tidak ditemukan");

    const stats = await prisma.forumPost.count({ where: { authorId: userId } });

    return {
      ...user,
      stats: {
        forumPosts: stats,
        reputation: stats * 50, // Simple reputation calc
      },
    };
  }
}

export const userService = new UserService();
