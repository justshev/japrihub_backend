import { Response, NextFunction } from "express";
import { forumService } from "../services/forum.service";
import { AuthRequest } from "../types";
import { parsePagination } from "../utils/pagination";

export class ForumController {
  async listPosts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 10);
      const result = await forumService.listPosts({
        search: req.query.search as string,
        category: req.query.category as string,
        sort: req.query.sort as string,
        tag: req.query.tag as string,
        page,
        limit,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getPost(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.getPostById(
        req.params.id as string,
        req.user?.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createPost(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.createPost(req.user!.id, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updatePost(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.updatePost(
        req.params.id as string,
        req.user!.id,
        req.body,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deletePost(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await forumService.deletePost(req.params.id as string, req.user!.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async toggleLike(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.toggleLike(
        req.params.id as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async toggleBookmark(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.toggleBookmark(
        req.params.id as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Comments
  async getComments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 20);
      const result = await forumService.getComments(
        req.params.postId as string,
        page,
        limit,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.createComment(
        req.params.postId as string,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async toggleCommentLike(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.toggleCommentLike(
        req.params.commentId as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markBestAnswer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await forumService.markBestAnswer(
        req.params.commentId as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const forumController = new ForumController();
