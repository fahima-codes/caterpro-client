"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Category, CateringPackage } from "@/types";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [visibility, setVisibility] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<CateringPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Category[] }>("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category !== "all") qs.set("category", category);
      if (visibility !== "all") qs.set("visibility", visibility);

      const res = await apiFetch<{ data: CateringPackage[] }>(
        `/api/packages/admin/all?${qs.toString()}`,
        { auth: true }
      );
      setPackages(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load packages");
    } finally {
      setLoading(false);
    }
  }, [search, category, visibility]);

  useEffect(() => {
    const t = setTimeout(loadPackages, 250);
    return () => clearTimeout(t);
  }, [loadPackages]);

  const handleToggleHidden = async (pkg: CateringPackage) => {
    try {
      await apiFetch(`/api/packages/${pkg._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isHiddenByAdmin: !pkg.isHiddenByAdmin }),
      });
      toast.success(
        pkg.isHiddenByAdmin ? "Package restored to public catalog" : "Package hidden from public catalog"
      );
      loadPackages();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleToggleFeatured = async (pkg: CateringPackage) => {
    try {
      await apiFetch(`/api/packages/${pkg._id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isFeatured: !pkg.isFeatured }),
      });
      toast.success(pkg.isFeatured ? "Removed from Featured" : "Marked as Featured");
      loadPackages();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/packages/${deleteTarget._id}`,
        { method: "DELETE", auth: true }
      );
      toast.success(res.message);
      setDeleteTarget(null);
      loadPackages();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage All Catering Packages"
        subtitle="Audit packages across all catering businesses, feature top menus, or hide/remove misleading listings."
      >
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search package or business..."
              className="pl-10"
            />
          </div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            <option value="all">All Visibility</option>
            <option value="visible">Publicly Visible</option>
            <option value="hidden">Hidden by Admin</option>
          </Select>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No Packages Found"
            description="Adjust search or visibility filters to view platform packages."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Caterer</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price / Guest</th>
                  <th className="px-5 py-3.5">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {packages.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-stone-900">{pkg.name}</p>
                      <p className="text-xs text-stone-500">
                        {pkg.menuItems.length} menu items · Min {pkg.minGuests} guests
                      </p>
                    </td>
                    <td className="px-5 py-4 text-stone-700">{pkg.businessName}</td>
                    <td className="px-5 py-4">
                      <Badge tone="neutral">{pkg.categoryName}</Badge>
                    </td>
                    <td className="px-5 py-4 font-semibold text-stone-900">
                      {formatCurrency(pkg.pricePerPerson)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={pkg.isHiddenByAdmin ? "red" : "emerald"}>
                          {pkg.isHiddenByAdmin ? "Hidden" : "Visible"}
                        </Badge>
                        {pkg.isFeatured && <Badge tone="amber">Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(pkg)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleFeatured(pkg)}
                          title="Toggle Featured"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              pkg.isFeatured ? "fill-amber-500 text-amber-500" : ""
                            }`}
                          />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleHidden(pkg)}
                          title={pkg.isHiddenByAdmin ? "Restore visibility" : "Hide package"}
                        >
                          {pkg.isHiddenByAdmin ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-amber-700" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(pkg)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.name || "Package Details"}
          description={selected ? `${selected.businessName} · ${selected.categoryName}` : undefined}
          maxWidth="max-w-2xl"
        >
          {selected && (
            <div className="space-y-4 text-sm">
              <p className="text-stone-600">{selected.description}</p>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F5] p-3.5 text-xs">
                <div>
                  <span className="text-stone-400">Price Per Person</span>
                  <p className="font-bold text-amber-800">
                    {formatCurrency(selected.pricePerPerson)}
                  </p>
                </div>
                <div>
                  <span className="text-stone-400">Minimum Guests</span>
                  <p className="font-bold text-stone-900">{selected.minGuests}</p>
                </div>
              </div>
              <div>
                <h4 className="font-bold text-stone-900 mb-2">Included Menu Items</h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selected.menuItems.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-stone-200 p-3 text-xs"
                    >
                      <p className="font-bold text-stone-900">
                        {m.name} ({m.category})
                      </p>
                      <p className="mt-1 text-stone-600">{m.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Remove Package?"
          message={`Remove "${deleteTarget?.name}" from the platform? Packages with historical bookings are archived safely.`}
          confirmLabel="Remove Package"
          destructive
          isLoading={deleting}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
