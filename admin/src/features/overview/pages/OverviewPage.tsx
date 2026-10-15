import {
  Users,
  ClipboardList,
  BookOpen,
  Images,
  CalendarDays,
  FileText,
  Star,
  UserCheck,
} from "lucide-react";

import { QuickActions } from "../components/QuickActions";
import { ContentSummary } from "../components/ContentSummary";
import { useOverviewStats } from "@/features/overview/hook/useOverviewState";
import { LoadingPage } from "@/components/Common/LoadingSpinner";
import { ErrorBoundary } from "@/components/Common/ErrorBoundry";
import { StatCard } from "../components/StatsCard";
import { RecentAdmissions } from "../components/RecentAdimission";

export default function OverviewPage() {
  const { stats, isLoading, isError, error, refetch } = useOverviewStats();

  if (isLoading) return <LoadingPage label="Loading dashboard..." />;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/40 bg-destructive/5 p-8 text-center">
        <p className="text-sm text-destructive">
          {error?.message ?? "Failed to load dashboard"}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-sm font-medium text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Overview</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="New Admissions"
              value={stats.admissions.thisMonth}
              caption="This month"
              icon={<ClipboardList className="size-4" />}
              tone="blue"
              to="/admin/admissions"
            />
            <StatCard
              label="Pending Reviews"
              value={stats.admissions.pending}
              caption="Awaiting decision"
              icon={<UserCheck className="size-4" />}
              tone="coral"
              to="/admin/admissions"
            />
            <StatCard
              label="Team Members"
              value={stats.staff.active}
              caption={`${stats.staff.total} total`}
              icon={<Users className="size-4" />}
              tone="green"
              to="/admin/staff"
            />
            <StatCard
              label="Programs"
              value={stats.content.publishedPrograms}
              caption={`${stats.content.programs} total`}
              icon={<BookOpen className="size-4" />}
              tone="violet"
              to="/admin/programs"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Gallery Items"
            value={stats.content.photos}
            icon={<Images className="size-4" />}
            tone="blue"
            to="/admin/gallery"
          />
          <StatCard
            label="Upcoming Events"
            value={stats.content.upcomingEvents}
            caption={`${stats.content.events} total`}
            icon={<CalendarDays className="size-4" />}
            tone="green"
            to="/admin/events"
          />
          <StatCard
            label="Blog Posts"
            value={stats.content.publishedBlogs}
            caption={`${stats.content.blogs} total`}
            icon={<FileText className="size-4" />}
            tone="coral"
            to="/admin/blog"
          />
          <StatCard
            label="Reviews"
            value={stats.testimonials.approved}
            caption={`${stats.testimonials.averageRating} avg rating`}
            icon={<Star className="size-4" />}
            tone="violet"
            to="/admin/reviews"
          />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentAdmissions limit={5} />
          </div>
          <aside className="space-y-6">
            <QuickActions />
            <ContentSummary stats={stats} />
          </aside>
        </section>
      </div>
    </ErrorBoundary>
  );
}