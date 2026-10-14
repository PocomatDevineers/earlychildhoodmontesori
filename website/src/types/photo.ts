export const PHOTOS_KEY = 'photos';

export type PhotoCategory =
  | 'classroom' | 'activities' | 'outdoors' | 'graduation' | 'events' | 'cultural';

export type PhotoStatus = 'draft' | 'published';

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
}