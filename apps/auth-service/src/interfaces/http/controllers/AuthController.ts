import { Request, Response, NextFunction, CookieOptions } from "express";
import { RegisterUser } from "../../../application/use-cases/RegisterUser";
import { VerifyOtp } from "../../../application/use-cases/VerifyOtp";
import { ResendOtp } from "../../../application/use-cases/ResendOtp";
import { LoginUser } from "../../../application/use-cases/LoginUser";
import { LogoutUser } from "../../../application/use-cases/LogoutUser";
import { ForgotPassword } from "../../../application/use-cases/ForgotPassword";
import { ResetPassword } from "../../../application/use-cases/ResetPassword";
import { RefreshToken } from "../../../application/use-cases/RefreshToken";
import { GoogleAuth } from "../../../application/use-cases/GoogleAuth";
import { sendSuccess } from "../middleware/successResponse";
import { UnauthorizedError } from "../../../domain/errors";

const REFRESH_COOKIE_NAME = "refreshToken";

export class AuthController {
  private readonly refreshCookieOptions: CookieOptions;
  private readonly clearCookieOptions: CookieOptions;

  constructor(
    private registerUser: RegisterUser,
    private verifyOtp: VerifyOtp,
    private resendOtp: ResendOtp,
    private loginUser: LoginUser,
    private logoutUser: LogoutUser,
    private forgotPassword: ForgotPassword,
    private resetPassword: ResetPassword,
    private refreshToken: RefreshToken,
    private googleAuth: GoogleAuth,
    isProduction: boolean, // injected — no process.env in controller
  ) {
    this.refreshCookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict" as const,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    };
    this.clearCookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict" as const,
    };
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        id,
        email,
        message,
        next: hint,
      } = await this.registerUser.execute(req.body);
      sendSuccess(res, { statusCode: 201, message, data: { id, email, hint } });
    } catch (err) {
      next(err);
    }
  }

  async googleAuthHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { accessToken, refreshToken, user, message } =
        await this.googleAuth.execute(req.body);
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions);
      sendSuccess(res, { message, data: { accessToken, user } });
    } catch (err) {
      next(err);
    }
  }

  async verify(req: Request, res: Response, next: NextFunction) {
    try {
      const { accessToken, refreshToken, user, message } =
        await this.verifyOtp.execute(req.body);
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions);
      sendSuccess(res, { message, data: { accessToken, user } });
    } catch (err) {
      next(err);
    }
  }

  async resend(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.resendOtp.execute(req.body);
      sendSuccess(res, { message: result.message, data: result });
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { accessToken, refreshToken, user, message } =
        await this.loginUser.execute(req.body);
      res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.refreshCookieOptions);
      sendSuccess(res, { message, data: { accessToken, user } });
    } catch (err) {
      next(err);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const incomingRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
        | string
        | undefined;
      if (!incomingRefreshToken) {
        throw new UnauthorizedError(
          "No refresh token provided.",
          "The refresh token cookie is missing.",
          "Please log in again.",
        );
      }
      const { accessToken, refreshToken: newRefreshToken } =
        await this.refreshToken.execute({
          refreshToken: incomingRefreshToken,
        });
      res.cookie(
        REFRESH_COOKIE_NAME,
        newRefreshToken,
        this.refreshCookieOptions,
      );
      sendSuccess(res, {
        message: "Token refreshed successfully.",
        data: { accessToken },
      });
    } catch (err) {
      next(err);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as
        | string
        | undefined;
      const userId = req.userId;
      if (!userId || !refreshToken) {
        throw new UnauthorizedError(
          "No active session found.",
          "The request is missing a valid authentication context.",
          "Ensure you are logged in and the session cookie is present.",
        );
      }
      const result = await this.logoutUser.execute({ userId, refreshToken });
      res.clearCookie(REFRESH_COOKIE_NAME, this.clearCookieOptions);
      sendSuccess(res, { message: result.message });
    } catch (err) {
      next(err);
    }
  }

  async forgotPasswordHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.forgotPassword.execute(req.body);
      sendSuccess(res, {
        message: result.message,
        data: { hint: result.hint },
      });
    } catch (err) {
      next(err);
    }
  }

  async resetPasswordHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.resetPassword.execute(req.body);
      sendSuccess(res, { message: result.message });
    } catch (err) {
      next(err);
    }
  }
}
