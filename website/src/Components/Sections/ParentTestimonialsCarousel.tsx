import { useRef, useState, useEffect, useCallback } from 'react';

import type { Testimonial } from '@/types/testimonial';
import { cn } from '@/lib/utils';

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
  minItemsForCarousel?: number;
  autoPlayInterval?: number;
  pauseOnInteraction?: boolean;
}

export function TestimonialsCarousel({
  testimonials,
  minItemsForCarousel = 3,
  autoPlayInterval = 5500,
  pauseOnInteraction = true,
}: TestimonialsCarouselProps) {
  const useCarousel = testimonials.length > minItemsForCarousel;
  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveIndex = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.scrollWidth / testimonials.length;
    if (cardWidth <= 0) return;
    const index = Math.round(el.scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(index, 0), testimonials.length - 1));
  }, [testimonials.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !useCarousel) return;
    el.addEventListener('scroll', updateActiveIndex, { passive: true });
    return () => el.removeEventListener('scroll', updateActiveIndex);
  }, [updateActiveIndex, useCarousel]);

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const el = scrollRef.current;
      if (!el) return;
      const cardWidth = el.scrollWidth / testimonials.length;
      el.scrollTo({ left: cardWidth * index, behavior });
    },
    [testimonials.length],
  );

  const scrollByCard = useCallback(
    (direction: 1 | -1) => {
      const el = scrollRef.current;
      if (!el) return;
      const cardWidth = el.scrollWidth / testimonials.length;
      el.scrollBy({ left: cardWidth * direction, behavior: 'smooth' });
    },
    [testimonials.length],
  );

  useEffect(() => {
    if (!useCarousel || autoPlayInterval <= 0) return;
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const el = scrollRef.current;
    if (!el) return;

    const waitForScrollEnd = (callback: () => void) => {
      const startLeft = el.scrollLeft;
      let settledFrames = 0;
      const check = () => {
        const delta = Math.abs(el.scrollLeft - startLeft);
        if (delta > 0.5) settledFrames = 0;
        else settledFrames += 1;
        if (settledFrames >= 6) { callback(); return; }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    };

    const advance = () => {
      if (pausedRef.current) return;
      const cardWidth = el.scrollWidth / testimonials.length;
      if (cardWidth <= 0) return;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      const atEnd = el.scrollLeft >= maxScrollLeft - 4;
      if (atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollBy({ left: cardWidth, behavior: 'smooth' });
    };

    const schedule = () => {
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(function loop() {
        if (pausedRef.current) {
          timerRef.current = window.setTimeout(loop, 400);
          return;
        }
        advance();
        waitForScrollEnd(() => {
          timerRef.current = window.setTimeout(loop, autoPlayInterval);
        });
      }, autoPlayInterval);
    };

    schedule();

    const onVisibility = () => { pausedRef.current = document.hidden; };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearTimeout(timerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [useCarousel, autoPlayInterval, testimonials.length]);

  const handleMouseEnter = () => { if (pauseOnInteraction) pausedRef.current = true; };
  const handleMouseLeave = () => { if (pauseOnInteraction) pausedRef.current = false; };
  const handleFocusIn = () => { if (pauseOnInteraction) pausedRef.current = true; };
  const handleFocusOut = () => { if (pauseOnInteraction) pausedRef.current = false; };

  if (!useCarousel) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-9">
        {testimonials.map((t) => <TestimonialCard key={t._id} testimonial={t} />)}
      </div>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocusIn}
      onBlur={handleFocusOut}
    >
      <div
        ref={scrollRef}
        className={cn(
          'flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4',
          '[scroll-behavior:smooth]',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        )}
      >
        {testimonials.map((t) => (
          <div
            key={t._id}
            className="w-[85%] shrink-0 snap-center sm:w-[60%] md:w-[45%] lg:w-[calc((100%-2*2.25rem)/3)]"
          >
            <TestimonialCard testimonial={t} fullHeight />
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          aria-label="Previous testimonial"
          onClick={() => scrollByCard(-1)}
          className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-lg text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
        >
          ←
        </button>
        <div className="flex items-center gap-2" role="tablist" aria-label="Testimonial slides">
          {testimonials.map((t, i) => (
            <button
              key={t._id}
              type="button"
              role="tab"
              aria-selected={activeIndex === i}
              aria-label={`Go to testimonial ${i + 1}`}
              onClick={() => scrollToIndex(i)}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                activeIndex === i ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/60',
              )}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next testimonial"
          onClick={() => scrollByCard(1)}
          className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-lg text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-95"
        >
          →
        </button>
      </div>
    </div>
  );
}

function TestimonialCard({
  testimonial,
  fullHeight = false,
}: {
  testimonial: Testimonial;
  fullHeight?: boolean;
}) {
  const { testimonial: quote, parentName, relationship, rating } = testimonial;
  return (
    <blockquote
      className={cn(
        'flex h-full flex-col rounded-2xl bg-white/[0.12] p-6 text-sm italic leading-snug text-white backdrop-blur-sm transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:bg-white/[0.16] hover:shadow-[0_10px_26px_rgba(0,0,0,0.2)] md:p-7 md:text-[17px]',
        fullHeight && 'min-h-[220px]',
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3 not-italic">
        <div className="flex gap-0.5 text-amber-300" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={i < rating ? 'opacity-100' : 'opacity-25'}>★</span>
          ))}
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white/70">
          {relationship}
        </span>
      </div>
      <p className="mb-5 flex-1 not-italic text-white/95">“{quote}”</p>
      <footer className="mt-auto grid text-sm not-italic leading-tight">
        <strong className="font-semibold text-white">{parentName}</strong>
      </footer>
    </blockquote>
  );
}