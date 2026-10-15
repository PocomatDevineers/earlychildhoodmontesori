// src/features/staff/pages/StaffPage.tsx
import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Choice } from "@/components/Common/Choice";
import { EmptyState } from "@/components/Common/EmptyState";
import { CardGridSkeleton } from "@/components/Common/Skeleton";
import { qk } from "@/lib/query/keys";

import {
  STAFF_STATUSES,
  type StaffGroup,
  type StaffStatus,
  type StaffUser,
} from "@/types/staff";

import {
  useCreateStaff,
  useDeleteStaff,
  useListStaff,
  useUpdateStaff,
} from "../hook/useStaff";
import {
  StaffEditor,
  type StaffEditorValues,
} from "../components/StaffEditor";
import { StaffGrid } from "../components/StaffGrid";
import { StaffDeleteDialog } from "../components/StaffDeleteDialoug";


// ─────────────────────────────────────────────────────────────
// Local UI filter types — "All" is a UI-only concept
// ─────────────────────────────────────────────────────────────
type TeamTab = "All" | StaffGroup;
type StatusFilter = "All" | StaffStatus;

const TEAM_TABS: readonly TeamTab[] = [
  "All",
  "Admins",
  "Teachers",
  "Operators",
] as const;

const STATUS_FILTERS: readonly StatusFilter[] = [
  "All",
  ...STAFF_STATUSES,
] as const;

export default function StaffPage() {
  const qc = useQueryClient();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [remove, setRemove] = useState<StaffUser | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [team, setTeam] = useState<TeamTab>("All");

  // ─── Debounce search ───
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  // ─── Query — narrow "All" → undefined at the API boundary ───
  const { data, isLoading, isFetching } = useListStaff({
    search: debouncedSearch || undefined,
    role: team !== "All" ? team : undefined,
    status: filter !== "All" ? filter : undefined,
  });

  const records = data?.staff ?? [];
  const counts = data?.counts ?? {
    All: 0,
    Admins: 0,
    Teachers: 0,
    Operators: 0,
  };

  const hasFilter =
    debouncedSearch !== "" || filter !== "All" || team !== "All";

  // ─── Refresh ───
  const refresh = () => {
    qc.invalidateQueries({ queryKey: qk.staff.root });
    toast.success("Refreshed");
  };

  // ─── Create / Update ───
  const handleSave = (values: StaffEditorValues) => {
    if (editing) {
      updateStaff.mutate(
        {
          id: editing._id,
          input: {
            fullName: values.fullName,
            email: values.email,
            role: values.role,
            about: values.about,
            status: values.status,
            image: values.image ?? undefined,
            password: values.password || undefined,
          },
        },
        {
          onSuccess: () => {
            setEditorOpen(false);
            setEditing(null);
          },
        },
      );
      return;
    }

    if (!values.image) {
      toast.error("Please choose a profile photo.");
      return;
    }

    createStaff.mutate(
      {
        fullName: values.fullName,
        email: values.email,
        role: values.role,
        about: values.about,
        status: values.status,
        image: values.image,
        password: values.password || undefined,
      },
      {
        onSuccess: () => {
          setEditorOpen(false);
          setEditing(null);
        },
      },
    );
  };

  // ─── Delete ───
  const handleRemove = () => {
    if (!remove) return;
    deleteStaff.mutate(remove._id, { onSuccess: () => setRemove(null) });
  };

  const isSubmitting = createStaff.isPending || updateStaff.isPending;

  return (
    <>
      <div className="section-toolbar">
        <div className="search-input">
          <Search size={18} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search staff…"
            aria-label="Search staff"
          />
        </div>

        <div className="toolbar-actions">
          <Choice
            value={filter}
            options={[...STATUS_FILTERS]}
            onChange={(v) => setFilter(v as StatusFilter)}
            label="Filter by status"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={refresh}
            aria-label="Refresh staff"
            disabled={isFetching}
          >
            <RefreshCw
              size={18}
              className={isFetching ? "animate-spin" : ""}
            />
          </Button>
          <Button
            className="primary-button"
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            <Plus size={18} />
            <span>Add team member</span>
          </Button>
        </div>
      </div>

      <Tabs
        value={team}
        onValueChange={(v) => setTeam(v as TeamTab)}
        className="team-tabs"
      >
        <TabsList>
          {TEAM_TABS.map((t) => (
            <TabsTrigger value={t} key={t}>
              {t} <span>{counts[t]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="records-caption">
        <span>
          {records.length} team member{records.length === 1 ? "" : "s"}
        </span>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} cols="sm:grid-cols-2 lg:grid-cols-3" />
      ) : records.length === 0 ? (
        <EmptyState
          title={hasFilter ? "No matching members" : "No team members yet"}
          description={
            hasFilter
              ? "Try another search or filter."
              : "Add your first team member to get started."
          }
          actionLabel={hasFilter ? "Clear filters" : "Add team member"}
          onAction={() => {
            if (hasFilter) {
              setSearch("");
              setDebouncedSearch("");
              setFilter("All");
              setTeam("All");
            } else {
              setEditing(null);
              setEditorOpen(true);
            }
          }}
        />
      ) : (
        <StaffGrid
          records={records}
          onEdit={(r) => {
            setEditing(r);
            setEditorOpen(true);
          }}
          onRemove={(r) => setRemove(r)}
        />
      )}

      {editorOpen && (
        <StaffEditor
          record={editing}
          submitting={isSubmitting}
          onClose={() => {
            setEditorOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}

      {remove && (
        <StaffDeleteDialog
          record={remove}
          submitting={deleteStaff.isPending}
          onCancel={() => setRemove(null)}
          onConfirm={handleRemove}
        />
      )}
    </>
  );
}