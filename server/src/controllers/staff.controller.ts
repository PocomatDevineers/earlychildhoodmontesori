// src/controllers/staff.controller.ts
import type { Request, Response } from "express";
import { Staff, type StaffDocument } from "../models/Staff.js";
import { HttpError } from "../middleware/errorHandler.js";
import { CLOUDINARY_FOLDERS } from "../constants/folders.js";
import type {
  CreateStaffInput,
  ListStaffQuery,
  UpdateStaffInput,
  StaffIdParam,
} from "../validators/staff.js";
import { CloudinaryService } from "../utils/cloudinery.service.js";
import type { QueryFilter } from "mongoose";

const ADMIN_ROLE = "ADMIN";

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isAdminRole(role: string): boolean {
  return role.trim().toUpperCase() === ADMIN_ROLE;
}

const ROLE_GROUPS = {
  Admins: "ADMIN",
  Teachers: "TEACHER",
  Operators: "OPERATOR",
} as const;

// ============================================================
// CREATE
// ============================================================
export async function createStaff(req: Request, res: Response): Promise<void> {
  const { fullName, email, password, role, about, status } =
    req.body as CreateStaffInput;

  const isAdmin = isAdminRole(role);

  if (isAdmin && !password) {
    throw new HttpError(400, "Password is required for admin staff");
  }
  if (!isAdmin && password !== undefined) {
    throw new HttpError(400, "Password is not allowed for non-admin staff");
  }

  const file = req.file;
  if (!file) throw new HttpError(400, "Staff image is required");

  const existing = await Staff.findOne({ email, deletedAt: null }).lean();
  if (existing) {
    throw new HttpError(409, "A staff member with this email already exists");
  }

  const uploaded = await CloudinaryService.uploadBuffer(
    file.buffer,
    CLOUDINARY_FOLDERS.STAFF
  );

  try {
    const passwordHash = isAdmin ? await Staff.hashPassword(password!) : null;

    const staff = await Staff.create({
      fullName,
      email,
      role,
      about,
      passwordHash,
      image: uploaded.url,
      imagePublicId: uploaded.publicId,
      ...(status !== undefined && { status }),
    });

    res.status(201).json({ success: true, data: staff });
  } catch (err) {
    await CloudinaryService.deleteImage(uploaded.publicId);
    throw err;
  }
}

// ============================================================
// GET ALL
// ============================================================
export async function getAllStaff(req: Request, res: Response): Promise<void> {
  const { search, role, status } = req.query as unknown as ListStaffQuery;

  const filter: QueryFilter<StaffDocument> = { deletedAt: null };

  if (role && role !== "All") {
    const normalized = ROLE_GROUPS[role as keyof typeof ROLE_GROUPS] ?? role;
    filter.role = new RegExp(`^${escapeRegex(normalized)}$`, "i");
  }

  if (status && status !== "All") {
    filter.status = status;
  }

  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { fullName: rx },
      { email: rx },
      { about: rx },
      { role: rx },
    ];
  }

  const [staff, countAgg] = await Promise.all([
    Staff.find(filter)
      .select("-passwordHash -deletedAt")
      .sort({ createdAt: -1 })
      .lean(),
    Staff.aggregate<{ _id: string; count: number }>([
      { $match: { deletedAt: null } },
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]),
  ]);

  const byRole = countAgg.reduce<Record<string, number>>((acc, c) => {
    acc[c._id] = c.count;
    return acc;
  }, {});

  const counts = {
    All: Object.values(byRole).reduce((a, b) => a + b, 0),
    Admins: byRole.ADMIN ?? 0,
    Teachers: byRole.TEACHER ?? 0,
    Operators: byRole.OPERATOR ?? 0,
  };

  res.status(200).json({
    success: true,
    data: { staff, counts },
  });
}

