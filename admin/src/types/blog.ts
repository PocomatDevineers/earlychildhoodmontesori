import type { Pagination } from "./common";

export type BlogStatus = "draft" | "published";

export interface Blog {
  _id: string;
  title: string;
  postDate: string;
  author: string;
  shortIntroduction: string;
  article: string;
  status: BlogStatus;
  blogImage: string;
  blogImagePublicId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListBlogsResponse {
  success: boolean;
  message: string;
  data: Blog[];
  pagination: Pagination;
  filters: {
    search: string | null;
    status: string;
    author: string | null;
    from: string | null;
    to: string | null;
  };
}

export interface ListBlogParams {
  search?: string;
  status?: "All" | BlogStatus;
  author?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface CreateBlogPayload {
  title: string;
  postDate: string;
  author: string;
  shortIntroduction: string;
  article: string;
  status?: BlogStatus;
  image: File;
}

export interface UpdateBlogPayload {
  title?: string;
  postDate?: string;
  author?: string;
  shortIntroduction?: string;
  article?: string;
  status?: BlogStatus;
}

export interface ReplaceBlogImagePayload {
  image: File;
}