import { Response, NextFunction } from "express";
import { userService } from "../services/user.service";
import { AuthRequest } from "../types";

export class UserController {
  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.getMe(req.user!.id);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.updateMe(req.user!.id, req.body);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getPublicProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await userService.getPublicProfile(
        req.params.id as string,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
