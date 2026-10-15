import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";


import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";

import type { Blog, BlogStatus } from "@/types/blog";
import { useListBlogs } from "../hook/useBlog";
import { useDebounce } from "@/hook/useDebounced";
import { BlogCard } from "../components/BlogCard";
import { BlogDetailsDialog } from "../components/BlogDetailsDialoug";
import { BlogFormDialog } from "../components/BlogFormDialoug";


type StatusFilter = "All" | BlogStatus;

export default function BlogPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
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
    useListBlogs(params);

  const blogs = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = debounced !== "" || status !== "All";

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (blog: Blog) => {
    setEditing(blog);
    setFormOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.blogs.root });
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
        searchPlaceholder="Search by title, author, or content…"
        searchAriaLabel="Search blog posts"
        filters={[
          {
            id: "blog-status-filter",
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
        addLabel="Add post"
      />

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <div className="reviews-error" role="alert">
          <p>{error?.message ?? "Failed to load posts."}</p>
          <button type="button" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : blogs.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching posts" : "No blog posts yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "Create the first blog post to get started."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add post"}
          onAction={hasFilters ? clearFilters : openCreate}
        />
      ) : (
        <>
          <div
            className="grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3"
            style={{ opacity: isFetching ? 0.6 : 1 }}
          >
            {blogs.map((b) => (
              <BlogCard
                key={b._id}
                blog={b}
                onView={() => setDetailsId(b._id)}
                onEdit={() => openEdit(b)}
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

      <BlogDetailsDialog
        blogId={detailsId}
        onClose={() => setDetailsId(null)}
        onEdit={(blog) => {
          setDetailsId(null);
          openEdit(blog);
        }}
      />

      <BlogFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        blog={editing}
      />
    </div>
  );
}