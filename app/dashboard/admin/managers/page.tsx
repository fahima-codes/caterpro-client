"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Eye, ShieldCheck, ShieldOff, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, CateringPackage, UserProfile } from "@/types";

interface ManagerDetailsPayload {
  manager: UserProfile;
  packages: CateringPackage[];
  bookings: Booking[];
}

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [addOpen, setAddOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [authorizing, setAuthorizing] = useState(false);

  const [details, setDetails] = useState<ManagerDetailsPayload | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: UserProfile[] }>("/api/users/admin/managers", {
        auth: true,
      });
      setManagers(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load managers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadManagers();
  }, [loadManagers]);

  const handleAuthorizeManager = async (e: FormEvent) => {
    e.preventDefault();
    setAuthorizing(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/users/admin/managers", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          email: email.trim(),
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
        }),
      });
      toast.success(res.message);
      setAddOpen(false);
      setEmail("");
      setBusinessName("");
      setBusinessDescription("");
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authorization failed");
    } finally {
      setAuthorizing(false);
    }
  };

  const handleToggleStatus = async (m: UserProfile) => {
    const id = m.resolvedId || m.id || m._id;
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/users/admin/managers/${id}/status`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ isActive: m.isActive === false }),
        }
      );
      toast.success(res.message);
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update manager status");
    }
  };

  const handleViewDetails = async (m: UserProfile) => {
    const id = m.resolvedId || m.id || m._id;
    try {
      const res = await apiFetch<{ data: ManagerDetailsPayload }>(
        `/api/users/admin/managers/${id}`,
        { auth: true }
      );
      setDetails(res.data);
      setDetailsOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load manager details");
    }
  };

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage Catering Managers"
        subtitle="Authorize new catering partners, inspect their packages & bookings, and control account status."
        actions={
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Authorize Catering Manager
          </Button>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : managers.length === 0 ? (
          <EmptyState
            title="No Catering Managers Registered"
            description="Authorize an existing registered user by email to onboard them as a Catering Manager."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Manager & Business</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Packages</th>
                  <th className="px-5 py-3.5">Bookings</th>
                  <th className="px-5 py-3.5">Revenue</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {managers.map((m) => (
                  <tr key={m._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-stone-900">
                        {m.businessName || `${m.name} Catering`}
                      </p>
                      <p className="text-xs text-stone-500">{m.name}</p>
                    </td>
                    <td className="px-5 py-4 text-stone-600">{m.email}</td>
                    <td className="px-5 py-4 font-semibold">{m.packageCount ?? 0}</td>
                    <td className="px-5 py-4 font-semibold">{m.bookingCount ?? 0}</td>
                    <td className="px-5 py-4 font-semibold text-amber-800">
                      {formatCurrency(m.totalRevenue ?? 0)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={m.isActive !== false ? "emerald" : "red"}>
                        {m.isActive !== false ? "Active" : "Deactivated"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(m)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          variant={m.isActive !== false ? "ghost" : "primary"}
                          size="sm"
                          className={m.isActive !== false ? "text-red-600" : ""}
                          onClick={() => handleToggleStatus(m)}
                        >
                          {m.isActive !== false ? (
                            <>
                              <ShieldOff className="h-3.5 w-3.5" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Activate
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Authorize Manager Modal */}
        <Modal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Authorize Catering Manager"
          description="Promote an existing registered user account to Catering Manager."
        >
          <form onSubmit={handleAuthorizeManager} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Registered User Email *
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Catering Business Name
              </label>
              <Input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Royal Spice Catering"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                Business Description
              </label>
              <Textarea
                rows={3}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Specialties, regions served, years of experience..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={authorizing}>
                Authorize Partner
              </Button>
            </div>
          </form>
        </Modal>

        {/* Manager Details Modal */}
        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title={details?.manager.businessName || details?.manager.name || "Manager Details"}
          maxWidth="max-w-2xl"
        >
          {details && (
            <div className="space-y-5 text-sm">
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-1">
                <p className="font-bold text-stone-900">{details.manager.name}</p>
                <p className="text-xs text-stone-600">{details.manager.email}</p>
                {details.manager.phone && (
                  <p className="text-xs text-stone-600">{details.manager.phone}</p>
                )}
              </div>

              <div>
                <h4 className="font-bold text-stone-900 mb-2">
                  Published Packages ({details.packages.length})
                </h4>
                {details.packages.length === 0 ? (
                  <p className="text-xs text-stone-500">No packages published.</p>
                ) : (
                  <div className="space-y-2">
                    {details.packages.map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-stone-900">{p.name}</span>
                        <span className="font-bold text-amber-800">
                          {formatCurrency(p.pricePerPerson)}/guest
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold text-stone-900 mb-2">
                  Associated Bookings ({details.bookings.length})
                </h4>
                {details.bookings.length === 0 ? (
                  <p className="text-xs text-stone-500">No bookings yet.</p>
                ) : (
                  <div className="space-y-2">
                    {details.bookings.slice(0, 6).map((b) => (
                      <div
                        key={b._id}
                        className="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-2 text-xs"
                      >
                        <span>
                          {b.bookingCode} · {b.customerName} ({formatDate(b.eventDate)})
                        </span>
                        <span className="font-semibold">
                          {b.status} · {formatCurrency(b.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
