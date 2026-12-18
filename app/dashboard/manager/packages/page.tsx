"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Edit3, Eye, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PackageFormModal } from "@/components/dashboard/PackageFormModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { FALLBACK_FOOD_IMAGE, formatCurrency } from "@/lib/utils";
import { Category, CateringPackage } from "@/types";

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [menuPreview, setMenuPreview] = useState<CateringPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, catRes] = await Promise.all([
        apiFetch<{ data: CateringPackage[] }>("/api/packages/manager/mine", {
          auth: true,
        }),
        apiFetch<{ data: Category[] }>("/api/categories"),
      ]);
      setPackages(pkgRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load packages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Manage Catering Packages"
        subtitle="Create packages with embedded course menus, adjust pricing, or update availability."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Create New Package
          </Button>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : packages.length === 0 ? (
          <EmptyState
            title="No Packages Published Yet"
            description="Create your first catering package with included menu items to start receiving customer bookings."
            action={
              <Button
                variant="primary"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Create First Package
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
              >
                <div className="relative aspect-[16/10] w-full bg-stone-100">
                  <Image
                    src={pkg.images?.[0] || FALLBACK_FOOD_IMAGE}
                    alt={pkg.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-2">
                    <Badge tone={pkg.isAvailable ? "emerald" : "red"}>
                      {pkg.isAvailable ? "Available" : "Paused"}
                    </Badge>
                    {pkg.isHiddenByAdmin && (
                      <Badge tone="red">Hidden by Admin</Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-semibold text-amber-800">
                    {pkg.categoryName}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-stone-900">
                    {pkg.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-stone-600 line-clamp-2 flex-1">
                    {pkg.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                    <span className="text-sm font-bold text-stone-900">
                      {formatCurrency(pkg.pricePerPerson)} / guest
                    </span>
                    <span className="inline-flex items-center gap-1 text-stone-500">
                      <Users className="h-3.5 w-3.5" />
                      Min {pkg.minGuests}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setMenuPreview(pkg)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Menu ({pkg.menuItems.length})
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(pkg);
                        setFormOpen(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteTarget(pkg)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <PackageFormModal
          open={formOpen}
          onClose={() => setFormOpen(false)}
          categories={categories}
          editingPackage={editing}
          onSaved={loadData}
        />

        <Modal
          open={Boolean(menuPreview)}
          onClose={() => setMenuPreview(null)}
          title={menuPreview ? `Menu: ${menuPreview.name}` : "Package Menu"}
          maxWidth="max-w-xl"
        >
          <div className="space-y-3">
            {menuPreview?.menuItems.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-stone-900">{m.name}</span>
                  <Badge tone="neutral">{m.category}</Badge>
                </div>
                <p className="mt-1 text-xs text-stone-600">{m.description}</p>
              </div>
            ))}
          </div>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Catering Package?"
          message={`Remove "${deleteTarget?.name}"? If this package has existing bookings, it will be archived safely so historical booking records remain intact.`}
          confirmLabel="Delete Package"
          destructive
          isLoading={deleting}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
