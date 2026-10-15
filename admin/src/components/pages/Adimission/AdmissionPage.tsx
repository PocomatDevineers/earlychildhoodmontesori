import { useMemo, useState } from "react";
import { AdmissionApplication } from "@/types/adimission";
import { useDebouncedValue } from "@/hook/useDebounced";
import { AdmissionToolbar } from "./AdimissionToolBar";
import { AdmissionStatusTabs } from "./AdmissionTabs";
import { AdmissionEmpty, AdmissionLoading } from "./AdmissionLoading";
import { AdmissionTable } from "./AdmissionTable";
import { AdmissionDetails } from "./AdmissionDetails";
import { DeleteAdmissionDialog } from "./DeleteAdmissionDialoug";
import {
  AdmissionFormModal,
  type AdmissionFormValues,
} from "./AdmissionFormModal";
import {
  useDeleteAdmission,
  useListAdimission,
  useUpdateAdmission,
  useUpdateAdmissionStatus,
} from "@/hook/useAdmin";
import { useCreateAdmission } from "@/hook/usePublic";

const EMPTY_COUNTS = {
  All: 0,
  Pending: 0,
  Reviewed: 0,
  Accepted: 0,
  Rejected: 0,
  Waitlisted: 0,
};

export function AdmissionsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [program, setProgram] = useState("All");
  const debouncedSearch = useDebouncedValue(search, 300);

  const [viewing, setViewing] = useState<AdmissionApplication | null>(null);
  const [removing, setRemoving] = useState<AdmissionApplication | null>(null);
  const [editing, setEditing] = useState<AdmissionApplication | null>(null);
  const [creating, setCreating] = useState(false);

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      status: status !== "All" ? status : undefined,
      program: program !== "All" ? program : undefined,
    }),
    [debouncedSearch, status, program],
  );

  const { data, isLoading, isFetching, isError, error } =
    useListAdimission(params);

  // Mutations
  const createMutation = useCreateAdmission();
  const updateMutation = useUpdateAdmission();
  const updateStatusMutation = useUpdateAdmissionStatus();
  const deleteMutation = useDeleteAdmission();

  const applications = data?.applications ?? [];
  const counts = data?.counts ?? EMPTY_COUNTS;

  const hasFilters =
    !!debouncedSearch || status !== "All" || program !== "All";

  function clearFilters() {
    setSearch("");
    setStatus("All");
    setProgram("All");
  }

  // ---------- DELETE ----------
  function handleConfirmDelete() {
    if (!removing) return;
    deleteMutation.mutate(removing._id, {
      onSuccess: () => setRemoving(null),
    });
  }

  // ---------- CREATE ----------
  function handleCreateSubmit(values: AdmissionFormValues) {
    createMutation.mutate(
      {
        childInfo: {
          fullName: values.childInfo.fullName.trim(),
          dateOfBirth: new Date(values.childInfo.dateOfBirth).toISOString(),
          gender: values.childInfo.gender,
          applyingForProgram: values.childInfo.applyingForProgram,
        },
        guardianInfo: {
          fullName: values.guardianInfo.fullName.trim(),
          phoneNumber: values.guardianInfo.phoneNumber.trim(),
          email: values.guardianInfo.email.trim().toLowerCase(),
          homeAddress: values.guardianInfo.homeAddress.trim(),
        },
        additionalInfo: {
          previousSchool: values.additionalInfo.previousSchool.trim(),
          medicalConditions: values.additionalInfo.medicalConditions.trim(),
          referralSource: values.additionalInfo.referralSource,
        },
      },
      { onSuccess: () => setCreating(false) },
    );
  }

  // ---------- UPDATE ----------
  function handleEditSubmit(values: AdmissionFormValues) {
    if (!editing) return;

    // Build a diff-style payload: only send changed fields
    const payload: {
      childInfo?: Record<string, string>;
      guardianInfo?: Record<string, string>;
      additionalInfo?: Record<string, string>;
    } = {};

    // Child info changes
    const childChanges: Record<string, string> = {};
    if (values.childInfo.fullName.trim() !== editing.childInfo.fullName) {
      childChanges.fullName = values.childInfo.fullName.trim();
    }
    const newDob = new Date(values.childInfo.dateOfBirth).toISOString();
    if (newDob !== editing.childInfo.dateOfBirth) {
      childChanges.dateOfBirth = newDob;
    }
    if (values.childInfo.gender !== editing.childInfo.gender) {
      childChanges.gender = values.childInfo.gender;
    }
    if (
      values.childInfo.applyingForProgram !==
      editing.childInfo.applyingForProgram
    ) {
      childChanges.applyingForProgram = values.childInfo.applyingForProgram;
    }
    if (Object.keys(childChanges).length > 0) payload.childInfo = childChanges;

    // Guardian info changes
    const guardianChanges: Record<string, string> = {};
    if (values.guardianInfo.fullName.trim() !== editing.guardianInfo.fullName) {
      guardianChanges.fullName = values.guardianInfo.fullName.trim();
    }
    if (
      values.guardianInfo.phoneNumber.trim() !==
      editing.guardianInfo.phoneNumber
    ) {
      guardianChanges.phoneNumber = values.guardianInfo.phoneNumber.trim();
    }
    if (
      values.guardianInfo.email.trim().toLowerCase() !==
      editing.guardianInfo.email
    ) {
      guardianChanges.email = values.guardianInfo.email.trim().toLowerCase();
    }
    if (
      values.guardianInfo.homeAddress.trim() !==
      editing.guardianInfo.homeAddress
    ) {
      guardianChanges.homeAddress = values.guardianInfo.homeAddress.trim();
    }
    if (Object.keys(guardianChanges).length > 0)
      payload.guardianInfo = guardianChanges;

    // Additional info changes
    const additionalChanges: Record<string, string> = {};
    if (
      values.additionalInfo.previousSchool.trim() !==
      editing.additionalInfo.previousSchool
    ) {
      additionalChanges.previousSchool =
        values.additionalInfo.previousSchool.trim();
    }
    if (
      values.additionalInfo.medicalConditions.trim() !==
      editing.additionalInfo.medicalConditions
    ) {
      additionalChanges.medicalConditions =
        values.additionalInfo.medicalConditions.trim();
    }
    if (
      values.additionalInfo.referralSource !==
      editing.additionalInfo.referralSource
    ) {
      additionalChanges.referralSource = values.additionalInfo.referralSource;
    }
    if (Object.keys(additionalChanges).length > 0)
      payload.additionalInfo = additionalChanges;

    // If nothing changed, just close
    if (Object.keys(payload).length === 0) {
      setEditing(null);
      return;
    }

    updateMutation.mutate(
      { id: editing._id, payload },
      { onSuccess: () => setEditing(null) },
    );
  }

  // ---------- UPDATE STATUS ----------
  function handleStatusChange(app: AdmissionApplication, newStatus: string) {
    updateStatusMutation.mutate({
      id: app._id,
      payload: { status: newStatus as AdmissionApplication["status"] },
    });
  }

  return (
    <div className="space-y-5">
      <AdmissionToolbar
        search={search}
        onSearchChange={setSearch}
        program={program}
        onProgramChange={setProgram}
        onAdd={() => setCreating(true)}
      />

      <AdmissionStatusTabs
        value={status}
        onChange={setStatus}
        counts={counts}
      />

      <div className="records-caption flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {applications.length} application
          {applications.length === 1 ? "" : "s"}
          {isFetching && !isLoading && " · updating…"}
        </span>
      </div>

      {isLoading ? (
        <AdmissionLoading />
      ) : isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          {error?.message ?? "Failed to load applications."}
        </div>
      ) : applications.length === 0 ? (
        <AdmissionEmpty onClear={clearFilters} hasFilters={hasFilters} />
      ) : (
        <AdmissionTable
          applications={applications}
          onView={setViewing}
          onEdit={setEditing}
          onRemove={setRemoving}
          onStatusChange={handleStatusChange}
          isUpdatingStatus={updateStatusMutation.isPending}
        />
      )}

      {/* Details Sheet */}
      <AdmissionDetails
        application={viewing}
        onClose={() => setViewing(null)}
        onStatusChange={handleStatusChange}
        isUpdatingStatus={updateStatusMutation.isPending}
      />

      {/* Create Modal */}
      <AdmissionFormModal
        open={creating}
        application={null}
        onClose={() => setCreating(false)}
        onSubmit={handleCreateSubmit}
        isPending={createMutation.isPending}
        mode="create"
      />

      {/* Edit Modal */}
      <AdmissionFormModal
        open={!!editing}
        application={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleEditSubmit}
        isPending={updateMutation.isPending}
        mode="edit"
      />

      {/* Delete Dialog */}
      <DeleteAdmissionDialog
        application={removing}
        onCancel={() => setRemoving(null)}
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}