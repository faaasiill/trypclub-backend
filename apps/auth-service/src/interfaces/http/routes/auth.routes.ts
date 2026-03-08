import { Router, RequestHandler } from "express";

import { AuthController } from "../controllers/AuthController";
import { validate } from "../middleware/validate.middleware";

import { registerSchema } from "../validators/registerSchema";
import { loginSchema } from "../validators/loginSchema";
import { verifyOtpSchema } from "../validators/verifyOtpSchema";
import { resendOtpSchema } from "../validators/resendOtpSchema";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/passwordSchemas";
import { googleAuthSchema } from "../validators/googleAuthSchema";

export const createAuthRoutes = (
  controller: AuthController,
  authenticate: RequestHandler,
): Router => {
  const router = Router();

  // Public routes
  router.post("/register", validate(registerSchema), (req, res, next) =>
    controller.register(req, res, next),
  );

  router.post("/google", validate(googleAuthSchema), (req, res, next) =>
    controller.googleAuthHandler(req, res, next),
  );

  router.post("/verify-otp", validate(verifyOtpSchema), (req, res, next) =>
    controller.verify(req, res, next),
  );

  router.post("/resend-otp", validate(resendOtpSchema), (req, res, next) =>
    controller.resend(req, res, next),
  );

  router.post("/login", validate(loginSchema), (req, res, next) =>
    controller.login(req, res, next),
  );

  router.post(
    "/forgot-password",
    validate(forgotPasswordSchema),
    (req, res, next) => controller.forgotPasswordHandler(req, res, next),
  );

  router.post(
    "/reset-password",
    validate(resetPasswordSchema),
    (req, res, next) => controller.resetPasswordHandler(req, res, next),
  );

  router.post("/refresh", (req, res, next) =>
    controller.refresh(req, res, next),
  );

  // Protected routes
  router.post("/logout", authenticate, (req, res, next) =>
    controller.logout(req, res, next),
  );

  return router;
};