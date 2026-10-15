import { QueryClient } from "@tanstack/react-query";
import { QUERY } from "@/lib/constants";
import { getErrorStatus } from "@/lib/api/errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = getErrorStatus(error);
        if (status && status >= 400 && status < 500) return false;
        return failureCount < QUERY.retryAttempts;
      },
      staleTime: QUERY.staleTime,
      gcTime: QUERY.gcTime,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: { retry: false },
  },
});