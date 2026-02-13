import { z } from "zod";

const forumCategories = [
  "tips",
  "question",
  "discussion",
  "showcase",
  "problem",
  "news",
] as const;

export const createPostSchema = z.object({
  title: z.string().min(5).max(150),
  content: z.string().min(50, "Konten minimal 50 karakter"),
  category: z.enum(forumCategories),
  tags: z.array(z.string()).max(5).optional(),
  images: z.array(z.string().url()).max(5).optional(),
  isDraft: z.boolean().default(false),
});

export const updatePostSchema = createPostSchema.partial();

export const createCommentSchema = z.object({
  content: z.string().min(1, "Komentar tidak boleh kosong"),
  parentId: z.string().uuid().optional(),
});

export const reportSchema = z.object({
  reason: z.string().min(1, "Alasan wajib diisi"),
});
