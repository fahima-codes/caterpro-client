"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, UserProfile } from "@/types";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [managerId, setManagerId] = useState("all");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [eventDate, setEventDate] = useState("");
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<Booking | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [isFlagged, setIsFlagged] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: UserProfile[] }>("/api/users/admin/managers", { auth: true })
      .then((res) => setManagers(res.data || []))
      .catch(() => {});
  }, []);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (managerId !== "all") qs.set("managerId", managerId);
      if (status !== "all") qs.set("status", status);
      if (paymentStatus !== "all") qs.set("paymentStatus", paymentStatus);
      if (eventDate) qs.set("eventDate", eventDate);

      const res = await apiFetch<{ data: Booking[] }>(
        `/api/bookings/admin?${qs.toString()}`,
        { auth: true }
      );
      setBookings(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [search, managerId, status, paymentStatus, eventDate]);

  useEffect(() => {
    const t = setTimeout(loadBookings, 250);
    return () => clearTimeout(t);
  }, [loadBookings]);

  const openDetails = (b: Booking) => {
    setSelected(b);
    setAdminNote(b.adminNote || "");
    setIsFlagged(Boolean(b.isFlagged));
  };

  const handleSaveModeration = async (forceCancel = false) => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiFetch(`/api/bookings/${selected._id}/admin`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          isFlagged,
          adminNote: adminNote.trim(),
          forceCancel,
        }),
      });
      toast.success(
        forceCancel ? "Booking cancelled by admin" : "Booking audit notes saved"
      );
      setSelected(null);
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Manage All Platform Bookings"
        subtitle="Filter bookings across all customers and managers, verify payment status, and resolve flagged issues."
      >
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or code..."
              className="pl-10"
            />
          </div>
          <Select value={managerId} onChange={(e) => setManagerId(e.target.value)}>
            <option value="all">All Managers</option>
            {managers.map((m) => (
              <option key={m._id} value={m.resolvedId || m.id || m._id}>
                {m.businessName || m.name}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All Booking Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparation">Preparation</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </Select>
          <Select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
          >
            <option value="all">All Payment Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
          </Select>
          <Input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No Bookings Found"
            description="No bookings match the active filters."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Code & Customer</th>
                  <th className="px-5 py-3.5">Caterer & Package</th>
                  <th className="px-5 py-3.5">Event Date</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-stone-800">
                          {b.bookingCode}
                        </span>
                        {b.isFlagged && (
                          <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-stone-900">
                        {b.customerName}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-stone-900">{b.packageName}</p>
                      <p className="text-xs text-stone-500">{b.businessName}</p>
                    </td>
                    <td className="px-5 py-4 text-stone-600">
                      {formatDate(b.eventDate)}
                    </td>
                    <td className="px-5 py-4 font-semibold text-stone-900">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={statusBadgeTone(b.status)}>{b.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          b.paymentStatus === "Paid"
                            ? "emerald"
                            : b.status === "Completed"
                            ? "amber"
                            : "neutral"
                        }
                      >
                        {b.status === "Completed" && b.paymentStatus !== "Paid"
                          ? "Awaiting Payment"
                          : b.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDetails(b)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </Button>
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
          title={selected ? `Booking Audit: ${selected.bookingCode}` : "Audit Booking"}
          maxWidth="max-w-xl"
        >
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-1">
                <p>
                  <strong>Customer:</strong> {selected.customerName} ({selected.customerEmail})
                </p>
                <p>
                  <strong>Caterer:</strong> {selected.businessName} — {selected.packageName}
                </p>
                <p>
                  <strong>Event:</strong> {selected.eventType} on{" "}
                  {formatDate(selected.eventDate)} at {selected.eventLocation}
                </p>
                <p>
                  <strong>Amount:</strong> {selected.guestCount} guests ×{" "}
                  {formatCurrency(selected.pricePerPerson)} ={" "}
                  <strong className="text-amber-800">
                    {formatCurrency(selected.totalAmount)}
                  </strong>
                </p>
              </div>

              <label className="flex items-center gap-2 font-semibold text-red-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFlagged}
                  onChange={(e) => setIsFlagged(e.target.checked)}
                  className="h-4 w-4 accent-red-600"
                />
                Flag booking for review / suspected fraud
              </label>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-stone-600">
                  Admin Resolution / Audit Note
                </label>
                <Textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Document issue resolution or verification details..."
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                {selected.paymentStatus !== "Paid" && selected.status !== "Cancelled" && (
                  <Button
                    variant="destructive"
                    isLoading={saving}
                    onClick={() => handleSaveModeration(true)}
                  >
                    Force Cancel Booking
                  </Button>
                )}
                <Button
                  variant="primary"
                  isLoading={saving}
                  onClick={() => handleSaveModeration(false)}
                >
                  Save Audit Notes
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
