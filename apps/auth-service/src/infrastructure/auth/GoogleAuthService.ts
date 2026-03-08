import { OAuth2Client } from "google-auth-library";
import { IGoogleAuthService, GoogleProfile } from "../../application/ports/IGoogleAuthService";
import { ForbiddenError } from "../../domain/errors";

export class GoogleAuthService implements IGoogleAuthService {
  private client: OAuth2Client;
  private readonly clientId: string;

  constructor() {
    this.clientId = process.env.GOOGLE_CLIENT_ID!;
    if (!this.clientId) {
      throw new Error("GOOGLE_CLIENT_ID must be defined in environment variables");
    }
    this.client = new OAuth2Client(this.clientId);
  }

  async verifyCredential(credential: string): Promise<GoogleProfile> {
    try {
      const ticket = await this.client.verifyIdToken({
        idToken: credential,
        audience: this.clientId,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        throw new ForbiddenError(
          "Invalid Google credential.",
          "The Google ID token payload is missing required fields.",
          "Please try signing in with Google again.",
        );
      }

      return {
        googleId: payload.sub,
        email: payload.email,
        fullName: payload.name ?? payload.email.split("@")[0],
        picture: payload.picture,
        emailVerified: payload.email_verified ?? false,
      };
    } catch (err) {
      if (err instanceof ForbiddenError) throw err;
      throw new ForbiddenError(
        "Google authentication failed.",
        "The credential could not be verified with Google.",
        "Please try signing in with Google again.",
      );
    }
  }
}