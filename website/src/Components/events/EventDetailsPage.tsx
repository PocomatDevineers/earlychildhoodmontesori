import { useParams, useNavigate } from 'react-router-dom';



import { ROUTES, SITE_ORIGIN } from '@/routes/path';
import { useEventById } from '@/hooks/usePublicApi';
import type { EventRecord } from '@/types/event';
import { Container, Icon, SiteLink } from '../Common';

import { IconName } from '@/types';
import { cn, colorFor, parseEventDate, relativeLabel } from '@/lib/utils';
import { JourneySection } from '../Sections';

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, error } = useEventById(id ?? '');

  // Handle both { data: EventRecord } and bare EventRecord
  const event: EventRecord | null = data
    ? ((data as { data?: EventRecord }).data ?? (data as EventRecord))
    : null;

  /* ── Loading ── */
  if (isLoading) {
    return (
      <section className="bg-white py-20">
        <Container className="!w-[min(100%-24px,900px)]">
          <div className="space-y-6">
            <div className="h-6 w-32 animate-pulse rounded bg-[#f1f2f6]" />
            <div className="h-[260px] animate-pulse rounded-[28px] bg-[#f1f2f6]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#f1f2f6]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#f1f2f6]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#f1f2f6]" />
          </div>
        </Container>
      </section>
    );
  }

  /* ── Error / not found ── */
  if (error || !event) {
    return (
      <section className="bg-white py-24">
        <Container className="!w-[min(100%-24px,600px)]">
          <div className="text-center">
            <span className="mb-6 inline-grid h-20 w-20 place-items-center rounded-full bg-[#f4ecff] text-[#6f3fd1]">
              <Icon name="calendar" size={34} />
            </span>
            <h1 className="mb-3 font-serif text-3xl font-bold text-brand-ink md:text-4xl">
              Event Not Found
            </h1>
            <p className="mx-auto mb-8 max-w-md text-[15px] leading-relaxed text-[#6d7d96]">
              The event you're looking for may have been removed, unpublished, or the link is
              incorrect.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <SiteLink
                to="/events"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(40,60,130,0.5)] transition hover:-translate-y-0.5 md:text-base"
              >
                ← Back to Events
              </SiteLink>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#d8dfec] bg-white px-6 py-2.5 text-sm font-semibold text-brand-blue transition hover:-translate-y-0.5 hover:border-brand-blue/40 md:text-base"
              >
                Go Back
              </button>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  /* ── Success ── */
  const d = parseEventDate(event.eventDate);
  const color = colorFor(event._id);
  const isPast = d.isPast;

  return (
    <>
      <link rel="canonical" href={`${SITE_ORIGIN}${ROUTES.EVENTS}/${encodeURIComponent(event._id)}`} />
      {/* ── Hero ── */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#fffbea] via-[#fff7e0] to-[#f6ecff] pb-16 pt-12 md:pb-24 md:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#ffd6f0]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#c6d4ff]/40 blur-3xl"
        />

        <Container className="!w-[min(100%-24px,970px)]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-[13px] font-medium text-[#7a839a]"
          >
            <SiteLink to="/" className="transition hover:text-brand-blue">
              Home
            </SiteLink>
            <span aria-hidden="true">/</span>
            <SiteLink to="/events" className="transition hover:text-brand-blue">
              Events
            </SiteLink>
            <span aria-hidden="true">/</span>
            <span className="truncate text-brand-ink">{event.title}</span>
          </nav>

          <span
            className={cn(
              'inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm',
              color,
            )}
          >
            {isPast ? 'Past Event' : relativeLabel(event.eventDate)}
          </span>

          <h1 className="mb-5 mt-4 font-serif text-[32px] font-bold leading-[1.1] text-brand-ink md:text-[48px]">
            {event.title}
          </h1>

          {/* Info strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InfoCard icon="calendar" label="Date" value={d.full} tone="blue" />
            <InfoCard icon="clock" label="Time" value={event.time} tone="green" />
            <InfoCard icon="map-pin" label="Location" value={event.location} tone="purple" />
          </div>
        </Container>
      </section>

      {/* ── Body ── */}
      <section className="bg-white pb-20 pt-12 md:pt-16">
        <Container className="!w-[min(100%-24px,800px)]">
          <article className="rounded-3xl border border-[#e2e7ee] bg-white p-7 shadow-[0_20px_50px_-24px_rgba(32,47,97,0.15)] md:p-10">
            <h2 className="mb-4 font-serif text-xl font-bold text-brand-ink md:text-2xl">
              About This Event
            </h2>
            <p className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-[#4e5b67] md:text-[16px]">
              {event.details}
            </p>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-[#eef0f7] pt-6">
              <SiteLink
                to={`/contact?reason=Event%20inquiry&event=${encodeURIComponent(event.title)}#message`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(40,60,130,0.5)] transition hover:-translate-y-0.5 md:text-base"
              >
                Ask About This Event
              </SiteLink>
              <a
                href={googleCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#d8dfec] bg-white px-6 py-2.5 text-sm font-semibold text-brand-blue transition hover:-translate-y-0.5 hover:border-brand-blue/40 md:text-base"
              >
                <Icon name="calendar" size={16} />
                Add to Calendar
              </a>
            </div>
          </article>

          {/* Meta footer */}
          <div className="mt-6 grid grid-cols-1 gap-3 text-[13px] text-[#7a839a] sm:grid-cols-2">
            <p className="m-0">
              <span className="font-semibold text-[#4e5b67]">Posted:</span>{' '}
              {new Date(event.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            <p className="m-0 sm:text-right">
              <span className="font-semibold text-[#4e5b67]">Event ID:</span>{' '}
              <span className="font-mono text-[11px]">{event._id}</span>
            </p>
          </div>

          {/* Back link */}
          <div className="mt-10">
            <SiteLink
              to="/events"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-blue transition hover:gap-3"
            >
              <span aria-hidden="true">←</span> Back to All Events
            </SiteLink>
          </div>
        </Container>
      </section>

      <JourneySection />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-components
   ───────────────────────────────────────────────────────────── */
function InfoCard({
  icon,
  label,
  value,
  tone,
}: {
  icon:IconName;
  label: string;
  value: string;
  tone: 'blue' | 'green' | 'purple';
}) {
  const toneCls = {
    blue: 'bg-[#eef3ff] text-[#2467d1]',
    green: 'bg-[#e9fbf2] text-[#11905a]',
    purple: 'bg-[#f4ecff] text-[#6f3fd1]',
  }[tone];

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/80 p-4 backdrop-blur">
      <span className={cn('grid h-10 w-10 flex-none place-items-center rounded-xl', toneCls)}>
        <Icon name={icon} size={18} />
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[#8a93a8]">
          {label}
        </p>
        <p className="m-0 mt-0.5 text-[13px] font-semibold leading-snug text-brand-ink md:text-[14px]">
          {value}
        </p>
      </div>
    </div>
  );
}

/** Google Calendar "add event" link built from a SchoolEvent */
function googleCalendarUrl(event: EventRecord) {
  const start = new Date(event.eventDate);

  const match = event.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const isPM = match[3].toUpperCase() === 'PM';
    if (isPM && h !== 12) h += 12;
    if (!isPM && h === 12) h = 0;
    start.setHours(h, m, 0, 0);
  } else {
    start.setHours(9, 0, 0, 0);
  }

  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: event.details,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}