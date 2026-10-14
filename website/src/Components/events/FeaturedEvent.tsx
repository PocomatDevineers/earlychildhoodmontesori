import { cn, colorFor, parseEventDate, relativeLabel } from '@/lib/utils';


import type { EventRecord } from '@/types/event';
import { Icon, SiteLink } from '../Common';

export function FeaturedEvent({ event }: { event: EventRecord }) {
  const d = parseEventDate(event.eventDate);
  const color = colorFor(event._id);

  return (
    <article className="group relative isolate overflow-hidden rounded-[28px] border border-[#e2e7ee] bg-white shadow-[0_28px_60px_-28px_rgba(32,47,97,0.35)]">
      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr]">
        <DatePanel d={d} color={color} badge={relativeLabel(event.eventDate)} />
        <div className="flex flex-col justify-center p-7 md:p-10">
          <span className="mb-3 inline-flex w-fit rounded-full bg-brand-blue/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
            Next Event
          </span>
          <h2 className="mb-3 font-serif text-2xl font-bold leading-tight text-brand-ink md:text-[34px]">
            {event.title}
          </h2>
          <p className="mb-5 text-[14px] leading-relaxed text-[#5a6580] md:text-[15px]">
            {event.details}
          </p>
          <EventMeta time={event.time} location={event.location} className="mb-6" />
          <SiteLink
            to={`/events/${event._id}`}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(40,60,130,0.5)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-10px_rgba(40,60,130,0.55)] md:text-base"
          >
            Event Details <span aria-hidden="true">→</span>
          </SiteLink>
        </div>
      </div>
    </article>
  );
}

interface DateParts {
  day: string;
  month: string;
  year: number;
  weekday: string;
}

function DatePanel({ d, color, badge }: { d: DateParts; color: string; badge: string }) {
  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center gap-2 px-6 py-10 text-white md:py-0',
        color,
      )}
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]" />
      <span className="relative rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur">
        {badge}
      </span>
      <strong className="relative font-serif text-[72px] font-bold leading-none md:text-[88px]">
        {d.day}
      </strong>
      <span className="relative text-lg font-semibold tracking-wider">
        {d.month} {d.year}
      </span>
      <span className="relative text-xs opacity-90">{d.weekday}</span>
    </div>
  );
}

export function EventMeta({
  time, location, className,
}: {
  time: string;
  location: string;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#4e5b67]', className)}>
      <span className="inline-flex items-center gap-2">
        <Icon name="clock" size={16} />
        {time}
      </span>
      <span className="inline-flex items-center gap-2">
        <Icon name="map-pin" size={16} />
        {location}
      </span>
    </div>
  );
}