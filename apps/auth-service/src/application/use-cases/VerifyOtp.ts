import { UserRepository } from "../../domain/repositories/UserRepository";
import { IOtpRepository } from "../ports/IOtpRepository";
import { ITokenService } from "../ports/ITokenService";
import { ILogger } from "../ports/ILogger";
import { VerifyOtpDTO } from "../dtos/VerifyOtpDTO";
import { OtpError, NotFoundError } from "../../domain/errors/index";
import { ErrorCode } from "../../domain/errors/ErrorCode";

export class VerifyOtp {
  constructor(
    private userRepository: UserRepository,
    private otpRepository: IOtpRepository,
    private tokenService: ITokenService,
    private logger: ILogger,
  ) {}

  async execute(data: VerifyOtpDTO) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new NotFoundError(
        "No account found with this email address.",
        "The email provided does not match any registered account.",
        "Check the email and try again, or register a new account.",
      );
    }

    if (user.isVerified) {
      throw new OtpError(
        "This account is already verified.",
        ErrorCode.OTP_ALREADY_VERIFIED,
        "Email verification has already been completed for this account.",
        "You can go ahead and log in.",
      );
    }

    const otp = await this.otpRepository.findByEmailAndPurpose(
      data.email,
      "email-verification",
    );

    if (!otp) {
      throw new OtpError(
        "No active OTP found for this email.",
        ErrorCode.OTP_NOT_FOUND,
        "Either no OTP was issued or it has already been consumed.",
        "Request a fresh OTP using the resend endpoint.",
      );
    }

    if (otp.isExpired()) {
      await this.otpRepository.deleteByEmailAndPurpose(
        data.email,
        "email-verification",
      );
      throw new OtpError(
        "The OTP has expired.",
        ErrorCode.OTP_EXPIRED,
        "OTPs are valid for 10 minutes after they are sent.",
        "Use the resend endpoint to get a new OTP.",
      );
    }

    if (otp.isMaxAttemptsReached()) {
      await this.otpRepository.deleteByEmailAndPurpose(
        data.email,
        "email-verification",
      );
      throw new OtpError(
        "Too many invalid attempts. This OTP has been invalidated.",
        ErrorCode.OTP_MAX_ATTEMPTS,
        "You exceeded the maximum of 3 verification attempts.",
        "Request a new OTP using the resend endpoint.",
      );
    }

    if (otp.code !== data.otp) {
      await this.otpRepository.save(otp.incrementAttempts());
      const attemptsLeft = 3 - (otp.attempts + 1);
      throw new OtpError(
        "Invalid OTP.",
        ErrorCode.OTP_INVALID,
        "The code entered does not match the one sent to your email.",
        attemptsLeft > 0
          ? `You have ${attemptsLeft} attempt${
              attemptsLeft === 1 ? "" : "s"
            } remaining.`
          : "Request a new OTP using the resend endpoint.",
      );
    }

    const tokens = this.tokenService.generateTokenPair(user.id, user.email);
    const hashedRefresh = this.tokenService.hashToken(tokens.refreshToken);
    const finalUser = user.markVerified().setRefreshTokenHash(hashedRefresh);
    await this.userRepository.update(finalUser);

    await this.otpRepository.deleteByEmailAndPurpose(
      data.email,
      "email-verification",
    );

    this.logger.info({ userId: user.id }, "User email verified and logged in");

    return {
      message: "Email verified successfully. You are now logged in.",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: { id: user.id, fullName: user.fullName, email: user.email },
    };
  }
}