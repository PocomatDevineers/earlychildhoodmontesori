import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { post } from "@/lib/api/client";

import type { ApiErrorShape, Envelope } from "@/types/api";
import type {
  ForgotPasswordInput,
  MessageResponse,
  ResetOtpData,
  ResetPasswordInput,
  VerifyResetOtpInput,
} from "@/types/auth";
import { ENDPOINTS } from "@/lib/api/endPoints";

export function useForgotPassword() {
  return useMutation<MessageResponse, ApiErrorShape, ForgotPasswordInput>({
    mutationFn: async (input) =>
      post<MessageResponse>(ENDPOINTS.auth.forgotPassword, input),
    onSuccess: (res) => toast.success(res.message ?? "Verification code sent"),
    onError: (err) => toast.error(err.message ?? "Failed to send code"),
  });
}

export function useVerifyResetOtp() {
  return useMutation<ResetOtpData, ApiErrorShape, VerifyResetOtpInput>({
    mutationFn: async (input) => {
      const res = await post<Envelope<ResetOtpData>>(ENDPOINTS.auth.verifyOtp, input);
      return res.data;
    },
    onSuccess: () => toast.success("Code verified"),
    onError: (err) => toast.error(err.message ?? "Invalid or expired code"),
  });
}

export function useResetPassword() {
  return useMutation<MessageResponse, ApiErrorShape, ResetPasswordInput>({
    mutationFn: async (input) =>
      post<MessageResponse>(ENDPOINTS.auth.resetPassword, input),
    onSuccess: (res) => toast.success(res.message ?? "Password reset successful"),
    onError: (err) => toast.error(err.message ?? "Failed to reset password"),
  });
}