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


import {
  PHOTO_CATEGORIES,
  type CreatePhotoPayload,
  type Photo,
  type PhotoCategory,
  type PhotoStatus,
  type UpdatePhotoPayload,
} from "@/types/photo";
import {
  useCreatePhoto,
  useReplacePhotoImage,
  useUpdatePhoto,
} from "../hook/useGallery";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { FormField } from "@/components/forms/Formfield";

const STATUSES: PhotoStatus[] = ["draft", "published"];
const MAX_DESC = 500;

type FormState = {
  title: string;
  category: PhotoCategory;
  imageDescription: string;
  status: PhotoStatus;
};

const EMPTY: FormState = {
  title: "",
  category: "classroom",
  imageDescription: "",
  status: "draft",
};

export function PhotoFormDialog({
  open,
  onClose,
  photo,
}: {
  open: boolean;
  onClose: () => void;
  photo?: Photo | null;
}) {
  const isEdit = !!photo;

  const createOne = useCreatePhoto();
  const updateOne = useUpdatePhoto();
  const replaceImage = useReplacePhotoImage();
  const isSubmitting =
    createOne.isPending || updateOne.isPending || replaceImage.isPending;

  const [form, setForm] = useState<FormState>(EMPTY);
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setImage(null);
    if (photo) {
      setForm({
        title: photo.title,
        category: photo.category,
        imageDescription: photo.imageDescription,
        status: photo.status,
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, photo]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError("");
  }

  function validate(): string | null {
    if (form.title.trim().length < 2)
      return "Title must be at least 2 characters.";
    if (form.title.trim().length > 150)
      return "Title cannot exceed 150 characters.";
    if (form.imageDescription.trim().length < 5)
      return "Description must be at least 5 characters.";
    if (form.imageDescription.trim().length > MAX_DESC)
      return `Description cannot exceed ${MAX_DESC} characters.`;
    if (!isEdit && !image) return "Please choose a photo.";
    return null;
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const local = validate();
    if (local) {
      setError(local);
      return;
    }

    if (!isEdit) {
      const payload: CreatePhotoPayload = {
        title: form.title.trim(),
        category: form.category,
        imageDescription: form.imageDescription.trim(),
        status: form.status,
        image: image!,
      };
      createOne.mutate(payload, { onSuccess: () => onClose() });
      return;
    }

    const payload: UpdatePhotoPayload = {
      title: form.title.trim(),
      category: form.category,
      imageDescription: form.imageDescription.trim(),
      status: form.status,
    };

    updateOne.mutate(
      { id: photo!._id, payload },
      {
        onSuccess: () => {
          if (image) {
            replaceImage.mutate(
              { id: photo!._id, payload: { image } },
              { onSettled: () => onClose() },
            );
          } else {
            onClose();
          }
        },
      },
    );
  }

  return (
  <Dialog
    open={open}
    onOpenChange={(o) => {
      if (!o && !isSubmitting) onClose();
    }}
  >
    <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col overflow-hidden p-0">
      {/* Header */}
      <DialogHeader className="px-6 pt-6 pb-2 shrink-0">
        <DialogTitle>{isEdit ? "Edit photo" : "Add photo"}</DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Update the photo details, or replace the image."
            : "Upload a new photo and fill in its details."}
        </DialogDescription>
      </DialogHeader>

      {/* Scrollable Form Body */}
      <form
        onSubmit={submit}
        className="flex flex-col min-h-0 flex-1 overflow-hidden"
      >
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4">
          <ImagePicker
            value={image}
            onChange={setImage}
            existingUrl={photo?.image}
            shape="rounded"
            label={isEdit ? "Replace image (optional)" : "Photo"}
            hint="JPG, PNG · max 5 MB"
          />

          <FormField label="Title" htmlFor="ph-title" required>
            <Input
              id="ph-title"
              autoFocus
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Morning Circle Time"
              maxLength={150}
              required
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Category" htmlFor="ph-cat" required>
              <Choice
                id="ph-cat"
                value={form.category}
                options={[...PHOTO_CATEGORIES]}
                onChange={(v) => set("category", v as PhotoCategory)}
                label="Category"
              />
            </FormField>

            <FormField label="Status" htmlFor="ph-status">
              <Choice
                id="ph-status"
                value={form.status}
                options={STATUSES}
                onChange={(v) => set("status", v as PhotoStatus)}
                label="Status"
              />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="ph-desc" required>
            <Textarea
              id="ph-desc"
              value={form.imageDescription}
              onChange={(e) => set("imageDescription", e.target.value)}
              placeholder="Describe what's happening in this photo…"
              rows={4}
              maxLength={MAX_DESC}
              required
            />

            <p className="text-right text-xs text-muted-foreground">
              {form.imageDescription.length}/{MAX_DESC}
            </p>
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
        <DialogFooter className="px-6 py-4 border-t shrink-0 bg-background">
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
              <Loader2 size={16} className="animate-spin" />
            )}
            {isEdit ? "Save changes" : "Upload photo"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
);
}