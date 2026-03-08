import { Response } from "express";

export function sendSuccess<T extends object>(
  res: Response,
  payload: {
    statusCode?: number;
    message: string;
    data?: T;
  },
): void {
  const { statusCode = 200, message, data } = payload;

  res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}
