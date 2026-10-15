import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "./SearchInput";
import { Choice } from "./Choice";

interface FilterConfig {
  id: string;
  value: string;
  options: readonly string[];
  labels?: Record<string, string>;
  onChange: (v: string) => void;
  ariaLabel: string;
}

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filters?: FilterConfig[];
  onRefresh: () => void;
  isRefreshing: boolean;
  onAdd: () => void;
  addLabel: string;
}

export function FeatureToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel,
  filters = [],
  onRefresh,
  isRefreshing,
  onAdd,
  addLabel,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        ariaLabel={searchAriaLabel}
      />

      {filters.map((f) => (
        <div key={f.id} className="min-w-[9rem]">
          <Choice
            id={f.id}
            value={f.value}
            options={f.options}
            labels={f.labels}
            onChange={f.onChange}
            label={f.ariaLabel}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        aria-label="Refresh"
        className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-background transition-colors hover:bg-accent disabled:opacity-50"
      >
        <RefreshCw size={18} className={isRefreshing ? "animate-spin" : ""} />
      </button>

      <Button type="button" className="primary-button" onClick={onAdd}>
        <Plus size={18} />
        {addLabel}
      </Button>
    </div>
  );
}