"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/dashboard/AnalyticsCharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking } from "@/types";

interface ManagerAnalytics {
  summary: {
    totalPackages: number;
    totalBookingRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
    completedAwaitingPaymentCount: number;
    completedAwaitingPaymentAmount: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; transactions: number }[];
  popularPackages: {
    _id: string;
    packageName: string;
    bookings: number;
    totalRevenue: number;
  }[];
  recentRequests: Booking[];
}

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: ManagerAnalytics }>("/api/analytics/manager", { auth: true })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Failed to load manager analytics")
      )
      .finally(() => setLoading(false));
  }, []);

  const s = data?.summary;

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Catering Manager Overview"
        subtitle="Monitor packages, event requests, live revenue, and payments awaiting customer settlement."
        actions={
          <Link href="/dashboard/manager/packages">
            <Button variant="primary">Manage Packages</Button>
          </Link>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            {/* Primary KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: "Total Packages", value: s?.totalPackages ?? 0, icon: Package },
                {
                  label: "Booking Requests",
                  value: s?.totalBookingRequests ?? 0,
                  icon: UtensilsCrossed,
                },
                {
                  label: "Confirmed Bookings",
                  value: s?.confirmedBookings ?? 0,
                  icon: Clock,
                },
                {
                  label: "Completed Events",
                  value: s?.completedEvents ?? 0,
                  icon: CheckCircle2,
                },
                {
                  label: "Total Revenue",
                  value: formatCurrency(s?.totalRevenueReceived ?? 0),
                  icon: TrendingUp,
                },
                {
                  label: "Awaiting Payment",
                  value: `${s?.completedAwaitingPaymentCount ?? 0} (${formatCurrency(
                    s?.completedAwaitingPaymentAmount ?? 0
                  )})`,
                  icon: CreditCard,
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        {kpi.label}
                      </span>
                      <Icon className="h-4 w-4 text-amber-700 shrink-0" />
                    </div>
                    <p className="mt-2.5 font-display text-lg font-bold text-stone-900">
                      {kpi.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Payment & Revenue Distinction Card */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Total Revenue Received
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-emerald-950">
                  {formatCurrency(s?.totalRevenueReceived ?? 0)}
                </p>
                <p className="mt-1 text-xs text-emerald-800">
                  Verified through Stripe across {s?.successfulTransactions ?? 0}{" "}
                  successful transaction(s).
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Completed Events Awaiting Payment
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-amber-950">
                  {formatCurrency(s?.completedAwaitingPaymentAmount ?? 0)}
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  {s?.completedAwaitingPaymentCount ?? 0} completed event(s) pending
                  customer online payment.
                </p>
              </div>
            </div>

            {/* Aggregation Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Monthly Verified Revenue
                </h2>
                <MonthlyRevenueChart data={data?.monthlyRevenue || []} />
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Booking Status Distribution
                </h2>
                <StatusDistributionChart data={data?.statusDistribution || []} />
              </div>
            </div>

            {/* Popular Packages & Recent Requests */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Top Performing Packages
                </h2>
                {!data?.popularPackages?.length ? (
                  <p className="text-sm text-stone-500">No bookings recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.popularPackages.map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between rounded-xl border border-stone-100 bg-[#FAF8F5] px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {p.packageName}
                          </p>
                          <p className="text-xs text-stone-500">
                            {p.bookings} booking(s)
                          </p>
                        </div>
                        <span className="text-sm font-bold text-amber-800">
                          {formatCurrency(p.totalRevenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-stone-900">
                    Recent Booking Activity
                  </h2>
                  <Link
                    href="/dashboard/manager/bookings"
                    className="text-xs font-semibold text-amber-800 hover:underline"
                  >
                    Manage Requests →
                  </Link>
                </div>
                {!data?.recentRequests?.length ? (
                  <p className="text-sm text-stone-500">No booking requests yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                          <th className="py-2 pr-3">Customer</th>
                          <th className="py-2 pr-3">Package</th>
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 pr-3">Amount</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {data.recentRequests.map((b) => (
                          <tr key={b._id}>
                            <td className="py-3 pr-3 font-medium text-stone-900">
                              {b.customerName}
                            </td>
                            <td className="py-3 pr-3 text-stone-600">{b.packageName}</td>
                            <td className="py-3 pr-3 text-stone-500">
                              {formatDate(b.eventDate)}
                            </td>
                            <td className="py-3 pr-3 font-semibold text-stone-900">
                              {formatCurrency(b.totalAmount)}
                            </td>
                            <td className="py-3">
                              <Badge tone={statusBadgeTone(b.status)}>{b.status}</Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
