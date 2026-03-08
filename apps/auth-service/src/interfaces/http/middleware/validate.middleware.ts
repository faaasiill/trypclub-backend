import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { ValidationError } from "../../../domain/errors";

export const validate =
  (schema: z.ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new ValidationError("Validation failed", result.error.flatten()),
      );
    }

    req.body = result.data;
    next();
  };
