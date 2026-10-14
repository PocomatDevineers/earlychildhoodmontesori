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

      {nextEvent && (
        <section className="relative z-10 -mt-10 px-0 md:-mt-16">
          <Container className="!w-[min(100%-24px,1100px)]">
            <FeaturedEvent event={nextEvent} />
          </Container>
        </section>
      )}

      <section className="bg-white pb-20 pt-12 md:pt-16">
        <Container className="!w-[min(100%-24px,970px)]">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 md:mb-10">
            <EventsTabBar
              active={tab}
              onChange={setTab}
              counts={{ upcoming: upcoming.length, past: past.length }}
            />
            <p className="m-0 text-sm text-[#7a839a]">
              {visible.length} {visible.length === 1 ? 'event' : 'events'}
            </p>
          </div>

          {visible.length === 0 ? (
            <EmptyTabState tab={tab} />
          ) : (
            <div className="grid gap-4 md:gap-5">
              {visible.map((event, i) => (
                <EventRow key={event._id} event={event} index={i} />
              ))}
            </div>
          )}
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
      <section className="bg-white py-20">
        <Container>{children}</Container>
      </section>
      <JourneySection />
    </>
  );
}

function EventsSkeleton() {
  return (
    <div className="mx-auto grid w-[min(100%-24px,970px)] gap-4 pb-0">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-[150px] animate-pulse rounded-[26px] bg-[#f1f2f6]" />
      ))}
    </div>
  );
}

function ErrorState() {
  return (
    <p className="text-center text-base text-red-500">
      Failed to load events. Please try again later.
    </p>
  );
}

function EmptyState() {
  return (
    <p className="text-center text-base text-gray-500">
      No events available at the moment.
    </p>
  );
}

function EmptyTabState({ tab }: { tab: Tab }) {
  return (
    <div className="rounded-3xl border border-dashed border-[#d8dfec] bg-[#fafbff] px-6 py-16 text-center">
      <p className="m-0 text-base text-[#6d7d96]">
        {tab === 'upcoming'
          ? 'No upcoming events right now — check back soon.'
          : 'No past events to show yet.'}
      </p>
    </div>
  );
}