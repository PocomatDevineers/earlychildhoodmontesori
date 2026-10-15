import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { qk } from "@/lib/query/keys";
import { PAGINATION } from "@/lib/constants";

import {
  ADMISSION_STATUSES,
  type AdmissionApplication,
  type AdmissionStatus,
} from "@/types/adimission";

import { FeatureToolbar } from "@/components/Common/FeatureToolbar";
import { TableSkeleton } from "@/components/Common/Skeleton";
import { EmptyState } from "@/components/Common/EmptyState";
import { Pagination } from "@/components/Common/Pagination";
import { ConfirmDialog } from "@/components/Common/ConfirmDialog";

import {
  useAdmissionList,
  useCreateAdmission,
  useDeleteAdmission,
  useUpdateAdmission,
  useUpdateAdmissionStatus,
} from "@/features/adimission/hook/useAdimission";
import { useListPrograms } from "@/features/programs/hook/useProgram";

import { useDebounce } from "@/hook/useDebounced";
import { AdmissionFormModal, AdmissionFormValues } from "../components/AdimissionFormModel";
import { AdmissionStatusTabs } from "../components/AdimissionStatusTabs";
import { AdmissionTable } from "../components/AdimissionTable";
import { AdmissionDetails } from "../components/AdimissionDetails";

const EMPTY_COUNTS = {
  All: 0,
  Pending: 0,
  Reviewed: 0,
  Accepted: 0,
  Rejected: 0,
  Waitlisted: 0,
} as const;

