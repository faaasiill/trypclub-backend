import { UserRepository } from "../../domain/repositories/UserRepository";
import { IOtpRepository } from "../ports/IOtpRepository";
import { IEmailService } from "../ports/IEmailService";
import { ILogger } from "../ports/ILogger";
import { ForgotPasswordDTO } from "../dtos/ForgotPasswordDTO";
import { Otp } from "../../domain/value-objects/Otp";

export class ForgotPassword {
  constructor(
    private userRepository: UserRepository,
    private otpRepository: IOtpRepository,
    private emailService: IEmailService,
    private logger: ILogger,
  ) {}

  private static readonly GENERIC_RESPONSE = {
    message:
      "If an account with that email exists, a password-reset OTP has been sent.",
    hint: "Check your inbox (and spam folder). The OTP is valid for 10 minutes.",
  };

  async execute(
    dto: ForgotPasswordDTO,
  ): Promise<typeof ForgotPassword.GENERIC_RESPONSE> {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user || user.isGoogleUser()) return ForgotPassword.GENERIC_RESPONSE;

    const existing = await this.otpRepository.findByEmailAndPurpose(
      dto.email,
      "password-reset",
    );
    if (existing && !existing.canResend())
      return ForgotPassword.GENERIC_RESPONSE;

    const otp = existing
      ? existing.refresh()
      : Otp.generate(dto.email, "password-reset");
    await this.otpRepository.save(otp);

    this.emailService.sendPasswordResetOtp(dto.email, otp.code).catch((err) => {
      this.logger.error(
        { email: dto.email, err },
        "[ForgotPassword] Failed to send password-reset OTP",
      );
    });

    return ForgotPassword.GENERIC_RESPONSE;
  }
}