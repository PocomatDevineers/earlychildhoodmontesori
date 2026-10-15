
import type { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { HttpError } from "./errorHandler.js";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  setAuthCookies,
  clearAuthCookies,
} from "../utils/cookies.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  type TokenPayload,
} from "../utils/token.js";
import { Staff } from "../models/Staff.js";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

async function isCurrentSession(payload: TokenPayload): Promise<boolean> {
  if (!Types.ObjectId.isValid(payload.sub)) return false;

  const staff = await Staff.findOne({
    _id: payload.sub,
    deletedAt: null,
    status: "Active",
  })
    .select("email fullName role tokenVersion")
    .lean();

  if (!staff) return false;

  return (
    staff.email === payload.email &&
    staff.fullName === payload.username &&
    staff.role === payload.role &&
    (staff.tokenVersion ?? 0) === payload.tokenVersion
  );
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[ACCESS_COOKIE];

  if (!token) {
    return next(new HttpError(401, "Not authenticated"));
  }

  try {
    const payload = verifyAccessToken(token);

    if (!(await isCurrentSession(payload))) {
      return next(new HttpError(401, "Invalid or expired session"));
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      username: payload.username,
      role: payload.role,
    };

    return next();
  } catch {
    return next(new HttpError(401, "Invalid or expired session"));
  }
}

export async function refreshSession(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];

    if (!token) {
      throw new HttpError(401, "Invalid or expired session");
    }

    const payload = verifyRefreshToken(token);

    if (!(await isCurrentSession(payload))) {
      clearAuthCookies(res);
      throw new HttpError(401, "Invalid or expired session");
    }

    const newPayload = {
      sub: payload.sub,
      email: payload.email,
      username: payload.username,
      role: payload.role,
      tokenVersion: payload.tokenVersion,
    };

    setAuthCookies(
      res,
      signAccessToken(newPayload),
      signRefreshToken(newPayload)
    );

    res.status(200).json({
      success: true,
      data: { message: "Session refreshed" },
    });
  } catch {
    clearAuthCookies(res);
    return next(new HttpError(401, "Invalid or expired session"));
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      return next(new HttpError(401, "Not authenticated"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new HttpError(403, "You do not have permission to access this resource")
      );
    }

    next();
  };
}
