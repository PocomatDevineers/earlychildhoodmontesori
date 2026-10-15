import type { Pagination } from "./common";

export const PHOTO_CATEGORIES = [
  "classroom",
  "activities",
  "outdoors",
  "graduation",
  "events",
  "cultural",
] as const;
export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

export type PhotoStatus = "draft" | "published";

export interface Photo {
  _id: string;
  title: string;
  category: PhotoCategory;
  imageDescription: string;
  status: PhotoStatus;
  image: string;
  imagePublicId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListPhotosResponse {
  success: boolean;
  message: string;
  data: Photo[];
  pagination: Pagination;
  filters: { search: string | null; category: string; status: string };
}

export interface ListPhotoParams {
  search?: string;
  category?: "All" | PhotoCategory;
  status?: "All" | PhotoStatus;
  page?: number;
  limit?: number;
}

export interface CreatePhotoPayload {
  title: string;
  category: PhotoCategory;
  imageDescription: string;
  status?: PhotoStatus;
  image: File;
}

export interface UpdatePhotoPayload {
  title?: string;
  category?: PhotoCategory;
  imageDescription?: string;
  status?: PhotoStatus;
}

export interface ReplacePhotoImagePayload {
  image: File;
}