export const STAFF_ROLES = ["ADMIN", "TEACHER", "OPERATOR"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_STATUSES = ["Active", "Inactive"] as const;
export type StaffStatus = (typeof STAFF_STATUSES)[number];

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

export interface ListStaffParams {
  search?: string;
  role?: "All" | "Admins" | "Teachers" | "Operators";
  status?: "All" | StaffStatus;
}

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

export function roleRequiresPassword(role: string): boolean {
  return role.trim().toUpperCase() === "ADMIN";
}