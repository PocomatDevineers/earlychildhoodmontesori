
import type { Request, Response } from "express";
import { Types } from "mongoose";

import type { loginAdminInput } from "../validators/auth.js";
import { Staff } from "../models/Staff.js";
import { HttpError } from "../middleware/errorHandler.js";
import {
  signAccessToken,
  signRefreshToken,
} from "../utils/token.js";
import {
  clearAuthCookies,
  setAuthCookies,
} from "../utils/cookies.js";

export async function adminLogin(
  req: Request,
  res: Response
): Promise<void> {
  const { email, password } = req.body as loginAdminInput;

  const normalizedEmail = email.toLowerCase().trim();

  const existingAdmin = await Staff.findOne({
    email: normalizedEmail,
    deletedAt: null,
    status: "Active",
  }).select("+passwordHash");

  if (!existingAdmin) {
    throw new HttpError(401, "Invalid email or password");
  }

  // This endpoint is specifically for administrators.
  // If your schema uses different admin role names, adjust
  // this allowlist to match your actual role enum.
  const allowedAdminRoles = ["ADMIN", "SUPER_ADMIN"];
  const role = String(existingAdmin.role).toUpperCase();

  if (!allowedAdminRoles.includes(role)) {
    throw new HttpError(401, "Invalid email or password");
  }

  if (!existingAdmin.passwordHash) {
    throw new HttpError(401, "Invalid email or password");
  }

  const isMatch = await existingAdmin.comparePassword(password);

  if (!isMatch) {
    throw new HttpError(401, "Invalid email or password");
  }

  const payload = {
    sub: existingAdmin._id.toString(),
    email: existingAdmin.email,
    username: existingAdmin.fullName,
    role: existingAdmin.role,
    tokenVersion: existingAdmin.tokenVersion ?? 0,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: existingAdmin._id.toString(),
        email: existingAdmin.email,
        username: existingAdmin.fullName,
        role: existingAdmin.role,
      },
    },
  });
}



export async function me(
  req: Request,
  res: Response
): Promise<void> {
  const userId = req.user?.id;

  if (!userId) {
    throw new HttpError(401, "Not authenticated");
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new HttpError(401, "Invalid session");
  }

  const admin = await Staff.findOne({
    _id: userId,
    deletedAt: null,
    status: "Active",
  })
    .select(
      "fullName email role image status createdAt tokenVersion"
    )
    .lean();

  if (!admin) {
    throw new HttpError(401, "Account no longer exists");
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: admin._id.toString(),
        email: admin.email,
        username: admin.fullName,
        role: admin.role,
        image: admin.image,
        status: admin.status,
        createdAt: admin.createdAt,
      },
    },
  });
}



export async function adminLogout(
  _req: Request,
  res: Response
): Promise<void> {
  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    data: {
      message: "Logged out",
    },
  });
}
