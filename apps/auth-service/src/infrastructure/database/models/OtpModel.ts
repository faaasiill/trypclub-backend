import { Schema, model, Document } from "mongoose";
import { OtpPurpose } from "../../../domain/value-objects/Otp";

interface OtpDocument extends Document {
  code: string;
  email: string;
  purpose: OtpPurpose;
  expiresAt: Date;
  attempts: number;
  lastSentAt: Date;
}

const OtpSchema = new Schema<OtpDocument>({
  code: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  purpose: {
    type: String,
    required: true,
    enum: ["email-verification", "password-reset"] satisfies OtpPurpose[],
  },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, required: true },
});

OtpSchema.index({ email: 1, purpose: 1 }, { unique: true });
OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // ttl index

export const OtpModel = model<OtpDocument>("Otp", OtpSchema);
