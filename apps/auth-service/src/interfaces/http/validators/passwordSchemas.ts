// forgotPassword Schema
import { z } from "zod";
import type { ForgotPasswordDTO } from "../../../application/dtos/ForgotPasswordDTO";

export const forgotPasswordSchema: z.ZodType<ForgotPasswordDTO> = z.object({
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address."),
});

// resetPassword Schema
import type { ResetPasswordDTO } from "../../../application/dtos/ResetPasswordDTO";

export const resetPasswordSchema: z.ZodType<ResetPasswordDTO> = z.object({
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address."),

  otp: z
    .string({ error: "OTP is required." })
    .trim()
    .length(6, "OTP must be exactly 6 digits.")
    .regex(/^\d+$/, "OTP must contain only numeric digits."),

  newPassword: z
    .string({ error: "New password is required." })
    .min(8, "Password must be at least 8 characters.")
    .max(64, "Password must not exceed 64 characters.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
    .regex(/[0-9]/, "Password must contain at least one number.")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character.",
    )
    .refine((val) => !/\s/.test(val), {
      message: "Password must not contain spaces.",
    }),
});
