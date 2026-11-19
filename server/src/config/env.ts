
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../..");

const NODE_ENV = process.env.NODE_ENV ?? "development";

dotenv.config({
  path: path.join(rootDir, `.env.${NODE_ENV}`),
});

function required(key: string): string {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }

  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key]?.trim() ?? fallback;
}

function num(key: string, fallback: number): number {
  const raw = process.env[key];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const parsed = Number(raw);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Env var ${key} must be a finite number`);
  }

  return parsed;
}

function positiveInteger(key: string, fallback: number): number {
  const value = num(key, fallback);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`Env var ${key} must be a positive integer`);
  }

  return value;
}

function bool(key: string, fallback: boolean): boolean {
  const raw = process.env[key];

  if (raw === undefined) return fallback;

  if (raw === "true" || raw === "1") return true;
  if (raw === "false" || raw === "0") return false;

  throw new Error(`Env var ${key} must be true, false, 1, or 0`);
}

const isProduction = NODE_ENV === "production";

const JWT_ACCESS_SECRET = required("JWT_ACCESS_SECRET");
const JWT_REFRESH_SECRET = required("JWT_REFRESH_SECRET");

if (
  Buffer.byteLength(JWT_ACCESS_SECRET, "utf8") < 32 ||
  Buffer.byteLength(JWT_REFRESH_SECRET, "utf8") < 32
) {
  throw new Error("JWT secrets must each contain at least 32 bytes");
}

if (JWT_ACCESS_SECRET === JWT_REFRESH_SECRET) {
  throw new Error("Access and refresh JWT secrets must be different");
}

const PASSWORD_RESET_OTP_PEPPER = required(
  "PASSWORD_RESET_OTP_PEPPER"
);

if (
  Buffer.byteLength(PASSWORD_RESET_OTP_PEPPER, "utf8") < 32
) {
  throw new Error(
    "PASSWORD_RESET_OTP_PEPPER must contain at least 32 bytes"
  );
}

const PASSWORD_RESET_OTP_TTL_MINUTES = positiveInteger(
  "PASSWORD_RESET_OTP_TTL_MINUTES",
  10
);

const PASSWORD_RESET_TOKEN_TTL_MINUTES = positiveInteger(
  "PASSWORD_RESET_TOKEN_TTL_MINUTES",
  10
);

const PASSWORD_RESET_MAX_ATTEMPTS = positiveInteger(
  "PASSWORD_RESET_MAX_ATTEMPTS",
  5
);

const PASSWORD_RESET_RESEND_COOLDOWN_SECONDS = positiveInteger(
  "PASSWORD_RESET_RESEND_COOLDOWN_SECONDS",
  60
);

if (PASSWORD_RESET_OTP_TTL_MINUTES > 30) {
  throw new Error(
    "PASSWORD_RESET_OTP_TTL_MINUTES must not exceed 30"
  );
}

if (PASSWORD_RESET_TOKEN_TTL_MINUTES > 30) {
  throw new Error(
    "PASSWORD_RESET_TOKEN_TTL_MINUTES must not exceed 30"
  );
}

if (PASSWORD_RESET_MAX_ATTEMPTS > 10) {
  throw new Error(
    "PASSWORD_RESET_MAX_ATTEMPTS must not exceed 10"
  );
}

const EMAIL_USER = required("EMAIL_USER");
const EMAIL_PASSWORD = required("EMAIL_PASSWORD");

export const env = Object.freeze({
  NODE_ENV,
  isProduction,
  isDevelopment: NODE_ENV === "development",
  isTest: NODE_ENV === "test",

  HOST: optional("HOST", "0.0.0.0"),
  PORT: positiveInteger("PORT", 3000),

  CORS_ORIGIN: optional(
    "CORS_ORIGIN",
    "http://localhost:5173",
    
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  TRUST_PROXY: bool("TRUST_PROXY", false),

  RATE_LIMIT_WINDOW_MS: positiveInteger(
    "RATE_LIMIT_WINDOW_MS",
    15 * 60 * 1000
  ),

  RATE_LIMIT_MAX: positiveInteger("RATE_LIMIT_MAX", 300),

  DATABASE_URL: required("DATABASE_URL"),

  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,

  ACCESS_TOKEN_TTL: required("ACCESS_TOKEN_TTL"),
  REFRESH_TOKEN_TTL: required("REFRESH_TOKEN_TTL"),

  COOKIE_DOMAIN: optional("COOKIE_DOMAIN", ""),
  COOKIE_SECURE: bool("COOKIE_SECURE", isProduction),

  CLOUDINARY_CLOUD_NAME: required("CLOUDINARY_CLOUD_NAME"),
  CLOUDINARY_API_KEY: required("CLOUDINARY_API_KEY"),
  CLOUDINARY_API_SECRET: required("CLOUDINARY_API_SECRET"),

  UPLOAD_MAX_FILE_SIZE_MB: positiveInteger(
    "UPLOAD_MAX_FILE_SIZE_MB",
    5
  ),

  EMAIL_USER,
  EMAIL_PASSWORD,

  PASSWORD_RESET_OTP_PEPPER,
  PASSWORD_RESET_OTP_TTL_MINUTES,
  PASSWORD_RESET_TOKEN_TTL_MINUTES,
  PASSWORD_RESET_MAX_ATTEMPTS,
  PASSWORD_RESET_RESEND_COOLDOWN_SECONDS,
});
