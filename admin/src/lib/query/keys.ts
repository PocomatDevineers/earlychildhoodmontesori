export const qk = {
  auth: {
    me: ["auth", "me"] as const,
  },
  admissions: {
    root: ["admissions"] as const,
    list: (params: Record<string, unknown>) => ["admissions", "list", params] as const,
  },
  staff: {
    root: ["staff"] as const,
    list: (params: Record<string, unknown>) => ["staff", "list", params] as const,
  },
  programs: {
    root: ["programs"] as const,
    list: (params: Record<string, unknown>) => ["programs", "list", params] as const,
  },
  photos: {
    root: ["photos"] as const,
    list: (params: Record<string, unknown>) => ["photos", "list", params] as const,
    detail: (id: string) => ["photos", "detail", id] as const,
  },
  events: {
    root: ["events"] as const,
    list: (params: Record<string, unknown>) => ["events", "list", params] as const,
    detail: (id: string) => ["events", "detail", id] as const,
  },
  blogs: {
    root: ["blogs"] as const,
    list: (params: Record<string, unknown>) => ["blogs", "list", params] as const,
    detail: (id: string) => ["blogs", "detail", id] as const,
  },
  testimonials: {
    root: ["testimonials"] as const,
    list: (params: Record<string, unknown>) => ["testimonials", "list", params] as const,
  },
   overview: {
    stats: ["overview", "stats"] as const,
    recentAdmissions: (limit: number) =>
      ["overview", "recent-admissions", limit] as const,
  },
} as const;