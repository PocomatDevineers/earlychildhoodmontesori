// src/validators/staff.ts
import { z } from "zod";
import { STAFF_STATUSES } from "../db/enums.js";
import { Types } from "mongoose";

const ADMIN_ROLE = "ADMIN";

// ---------- Create ----------
export const createStaffSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160),
    email: z.string().trim().toLowerCase().email().max(200),
    password: z.string().min(8).max(200).optional(),
    role: z.string().trim().min(1).max(100),
    about: z.string().trim().min(1).max(5000),
    status: z.enum(STAFF_STATUSES).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const isAdmin = data.role.trim().toUpperCase() === ADMIN_ROLE;

    if (isAdmin) {
      if (!data.password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password"],
          message: "Password is required for admin staff",
        });
      } else if (data.password.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password"],
          message: "Password must be at least 8 characters",
        });
      }
    } else if (data.password !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Password is not allowed for non-admin staff",
      });
    }
  });

export type CreateStaffInput = z.infer<typeof createStaffSchema>;

// ---------- Update ----------
// All fields optional, but the same strict password rule applies:
//  - if final role is ADMIN  => password optional (keep existing) OR new password (min 8)
//  - if final role is non-ADMIN => password MUST NOT be sent
// The controller will resolve the FINAL role (existing or provided) for the check,
// so we can only validate the *provided* combination here; the controller
// re-checks against the DB's current role.
export const updateStaffSchema = z
  .object({
    fullName: z.string().trim().min(2).max(160).optional(),
    email: z.string().trim().toLowerCase().email().max(200).optional(),
    password: z.string().min(8).max(200).optional(),
    role: z.string().trim().min(1).max(100).optional(),
    about: z.string().trim().min(1).max(5000).optional(),
    status: z.enum(STAFF_STATUSES).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    // Only validate here if `role` is explicitly provided.
    // (If role isn't provided, the controller validates against the stored role.)
    if (data.role === undefined) return;

    const isAdmin = data.role.trim().toUpperCase() === ADMIN_ROLE;
    if (!isAdmin && data.password !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Password is not allowed for non-admin staff",
      });
    }
  });

export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;

// ---------- List ----------
export const listStaffQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  role: z.string().trim().max(100).optional(),
  status: z.enum(["All", "Active", "Inactive"]).optional(),
});

export type ListStaffQuery = z.infer<typeof listStaffQuerySchema>;

// ---------- Param ----------
export const staffIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => Types.ObjectId.isValid(val), {
      message: "Invalid staff id",
    }),
});

export type StaffIdParam = z.infer<typeof staffIdParamSchema>;