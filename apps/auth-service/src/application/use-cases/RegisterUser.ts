import { v4 as uuid } from "uuid";
import { User } from "../../domain/entities/User";
import { Otp } from "../../domain/value-objects/Otp";
import { UserRepository } from "../../domain/repositories/UserRepository";
import { IOtpRepository } from "../ports/IOtpRepository";
import { IEmailService } from "../ports/IEmailService";
import { IHashService } from "../ports/IHashService";  
import { ILogger } from "../ports/ILogger";             
import { RegisterUserDTO } from "../dtos/RegisterUserDTO";
import { AlreadyExistsError } from "../../domain/errors/index";

export class RegisterUser {
  constructor(
    private userRepository: UserRepository,
    private otpRepository: IOtpRepository,
    private emailService: IEmailService,
    private hashService: IHashService, 
    private logger: ILogger,           
  ) {}

  async execute(data: RegisterUserDTO) {
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new AlreadyExistsError(
        "An account with this email address already exists.",
        "A user registered with this email earlier.",
        "Try signing in instead. If you forgot your password, use the forgot-password flow.",
      );
    }

    const passwordHash = await this.hashService.hash(data.password); 

    const user = User.create({
      id: uuid(),
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      passwordHash,
    });

    await this.userRepository.create(user);

    const otp = Otp.generate(data.email, "email-verification");
    await this.otpRepository.save(otp);

    this.emailService.sendOtp(data.email, otp.code).catch((err) => {
      this.logger.error({ email: data.email, err }, "[RegisterUser] Failed to send verification OTP");
    });

    return {
      id: user.id,
      email: user.email,
      message: "Registration successful.",
      next: "Check your email for a 6-digit OTP to verify your account.",
    };
  }
}