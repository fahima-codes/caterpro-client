"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { UserProfile } from "@/types";

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: UserProfile }>("/api/users/me", { auth: true })
      .then((res) => {
        const u = res.data;
        setProfile(u);
        setName(u.name || "");
        setImage(u.image || "");
        setPhone(u.phone || "");
        setAddress(u.address || "");
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch<{ data: UserProfile; message: string }>(
        "/api/users/me",
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({
            name: name.trim(),
            image: image.trim(),
            phone: phone.trim(),
            address: address.trim(),
          }),
        }
      );
      setProfile(res.data);
      toast.success(res.message || "Profile updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["customer", "admin", "manager"]}>
      <DashboardShell
        role="customer"
        title="Profile Settings"
        subtitle="Manage your personal details and event contact information."
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <form
            onSubmit={handleSave}
            className="max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Full Name *
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Email (Read-only)
                </label>
                <Input value={profile?.email || ""} disabled />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Contact Phone
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Profile Image URL
                </label>
                <Input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                Default Address / City
              </label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Gulshan, Dhaka"
              />
            </div>

            <Button type="submit" variant="primary" isLoading={saving}>
              <Save className="h-4 w-4" />
              Save Profile Changes
            </Button>
          </form>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
