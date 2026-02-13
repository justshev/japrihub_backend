import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/helpers";
import { getSkip, buildPagination } from "../utils/pagination";

export class ProductService {
  async list(
    query: {
      search?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      location?: string;
      sort?: string;
      page: number;
      limit: number;
    },
    userId?: string,
  ) {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      location,
      sort,
      page,
      limit,
    } = query;

    const where: Prisma.ProductWhereInput = { isDraft: false, isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category && category !== "all") where.category = category;
    if (minPrice || maxPrice) {
      const priceFilter: Prisma.IntFilter = {};
      if (minPrice) priceFilter.gte = minPrice;
      if (maxPrice) priceFilter.lte = maxPrice;
      where.price = priceFilter;
    }
    if (location) where.location = { contains: location, mode: "insensitive" };

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "cheapest") orderBy = { price: "asc" };
    else if (sort === "expensive") orderBy = { price: "desc" };
    else if (sort === "rating") orderBy = { rating: "desc" };
    else if (sort === "popular") orderBy = { soldCount: "desc" };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          price: true,
          originalPrice: true,
          unit: true,
          rating: true,
          reviewCount: true,
          soldCount: true,
          badge: true,
          location: true,
          seller: { select: { id: true, fullName: true, avatar: true } },
          images: { where: { isMain: true }, take: 1, select: { url: true } },
        },
        orderBy,
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    // Check wishlisted status
    let wishlistedIds: Set<string> = new Set();
    if (userId) {
      const wishlisted = await prisma.wishlist.findMany({
        where: { userId, productId: { in: products.map((p) => p.id) } },
        select: { productId: true },
      });
      wishlistedIds = new Set(wishlisted.map((w) => w.productId));
    }

    return {
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        originalPrice: p.originalPrice,
        unit: `/${p.unit}`,
        rating: p.rating,
        reviewCount: p.reviewCount,
        soldCount: p.soldCount,
        badge: p.badge,
        location: p.location,
        mainImage: p.images[0]?.url || null,
        seller: {
          id: p.seller.id,
          fullName: p.seller.fullName,
          avatar:
            p.seller.avatar ||
            p.seller.fullName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2),
        },
        isWishlisted: wishlistedIds.has(p.id),
      })),
      pagination: buildPagination(page, limit, total),
    };
  }

  async getById(id: string, userId?: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { order: "asc" } },
        specifications: true,
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            createdAt: true,
            farmer: {
              select: {
                isVerified: true,
                rating: true,
                reviewCount: true,
              },
            },
            _count: { select: { products: true } },
          },
        },
      },
    });

    if (!product)
      throw new AppError(404, "NOT_FOUND", "Produk tidak ditemukan");

    let isWishlisted = false;
    if (userId) {
      const wish = await prisma.wishlist.findUnique({
        where: { productId_userId: { productId: id, userId } },
      });
      isWishlisted = !!wish;
    }

    // Related products
    const relatedProducts = await prisma.product.findMany({
      where: {
        category: product.category,
        id: { not: id },
        isDraft: false,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        price: true,
        unit: true,
        rating: true,
        soldCount: true,
        images: { where: { isMain: true }, take: 1, select: { url: true } },
      },
      take: 5,
      orderBy: { soldCount: "desc" },
    });

    return {
      id: product.id,
      name: product.name,
      description: product.description,
      category: product.category,
      condition: product.condition,
      price: product.price,
      originalPrice: product.originalPrice,
      unit: `/${product.unit}`,
      stock: product.stock,
      minOrder: product.minOrder,
      weight: product.weight,
      location: product.location,
      whatsapp: product.whatsapp,
      badge: product.badge,
      rating: product.rating,
      reviewCount: product.reviewCount,
      soldCount: product.soldCount,
      isActive: product.isActive,
      createdAt: product.createdAt,
      images: product.images,
      specifications: product.specifications.map((s) => ({
        label: s.label,
        value: s.value,
      })),
      seller: {
        id: product.seller.id,
        name: product.seller.fullName,
        avatar:
          product.seller.avatar ||
          product.seller.fullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
        location: product.location,
        rating: product.seller.farmer?.rating || 0,
        reviewCount: product.seller.farmer?.reviewCount || 0,
        productCount: product.seller._count.products,
        joinedDate: product.seller.createdAt,
        isVerified: product.seller.farmer?.isVerified || false,
      },
      isWishlisted,
      relatedProducts: relatedProducts.map((rp) => ({
        id: rp.id,
        name: rp.name,
        price: rp.price,
        unit: `/${rp.unit}`,
        rating: rp.rating,
        soldCount: rp.soldCount,
        mainImage: rp.images[0]?.url || null,
      })),
    };
  }

  async create(sellerId: string, data: any) {
    const { specifications, images, ...productData } = data;

    // Check if seller is a farmer
    const user = await prisma.user.findUnique({
      where: { id: sellerId },
      include: { farmer: { select: { id: true } } },
    });

    const product = await prisma.product.create({
      data: {
        sellerId,
        farmerId: user?.farmer?.id || null,
        ...productData,
        specifications: specifications ? { create: specifications } : undefined,
        images: images
          ? {
              create: images.map((url: string, i: number) => ({
                url,
                isMain: i === 0,
                order: i,
              })),
            }
          : undefined,
      },
      include: { images: true, specifications: true },
    });

    return product;
  }

  async update(productId: string, userId: string, data: any) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product)
      throw new AppError(404, "NOT_FOUND", "Produk tidak ditemukan");
    if (product.sellerId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    const { specifications, images, ...productData } = data;

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (specifications) {
        await tx.productSpecification.deleteMany({ where: { productId } });
        await tx.productSpecification.createMany({
          data: specifications.map((s: any) => ({ productId, ...s })),
        });
      }
      if (images) {
        await tx.productImage.deleteMany({ where: { productId } });
        await tx.productImage.createMany({
          data: images.map((url: string, i: number) => ({
            productId,
            url,
            isMain: i === 0,
            order: i,
          })),
        });
      }
      return tx.product.update({
        where: { id: productId },
        data: productData,
        include: { images: true, specifications: true },
      });
    });
  }

  async delete(productId: string, userId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product)
      throw new AppError(404, "NOT_FOUND", "Produk tidak ditemukan");
    if (product.sellerId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    await prisma.product.delete({ where: { id: productId } });
  }

  async toggleWishlist(productId: string, userId: string) {
    const existing = await prisma.wishlist.findUnique({
      where: { productId_userId: { productId, userId } },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return { isWishlisted: false };
    } else {
      await prisma.wishlist.create({ data: { productId, userId } });
      return { isWishlisted: true };
    }
  }

  // Product Reviews
  async getReviews(productId: string, page: number, limit: number) {
    const [reviews, total, avgResult] = await Promise.all([
      prisma.productReview.findMany({
        where: { productId },
        include: {
          user: { select: { id: true, fullName: true, avatar: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.productReview.count({ where: { productId } }),
      prisma.productReview.aggregate({
        where: { productId },
        _avg: { rating: true },
      }),
    ]);

    return {
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        content: r.content,
        helpful: r.helpful,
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
    productId: string,
    userId: string,
    data: { rating: number; content: string },
  ) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product)
      throw new AppError(404, "NOT_FOUND", "Produk tidak ditemukan");
    if (product.sellerId === userId)
      throw new AppError(403, "FORBIDDEN", "Tidak bisa review produk sendiri");

    const review = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const newReview = await tx.productReview.create({
          data: { productId, userId, ...data },
          include: {
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        });

        const agg = await tx.productReview.aggregate({
          where: { productId },
          _avg: { rating: true },
          _count: true,
        });
        await tx.product.update({
          where: { id: productId },
          data: { rating: agg._avg.rating || 0, reviewCount: agg._count },
        });

        return newReview;
      },
    );

    return review;
  }

  async markHelpful(productId: string, reviewId: string) {
    return prisma.productReview.update({
      where: { id: reviewId },
      data: { helpful: { increment: 1 } },
    });
  }
}

export const productService = new ProductService();
