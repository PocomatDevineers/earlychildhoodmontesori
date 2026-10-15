// src/types/api.ts
export interface Envelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiErrorShape {
  status: number;
  message: string;
  details?: unknown;
  code?: string;
}