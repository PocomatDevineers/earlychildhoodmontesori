import { cn } from "@/lib/utils";


interface GalleryFiltersProps {
  categories: string[];
  labels: Record<string, string>;
  active: string;
  onSelect: (value: string) => void;
}

export function GalleryFilters({ categories, labels, active, onSelect }: GalleryFiltersProps) {
  if (categories.length <= 1) return null;

  return (
    <div
      className="mb-7 flex flex-wrap justify-center gap-2 md:mb-10 md:gap-3.5"
      role="tablist"
      aria-label="Filter photos by category"
    >
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={active === category}
          onClick={() => onSelect(category)}
          className={cn(
            'min-h-[36px] rounded-full border border-[#dce1ec] px-3.5 py-1.5 text-xs font-semibold leading-tight transition-[translate,box-shadow,background-color,color] duration-200 hover:-translate-y-0.5 md:px-[18px] md:text-sm',
            active === category
              ? 'border-brand-blue bg-brand-blue text-white shadow-[0_4px_10px_rgba(40,60,130,0.25)]'
              : 'bg-white text-[#596478] hover:border-brand-blue/40 hover:text-brand-blue',
          )}
        >
          {labels[category] ?? category}
        </button>
      ))}
    </div>
  );
}