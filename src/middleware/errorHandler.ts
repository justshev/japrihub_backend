import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/helpers";
import { ApiResponse } from "../types";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error("Error:", err);

  if (err instanceof AppError) {
    const response: ApiResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };
    return res.status(err.statusCode).json(response);
  }

  // Prisma known errors
  if ((err as any).code === "P2002") {
    const response: ApiResponse = {
      success: false,
      error: {
        code: "CONFLICT",
        message: "Data sudah ada (duplikat)",
      },
    };
    return res.status(409).json(response);
  }

  if ((err as any).code === "P2025") {
    const response: ApiResponse = {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Resource tidak ditemukan",
      },
    };
    return res.status(404).json(response);
  }

  // Default
  const response: ApiResponse = {
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Terjadi kesalahan server",
    },
  };
  return res.status(500).json(response);
}
