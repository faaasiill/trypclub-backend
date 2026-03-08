import { z } from "zod";
import { LoginUserDTO } from "../../../application/dtos/LoginUserDTO";

export const loginSchema: z.ZodType<LoginUserDTO> = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});
