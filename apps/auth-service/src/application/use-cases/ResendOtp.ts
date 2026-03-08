import { UserRepository } from "../../domain/repositories/UserRepository";
import { IOtpRepository } from "../ports/IOtpRepository";
import { IEmailService } from "../ports/IEmailService";
import { ILogger } from "../ports/ILogger";
import { ResendOtpDTO } from "../dtos/ResendOtpDTO";
import { Otp } from "../../domain/value-objects/Otp";
import { OtpError, NotFoundError } from "../../domain/errors/index";
import { ErrorCode } from "../../domain/errors/ErrorCode";

export class ResendOtp {
  constructor(
    private userRepository: UserRepository,
    private otpRepository: IOtpRepository,
    private emailService: IEmailService,
    private logger: ILogger,
  ) {}

  async execute(data: ResendOtpDTO) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new NotFoundError(
        "No account found with this email address.",
        "The email provided does not match any registered account.",
        "Check the email or register a new account.",
      );
    }

    if (user.isVerified) {
      throw new OtpError(
        "This account is already verified.",
        ErrorCode.OTP_ALREADY_VERIFIED,
        "No OTP is needed because the account was already verified.",
        "You can log in directly.",
      );
    }

    const existing = await this.otpRepository.findByEmailAndPurpose(
      data.email,
      "email-verification",
    );

    if (existing && !existing.canResend()) {
      const seconds = existing.secondsUntilResend();
      throw new OtpError(
        `Please wait ${seconds} second${
          seconds === 1 ? "" : "s"
        } before requesting a new OTP.`,
        ErrorCode.OTP_RESEND_COOLDOWN,
        "An OTP was recently sent and the resend cooldown has not elapsed.",
        `Wait ${seconds} more seconds and try again.`,
      );
    }

    const freshOtp = existing
      ? existing.refresh()
      : Otp.generate(data.email, "email-verification");
    await this.otpRepository.save(freshOtp);

    this.emailService.sendOtp(data.email, freshOtp.code).catch((err) => {
      this.logger.error(
        { email: data.email, err },
        "[ResendOtp] Failed to send OTP",
      );
    });

    return {
      message: "OTP resent successfully.",
      resendAvailableIn: 60,
      hint: "Check your inbox (and spam folder). The OTP is valid for 10 minutes.",
    };
  }
}