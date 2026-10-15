export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  role: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface VerifyResetOtpInput {
  email: string;
  otp: string;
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

export interface ResetOtpData {
  resetToken: string;
}