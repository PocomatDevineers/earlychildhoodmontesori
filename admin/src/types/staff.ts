export const STAFF_KEY="staff"

export interface CreateStaffInput {
  fullName: string;
  email: string;
  role: string;
  about: string;
  status: string;
  image?: File | null;
  password?: string; // only for ADMIN role
}

export interface UpdateStaffInput {
  fullName?: string;
  email?: string;
  role?: string;
  about?: string;
  status?: string;
  image?: File | null;
  password?: string; // only when role is ADMIN
}

export interface StaffUser {
  fullName: string;
  email: string;
  image: string;
  imagePublicId: string;
  role: string;
  about: string;
  status: string;
  _id: string;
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
  role?: string;
  status?: string;
}

/** Role constants — keep in sync with backend STAFF_ROLES enum */
export const STAFF_ROLES = ['ADMIN', 'TEACHER', 'OPERATOR'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  TEACHER: 'Teacher',
  OPERATOR: 'Operator',
};

export const ROLE_GROUPS: Record<string, string> = {
  ADMIN: 'Admins',
  TEACHER: 'Teachers',
  OPERATOR: 'Operators',
};

export const STAFF_STATUSES = ['Active', 'Inactive'] as const;
export type StaffStatus = (typeof STAFF_STATUSES)[number];

/** Only ADMIN role requires a password */
export function roleRequiresPassword(role: string): boolean {
  return role.trim().toUpperCase() === 'ADMIN';
}