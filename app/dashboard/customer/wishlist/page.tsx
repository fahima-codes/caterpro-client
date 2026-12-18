"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PackageCard } from "@/components/packages/PackageCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { CateringPackage } from "@/types";

export default function CustomerWishlistPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = () => {
    setLoading(true);
    apiFetch<{ data: { packages: CateringPackage[] } }>("/api/wishlist", {
      auth: true,
    })
      .then((res) => setPackages(res.data?.packages || []))
      .catch(() => toast.error("Failed to load wishlist"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleToggle = async (packageId: string) => {
    try {
      await apiFetch(`/api/wishlist/${packageId}`, { method: "POST", auth: true });
      setPackages((prev) => prev.filter((p) => p._id !== packageId));
      toast.success("Removed from saved packages");
    } catch {
      toast.error("Failed to update wishlist");
    }
  };

  return (
    <AuthGuard allowedRoles={["customer", "admin", "manager"]}>
      <DashboardShell
        role="customer"
        title="Saved Catering Packages"
        subtitle="Your shortlisted catering options ready for booking."
      >
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <PackageCardSkeleton key={i} />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="Your Wishlist Is Empty"
            description="Tap the heart icon on any catering package to save it here for quick comparison."
            action={
              <Link href="/packages">
                <Button variant="primary">Explore Packages</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={pkg}
                isSaved
                onToggleSave={handleToggle}
              />
            ))}
          </div>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
