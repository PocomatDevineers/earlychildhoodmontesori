import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";


import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";

import type { Program, ProgramStatus } from "@/types/program";
import { useListPrograms } from "../hook/useProgram";
import { useDebounce } from "@/hook/useDebounced";
import { ProgramCard } from "../components/ProgramCard";
import { ProgramFormDialog } from "../components/ProgramFormDialog";


type StatusFilter = "All" | ProgramStatus;

export default function ProgramsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);
  const debounced = useDebounce(search, 300);
  const qc = useQueryClient();

  const params = useMemo(
    () => ({
      search: debounced || undefined,
      status,
      page,
      limit: PAGINATION.defaultLimit,
    }),
    [debounced, status, page],
  );

  const { data, isLoading, isFetching, isError, error } =
    useListPrograms(params);

  const programs = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = debounced !== "" || status !== "All";

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.programs.root });
    toast.success("Refreshed");
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (p: Program) => {
    setEditing(p);
    setFormOpen(true);
  };

  return (
    <div className="reviews-page space-y-5">
      <FeatureToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by name or description…"
        searchAriaLabel="Search programs"
        filters={[
          {
            id: "programs-status-filter",
            value: status,
            options: ["All", "published", "draft"],
            onChange: (v) => {
              setStatus(v as StatusFilter);
              setPage(1);
            },
            ariaLabel: "Filter by status",
          },
        ]}
        onRefresh={refresh}
        isRefreshing={isFetching && !isLoading}
        onAdd={openCreate}
        addLabel="Add program"
      />

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <div className="reviews-error" role="alert">
          <p>{error?.message ?? "Failed to load programs."}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : programs.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching programs" : "No programs yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "Create the first program to get started."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add program"}
          onAction={hasFilters ? clearFilters : openCreate}
        />
      ) : (
        <>
          <div
            className="reviews-grid transition-opacity"
            style={{ opacity: isFetching ? 0.6 : 1 }}
          >
            {programs.map((p) => (
              <ProgramCard
                key={p._id}
                program={p}
                onEdit={() => openEdit(p)}
              />
            ))}
          </div>

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={isFetching}
              windowSize={PAGINATION.windowSize}
            />
          )}
        </>
      )}

      <ProgramFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        program={editing}
      />
    </div>
  );
}