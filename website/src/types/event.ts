import { parseEventDate } from "@/lib/utils";


export const EVENTS_KEY = 'events';
export type EventStatus = 'published' | 'draft';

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
}

export interface EventDetails {
  success: true;
  data: EventRecord;
}



export function sortEvents(events: EventRecord[]): EventRecord[] {
  return [...events].sort((a, b) => {
    const da = parseEventDate(a.eventDate);
    const db = parseEventDate(b.eventDate);
    if (da.isUpcoming && db.isPast) return -1;
    if (da.isPast && db.isUpcoming) return 1;
    const ta = new Date(a.eventDate).getTime();
    const tb = new Date(b.eventDate).getTime();
    return da.isUpcoming ? ta - tb : tb - ta;
  });
}

export function dedupeEvents(events: EventRecord[]): EventRecord[] {
  const seen = new Set<string>();
  return events.filter((e) => {
    const key = `${e.title}__${e.eventDate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}