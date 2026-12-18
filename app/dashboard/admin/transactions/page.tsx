"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, Transaction } from "@/types";

interface AdminTransactionsPayload {
  transactions: Transaction[];
  awaitingPaymentBookings: Booking[];
}

export default function AdminTransactionsPage() {
  const [data, setData] = useState<AdminTransactionsPayload | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await apiFetch<{ data: AdminTransactionsPayload }>(
        `/api/payments/admin${qs}`,
        { auth: true }
      );
      setData(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const paidTotal = (data?.transactions || [])
    .filter((t) => t.status === "Paid")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Platform Payment Transactions"
        subtitle="Monitor Stripe payments across all bookings and identify completed events with pending customer settlement."
        actions={
          <div className="w-48">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="Paid">Paid (Successful)</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </Select>
          </div>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Verified Platform Revenue
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-950">
                  {formatCurrency(paidTotal)}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Matching Transactions
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-stone-900">
                  {data?.transactions.length ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Completed & Awaiting Payment
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-950">
                  {data?.awaitingPaymentBookings.length ?? 0} booking(s)
                </p>
              </div>
            </div>

            {!data?.transactions.length ? (
              <EmptyState
                icon={<CreditCard className="h-6 w-6" />}
                title="No Transactions Recorded"
                description="Stripe payment transactions will appear here once customers settle completed bookings."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                      <th className="px-5 py-3.5">Transaction ID</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Catering Business</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Method</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.transactions.map((tx) => (
                      <tr key={tx._id} className="hover:bg-stone-50/60">
                        <td className="px-5 py-4 font-mono text-xs font-semibold">
                          {tx.transactionId}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-stone-900">{tx.customerName}</p>
                          <p className="text-xs text-stone-500">{tx.customerEmail}</p>
                        </td>
                        <td className="px-5 py-4 text-stone-700">{tx.businessName}</td>
                        <td className="px-5 py-4 font-semibold text-stone-900">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="px-5 py-4 text-stone-600">{tx.paymentMethod}</td>
                        <td className="px-5 py-4">
                          <Badge tone={statusBadgeTone(tx.status)}>{tx.status}</Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedTx(tx)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <Modal
          open={Boolean(selectedTx)}
          onClose={() => setSelectedTx(null)}
          title="Transaction Audit"
          maxWidth="max-w-md"
        >
          {selectedTx && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Transaction ID</span>
                <span className="font-mono font-semibold">{selectedTx.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Booking Code</span>
                <span className="font-semibold">{selectedTx.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Customer</span>
                <span>{selectedTx.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Catering Partner</span>
                <span>{selectedTx.businessName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Amount</span>
                <span className="font-bold text-amber-800">
                  {formatCurrency(selectedTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Status</span>
                <Badge tone={statusBadgeTone(selectedTx.status)}>{selectedTx.status}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Date</span>
                <span>{formatDate(selectedTx.paidAt || selectedTx.createdAt)}</span>
              </div>
            </div>
          )}
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
