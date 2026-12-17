import { useMemo, useState } from 'react';


import { Container } from '../Common';

import { JourneySection } from '../Sections';
import { useListBlogs } from '@/hooks/usePublicApi';
import { Blog, dedupePosts, sortPosts } from '@/types/blog';
import { FeaturedBlog } from '../Blog/FeaturedBlog';
import { ArticleDialog, BlogCard } from '../Blog';


export default function BlogPage() {
  const { data, isLoading, error } = useListBlogs();

  const posts = useMemo<Blog[]>(() => {
    if (!data) return [];
    const list = Array.isArray(data) ? data : (data.data ?? []);
    return sortPosts(dedupePosts(list.filter((p) => p.status === 'published')));
  }, [data]);

  const [selected, setSelected] = useState<Blog | null>(null);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <>
        <BlogHero />
        <section className="bg-white pb-20 pt-12">
          <Container>
            <div className="mx-auto mb-10 h-[420px] w-full max-w-6xl animate-pulse rounded-[32px] bg-[#f1f2f6]" />
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[420px] animate-pulse rounded-[26px] bg-[#f1f2f6]"
                />
              ))}
            </div>
          </Container>
        </section>
        <JourneySection />
      </>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <>
        <BlogHero />
        <section className="bg-white py-20">
          <Container>
            <p className="text-center text-base text-red-500">
              Failed to load articles. Please try again later.
            </p>
          </Container>
        </section>
        <JourneySection />
      </>
    );
  }

  /* ── Empty ── */
  if (posts.length === 0) {
    return (
      <>
        <BlogHero />
        <section className="bg-white py-20">
          <Container>
            <p className="text-center text-base text-gray-500">
              No articles published yet — check back soon.
            </p>
          </Container>
        </section>
        <JourneySection />
      </>
    );
  }

  /* ── Success ── */
  const [featured, ...rest] = posts;

  return (
    <>
      <BlogHero />

      {/* ── Featured ── */}
      <section className="relative z-10 -mt-16 px-5 md:-mt-24 md:px-12">
        <Container>
          <FeaturedBlog post={featured} onRead={setSelected} />
        </Container>
      </section>

      {/* ── Grid ── */}
      {rest.length > 0 && (
        <section className="bg-white pb-20 pt-16 md:pt-20">
          <Container>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-brand-blue/5 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-blue">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
                  Latest Articles
                </span>
                <h2 className="m-0 font-serif text-[26px] font-bold leading-tight text-brand-ink md:text-[34px]">
                  Fresh from Our Educators
                </h2>
                <p className="m-0 mt-2 max-w-xl text-[14px] leading-relaxed text-[#5a6580] md:text-[15px]">
                  Practical tips, classroom stories, and insights from the people who know your
                  child best.
                </p>
              </div>
              <p className="m-0 text-sm text-[#4b5563]">
                {rest.length} {rest.length === 1 ? 'article' : 'articles'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post, i) => (
                <BlogCard key={post._id} post={post} onRead={setSelected} index={i} />
              ))}
            </div>
          </Container>
        </section>
      )}

     

      {selected && (
        <ArticleDialog post={selected} onClose={() => setSelected(null)} />
      )}

      <JourneySection />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Hero
   ───────────────────────────────────────────────────────────── */
function BlogHero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#f3f0ff] via-[#eef3ff] to-[#e8f4ff] pb-32 pt-16 md:pb-40 md:pt-24">
      {/* Decorative blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#c6d4ff]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#ffd6f0]/40 blur-3xl"
      />

      <Container>
        <div className="mx-auto max-w-3xl px-5 text-center md:px-12">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-white/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-blue backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
            Blog &amp; Insights
          </span>

          <h1 className="mb-5 font-serif text-[34px] font-bold leading-[1.1] text-brand-ink md:text-[56px]">
            Stories, Tips &amp;
            <br />
            <span className="bg-gradient-to-r from-brand-blue to-[#c05ad7] bg-clip-text text-transparent">
              Insights for Parents
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-[15px] leading-relaxed text-[#5a6580] md:text-lg">
            Thoughtful articles, expert tips, and heartwarming stories from our Montessori
            educators and child development team.
          </p>
        </div>
      </Container>
    </section>
  );
}