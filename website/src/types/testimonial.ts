export const TESTIMONIALS_KEY = 'testimonials';
export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export interface Testimonial {
  _id: string;
  parentName: string;
  relationship: 'Father' | 'Mother' | 'Guardian' | 'Other';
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
}