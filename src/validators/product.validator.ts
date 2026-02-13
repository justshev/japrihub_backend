import { z } from "zod";

const productCategories = [
  "fresh",
  "spawn",
  "substrate",
  "equipment",
  "processed",
  "other",
] as const;
const productConditions = [
  "fresh",
  "dried",
  "frozen",
  "processed",
  "new",
  "used",
] as const;
const productUnits = [
  "kg",
  "gram",
  "pack",
  "bag",
  "pcs",
  "set",
  "unit",
] as const;

export const createProductSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().min(10),
  category: z.enum(productCategories),
  condition: z.enum(productConditions),
  price: z.number().int().positive(),
  originalPrice: z.number().int().positive().optional(),
  unit: z.enum(productUnits),
  stock: z.number().int().min(1),
  minOrder: z.number().int().min(1).default(1),
  weight: z.number().int().positive().optional(),
  location: z.string().min(1),
  whatsapp: z.string().min(10),
  specifications: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      }),
    )
    .optional(),
  images: z.array(z.string().url()).max(8).optional(),
  isDraft: z.boolean().default(false),
});

export const updateProductSchema = createProductSchema.partial();

export const productReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  content: z.string().min(1),
});
