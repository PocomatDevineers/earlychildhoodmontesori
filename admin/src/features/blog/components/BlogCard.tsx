import { useState } from "react";
import { Calendar, Eye, Pencil, Trash2, User, X } from "lucide-react";

import { StatusBadge } from "@/components/Common/StatusBadge";
import { formatDate } from "@/lib/utils/format";
import type { Blog } from "@/types/blog";
import { useDeleteBlog, useUpdateBlog } from "../hook/useBlog";

export function BlogCard({
  blog,
  onView,
  onEdit,
}: {
  blog: Blog;
  onView: () => void;
  onEdit: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const removeOne = useDeleteBlog();
  const updateOne = useUpdateBlog();
  const isBusy = removeOne.isPending || updateOne.isPending;

  const toggleStatus = () => {
    const next = blog.status === "published" ? "draft" : "published";
    updateOne.mutate({ id: blog._id, payload: { status: next } });
  };

  const handleDelete = () =>
    removeOne.mutate(blog._id, {
      onSettled: () => setConfirmDelete(false),
    });

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <button
        type="button"
        onClick={onView}
        className="block aspect-[16/9] w-full overflow-hidden bg-muted"
        aria-label={`View ${blog.title}`}
      >
        <img
          src={blog.blogImage}
          alt={blog.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </button>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 text-base font-semibold">{blog.title}</h2>
          <StatusBadge status={blog.status} />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <User size={12} /> {blog.author}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={12} /> {formatDate(blog.postDate)}
          </span>
        </div>

        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {blog.shortIntroduction}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={onView}
            disabled={isBusy}
            className="btn btn--ghost"
          >
            <Eye size={14} /> Read
          </button>

          <button
            type="button"
            onClick={toggleStatus}
            disabled={isBusy}
            className="btn btn--ghost text-xs"
          >
            {blog.status === "published" ? "Unpublish" : "Publish"}
          </button>

          <button
            type="button"
            onClick={onEdit}
            disabled={isBusy}
            className="btn btn--ghost"
            aria-label="Edit"
          >
            <Pencil size={14} />
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={isBusy}
              className="btn btn--danger ml-auto"
              aria-label="Delete"
            >
              <Trash2 size={14} />
            </button>
          ) : (
            <div className="ml-auto inline-flex items-center gap-1 text-xs">
              <span>Delete?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isBusy}
                className="btn btn--danger"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isBusy}
                className="btn btn--ghost"
                aria-label="Cancel delete"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}