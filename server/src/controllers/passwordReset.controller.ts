
import crypto, {
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import mongoose from "mongoose";
import type { Request, Response, NextFunction } from "express";

import { env } from "../config/env.js";
import PasswordReset from "../models/PasswordReset.js";
import {
  forgotPasswordSchema,
  verifyResetOtpSchema,
  resetPasswordSchema,
} from "../validators/passwordReset.js";
import { Staff } from "../models/Staff.js";
import { sendPasswordResetOtp } from "../utils/email.service.js";

const GENERIC_FORGOT_MESSAGE =
  "If an eligible account exists, a verification code will be sent.";

class InvalidResetError extends Error {}

function hashOtp(otp: string): string {
  return crypto
    .createHmac("sha256", env.PASSWORD_RESET_OTP_PEPPER)
    .update(otp)
    .digest("hex");
}

function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}



function constantTimeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");

  return (
    a.length === b.length &&
    a.length > 0 &&
    timingSafeEqual(a, b)
  );
}



function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

/**
 * POST /forgot-password
 */
export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();

    const staff = await Staff.findOne({
      email,
      status: "Active",
      deletedAt: null,
    }).select("+passwordHash");

    console.log(staff);

    if (!staff || !staff.passwordHash) {
      res.status(200).json({
        success: true,
        message: GENERIC_FORGOT_MESSAGE,
      });
      return;
    }

    const now = new Date();

    const cooldownBefore = new Date(
      now.getTime() -
        env.PASSWORD_RESET_RESEND_COOLDOWN_SECONDS * 1000
    );

    const otp = randomInt(0, 1_000_000)
      .toString()
      .padStart(6, "0");

    const otpHash = hashOtp(otp);

    const otpExpiresAt = new Date(
      now.getTime() +
        env.PASSWORD_RESET_OTP_TTL_MINUTES * 60 * 1000
    );

    const resetTokenExpiresAt = new Date(
      now.getTime() +
        env.PASSWORD_RESET_TOKEN_TTL_MINUTES * 60 * 1000
    );

    const updateFields = {
      email,
      otpHash,
      attempts: 0,
      lastSentAt: now,
      otpExpiresAt,
      verifiedAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      expiresAt: resetTokenExpiresAt,
    };

    let challenge;

    const existingChallenge = await PasswordReset.findOne({
      staffId: staff._id,
    });

    if (existingChallenge) {
      challenge = await PasswordReset.findOneAndUpdate(
        {
          staffId: staff._id,
          lastSentAt: mongoose.trusted({
            $lte: cooldownBefore,
          }),
        },
        {
          $set: updateFields,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!challenge) {
        res.status(200).json({
          success: true,
          message: GENERIC_FORGOT_MESSAGE,
        });
        return;
      }
    } else {
      try {
        challenge = await PasswordReset.create({
          staffId: staff._id,
          ...updateFields,
        });
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          res.status(200).json({
            success: true,
            message: GENERIC_FORGOT_MESSAGE,
          });
          return;
        }

        throw error;
      }
    }

    try {
      await sendPasswordResetOtp(email, otp);
    } catch(error) {
      await PasswordReset.deleteOne({
        _id: challenge._id,
        otpHash,
      }).catch(() => undefined);

      console.error("Password reset email delivery failed",error);

      res.status(200).json({
        success: true,
        message: GENERIC_FORGOT_MESSAGE,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: GENERIC_FORGOT_MESSAGE,
    });
  } catch (error) {
    next(error);
  }
}




/**
 * POST /verify-reset-otp
 */
