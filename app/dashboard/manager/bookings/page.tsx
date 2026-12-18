"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking } from "@/types";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiFetch<{ data: Booking[] }>(`/api/bookings/manager${qs}`, {
        auth: true,
      });
      setBookings(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load booking requests");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleDecision = async (
    booking: Booking,
    decision: "accept" | "reject",
    reason?: string
  ) => {
    setProcessingId(booking._id);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/bookings/${booking._id}/decision`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ decision, rejectionReason: reason }),
        }
      );
      toast.success(res.message);
      setRejectTarget(null);
      setRejectionReason("");
      loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update request");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Manage Booking Requests"
        subtitle="Review incoming customer requests, inspect selected package menus, and accept or reject based on availability."
        actions={
          <div className="w-48">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Requests</option>
              <option value="Pending">Pending Review</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Rejected">Rejected</option>
              <option value="Completed">Completed</option>
            </Select>
          </div>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No Booking Requests Found"
            description="Customer booking requests for your catering packages will appear here."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Event & Location</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Guests</th>
                  <th className="px-5 py-3.5">Package & Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-stone-900">{b.customerName}</p>
                      <p className="text-xs text-stone-500">{b.customerEmail}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-stone-800">{b.eventType}</p>
                      <p className="text-xs text-stone-500 max-w-[200px] truncate">
                        {b.eventLocation}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-stone-600">
                      {formatDate(b.eventDate)}
                    </td>
                    <td className="px-5 py-4 text-stone-700 font-medium">
                      {b.guestCount}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-stone-900">{b.packageName}</p>
                      <p className="text-xs font-bold text-amber-800">
                        {formatCurrency(b.totalAmount)} ({formatCurrency(b.pricePerPerson)}/guest)
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={statusBadgeTone(b.status)}>{b.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(b)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        {b.status === "Pending" && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              isLoading={processingId === b._id}
                              onClick={() => handleDecision(b, "accept")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={processingId === b._id}
                              onClick={() => setRejectTarget(b)}
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Booking Full Details Modal */}
        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected ? `Booking ${selected.bookingCode}` : "Booking Details"}
          description={selected ? `${selected.packageName} · Fixed Rate ${formatCurrency(selected.pricePerPerson)}/guest` : undefined}
          maxWidth="max-w-2xl"
        >
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-stone-200 bg-[#FAF8F5] p-4">
                <div>
                  <span className="text-xs text-stone-400">Customer</span>
                  <p className="font-bold text-stone-900">{selected.customerName}</p>
                  <p className="text-xs text-stone-600">{selected.customerEmail}</p>
                  {selected.customerPhone && (
                    <p className="text-xs text-stone-600">{selected.customerPhone}</p>
                  )}
                </div>
                <div>
                  <span className="text-xs text-stone-400">Event Info</span>
                  <p className="font-bold text-stone-900">
                    {selected.eventType} · {formatDate(selected.eventDate)}
                  </p>
                  <p className="text-xs text-stone-600">{selected.eventLocation}</p>
                  <p className="text-xs font-semibold text-amber-800 mt-1">
                    {selected.guestCount} guests → Total {formatCurrency(selected.totalAmount)}
                  </p>
                </div>
              </div>

              {selected.specialInstructions && (
                <div className="rounded-xl border border-stone-200 bg-white p-3.5 text-xs text-stone-700">
                  <strong>Special Instructions:</strong> {selected.specialInstructions}
                </div>
              )}

              <div>
                <h4 className="font-bold text-stone-900 mb-2">
                  Included Menu Items ({selected.menuSnapshot.length})
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selected.menuSnapshot.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-stone-200 bg-white p-3 text-xs"
                    >
                      <p className="font-bold text-stone-900">{m.name}</p>
                      <p className="text-[11px] text-amber-800">{m.category}</p>
                      <p className="mt-1 text-stone-600">{m.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Reject Reason Modal */}
        <Modal
          open={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          title="Reject Booking Request"
          description="Optionally provide a reason for unavailability."
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Input
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Fully booked on this date"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                isLoading={processingId === rejectTarget?._id}
                onClick={() =>
                  rejectTarget && handleDecision(rejectTarget, "reject", rejectionReason)
                }
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
