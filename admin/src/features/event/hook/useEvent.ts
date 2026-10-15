import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { del, get, patch, post } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import type {
  CreateEventPayload,
  EventRecord,
  ListEventParams,
  ListEventsResponse,
  UpdateEventPayload,
} from "@/types/event";
import { ENDPOINTS } from "@/lib/api/endPoints";

async function fetchList(params: ListEventParams): Promise<ListEventsResponse> {
  return get<ListEventsResponse>(ENDPOINTS.events.list, params);
}

export function useListEvents(params: ListEventParams = {}) {
  return useQuery<ListEventsResponse, ApiErrorShape>({
    queryKey: qk.events.list(params),
    queryFn: () => fetchList(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useEventById(id: string | undefined) {
  return useQuery<EventRecord, ApiErrorShape>({
    queryKey: qk.events.detail(id ?? ""),
    queryFn: async () => {
      const res = await get<Envelope<EventRecord>>(ENDPOINTS.events.byId(id!));
      return res.data;
    },
    enabled: !!id,
    staleTime: 60_000,
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation<EventRecord, ApiErrorShape, CreateEventPayload>({
    mutationFn: async (payload) => {
      const res = await post<Envelope<EventRecord>>(
        ENDPOINTS.events.create,
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.events.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Event created");
    },
    onError: (err) => toast.error(err.message ?? "Failed to create event"),
  });
}

export function useUpdateEvent() {
  const qc = useQueryClient();
  return useMutation<
    EventRecord,
    ApiErrorShape,
    { id: string; payload: UpdateEventPayload }
  >({
    mutationFn: async ({ id, payload }) => {
      const res = await patch<Envelope<EventRecord>>(
        ENDPOINTS.events.update(id),
        payload,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.events.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Event updated");
    },
    onError: (err) => toast.error(err.message ?? "Failed to update event"),
  });
}

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation<void, ApiErrorShape, string>({
    mutationFn: async (id) => {
      await del(ENDPOINTS.events.remove(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.events.root });
      qc.invalidateQueries({ queryKey: qk.overview.stats });
      toast.success("Event deleted");
    },
    onError: (err) => toast.error(err.message ?? "Failed to delete event"),
  });
}