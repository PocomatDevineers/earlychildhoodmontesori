
import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IPasswordReset extends Document {
  staffId: mongoose.Types.ObjectId;
  email: string;
  otpHash: string;
  attempts: number;
  lastSentAt: Date;
  otpExpiresAt: Date;
  verifiedAt: Date | null;
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const passwordResetSchema = new Schema<IPasswordReset>(
  {
    staffId: {
      type: Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
      unique: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    otpHash: {
      type: String,
      required: true,
      select: false,
    },

    attempts: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    lastSentAt: {
      type: Date,
      required: true,
    },

    otpExpiresAt: {
      type: Date,
      required: true,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    resetTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    resetTokenExpiresAt: {
      type: Date,
      default: null,
    },

    // Cleanup expiry: keep the document until the reset token expires.
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

passwordResetSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const PasswordReset: Model<IPasswordReset> =
  mongoose.models.PasswordReset ??
  mongoose.model<IPasswordReset>(
    "PasswordReset",
    passwordResetSchema
  );

export default PasswordReset;
