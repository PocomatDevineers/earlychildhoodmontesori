
import { cn, firstParagraph, parsePostDate, readingTime } from '@/lib/utils';
import type { Blog } from '@/types/blog';
import { Icon } from '../Common';
import { blogImage } from './blogImage';

interface BlogCardProps {
  post: Blog;
  onRead: (post: Blog) => void;
  index?: number;
}

export function BlogCard({ post, onRead, index = 0 }: BlogCardProps) {
  const d = parsePostDate(post.postDate);
  const minutes = readingTime(post.article);

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-[26px] border border-[#e5e8ef] bg-white',
        'shadow-[0_2px_2px_rgba(22,33,58,0.09)] transition-[translate,box-shadow] duration-300',
        'hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(32,47,97,0.12)]',
        'animate-[blog-enter_0.45s_ease_both]',
      )}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <button
        type="button"
        onClick={() => onRead(post)}
        aria-label={`Read: ${post.title}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-[#e4e9ee] p-0"
      >
        <img
          {...blogImage(post.blogImage, 400)}
          alt={post.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-blue shadow-sm backdrop-blur">
          {d.month} {d.day}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-[#111]/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
          {minutes} min
        </span>
      </button>

      <div className="flex flex-1 flex-col px-6 pb-6 pt-6">
        <small className="flex items-center gap-1.5 text-[13px] text-[#4b5563]">
          <Icon name="clock" size={15} /> {d.short}
        </small>
        <h2 className="mb-3 mt-4 text-[17px] leading-snug text-[#273246] lg:text-[19px]">
          {post.title}
        </h2>
        <p className="mb-5 mt-0 line-clamp-3 flex-1 text-sm leading-snug text-[#62758c] lg:text-base">
          {firstParagraph(post.shortIntroduction || post.article)}
        </p>
        <button
          type="button"
          onClick={() => onRead(post)}
          className="mt-auto inline-flex items-center gap-1 self-start border-0 bg-transparent p-0 text-[15px] font-semibold text-[#226493] hover:underline"
        >
          Read Article
          <Icon name="arrow" size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  );
}