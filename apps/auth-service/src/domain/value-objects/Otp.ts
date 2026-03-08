import crypto from "crypto";

// Constants
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN = 60 * 1000; // 60 seconds
const OTP_MAX_ATTEMPTS = 3;

// Types
export type OtpPurpose = "email-verification" | "password-reset";

export interface OtpProps {
  code: string;
  email: string;
  purpose: OtpPurpose;
  expiresAt: Date;
  attempts: number;
  lastSentAt: Date;
}

// Value Object
export class Otp {
  private constructor(private readonly props: OtpProps) {}

  // Getters
  get code() {
    return this.props.code;
  }
  get email() {
    return this.props.email;
  }
  get purpose() {
    return this.props.purpose;
  }
  get expiresAt() {
    return this.props.expiresAt;
  }
  get attempts() {
    return this.props.attempts;
  }
  get lastSentAt() {
    return this.props.lastSentAt;
  }

  static generate(email: string, purpose: OtpPurpose): Otp {
    const code = crypto.randomInt(100_000, 999_999).toString();
    return new Otp({
      code,
      email,
      purpose,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      attempts: 0,
      lastSentAt: new Date(),
    });
  }

  static reconstitute(props: OtpProps): Otp {
    return new Otp(props);
  }

  isExpired(): boolean {
    return new Date() > this.props.expiresAt;
  }

  isMaxAttemptsReached(): boolean {
    return this.props.attempts >= OTP_MAX_ATTEMPTS;
  }

  canResend(): boolean {
    return Date.now() - this.props.lastSentAt.getTime() >= OTP_RESEND_COOLDOWN;
  }

  secondsUntilResend(): number {
    const elapsed = Date.now() - this.props.lastSentAt.getTime();
    return Math.max(0, Math.ceil((OTP_RESEND_COOLDOWN - elapsed) / 1000));
  }

  incrementAttempts(): Otp {
    return new Otp({ ...this.props, attempts: this.props.attempts + 1 });
  }

  refresh(): Otp {
    return Otp.generate(this.props.email, this.props.purpose);
  }
}
