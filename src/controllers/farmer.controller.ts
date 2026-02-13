import { Response, NextFunction } from "express";
import { farmerService } from "../services/farmer.service";
import { AuthRequest } from "../types";
import { parsePagination } from "../utils/pagination";

export class FarmerController {
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 12);
      const result = await farmerService.list({
        search: req.query.search as string,
        category: req.query.category as string,
        region: req.query.region as string,
        sort: req.query.sort as string,
        page,
        limit,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.getById(req.params.id as string);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.create(req.user!.id, req.body);
      res.status(201).json({
        success: true,
        data: result,
        message: "Pendaftaran petani berhasil! Menunggu verifikasi.",
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.update(
        req.params.id as string,
        req.user!.id,
        req.body,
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
      const result = await farmerService.getReviews(
        req.params.farmerId as string,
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
      const result = await farmerService.createReview(
        req.params.farmerId as string,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // Services
  async getServices(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.getServices(
        req.params.farmerId as string,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createService(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.createService(
        req.params.farmerId as string,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateService(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await farmerService.updateService(
        req.params.farmerId as string,
        req.params.serviceId as string,
        req.user!.id,
        req.body,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteService(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await farmerService.deleteService(
        req.params.farmerId as string,
        req.params.serviceId as string,
        req.user!.id,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const farmerController = new FarmerController();
