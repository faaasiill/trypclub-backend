import { Request, Response, NextFunction } from "express";
import { AppError } from "../../../domain/errors/AppError";
import { ValidationError } from "../../../domain/errors/index";
import { ErrorCode } from "../../../domain/errors/ErrorCode";
import { ILogger } from "../../../application/ports/ILogger";

export const makeErrorHandler =
  (logger: ILogger) =>
  (err: Error, req: Request, res: Response, _next: NextFunction): void => {
    const meta = {
      timestamp: new Date().toISOString(),
      path: req.path,
    };

    if (err instanceof AppError) {
      const body: Record<string, unknown> = {
        success: false,
        error: err.toJSON(),
        meta,
      };

      if (err instanceof ValidationError && err.details !== undefined) {
        (body.error as Record<string, unknown>).details = err.details;
      }

      res.status(err.statusCode).json(body);
      return;
    }

    logger.error(
      {
        name: err.name,
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
      },
      "Unhandled error",
    );

    res.status(500).json({
      success: false,
      error: {
        code: ErrorCode.INTERNAL_ERROR,
        message: "An unexpected error occurred.",
        reason: "The server encountered an unhandled exception.",
        suggestion:
          "Please try again later. If the issue persists, contact support.",
      },
      meta,
    });
  };