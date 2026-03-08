import { Schema, model, Document } from "mongoose";

export interface UserDocument extends Document {
  full_name: string;
  email: string;
  phone_number: string | null;
  password_hash: string | null;
  is_verified: boolean;
  google_id: string | null;
  auth_provider: "email" | "google";
  referral_code: string;
  joined_date: Date;
  is_admin: boolean;
  refresh_token_hash: string | null;
}

const userSchema = new Schema<UserDocument>({
  full_name: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  phone_number: {
    type: String,
    unique: true,
    sparse: true,
    required: false,
    default: null,
    trim: true,
  },

  password_hash: {
    type: String,
    required: false,
    default: null,
  },

  is_verified: {
    type: Boolean,
    default: false,
  },

  google_id: {
    type: String,
    default: null,
  },

  auth_provider: {
    type: String,
    enum: ["email", "google"],
    default: "email",
  },

  referral_code: {
    type: String,
    default: "",
  },

  joined_date: {
    type: Date,
    default: Date.now,
  },

  is_admin: {
    type: Boolean,
    default: false,
  },

  refresh_token_hash: {
    type: String,
    default: null,
  },
});

userSchema.index({ google_id: 1 }, { unique: true, sparse: true });

export const UserModel = model<UserDocument>("User", userSchema);