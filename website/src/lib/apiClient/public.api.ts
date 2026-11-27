
import type { Envelop } from '@/types/envelop';
import type { StaffUser } from '@/types/staff';

import type { ListTestimonialResponse } from '@/types/testimonial';
import type { ListPhotosResponse, Photo } from '@/types/photo';
import type { EventDetails, EventRecord, ListEventsResponse } from '@/types/event';
import type { Blog, ListBlogsResponse } from '@/types/blog';
import type { ListProgramsResponse } from '@/types/program';
import { api } from './api';
import { CreateAdmissionEnvelop, CreateAdmissionPayload, CreateAdmissionResponse } from '@/types';

/* ── Staff ── */
export interface ListStaffParams {
  search?: string;
  role?: string;
  status?: string;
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

export const listStaffRequest = async (
  params: ListStaffParams = {},
): Promise<ListStaffResponse> => {
  const { data } = await api.get<Envelop<ListStaffResponse>>('/staff/staff-all', { params });
  return data.data;
};

/* ── Admissions ── */
export const addAdmission = async (
  payload: CreateAdmissionPayload,
): Promise<CreateAdmissionResponse> => {
  const { data } = await api.post<CreateAdmissionEnvelop>(
    '/addmission/create-adimission',
    payload,
  );
  return data.data;
};

/* ── Testimonials ── */
export const listTestimonialsRequest = async (): Promise<ListTestimonialResponse> => {
  const { data } = await api.get<ListTestimonialResponse>('/testimonial/list-approved-testimonial');
  return data;
};

/* ── Programs ── */
export const listProgramRequest = async (): Promise<ListProgramsResponse> => {
  const { data } = await api.get<ListProgramsResponse>('/programs/published-program');
  console.log(data)
  return data;
};

/* ── Photos ── */
export const listPhotosRequest = async (): Promise<ListPhotosResponse> => {
  const { data } = await api.get<ListPhotosResponse>('/photo/list-published-photo');
  console.log(data)
  return data;
};

export const getPhotoByIdRequest = async (id: string): Promise<Photo> => {
  const { data } = await api.get<Photo>(`/photo/single-photo/${id}`);
  return data;
};

/* ── Events ── */
export const listEventsRequest = async (): Promise<ListEventsResponse> => {
  const { data } = await api.get<ListEventsResponse>('/events/list-published-event');
  return data;
};

export const getEventByIdRequest = async (id: string): Promise<EventRecord> => {
  const { data } = await api.get<EventDetails>(`/events/single-event/${id}`);
  return data.data;
};

/* ── Blogs ── */
export const listBlogsRequest = async (): Promise<ListBlogsResponse> => {
  const { data } = await api.get<ListBlogsResponse>('/blog/list-published-blogs');
  return data;
};

export const getBlogByIdRequest = async (id: string): Promise<Blog> => {
  const { data } = await api.get<Envelop<Blog>>(`/blog/single-blog/${id}`);
  return data.data;
};