import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { del, get, upload } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type {
  CreateStaffInput,
  ListStaffParams,
  ListStaffResponse,
  StaffUser,
  UpdateStaffInput,
} from "@/types/staff";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(
  params: ListStaffParams,
): Promise<ListStaffResponse> {
  const res = await get<Envelope<ListStaffResponse>>(
    ENDPOINTS.staff.list,
    params,
  );
  return res.data;
}

export function useListStaff(params: ListStaffParams = {}) {
  return useQuery<ListStaffResponse, ApiErrorShape>({
    queryKey: qk.staff.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

function buildStaffForm(
  input: Partial<CreateStaffInput> & { image?: File | null },
): FormData {
  const form = new FormData();
  if (input.fullName !== undefined) form.append("fullName", input.fullName);
  if (input.email !== undefined) form.append("email", input.email);
  if (input.role !== undefined) form.append("role", input.role);
  if (input.about !== undefined) form.append("about", input.about);
  if (input.status !== undefined) form.append("status", input.status);
  if (input.image) form.append("image", input.image);

  const isAdmin = input.role?.trim().toUpperCase() === "ADMIN";
  if (isAdmin && input.password?.trim()) {
    form.append("password", input.password);
  }
  return form;
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation<StaffUser, ApiErrorShape, CreateStaffInput>({
    mutationFn: async (input) => {
      const form = buildStaffForm(input);
      const res = await upload<Envelope<{ staff: StaffUser }>>(
        ENDPOINTS.staff.create,
        form,
      );
      return res.data.staff;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.staff.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Team member added");
    },
    onError: (err) => toast.error(err.message ?? "Failed to add team member"),
  });
}

export function useUpdateStaff() {
  const qc = useQueryClient();
  return useMutation<
    StaffUser,
    ApiErrorShape,
    { id: string; input: UpdateStaffInput }
  >({
    mutationFn: async ({ id, input }) => {
      const form = buildStaffForm(input);
      const res = await upload<Envelope<StaffUser>>(
        ENDPOINTS.staff.update(id),
        form,
        "patch",
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.staff.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Team member updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update team member"),
  });
}

export function useDeleteStaff() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.staff.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.staff.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Team member removed");
    },
    onError: (err) => toast.error(err.message ?? "Failed to remove team member"),
  });
}