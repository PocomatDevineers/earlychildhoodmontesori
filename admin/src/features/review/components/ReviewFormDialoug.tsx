import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Star } from "lucide-react";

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
  CreateTestimonialPayload,
  Testimonial,
  TestimonialRelationship,
} from "@/types/testimonial";
import { TESTIMONIAL_RELATIONSHIPS } from "@/types/testimonial";
import { useCreateTestimonial, useUpdateTestimonial } from "../hook/useReview";
import { FormField } from "@/components/forms/Formfield";


type FormState = {
  parentName: string;
  relationship: TestimonialRelationship;
  testimonial: string;
  rating: number;
  consentToPublish: boolean;
};

const EMPTY: FormState = {
  parentName: "",
  relationship: "Father",
  testimonial: "",
  rating: 5,
  consentToPublish: true,
};

const MAX_TESTIMONIAL = 1500;

export function ReviewFormDialog({
  open,
  onClose,
  testimonial,
}: {
  open: boolean;
  onClose: () => void;
  testimonial?: Testimonial | null;
}) {
  const isEdit = !!testimonial;
  const createOne = useCreateTestimonial();
  const updateOne = useUpdateTestimonial();
  const isSubmitting = createOne.isPending || updateOne.isPending;

  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (testimonial) {
      setForm({
        parentName: testimonial.parentName,
        relationship: testimonial.relationship,
        testimonial: testimonial.testimonial,
        rating: testimonial.rating,
        consentToPublish: testimonial.consentToPublish,
      });
    } else {
      setForm(EMPTY);
    }
  }, [open, testimonial]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError("");
  }

  function validate(): string | null {
    if (form.parentName.trim().length < 2)
      return "Parent name must be at least 2 characters.";
    if (form.parentName.trim().length > 100)
      return "Parent name cannot exceed 100 characters.";
    if (form.testimonial.trim().length < 10)
      return "Testimonial must be at least 10 characters.";
    if (form.testimonial.trim().length > MAX_TESTIMONIAL)
      return `Testimonial cannot exceed ${MAX_TESTIMONIAL} characters.`;
    if (!Number.isInteger(form.rating) || form.rating < 1 || form.rating > 5)
      return "Rating must be a whole number between 1 and 5.";
    return null;
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const local = validate();
    if (local) {
      setError(local);
      return;
    }

    const payload: CreateTestimonialPayload = {
      parentName: form.parentName.trim(),
      relationship: form.relationship,
      testimonial: form.testimonial.trim(),
      rating: form.rating,
      consentToPublish: form.consentToPublish,
    };

    if (isEdit && testimonial) {
      updateOne.mutate(
        { id: testimonial._id, payload },
        { onSuccess: () => onClose() },
      );
    } else {
      createOne.mutate(payload, { onSuccess: () => onClose() });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o && !isSubmitting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit review" : "Add review"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the testimonial details. Status is managed from the card."
              : "Manually add a parent testimonial. It will start as pending."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <FormField label="Parent name" htmlFor="rv-name" required>
            <Input
              id="rv-name"
              autoFocus
              value={form.parentName}
              onChange={(e) => set("parentName", e.target.value)}
              placeholder="e.g. Sunita Gurung"
              maxLength={100}
              required
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Relationship" htmlFor="rv-rel" required>
              <Choice
                id="rv-rel"
                value={form.relationship}
                options={[...TESTIMONIAL_RELATIONSHIPS]}
                onChange={(v) =>
                  set("relationship", v as TestimonialRelationship)
                }
                label="Relationship"
              />
            </FormField>

            <FormField label="Rating" required>
              <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Rating"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={form.rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onClick={() => set("rating", n)}
                    className="rounded p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      size={22}
                      className={
                        n <= form.rating
                          ? "text-amber-500"
                          : "text-muted-foreground/40"
                      }
                      fill={n <= form.rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm tabular-nums text-muted-foreground">
                  {form.rating}/5
                </span>
              </div>
            </FormField>
          </div>

          <FormField label="Testimonial" htmlFor="rv-body" required>
            <Textarea
              id="rv-body"
              value={form.testimonial}
              onChange={(e) => set("testimonial", e.target.value)}
              placeholder="Write the testimonial…"
              rows={6}
              maxLength={MAX_TESTIMONIAL}
              required
            />
            <p className="text-right text-xs text-muted-foreground">
              {form.testimonial.length}/{MAX_TESTIMONIAL}
            </p>
          </FormField>

          <label className="flex items-start gap-3 rounded-md border border-input p-3">
            <input
              type="checkbox"
              className="mt-0.5 size-4"
              checked={form.consentToPublish}
              onChange={(e) => set("consentToPublish", e.target.checked)}
            />
            <span className="text-sm">
              Parent has consented to publish this testimonial publicly.
            </span>
          </label>

          {error && (
            <p className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />}
              {isEdit ? "Save changes" : "Create review"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}