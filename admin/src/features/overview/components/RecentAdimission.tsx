// src/features/overview/components/RecentAdmissions.tsx
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/Common/Skeleton";
import { StatusBadge } from "@/components/Common/StatusBadge";
import { formatDate, getInitials } from "@/lib/utils/format";
import { useRecentAdmissions } from "../hook/useRecentAdimission";



export function RecentAdmissions({ limit = 5 }: { limit?: number }) {
  const { data: admissions = [], isLoading, isError, error } =
    useRecentAdmissions(limit);

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h2 className="text-base font-semibold">Recent Admissions</h2>
          <p className="text-sm text-muted-foreground">Latest applications</p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/admin/admissions">
            View all <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="p-6 text-center text-sm text-destructive">
          {error?.message ?? "Failed to load admissions"}
        </p>
      ) : admissions.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">
          No applications yet
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {admissions.map((a) => (
            <li key={a._id}>
              <Link
                to="/admin/admissions"
                className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/50"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {getInitials(a.childInfo.fullName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {a.childInfo.fullName}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {a.childInfo.applyingForProgram} · {a.guardianInfo.fullName}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={a.status} />
                  <span className="hidden text-sm text-muted-foreground sm:block">
                    {formatDate(a.submittedAt)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}