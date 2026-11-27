
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Choice } from "@/components/Common/Choice";

import type {
  Blog,
  BlogStatus,
  CreateBlogPayload,
  UpdateBlogPayload,
} from "@/types/blog";

import {
  useCreateBlog,
  useReplaceBlogImage,
  useUpdateBlog,
} from "../hook/useBlog";

import { ImagePicker } from "@/components/forms/ImagePicker";
import { FormField } from "@/components/forms/Formfield";

const STATUSES: BlogStatus[] = ["draft", "published"];
const MAX_INTRO = 500;
const MAX_ARTICLE = 12_000;

type FormState = {
  title: string;
  postDate: string;
  author: string;
  shortIntroduction: string;
  article: string;
  status: BlogStatus;
};

const EMPTY: FormState = {
  title: "",
  postDate: new Date().toISOString().slice(0, 10),
  author: "",
  shortIntroduction: "",
  article: "",
  status: "draft",
};

function toDateInput(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

export function BlogFormDialog({
  open,
  onClose,
  blog,
}: {
  open: boolean;
  onClose: () => void;
  blog?: Blog | null;
}) {
  const isEdit = !!blog;

  const createOne = useCreateBlog();
  const updateOne = useUpdateBlog();
  const replaceImage = useReplaceBlogImage();

  const isSubmitting =
    createOne.isPending ||
    updateOne.isPending ||
    replaceImage.isPending;

  const [form, setForm] = useState<FormState>(EMPTY);
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");
    setImage(null);

    if (blog) {
      setForm({
        title: blog.title,
        postDate: toDateInput(blog.postDate),
        author: blog.author,
        shortIntroduction: blog.shortIntroduction,
        article: blog.article,
        status: blog.status,
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, blog]);

  function set<K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) {
    setForm((f) => ({ ...f, [key]: value }));

    if (error) setError("");
  }

  function validate(): string | null {
    if (form.title.trim().length < 2)
      return "Title must be at least 2 characters.";

    if (form.title.trim().length > 200)
      return "Title cannot exceed 200 characters.";

    if (!form.postDate)
      return "Post date is required.";

    if (form.author.trim().length < 2)
      return "Author must be at least 2 characters.";

    if (form.shortIntroduction.trim().length < 10)
      return "Introduction must be at least 10 characters.";

    if (form.shortIntroduction.trim().length > MAX_INTRO)
      return `Introduction cannot exceed ${MAX_INTRO} characters.`;

    if (form.article.trim().length < 20)
      return "Article must be at least 20 characters.";

    if (form.article.trim().length > MAX_ARTICLE)
      return `Article cannot exceed ${MAX_ARTICLE} characters.`;

    if (!isEdit && !image)
      return "Please choose a cover image.";

    return null;
  }

  function submit(e: FormEvent) {
    e.preventDefault();

    const local = validate();

    if (local) {
      setError(local);
      return;
    }

    const postDateISO = new Date(
      `${form.postDate}T00:00:00.000Z`
    ).toISOString();

    if (!isEdit) {
      const payload: CreateBlogPayload = {
        title: form.title.trim(),
        postDate: postDateISO,
        author: form.author.trim(),
        shortIntroduction: form.shortIntroduction.trim(),
        article: form.article.trim(),
        status: form.status,
        image: image!,
      };

      createOne.mutate(payload, {
        onSuccess: () => onClose(),
      });

      return;
    }

    const payload: UpdateBlogPayload = {
      title: form.title.trim(),
      postDate: postDateISO,
      author: form.author.trim(),
      shortIntroduction: form.shortIntroduction.trim(),
      article: form.article.trim(),
      status: form.status,
    };

    updateOne.mutate(
      { id: blog!._id, payload },
      {
        onSuccess: () => {
          if (image) {
            replaceImage.mutate(
              { id: blog!._id, payload: { image } },
              { onSettled: () => onClose() }
            );
          } else {
            onClose();
          }
        },
      }
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o && !isSubmitting) onClose();
      }}
    >
      <DialogContent
        className="
          flex flex-col
          w-[calc(100%-1rem)]
          sm:max-w-2xl
          max-h-[90dvh]
          overflow-hidden
          gap-0
        "
      >
        {/* Fixed Header */}
        <DialogHeader className="shrink-0 pb-4">
          <DialogTitle>
            {isEdit ? "Edit blog post" : "New blog post"}
          </DialogTitle>

          <DialogDescription>
            {isEdit
              ? "Update this post's details, or replace the cover image."
              : "Write a new article and choose a cover image."}
          </DialogDescription>
        </DialogHeader>

        {/* Form Container */}
        <form
          onSubmit={submit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Scrollable Form Body */}
          <div className="min-h-0 flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
            <ImagePicker
              value={image}
              onChange={setImage}
              existingUrl={blog?.blogImage}
              shape="rounded"
              label={isEdit ? "Replace cover (optional)" : "Cover image"}
              hint="JPG, PNG · max 5 MB"
            />

            <FormField label="Title" htmlFor="bl-title" required>
              <Input
                id="bl-title"
                autoFocus
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Welcome to our new campus"
                maxLength={200}
                required
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Post date" htmlFor="bl-date" required>
                <Input
                  id="bl-date"
                  type="date"
                  value={form.postDate}
                  onChange={(e) => set("postDate", e.target.value)}
                  required
                />
              </FormField>

              <FormField label="Author" htmlFor="bl-author" required>
                <Input
                  id="bl-author"
                  value={form.author}
                  onChange={(e) => set("author", e.target.value)}
                  maxLength={120}
                  required
                />
              </FormField>
            </div>

            <FormField
              label="Short introduction"
              htmlFor="bl-intro"
              required
            >
              <Textarea
                id="bl-intro"
                value={form.shortIntroduction}
                onChange={(e) =>
                  set("shortIntroduction", e.target.value)
                }
                rows={3}
                maxLength={MAX_INTRO}
                required
              />

              <p className="text-right text-xs text-muted-foreground">
                {form.shortIntroduction.length}/{MAX_INTRO}
              </p>
            </FormField>

            <FormField label="Article" htmlFor="bl-article" required>
              <Textarea
                id="bl-article"
                value={form.article}
                onChange={(e) => set("article", e.target.value)}
                rows={10}
                maxLength={MAX_ARTICLE}
                required
              />

              <p className="text-right text-xs text-muted-foreground">
                {form.article.length}/{MAX_ARTICLE}
              </p>
            </FormField>

            <FormField label="Status" htmlFor="bl-status">
              <Choice
                id="bl-status"
                value={form.status}
                options={STATUSES}
                onChange={(v) => set("status", v as BlogStatus)}
                label="Status"
              />
            </FormField>

            {error && (
              <p
                className="text-sm font-medium text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          {/* Fixed Footer */}
          <DialogFooter
            className="
              shrink-0
              border-t
              pt-4
              mt-2
              bg-background
            "
          >
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              )}

              {isEdit ? "Save changes" : "Publish post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
