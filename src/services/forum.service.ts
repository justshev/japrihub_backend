import prisma from "../config/prisma";
import { Prisma } from "@prisma/client";
import { AppError } from "../utils/helpers";
import { getSkip, buildPagination } from "../utils/pagination";

export class ForumService {
  async listPosts(query: {
    search?: string;
    category?: string;
    sort?: string;
    tag?: string;
    page: number;
    limit: number;
  }) {
    const { search, category, sort, tag, page, limit } = query;

    const where: Prisma.ForumPostWhereInput = { isDraft: false };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category && category !== "all") {
      where.category = category;
    }

    if (tag) {
      where.tags = { some: { name: { equals: tag, mode: "insensitive" } } };
    }

    let orderBy: Prisma.ForumPostOrderByWithRelationInput = {
      createdAt: "desc",
    };
    if (sort === "popular") orderBy = { likeCount: "desc" };
    else if (sort === "unanswered") {
      where.replyCount = 0;
      orderBy = { createdAt: "desc" };
    }

    const [posts, total] = await Promise.all([
      prisma.forumPost.findMany({
        where,
        select: {
          id: true,
          title: true,
          excerpt: true,
          category: true,
          isHot: true,
          likeCount: true,
          viewCount: true,
          replyCount: true,
          createdAt: true,
          author: { select: { id: true, fullName: true, avatar: true } },
          tags: { select: { name: true } },
        },
        orderBy,
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.forumPost.count({ where }),
    ]);

    return {
      posts: posts.map((p) => ({
        ...p,
        author: {
          ...p.author,
          avatar:
            p.author.avatar ||
            p.author.fullName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2),
        },
        tags: p.tags.map((t) => t.name),
      })),
      pagination: buildPagination(page, limit, total),
    };
  }

