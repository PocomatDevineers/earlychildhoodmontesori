import type { Pagination } from "./common";

export type AdmissionStatus =
  | "Pending"
  | "Reviewed"
  | "Accepted"
  | "Rejected"
  | "Waitlisted";

export const ADMISSION_STATUSES: readonly AdmissionStatus[] = [
  "Pending",
  "Reviewed",
  "Accepted",
  "Rejected",
  "Waitlisted",
] as const;

export interface ChildInfo {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  applyingForProgram: string;
}

export interface GuardianInfo {
  fullName: string;
  phoneNumber: string;
  email: string;
  homeAddress: string;
}

export interface AdditionalInfo {
  previousSchool: string;
  medicalConditions: string;
  referralSource: string;
}

export interface AdmissionApplication {
  _id: string;
  childInfo: ChildInfo;
  guardianInfo: GuardianInfo;
  additionalInfo: AdditionalInfo;
  status: AdmissionStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdmissionCounts extends Record<AdmissionStatus | "All", number> {}

export interface ListAdmissionResponse {
  applications: AdmissionApplication[];
  counts: AdmissionCounts;
}

export interface ListAdmissionParams {
  search?: string;
  status?: AdmissionStatus;
  program?: string;
  page?: number;
  limit?: number;
}

export interface CreateAdmissionPayload {
  childInfo: ChildInfo;
  guardianInfo: GuardianInfo;
  additionalInfo: AdditionalInfo;
}

export interface UpdateAdmissionPayload {
  childInfo?: Partial<ChildInfo>;
  guardianInfo?: Partial<GuardianInfo>;
  additionalInfo?: Partial<AdditionalInfo>;
}

export interface UpdateAdmissionStatusPayload {
  status: AdmissionStatus;
}