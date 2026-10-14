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
        <section className="flex items-center justify-center px-0 pb-6 pt-5">
          <Container className="!w-[min(100%-24px,1320px)]">
            <div className="grid grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[1.25] animate-pulse rounded-2xl bg-[#e4e9ee] lg:aspect-[1.78]"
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
        <section className="flex items-center justify-center px-0 pb-6 pt-5">
          <Container className="!w-[min(100%-24px,1320px)]">
            <p className="py-16 text-center text-base text-red-500">
              Failed to load photos. Please try again later.
            </p>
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
        <section className="flex items-center justify-center px-0 pb-6 pt-5">
          <Container className="!w-[min(100%-24px,1320px)]">
            <p className="py-16 text-center text-base text-gray-500">
              No photos available at the moment.
            </p>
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

      <section className="flex items-center justify-center px-0 pb-6 pt-5">
        <Container className="!w-[min(100%-24px,1320px)]">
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
          <GalleryGrid items={visible} activeFilter={safeFilter} onSelect={setSelected} />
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