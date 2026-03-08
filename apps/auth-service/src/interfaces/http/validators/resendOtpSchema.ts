import { z } from "zod";
export const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
});
