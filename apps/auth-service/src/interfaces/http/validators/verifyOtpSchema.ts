import { z } from "zod";
import { VerifyOtpDTO } from "../../../application/dtos/VerifyOtpDTO";

export const verifyOtpSchema: z.ZodType<VerifyOtpDTO> = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
  otp: z
    .string()
    .trim()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d+$/, "OTP must be numeric"),
});
