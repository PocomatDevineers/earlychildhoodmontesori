import type { Pagination } from "./common";

export type TestimonialStatus = "pending" | "approved" | "rejected";

export const TESTIMONIAL_RELATIONSHIPS = ["Father", "Mother", "Guardian", "Other"] as const;
export type TestimonialRelationship = (typeof TESTIMONIAL_RELATIONSHIPS)[number];

export interface Testimonial {
  _id: string;
  parentName: string;
  relationship: TestimonialRelationship;
  testimonial: string;
  rating: number;
  status: TestimonialStatus;
  consentToPublish: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ListTestimonialResponse {
  success: boolean;
  message: string;
  data: Testimonial[];
  pagination: Pagination;
  filters: { search: string | null; status: string };
}

export interface ListTestimonialParams {
  search?: string;
  status?: "All" | TestimonialStatus;
  page?: number;
  limit?: number;
}

export interface CreateTestimonialPayload {
  parentName: string;
  relationship: TestimonialRelationship;
  testimonial: string;
  rating: number;
  consentToPublish: boolean;
}

export type UpdateTestimonialPayload = Partial<CreateTestimonialPayload>;
export interface UpdateTestimonialStatusPayload {
  status: TestimonialStatus;
}