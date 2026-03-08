import nodemailer from "nodemailer";
import { IEmailService } from "../../application/ports/IEmailService";
import { passwordResetTemplate } from "./templates/passwordReset.template";
import { verificationEmailTemplate } from "./templates/verification.template";

export class NodemailerEmailService implements IEmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendOtp(email: string, otp: string): Promise<void> {
    await this.transporter.sendMail({
      from: `"TRYPCLUB" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Verify your TRYPCLUB account",
      html: verificationEmailTemplate(otp),
    });
  }

  async sendPasswordResetOtp(email: string, otp: string): Promise<void> {
    await this.transporter.sendMail({
      from: `"TRYPCLUB" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Reset your TRYPCLUB password",
      html: passwordResetTemplate(otp),
    });
  }
}
