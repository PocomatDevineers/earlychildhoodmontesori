import type { Pagination } from "./common";

export type EventStatus = "published" | "draft";
export type EventWhenFilter = "All" | "upcoming" | "past";

export interface EventRecord {
  _id: string;
  title: string;
  eventDate: string;
  time: string;
  location: string;
  details: string;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ListEventsResponse {
  success: boolean;
  message: string;
  data: EventRecord[];
  pagination: Pagination;
  filters: {
    search: string | null;
    status: string;
    when: string;
    from: string | null;
    to: string | null;
  };
}

export interface ListEventParams {
  search?: string;
  status?: "All" | EventStatus;
  when?: EventWhenFilter;
  page?: number;
  limit?: number;
}

export interface CreateEventPayload {
  title: string;
  eventDate: string;
  time: string;
  location: string;
  details: string;
  status?: EventStatus;
}

export type UpdateEventPayload = Partial<CreateEventPayload>;