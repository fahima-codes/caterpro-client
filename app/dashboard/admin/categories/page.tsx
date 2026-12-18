"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { FALLBACK_FOOD_IMAGE } from "@/lib/utils";
import { Category } from "@/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [icon, setIcon] = useState("UtensilsCrossed");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: Category[] }>("/api/categories");
      setCategories(res.data || []);
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = (cat: Category | null) => {
    setEditing(cat);
    if (cat) {
      setName(cat.name);
      setDescription(cat.description);
      setImage(cat.image);
      setIcon(cat.icon || "UtensilsCrossed");
    } else {
      setName("");
      setDescription("");
      setImage(FALLBACK_FOOD_IMAGE);
      setIcon("UtensilsCrossed");
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        icon: icon.trim(),
      };
      if (editing) {
        await apiFetch(`/api/categories/${editing._id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Category updated successfully");
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Category created successfully");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Category deleted successfully");
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage Catering Categories"
        subtitle="Create, update, and organize service categories displayed across the marketplace."
        actions={
          <Button variant="primary" onClick={() => openModal(null)}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No Categories Yet"
            description="Create catering service categories such as Wedding Catering, Corporate Catering, or Outdoor Events."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
              >
                <div className="relative aspect-[16/9] w-full bg-stone-100">
                  <Image
                    src={cat.image || FALLBACK_FOOD_IMAGE}
                    alt={cat.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-stone-900">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-semibold text-amber-800">
                      {cat.packageCount ?? 0} packages
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-stone-600 flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-4 flex gap-2 border-t border-stone-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openModal(cat)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteTarget(cat)}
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

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "Edit Category" : "Create Category"}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Category Name *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wedding Catering"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Description *
              </label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Cover Image URL *
              </label>
              <Input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Icon Name
              </label>
              <Input
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="UtensilsCrossed"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={saving}>
                {editing ? "Save Changes" : "Create Category"}
              </Button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          title="Delete Category?"
          message={`Delete "${deleteTarget?.name}"? Categories with active packages cannot be deleted until reassigned.`}
          confirmLabel="Delete Category"
          destructive
          isLoading={deleting}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
