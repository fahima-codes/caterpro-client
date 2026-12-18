"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { UserProfile } from "@/types";

export default function ManagerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessImage, setBusinessImage] = useState("");

  useEffect(() => {
    apiFetch<{ data: UserProfile }>("/api/users/me", { auth: true })
      .then((res) => {
        const u = res.data;
        setEmail(u.email || "");
        setName(u.name || "");
        setImage(u.image || "");
        setPhone(u.phone || "");
        setAddress(u.address || "");
        setBusinessName(u.businessName || "");
        setBusinessDescription(u.businessDescription || "");
        setBusinessImage(u.businessImage || "");
      })
      .catch(() => toast.error("Failed to load business profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          address: address.trim(),
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          businessImage: businessImage.trim(),
        }),
      });
      toast.success(res.message || "Business profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Business & Personal Profile"
        subtitle="Update your catering studio details shown to customers on every package page."
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <form
            onSubmit={handleSave}
            className="max-w-3xl rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-stone-900 border-b border-stone-100 pb-3">
              Catering Business Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Business Name *
                </label>
                <Input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Business Contact Number
                </label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Business Description
              </label>
              <Textarea
                rows={3}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Business Address
                </label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Business Cover Image URL
                </label>
                <Input
                  type="url"
                  value={businessImage}
                  onChange={(e) => setBusinessImage(e.target.value)}
                />
              </div>
            </div>

            <h2 className="font-display text-lg font-bold text-stone-900 border-b border-stone-100 pb-3 pt-4">
              Manager Account Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Manager Name *
                </label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Email (Read-only)
                </label>
                <Input value={email} disabled />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Avatar URL
                </label>
                <Input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>
            </div>

            <Button type="submit" variant="primary" isLoading={saving}>
              <Save className="h-4 w-4" />
              Save Business Profile
            </Button>
          </form>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