  async getPostById(id: string, userId?: string) {
    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            createdAt: true,
            _count: { select: { forumPosts: true } },
          },
        },
        tags: { select: { name: true } },
        images: { orderBy: { order: "asc" } },
      },
    });

    if (!post) throw new AppError(404, "NOT_FOUND", "Post tidak ditemukan");

    // Increment view count
    await prisma.forumPost.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Check if user liked/bookmarked
    let isLiked = false;
    let isBookmarked = false;
    if (userId) {
      const [like, bookmark] = await Promise.all([
        prisma.postLike.findUnique({
          where: { postId_userId: { postId: id, userId } },
        }),
        prisma.bookmark.findUnique({
          where: { postId_userId: { postId: id, userId } },
        }),
      ]);
      isLiked = !!like;
      isBookmarked = !!bookmark;
    }

    // Related posts (same category)
    const relatedPosts = await prisma.forumPost.findMany({
      where: { category: post.category, id: { not: id }, isDraft: false },
      select: {
        id: true,
        title: true,
        replyCount: true,
        createdAt: true,
        author: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return {
      ...post,
      viewCount: post.viewCount + 1,
      author: {
        id: post.author.id,
        fullName: post.author.fullName,
        avatar:
          post.author.avatar ||
          post.author.fullName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
        postCount: post.author._count.forumPosts,
        memberSince: post.author.createdAt,
      },
      tags: post.tags.map((t) => t.name),
      isLiked,
      isBookmarked,
      relatedPosts: relatedPosts.map((rp) => ({
        id: rp.id,
        title: rp.title,
        author: rp.author.fullName,
        replyCount: rp.replyCount,
        createdAt: rp.createdAt,
      })),
    };
  }

  async createPost(authorId: string, data: any) {
    const { tags, images, ...postData } = data;

    // Auto-generate excerpt
    if (!postData.excerpt && postData.content) {
      postData.excerpt =
        postData.content.replace(/[#*_\[\]]/g, "").slice(0, 200) + "...";
    }

    const post = await prisma.forumPost.create({
      data: {
        authorId,
        ...postData,
        tags: tags
          ? { create: tags.map((name: string) => ({ name })) }
          : undefined,
        images: images
          ? {
              create: images.map((url: string, i: number) => ({
                url,
                order: i,
              })),
            }
          : undefined,
      },
      include: {
        author: { select: { id: true, fullName: true, avatar: true } },
        tags: { select: { name: true } },
        images: true,
      },
    });

    return post;
  }

  async updatePost(postId: string, userId: string, data: any) {
    const post = await prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post) throw new AppError(404, "NOT_FOUND", "Post tidak ditemukan");
    if (post.authorId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    const { tags, images, ...postData } = data;

    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (tags) {
        await tx.postTag.deleteMany({ where: { postId } });
        await tx.postTag.createMany({
          data: tags.map((name: string) => ({ postId, name })),
        });
      }
      if (images) {
        await tx.postImage.deleteMany({ where: { postId } });
        await tx.postImage.createMany({
          data: images.map((url: string, i: number) => ({
            postId,
            url,
            order: i,
          })),
        });
      }
      return tx.forumPost.update({
        where: { id: postId },
        data: postData,
        include: {
          author: { select: { id: true, fullName: true, avatar: true } },
          tags: { select: { name: true } },
          images: true,
        },
      });
    });
  }

  async deletePost(postId: string, userId: string) {
    const post = await prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post) throw new AppError(404, "NOT_FOUND", "Post tidak ditemukan");
    if (post.authorId !== userId)
      throw new AppError(403, "FORBIDDEN", "Tidak memiliki akses");

    await prisma.forumPost.delete({ where: { id: postId } });
  }

  async toggleLike(postId: string, userId: string) {
    const existing = await prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.postLike.delete({ where: { id: existing.id } }),
        prisma.forumPost.update({
          where: { id: postId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);
      const post = await prisma.forumPost.findUnique({
        where: { id: postId },
        select: { likeCount: true },
      });
      return { isLiked: false, likeCount: post!.likeCount };
    } else {
      await prisma.$transaction([
        prisma.postLike.create({ data: { postId, userId } }),
        prisma.forumPost.update({
          where: { id: postId },
          data: { likeCount: { increment: 1 } },
        }),
      ]);
      const post = await prisma.forumPost.findUnique({
        where: { id: postId },
        select: { likeCount: true },
      });
      return { isLiked: true, likeCount: post!.likeCount };
    }
  }

  async toggleBookmark(postId: string, userId: string) {
    const existing = await prisma.bookmark.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return { isBookmarked: false };
    } else {
      await prisma.bookmark.create({ data: { postId, userId } });
      return { isBookmarked: true };
    }
  }

  // Comments
  async getComments(postId: string, page: number, limit: number) {
    const where = { postId, parentId: null }; // Only top-level

    const [comments, total] = await Promise.all([
      prisma.forumComment.findMany({
        where,
        include: {
          author: { select: { id: true, fullName: true, avatar: true } },
          replies: {
            include: {
              author: { select: { id: true, fullName: true, avatar: true } },
            },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "asc" },
        skip: getSkip(page, limit),
        take: limit,
      }),
      prisma.forumComment.count({ where }),
    ]);

    // Get post author to mark "isPostAuthor"
    const post = await prisma.forumPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    const formatAuthor = (author: any) => ({
      ...author,
      avatar:
        author.avatar ||
        author.fullName
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
      isPostAuthor: author.id === post?.authorId,
    });

    return {
      comments: comments.map((c) => ({
        id: c.id,
        content: c.content,
        isBestAnswer: c.isBestAnswer,
        likeCount: c.likeCount,
        createdAt: c.createdAt,
        author: formatAuthor(c.author),
        replies: c.replies.map((r) => ({
          id: r.id,
          content: r.content,
          likeCount: r.likeCount,
          createdAt: r.createdAt,
          author: formatAuthor(r.author),
        })),
      })),
      pagination: buildPagination(page, limit, total),
    };
  }

  async createComment(
    postId: string,
    authorId: string,
    data: { content: string; parentId?: string },
  ) {
    const post = await prisma.forumPost.findUnique({ where: { id: postId } });
    if (!post) throw new AppError(404, "NOT_FOUND", "Post tidak ditemukan");

    const comment = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const newComment = await tx.forumComment.create({
          data: {
            postId,
            authorId,
            content: data.content,
            parentId: data.parentId,
          },
          include: {
            author: { select: { id: true, fullName: true, avatar: true } },
          },
        });

        await tx.forumPost.update({
          where: { id: postId },
          data: { replyCount: { increment: 1 } },
        });

        return newComment;
      },
    );

    return comment;
  }

  async toggleCommentLike(commentId: string, userId: string) {
    const existing = await prisma.commentLike.findUnique({
      where: { commentId_userId: { commentId, userId } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.commentLike.delete({ where: { id: existing.id } }),
        prisma.forumComment.update({
          where: { id: commentId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);
      const comment = await prisma.forumComment.findUnique({
        where: { id: commentId },
        select: { likeCount: true },
      });
      return { isLiked: false, likeCount: comment!.likeCount };
    } else {
      await prisma.$transaction([
        prisma.commentLike.create({ data: { commentId, userId } }),
        prisma.forumComment.update({
          where: { id: commentId },
          data: { likeCount: { increment: 1 } },
        }),
      ]);
      const comment = await prisma.forumComment.findUnique({
        where: { id: commentId },
        select: { likeCount: true },
      });
      return { isLiked: true, likeCount: comment!.likeCount };
    }
  }

  async markBestAnswer(commentId: string, userId: string) {
    const comment = await prisma.forumComment.findUnique({
      where: { id: commentId },
      include: { post: { select: { authorId: true } } },
    });

    if (!comment)
      throw new AppError(404, "NOT_FOUND", "Komentar tidak ditemukan");
    if (comment.post.authorId !== userId) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Hanya pembuat post yang bisa menandai best answer",
      );
    }

    // Unmark any existing best answer on this post
    await prisma.forumComment.updateMany({
      where: { postId: comment.postId, isBestAnswer: true },
      data: { isBestAnswer: false },
    });

    return prisma.forumComment.update({
      where: { id: commentId },
      data: { isBestAnswer: true },
    });
  }
}

export const forumService = new ForumService();
