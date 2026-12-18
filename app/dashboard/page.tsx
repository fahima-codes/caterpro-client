"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    const user = session?.user as { role?: string } | undefined;
    if (!user) {
      router.replace("/login?redirect=/dashboard");
      return;
    }
    if (user.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (user.role === "manager") {
      router.replace("/dashboard/manager");
    } else {
      router.replace("/dashboard/customer");
    }
  }, [session, isPending, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <DashboardSkeleton />
    </div>
  );
}
