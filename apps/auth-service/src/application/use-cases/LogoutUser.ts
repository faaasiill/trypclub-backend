import { UserRepository } from "../../domain/repositories/UserRepository";
import { ITokenService } from "../ports/ITokenService";
import { ILogger } from "../ports/ILogger";
import { LogoutDTO } from "../dtos/LogoutDTO";
import { TokenError } from "../../domain/errors/index";
import { ErrorCode } from "../../domain/errors/ErrorCode";

export class LogoutUser {
  constructor(
    private userRepository: UserRepository,
    private tokenService: ITokenService,
    private logger: ILogger,
  ) {}

  async execute(dto: LogoutDTO): Promise<{ message: string }> {
    const user = await this.userRepository.findById(dto.userId);

    if (!user || !user.refreshTokenHash) {
      return { message: "Logged out successfully." };
    }

    const incomingHash = this.tokenService.hashToken(dto.refreshToken);
    if (incomingHash !== user.refreshTokenHash) {
      await this.userRepository.update(user.setRefreshTokenHash(null));
      this.logger.warn({ userId: dto.userId }, "Token mismatch on logout — all sessions invalidated");
      throw new TokenError(
        "Suspicious activity detected. All sessions have been invalidated.",
        ErrorCode.TOKEN_REUSE_DETECTED,
        "The refresh token provided does not match the one on record.",
        "Please log in again. If you did not initiate this logout, change your password immediately.",
      );
    }

    await this.userRepository.update(user.setRefreshTokenHash(null));
    return { message: "Logged out successfully." };
  }
}