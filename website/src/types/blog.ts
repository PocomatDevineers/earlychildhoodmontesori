export const BLOGS_KEY = 'blogs';

export type BlogStatus = 'draft' | 'published';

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
}

export function sortPosts(posts: Blog[]): Blog[] {
  return [...posts].sort((a, b) => new Date(b.postDate).getTime() - new Date(a.postDate).getTime());
}

export function dedupePosts(posts: Blog[]): Blog[] {
  const seen = new Set<string>();
  return posts.filter((p) => {
    const key = `${p.title}__${p.postDate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}