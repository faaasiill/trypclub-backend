import { UserRepository } from "../../domain/repositories/UserRepository";
import { ITokenService } from "../ports/ITokenService";
import { IHashService } from "../ports/IHashService";
import { ILogger } from "../ports/ILogger";
import { LoginUserDTO } from "../dtos/LoginUserDTO";
import { UnauthorizedError } from "../../domain/errors";

export class LoginUser {
  constructor(
    private userRepository: UserRepository,
    private tokenService: ITokenService,
    private hashService: IHashService,
    private logger: ILogger,
  ) {}

  async execute(data: LoginUserDTO) {
    const GENERIC_ERROR = "Invalid email or password.";
    const GENERIC_REASON =
      "Either the email address is not registered or the password is incorrect.";
    const GENERIC_SUGGESTION =
      "Double-check your credentials. If you forgot your password, use the forgot-password flow.";

    // Find user
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      throw new UnauthorizedError(
        GENERIC_ERROR,
        GENERIC_REASON,
        GENERIC_SUGGESTION,
      );
    }

    // Block password login for Google accounts
    if (!user.passwordHash) {
      throw new UnauthorizedError(
        "This account uses Google Sign-In.",
        "No password is associated with this account.",
        "Please sign in with your Google account instead.",
      );
    }

    // Compare password
    const isMatch = await this.hashService.compare(
      data.password,
      user.passwordHash,
    );

    if (!isMatch) {
      throw new UnauthorizedError(
        GENERIC_ERROR,
        GENERIC_REASON,
        GENERIC_SUGGESTION,
      );
    }

    // Ensure email verified
    if (!user.isVerified) {
      throw new UnauthorizedError(
        "Email not verified. Please verify your account before logging in.",
        "You registered but did not complete the OTP verification step.",
        "Use the resend-OTP endpoint to get a new code and verify your email.",
      );
    }

    // Generate tokens
    const tokens = this.tokenService.generateTokenPair(user.id, user.email);

    // Hash refresh token before storing
    const hashedRefresh = this.tokenService.hashToken(tokens.refreshToken);

    const updatedUser = user.setRefreshTokenHash(hashedRefresh);

    await this.userRepository.update(updatedUser);

    // Log login event
    this.logger.info({ userId: user.id }, "User logged in");

    // Return auth result
    return {
      message: "Logged in successfully.",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        isAdmin: user.isAdmin,
      },
    };
  }
}