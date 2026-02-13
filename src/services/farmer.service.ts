import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/helpers";
import { getSkip, buildPagination } from "../utils/pagination";

export class FarmerService {
  async list(query: {
    search?: string;
    category?: string;
    region?: string;
    page: number;
    limit: number;
    sort?: string;
  }) {
    const { search, category, region, page, limit, sort } = query;

    const where: Prisma.FarmerWhereInput = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { specialty: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { region: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category && category !== "all") {
      if (category === "mentor") where.isMentor = true;
      else if (category === "partner") where.isPartner = true;
      else if (category === "verified") where.isVerified = true;
    }

    if (region) {
      where.region = { contains: region, mode: "insensitive" };
    }

    let orderBy: Prisma.FarmerOrderByWithRelationInput = { rating: "desc" };
    if (sort === "newest") orderBy = { createdAt: "desc" };
    else if (sort === "experience") orderBy = { experience: "desc" };
    else if (sort === "students") orderBy = { studentCount: "desc" };

    const [farmers, total] = await Promise.all([
      prisma.farmer.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          city: true,
          region: true,
          specialty: true,
          experience: true,
          rating: true,
          reviewCount: true,
          isVerified: true,
          isMentor: true,
          isPartner: true,
          bio: true,
          studentCount: true,
          user: { select: { avatar: true } },
        },
        orderBy,
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.farmer.count({ where }),
    ]);

    return {
      farmers: farmers.map((f) => ({
        id: f.id,
        fullName: f.fullName,
        avatar:
          f.user.avatar ||
          f.fullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
        location: `${f.city}, ${f.region}`,
        specialty: f.specialty,
        experience: f.experience,
        rating: f.rating,
        reviewCount: f.reviewCount,
        isVerified: f.isVerified,
        isMentor: f.isMentor,
        isPartner: f.isPartner,
        bio: f.bio,
        studentCount: f.studentCount,
      })),
      pagination: buildPagination(page, limit, total),
    };
  }

  async getById(id: string) {
    const farmer = await prisma.farmer.findUnique({
      where: { id },
      include: {
        user: { select: { avatar: true, createdAt: true } },
        skills: { select: { name: true } },
        certifications: true,
        gallery: { orderBy: { order: "asc" } },
        services: true,
      },
    });

    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");

    return {
      id: farmer.id,
      fullName: farmer.fullName,
      email: farmer.email,
      phone: farmer.phone,
      whatsapp: farmer.whatsapp,
      location: `${farmer.city}, ${farmer.region}`,
      address: farmer.address,
      region: farmer.region,
      specialty: farmer.specialty,
      experience: farmer.experience,
      bio: farmer.bio,
      fullBio: farmer.fullBio,
      website: farmer.website,
      farmSize: farmer.farmSize,
      totalHarvest: farmer.totalHarvest,
      isMentor: farmer.isMentor,
      isPartner: farmer.isPartner,
      isConsultant: farmer.isConsultant,
      isVerified: farmer.isVerified,
      rating: farmer.rating,
      reviewCount: farmer.reviewCount,
      studentCount: farmer.studentCount,
      successStories: farmer.successStories,
      lastActiveAt: farmer.lastActiveAt,
      joinedDate: farmer.user.createdAt,
      socialMedia: {
        instagram: farmer.instagram,
        youtube: farmer.youtube,
        facebook: farmer.facebook,
      },
      skills: farmer.skills.map((s) => s.name),
      certifications: farmer.certifications,
      gallery: farmer.gallery,
      services: farmer.services,
    };
  }

  async create(userId: string, data: any) {
    // Check if user already is a farmer
    const existing = await prisma.farmer.findUnique({ where: { userId } });
    if (existing)
      throw new AppError(
        409,
        "CONFLICT",
        "User sudah terdaftar sebagai petani",
      );

    const { skills, certifications, ...farmerData } = data;

    const farmer = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const newFarmer = await tx.farmer.create({
          data: {
            userId,
            ...farmerData,
            skills: skills
              ? { create: skills.map((name: string) => ({ name })) }
              : undefined,
            certifications: certifications
              ? { create: certifications }
              : undefined,
          },
          include: {
            skills: true,
            certifications: true,
          },
        });

        // Update user isFarmer flag
        await tx.user.update({
          where: { id: userId },
          data: { isFarmer: true },
        });

        return newFarmer;
      },
    );

    return farmer;
  }

  async update(farmerId: string, userId: string, data: any) {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");
    if (farmer.userId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    const { skills, certifications, ...farmerData } = data;

    const updated = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        if (skills) {
          await tx.farmerSkill.deleteMany({ where: { farmerId } });
          await tx.farmerSkill.createMany({
            data: skills.map((name: string) => ({ farmerId, name })),
          });
        }

        // Update certifications if provided
        if (certifications) {
          await tx.farmerCertification.deleteMany({ where: { farmerId } });
          await tx.farmerCertification.createMany({
            data: certifications.map((c: any) => ({ farmerId, ...c })),
          });
        }

        return tx.farmer.update({
          where: { id: farmerId },
          data: farmerData,
          include: {
            skills: true,
            certifications: true,
            gallery: true,
            services: true,
          },
        });
      },
    );

    return updated;
  }

  // Farmer Reviews
  async getReviews(farmerId: string, page: number, limit: number) {
    const [reviews, total, avgResult] = await Promise.all([
      prisma.farmerReview.findMany({
        where: { farmerId },
        include: {
          user: { select: { id: true, fullName: true, avatar: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.farmerReview.count({ where: { farmerId } }),
      prisma.farmerReview.aggregate({
        where: { farmerId },
        _avg: { rating: true },
      }),
    ]);

    return {
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        content: r.content,
        createdAt: r.createdAt,
        user: {
          id: r.user.id,
          fullName: r.user.fullName,
          avatar:
            r.user.avatar ||
            r.user.fullName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2),
        },
      })),
      pagination: buildPagination(page, limit, total),
      averageRating: avgResult._avg.rating || 0,
    };
  }

  async createReview(
    farmerId: string,
    userId: string,
    data: { rating: number; content: string },
  ) {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");
    if (farmer.userId === userId)
      throw new AppError(403, "FORBIDDEN", "Tidak bisa review diri sendiri");

    const review = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const newReview = await tx.farmerReview.create({
          data: { farmerId, userId, ...data },
          include: {
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        });

        // Update farmer stats
        const agg = await tx.farmerReview.aggregate({
          where: { farmerId },
          _avg: { rating: true },
          _count: true,
        });
        await tx.farmer.update({
          where: { id: farmerId },
          data: { rating: agg._avg.rating || 0, reviewCount: agg._count },
        });

        return newReview;
      },
    );

    return review;
  }

  // Farmer Services
  async getServices(farmerId: string) {
    return prisma.farmerService.findMany({ where: { farmerId } });
  }

  async createService(farmerId: string, userId: string, data: any) {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");
    if (farmer.userId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    return prisma.farmerService.create({ data: { farmerId, ...data } });
  }

  async updateService(
    farmerId: string,
    serviceId: string,
    userId: string,
    data: any,
  ) {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");
    if (farmer.userId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    return prisma.farmerService.update({ where: { id: serviceId }, data });
  }

  async deleteService(farmerId: string, serviceId: string, userId: string) {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) throw new AppError(404, "NOT_FOUND", "Petani tidak ditemukan");
    if (farmer.userId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    await prisma.farmerService.delete({ where: { id: serviceId } });
  }
}

export const farmerService = new FarmerService();
