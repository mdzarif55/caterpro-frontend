"use client";

import {
  Bell,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  Store,
  Tags,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { AppNotification, UserRole } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarDays },
    { label: "Browse Packages", href: "/packages", icon: UtensilsCrossed },
    { label: "Profile Settings", href: "/dashboard/customer/profile", icon: Settings },
  ],
  manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "Packages & Menus", href: "/dashboard/manager/packages", icon: Package },
    { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: CalendarDays },
    { label: "Event Progress", href: "/dashboard/manager/events", icon: UtensilsCrossed },
    { label: "Payments", href: "/dashboard/manager/payments", icon: CreditCard },
    { label: "Business Profile", href: "/dashboard/manager/profile", icon: Store },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Managers", href: "/dashboard/admin/managers", icon: Store },
    { label: "Customers", href: "/dashboard/admin/customers", icon: Users },
    { label: "Packages", href: "/dashboard/admin/packages", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarDays },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
    { label: "Profile & Security", href: "/dashboard/admin/profile", icon: Settings },
  ],
};

export function DashboardShell({
  allowedRoles,
  roleLabel,
  children,
}: {
  allowedRoles: UserRole[];
  roleLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  const user = session?.user as
    | { id?: string; name?: string; email?: string; role?: UserRole; image?: string }
    | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    const role = (user.role || "customer") as UserRole;
    if (!allowedRoles.includes(role)) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, allowedRoles, pathname, router]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{ notifications: AppNotification[]; unreadCount: number }>(
      "/notifications",
      { auth: true }
    )
      .then((res) => {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {});
  }, [user, pathname]);

  const markAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH", auth: true });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out");
    window.location.href = "/";
  };

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f3]">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#173d32] border-t-transparent" />
          <p className="text-sm text-[#777d77]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[allowedRoles[0]] || NAV_BY_ROLE.customer;

  return (
    <div className="flex min-h-screen bg-[#faf8f3]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col bg-[#102b24] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#173d32] text-[#c6a46c] border border-white/10">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
            <span className="font-display text-xl tracking-tight">
              Cater<span className="text-[#c6a46c]">Pro</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <span className="inline-block rounded-full bg-[#c6a46c]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#c6a46c]">
            {roleLabel}
          </span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
          {navItems.map((item) => {
            const isExact = item.href === `/dashboard/${allowedRoles[0]}`;
            const active = isExact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#173d32] text-white border border-[#c6a46c]/30"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon
                  className={cn("h-4 w-4", active ? "text-[#c6a46c]" : "text-white/50")}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c6a46c] text-xs font-bold text-[#102b24]">
              {(user.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-white/55">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#eae8e1] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#eae8e1] p-2 text-[#252a27] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/"
              className="hidden text-xs font-medium text-[#777d77] hover:text-[#173d32] sm:inline"
            >
              ← Back to Marketplace
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#eae8e1] bg-[#faf8f3] text-[#252a27] hover:border-[#c6a46c] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d94b4b] text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-xl border border-[#eae8e1] bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-[#eae8e1] px-4 py-3">
                      <p className="text-sm font-semibold text-[#252a27]">
                        Notifications
                      </p>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs font-medium text-[#173d32] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#eae8e1]">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-center text-xs text-[#777d77]">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "px-4 py-3 text-xs",
                              !n.isRead && "bg-[#faf8f3]"
                            )}
                          >
                            <p className="font-semibold text-[#252a27]">{n.title}</p>
                            <p className="mt-0.5 text-[#777d77]">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
