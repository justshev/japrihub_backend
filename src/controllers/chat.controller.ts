import { Response, NextFunction } from "express";
import { chatService } from "../services/chat.service";
import { AuthRequest } from "../types";
import { parsePagination } from "../utils/pagination";

export class ChatController {
  async getConversations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await chatService.getConversations(req.user!.id);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async createConversation(
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const result = await chatService.createOrGet(
        req.user!.id,
        req.body.participantId,
        req.body.productId,
      );
      res
        .status(result.isNew ? 201 : 200)
        .json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page, limit } = parsePagination(req.query, 50);
      const result = await chatService.getMessages(
        req.params.id as string,
        req.user!.id,
        page,
        limit,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await chatService.sendMessage(
        req.params.id as string,
        req.user!.id,
        req.body,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await chatService.markAsRead(
        req.params.id as string,
        req.user!.id,
      );
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async report(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // For now, just acknowledge the report
      res.json({ success: true, message: "Laporan telah diterima" });
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
