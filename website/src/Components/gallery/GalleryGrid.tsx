
import { cn } from '@/lib/utils';
import type { Photo } from '@/types/photo';
import { Image } from '../Common';

interface GalleryGridProps {
  items: Photo[];
  activeFilter: string;
  onSelect: (item: Photo) => void;
}

export function GalleryGrid({ items, activeFilter, onSelect }: GalleryGridProps) {
  if (items.length === 0) {
    return <p className="py-16 text-center text-base text-gray-500">No photos in this category.</p>;
  }

  return (
    <div
      className="grid animate-panel-enter grid-cols-2 gap-2.5 md:gap-3 lg:grid-cols-3"
      key={activeFilter}
    >
      {items.map((item) => (
        <button
          key={item._id}
          type="button"
          onClick={() => onSelect(item)}
          aria-label={`View photo: ${item.title || item.imageDescription}`}
          className={cn(
            'group relative isolate aspect-[1.25] overflow-hidden rounded-2xl border-0 bg-[#e4e9ee] p-0',
            'transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(32,47,97,0.17)]',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2',
            'lg:aspect-[1.78]',
          )}
        >
          <Image
            src={item.image}
            alt={item.title || item.imageDescription || 'Gallery photo'}
            aspectRatio="16/9"
            fit="cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[9px] font-semibold text-[#58616b] shadow-[0_1px_3px_rgba(0,0,0,0.13)] backdrop-blur transition-[translate] duration-300 group-hover:-translate-y-1 lg:bottom-2.5 lg:left-2.5 lg:px-3 lg:text-xs">
            {activeFilter === 'All' ? item.category : activeFilter}
          </span>
          {item.title && (
            <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8 text-left text-[11px] font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:text-sm">
              {item.title}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}