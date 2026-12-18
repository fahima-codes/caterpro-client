"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import { clearCachedJwt } from "@/lib/api";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./Logo";
import { Button } from "../ui/button";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "manager"
      ? "/dashboard/manager"
      : "/dashboard/customer";

  const handleLogout = async () => {
    try {
      await signOut();
      clearCachedJwt();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-amber-50 text-amber-800"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          {user && (
            <Link
              href={dashboardHref}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                pathname.startsWith("/dashboard")
                  ? "bg-amber-50 text-amber-800"
                  : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
              )}
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {isPending ? (
            <div className="h-10 w-36 animate-pulse rounded-xl bg-stone-200" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-white py-1.5 pl-1.5 pr-3 shadow-xs hover:border-stone-300 cursor-pointer"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                    {user.name?.slice(0, 2).toUpperCase() || "CP"}
                  </div>
                )}
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-stone-900 max-w-[120px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                    {user.role || "customer"}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-stone-500" />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-stone-100 px-3 py-2">
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-stone-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                    >
                      <LayoutDashboard className="h-4 w-4 text-amber-700" />
                      Dashboard
                    </Link>
                    <Link
                      href={`${dashboardHref}/profile`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                    >
                      <UserIcon className="h-4 w-4 text-stone-500" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="md">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="md">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden space-y-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="border-t border-stone-100 pt-3 space-y-2">
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard ({user.role || "customer"})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 border-t border-stone-100 pt-3">
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Login
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
