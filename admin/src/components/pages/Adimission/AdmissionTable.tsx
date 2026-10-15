import { Eye, Pencil, Trash2, ChevronDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

import {
  AdmissionApplication,
  AdmissionStatus,
  ADMISSION_STATUSES,
} from "@/types/adimission";
import { AdmissionStatusBadge } from "./AdimissionStatusBadge";
import { cn } from "@/lib/utils";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const HEADERS = [
  "Applicant",
  "Program",
  "Guardian",
  "Submitted",
  "Status",
  "Actions",
];

const statusDot: Record<AdmissionStatus, string> = {
  Pending: "bg-amber-500",
  Reviewed: "bg-blue-500",
  Accepted: "bg-emerald-500",
  Rejected: "bg-rose-500",
  Waitlisted: "bg-violet-500",
};

export function AdmissionTable({
  applications,
  onView,
  onEdit,
  onRemove,
  onStatusChange,
  isUpdatingStatus,
}: {
  applications: AdmissionApplication[];
  onView: (app: AdmissionApplication) => void;
  onEdit: (app: AdmissionApplication) => void;
  onRemove: (app: AdmissionApplication) => void;
  onStatusChange: (app: AdmissionApplication, status: string) => void;
  isUpdatingStatus?: boolean;
}) {
  return (
    <section className="panel records-table overflow-hidden rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b-border bg-muted/40 hover:bg-muted/40">
            {HEADERS.map((label, i) => (
              <TableHead
                key={label}
                className={cn(
                  "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                  i === HEADERS.length - 1 && "text-right",
                )}
              >
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((app) => (
            <TableRow
              key={app._id}
              className="group border-b-border/50 transition-colors hover:bg-muted/30"
            >
              {/* Applicant */}
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {initials(app.childInfo.fullName)}
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      className="table-record-name block truncate text-left font-medium hover:text-primary hover:underline"
                      onClick={() => onView(app)}
                    >
                      {app.childInfo.fullName}
                    </button>
                    <p className="truncate text-xs text-muted-foreground">
                      {app.childInfo.gender} ·{" "}
                      {formatDate(app.childInfo.dateOfBirth)}
                    </p>
                  </div>
                </div>
              </TableCell>

              {/* Program */}
              <TableCell>
                <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                  {app.childInfo.applyingForProgram}
                </span>
              </TableCell>

              {/* Guardian */}
              <TableCell>
                <p className="text-sm font-medium">
                  {app.guardianInfo.fullName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {app.guardianInfo.email}
                </p>
              </TableCell>

              {/* Submitted */}
              <TableCell>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {formatDate(app.submittedAt)}
                </span>
              </TableCell>

              {/* Status with custom dropdown */}
              <TableCell>
                <Dropdown>
                  <DropdownTrigger
                    disabled={isUpdatingStatus}
                    className={cn(
                      "group/status gap-1.5 rounded-full border px-1 py-0.5 transition-all",
                      "hover:border-primary/40 hover:bg-primary/5",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    )}
                  >
                    <AdmissionStatusBadge status={app.status} />
                    <ChevronDown
                      size={12}
                      className="mr-1 text-muted-foreground opacity-0 transition-opacity group-hover/status:opacity-100"
                    />
                  </DropdownTrigger>

                  <DropdownContent align="start" className="w-44">
                    {ADMISSION_STATUSES.map((s) => (
                      <DropdownItem
                        key={s}
                        disabled={s === app.status}
                        onClick={() => onStatusChange(app, s)}
                        className="justify-start"
                      >
                        <span
                          className={cn("size-2 rounded-full", statusDot[s])}
                        />
                        <span>{s}</span>
                        {s === app.status && (
                          <span className="ml-auto text-xs text-muted-foreground">
                            Current
                          </span>
                        )}
                      </DropdownItem>
                    ))}
                  </DropdownContent>
                </Dropdown>
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View"
                    onClick={() => onView(app)}
                    className="size-8 hover:bg-primary/10 hover:text-primary"
                  >
                    <Eye size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit"
                    onClick={() => onEdit(app)}
                    className="size-8 hover:bg-blue-500/10 hover:text-blue-600"
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete"
                    className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onRemove(app)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}