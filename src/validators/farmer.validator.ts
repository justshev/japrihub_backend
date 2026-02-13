import { z } from "zod";

export const createFarmerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  whatsapp: z.string().min(10),
  region: z.string().min(1),
  city: z.string().min(1),
  address: z.string().optional(),
  specialty: z.string().min(1),
  experience: z.string().min(1),
  bio: z.string().optional(),
  fullBio: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  farmSize: z.string().optional(),
  totalHarvest: z.string().optional(),
  isMentor: z.boolean().default(false),
  isPartner: z.boolean().default(false),
  isConsultant: z.boolean().default(false),
  skills: z.array(z.string()).optional(),
  certifications: z
    .array(
      z.object({
        name: z.string(),
        issuer: z.string(),
        year: z.string(),
      }),
    )
    .optional(),
  instagram: z.string().optional(),
  youtube: z.string().optional(),
  facebook: z.string().optional(),
});

export const updateFarmerSchema = createFarmerSchema.partial();

export const farmerReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  content: z.string().min(10, "Review minimal 10 karakter"),
});

export const farmerServiceSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().int().positive(),
  duration: z.string().optional(),
  isActive: z.boolean().optional(),
  icon: z.string().optional(),
});

export const updateFarmerServiceSchema = farmerServiceSchema.partial();
