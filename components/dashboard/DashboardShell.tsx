"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CreditCard,
  FolderKanban,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types";
import { Badge } from "../ui/badge";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Package },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarClock },
    { href: "/dashboard/customer/wishlist", label: "Saved Wishlist", icon: Heart },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: UserCog },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Manage Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: CalendarClock },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarDays },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: UserCheck },
    { href: "/dashboard/admin/customers", label: "Customers & Roles", icon: Users },
    { href: "/dashboard/admin/packages", label: "All Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderKanban },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarClock },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export function DashboardShell({
  role,
  title,
  subtitle,
  actions,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_NAV[role] || ROLE_NAV.customer;
  const user = session?.user as
    | { name?: string; email?: string; image?: string | null }
    | undefined;

  const roleLabel =
    role === "admin"
      ? "Platform Admin"
      : role === "manager"
      ? "Catering Manager"
      : "Customer";

  return (
    <div className="min-h-[85vh] bg-[#FAF8F5]">
      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-68 shrink-0 flex-col border-r border-stone-200 bg-white min-h-[85vh] p-5">
          <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
            <div className="flex items-center gap-3">
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  className="h-11 w-11 rounded-full object-cover border border-stone-200"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-700 text-sm font-bold text-white">
                  {user?.name?.slice(0, 2).toUpperCase() || "CP"}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-stone-900 truncate">
                  {user?.name || "Member"}
                </p>
                <p className="text-xs text-stone-500 truncate">{user?.email}</p>
              </div>
            </div>
            <div className="mt-3">
              <Badge tone="amber" className="w-full justify-center">
                <ShieldCheck className="h-3.5 w-3.5" />
                {roleLabel}
              </Badge>
            </div>
          </div>

          <nav className="mt-6 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isRoot =
                item.href === `/dashboard/${role}`;
              const active = isRoot
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-amber-700 text-white shadow-xs"
                      : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-stone-950/50"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 flex w-72 flex-col bg-white p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <span className="font-display text-lg font-bold text-stone-900">
                  {roleLabel} Menu
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isRoot = item.href === `/dashboard/${role}`;
                  const active = isRoot
                    ? pathname === item.href
                    : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "bg-amber-700 text-white"
                          : "text-stone-700 hover:bg-stone-100"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-col gap-4 border-b border-stone-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 lg:hidden"
                aria-label="Open dashboard sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1 text-sm text-stone-500">{subtitle}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
