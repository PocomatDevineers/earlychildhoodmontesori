import { useMemo } from 'react';

import type { Program } from '@/types/program';
import { useListPrograms } from '@/hooks/usePublicApi';
import { cn } from '@/lib/utils';
import { SiteLink } from '../Common';

const TONES = [
  'bg-[linear-gradient(135deg,#fff2fc,#fcf4ff)] text-brand-ink [&_.text-link]:text-[#c05ad7]',
  'bg-[linear-gradient(135deg,#eef7ff,#e8fbff)] text-brand-ink [&_.text-link]:text-[#1e66c8]',
  'bg-[linear-gradient(135deg,#effbf4,#e9fbf7)] text-brand-ink [&_.text-link]:text-[#11905a]',
] as const;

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
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-9">
        {visiblePrograms.map((program, index) => (
          <article
            key={program._id}
            id={expanded ? program._id : undefined}
            className={cn(
              'group relative isolate flex flex-col rounded-[17px] px-8 pb-8 pt-8 transition-[translate,box-shadow] duration-300',
              'hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(32,47,97,0.12)]',
              'md:min-h-[390px] lg:min-h-[412px] scroll-mt-32',
              TONES[index % TONES.length],
            )}
          >
            <h3 className="mb-2 mt-1 text-xl font-medium">{program.name}</h3>
            <p className="mb-3 text-[15px] text-[#445366]">
              {program.ageRange} · {program.classDuration}
            </p>
            <p className="mb-5 text-[15px] leading-relaxed text-[#4e5b67]">
              {program.description}
            </p>
            <dl className="mb-5 grid grid-cols-2 gap-3 text-[14px] text-[#4e5b67]">
              <div>
                <dt className="font-medium text-brand-ink">Monthly Fee</dt>
                <dd>Rs. {program.monthlyFee.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="font-medium text-brand-ink">Children</dt>
                <dd>{program.noOfChildren}</dd>
              </div>
              <div>
                <dt className="font-medium text-brand-ink">Teachers</dt>
                <dd>{program.noOfTeachers}</dd>
              </div>
              <div>
                <dt className="font-medium text-brand-ink">Duration</dt>
                <dd>{program.classDuration}</dd>
              </div>
            </dl>
            <div className="mt-auto">
              <SiteLink
                to={expanded ? `/contact?reason=Program%20inquiry#message` : `/programs#${program._id}`}
                className="text-link inline-flex items-center gap-1 text-base font-semibold transition hover:underline"
              >
                Learn More <span aria-hidden="true">→</span>
              </SiteLink>
            </div>
          </article>
        ))}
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