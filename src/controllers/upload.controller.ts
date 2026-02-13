import { Response, NextFunction } from "express";
import { uploadService } from "../services/upload.service";
import { AuthRequest } from "../types";
import { AppError } from "../utils/helpers";

export class UploadController {
  async upload(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        throw new AppError(400, "VALIDATION_ERROR", "File wajib diupload");
      }
      const bucket = req.body.bucket || "products";
      const result = await uploadService.uploadFile(req.file, bucket);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { path } = req.body;
      if (!path)
        throw new AppError(400, "VALIDATION_ERROR", "Path wajib diisi");
      await uploadService.deleteFile(path);
      res.json({ success: true, message: "File berhasil dihapus" });
    } catch (error) {
      next(error);
    }
  }
}

export const uploadController = new UploadController();
