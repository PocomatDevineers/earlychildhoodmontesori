import { keepPreviousData, useMutation, useQuery, useQueryClient, type UseQueryOptions } from '@tanstack/react-query';
import { toast } from 'sonner';



import type { ListTestimonialResponse } from '@/types/testimonial';
import type { ListProgramsResponse } from '@/types/program';
import type { ListPhotosResponse, Photo } from '@/types/photo';
import type { EventRecord, ListEventsResponse } from '@/types/event';
import type { Blog, ListBlogsResponse } from '@/types/blog';
import { addAdmission, getBlogByIdRequest, getEventByIdRequest, getPhotoByIdRequest, listBlogsRequest, listEventsRequest, listPhotosRequest, listProgramRequest, ListStaffParams, listStaffRequest, ListStaffResponse, listTestimonialsRequest } from '@/lib/apiClient/public.api';
import { CreateAdmissionPayload, CreateAdmissionResponse } from '@/types';
import { ApiError } from '@/lib/apiClient/api';
import { QUERY_KEYS } from '@/lib/apiClient/query-keys';

const DEFAULT_OPTS = {
  staleTime: 5 * 60_000,
  placeholderData: keepPreviousData,
} as const;

/* ── Staff ── */
export function useListStaff(params: ListStaffParams = {}) {
  return useQuery<ListStaffResponse, ApiError>({
    queryKey: [...QUERY_KEYS.staff, params],
    queryFn: () => listStaffRequest(params),
    ...DEFAULT_OPTS,
  });
}

/* ── Admissions ── */
export function useCreateAdmission() {
  const qc = useQueryClient();
  return useMutation<CreateAdmissionResponse, ApiError, CreateAdmissionPayload>({
    mutationFn: addAdmission,
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.admissions });
      toast.success(`Application for ${created.childInfo.fullName} submitted`);
    },
    onError: (err) => toast.error(err.message ?? 'Failed to submit application'),
  });
}

/* ── Testimonials ── */
export function useListTestimonials() {
  return useQuery<ListTestimonialResponse, ApiError>({
    queryKey: QUERY_KEYS.testimonials,
    queryFn: listTestimonialsRequest,
    ...DEFAULT_OPTS,
  });
}

/* ── Programs ── */
export function useListPrograms(options: Pick<UseQueryOptions<ListProgramsResponse, ApiError>, 'retry'> = {}) {
  return useQuery<ListProgramsResponse, ApiError>({
    queryKey: QUERY_KEYS.programs,
    queryFn: listProgramRequest,
    ...DEFAULT_OPTS,
    ...options,
  });
}

/* ── Photos ── */
export function useListPhotos() {
  return useQuery<ListPhotosResponse, ApiError>({
    queryKey: QUERY_KEYS.photos,
    queryFn: listPhotosRequest,
    ...DEFAULT_OPTS,
  });
}

export function usePhotoById(id: string | undefined) {
  return useQuery<Photo, ApiError>({
    queryKey: QUERY_KEYS.photo(id ?? ''),
    queryFn: () => getPhotoByIdRequest(id!),
    enabled: !!id,
    staleTime: 10 * 60_000,
  });
}

/* ── Events ── */
export function useListEvents() {
  return useQuery<ListEventsResponse, ApiError>({
    queryKey: QUERY_KEYS.events,
    queryFn: listEventsRequest,
    ...DEFAULT_OPTS,
  });
}

export function useEventById(id: string | undefined) {
  return useQuery<EventRecord, ApiError>({
    queryKey: QUERY_KEYS.event(id ?? ''),
    queryFn: () => getEventByIdRequest(id!),
    enabled: !!id,
    staleTime: 10 * 60_000,
  });
}

/* ── Blogs ── */
export function useListBlogs() {
  return useQuery<ListBlogsResponse, ApiError>({
    queryKey: QUERY_KEYS.blogs,
    queryFn: listBlogsRequest,
    ...DEFAULT_OPTS,
  });
}

export function useBlogById(id: string | undefined) {
  return useQuery<Blog, ApiError>({
    queryKey: QUERY_KEYS.blog(id ?? ''),
    queryFn: () => getBlogByIdRequest(id!),
    enabled: !!id,
    staleTime: 10 * 60_000,
  });
}