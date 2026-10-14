import { cn } from "@/lib/utils"; 

export type Tab = 'upcoming' | 'past';

interface EventsTabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
  counts: Record<Tab, number>;
}

export function EventsTabBar({ active, onChange, counts }: EventsTabBarProps) {
  return (
    <div
      className="inline-flex rounded-full border border-[#e2e7ee] bg-[#f6f8fc] p-1"
      role="tablist"
      aria-label="Event timeframe"
    >
      <TabButton active={active === 'upcoming'} onClick={() => onChange('upcoming')} count={counts.upcoming}>
        Upcoming
      </TabButton>
      <TabButton active={active === 'past'} onClick={() => onChange('past')} count={counts.past}>
        Past
      </TabButton>
    </div>
  );
}

function TabButton({
  active, onClick, count, children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[38px] items-center gap-2 rounded-full px-5 text-sm font-semibold transition',
        active
          ? 'bg-white text-brand-blue shadow-[0_4px_12px_rgba(40,60,130,0.15)]'
          : 'text-[#6d7d96] hover:text-brand-blue',
      )}
    >
      {children}
      <span
        className={cn(
          'rounded-full px-2 py-0.5 text-[11px] font-bold',
          active ? 'bg-brand-blue/10 text-brand-blue' : 'bg-[#e8ecf5] text-[#6d7d96]',
        )}
      >
        {count}
      </span>
    </button>
  );
}