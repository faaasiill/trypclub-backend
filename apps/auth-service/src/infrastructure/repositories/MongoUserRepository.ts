import mongoose from "mongoose";
import { UserRepository } from "../../domain/repositories/UserRepository";
import { User } from "../../domain/entities/User";
import { UserModel, UserDocument } from "../database/models/UserModel";
import { AlreadyExistsError } from "../../domain/errors";

export class MongoUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const doc = await UserModel.findOne({ email }).lean<UserDocument>();
    return doc ? this.toEntity(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await UserModel.findById(id).lean<UserDocument>();
    return doc ? this.toEntity(doc) : null;
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    const doc = await UserModel.findOne({
      google_id: googleId,
    }).lean<UserDocument>();

    return doc ? this.toEntity(doc) : null;
  }

  async create(user: User): Promise<void> {
    try {
      await UserModel.create({
        full_name: user.fullName,
        email: user.email,
        phone_number: user.phoneNumber,
        password_hash: user.passwordHash ?? undefined,
        is_verified: user.isVerified,

        google_id: user.googleId ?? null,
        auth_provider: user.authProvider,

        referral_code: user.referralCode,
        joined_date: user.joinedDate,
        is_admin: user.isAdmin,
        refresh_token_hash: user.refreshTokenHash ?? null,
      });
    } catch (error: unknown) {
      const mongoError = error as {
        code?: number;
        keyPattern?: Record<string, unknown>;
      };

      if (mongoError.code === 11000) {
        if (mongoError.keyPattern?.email) {
          throw new AlreadyExistsError("Email already registered");
        }

        if (mongoError.keyPattern?.phone_number) {
          throw new AlreadyExistsError("Phone number already registered");
        }

        if (mongoError.keyPattern?.google_id) {
          throw new AlreadyExistsError("Google account already linked");
        }
      }

      throw error;
    }
  }

  async update(user: User): Promise<void> {
    await UserModel.updateOne(
      { _id: user.id },
      {
        full_name: user.fullName,
        email: user.email,
        phone_number: user.phoneNumber,
        password_hash: user.passwordHash ?? undefined,
        is_verified: user.isVerified,

        google_id: user.googleId,
        auth_provider: user.authProvider,

        referral_code: user.referralCode,
        joined_date: user.joinedDate,
        is_admin: user.isAdmin,
        refresh_token_hash: user.refreshTokenHash ?? undefined,
      },
    );
  }

  private toEntity(doc: UserDocument & { _id: mongoose.Types.ObjectId }): User {
    return User.reconstitute({
      id: doc._id.toString(),
      fullName: doc.full_name,
      email: doc.email,
      phoneNumber: doc.phone_number ?? null,

      passwordHash: doc.password_hash ?? null,

      isVerified: doc.is_verified,

      googleId: doc.google_id ?? null,
      authProvider: (doc.auth_provider as "email" | "google") ?? "email",

      referralCode: doc.referral_code ?? "",
      joinedDate: doc.joined_date,
      isAdmin: doc.is_admin,

      refreshTokenHash: doc.refresh_token_hash ?? null,
    });
  }
}
