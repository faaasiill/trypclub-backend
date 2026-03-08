import { z } from "zod";
import { GoogleAuthDTO } from "../../../application/dtos/GoogleAuthDTO";

export const googleAuthSchema: z.ZodType<GoogleAuthDTO> = z.object({
  credential: z
    .string({ error: "Google credential is required." })
    .min(1, "Credential cannot be empty."),
});
