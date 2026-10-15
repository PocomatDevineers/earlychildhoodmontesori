// src/features/overview/hooks/useRecentAdmissions.ts
import { useQuery } from "@tanstack/react-query";

import { get } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endPoints";
import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type { AdmissionApplication } from "@/types/adimission";

interface RecentAdmissionsResponse {
  applications: AdmissionApplication[];
}

async function fetchRecentAdmissions(
  limit: number,
): Promise<AdmissionApplication[]> {
  const res = await get<Envelope<RecentAdmissionsResponse>>(
    ENDPOINTS.admissions.list,
    { limit, sort: "-submittedAt" },
  );
  return res.data.applications ?? [];
}

export function useRecentAdmissions(limit = 5) {
  return useQuery<AdmissionApplication[], ApiErrorShape>({
    queryKey: qk.overview.recentAdmissions(limit),
    queryFn: () => fetchRecentAdmissions(limit),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}