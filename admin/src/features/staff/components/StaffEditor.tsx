import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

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
  ROLE_LABELS,
  STAFF_ROLES,
  STAFF_STATUSES,
  roleRequiresPassword,
  type StaffRole,
  type StaffStatus,
  type StaffUser,
} from "@/types/staff";
import { ImagePicker } from "@/components/forms/ImagePicker";
import { FormField } from "@/components/forms/Formfield";

export type StaffEditorValues = {
  fullName: string;
  email: string;
  password: string;
  role: StaffRole;
  about: string;
  status: StaffStatus;
  image: File | null;
};

export function StaffEditor({
  record,
  submitting,
  onClose,
  onSave,
}: {
  record?: StaffUser | null;
  submitting?: boolean;
  onClose: () => void;
  onSave: (values: StaffEditorValues) => void;
}) {
  const isEdit = !!record;

  const [fullName, setFullName] = useState(record?.fullName ?? "");
  const [email, setEmail] = useState(record?.email ?? "");
  const [role, setRole] = useState<StaffRole>(record?.role ?? STAFF_ROLES[0]);
  const [about, setAbout] = useState(record?.about ?? "");
  const [status, setStatus] = useState<StaffStatus>(record?.status ?? "Active");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");

  const needsPassword = useMemo(() => roleRequiresPassword(role), [role]);

  useEffect(() => {
    if (!needsPassword) setPassword("");
  }, [needsPassword]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!isEdit && !image) {
      setError("Please choose a profile photo.");
      return;
    }
    if (needsPassword) {
      const required = !isEdit;
      if (required && password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password && password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }

    onSave({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password: needsPassword ? password : "",
      role,
      about: about.trim(),
      status,
      image,
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="editor-dialog staff-editor-dialog max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit team member" : "Add team member"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this person's details and access."
              : "Create a new staff account and assign a role."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="editor-form space-y-5">
          <ImagePicker
            value={image}
            onChange={setImage}
            existingUrl={record?.image}
            shape="circle"
            label="Profile photo"
            hint="JPG, PNG, WEBP · max 5 MB"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="staff-name" required>
              <Input
                id="staff-name"
                autoFocus
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError("");
                }}
                required
                minLength={2}
                maxLength={160}
                placeholder="Jane Doe"
              />
            </FormField>

            <FormField label="Email" htmlFor="staff-email" required>
              <Input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
                maxLength={200}
                placeholder="jane@school.com"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Role" htmlFor="staff-role" required>
              <Choice
                id="staff-role"
                value={role}
                options={[...STAFF_ROLES]}
                labels={ROLE_LABELS}
                onChange={(v) => {
                  setRole(v as StaffRole);
                  setError("");
                }}
                label="Role"
              />
            </FormField>

            <FormField label="Status" htmlFor="staff-status">
              <Choice
                id="staff-status"
                value={status}
                options={[...STAFF_STATUSES]}
                onChange={(v) => setStatus(v as StaffStatus)}
                label="Status"
              />
            </FormField>
          </div>

          {needsPassword && !isEdit &&(
            <FormField
              label={`Password${!isEdit ? " *" : ""}`}
              htmlFor="staff-password"
              hint={isEdit ? "Leave blank to keep current password" : undefined}
            >
              <div className="relative">
                <Input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  required={!isEdit}
                  minLength={8}
                  maxLength={200}
                  autoComplete="new-password"
                  placeholder={isEdit ? "••••••••" : "At least 8 characters"}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-2 grid place-items-center px-2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>
          )}

          <FormField label="About" htmlFor="staff-about">
            <Textarea
              id="staff-about"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              maxLength={5000}
              rows={4}
              placeholder="Short bio, responsibilities, qualifications…"
            />
          </FormField>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="primary-button" disabled={submitting}>
              {submitting
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Add team member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}