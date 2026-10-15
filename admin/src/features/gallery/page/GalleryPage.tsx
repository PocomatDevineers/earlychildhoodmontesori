import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";


import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";

import type { Photo, PhotoCategory, PhotoStatus } from "@/types/photo";
import { PHOTO_CATEGORIES } from "@/types/photo";
import { useDebounce } from "@/hook/useDebounced";

import { GalleryGrid } from "../components/GalleryGrid";
import { GalleryLightbox } from "../components/GalleryLightBox";
import { PhotoFormDialog } from "../components/PhotoFormDialoug";
import { useListPhotos } from "../hook/useGallery";



type CategoryFilter = "All" | PhotoCategory;
type StatusFilter = "All" | PhotoStatus;

export default function GalleryPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Photo | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const debounced = useDebounce(search, 300);
  const qc = useQueryClient();

  const params = useMemo(
    () => ({
      search: debounced || undefined,
      category,
      status,
      page,
      limit: PAGINATION.galleryLimit,
    }),
    [debounced, category, status, page],
  );

  const { data, isLoading, isFetching, isError, error } =
    useListPhotos(params);

  const photos = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters =
    debounced !== "" || category !== "All" || status !== "All";

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (photo: Photo) => {
    setEditing(photo);
    setFormOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setStatus("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.photos.root });
    toast.success("Refreshed");
  };

  const nextPhoto = () =>
    setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));

  const prevPhoto = () =>
    setLightboxIndex((i) =>
      i === null ? null : (i - 1 + photos.length) % photos.length,
    );

  return (
    <div className="reviews-page space-y-5">
      <FeatureToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by title or description…"
        searchAriaLabel="Search photos"
        filters={[
          {
            id: "gallery-category-filter",
            value: category,
            options: ["All", ...PHOTO_CATEGORIES],
            onChange: (v) => {
              setCategory(v as CategoryFilter);
              setPage(1);
            },
            ariaLabel: "Filter by category",
          },
          {
            id: "gallery-status-filter",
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
        addLabel="Add photo"
      />

      {isLoading ? (
        <CardGridSkeleton
          count={8}
          cols="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        />
      ) : isError ? (
        <div className="reviews-error" role="alert">
          <p>{error?.message ?? "Failed to load photos."}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : photos.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching photos" : "No photos yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "Upload the first photo to get started."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add photo"}
          onAction={hasFilters ? clearFilters : openCreate}
        />
      ) : (
        <>
          <GalleryGrid
            photos={photos}
            onOpen={(i) => setLightboxIndex(i)}
            onEdit={openEdit}
            dimmed={isFetching}
          />

          {pagination && (
            <Pagination
              pagination={pagination}
              onPageChange={(p) => {
                setPage(p);
                setLightboxIndex(null);
              }}
              disabled={isFetching}
              windowSize={PAGINATION.windowSize}
            />
          )}
        </>
      )}

      {lightboxIndex !== null && photos[lightboxIndex] && (
        <GalleryLightbox
          photos={photos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNext={nextPhoto}
          onPrev={prevPhoto}
          onEdit={(photo) => {
            setLightboxIndex(null);
            openEdit(photo);
          }}
        />
      )}

      <PhotoFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        photo={editing}
      />
    </div>
  );
}