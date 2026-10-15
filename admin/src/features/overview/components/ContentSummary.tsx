import { OverviewStats } from "@/features/overview/hook/useOverviewState";


export function ContentSummary({ stats }: { stats: OverviewStats }) {
  const items: [string, number][] = [
    ["Published Programs", stats.content.publishedPrograms],
    ["Team Profiles", stats.staff.total],
    ["Gallery Items", stats.content.photos],
    ["Upcoming Events", stats.content.upcomingEvents],
  ];

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 text-base font-semibold">Workspace Content</h2>
      <dl className="space-y-3">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}