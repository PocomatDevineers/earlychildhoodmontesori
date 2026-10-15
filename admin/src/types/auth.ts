// src/types/auth.ts


// src/types/auth.ts
export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: string;
  image?: string;
  status?: string;
  createdAt?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// ---------- Password reset ----------
export interface ForgotPasswordInput {
  email: string;
}

export interface VerifyResetOtpInput {
  email: string;
  otp: string;
}

/** Inner payload the server returns on success. */
export interface ResetOtpData {
  resetToken: string;
  expiresAt: string;
}

/** Full envelope returned by axios. */
export interface VerifyResetOtpEnvelope {
  success: boolean;
  message: string;
  data: ResetOtpData;
}

export interface ResetPasswordInput {
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MessageResponse {
  success: boolean;
  message: string;
}