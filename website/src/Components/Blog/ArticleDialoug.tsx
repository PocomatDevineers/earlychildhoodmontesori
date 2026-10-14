import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import type { Blog } from '@/types/blog';
import { articleParagraphs, parsePostDate, readingTime } from '@/lib/utils';
import { Icon, SiteLink } from '../Common';

interface ArticleDialogProps {
  post: Blog;
  onClose: () => void;
}

export function ArticleDialog({ post, onClose }: ArticleDialogProps) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const d = parsePostDate(post.postDate);
  const minutes = readingTime(post.article);
  const paragraphs = articleParagraphs(post.article);

  const dialog = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-[dialog-backdrop-in_200ms_ease-out_both]"
      />
      <article
        role="dialog"
        aria-modal="true"
        aria-label={post.title}
        onClick={(e) => e.stopPropagation()}
        style={{ height: '100dvh', maxHeight: '100dvh' }}
        className={[
          'relative flex w-full flex-col overflow-hidden bg-white shadow-2xl',
          'sm:max-w-3xl sm:rounded-2xl',
          'animate-[dialog-panel-in_260ms_cubic-bezier(0.16,1,0.3,1)_both]',
        ].join(' ')}
      >
        <div className="relative h-48 w-full shrink-0 bg-gray-100 sm:h-56 md:h-64">
          <img src={post.blogImage} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <button
            type="button"
            aria-label="Close article"
            onClick={onClose}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-brand-ink shadow-md backdrop-blur transition hover:bg-white active:scale-95"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="calendar" size={13} />
                {d.full}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="clock" size={13} />
                {minutes} min read
              </span>
              <span className="font-semibold text-brand-blue">{post.author}</span>
            </div>

            <h1 className="mb-5 font-serif text-2xl font-bold leading-tight text-brand-ink sm:text-3xl md:text-4xl">
              {post.title}
            </h1>

            {post.shortIntroduction && (
              <p className="mb-8 border-l-4 border-brand-blue/40 pl-4 text-base font-medium italic leading-relaxed text-gray-600 sm:text-lg">
                {post.shortIntroduction}
              </p>
            )}

            <div className="space-y-5 text-[15px] leading-relaxed text-gray-700 sm:text-base">
              {paragraphs.map((para, i) => <p key={i}>{para}</p>)}
            </div>

            <div className="mt-10 rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 p-6 text-center">
              <h3 className="mb-2 font-serif text-lg font-bold text-brand-ink sm:text-xl">
                Want to see it in person?
              </h3>
              <p className="mb-4 text-sm text-gray-600">
                Schedule a tour and see our classrooms in action.
              </p>
              <SiteLink
                to="/contact?reason=School%20visit#message"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full bg-brand-blue px-6 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-blue-dark hover:shadow-lg"
              >
                Schedule a Visit
              </SiteLink>
            </div>
          </div>
        </div>
      </article>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(dialog, document.body) : null;
}