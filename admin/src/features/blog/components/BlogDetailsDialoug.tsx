import { Calendar, Pencil, User, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/Common/StatusBadge";
import { formatDate } from "@/lib/utils/format";
import type { Blog } from "@/types/blog";
import { useBlogById } from "../hook/useBlog";

export function BlogDetailsDialog({
  blogId,
  onClose,
  onEdit,
}: {
  blogId: string | null;
  onClose: () => void;
  onEdit: (blog: Blog) => void;
}) {
  const open = !!blogId;
  const { data: blog, isLoading, isError, error } = useBlogById(
    blogId ?? undefined,
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="pr-8">{blog?.title ?? "Blog"}</DialogTitle>
          <DialogDescription>
            {blog ? "Blog post details" : "Loading…"}
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="space-y-3 py-4">
            <div className="h-40 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        )}

        {isError && (
          <p className="text-sm text-destructive">
            {error?.message ?? "Failed to load blog"}
          </p>
        )}

        {blog && (
          <div className="space-y-4">
            {blog.blogImage && (
              <img
                src={blog.blogImage}
                alt={blog.title}
                className="max-h-72 w-full rounded-lg object-cover"
              />
            )}

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <User size={14} /> {blog.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} /> {formatDate(blog.postDate)}
              </span>
              <StatusBadge status={blog.status} />
            </div>

            <p className="text-sm italic text-muted-foreground">
              {blog.shortIntroduction}
            </p>

            <div className="whitespace-pre-line text-sm leading-relaxed text-foreground">
              {blog.article}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span>Updated {formatDate(blog.updatedAt)}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEdit(blog)}
              >
                <Pencil size={14} /> Edit
              </Button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent"
        >
          <X size={16} />
        </button>
      </DialogContent>
    </Dialog>
  );
}