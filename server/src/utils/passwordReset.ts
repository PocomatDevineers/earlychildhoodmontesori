
import {
  createHmac,
  createHash,
  randomInt,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { env } from "../config/env.js";

export function generateOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(staffId: string, otp: string): string {
  return createHmac("sha256", env.PASSWORD_RESET_OTP_PEPPER)
    .update(`${staffId}:${otp}`)
    .digest("hex");
}

export function generateResetToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function secureEqualHex(a: string, b: string): boolean {
  if (
    !/^[a-f0-9]{64}$/i.test(a) ||
    !/^[a-f0-9]{64}$/i.test(b)
  ) {
    return false;
  }

  return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}
