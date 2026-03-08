import { z } from "zod";
import { RegisterUserDTO } from "../../../application/dtos/RegisterUserDTO";

export const registerSchema: z.ZodType<RegisterUserDTO> = z.object({
  fullName: z
    .string({ error: "Full name is required" })
    .trim()
    .min(4, "Full name must be at least 4 characters")
    .max(50, "Full name must not exceed 50 characters")
    .regex(
      /^[a-zA-Z\s'-]+$/,
      "Full name can only contain letters, spaces, hyphens and apostrophes",
    ),

  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email format")
    .max(100, "Email must not exceed 100 characters")
    .refine((val) => !val.includes("+"), {
      message: "Email aliases with '+' are not allowed",
    }),

  phoneNumber: z
    .string({ error: "Phone number is required" })
    .trim()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits")
    .refine(
      (val) => !["0000000000", "1111111111", "9999999999"].includes(val),
      {
        message: "Please enter a valid phone number",
      },
    ),

  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must not exceed 64 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character",
    )
    .refine((val) => !/\s/.test(val), {
      message: "Password must not contain spaces",
    }),
});

export type RegisterUserInput = z.infer<typeof registerSchema>;
