import { Otp, OtpPurpose } from "../../domain/value-objects/Otp";

export interface IOtpRepository {
  findByEmailAndPurpose(
    email: string,
    purpose: OtpPurpose,
  ): Promise<Otp | null>;
  save(otp: Otp): Promise<void>;
  deleteByEmailAndPurpose(email: string, purpose: OtpPurpose): Promise<void>;
}
