import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";

export class CommunityService {
  async getStats() {
    const [totalMembers, verifiedSellers, regions, newThisMonth] =
      await Promise.all([
        prisma.user.count(),
        prisma.farmer.count({ where: { isVerified: true } }),
        prisma.farmer
          .groupBy({ by: ["region"], _count: true })
          .then((r) => r.length),
        prisma.user.count({
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        }),
      ]);

    return {
      totalMembers,
      verifiedSellers,
      regionsCovered: regions,
      newThisMonth,
    };
  }

  async getTopFarmers(limit: number = 10) {
    const farmers = await prisma.farmer.findMany({
      orderBy: { rating: "desc" },
      take: limit,
      include: {
        user: {
          select: {
            avatar: true,
            _count: { select: { forumPosts: true } },
          },
        },
        _count: { select: { products: true } },
      },
    });

    return farmers.map((f) => ({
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
      postCount: f.user._count.forumPosts,
      salesCount: f._count.products,
      rating: f.rating,
      isVerified: f.isVerified,
      bio: f.bio,
    }));
  }

  async getRegions() {
    const regions = await prisma.farmer.groupBy({
      by: ["region"],
      _count: true,
      orderBy: { _count: { region: "desc" } },
    });

    const icons: Record<string, string> = {
      "Jawa Barat": "🏔️",
      "Jawa Timur": "🌾",
      "Jawa Tengah": "🏯",
      "DKI Jakarta": "🏙️",
      Bali: "🌺",
      "Sumatera Utara": "🌋",
      "Sulawesi Selatan": "🏝️",
    };

    return regions.map((r) => ({
      name: r.region,
      farmerCount: r._count,
      icon: icons[r.region] || "🍄",
    }));
  }

  async getRecentMembers(limit: number = 10) {
    const members = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        fullName: true,
        avatar: true,
        createdAt: true,
      },
    });

    return members.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      avatar:
        m.avatar ||
        m.fullName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
      createdAt: m.createdAt,
    }));
  }
}

export const communityService = new CommunityService();
