// src/lib/query/keys.ts

/**
 * Any object-shaped value is a valid query-param bag.
 *
 * Why `object` and not `Record<string, unknown>`?
 *   TypeScript requires interfaces to have an explicit index signature
 *   (`[key: string]: unknown`) before they can be assigned to
 *   `Record<string, unknown>`. Our `List*Params` interfaces don't have one
 *   (and shouldn't), so `Record<string, unknown>` fails to compile.
 *   `object` accepts every interface, class, and object literal — no
 *   index signature required — while still rejecting primitives.
 */
type QueryParams = object;

export const qk = {
  auth: {
    me: ["auth", "me"] as const,
  },
  overview: {
    stats: ["overview", "stats"] as const,
    recentAdmissions: (limit: number) =>
      ["overview", "recent-admissions", limit] as const,
  },
  admissions: {
    root: ["admissions"] as const,
    list: (params: QueryParams) => ["admissions", "list", params] as const,
  },
  staff: {
    root: ["staff"] as const,
    list: (params: QueryParams) => ["staff", "list", params] as const,
  },
  programs: {
    root: ["programs"] as const,
    list: (params: QueryParams) => ["programs", "list", params] as const,
  },
  photos: {
    root: ["photos"] as const,
    list: (params: QueryParams) => ["photos", "list", params] as const,
    detail: (id: string) => ["photos", "detail", id] as const,
  },
  events: {
    root: ["events"] as const,
    list: (params: QueryParams) => ["events", "list", params] as const,
    detail: (id: string) => ["events", "detail", id] as const,
  },
  blogs: {
    root: ["blogs"] as const,
    list: (params: QueryParams) => ["blogs", "list", params] as const,
    detail: (id: string) => ["blogs", "detail", id] as const,
  },
  testimonials: {
    root: ["testimonials"] as const,
    list: (params: QueryParams) => ["testimonials", "list", params] as const,
  },
} as const;