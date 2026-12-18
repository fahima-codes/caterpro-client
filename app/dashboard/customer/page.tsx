"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking } from "@/types";

interface CustomerAnalytics {
  summary: {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
    awaitingPaymentCount: number;
  };
  recentBookings: Booking[];
}

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: CustomerAnalytics }>("/api/analytics/customer", { auth: true })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Failed to load dashboard")
      )
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary;

  return (
    <AuthGuard allowedRoles={["customer", "admin", "manager"]}>
      <DashboardShell
        role="customer"
        title="Customer Dashboard"
        subtitle="Track your catering requests, event preparation milestones, and completed payments."
        actions={
          <Link href="/dashboard/customer/packages">
            <Button variant="primary">Explore Packages</Button>
          </Link>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[
                {
                  label: "Total Bookings",
                  value: summary?.totalBookings ?? 0,
                  icon: CalendarClock,
                  tone: "text-stone-900",
                },
                {
                  label: "Pending Requests",
                  value: summary?.pendingRequests ?? 0,
                  icon: Clock,
                  tone: "text-amber-700",
                },
                {
                  label: "Confirmed Bookings",
                  value: summary?.confirmedBookings ?? 0,
                  icon: UtensilsCrossed,
                  tone: "text-sky-700",
                },
                {
                  label: "Completed Events",
                  value: summary?.completedEvents ?? 0,
                  icon: CheckCircle2,
                  tone: "text-emerald-700",
                },
                {
                  label: "Total Amount Paid",
                  value: formatCurrency(summary?.totalAmountPaid ?? 0),
                  icon: CreditCard,
                  tone: "text-amber-800",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        {stat.label}
                      </span>
                      <Icon className="h-4 w-4 text-amber-700" />
                    </div>
                    <p className={`mt-3 font-display text-2xl font-bold ${stat.tone}`}>
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {summary && summary.awaitingPaymentCount > 0 && (
              <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-amber-950">
                    {summary.awaitingPaymentCount} Completed Event
                    {summary.awaitingPaymentCount > 1 ? "s" : ""} Awaiting Payment
                  </p>
                  <p className="text-xs text-amber-800">
                    Your catering service has been completed. Please settle your
                    booking securely online.
                  </p>
                </div>
                <Link href="/dashboard/customer/bookings">
                  <Button variant="primary" size="sm">
                    Pay Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}

            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="font-display text-xl font-bold text-stone-900">
                  Recent Bookings
                </h2>
                <Link
                  href="/dashboard/customer/bookings"
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  View All Bookings →
                </Link>
              </div>

              {!data?.recentBookings?.length ? (
                <div className="mt-6">
                  <EmptyState
                    title="No Catering Bookings Yet"
                    description="Explore our curated catering packages and submit your first event booking request."
                    action={
                      <Link href="/packages">
                        <Button variant="primary">Browse Packages</Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500">
                        <th className="py-3 pr-4">Package</th>
                        <th className="py-3 pr-4">Event Date</th>
                        <th className="py-3 pr-4">Guests</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3 pr-4">Booking Status</th>
                        <th className="py-3 pr-4">Payment</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.recentBookings.map((b) => (
                        <tr key={b._id} className="hover:bg-stone-50/70">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-stone-900">{b.packageName}</p>
                            <p className="text-xs text-stone-500">{b.bookingCode}</p>
                          </td>
                          <td className="py-3.5 pr-4 text-stone-600">
                            {formatDate(b.eventDate)}
                          </td>
                          <td className="py-3.5 pr-4 text-stone-600">{b.guestCount}</td>
                          <td className="py-3.5 pr-4 font-semibold text-stone-900">
                            {formatCurrency(b.totalAmount)}
                          </td>
                          <td className="py-3.5 pr-4">
                            <Badge tone={statusBadgeTone(b.status)}>{b.status}</Badge>
                          </td>
                          <td className="py-3.5 pr-4">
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
                          <td className="py-3.5 text-right">
                            <Link href={`/dashboard/customer/bookings/${b._id}`}>
                              <Button variant="outline" size="sm">
                                Details
                              </Button>
                            </Link>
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
      </DashboardShell>
    </AuthGuard>
  );
}
