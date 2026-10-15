import type { Pagination } from "./common";

export type ProgramStatus = "published" | "draft";

export interface Program {
  _id: string;
  name: string;
  ageRange: string;
  classDuration: string;
  noOfTeachers: number;
  noOfChildren: number;
  monthlyFee: number;
  description: string;
  status: ProgramStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ListProgramsResponse {
  success: boolean;
  message: string;
  data: Program[];
  pagination: Pagination;
  filters: { search: string | null; status: string };
}

export interface ListProgramParams {
  search?: string;
  status?: "All" | ProgramStatus;
  page?: number;
  limit?: number;
}

export interface CreateProgramPayload {
  name: string;
  ageRange: string;
  classDuration: string;
  noOfTeachers: number;
  noOfChildren: number;
  monthlyFee: number;
  description: string;
  status?: ProgramStatus;
}

export type UpdateProgramPayload = Partial<CreateProgramPayload>;