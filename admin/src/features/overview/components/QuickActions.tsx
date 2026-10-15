import { Users, CalendarDays, FileText, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const actions = [
  { to: "/admin/staff", icon: Users, label: "Add Team Member" },
  { to: "/admin/events", icon: CalendarDays, label: "Create Event" },
  { to: "/admin/blog", icon: FileText, label: "Create Blog" },
] as const;

export function QuickActions() {
  const navigate = useNavigate();
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 text-base font-semibold">Quick Actions</h2>
      <div className="space-y-2">
        {actions.map((a) => (
          <button
            key={a.to}
            type="button"
            onClick={() => navigate(a.to)}
            className="flex w-full items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 text-sm transition-colors hover:bg-accent"
          >
            <a.icon size={17} className="text-primary" />
            <span className="flex-1 text-left">{a.label}</span>
            <Plus size={16} className="text-muted-foreground" />
          </button>
        ))}
      </div>
    </section>
  );
}