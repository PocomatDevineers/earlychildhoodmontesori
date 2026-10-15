import { UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth/AuthProvider";
import { getGreeting } from "@/lib/utils/format";

const SECTION_META: Record<string, { title: string; subtitle: string }> = {
  overview: { title: "", subtitle: "Your school, organized in one place." },
  admissions: {
    title: "Admissions",
    subtitle: "Review applications and update admission decisions.",
  },
  staff: {
    title: "Staff & Teachers",
    subtitle: "Manage admins, teachers, and operators.",
  },
  reviews: {
    title: "Reviews",
    subtitle: "Review parent feedback and approve testimonials.",
  },
  programs: {
    title: "Programs",
    subtitle: "Edit program details and monthly tuition.",
  },
  gallery: {
    title: "Gallery",
    subtitle: "Add school photos and organize gallery categories.",
  },
  events: {
    title: "Events",
    subtitle: "Plan upcoming school activities and events.",
  },
  blog: {
    title: "Blog",
    subtitle: "Write and manage school news and articles.",
  },
  settings: {
    title: "Settings",
    subtitle: "Update school details and your admin preferences.",
  },
};

function useSectionKey(): string {
  const { pathname } = useLocation();
  const part = pathname.replace(/^\/admin\/?/, "").split("/")[0] || "overview";
  return part in SECTION_META ? part : "overview";
}

export function AppHeader() {
  const section = useSectionKey();
  const { user } = useAuth();
  const meta = SECTION_META[section];

  const title = section === "overview" ? `${getGreeting()}, ${user?.username ?? "Admin"}` : meta.title;

  return (
    <header className="workspace-header">
      <div className="header-title">
        <SidebarTrigger className="mobile-menu" />
        <div>
          <h1>{title}</h1>
          <p>{meta.subtitle}</p>
        </div>
      </div>

      <div className="header-tools">
        <Link to="/admin/settings" className="account-button">
          <UserRound size={22} />
          <span>{user?.role ?? "Admin"}</span>
        </Link>
      </div>
    </header>
  );
}