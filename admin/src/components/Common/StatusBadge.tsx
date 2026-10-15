import { cn } from "@/lib/utils/cn";

const STYLES: Record<string, string> = {
  // Admissions
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Reviewed: "bg-blue-100 text-blue-800 border-blue-200",
  Accepted: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Rejected: "bg-rose-100 text-rose-800 border-rose-200",
  Waitlisted: "bg-violet-100 text-violet-800 border-violet-200",
  // Generic
  published: "bg-emerald-100 text-emerald-800 border-emerald-200",
  draft: "bg-slate-100 text-slate-800 border-slate-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  Active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Inactive: "bg-slate-100 text-slate-800 border-slate-200",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style =
    STYLES[status] ?? "bg-slate-100 text-slate-800 border-slate-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        style,
        className,
      )}
    >
      {status}
    </span>
  );
}