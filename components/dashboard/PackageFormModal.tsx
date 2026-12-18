"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Category, CateringPackage, MenuItem } from "@/types";
import { Button } from "../ui/button";
import { Input, Select, Textarea } from "../ui/input";
import { Modal } from "../ui/modal";

const EMPTY_MENU_ITEM = (): MenuItem => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: "",
  description: "",
  category: "Main Course",
  image: "",
});

export function PackageFormModal({
  open,
  onClose,
  categories,
  editingPackage,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  editingPackage: CateringPackage | null;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrls, setImageUrls] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState("");
  const [minGuests, setMinGuests] = useState("25");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([EMPTY_MENU_ITEM()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingPackage) {
      setName(editingPackage.name);
      setDescription(editingPackage.description);
      setCategoryId(editingPackage.categoryId);
      setImageUrls(editingPackage.images.join("\n"));
      setPricePerPerson(String(editingPackage.pricePerPerson));
      setMinGuests(String(editingPackage.minGuests));
      setAdditionalInfo(editingPackage.additionalInfo || "");
      setIsAvailable(editingPackage.isAvailable);
      setIsFeatured(editingPackage.isFeatured);
      setMenuItems(
        editingPackage.menuItems?.length
          ? editingPackage.menuItems
          : [EMPTY_MENU_ITEM()]
      );
    } else {
      setName("");
      setDescription("");
      setCategoryId(categories[0]?._id || "");
      setImageUrls(
        "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80"
      );
      setPricePerPerson("");
      setMinGuests("25");
      setAdditionalInfo("");
      setIsAvailable(true);
      setIsFeatured(false);
      setMenuItems([EMPTY_MENU_ITEM()]);
    }
  }, [editingPackage, categories, open]);

  const updateMenuItem = (idx: number, patch: Partial<MenuItem>) => {
    setMenuItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleAddMenuItem = () => {
    setMenuItems((prev) => [...prev, EMPTY_MENU_ITEM()]);
  };

  const handleRemoveMenuItem = (idx: number) => {
    if (menuItems.length <= 1) {
      toast.error("A package must include at least one menu item");
      return;
    }
    setMenuItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const parsedImages = imageUrls
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsedImages.length === 0) {
      toast.error("Provide at least one valid package image URL");
      return;
    }

    const cleanedMenu = menuItems.map((m) => ({
      id: m.id,
      name: m.name.trim(),
      description: m.description.trim(),
      category: m.category,
      image: m.image?.trim() || undefined,
    }));

    if (cleanedMenu.some((m) => m.name.length < 2 || m.description.length < 3)) {
      toast.error("Please complete the name and description for every menu item");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        images: parsedImages,
        pricePerPerson: Number(pricePerPerson),
        minGuests: Number(minGuests),
        additionalInfo: additionalInfo.trim(),
        isAvailable,
        isFeatured,
        menuItems: cleanedMenu,
      };

      if (editingPackage) {
        await apiFetch(`/api/packages/${editingPackage._id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Catering package updated successfully");
      } else {
        await apiFetch("/api/packages", {
          method: "POST",
          auth: true,
          body: JSON.stringify(payload),
        });
        toast.success("Catering package created successfully");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save package");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingPackage ? "Edit Catering Package" : "Create Catering Package"}
      description="Define fixed per-person pricing and build the package's included food menu."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
              Package Name *
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Grand Heritage Wedding Banquet"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
              Catering Category *
            </label>
            <Select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
            Package Description *
          </label>
          <Textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe culinary highlights, service staff, and ideal event fit..."
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
              Price Per Person (BDT) *
            </label>
            <Input
              type="number"
              min={1}
              value={pricePerPerson}
              onChange={(e) => setPricePerPerson(e.target.value)}
              placeholder="500"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
              Minimum Guest Count *
            </label>
            <Input
              type="number"
              min={1}
              value={minGuests}
              onChange={(e) => setMinGuests(e.target.value)}
              placeholder="50"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
            Package Image URLs * (one per line)
          </label>
          <Textarea
            rows={2}
            value={imageUrls}
            onChange={(e) => setImageUrls(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
            Additional Information (Optional)
          </label>
          <Input
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Includes chafing dishes, service staff, and 4-hour setup"
          />
        </div>

        <div className="flex flex-wrap gap-6 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm">
          <label className="inline-flex items-center gap-2 font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-amber-700"
            />
            Available for Booking
          </label>
          <label className="inline-flex items-center gap-2 font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-amber-700"
            />
            Featured Package
          </label>
        </div>

        {/* Inline Menu Items Builder */}
        <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-base font-bold text-stone-900">
                Included Menu Items ({menuItems.length})
              </h4>
              <p className="text-xs text-stone-500">
                Saved directly inside this catering package.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleAddMenuItem}>
              <Plus className="h-4 w-4" />
              Add Dish
            </Button>
          </div>

          <div className="space-y-3">
            {menuItems.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Dish #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMenuItem(idx)}
                    className="text-xs font-semibold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    value={item.name}
                    onChange={(e) => updateMenuItem(idx, { name: e.target.value })}
                    placeholder="Dish name (e.g. Shahi Kacchi Biryani)"
                    required
                  />
                  <Select
                    value={item.category}
                    onChange={(e) =>
                      updateMenuItem(idx, {
                        category: e.target.value as MenuItem["category"],
                      })
                    }
                  >
                    <option value="Appetizer">Appetizer</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Side Dish">Side Dish</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverage">Beverage</option>
                  </Select>
                </div>

                <Input
                  value={item.description}
                  onChange={(e) =>
                    updateMenuItem(idx, { description: e.target.value })
                  }
                  placeholder="Short description of ingredients or preparation..."
                  required
                />

                <Input
                  type="url"
                  value={item.image || ""}
                  onChange={(e) => updateMenuItem(idx, { image: e.target.value })}
                  placeholder="Optional dish image URL (https://...)"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            {editingPackage ? "Save Changes" : "Publish Package"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
