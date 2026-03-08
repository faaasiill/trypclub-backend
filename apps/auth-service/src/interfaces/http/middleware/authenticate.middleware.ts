import { Request, Response, NextFunction } from "express";
import { ITokenService } from "../../../application/ports/ITokenService";
import { TokenError } from "../../../domain/errors/index";
import { ErrorCode } from "../../../domain/errors/ErrorCode";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
    }
  }
}

export const makeAuthenticate =
  (tokenService: ITokenService) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(
        new TokenError(
          "No access token provided.",
          ErrorCode.TOKEN_INVALID,
          "The Authorization header is missing or malformed.",
          "Include a valid Bearer token: Authorization: Bearer <token>",
        ),
      );
    }

    const token = authHeader.slice(7);

    try {
      const payload = tokenService.verifyAccessToken(token);
      req.userId = payload.userId;
      req.userEmail = payload.email;
      next();
    } catch (err) {
      next(err);
    }
  };
