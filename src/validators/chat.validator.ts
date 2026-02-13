import { z } from "zod";

export const createConversationSchema = z.object({
  participantId: z.string().uuid(),
  productId: z.string().uuid().optional(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1),
  type: z.enum(["text", "image", "file", "product_card"]).default("text"),
  metadata: z.any().optional(),
});

export const reportConversationSchema = z.object({
  reason: z.string().min(1),
});
