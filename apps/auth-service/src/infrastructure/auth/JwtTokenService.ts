import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  ITokenService,
  TokenPair,
} from "../../application/ports/ITokenService";
import { TokenError } from "../../domain/errors";
import { ErrorCode } from "../../domain/errors/ErrorCode";
import { AUTH_CONFIG } from "../config/auth.config";

interface JwtPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export class JwtTokenService implements ITokenService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;

  constructor() {
    this.accessSecret = process.env.JWT_ACCESS_SECRET!;
    this.refreshSecret = process.env.JWT_REFRESH_SECRET!;

    if (!this.accessSecret || !this.refreshSecret) {
      throw new Error("JWT secrets must be defined in environment variables");
    }
  }

  generateTokenPair(userId: string, email: string): TokenPair {
    const payload = { userId, email };

    const accessToken = jwt.sign(payload, this.accessSecret, {
      expiresIn: AUTH_CONFIG.ACCESS_TOKEN_EXPIRY,
    });

    const refreshToken = jwt.sign(payload, this.refreshSecret, {
      expiresIn: AUTH_CONFIG.REFRESH_TOKEN_EXPIRY,
    });

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): { userId: string; email: string } {
    try {
      const payload = jwt.verify(token, this.accessSecret) as JwtPayload;
      return { userId: payload.userId, email: payload.email };
    } catch {
      throw new TokenError(
        "Invalid or expired access token.",
        ErrorCode.TOKEN_INVALID,
        "The access token failed verification.",
        "Request a new access token using your refresh token.",
      );
    }
  }

  verifyRefreshToken(token: string): { userId: string; email: string } {
    try {
      const payload = jwt.verify(token, this.refreshSecret) as JwtPayload;
      return { userId: payload.userId, email: payload.email };
    } catch {
      throw new TokenError(
        "Invalid or expired refresh token.",
        ErrorCode.TOKEN_EXPIRED,
        "The refresh token failed verification.",
        "Please log in again.",
      );
    }
  }

  hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}