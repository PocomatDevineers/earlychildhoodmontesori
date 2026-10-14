export const QUERY_KEYS = {
  staff: ['staff', 'public'] as const,
  admissions: ['admission'] as const,
  testimonials: ['testimonials', 'list'] as const,
  programs: ['programs', 'list'] as const,
  photos: ['photos', 'list'] as const,
  photo: (id: string) => ['photos', 'detail', id] as const,
  events: ['events', 'list'] as const,
  event: (id: string) => ['events', 'detail', id] as const,
  blogs: ['blogs', 'list'] as const,
  blog: (id: string) => ['blogs', 'detail', id] as const,
} as const;