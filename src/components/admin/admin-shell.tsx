import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  FileText,
  FlaskConical,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Truck,
  UserCog,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useTransport } from "@/components/transport-provider";
import { isAdminRole } from "@/lib/admin";
import { cn } from "@/lib/utils";

export const adminNavigation = [
  { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Customers", url: "/admin/customers", icon: Building2 },
  { title: "Services", url: "/admin/services", icon: Briefcase },
  { title: "Categories", url: "/admin/categories", icon: FolderKanban },
  { title: "Shipments", url: "/admin/shipments", icon: Package },
  { title: "Enquiries", url: "/admin/enquiries", icon: MessageSquare },
  { title: "Vehicles", url: "/admin/vehicles", icon: Truck },
  { title: "Drivers", url: "/admin/drivers", icon: Users },
  { title: "Maintenance", url: "/admin/maintenance", icon: Wrench },
  { title: "Documents", url: "/admin/documents", icon: FileText },
  { title: "Website Content", url: "/admin/content", icon: Globe },
  { title: "Reports", url: "/admin/reports", icon: BarChart3 },
  { title: "Notifications", url: "/admin/notifications", icon: Bell },
  { title: "Admin Users", url: "/admin/users", icon: UserCog },
  { title: "Settings", url: "/admin/settings", icon: Settings },
] as const;

export function AdminShell() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const {
    ready,
    company,
    adminSession,
    logoutAdmin,
    notifications,
    readNotificationIds,
    unreadNotificationCount,
    newEnquiryCount,
    markNotificationRead,
  } = useTransport();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const isLoginRoute = pathname === "/admin/login";
  const isAuthorized = Boolean(adminSession && isAdminRole(adminSession.role));

  useEffect(() => {
    setMobileOpen(false);
    setNotifDropdownOpen(false);
  }, [pathname]);

  // Protect all non-login /admin routes: redirect unauthenticated or non-admin users to /admin/login.
  useEffect(() => {
    if (!ready || isLoginRoute) return;
    if (!isAuthorized) {
      navigate({ to: "/admin/login", replace: true });
    }
  }, [ready, isLoginRoute, isAuthorized, navigate]);

  // Prevent accessing cached admin pages via browser Back button after logout.
  useEffect(() => {
    if (isLoginRoute || typeof window === "undefined") return;

    function enforceSession() {
      if (!isAuthorized) {
        window.history.replaceState(null, "", "/admin/login");
        navigate({ to: "/admin/login", replace: true });
      }
    }

    window.addEventListener("popstate", enforceSession);
    window.addEventListener("pageshow", enforceSession);
    return () => {
      window.removeEventListener("popstate", enforceSession);
      window.removeEventListener("pageshow", enforceSession);
    };
  }, [isLoginRoute, isAuthorized, navigate]);

  if (isLoginRoute) {
    return <Outlet />;
  }

  if (!ready || !isAuthorized || !adminSession) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 p-6 text-center">
        <div className="card-surface px-8 py-6">
          <p className="font-display text-sm font-bold text-foreground">
            Verifying administrator access...
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Redirecting to Admin Login if not signed in.
          </p>
        </div>
      </div>
    );
  }

  function handleLogout() {
    logoutAdmin();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/admin/login");
    }
    toast.info("Signed out of Admin Panel");
    navigate({ to: "/admin/login", replace: true });
  }

  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const activeItem =
    adminNavigation.find(
      (item) =>
        item.url === normalizedPath ||
        (item.url === "/admin/dashboard" && normalizedPath === "/admin"),
    ) ?? adminNavigation[0];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center gap-3 border-b border-white/10 px-5">
        <div className="grid size-10 place-items-center rounded-xl bg-primary text-white shadow-sm">
          <FlaskConical className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-extrabold text-white">{company.name}</p>
          <p className="text-[11px] font-semibold text-blue-300">Admin Console</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Admin Modules
        </p>
        <nav className="space-y-1" aria-label="Admin sidebar navigation">
          {adminNavigation.map((item) => {
            const active =
              normalizedPath === item.url ||
              (item.url === "/admin/dashboard" && normalizedPath === "/admin");
            return (
              <Link
                key={item.url}
                to={item.url}
                className={cn(
                  "group flex h-10.5 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-300 transition-all hover:bg-white/10 hover:text-white",
                  active && "bg-primary text-white shadow-sm hover:bg-primary",
                )}
              >
                <item.icon
                  className={cn(
                    "size-[18px] shrink-0",
                    active ? "text-white" : "text-slate-400 group-hover:text-blue-300",
                  )}
                />
                <span className="truncate">{item.title}</span>
                {item.url === "/admin/notifications" && unreadNotificationCount > 0 ? (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active ? "bg-white text-primary" : "bg-red-500 text-white",
                    )}
                  >
                    {unreadNotificationCount}
                  </span>
                ) : item.url === "/admin/enquiries" && newEnquiryCount > 0 ? (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active ? "bg-white text-primary" : "bg-primary text-white",
                    )}
                  >
                    {newEnquiryCount}
                  </span>
                ) : active ? (
                  <ChevronRight className="ml-auto size-4 shrink-0" />
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-4 text-blue-300" />
          <span>Public Website</span>
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{adminSession.name}</p>
            <p className="truncate text-[10px] font-semibold text-blue-300">{adminSession.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout admin"
            title="Sign Out"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#0B1D3A] lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close admin menu"
            className="absolute inset-0 cursor-default bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-[275px] bg-[#0B1D3A] shadow-2xl">
            <button
              type="button"
              aria-label="Close drawer"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 z-10 grid size-8 place-items-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="size-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-[72px] items-center justify-between border-b bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin navigation"
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-xl border bg-white text-foreground hover:bg-slate-100 lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div>
              <p className="hidden text-[11px] font-semibold text-muted-foreground sm:block">
                Admin Panel /
              </p>
              <h1 className="font-display text-base font-bold text-foreground sm:-mt-0.5">
                {activeItem.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifDropdownOpen((prev) => !prev)}
                className="relative grid size-10 place-items-center rounded-xl border bg-white text-foreground transition-colors hover:bg-secondary hover:text-primary"
              >
                <Bell className="size-4.5" />
                {unreadNotificationCount > 0 ? (
                  <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotificationCount}
                  </span>
                ) : null}
              </button>

              {notifDropdownOpen ? (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border bg-white p-3 shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b pb-2.5">
                    <p className="font-display text-sm font-bold">
                      Alerts ({unreadNotificationCount} unread)
                    </p>
                    <Link
                      to="/admin/notifications"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {notifications.slice(0, 5).map((item) => {
                      const isRead = readNotificationIds.includes(item.id);
                      return (
                        <Link
                          key={item.id}
                          to={item.route}
                          onClick={() => markNotificationRead(item.id)}
                          className={cn(
                            "block rounded-xl border p-2.5 text-xs transition-colors hover:bg-slate-50",
                            !isRead && "border-primary/25 bg-secondary/40",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                "font-bold",
                                item.severity === "critical"
                                  ? "text-destructive"
                                  : item.severity === "warning"
                                    ? "text-warning"
                                    : "text-primary",
                              )}
                            >
                              {item.category}
                            </span>
                            <span className="text-[10px] text-muted-foreground">{item.date}</span>
                          </div>
                          <p className="mt-1 font-semibold text-foreground">{item.title}</p>
                        </Link>
                      );
                    })}
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        All systems clear — no alerts right now.
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border bg-slate-50 px-3 py-1.5">
              <Link
                to="/admin/settings"
                title="Admin Settings & Profile"
                className="flex items-center gap-2.5 hover:opacity-85"
              >
                <div className="grid size-8 place-items-center rounded-lg bg-primary text-xs font-bold text-white">
                  {adminSession.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-bold leading-tight text-foreground">
                    {adminSession.name}
                  </p>
                  <p className="text-[10px] font-semibold text-primary">{adminSession.role}</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="ml-1 grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-white hover:text-destructive"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
