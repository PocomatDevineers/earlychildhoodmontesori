
import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASSWORD,
  },
});

export async function sendPasswordResetOtp(
  email: string,
  otp: string
): Promise<void> {
  await transporter.sendMail({
    from: {
      name: "Early Childhood Montessori",
      address: env.EMAIL_USER,
    },
    to: email,
    subject: "Password reset verification code",
    text: [
      `Your verification code is ${otp}.`,
      `It expires in ${env.PASSWORD_RESET_OTP_TTL_MINUTES} minutes.`,
      "Do not share this code with anyone.",
      "If you did not request a password reset, ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
        <h2>Password reset</h2>
        <p>Use this verification code to continue:</p>
        <p style="font-size:30px;font-weight:bold;letter-spacing:8px">
          ${otp}
        </p>
        <p>
          This code expires in
          ${env.PASSWORD_RESET_OTP_TTL_MINUTES} minutes.
        </p>
        <p>Do not share this code with anyone.</p>
        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
}
