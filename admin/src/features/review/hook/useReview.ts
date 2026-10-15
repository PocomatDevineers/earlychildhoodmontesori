import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { del, get, patch, post } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type {
  CreateTestimonialPayload,
  ListTestimonialParams,
  ListTestimonialResponse,
  Testimonial,
  UpdateTestimonialPayload,
  UpdateTestimonialStatusPayload,
} from "@/types/testimonial";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(
  params: ListTestimonialParams,
): Promise<ListTestimonialResponse> {
  return get<ListTestimonialResponse>(ENDPOINTS.testimonials.list, params);
}

export function useListTestimonials(params: ListTestimonialParams = {}) {
  return useQuery<ListTestimonialResponse, ApiErrorShape>({
    queryKey: qk.testimonials.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useCreateTestimonial() {
  const qc = useQueryClient();
  return useMutation<Testimonial, ApiErrorShape, CreateTestimonialPayload>({
    mutationFn: async (payload) => {
      const res = await post<Envelope<Testimonial>>(
        ENDPOINTS.testimonials.create,
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.testimonials.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Review created");
    },
    onError: (err) => toast.error(err.message ?? "Failed to create review"),
  });
}

export function useUpdateTestimonial() {
  const qc = useQueryClient();
  return useMutation<
    Testimonial,
    ApiErrorShape,
    { id: string; payload: UpdateTestimonialPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<Testimonial>>(
        ENDPOINTS.testimonials.update(id),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.testimonials.root });
      toast.success("Review updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update review"),
  });
}

export function useUpdateTestimonialStatus() {
  const qc = useQueryClient();
  return useMutation<
    Testimonial,
    ApiErrorShape,
    { id: string; payload: UpdateTestimonialStatusPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<Testimonial>>(
        ENDPOINTS.testimonials.updateStatus(id),
        payload,
      );
      return res.data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: qk.testimonials.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success(`Status set to ${vars.payload.status}`);
    },
    onError: (err) => toast.error(err.message ?? "Failed to update status"),
  });
}

export function useDeleteTestimonial() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.testimonials.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.testimonials.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Review deleted");
    },
    onError: (err) => toast.error(err.message ?? "Failed to delete review"),
  });
}