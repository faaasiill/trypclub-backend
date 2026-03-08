import { v4 as uuid } from "uuid";
import { UserRepository } from "../../domain/repositories/UserRepository";
import { ITokenService } from "../ports/ITokenService";
import { IGoogleAuthService } from "../ports/IGoogleAuthService";
import { ILogger } from "../ports/ILogger";
import { GoogleAuthDTO } from "../dtos/GoogleAuthDTO";
import { ForbiddenError } from "../../domain/errors";
import { User } from "../../domain/entities/User";

export class GoogleAuth {
  constructor(
    private userRepository: UserRepository,
    private tokenService: ITokenService,
    private googleAuthService: IGoogleAuthService,
    private logger: ILogger,
  ) {}

  async execute(dto: GoogleAuthDTO) {
    const profile = await this.googleAuthService.verifyCredential(
      dto.credential,
    );

    if (!profile.emailVerified) {
      throw new ForbiddenError(
        "Your Google account email is not verified.",
        "Google reported this email as unverified.",
        "Please verify your Google account email and try again.",
      );
    }

    let user = await this.userRepository.findByGoogleId(profile.googleId);

    if (!user) {
      user = await this.userRepository.findByEmail(profile.email);

      if (user) {
        user = user.setGoogleId(profile.googleId);
        await this.userRepository.update(user);
        this.logger.info(
          { userId: user.id },
          "Google account linked to existing user",
        );
      } else {
        user = User.createFromGoogle({
          id: uuid(),
          fullName: profile.fullName,
          email: profile.email,
          googleId: profile.googleId,
        });
        await this.userRepository.create(user);
        this.logger.info({ userId: user.id }, "New user registered via Google");
      }
    }

    const tokens = this.tokenService.generateTokenPair(user.id, user.email);
    const hashedRefresh = this.tokenService.hashToken(tokens.refreshToken);
    await this.userRepository.update(user.setRefreshTokenHash(hashedRefresh));

    this.logger.info({ userId: user.id }, "User authenticated via Google");

    return {
      message: "Authenticated with Google successfully.",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        isAdmin: user.isAdmin,
        authProvider: user.authProvider,
      },
    };
  }
}
