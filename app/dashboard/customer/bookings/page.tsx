"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, Eye, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, Transaction } from "@/types";

export default function CustomerBookingsPage() {
  const [tab, setTab] = useState<"bookings" | "payments">("bookings");
  const [statusFilter, setStatusFilter] = useState("all");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const [bookRes, txRes] = await Promise.all([
        apiFetch<{ data: Booking[] }>(`/api/bookings/customer${qs}`, { auth: true }),
        apiFetch<{ data: Transaction[] }>("/api/payments/customer", { auth: true }),
      ]);
      setBookings(bookRes.data || []);
      setTransactions(txRes.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/bookings/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Booking request cancelled");
      setCancelTarget(null);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <AuthGuard allowedRoles={["customer", "admin", "manager"]}>
      <DashboardShell
        role="customer"
        title="My Bookings & Payments"
        subtitle="Track event progress, cancel pending requests, and complete payments after delivery."
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("bookings")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                tab === "bookings"
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("payments")}
              className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                tab === "payments"
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Payment History ({transactions.length})
            </button>
          </div>

          {tab === "bookings" && (
            <div className="w-48">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Preparation">Preparation</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </Select>
            </div>
          )}
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : tab === "bookings" ? (
          bookings.length === 0 ? (
            <EmptyState
              title="No Bookings Found"
              description="Submit a booking request from any catering package page to get started."
              action={
                <Link href="/packages">
                  <Button variant="primary">Explore Packages</Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                    <th className="px-5 py-3.5">Package & Code</th>
                    <th className="px-5 py-3.5">Event Date</th>
                    <th className="px-5 py-3.5">Guests</th>
                    <th className="px-5 py-3.5">Total Amount</th>
                    <th className="px-5 py-3.5">Booking Status</th>
                    <th className="px-5 py-3.5">Payment Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {bookings.map((b) => {
                    const awaitingPayment =
                      b.status === "Completed" && b.paymentStatus !== "Paid";
                    return (
                      <tr key={b._id} className="hover:bg-stone-50/60">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-stone-900">{b.packageName}</p>
                          <p className="text-xs text-stone-500">
                            {b.bookingCode} · {b.businessName}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-stone-600">
                          {formatDate(b.eventDate)}
                        </td>
                        <td className="px-5 py-4 text-stone-600">{b.guestCount}</td>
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
                                : awaitingPayment
                                ? "amber"
                                : "neutral"
                            }
                          >
                            {awaitingPayment ? "Awaiting Payment" : b.paymentStatus}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {b.status === "Pending" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50"
                                onClick={() => setCancelTarget(b)}
                              >
                                <XCircle className="h-4 w-4" />
                                Cancel
                              </Button>
                            )}
                            <Link href={`/dashboard/customer/bookings/${b._id}`}>
                              <Button
                                variant={awaitingPayment ? "primary" : "outline"}
                                size="sm"
                              >
                                {awaitingPayment ? (
                                  <>
                                    <CreditCard className="h-4 w-4" />
                                    Pay Now
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-4 w-4" />
                                    View
                                  </>
                                )}
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No Payment Transactions Yet"
            description="Payments appear here once you settle a completed catering booking."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Booking</th>
                  <th className="px-5 py-3.5">Caterer</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-stone-800">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/dashboard/customer/bookings/${tx.bookingId}`}
                        className="font-semibold text-amber-800 hover:underline"
                      >
                        {tx.bookingCode}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-stone-600">{tx.businessName}</td>
                    <td className="px-5 py-4 font-semibold text-stone-900">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-5 py-4 text-stone-600">{tx.paymentMethod}</td>
                    <td className="px-5 py-4">
                      <Badge tone={statusBadgeTone(tx.status)}>{tx.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-stone-500">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <ConfirmDialog
          open={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleConfirmCancel}
          title="Cancel Booking Request?"
          message={`Are you sure you want to cancel your pending request for "${cancelTarget?.packageName}" (${cancelTarget?.bookingCode})?`}
          confirmLabel="Yes, Cancel Request"
          destructive
          isLoading={cancelling}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
