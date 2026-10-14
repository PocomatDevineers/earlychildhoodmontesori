
import { cn, colorFor, parseEventDate, relativeLabel } from '@/lib/utils';
import type { EventRecord } from '@/types/event';
import { Icon, SiteLink } from '../Common';

export function EventRow({ event }: { event: EventRecord; index: number }) {
  const d = parseEventDate(event.eventDate);
  const color = colorFor(event._id);
  const isPast = d.isPast;

  return (
    <SiteLink
      to={`/events/${event._id}`}
      className={cn(
        'group relative flex items-center gap-3 rounded-[22px] border border-[#e2e7ee] bg-white px-4 py-4 no-underline',
        'shadow-[0_2px_1px_rgba(17,24,39,0.06)] transition-all duration-300',
        'hover:-translate-y-1 hover:border-brand-blue/30 hover:shadow-[0_14px_30px_-12px_rgba(32,47,97,0.28)]',
        'md:gap-6 md:rounded-[26px] md:px-6 md:py-5',
        isPast && 'opacity-80 hover:opacity-100',
        'animate-[event-enter_0.4s_ease_both]',
      )}
    >
      <DateBadge day={d.day} month={d.month} year={d.year} color={color} />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h3 className="m-0 text-[15px] font-semibold leading-snug text-[#263144] md:text-lg">
            {event.title}
          </h3>
          <StatusPill isPast={isPast} label={relativeLabel(event.eventDate)} />
        </div>
        <p className="mb-2 line-clamp-2 text-[12px] leading-relaxed text-[#6d7d96] md:text-[14px]">
          {event.details}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#98a8c1] md:text-[13px]">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="clock" size={14} />
            {event.time}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Icon name="map-pin" size={14} />
            <span className="truncate">{event.location}</span>
          </span>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="hidden flex-none text-xl text-[#c6ceda] transition-all duration-300 group-hover:translate-x-1 group-hover:text-brand-blue sm:block"
      >
        →
      </span>
    </SiteLink>
  );
}

function DateBadge({ day, month, year, color }: { day: string; month: string; year: number; color: string }) {
  return (
    <div
      className={cn(
        'flex h-[74px] w-[68px] flex-none flex-col items-center justify-center rounded-2xl text-white shadow-[0_8px_18px_-8px_rgba(23,32,61,0.5)] transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-[1.03] md:h-[92px] md:w-[86px]',
        color,
      )}
    >
      <strong className="text-[24px] leading-none md:text-[30px]">{day}</strong>
      <span className="mt-1 text-[10px] font-semibold tracking-wider md:text-[11px]">{month}</span>
      <span className="text-[9px] opacity-80 md:text-[10px]">{year}</span>
    </div>
  );
}

function StatusPill({ isPast, label }: { isPast: boolean; label: string }) {
  return (
    <span
      className={cn(
        'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
        isPast ? 'bg-[#eef0f5] text-[#6d7d96]' : 'bg-[#e9fbf2] text-[#11905a]',
      )}
    >
      {isPast ? 'Past' : label}
    </span>
  );
}