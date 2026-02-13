import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { AppError } from "../utils/helpers";

export function validate(
  schema: ZodSchema,
  source: "body" | "query" | "params" = "body",
) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = schema.parse(req[source]);
      req[source] = data;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.map(String).join("."),
          message: issue.message,
        }));
        next(
          new AppError(400, "VALIDATION_ERROR", "Data tidak valid", details),
        );
      } else {
        next(error);
      }
    }
  };
}
