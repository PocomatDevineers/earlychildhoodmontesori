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
  CreateProgramPayload,
  ListProgramParams,
  ListProgramsResponse,
  Program,
  UpdateProgramPayload,
} from "@/types/program";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(
  params: ListProgramParams,
): Promise<ListProgramsResponse> {
  return get<ListProgramsResponse>(ENDPOINTS.programs.list, params);
}

export function useListPrograms(params: ListProgramParams = {}) {
  return useQuery<ListProgramsResponse, ApiErrorShape>({
    queryKey: qk.programs.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useCreateProgram() {
  const qc = useQueryClient();
  return useMutation<Program, ApiErrorShape, CreateProgramPayload>({
    mutationFn: async (payload) => {
      const res = await post<Envelope<Program>>(
        ENDPOINTS.programs.create,
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.programs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Program created");
    },
    onError: (err) => toast.error(err.message ?? "Failed to create program"),
  });
}

export function useUpdateProgram() {
  const qc = useQueryClient();
  return useMutation<
    Program,
    ApiErrorShape,
    { id: string; payload: UpdateProgramPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<Program>>(
        ENDPOINTS.programs.update(id),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.programs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Program updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update program"),
  });
}

export function useDeleteProgram() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.programs.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.programs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Program deleted");
    },
    onError: (err) => toast.error(err.message ?? "Failed to delete program"),
  });
}