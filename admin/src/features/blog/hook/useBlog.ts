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
  Blog,
  CreateBlogPayload,
  ListBlogParams,
  ListBlogsResponse,
  ReplaceBlogImagePayload,
  UpdateBlogPayload,
} from "@/types/blog";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(params: ListBlogParams): Promise<ListBlogsResponse> {
  return get<ListBlogsResponse>(ENDPOINTS.blogs.list, params);
}

export function useListBlogs(params: ListBlogParams = {}) {
  return useQuery<ListBlogsResponse, ApiErrorShape>({
    queryKey: qk.blogs.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useBlogById(id: string | undefined) {
  return useQuery<Blog, ApiErrorShape>({
    queryKey: qk.blogs.detail(id ?? ""),
    queryFn: async () => {
      const res = await get<Envelope<Blog>>(ENDPOINTS.blogs.byId(id!));
      return res.data;
    },
    enabled: !!id,
    staleTime: 60_000,
  });
}

export function useCreateBlog() {
  const qc = useQueryClient();
  return useMutation<Blog, ApiErrorShape, CreateBlogPayload>({
    mutationFn: async (payload) => {
      const form = new FormData();
      form.append("title", payload.title);
      form.append("postDate", payload.postDate);
      form.append("author", payload.author);
      form.append("shortIntroduction", payload.shortIntroduction);
      form.append("article", payload.article);
      if (payload.status) form.append("status", payload.status);
      form.append("image", payload.image);
      const res = await upload<Envelope<Blog>>(ENDPOINTS.blogs.create, form);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.blogs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Blog post created");
    },
    onError: (err) => toast.error(err.message ?? "Failed to create blog"),
  });
}

export function useUpdateBlog() {
  const qc = useQueryClient();
  return useMutation<
    Blog,
    ApiErrorShape,
    { id: string; payload: UpdateBlogPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<Blog>>(
        ENDPOINTS.blogs.update(id),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.blogs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Blog updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update blog"),
  });
}

export function useReplaceBlogImage() {
  const qc = useQueryClient();
  return useMutation<
    Blog,
    ApiErrorShape,
    { id: string; payload: ReplaceBlogImagePayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const form = new FormData();
      form.append("image", payload.image);
      const res = await upload<Envelope<Blog>>(
        ENDPOINTS.blogs.replaceImage(id),
        form,
        "patch",
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.blogs.root });
      toast.success("Blog image replaced");
    },
    onError: (err) => toast.error(err.message ?? "Failed to replace image"),
  });
}

export function useDeleteBlog() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.blogs.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.blogs.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Blog deleted");
    },
    onError: (err) => toast.error(err.message ?? "Failed to delete blog"),
  });
}