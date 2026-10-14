import { useMemo } from 'react';

import { cn } from '@/lib/utils';
import { Container, SectionHeading, SiteLink } from '../Common';
import { useListPrograms } from '@/hooks/usePublicApi';
import type { Program } from '@/types/program';

/* ─────────────────────────────────────────────────────────────
   Deterministic tone per program (stable across renders/order)
   ───────────────────────────────────────────────────────────── */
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
        <section className="bg-white pb-20 pt-12">
          <Container>
            <div className="grid grid-cols-1 gap-6 px-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 md:px-20">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[280px] animate-pulse rounded-3xl bg-gradient-to-br from-[#f4f5f9] to-[#eceef5]"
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
        <section className="bg-white py-20">
          <Container>
            <p className="text-center text-base text-red-500">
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
        <section className="bg-white py-20">
          <Container>
            <p className="text-center text-base text-gray-500">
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
          <div className="grid grid-cols-2 gap-3 rounded-3xl border border-[#e7e9f2] bg-white/95 p-5 shadow-[0_20px_50px_-20px_rgba(32,47,97,0.25)] backdrop-blur md:grid-cols-4 md:gap-6 md:p-7">
            <Stat label="Programs" value={totals.programs} accent="text-brand-blue" />
            <Stat label="Total Seats" value={totals.seats} accent="text-[#11905a]" />
            <Stat label="Educators" value={totals.teachers} accent="text-[#7b3fb8]" />
            <Stat
              label="Starting From"
              value={`Rs. ${totals.minFee.toLocaleString()}`}
              accent="text-[#b0721a]"
              isText
            />
          </div>
        </Container>
      </section>

      {/* ── Program cards ── */}
      <section className="bg-white pb-20 pt-16">
        <Container>
          <SectionHeading
            title="Explore Our Programs"
            subtitle="Every program is thoughtfully designed for a specific age and stage of a child's development."
            as="h2"
            showLine
            className="mb-12 md:px-12 px-5"
          />

          <div className="grid grid-cols-1 gap-6 px-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-8 md:px-20">
            {programs.map((program, index) => {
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
        </Container>
      </section>

      {/* ── Admission breakdown table ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f7f8fc] to-white pb-20 pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-brand-blue/5 blur-3xl"
        />
        <Container>
          <div className="mb-10 flex items-center gap-4 px-5 md:px-20">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-blue font-serif text-xl font-bold text-white shadow-[0_10px_24px_-8px_rgba(40,60,130,0.5)]">
              {totals.programs}
            </span>
            <div>
              <h2 className="m-0 font-serif text-2xl font-bold leading-tight text-brand-ink md:text-[28px]">
                Admission Breakdown
              </h2>
              <p className="m-0 mt-1 text-sm text-[#657796]">
                Program structure, class duration, and capacity at a glance.
              </p>
            </div>
          </div>

          <div className="mx-5 overflow-hidden rounded-3xl border border-[#e2e6f0] bg-white shadow-[0_20px_50px_-24px_rgba(22,36,76,0.22)] md:mx-20">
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
                        className="bg-brand-blue px-6 py-5 font-lora text-[13px] font-semibold uppercase tracking-wider text-white first:rounded-tl-3xl last:rounded-tr-3xl"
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
                        'group transition-colors',
                        i % 2 === 1 ? 'bg-[#fafbff]' : 'bg-white',
                        'hover:bg-[#eef3ff]',
                      )}
                    >
                      <td className="whitespace-nowrap border-b border-[#eef0f7] px-6 py-5 text-[14px] font-semibold text-brand-ink">
                        <span className="inline-flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-brand-blue/60 transition-transform group-hover:scale-150" />
                          {p.name}
                        </span>
                      </td>
                      <td className="border-b border-[#eef0f7] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.ageRange}
                      </td>
                      <td className="border-b border-[#eef0f7] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.classDuration}
                      </td>
                      <td className="border-b border-[#eef0f7] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.noOfTeachers}
                      </td>
                      <td className="border-b border-[#eef0f7] px-6 py-5 text-[13px] text-[#574f4e]">
                        {p.noOfChildren}
                      </td>
                      <td className="border-b border-[#eef0f7] px-6 py-5 text-[13px] font-semibold text-[#11905a]">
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
      <section className="px-5 pb-24 md:px-20">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-blue via-[#2d3f8f] to-[#1b2865] px-8 py-14 text-center shadow-[0_30px_60px_-24px_rgba(27,40,101,0.6)] md:px-16 md:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[#c05ad7]/10 blur-3xl"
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
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-brand-blue shadow-[0_10px_24px_-8px_rgba(0,0,0,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-10px_rgba(0,0,0,0.5)] md:px-9 md:text-base"
              >
                Schedule a Visit
              </SiteLink>
              <SiteLink
                to="/admissions"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20 md:px-9 md:text-base"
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
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#fffbea] via-[#fff7e0] to-[#f6ecff] pb-24 pt-16 md:pb-32 md:pt-24">
      {/* Decorative blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#ffd6f0]/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#c6d4ff]/40 blur-3xl"
      />

      <Container>
        <div className="mx-auto max-w-3xl px-5 text-center md:px-12">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-white/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-blue backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
            Programs
          </span>

          <h1 className="mb-5 font-serif text-[34px] font-bold leading-[1.1] text-brand-ink md:text-[56px]">
            Our Educational
            <br />
            <span className="bg-gradient-to-r from-brand-blue to-[#c05ad7] bg-clip-text text-transparent">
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
    <div className="flex flex-col items-center justify-center rounded-2xl px-3 py-2 text-center md:px-4 md:py-3">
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

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#8a93a8]">
        {label}
      </dt>
      <dd className="m-0 text-[13px] font-semibold leading-snug text-brand-ink">{value}</dd>
    </div>
  );
}