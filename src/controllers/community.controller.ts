import { Request, Response, NextFunction } from "express";
import { communityService } from "../services/community.service";

export class CommunityController {
  async getStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await communityService.getStats();
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getTopFarmers(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await communityService.getTopFarmers(limit);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getRegions(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await communityService.getRegions();
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getRecentMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await communityService.getRecentMembers(limit);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const communityController = new CommunityController();
