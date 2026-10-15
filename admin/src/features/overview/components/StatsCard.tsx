import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils/cn";

const TONES = {
  blue: "text-blue-600 bg-blue-50",
  green: "text-emerald-600 bg-emerald-50",
  coral: "text-rose-600 bg-rose-50",
  violet: "text-violet-600 bg-violet-50",
} as const;

export function StatCard({
  label,
  value,
  caption,
  icon,
  tone = "blue",
  to,
  isLoading,
}: {
  label: string;
  value: number | string;
  caption?: string;
  icon?: ReactNode;
  tone?: keyof typeof TONES;
  to?: string;
  isLoading?: boolean;
}) {
  const content = (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        {icon && (
          <span className={cn("grid size-8 place-items-center rounded-lg", TONES[tone])}>
            {icon}
          </span>
        )}
      </div>
      {isLoading ? (
        <div className="h-8 w-16 animate-pulse rounded bg-muted" />
      ) : (
        <span className="text-2xl font-bold tabular-nums">
          {typeof value === "number" ? value.toLocaleString() : value}
        </span>
      )}
      {caption && <span className="text-xs text-muted-foreground">{caption}</span>}
    </div>
  );

  return to ? (
    <Link
      to={to}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </Link>
  ) : (
    content
  );
}