export async function verifyResetOtp(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = verifyResetOtpSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid email or verification code.",
      });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();
    const { otp } = parsed.data;
    const now = new Date();

    const staff = await Staff.findOne({
      email,
      status: "Active",
      deletedAt: null,
    })
      .select("_id")
      .lean();

    if (!staff) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
      return;
    }



    // All comparison operators in filters are explicitly trusted.
    // This keeps sanitizeFilter enabled for other query input.
    const challenge = await PasswordReset.findOneAndUpdate(
      {
        staffId: staff._id,
        email,
        verifiedAt: null,
        otpExpiresAt: mongoose.trusted({
          $gt: now,
        }),
        expiresAt: mongoose.trusted({
          $gt: now,
        }),
        attempts: mongoose.trusted({
          $lt: env.PASSWORD_RESET_MAX_ATTEMPTS,
        }),
      },
      {
        $inc: { attempts: 1 },
      },
      {
        new: true,
      }
    ).select("+otpHash");

    if (!challenge) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
      return;
    }

    const submittedHash = hashOtp(otp);

    if (!constantTimeEqual(submittedHash, challenge.otpHash)) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
      return;
    }

    const resetToken = randomBytes(32).toString("base64url");
    const resetTokenHash = hashResetToken(resetToken);

    const resetTokenExpiresAt = new Date(
      Date.now() +
        env.PASSWORD_RESET_TOKEN_TTL_MINUTES * 60 * 1000
    );

    const verifiedAt = new Date();

    const verified = await PasswordReset.findOneAndUpdate(
      {
        _id: challenge._id,
        staffId: staff._id,
        email,
        otpHash: challenge.otpHash,
        verifiedAt: null,
        otpExpiresAt: mongoose.trusted({
          $gt: verifiedAt,
        }),
        expiresAt: mongoose.trusted({
          $gt: verifiedAt,
        }),
      },
      {
        $set: {
          verifiedAt,
          resetTokenHash,
          resetTokenExpiresAt,
          expiresAt: resetTokenExpiresAt,
        },
      },
      {
        new: true,
      }
    );

    if (!verified) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Verification successful.",
      data: {
        resetToken,
        expiresAt: resetTokenExpiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /reset-password
 */



export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid password reset request.",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    const { resetToken, newPassword } = parsed.data;
    const resetTokenHash = hashResetToken(resetToken);
    const now = new Date();

    const challenge = await PasswordReset.findOne({
      resetTokenHash,
      verifiedAt: mongoose.trusted({
        $ne: null,
      }),
      resetTokenExpiresAt: mongoose.trusted({
        $gt: now,
      }),
      expiresAt: mongoose.trusted({
        $gt: now,
      }),
    })
      .select("+resetTokenHash")
      .lean();

    if (!challenge) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
      return;
    }

    const newPasswordHash = await Staff.hashPassword(newPassword);

    // This transaction requires a transaction-capable MongoDB deployment.
    await mongoose.connection.transaction(async (session) => {
      const transactionNow = new Date();

      const consumed = await PasswordReset.findOneAndUpdate(
        {
          _id: challenge._id,
          staffId: challenge.staffId,
          resetTokenHash,
          verifiedAt: mongoose.trusted({
            $ne: null,
          }),
          resetTokenExpiresAt: mongoose.trusted({
            $gt: transactionNow,
          }),
          expiresAt: mongoose.trusted({
            $gt: transactionNow,
          }),
        },
        {
          $set: {
            resetTokenHash: null,
            resetTokenExpiresAt: null,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!consumed) {
        throw new InvalidResetError(
          "Reset token already used or expired"
        );
      }

      const updatedStaff = await Staff.findOneAndUpdate(
        {
          _id: challenge.staffId,
          status: "Active",
          deletedAt: null,
        },
        {
          $set: {
            passwordHash: newPasswordHash,
            passwordChangedAt: new Date(),
          },
          $inc: {
            tokenVersion: 1,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedStaff) {
        throw new InvalidResetError(
          "Account is no longer eligible"
        );
      }

      await PasswordReset.deleteMany(
        { staffId: challenge.staffId },
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message:
        "Password reset successful. Please log in with your new password.",
    });
  } catch (error) {
    if (error instanceof InvalidResetError) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
      return;
    }

    next(error);
  }
}
