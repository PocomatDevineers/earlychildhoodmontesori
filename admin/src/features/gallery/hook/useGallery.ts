import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { del, get, patch, post, upload } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type {
  CreatePhotoPayload,
  ListPhotoParams,
  ListPhotosResponse,
  Photo,
  ReplacePhotoImagePayload,
  UpdatePhotoPayload,
} from "@/types/photo";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(params: ListPhotoParams): Promise<ListPhotosResponse> {
  return get<ListPhotosResponse>(ENDPOINTS.photos.list, params);
}

export function useListPhotos(params: ListPhotoParams = {}) {
  return useQuery<ListPhotosResponse, ApiErrorShape>({
    queryKey: qk.photos.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useCreatePhoto() {
  const qc = useQueryClient();
  return useMutation<Photo, ApiErrorShape, CreatePhotoPayload>({
    mutationFn: async (payload) => {
      const form = new FormData();
      form.append("title", payload.title);
      form.append("category", payload.category);
      form.append("imageDescription", payload.imageDescription);
      if (payload.status) form.append("status", payload.status);
      form.append("image", payload.image);
      const res = await upload<Envelope<Photo>>(ENDPOINTS.photos.create, form);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.photos.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Photo added");
    },
    onError: (err) => toast.error(err.message ?? "Failed to add photo"),
  });
}

export function useUpdatePhoto() {
  const qc = useQueryClient();
  return useMutation<
    Photo,
    ApiErrorShape,
    { id: string; payload: UpdatePhotoPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<Photo>>(
        ENDPOINTS.photos.update(id),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.photos.root });
      toast.success("Photo updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update photo"),
  });
}

export function useReplacePhotoImage() {
  const qc = useQueryClient();
  return useMutation<
    Photo,
    ApiErrorShape,
    { id: string; payload: ReplacePhotoImagePayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const form = new FormData();
      form.append("image", payload.image);
      const res = await upload<Envelope<Photo>>(
        ENDPOINTS.photos.replaceImage(id),
        form,
        "patch",
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.photos.root });
      toast.success("Photo image replaced");
    },
    onError: (err) => toast.error(err.message ?? "Failed to replace image"),
  });
}

export function useDeletePhoto() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.photos.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.photos.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Photo deleted");
    },
    onError: (err) => toast.error(err.message ?? "Failed to delete photo"),
  });
}