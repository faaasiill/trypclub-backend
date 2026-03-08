export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface ITokenService {
  generateTokenPair(userId: string, email: string): TokenPair;
  verifyAccessToken(token: string): { userId: string; email: string };
  verifyRefreshToken(token: string): { userId: string; email: string };
  hashToken(token: string): string;
}
