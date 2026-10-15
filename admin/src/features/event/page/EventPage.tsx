import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";


import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";

import type {
  EventRecord,
  EventStatus,
  EventWhenFilter,
} from "@/types/event";
import { useDebounce } from "@/hook/useDebounced";

import { EventCard } from "../components/EventCard";
import { EventDetailsDialog } from "../components/EventDetails";
import { EventFormDialog } from "../components/EventFormDialoug";
import { useListEvents } from "../hook/useEvent";


type StatusFilter = "All" | EventStatus;

export default function EventsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [when, setWhen] = useState<EventWhenFilter>("All");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const qc = useQueryClient();

  const params = useMemo(
    () => ({
      search: debounced || undefined,
      status,
      when,
      page,
      limit: PAGINATION.defaultLimit,
    }),
    [debounced, status, when, page],
  );

  const { data, isLoading, isFetching, isError, error } =
    useListEvents(params);

  const events = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = debounced !== "" || status !== "All" || when !== "All";

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (event: EventRecord) => {
    setEditing(event);
    setFormOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setWhen("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.events.root });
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
        searchPlaceholder="Search by title, location, or details…"
        searchAriaLabel="Search events"
        filters={[
          {
            id: "events-status-filter",
            value: status,
            options: ["All", "published", "draft"],
            onChange: (v) => {
              setStatus(v as StatusFilter);
              setPage(1);
            },
            ariaLabel: "Filter by status",
          },
          {
            id: "events-when-filter",
            value: when,
            options: ["All", "upcoming", "past"],
            onChange: (v) => {
              setWhen(v as EventWhenFilter);
              setPage(1);
            },
            ariaLabel: "Filter by date",
          },
        ]}
        onRefresh={refresh}
        isRefreshing={isFetching && !isLoading}
        onAdd={openCreate}
        addLabel="Add event"
      />

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <div className="reviews-error" role="alert">
          <p>{error?.message ?? "Failed to load events."}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching events" : "No events yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "Create the first event to get started."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add event"}
          onAction={hasFilters ? clearFilters : openCreate}
        />
      ) : (
        <>
          <div
            className="grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3"
            style={{ opacity: isFetching ? 0.6 : 1 }}
          >
            {events.map((e) => (
              <EventCard
                key={e._id}
                event={e}
                onView={() => setDetailsId(e._id)}
                onEdit={() => openEdit(e)}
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

      <EventDetailsDialog
        eventId={detailsId}
        onClose={() => setDetailsId(null)}
        onEdit={(event) => {
          setDetailsId(null);
          openEdit(event);
        }}
      />

      <EventFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        event={editing}
      />
    </div>
  );
}