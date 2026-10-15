// src/features/overview/hooks/useOverviewStats.ts
import { useQuery } from "@tanstack/react-query";

import { get } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endPoints";
import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";

// ─────────────────────────────────────────────────────────────
// Types — shape mirrors the backend `/admin/overview-stats` response
// ─────────────────────────────────────────────────────────────
export interface OverviewStats {
  admissions: {
    total: number;
    pending: number;
    accepted: number;
    thisMonth: number;
  };
  staff: {
    total: number;
    active: number;
    admins: number;
    teachers: number;
  };
  content: {
    programs: number;
    publishedPrograms: number;
    photos: number;
    events: number;
    upcomingEvents: number;
    blogs: number;
    publishedBlogs: number;
  };
  testimonials: {
    total: number;
    pending: number;
    approved: number;
    averageRating: number;
  };
}

export const EMPTY_OVERVIEW_STATS: OverviewStats = {
  admissions: { total: 0, pending: 0, accepted: 0, thisMonth: 0 },
  staff: { total: 0, active: 0, admins: 0, teachers: 0 },
  content: {
    programs: 0,
    publishedPrograms: 0,
    photos: 0,
    events: 0,
    upcomingEvents: 0,
    blogs: 0,
    publishedBlogs: 0,
  },
  testimonials: { total: 0, pending: 0, approved: 0, averageRating: 0 },
};

// ─────────────────────────────────────────────────────────────
// Fetcher — one request, exact counts computed on the server
// ─────────────────────────────────────────────────────────────
async function fetchOverviewStats(): Promise<OverviewStats> {
  const res = await get<Envelope<OverviewStats>>(ENDPOINTS.overview.stats);
  return res.data;
}

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────
export function useOverviewStats() {
  const query = useQuery<OverviewStats, ApiErrorShape>({
    queryKey: qk.overview.stats,
    queryFn: fetchOverviewStats,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  return {
    stats: query.data ?? EMPTY_OVERVIEW_STATS,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}