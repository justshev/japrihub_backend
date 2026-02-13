import { Response, NextFunction } from "express";
import { supabaseAdmin } from "../config/supabase";
import prisma from "../config/prisma";
import { AuthRequest } from "../types";
import { AppError } from "../utils/helpers";

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHORIZED", "Token tidak ditemukan");
    }

    const token = authHeader.split(" ")[1];

    const {
      data: { user: supabaseUser },
      error,
    } = await supabaseAdmin.auth.getUser(token);

    if (error || !supabaseUser) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "Token tidak valid atau sudah expired",
      );
    }

    // Find user in our database
    const user = await prisma.user.findUnique({
      where: { supabaseId: supabaseUser.id },
    });

    if (!user) {
      throw new AppError(
        401,
        "UNAUTHORIZED",
        "User tidak ditemukan di database",
      );
    }

    req.user = {
      id: user.id,
      supabaseId: user.supabaseId,
      email: user.email,
      isFarmer: user.isFarmer,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  return authenticate(req, res, next);
}

export function requireFarmer(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  if (!req.user?.isFarmer) {
    return next(
      new AppError(
        403,
        "FORBIDDEN",
        "Hanya petani yang bisa mengakses resource ini",
      ),
    );
  }
  next();
}
