export type AdmissionStatus = 'Pending' | 'Reviewed' | 'Accepted' | 'Rejected' | 'Waitlisted';

export interface CreateAdmissionPayload {
  childInfo: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    applyingForProgram: string;
  };
  guardianInfo: {
    fullName: string;
    phoneNumber: string;
    email: string;
    homeAddress: string;
  };
  additionalInfo: {
    previousSchool: string;
    medicalConditions: string;
    referralSource: string;
  };
}

export interface CreateAdmissionResponse {
  _id: string;
  id: string;
  childInfo: CreateAdmissionPayload['childInfo'] & { age?: number };
  guardianInfo: CreateAdmissionPayload['guardianInfo'];
  additionalInfo: CreateAdmissionPayload['additionalInfo'];
  status: AdmissionStatus;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface CreateAdmissionEnvelop {
  success: boolean;
  message: string;
  data: CreateAdmissionResponse;
}