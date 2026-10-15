// src/types/staff.ts

// ─────────────────────────────────────────────────────────────
// Roles
// ─────────────────────────────────────────────────────────────
export const STAFF_ROLES = ["ADMIN", "TEACHER", "OPERATOR"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: "Admin",
  TEACHER: "Teacher",
  OPERATOR: "Operator",
};

export const ROLE_GROUPS: Record<StaffRole, "Admins" | "Teachers" | "Operators"> = {
  ADMIN: "Admins",
  TEACHER: "Teachers",
  OPERATOR: "Operators",
};

// ─────────────────────────────────────────────────────────────
// Statuses
// ─────────────────────────────────────────────────────────────
export const STAFF_STATUSES = ["Active", "Inactive"] as const;
export type StaffStatus = (typeof STAFF_STATUSES)[number];

// ─────────────────────────────────────────────────────────────
// Team groups — the "role" values the API understands
// (no "All"; "All" is a UI-only concept)
// ─────────────────────────────────────────────────────────────
export type StaffGroup = "Admins" | "Teachers" | "Operators";

export const STAFF_GROUPS: readonly StaffGroup[] = [
  "Admins",
  "Teachers",
  "Operators",
] as const;

// ─────────────────────────────────────────────────────────────
// Entity
// ─────────────────────────────────────────────────────────────
export interface StaffUser {
  _id: string;
  fullName: string;
  email: string;
  image: string;
  imagePublicId: string;
  role: StaffRole;
  about: string;
  status: StaffStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StaffCounts {
  All: number;
  Admins: number;
  Teachers: number;
  Operators: number;
}

export interface ListStaffResponse {
  staff: StaffUser[];
  counts: StaffCounts;
}

// ─────────────────────────────────────────────────────────────
// API params — no "All" values; omit the param to skip filtering
// ─────────────────────────────────────────────────────────────
export interface ListStaffParams {
  search?: string;
  role?: StaffGroup;
  status?: StaffStatus;
}

// ─────────────────────────────────────────────────────────────
// Create / Update inputs
// ─────────────────────────────────────────────────────────────
export interface CreateStaffInput {
  fullName: string;
  email: string;
  role: StaffRole;
  about: string;
  status: StaffStatus;
  image: File;
  password?: string;
}

export interface UpdateStaffInput {
  fullName?: string;
  email?: string;
  role?: StaffRole;
  about?: string;
  status?: StaffStatus;
  image?: File;
  password?: string;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
export function roleRequiresPassword(role: string): boolean {
  return role.trim().toUpperCase() === "ADMIN";
}