// ============================================================
// UPDATE
// ============================================================
export async function updateStaff(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as StaffIdParam;
  const body = req.body as UpdateStaffInput;

  console.log(id);

  const staff = await Staff.findOne({ _id: id, deletedAt: null }).select(
    "+passwordHash"
  );
  if (!staff) throw new HttpError(404, "Staff member not found");

  // ---- Resolve FINAL role (existing or provided) ----
  const finalRole = body.role !== undefined ? body.role : staff.role;
  const wasAdmin = isAdminRole(staff.role);
  const willBeAdmin = isAdminRole(finalRole);

  // ---- Strict password rules against FINAL role ----
  // Non-admin (final) must not receive a password.
  if (!willBeAdmin && body.password !== undefined) {
    throw new HttpError(400, "Password is not allowed for non-admin staff");
  }

  // Admin (final): if they previously had no password AND none is provided => reject.
  // (i.e. promoting a non-admin to admin requires setting a password.)
  if (willBeAdmin && !wasAdmin && !body.password) {
    throw new HttpError(
      400,
      "Password is required when assigning the admin role"
    );
  }

  // ---- Email uniqueness check (if changing) ----
  if (body.email && body.email !== staff.email) {
    const dup = await Staff.findOne({
      email: body.email,
      deletedAt: null,
    }).lean();

    if (dup && String(dup._id) !== String(staff._id)) {
      throw new HttpError(409, "A staff member with this email already exists");
    }
    staff.email = body.email;
  }

  // ---- Optional image replacement ----
  const file = req.file as Express.Multer.File | undefined;
  let uploaded: { url: string; publicId: string } | undefined;

  if (file) {
    uploaded = await CloudinaryService.uploadBuffer(
      file.buffer,
      CLOUDINARY_FOLDERS.STAFF
    );
  }

  try {
    // Simple fields
    if (body.fullName !== undefined) staff.fullName = body.fullName;
    if (body.role !== undefined) staff.role = body.role;
    if (body.about !== undefined) staff.about = body.about;
    if (body.status !== undefined) staff.status = body.status;

    // Password handling
    if (willBeAdmin && body.password) {
      staff.passwordHash = await Staff.hashPassword(body.password);
    } else if (!willBeAdmin) {
      // Demoting to non-admin => clear password
      staff.passwordHash = null;
    }
    // (willBeAdmin && no password && wasAdmin) => keep existing password

    // Image handling (do last so we only delete old after successful upload)
    if (uploaded) {
      const oldPublicId = staff.imagePublicId;
      staff.image = uploaded.url;
      staff.imagePublicId = uploaded.publicId;
      if (oldPublicId) {
        await CloudinaryService.deleteImage(oldPublicId).catch(() => { });
      }
    }

    await staff.save();

    // Strip passwordHash in response
    const out = staff.toObject();
    delete (out as any).passwordHash;

    res.status(200).json({ success: true, data: out });
  } catch (err) {
    if (uploaded) {
      await CloudinaryService.deleteImage(uploaded.publicId).catch(() => { });
    }
    throw err;
  }
}

// ============================================================
// DELETE (soft delete + Cloudinary cleanup)
// ============================================================
export async function deleteStaff(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as StaffIdParam;

  const staff = await Staff.findOne({ _id: id, deletedAt: null });
  if (!staff) throw new HttpError(404, "Staff member not found");

  // (Optional safeguard) Prevent deleting yourself
  const authUserId = (req as any).user?.id;
  if (authUserId && String(authUserId) === String(staff._id)) {
    throw new HttpError(400, "You cannot delete your own account");
  }

  staff.deletedAt = new Date();
  staff.status = "Inactive";
  await staff.save();

  // Optional: remove image from Cloudinary on delete.
  // Comment out if you prefer keeping the image for audit.
  if (staff.imagePublicId) {
    await CloudinaryService.deleteImage(staff.imagePublicId).catch(() => { });
  }

  res.status(200).json({
    success: true,
    message: "Staff member deleted successfully",
  });
}


export async function adminCanChangeOwnPassword(req: Request, res: Response): Promise<void> {

}