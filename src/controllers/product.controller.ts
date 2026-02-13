import { Response, NextFunction } from "express";
import { productService } from "../services/product.service";
import { AuthRequest } from "../types";
import { parsePagination } from "../utils/pagination";

export class ProductController {
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 12);
      const result = await productService.list(
        {
          search: req.query.search as string,
          category: req.query.category as string,
          minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
          maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
          location: req.query.location as string,
          sort: req.query.sort as string,
          page,
          limit,
        },
        req.user?.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.getById(
        req.params.id as string,
        req.user?.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.create(req.user!.id, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.update(
        req.params.id as string,
        req.user!.id,
        req.body,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await productService.delete(req.params.id as string, req.user!.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async toggleWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.toggleWishlist(
        req.params.id as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Reviews
  async getReviews(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 10);
      const result = await productService.getReviews(
        req.params.productId as string,
        page,
        limit,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.createReview(
        req.params.productId as string,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markHelpful(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.markHelpful(
        req.params.productId as string,
        req.params.reviewId as string,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const productController = new ProductController();
