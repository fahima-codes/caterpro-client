"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PackageCard } from "@/components/packages/PackageCard";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { PackageCardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { Category, CateringPackage } from "@/types";

export default function CustomerExplorePackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Category[] }>("/api/categories"),
      apiFetch<{ data: { packageIds: string[] } }>("/api/wishlist", { auth: true }),
    ])
      .then(([catRes, wishRes]) => {
        setCategories(catRes.data || []);
        setSavedIds(new Set(wishRes.data?.packageIds || []));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ limit: "24" });
    if (search.trim()) qs.set("search", search.trim());
    if (category !== "all") qs.set("category", category);

    apiFetch<{ data: CateringPackage[] }>(`/api/packages?${qs.toString()}`)
      .then((res) => setPackages(res.data || []))
      .catch(() => toast.error("Failed to fetch catering packages"))
      .finally(() => setLoading(false));
  }, [search, category]);

  const handleToggleSave = async (packageId: string) => {
    try {
      const res = await apiFetch<{ saved: boolean; message: string }>(
        `/api/wishlist/${packageId}`,
        { method: "POST", auth: true }
      );
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (res.saved) next.add(packageId);
        else next.delete(packageId);
        return next;
      });
      toast.success(res.message);
    } catch {
      toast.error("Could not update wishlist");
    }
  };

  return (
    <AuthGuard allowedRoles={["customer", "admin", "manager"]}>
      <DashboardShell
        role="customer"
        title="Explore Catering Packages"
        subtitle="Browse curated menus and click any package to view dishes and submit a booking request."
      >
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packages..."
              className="pl-10"
            />
          </div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <PackageCardSkeleton key={i} />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            title="No Packages Found"
            description="Adjust your search term or category filter to discover available catering packages."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={pkg}
                isSaved={savedIds.has(pkg._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
