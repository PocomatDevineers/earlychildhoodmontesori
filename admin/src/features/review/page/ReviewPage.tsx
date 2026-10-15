import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";


import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";

import type { Testimonial, TestimonialStatus } from "@/types/testimonial";
import { useDebounce } from "@/hook/useDebounced";

import { ReviewCard } from "../components/ReviewCard";
import { ReviewFormDialog } from "../components/ReviewFormDialoug";
import { useListTestimonials } from "../hook/useReview";


type StatusFilter = "All" | TestimonialStatus;

export default function ReviewsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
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
    useListTestimonials(params);

  const testimonials = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = debounced !== "" || status !== "All";

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setFormOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.testimonials.root });
    toast.success("Refreshed");
  };

  return (
    <div className="reviews-page space-y-5">
      <FeatureToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by parent name or review text…"
        searchAriaLabel="Search reviews"
        filters={[
          {
            id: "reviews-status-filter",
            value: status,
            options: ["All", "pending", "approved", "rejected"],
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
        addLabel="Add review"
      />

      {isLoading ? (
        <CardGridSkeleton count={6} cols="lg:grid-cols-2" />
      ) : isError ? (
        <div className="reviews-error" role="alert">
          <p>{error?.message ?? "Failed to load reviews."}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : testimonials.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching reviews" : "No reviews yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "Reviews submitted by parents will appear here."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add review"}
          onAction={hasFilters ? clearFilters : openCreate}
        />
      ) : (
        <>
          <div
            className="reviews-grid transition-opacity"
            style={{ opacity: isFetching ? 0.6 : 1 }}
          >
            {testimonials.map((t) => (
              <ReviewCard
                key={t._id}
                testimonial={t}
                onEdit={() => openEdit(t)}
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

      <ReviewFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        testimonial={editing}
      />
    </div>
  );
}