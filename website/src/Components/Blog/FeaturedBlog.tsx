
import { parsePostDate, readingTime } from '@/lib/utils';
import type { Blog } from '@/types/blog';
import { blogImage } from './blogImage';

interface FeaturedBlogProps {
  post: Blog;
  onRead: (post: Blog) => void;
}

export function FeaturedBlog({ post, onRead }: FeaturedBlogProps) {
  const d = parsePostDate(post.postDate);
  const minutes = readingTime(post.article);

  return (
    <article className="group relative isolate overflow-hidden rounded-[32px] border border-white/40 bg-white shadow-[0_40px_80px_-40px_rgba(32,47,97,0.45)]">
      <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr]">
        <button
          type="button"
          onClick={() => onRead(post)}
          aria-label={`Read: ${post.title}`}
          className="relative block aspect-[4/3] w-full overflow-hidden bg-[#e4e9ee] p-0 md:aspect-auto md:min-h-[440px]"
        >
          <img
            {...blogImage(post.blogImage, 800)}
            alt={post.title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-blue shadow-sm backdrop-blur">
            ★ Featured
          </span>
        </button>

        <div className="flex flex-col justify-center p-8 md:p-12">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-[12px] font-medium uppercase tracking-wider text-[#4b5563]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#11905a]" />
              {d.full}
            </span>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
          </div>

          <h2 className="mb-4 font-serif text-[28px] font-bold leading-tight text-brand-ink md:text-[38px]">
            {post.title}
          </h2>
          <p className="mb-6 text-[15px] leading-relaxed text-[#5a6580] md:text-base">
            {post.shortIntroduction}
          </p>

          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-blue to-[#c05ad7] text-sm font-bold text-white">
              {post.author.split(' ').filter(Boolean).slice(-2).map((w) => w[0]).join('')}
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[13px] font-semibold text-brand-ink">{post.author}</span>
              <span className="text-[11px] text-[#4b5563]">Author</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRead(post)}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-blue px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(40,60,130,0.5)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(40,60,130,0.55)] md:text-base"
          >
            Read Full Article
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}