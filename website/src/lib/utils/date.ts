export interface ParsedDate {
  day: string;
  month: string;
  monthLong: string;
  year: number;
  weekday: string;
  full: string;
  short: string;
  isPast: boolean;
  isToday: boolean;
  isUpcoming: boolean;
}

function parseDate(iso: string): ParsedDate {
  const d = new Date(iso);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfEvent = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    monthLong: d.toLocaleString('en-US', { month: 'long' }),
    year: d.getFullYear(),
    weekday: d.toLocaleString('en-US', { weekday: 'long' }),
    full: d.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    short: d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    isPast: startOfEvent < startOfToday,
    isToday: startOfEvent.getTime() === startOfToday.getTime(),
    isUpcoming: startOfEvent > startOfToday,
  };
}

export const parseEventDate = parseDate;
export const parsePostDate = parseDate;

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;
}

export function relativeLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const days = Math.round((a - b) / 86_400_000);

  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days > 0) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function firstParagraph(text: string, max = 220): string {
  const para = text.split(/\n\s*\n/)[0] ?? text;
  return para.length > max ? `${para.slice(0, max).trimEnd()}…` : para;
}

export function articleParagraphs(article: string): string[] {
  return article.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}