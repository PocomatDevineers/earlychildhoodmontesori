import { useMemo } from 'react';

import type { Program } from '@/types/program';
import { useListPrograms } from '@/hooks/usePublicApi';
import { cn } from '@/lib/utils';
import { SiteLink } from '../Common';
import { Meta } from '../pages/ProgramPage';

const CARD_TONES = [
  {
    bg: 'bg-gradient-to-br from-[#fdf4ff] via-[#f7f0ff] to-[#eef1ff]',
    border: 'border-[#e3d4f5]',
    accent: 'text-[#7b3fb8]',
    pill: 'bg-[#7b3fb8] text-white',
    ring: 'group-hover:ring-[#d9c2f0]',
  },
  {
    bg: 'bg-gradient-to-br from-[#eef7ff] via-[#e9f4ff] to-[#e3eeff]',
    border: 'border-[#c9dcf5]',
    accent: 'text-[#1e66c8]',
    pill: 'bg-[#1e66c8] text-white',
    ring: 'group-hover:ring-[#c9dcf5]',
  },
  {
    bg: 'bg-gradient-to-br from-[#f0fbf4] via-[#eafaf1] to-[#e4f7ee]',
    border: 'border-[#c4ebd5]',
    accent: 'text-[#11905a]',
    pill: 'bg-[#11905a] text-white',
    ring: 'group-hover:ring-[#c4ebd5]',
  },
  {
    bg: 'bg-gradient-to-br from-[#fff8ec] via-[#fff3dd] to-[#ffefd0]',
    border: 'border-[#f2ddb0]',
    accent: 'text-[#b0721a]',
    pill: 'bg-[#b0721a] text-white',
    ring: 'group-hover:ring-[#f2ddb0]',
  },
  {
    bg: 'bg-gradient-to-br from-[#f5f6fb] via-[#eef0f8] to-[#e7eaf5]',
    border: 'border-[#d6dbeb]',
    accent: 'text-[#3d4a6b]',
    pill: 'bg-[#3d4a6b] text-white',
    ring: 'group-hover:ring-[#d6dbeb]',
  },
] as const;

function toneFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return CARD_TONES[hash % CARD_TONES.length];
}

const HOME_LIMIT = 3;

interface ProgramCardsProps {
  expanded?: boolean;
}

export function ProgramCards({ expanded = false }: ProgramCardsProps) {
  const { data, isLoading, error } = useListPrograms();

  const allPrograms = useMemo<Program[]>(() => {
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data.data ?? []);
    return list.filter((p) => p.status === 'published');
  }, [data]);

  const visiblePrograms = expanded ? allPrograms : allPrograms.slice(0, HOME_LIMIT);
  const hasMore = !expanded && allPrograms.length > HOME_LIMIT;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-9">
        {Array.from({ length: HOME_LIMIT }).map((_, i) => (
          <div key={i} className="h-[320px] animate-pulse rounded-[17px] bg-[#f1f2f6] md:min-h-[390px] lg:min-h-[412px]" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-base text-red-500">Failed to load programs. Please try again later.</p>;
  }

  if (visiblePrograms.length === 0) {
    return <p className="text-center text-base text-gray-500">No programs available.</p>;
  }

  return (
    <>
       <div className="grid grid-cols-1 gap-6 px-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 md:px-20">
                  {visiblePrograms.map((program, index) => {
                    const tone = toneFor(program._id);
                    return (
                      <article
                        key={program._id}
                        id={program._id}
                        className={cn(
                          'group relative isolate flex flex-col overflow-hidden rounded-3xl border p-7',
                          'scroll-mt-32 transition-all duration-300',
                          'hover:-translate-y-2 hover:shadow-[0_28px_60px_-24px_rgba(32,47,97,0.35)]',
                          'ring-2 ring-transparent',
                          tone.bg,
                          tone.border,
                          tone.ring,
                        )}
                      >
                        {/* Corner number */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-3 -top-6 select-none font-serif text-[110px] font-bold leading-none opacity-[0.07]"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
      
                        {/* Age pill */}
                        <div className="mb-5 flex items-center gap-2">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow-sm',
                              tone.pill,
                            )}
                          >
                            {program.ageRange}
                          </span>
                        </div>
      
                        <h3 className="mb-3 font-serif text-[22px] font-bold leading-tight text-brand-ink md:text-[24px]">
                          {program.name}
                        </h3>
      
                        <p className="mb-6 text-[14px] leading-relaxed text-[#5a6580]">
                          {program.description}
                        </p>
      
                        {/* Meta grid */}
                        <dl className="mb-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-black/5 pt-5 text-[13px]">
                          <Meta label="Duration" value={program.classDuration} />
                          <Meta label="Monthly Fee" value={`Rs. ${program.monthlyFee.toLocaleString()}`} />
                          <Meta label="Teachers" value={String(program.noOfTeachers)} />
                          <Meta label="Seats" value={String(program.noOfChildren)} />
                        </dl>
      
                        <div className="mt-auto">
                          <SiteLink
                            to={`/contact?reason=Program%20inquiry&program=${encodeURIComponent(program.name)}#message`}
                            className={cn(
                              'inline-flex items-center gap-1.5 text-sm font-semibold transition',
                              tone.accent,
                              'hover:gap-2.5',
                            )}
                          >
                            Enquire about this program
                            <span aria-hidden="true">→</span>
                          </SiteLink>
                        </div>
                      </article>
                    );
                  })}
                </div>

      {hasMore && (
        <div className="mt-10 flex justify-center md:mt-12">
          <SiteLink
            to="/programs"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-blue px-8 py-3 text-base font-semibold text-white shadow-[0_4px_12px_rgba(40,60,130,0.15)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(40,60,130,0.22)] md:px-10 md:text-lg"
          >
            See More Programs <span aria-hidden="true" className="ml-1">→</span>
          </SiteLink>
        </div>
      )}
    </>
  );
}