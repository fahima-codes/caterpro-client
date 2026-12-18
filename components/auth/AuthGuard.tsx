"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { UserRole } from "@/types";

export function AuthGuard({
  allowedRoles,
  children,
}: {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const user = session?.user as
    | { id: string; role?: UserRole; name: string; email: string }
    | undefined;
  const role: UserRole =
    user?.role === "admin" || user?.role === "manager" ? user.role : "customer";

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
      router.replace("/unauthorized");
    }
  }, [isPending, user, role, allowedRoles, router, pathname]);

  if (isPending) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <DashboardSkeleton />
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return null;
  }

  return <>{children}</>;
}
