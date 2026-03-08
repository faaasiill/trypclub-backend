import { UserRepository } from "../../domain/repositories/UserRepository";
import { ITokenService } from "../ports/ITokenService";
import { ILogger } from "../ports/ILogger";
import { RefreshTokenDTO } from "../dtos/RefreshTokenDTO";
import { TokenError } from "../../domain/errors/index";
import { ErrorCode } from "../../domain/errors/ErrorCode";

export class RefreshToken {
  constructor(
    private userRepository: UserRepository,
    private tokenService: ITokenService,
    private logger: ILogger,
  ) {}

  async execute(dto: RefreshTokenDTO): Promise<{ accessToken: string; refreshToken: string }> {
    let payload: { userId: string; email: string };
    try {
      payload = this.tokenService.verifyRefreshToken(dto.refreshToken);
    } catch {
      throw new TokenError(
        "Invalid or expired refresh token.",
        ErrorCode.TOKEN_INVALID,
        "The refresh token could not be verified.",
        "Please log in again.",
      );
    }

    const user = await this.userRepository.findById(payload.userId);
    if (!user || !user.refreshTokenHash) {
      throw new TokenError(
        "Session not found. Please log in again.",
        ErrorCode.TOKEN_INVALID,
        "No active session exists for this user.",
        "Log in to start a new session.",
      );
    }

    const incomingHash = this.tokenService.hashToken(dto.refreshToken);
    if (incomingHash !== user.refreshTokenHash) {
      await this.userRepository.update(user.setRefreshTokenHash(null));
      this.logger.warn({ userId: user.id }, "Refresh token reuse detected — all sessions invalidated");
      throw new TokenError(
        "Token reuse detected. All sessions have been invalidated.",
        ErrorCode.TOKEN_REUSE_DETECTED,
        "The refresh token does not match the one on record.",
        "Log in again. If you did not initiate this, change your password immediately.",
      );
    }

    const tokens = this.tokenService.generateTokenPair(user.id, user.email);
    const newHash = this.tokenService.hashToken(tokens.refreshToken);
    await this.userRepository.update(user.setRefreshTokenHash(newHash));

    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }
}