export const PROGRAMS_KEY = 'programs';
export type ProgramStatus = 'published' | 'draft';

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
}