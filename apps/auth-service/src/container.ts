import { MongoUserRepository } from "./infrastructure/repositories/MongoUserRepository";
import { MongoOtpRepository } from "./infrastructure/repositories/MongoOtpRepository";
import { NodemailerEmailService } from "./infrastructure/email/NodemailerEmailService";
import { JwtTokenService } from "./infrastructure/auth/JwtTokenService";
import { BcryptHashService } from "./infrastructure/auth/BcryptHashService";
import { GoogleAuthService } from "./infrastructure/auth/GoogleAuthService";

import { logger } from "./infrastructure/logger/logger";

import { RegisterUser } from "./application/use-cases/RegisterUser";
import { VerifyOtp } from "./application/use-cases/VerifyOtp";
import { ResendOtp } from "./application/use-cases/ResendOtp";
import { LoginUser } from "./application/use-cases/LoginUser";
import { LogoutUser } from "./application/use-cases/LogoutUser";
import { ForgotPassword } from "./application/use-cases/ForgotPassword";
import { ResetPassword } from "./application/use-cases/ResetPassword";
import { RefreshToken } from "./application/use-cases/RefreshToken";
import { GoogleAuth } from "./application/use-cases/GoogleAuth";

import { AuthController } from "./interfaces/http/controllers/AuthController";
import { makeAuthenticate } from "./interfaces/http/middleware/authenticate.middleware";

// ── Infrastructure ─────────────────────────────────────────────────────────
const userRepo = new MongoUserRepository();
const otpRepo = new MongoOtpRepository();
const emailService = new NodemailerEmailService();
const tokenService = new JwtTokenService();
const hashService = new BcryptHashService();
const googleAuthService = new GoogleAuthService();
const isProduction = process.env.NODE_ENV === "production";

// ── Use Cases ──────────────────────────────────────────────────────────────
const registerUser = new RegisterUser(
  userRepo,
  otpRepo,
  emailService,
  hashService,
  logger,
);
const verifyOtp = new VerifyOtp(userRepo, otpRepo, tokenService, logger);
const resendOtp = new ResendOtp(userRepo, otpRepo, emailService, logger);
const loginUser = new LoginUser(userRepo, tokenService, hashService, logger);
const logoutUser = new LogoutUser(userRepo, tokenService, logger);
const forgotPassword = new ForgotPassword(
  userRepo,
  otpRepo,
  emailService,
  logger,
);
const resetPassword = new ResetPassword(userRepo, otpRepo, hashService, logger);
const refreshToken = new RefreshToken(userRepo, tokenService, logger);
const googleAuth = new GoogleAuth(
  userRepo,
  tokenService,
  googleAuthService,
  logger,
);

// ── Middleware ─────────────────────────────────────────────────────────────
export const authenticate = makeAuthenticate(tokenService);

// ── Controller ─────────────────────────────────────────────────────────────
export const authController = new AuthController(
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  refreshToken,
  googleAuth,
  isProduction,
);