export default function AdmissionsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | AdmissionStatus>("All");
  const [program, setProgram] = useState<string>("All");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const [viewing, setViewing] = useState<AdmissionApplication | null>(null);
  const [removing, setRemoving] = useState<AdmissionApplication | null>(null);
  const [editing, setEditing] = useState<AdmissionApplication | null>(null);
  const [creating, setCreating] = useState(false);

  const qc = useQueryClient();
  const { data: programsData } = useListPrograms({ limit: 100 });
  const programNames = programsData?.data?.map((p) => p.name) ?? [];

  const params = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      status: status !== "All" ? status : undefined,
      program: program !== "All" ? program : undefined,
      page,
      limit: PAGINATION.defaultLimit,
    }),
    [debouncedSearch, status, program, page],
  );

  const { data, isLoading, isFetching, isError, error } = useAdmissionList(params);

  const createMutation = useCreateAdmission();
  const updateMutation = useUpdateAdmission();
  const updateStatusMutation = useUpdateAdmissionStatus();
  const deleteMutation = useDeleteAdmission();

  const applications = data?.applications ?? [];
  const counts = data?.counts ?? EMPTY_COUNTS;

  const hasFilters =
    debouncedSearch !== "" || status !== "All" || program !== "All";

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setProgram("All");
    setPage(1);
  };

  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.admissions.root });
    toast.success("Refreshed");
  };

  const handleDelete = () => {
    if (!removing) return;
    deleteMutation.mutate(removing._id, { onSuccess: () => setRemoving(null) });
  };

  const handleCreate = (values: AdmissionFormValues) => {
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
  };

  const handleEdit = (values: AdmissionFormValues) => {
    if (!editing) return;

    const payload: {
      childInfo?: Record<string, string>;
      guardianInfo?: Record<string, string>;
      additionalInfo?: Record<string, string>;
    } = {};

    const childChanges: Record<string, string> = {};
    if (values.childInfo.fullName.trim() !== editing.childInfo.fullName)
      childChanges.fullName = values.childInfo.fullName.trim();
    const newDob = new Date(values.childInfo.dateOfBirth).toISOString();
    if (newDob !== editing.childInfo.dateOfBirth)
      childChanges.dateOfBirth = newDob;
    if (values.childInfo.gender !== editing.childInfo.gender)
      childChanges.gender = values.childInfo.gender;
    if (
      values.childInfo.applyingForProgram !==
      editing.childInfo.applyingForProgram
    )
      childChanges.applyingForProgram = values.childInfo.applyingForProgram;
    if (Object.keys(childChanges).length) payload.childInfo = childChanges;

    const guardianChanges: Record<string, string> = {};
    if (values.guardianInfo.fullName.trim() !== editing.guardianInfo.fullName)
      guardianChanges.fullName = values.guardianInfo.fullName.trim();
    if (
      values.guardianInfo.phoneNumber.trim() !==
      editing.guardianInfo.phoneNumber
    )
      guardianChanges.phoneNumber = values.guardianInfo.phoneNumber.trim();
    if (
      values.guardianInfo.email.trim().toLowerCase() !==
      editing.guardianInfo.email
    )
      guardianChanges.email = values.guardianInfo.email.trim().toLowerCase();
    if (
      values.guardianInfo.homeAddress.trim() !==
      editing.guardianInfo.homeAddress
    )
      guardianChanges.homeAddress = values.guardianInfo.homeAddress.trim();
    if (Object.keys(guardianChanges).length)
      payload.guardianInfo = guardianChanges;

    const additionalChanges: Record<string, string> = {};
    if (
      values.additionalInfo.previousSchool.trim() !==
      editing.additionalInfo.previousSchool
    )
      additionalChanges.previousSchool = values.additionalInfo.previousSchool.trim();
    if (
      values.additionalInfo.medicalConditions.trim() !==
      editing.additionalInfo.medicalConditions
    )
      additionalChanges.medicalConditions =
        values.additionalInfo.medicalConditions.trim();
    if (
      values.additionalInfo.referralSource !==
      editing.additionalInfo.referralSource
    )
      additionalChanges.referralSource = values.additionalInfo.referralSource;
    if (Object.keys(additionalChanges).length)
      payload.additionalInfo = additionalChanges;

    if (Object.keys(payload).length === 0) {
      setEditing(null);
      return;
    }

    updateMutation.mutate(
      { id: editing._id, payload },
      { onSuccess: () => setEditing(null) },
    );
  };

  const handleStatusChange = (app: AdmissionApplication, newStatus: string) => {
    updateStatusMutation.mutate({
      id: app._id,
      payload: { status: newStatus as AdmissionStatus },
    });
  };

  const totalPages = Math.max(1, Math.ceil(counts.All / PAGINATION.defaultLimit));

  return (
    <div className="space-y-5">
      <FeatureToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by child, guardian, email or phone…"
        searchAriaLabel="Search admissions"
        filters={[
          {
            id: "admissions-program-filter",
            value: program,
            options: ["All", ...programNames],
            labels: { All: "All programs" },
            onChange: (v) => {
              setProgram(v);
              setPage(1);
            },
            ariaLabel: "Filter by program",
          },
        ]}
        onRefresh={refresh}
        isRefreshing={isFetching && !isLoading}
        onAdd={() => setCreating(true)}
        addLabel="Add application"
      />

      <AdmissionStatusTabs
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        counts={counts}
      />

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {applications.length} application{applications.length === 1 ? "" : "s"}
          {isFetching && !isLoading && " · updating…"}
        </span>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          {error?.message ?? "Failed to load applications"}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No matching applications" : "No applications yet"}
          description={
            hasFilters
              ? "Try a different search or clear the filters."
              : "New admission applications will appear here."
          }
          actionLabel={hasFilters ? "Clear filters" : "Add application"}
          onAction={hasFilters ? clearFilters : () => setCreating(true)}
        />
      ) : (
        <>
          <AdmissionTable
            applications={applications}
            onView={setViewing}
            onEdit={setEditing}
            onRemove={setRemoving}
            onStatusChange={handleStatusChange}
            isUpdatingStatus={updateStatusMutation.isPending}
          />
          <Pagination
            pagination={{
              total: counts.All,
              page,
              limit: PAGINATION.defaultLimit,
              totalPages,
              hasNextPage: page < totalPages,
              hasPrevPage: page > 1,
            }}
            onPageChange={setPage}
            disabled={isFetching}
            windowSize={PAGINATION.windowSize}
          />
        </>
      )}

      <AdmissionDetails
        application={viewing}
        onClose={() => setViewing(null)}
        onStatusChange={handleStatusChange}
        isUpdatingStatus={updateStatusMutation.isPending}
      />

      <AdmissionFormModal
        open={creating}
        application={null}
        onClose={() => setCreating(false)}
        onSubmit={handleCreate}
        isPending={createMutation.isPending}
        mode="create"
      />

      <AdmissionFormModal
        open={!!editing}
        application={editing}
        onClose={() => setEditing(null)}
        onSubmit={handleEdit}
        isPending={updateMutation.isPending}
        mode="edit"
      />

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Delete application for ${removing?.childInfo.fullName ?? ""}?`}
        description="This will permanently remove the admission application and cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}