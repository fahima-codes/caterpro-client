"use client";

import { useEffect, useState } from "react";
import { CreditCard, Eye } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, Transaction } from "@/types";

interface ManagerPaymentsData {
  transactions: Transaction[];
  awaitingPayment: Booking[];
  totalRevenueReceived: number;
  pendingPaymentAmount: number;
  successfulCount: number;
}

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  useEffect(() => {
    apiFetch<{ data: ManagerPaymentsData }>("/api/payments/manager", { auth: true })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Failed to load payment records")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Payment & Revenue Overview"
        subtitle="Track verified customer settlements and completed events awaiting payment. Payment status updates automatically upon backend Stripe verification."
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Total Revenue Received
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-950">
                  {formatCurrency(data?.totalRevenueReceived ?? 0)}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Successful Transactions
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-stone-900">
                  {data?.successfulCount ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Pending Customer Payments
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-950">
                  {formatCurrency(data?.pendingPaymentAmount ?? 0)}
                </p>
              </div>
            </div>

            {/* Completed Awaiting Payment */}
            {data?.awaitingPayment && data.awaitingPayment.length > 0 && (
              <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Completed Events Awaiting Payment ({data.awaitingPayment.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                        <th className="py-2 pr-4">Booking</th>
                        <th className="py-2 pr-4">Customer</th>
                        <th className="py-2 pr-4">Event Date</th>
                        <th className="py-2 pr-4">Amount Due</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.awaitingPayment.map((b) => (
                        <tr key={b._id}>
                          <td className="py-3 pr-4 font-medium text-stone-900">
                            {b.packageName} ({b.bookingCode})
                          </td>
                          <td className="py-3 pr-4 text-stone-600">{b.customerName}</td>
                          <td className="py-3 pr-4 text-stone-500">
                            {formatDate(b.eventDate)}
                          </td>
                          <td className="py-3 pr-4 font-bold text-amber-800">
                            {formatCurrency(b.totalAmount)}
                          </td>
                          <td className="py-3">
                            <Badge tone="amber">Awaiting Payment</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Transactions Table */}
            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                Transaction Records
              </h2>
              {!data?.transactions?.length ? (
                <EmptyState
                  icon={<CreditCard className="h-6 w-6" />}
                  title="No Transactions Yet"
                  description="Verified Stripe transactions for your completed catering events will appear here."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                        <th className="py-3 pr-4">Transaction ID</th>
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 pr-4">Method</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.transactions.map((tx) => (
                        <tr key={tx._id}>
                          <td className="py-3.5 pr-4 font-mono text-xs font-semibold">
                            {tx.transactionId}
                          </td>
                          <td className="py-3.5 pr-4 text-stone-800">
                            {tx.customerName}
                          </td>
                          <td className="py-3.5 pr-4 font-semibold text-stone-900">
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-3.5 pr-4 text-stone-600">
                            {tx.paymentMethod}
                          </td>
                          <td className="py-3.5 pr-4">
                            <Badge tone={statusBadgeTone(tx.status)}>{tx.status}</Badge>
                          </td>
                          <td className="py-3.5 pr-4 text-stone-500">
                            {formatDate(tx.paidAt || tx.createdAt)}
                          </td>
                          <td className="py-3.5 text-right">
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
            </section>
          </div>
        )}

        <Modal
          open={Boolean(selectedTx)}
          onClose={() => setSelectedTx(null)}
          title="Transaction Details"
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
                <span className="font-semibold">{selectedTx.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Amount</span>
                <span className="font-bold text-amber-800">
                  {formatCurrency(selectedTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Status</span>
                <Badge tone={statusBadgeTone(selectedTx.status)}>
                  {selectedTx.status}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Timestamp</span>
                <span>{formatDate(selectedTx.paidAt || selectedTx.createdAt)}</span>
              </div>
            </div>
          )}
        </Modal>
      </DashboardShell>
    </AuthGuard>
  );
}
