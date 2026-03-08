import { IOtpRepository } from "../../application/ports/IOtpRepository";
import { Otp, OtpPurpose } from "../../domain/value-objects/Otp";
import { OtpModel } from "../database/models/OtpModel";

export class MongoOtpRepository implements IOtpRepository {
  async findByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<Otp | null> {
    const doc = await OtpModel.findOne({ email, purpose }).lean();
    if (!doc) return null;

    return Otp.reconstitute({
      code: doc.code,
      email: doc.email,
      purpose: doc.purpose as OtpPurpose,
      expiresAt: doc.expiresAt,
      attempts: doc.attempts,
      lastSentAt: doc.lastSentAt,
    });
  }

  async save(otp: Otp): Promise<void> {
    await OtpModel.findOneAndUpdate(
      { email: otp.email, purpose: otp.purpose },
      {
        code: otp.code,
        email: otp.email,
        purpose: otp.purpose,
        expiresAt: otp.expiresAt,
        attempts: otp.attempts,
        lastSentAt: otp.lastSentAt,
      },
      { upsert: true, new: true },
    );
  }

  async deleteByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<void> {
    await OtpModel.deleteOne({ email, purpose });
  }
}
