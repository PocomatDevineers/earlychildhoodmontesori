
import { Schema, model, Document, Model, Types } from "mongoose";
import bcrypt from "bcryptjs";
import { STAFF_STATUSES, type StaffStatus } from "../db/enums.js";

export interface IStaff {
  fullName: string;
  email: string;
  image: string;
  imagePublicId?: string | null;
  passwordHash?: string | null;
  role: string;
  about: string;
  status: StaffStatus;
  deletedAt?: Date | null;
  passwordChangedAt?: Date | null;
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StaffDocument extends IStaff, Document<Types.ObjectId> {
  comparePassword(candidate: string): Promise<boolean>;
}

export interface StaffModel extends Model<StaffDocument> {
  hashPassword(plain: string): Promise<string>;
}

const staffSchema = new Schema<StaffDocument, StaffModel>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 200,
      match: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
    },
    image: { type: String, required: true },
    imagePublicId: { type: String, default: null },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    about: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: STAFF_STATUSES as unknown as string[],
      default: "Active",
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
      select: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete (ret as any).__v;
        delete (ret as any).passwordHash;
        delete (ret as any).tokenVersion;
        delete (ret as any).passwordChangedAt;
        return ret;
      },
    },
  }
);

staffSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null } }
);

staffSchema.index({ fullName: "text", role: "text", about: "text" });

staffSchema.statics.hashPassword = (plain: string) =>
  bcrypt.hash(plain, 12);

staffSchema.methods.comparePassword = function (
  candidate: string
): Promise<boolean> {
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.passwordHash);
};

export const Staff = model<StaffDocument, StaffModel>(
  "Staff",
  staffSchema
);
