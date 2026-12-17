import { useMemo, useState } from 'react';

import { Container, PageBanner } from '../Common';

import { useListEvents } from '@/hooks/usePublicApi';
import { dedupeEvents, sortEvents, type EventRecord } from '@/types/event';

import { FeaturedEvent } from './FeaturedEvent';
import { EventsTabBar, Tab } from './EventTabBar';
import { EventRow } from './EventRow';
import { parseEventDate } from '@/lib/utils';
import { JourneySection } from '../Sections';

const BANNER = {
  title: 'Events & Activities',
  description:
    'Stay up to date with all the exciting events, celebrations, and activities happening throughout the year.',
} as const;

export default function EventsPage() {
  const { data, isLoading, error } = useListEvents();

  const allEvents = useMemo<EventRecord[]>(() => {
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data.data ?? []);
    return sortEvents(dedupeEvents(list.filter((e) => e.status === 'published')));
  }, [data]);

  const { upcoming, past } = useMemo(() => {
    const up: EventRecord[] = [];
    const pa: EventRecord[] = [];
    for (const e of allEvents) {
      (parseEventDate(e.eventDate).isPast ? pa : up).push(e);
    }
    return { upcoming: up, past: pa };
  }, [allEvents]);

  const [tab, setTab] = useState<Tab>('upcoming');
  const visible = tab === 'upcoming' ? upcoming : past;
  const nextEvent = upcoming[0];

  if (isLoading) return <EventsShell banner={BANNER}><EventsSkeleton /></EventsShell>;
  if (error) return <EventsShell banner={BANNER}><ErrorState /></EventsShell>;
  if (allEvents.length === 0) return <EventsShell banner={BANNER}><EmptyState /></EventsShell>;

  return (
    <>
      <PageBanner {...BANNER} />

      {/* Featured Event */}
      {nextEvent && (
        <section className="relative z-10 -mt-10 px-0 md:-mt-16">
          <Container className="!w-[min(100%-24px,1100px)]">
            <div className="relative">
              <FeaturedEvent event={nextEvent} />
            </div>
          </Container>
        </section>
      )}

      {/* Events Listing */}
      <section className="relative overflow-hidden bg-[#fffaf3] pb-20 pt-12 md:pt-16">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#f6dfc9]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-20 h-80 w-80 rounded-full bg-[#e8efdf]/50 blur-3xl" />

        <Container className="relative !w-[min(100%-24px,970px)]">
          {/* Section heading */}
          <div className="mb-8 max-w-2xl md:mb-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ead9c8] bg-white/80 px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#e58b67]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b87959] sm:text-xs">
                School Life & Memories
              </span>
            </div>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#263c72] sm:text-4xl">
              Moments that make
              <span className="relative ml-2 inline-block text-[#df8965]">
                memories
                <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[#f2c7a9]" />
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#77736d] sm:text-base sm:leading-8">
              From joyful celebrations to meaningful learning experiences,
              discover the wonderful moments that bring our school community together.
            </p>
          </div>

          {/* Event Tabs and Count */}
          <div className="mb-7 rounded-[24px] border border-[#eee2d4] bg-white/90 p-3 shadow-[0_10px_35px_rgba(74,52,34,0.04)] sm:p-5 md:mb-9">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <EventsTabBar
                active={tab}
                onChange={setTab}
                counts={{ upcoming: upcoming.length, past: past.length }}
              />

              <div className="flex items-center gap-2 self-start rounded-xl bg-[#fff4ec] px-4 py-2.5 sm:self-center">
                <svg
                  className="h-4 w-4 text-[#d98561]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="3" y="4" width="18" height="17" rx="3" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 2v4M8 2v4M3 10h18"
                  />
                </svg>

                <p className="m-0 text-sm font-semibold text-[#9b6d53]">
                  {visible.length} {visible.length === 1 ? 'event' : 'events'}
                </p>
              </div>
            </div>
          </div>

          {/* Events */}
          {visible.length === 0 ? (
            <EmptyTabState tab={tab} />
          ) : (
            <div className="relative">
              {/* Decorative timeline */}
              <div className="pointer-events-none absolute bottom-6 left-[19px] top-6 hidden w-px bg-gradient-to-b from-[#e8c5aa] via-[#eadfd3] to-transparent md:block" />

              <div className="grid gap-4 md:gap-5">
                {visible.map((event, i) => (
                  <EventRow key={event._id} event={event} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* Bottom decorative message */}
          <div className="mt-10 flex flex-col items-center text-center sm:mt-14">
            <div className="mb-3 flex items-center gap-2 text-[#d58a66]">
              <span className="h-px w-10 bg-[#e9c6ad]" />
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 21s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.9A4.5 4.5 0 0 1 20 10c0 6.3-8 11-8 11Z" />
              </svg>
              <span className="h-px w-10 bg-[#e9c6ad]" />
            </div>

            <p className="max-w-md text-sm leading-7 text-[#8b7867]">
              Every celebration, every discovery and every shared experience
              makes our school community special.
            </p>
          </div>
        </Container>
      </section>

      <JourneySection />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Local layout helpers
   ───────────────────────────────────────────────────────────── */

function EventsShell({
  banner,
  children,
}: {
  banner: { title: string; description: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <PageBanner {...banner} />

      <section className="relative overflow-hidden bg-[#fffaf3] py-16 sm:py-20">
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#f6dfc9]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-[#e8efdf]/50 blur-3xl" />

        <Container className="relative">
          {children}
        </Container>
      </section>

      <JourneySection />
    </>
  );
}

function EventsSkeleton() {
  return (
    <div className="mx-auto w-[min(100%,970px)]">
      {/* Heading skeleton */}
      <div className="mb-8 space-y-3">
        <div className="h-4 w-32 animate-pulse rounded-full bg-[#ead9c8]" />
        <div className="h-8 w-72 max-w-full animate-pulse rounded-xl bg-[#ead9c8]" />
        <div className="h-4 max-w-md animate-pulse rounded-full bg-[#eee2d4]" />
      </div>

      {/* Tab skeleton */}
      <div className="mb-7 flex flex-wrap gap-3 rounded-[24px] border border-[#eee2d4] bg-white p-4">
        <div className="h-12 w-36 animate-pulse rounded-xl bg-[#eee8df]" />
        <div className="h-12 w-36 animate-pulse rounded-xl bg-[#eee8df]" />
      </div>

      {/* Event row skeletons */}
      <div className="grid gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-5 rounded-[26px] border border-[#eee2d4] bg-white p-5 shadow-sm sm:flex-row sm:p-6"
          >
            <div className="h-32 w-full animate-pulse rounded-2xl bg-[#e9e5dd] sm:h-36 sm:w-40 sm:shrink-0" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-24 animate-pulse rounded-full bg-[#ead9c8]" />
              <div className="h-6 w-3/4 animate-pulse rounded-lg bg-[#e9e5dd]" />
              <div className="h-4 w-full animate-pulse rounded-full bg-[#eee8df]" />
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#eee8df]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-[#f0e4d5] bg-white p-8 text-center shadow-[0_15px_50px_rgba(80,55,30,0.05)] sm:p-12">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#d87957]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-8 w-8"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 2v4M16 2v4M3 10h18"
          />
        </svg>
      </div>

      <h2 className="text-xl font-bold tracking-tight text-[#263c72] sm:text-2xl">
        Events are temporarily unavailable
      </h2>

      <p className="mt-3 text-sm leading-7 text-[#77736d] sm:text-base">
        We couldn't load our school events right now. Please visit again
        shortly to discover what's happening.
      </p>

      <p className="mt-5 inline-flex rounded-full bg-[#fff3ec] px-4 py-2 text-sm font-medium text-[#c76e4d]">
        Failed to load events. Please try again later.
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mx-auto max-w-xl rounded-[28px] border border-[#f0e4d5] bg-white p-8 text-center shadow-[0_15px_50px_rgba(80,55,30,0.05)] sm:p-12">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf4e8] text-[#68895a]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-8 w-8"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 2v4M16 2v4M3 10h18"
          />
          <path d="m9 14 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2 className="text-xl font-bold tracking-tight text-[#263c72] sm:text-2xl">
        Something exciting is coming
      </h2>

      <p className="mt-3 text-sm leading-7 text-[#77736d] sm:text-base">
        There are no events available right now, but new celebrations,
        activities and memorable experiences may be coming soon.
      </p>

      <p className="mt-5 inline-flex rounded-full bg-[#edf4e8] px-4 py-2 text-sm font-medium text-[#2f6b3f]">
        No events available at the moment.
      </p>
    </div>
  );
}

function EmptyTabState({ tab }: { tab: Tab }) {
  return (
    <div className="rounded-[28px] border border-dashed border-[#e6d6c7] bg-white/80 px-6 py-16 text-center shadow-sm sm:px-10 sm:py-20">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#d87957]">
        <svg
          className="h-8 w-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 2v4M16 2v4M3 10h18"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"
          />
        </svg>
      </div>

      <h3 className="text-xl font-bold tracking-tight text-[#263c72] sm:text-2xl">
        {tab === 'upcoming'
          ? 'New adventures are on their way!'
          : 'Our memories will appear here'}
      </h3>

      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#77736d] sm:text-base">
        {tab === 'upcoming'
          ? 'No upcoming events right now — check back soon.'
          : 'No past events to show yet.'}
      </p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#edf4e8] px-4 py-2 text-xs font-semibold tracking-wide text-[#68895a]">
        <span className="h-2 w-2 rounded-full bg-[#89a97a]" />
        {tab === 'upcoming' ? 'MORE MOMENTS AWAIT' : 'MEMORIES TO COME'}
      </div>
    </div>
  );
}