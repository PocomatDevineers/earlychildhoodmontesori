
import rateLimit from "express-rate-limit";

function createLimiter(
  windowMs: number,
  limit: number,
  message: string
) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });
}

export const forgotPasswordLimiter = createLimiter(
  15 * 60 * 1000,
  5,
  "Too many password reset requests. Please try again later."
);

export const verifyResetOtpLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many verification attempts. Please try again later."
);

export const resetPasswordLimiter = createLimiter(
  15 * 60 * 1000,
  5,
  "Too many password reset attempts. Please try again later."
);
