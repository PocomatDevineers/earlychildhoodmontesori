import { useMemo, useState } from 'react';

import { Container, PageBanner } from '../Common';
import { GalleryFilters, GalleryGrid, Lightbox } from '../gallery';
import { JourneySection } from '../Sections';
import { useListPhotos } from '@/hooks/usePublicApi';
import { Photo } from '@/types/photo';

const ALL = 'All';

/** Capitalise a raw category slug for display: "classroom" → "Classroom" */
function labelFor(slug: string) {
  if (slug === ALL) return ALL;
  return slug
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export default function GalleryPage() {
  const { data, isLoading, error } = useListPhotos();

  const photos = useMemo<Photo[]>(() => {
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data.data ?? []);
    return list.filter((p) => p.status === 'published');
  }, [data]);

  /** Unique categories derived from real photos */
  const categories = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => p.category && set.add(p.category));
    return [ALL, ...Array.from(set).sort()];
  }, [photos]);

  const [filter, setFilter] = useState<string>(ALL);
  const [selected, setSelected] = useState<Photo | null>(null);

  /** Keep filter valid if categories change (e.g. data refetch) */
  const safeFilter = categories.includes(filter) ? filter : ALL;

  const visible = useMemo(
    () => (safeFilter === ALL ? photos : photos.filter((p) => p.category === safeFilter)),
    [photos, safeFilter],
  );

  const selectedIndex = selected
    ? visible.findIndex((p) => p._id === selected._id)
    : -1;

  function showAdjacent(step: number) {
    if (selectedIndex >= 0 && visible.length > 0) {
      setSelected(visible[(selectedIndex + step + visible.length) % visible.length]);
    }
  }

  /* ── Loading ── */
  if (isLoading) {
    return (
      <>
        <PageBanner
          title="Our Gallery"
          description="A window into the vibrant, joyful, and purposeful daily life at Early Childhood Education Centre."
        />

        <section className="relative overflow-hidden bg-[#fffaf3] py-10 sm:py-14">
          <Container className="!w-[min(100%-24px,1320px)]">
            <div className="mb-8 space-y-3">
              <div className="h-4 w-28 animate-pulse rounded-full bg-[#e9d8c7]" />
              <div className="h-8 w-64 animate-pulse rounded-xl bg-[#e9d8c7]" />
              <div className="h-4 max-w-md animate-pulse rounded-full bg-[#eee2d4]" />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[1.15] animate-pulse rounded-[22px] bg-[#e8e4dc] sm:aspect-[1.35] lg:aspect-[1.55]"
                />
              ))}
            </div>
          </Container>
        </section>

        <JourneySection secondary="Admission Info" />
      </>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <>
        <PageBanner
          title="Our Gallery"
          description="A window into the vibrant, joyful, and purposeful daily life at Early Childhood Education Centre."
        />

        <section className="relative overflow-hidden bg-[#fffaf3] py-16 sm:py-24">
          <Container className="!w-[min(100%-24px,1320px)]">
            <div className="mx-auto max-w-xl rounded-[28px] border border-[#f0e4d5] bg-white p-8 text-center shadow-[0_15px_50px_rgba(80,55,30,0.05)] sm:p-12">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#d87957]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-8 w-8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-10Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m4 15 4-4 3 3 2-2 7 5M15.5 8.5h.01"
                  />
                </svg>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#263c72] sm:text-2xl">
                Something went wrong
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#77736d] sm:text-base">
                We couldn't load our gallery at the moment. Please visit again shortly to explore our children's activities.
              </p>

              <p className="mt-5 inline-flex rounded-full bg-[#fff3ec] px-4 py-2 text-sm font-medium text-[#c76e4d]">
                Failed to load photos. Please try again later.
              </p>
            </div>
          </Container>
        </section>

        <JourneySection secondary="Admission Info" />
      </>
    );
  }

  /* ── Empty ── */
  if (photos.length === 0) {
    return (
      <>
        <PageBanner
          title="Our Gallery"
          description="A window into the vibrant, joyful, and purposeful daily life at Early Childhood Education Centre."
        />

        <section className="relative overflow-hidden bg-[#fffaf3] py-16 sm:py-24">
          <Container className="!w-[min(100%-24px,1320px)]">
            <div className="mx-auto max-w-xl rounded-[28px] border border-[#f0e4d5] bg-white p-8 text-center shadow-[0_15px_50px_rgba(80,55,30,0.05)] sm:p-12">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf4e8] text-[#68895a]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-8 w-8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <rect
                    x="3.5"
                    y="4.5"
                    width="17"
                    height="15"
                    rx="3"
                  />
                  <circle cx="8.5" cy="9" r="1.5" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m5 17 5-5 3 3 2-2 4 4"
                  />
                </svg>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#263c72] sm:text-2xl">
                Beautiful moments are on their way
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#77736d] sm:text-base">
                {data?.message}
              </p>
            </div>
          </Container>
        </section>

        <JourneySection secondary="Admission Info" />
      </>
    );
  }

  /* ── Success ── */
  return (
    <>
      <PageBanner
        title="Our Gallery"
        description="A window into the vibrant, joyful, and purposeful daily life at Early Childhood Education Centre."
      />

      <section className="relative overflow-hidden bg-[#fffaf3] py-10 sm:py-14 lg:py-16">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#f6dfc9]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-20 h-80 w-80 rounded-full bg-[#e8efdf]/50 blur-3xl" />

        <Container className="relative !w-[min(100%-24px,1320px)]">
          {/* Gallery introduction */}
          <div className="mb-9 max-w-3xl sm:mb-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ead9c8] bg-white/80 px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#e58b67]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8f4f2c] sm:text-xs">
                Little Moments, Big Memories
              </span>
            </div>

            <h2 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[#263c72] sm:text-4xl lg:text-[46px]">
              A glimpse into our
              <span className="relative ml-2 inline-block text-[#a8481f]">
                little world
                <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[#f2c7a9]" />
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#77736d] sm:text-base sm:leading-8">
              Every smile, discovery and creative moment tells a story. Explore the joyful experiences, meaningful learning and unforgettable memories our children make every day.
            </p>

            {/* Gallery summary */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#eadfd2] bg-white px-4 py-3 shadow-sm">
                <svg
                  className="h-5 w-5 text-[#df8965]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="3" y="4" width="18" height="16" rx="3" />
                  <circle cx="8.5" cy="9" r="1.5" />
                  <path d="m5 17 5-5 3 3 2-2 4 4" />
                </svg>

                <span className="text-sm font-semibold text-[#263c72]">
                  {photos.length} {photos.length === 1 ? 'Memory' : 'Memories'}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#eadfd2] bg-white px-4 py-3 shadow-sm">
                <svg
                  className="h-5 w-5 text-[#77946b]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Z"
                  />
                  <path d="M8 4v16M4 8h4M4 12h4M4 16h4" />
                </svg>

                <span className="text-sm font-semibold text-[#263c72]">
                  {categories.length - 1} {categories.length - 1 === 1 ? 'Category' : 'Categories'}
                </span>
              </div>
            </div>
          </div>

          {/* Gallery filters */}
          <div className="mb-7 rounded-[24px] border border-[#eee2d4] bg-white/90 p-3 shadow-[0_10px_35px_rgba(74,52,34,0.04)] sm:mb-9 sm:p-5">
            <div className="mb-3 flex items-center gap-2 px-1 sm:mb-4">
              <svg
                className="h-4 w-4 text-[#df8965]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M7 12h10M10 17h4"
                />
              </svg>

              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#6b5b4d]">
                Explore by activity
              </span>
            </div>

            <GalleryFilters
              categories={categories}
              labels={categories.reduce<Record<string, string>>((acc, c) => {
                acc[c] = labelFor(c);
                return acc;
              }, {})}
              active={safeFilter}
              onSelect={(value) => {
                setFilter(value);
                setSelected(null);
              }}
            />
          </div>

          {/* Gallery grid */}
          <div className="rounded-[28px] border border-[#eee2d4]/70 bg-white/40 p-2 sm:p-4 lg:p-5">
            <GalleryGrid
              items={visible}
              activeFilter={safeFilter}
              onSelect={setSelected}
            />
          </div>

          {/* Bottom note */}
          <div className="mt-9 flex flex-col items-center text-center sm:mt-12">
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

            <p className="max-w-md text-sm leading-7 text-[#6b5b4d]">
              Every child is unique. Every moment is meaningful. Every memory is worth celebrating.
            </p>
          </div>
        </Container>
      </section>

      {selected && (
        <Lightbox
          item={selected}
          index={selectedIndex}
          total={visible.length}
          onClose={() => setSelected(null)}
          onPrev={() => showAdjacent(-1)}
          onNext={() => showAdjacent(1)}
        />
      )}

      <JourneySection secondary="Admission Info" />
    </>
  );
}