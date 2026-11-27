import { useMemo } from 'react';

import { cn } from '@/lib/utils';
import { Container, SectionHeading, SiteLink } from '../Common';
import { useListPrograms } from '@/hooks/usePublicApi';
import type { Program } from '@/types/program';
import { ProgramCards } from '../Sections';

/* ─────────────────────────────────────────────────────────────
   Page
   ───────────────────────────────────────────────────────────── */
export default function ProgramsPage() {
  const { data, isLoading, error } = useListPrograms();

  const programs = useMemo<Program[]>(() => {
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data.data ?? []);
    return list.filter((p) => p.status === 'published');
  }, [data]);

  const totals = useMemo(() => {
    const sum = (fn: (p: Program) => number) => programs.reduce((a, p) => a + fn(p), 0);
    return {
      programs: programs.length,
      seats: sum((p) => p.noOfChildren),
      teachers: sum((p) => p.noOfTeachers),
      minFee: programs.length ? Math.min(...programs.map((p) => p.monthlyFee)) : 0,
    };
  }, [programs]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <>
        <PageHero />
        <section className="bg-[#fffdf9] pb-20 pt-12">
          <Container>
            <div className="grid grid-cols-1 gap-6 px-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 md:px-20">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[280px] animate-pulse rounded-[28px] border border-[#f0e8df] bg-gradient-to-br from-[#faf3eb] to-[#f2f0eb]"
                />
              ))}
            </div>
          </Container>
        </section>
      </>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <>
        <PageHero />
        <section className="bg-[#fffdf9] py-20">
          <Container>
            <p className="rounded-2xl border border-red-100 bg-red-50 px-6 py-8 text-center text-base text-red-500">
              Failed to load programs. Please try again later.
            </p>
          </Container>
        </section>
      </>
    );
  }

  /* ── Empty ── */
  if (programs.length === 0) {
    return (
      <>
        <PageHero />
        <section className="bg-[#fffdf9] py-20">
          <Container>
            <p className="rounded-2xl border border-[#eee7dd] bg-white px-6 py-8 text-center text-base text-gray-500">
              No programs available at the moment.
            </p>
          </Container>
        </section>
      </>
    );
  }

  /* ── Success ── */
  return (
    <>
      <PageHero />

      {/* ── Stat strip ── */}
      <section className="relative z-10 -mt-12 px-5 md:px-20">
        <Container>
          <div className="grid grid-cols-2 gap-3 rounded-[28px] border border-[#eee8df] bg-white/95 p-5 shadow-[0_18px_55px_-24px_rgba(38,60,114,0.2)] backdrop-blur md:grid-cols-4 md:gap-6 md:p-7">
            <Stat label="Programs" value={totals.programs} accent="text-brand-blue" />
            <Stat label="Total Seats" value={totals.seats} accent="text-[#548568]" />
            <Stat label="Educators" value={totals.teachers} accent="text-[#a17baf]" />
            <Stat
              label="Starting From"
              value={`Rs. ${totals.minFee.toLocaleString()}`}
              accent="text-[#c18a49]"
              isText
            />
          </div>
        </Container>
      </section>

      {/* ── Program cards ── */}
      <section className="bg-[#fffdf9] pb-20 pt-16">
        <Container>
          <SectionHeading
            title="Explore Our Programs"
            subtitle="Every program is thoughtfully designed for a specific age and stage of a child's development."
            as="h2"
            showLine
            className="mb-12 md:px-12 px-5"
          />

          <ProgramCards expanded={true} />
        </Container>
      </section>

      {/* ── Admission breakdown table ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f5f1e9] via-[#faf8f4] to-[#fffdf9] pb-20 pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#dce8d8]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-[#e8efff]/60 blur-3xl"
        />

        <Container>
          <div className="relative mb-10 flex items-center gap-4 px-5 md:px-20">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#263c72] font-serif text-xl font-bold text-white shadow-[0_10px_24px_-8px_rgba(40,60,130,0.35)]">
              {totals.programs}
            </span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-bold leading-tight text-brand-ink md:text-[28px]">
                Admission Breakdown
              </h2>
              <p className="m-0 mt-1 text-sm leading-relaxed text-[#657796]">
                Program structure, class duration, and capacity at a glance.
              </p>
            </div>
          </div>

          <div className="relative mx-5 overflow-hidden rounded-[28px] border border-[#e8e2d9] bg-white shadow-[0_18px_50px_-25px_rgba(22,36,76,0.2)] md:mx-20">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead className="sticky top-0 z-10">
                  <tr>
                    {[
                      'Program',
                      'Age Range',
                      'Class Duration',
                      'Teachers',
                      'Seats',
                      'Monthly Fee',
                    ].map((h) => (
                      <th
                        key={h}
                        className="bg-[#263c72] px-6 py-5 font-lora text-[12px] font-semibold uppercase tracking-wider text-white first:rounded-tl-3xl last:rounded-tr-3xl"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {programs.map((p, i) => (
                    <tr
                      key={p._id}
                      className={cn(
                        'group transition-colors duration-300',
                        i % 2 === 1 ? 'bg-[#faf8f5]' : 'bg-white',
                        'hover:bg-[#f0f4ff]',
                      )}
                    >
                      <td className="whitespace-nowrap border-b border-[#eee9e2] px-6 py-5 text-[14px] font-semibold text-brand-ink">
                        <span className="inline-flex items-center gap-3">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#d9a16f] transition-transform duration-300 group-hover:scale-150" />
                          {p.name}
                        </span>
                      </td>
                      <td className="border-b border-[#eee9e2] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.ageRange}
                      </td>
                      <td className="border-b border-[#eee9e2] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.classDuration}
                      </td>
                      <td className="border-b border-[#eee9e2] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.noOfTeachers}
                      </td>
                      <td className="border-b border-[#eee9e2] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.noOfChildren}
                      </td>
                      <td className="border-b border-[#eee9e2] px-6 py-5 text-[13px] font-semibold text-[#548568]">
                        Rs. {p.monthlyFee.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      {/* ── CTA ── */}
      <section className="bg-[#fffdf9] px-5 pb-24 md:px-20">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-[#263c72] via-[#344b85] to-[#1d2d60] px-8 py-14 text-center shadow-[0_25px_60px_-25px_rgba(27,40,101,0.45)] md:px-16 md:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#f6d6a9]/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[#dce8d8]/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[15%] top-8 h-16 w-16 rounded-full border border-white/10"
            />

            <h2 className="relative mb-4 font-serif text-[28px] font-bold leading-tight text-white md:text-[38px]">
              Ready To Find The Right Fit?
            </h2>
            <p className="relative mx-auto mb-8 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
              Every child is different. Visit our campus, meet our educators, and see which
              program feels like home for your little one.
            </p>

            <div className="relative flex flex-wrap justify-center gap-3 md:gap-5">
              <SiteLink
                to="/contact?reason=School%20visit#message"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#fff8ed] px-7 py-3 text-sm font-semibold text-brand-blue shadow-[0_8px_24px_-8px_rgba(0,0,0,0.2)] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg md:px-9 md:text-base"
              >
                Schedule a Visit
              </SiteLink>
              <SiteLink
                to="/admissions"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white/20 md:px-9 md:text-base"
              >
                Admission Info
              </SiteLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-components
   ───────────────────────────────────────────────────────────── */
function PageHero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#fff8ed] via-[#fff4df] to-[#f2eee7] pb-24 pt-16 md:pb-32 md:pt-24">
      {/* Decorative blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#f4d9bb]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#dce8d8]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-[15%] h-24 w-24 rounded-full border border-[#d9a16f]/20"
      />

      <Container>
        <div className="mx-auto max-w-3xl px-5 text-center md:px-12">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#263c72]/10 bg-white/75 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-blue shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d9a16f]" />
            Discover &amp; Grow
          </span>

          <h1 className="mb-5 font-serif text-[34px] font-bold leading-[1.1] text-brand-ink md:text-[56px]">
            Our Educational
            <br />
            <span className="text-[#d58a64]">
              Programs
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-[#5a6580] md:text-lg">
            Age-appropriate programs designed to nurture curiosity, independence, and a lifelong
            love of learning at every stage.
          </p>
        </div>
      </Container>
    </section>
  );
}

function Stat({
  label,
  value,
  accent,
  isText = false,
}: {
  label: string;
  value: number | string;
  accent: string;
  isText?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl px-3 py-3 text-center transition duration-300 hover:-translate-y-1 md:px-4 md:py-4">
      <span
        className={cn(
          'font-serif font-bold leading-none',
          isText ? 'text-[22px] md:text-[28px]' : 'text-[32px] md:text-[40px]',
          accent,
        )}
      >
        {value}
      </span>
      <span className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#7a839a] md:text-xs">
        {label}
      </span>
    </div>
  );
}

export function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8a93a8]">
        {label}
      </dt>
      <dd className="m-0 text-[13px] font-semibold leading-snug text-brand-ink">{value}</dd>
    </div>
  );
}