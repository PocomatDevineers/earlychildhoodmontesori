import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  ClipboardList,
  Users,
  Star,
  BookOpen,
  Images,
  CalendarDays,
  FileText,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth/AuthProvider";

const NAV = [
  { to: "/admin", end: true, label: "Overview", icon: LayoutGrid },
  { to: "/admin/admissions", label: "Admissions", icon: ClipboardList },
  { to: "/admin/staff", label: "Staff & Teachers", icon: Users },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/programs", label: "Programs", icon: BookOpen },
  { to: "/admin/gallery", label: "Gallery", icon: Images },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/blog", label: "Blog", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function SidebarNav() {
  const { logout } = useAuth();
  const { setOpenMobile } = useSidebar();
  const { pathname } = useLocation();

  const isActive = (item: (typeof NAV)[number]) => {
    if ("end" in item && item.end) return pathname === item.to;
    return pathname === item.to || pathname.startsWith(item.to + "/");
  };

  return (
    <Sidebar className="school-sidebar">
      <SidebarHeader className="school-sidebar-brand">
        <a
          href="https://earlychildhood.edu.np"
          className="flex items-center gap-3"
        >
          <img
            src="/assets/school-logo.jpg"
            alt="Early Childhood Montessori logo"
            width={52}
            height={52}
            className="object-contain"
          />

          <div className="flex flex-col">
            <strong>Early Childhood</strong>
            <span>Montessori</span>
          </div>
        </a>

      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Admin navigation" className="sidebar-nav">
          <SidebarMenu>
            {NAV.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive(item)}
                  className="school-nav-button"
                >
                  <NavLink to={item.to} onClick={() => setOpenMobile(false)}>
                    <item.icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>

      <SidebarFooter className="school-sidebar-footer">
        <button type="button" onClick={logout}>
          <LogOut size={19} /> Log out
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}