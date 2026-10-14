export interface Envelop<T> {
  success: boolean;
  message?: string;
  data: T;
}