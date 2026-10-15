import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';

import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { Choice } from '@/components/Common/Choice';
import { ImagePicker } from '../records/ImagePicker';
import {
  ROLE_LABELS,
  STAFF_ROLES,
  STAFF_STATUSES,
  roleRequiresPassword,
  type StaffUser,
} from '@/types/staff';

export type StaffEditorValues = {
  fullName: string;
  email: string;
  password: string;
  role: string;
  about: string;
  status: string;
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

  const [fullName, setFullName] = useState(record?.fullName ?? '');
  const [email, setEmail] = useState(record?.email ?? '');
  const [role, setRole] = useState(record?.role ?? STAFF_ROLES[0]);
  const [about, setAbout] = useState(record?.about ?? '');
  const [status, setStatus] = useState(record?.status ?? 'Active');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState('');

  // Whether the selected role needs a password
  const needsPassword = useMemo(() => roleRequiresPassword(role), [role]);

  // Reset password if role switches away from ADMIN
  useEffect(() => {
    if (!needsPassword) setPassword('');
  }, [needsPassword]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!isEdit && !image) {
      setError('Please choose a profile photo.');
      return;
    }
    if (needsPassword) {
      const pwdRequired = !isEdit; // required on create for admin
      if (pwdRequired && password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password && password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
    }

    onSave({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password: needsPassword ? password : '',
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
          <DialogTitle className="flex items-center gap-2">
            {isEdit ? 'Edit team member' : 'Add team member'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update this person’s details and access.'
              : 'Create a new staff account and assign a role.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="editor-form space-y-5">
          {/* Photo */}
          <ImagePicker
            value={image}
            onChange={setImage}
            existingUrl={record?.image}
            shape="circle"
            label="Profile photo"
            hint="JPG, PNG, WEBP · max 5 MB"
          />

          {/* Name + Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-field">
              <label htmlFor="staff-name">Full name *</label>
              <Input
                id="staff-name"
                autoFocus
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setError('');
                }}
                required
                minLength={2}
                maxLength={160}
                placeholder="Jane Doe"
              />
            </div>

            <div className="form-field">
              <label htmlFor="staff-email">
                <Mail size={14} className="inline -mt-0.5 mr-1" />
                Email *
              </label>
              <Input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                required
                maxLength={200}
                placeholder="jane@school.com"
              />
            </div>
          </div>

          {/* Role + Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-field">
              <label htmlFor="staff-role">
                <ShieldCheck size={14} className="inline -mt-0.5 mr-1" />
                Role *
              </label>
              <Choice
                id="staff-role"
                value={role}
                options={[...STAFF_ROLES]}
                labels={ROLE_LABELS}
                onChange={(v) => {
                  setRole(v);
                  setError('');
                }}
                label="Role"
              />
            </div>

            <div className="form-field">
              <label htmlFor="staff-status">Status</label>
              <Choice
                id="staff-status"
                value={status}
                options={[...STAFF_STATUSES]}
                onChange={setStatus}
                label="Status"
              />
            </div>
          </div>

          {/* Password — ONLY when role is ADMIN */}
          {needsPassword && (
            <div className="form-field staff-password-field">
              <label htmlFor="staff-password">
                <Lock size={14} className="inline -mt-0.5 mr-1" />
                Password {!isEdit && '*'}
                {isEdit && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    Leave blank to keep current password
                  </span>
                )}
              </label>
              <div className="relative">
                <Input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  required={!isEdit}
                  minLength={8}
                  maxLength={200}
                  autoComplete="new-password"
                  placeholder={isEdit ? '••••••••' : 'At least 8 characters'}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-2 grid place-items-center px-2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Admin accounts require a password to sign in.
              </p>
            </div>
          )}

          {/* About */}
          <div className="form-field full-width">
            <label htmlFor="staff-about">About</label>
            <Textarea
              id="staff-about"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              maxLength={5000}
              rows={4}
              placeholder="Short bio, responsibilities, qualifications…"
            />
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="primary-button" disabled={submitting}>
              {submitting
                ? 'Saving…'
                : isEdit
                  ? 'Save changes'
                  : 'Add team member'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}