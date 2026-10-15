
// src/routes/passwordReset.routes.ts

import { Router } from "express";

import {
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../controllers/passwordReset.controller.js";

import {
  forgotPasswordLimiter,
  verifyResetOtpLimiter,
  resetPasswordLimiter,
} from "../middleware/passwordResetRateLimiter.js";

import { asyncHandler } from "../middleware/errorHandler.js";
import { validate } from "../middleware/validate.js";

import {
  forgotPasswordSchema,
  verifyResetOtpSchema,
  resetPasswordSchema,
} from "../validators/passwordReset.js";

const resetPasswordRouter = Router();

// Request password reset OTP
resetPasswordRouter.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate({ body: forgotPasswordSchema }),
  asyncHandler(forgotPassword)
);

// Verify OTP and receive reset token
resetPasswordRouter.post(
  "/verify-reset-otp",
  verifyResetOtpLimiter,
  validate({ body: verifyResetOtpSchema }),
  asyncHandler(verifyResetOtp)
);

// Reset password using the verified reset token
resetPasswordRouter.post(
  "/reset-password",
  resetPasswordLimiter,
  validate({ body: resetPasswordSchema }),
  asyncHandler(resetPassword)
);

export default resetPasswordRouter;
