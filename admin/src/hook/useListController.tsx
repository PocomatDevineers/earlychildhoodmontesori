import { useCallback, useMemo, useState } from "react";
import { keepPreviousData, useQuery, type UseQueryResult } from "@tanstack/react-query";

import type { ApiErrorShape } from "@/types/api";
import type { Pagination } from "@/types/common";
import { useDebounce } from "./useDebounced";

interface Options<TResponse, TFilters extends Record<string, unknown>> {
  initialFilters: TFilters;
  limit: number;
  queryKeyRoot: readonly unknown[];
  queryFn: (params: TFilters & { page: number; limit: number }) => Promise<TResponse>;
}

interface Result<TResponse, TFilters> {
  filters: TFilters;
  setFilter: <K extends keyof TFilters>(key: K, value: TFilters[K]) => void;
  clearFilters: () => void;
  hasFilters: boolean;
  page: number;
  setPage: (page: number) => void;
  query: UseQueryResult<TResponse, ApiErrorShape>;
}

export function useListController<
  TResponse extends { data: unknown[]; pagination: Pagination },
  TFilters extends Record<string, unknown>,
>({
  initialFilters,
  limit,
  queryKeyRoot,
  queryFn,
}: Options<TResponse, TFilters>): Result<TResponse, TFilters> {
  const [filters, setFilters] = useState<TFilters>(initialFilters);
  const [page, setPage] = useState(1);

  // Debounce every string filter
  const debouncedFilters = useDebounce(filters, 300);

  const params = useMemo(
    () => ({ ...debouncedFilters, page, limit }),
    [debouncedFilters, page, limit],
  );

  const query = useQuery<TResponse, ApiErrorShape>({
    queryKey: [...queryKeyRoot, params],
    queryFn: () => queryFn(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const setFilter = useCallback(
    <K extends keyof TFilters>(key: K, value: TFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setPage(1);
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
    setPage(1);
  }, [initialFilters]);

  const hasFilters = useMemo(
    () =>
      Object.entries(filters).some(([k, v]) => v !== initialFilters[k]),
    [filters, initialFilters],
  );

  return { filters, setFilter, clearFilters, hasFilters, page, setPage, query };
}