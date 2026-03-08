export interface GoogleProfile {
  googleId: string;
  email: string;
  fullName: string;
  picture?: string;
  emailVerified: boolean;
}

export interface IGoogleAuthService {
  verifyCredential(credential: string): Promise<GoogleProfile>;
}