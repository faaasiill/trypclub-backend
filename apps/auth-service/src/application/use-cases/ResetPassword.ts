import { UserRepository } from "../../domain/repositories/UserRepository";
import { IOtpRepository } from "../ports/IOtpRepository";
import { IHashService } from "../ports/IHashService";
import { ILogger } from "../ports/ILogger";
import { ResetPasswordDTO } from "../dtos/ResetPasswordDTO";
import { NotFoundError, OtpError } from "../../domain/errors/index";
import { ErrorCode } from "../../domain/errors/ErrorCode";

export class ResetPassword {
  constructor(
    private userRepository: UserRepository,
    private otpRepository: IOtpRepository,
    private hashService: IHashService,
    private logger: ILogger,
  ) {}

  async execute(dto: ResetPasswordDTO): Promise<{ message: string }> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new NotFoundError(
        "No account found with this email address.",
        "The email provided does not match any registered account.",
        "Check the email address and try again.",
      );
    }

    const otp = await this.otpRepository.findByEmailAndPurpose(
      dto.email,
      "password-reset",
    );

    if (!otp) {
      throw new OtpError(
        "No active password-reset OTP found for this email.",
        ErrorCode.OTP_NOT_FOUND,
        "Either no OTP was requested or it was already used.",
        "Request a new OTP via the forgot-password endpoint.",
      );
    }

    if (otp.isExpired()) {
      await this.otpRepository.deleteByEmailAndPurpose(
        dto.email,
        "password-reset",
      );
      throw new OtpError(
        "The password-reset OTP has expired.",
        ErrorCode.OTP_EXPIRED,
        "OTPs are only valid for 10 minutes after they are issued.",
        "Request a fresh OTP via the forgot-password endpoint.",
      );
    }

    if (otp.isMaxAttemptsReached()) {
      await this.otpRepository.deleteByEmailAndPurpose(
        dto.email,
        "password-reset",
      );
      throw new OtpError(
        "Too many invalid attempts. This OTP has been invalidated.",
        ErrorCode.OTP_MAX_ATTEMPTS,
        "You exceeded the maximum of 3 verification attempts.",
        "Request a new OTP via the forgot-password endpoint.",
      );
    }

    if (otp.code !== dto.otp) {
      await this.otpRepository.save(otp.incrementAttempts());
      const attemptsLeft = 3 - (otp.attempts + 1);
      throw new OtpError(
        "Invalid OTP.",
        ErrorCode.OTP_INVALID,
        "The code you entered does not match the one that was sent.",
        attemptsLeft > 0
          ? `You have ${attemptsLeft} attempt${
              attemptsLeft === 1 ? "" : "s"
            } remaining.`
          : "You have no attempts remaining. Please request a new OTP.",
      );
    }

    const newPasswordHash = await this.hashService.hash(dto.newPassword);
    const updatedUser = user
      .setPasswordHash(newPasswordHash)
      .setRefreshTokenHash(null);

    await this.userRepository.update(updatedUser);
    await this.otpRepository.deleteByEmailAndPurpose(
      dto.email,
      "password-reset",
    );

    this.logger.info({ userId: user.id }, "Password reset successfully");

    return {
      message:
        "Password reset successfully. Please log in with your new password.",
    };
  }
}
