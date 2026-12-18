"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Package,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import {
  MonthlyRevenueChart,
  StatusDistributionChart,
} from "@/components/dashboard/AnalyticsCharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking } from "@/types";

interface AdminAnalytics {
  summary: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    totalCompletedEvents: number;
    totalRevenueReceived: number;
    awaitingPaymentCount: number;
    awaitingPaymentAmount: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; transactions: number }[];
  popularPackages: {
    _id: string;
    packageName: string;
    categoryName: string;
    businessName: string;
    bookings: number;
    totalValue: number;
  }[];
  bookingsPerManager: {
    _id: string;
    businessName: string;
    totalBookings: number;
    completedEvents: number;
    paidRevenue: number;
  }[];
  awaitingPaymentBookings: Booking[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: AdminAnalytics }>("/api/analytics/admin", { auth: true })
      .then((res) => setData(res.data))
      .catch((err) =>
        toast.error(err instanceof Error ? err.message : "Failed to load admin analytics")
      )
      .finally(() => setLoading(false));
  }, []);

  const s = data?.summary;

  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        role="admin"
        title="Admin Platform Overview"
        subtitle="Real-time MongoDB aggregation analytics across customers, catering managers, bookings, and Stripe revenue."
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: "Registered Customers", value: s?.totalCustomers ?? 0, icon: Users },
                { label: "Catering Managers", value: s?.totalManagers ?? 0, icon: UserCheck },
                { label: "Catering Packages", value: s?.totalPackages ?? 0, icon: Package },
                { label: "Total Bookings", value: s?.totalBookings ?? 0, icon: CreditCard },
                {
                  label: "Completed Events",
                  value: s?.totalCompletedEvents ?? 0,
                  icon: CheckCircle2,
                },
                {
                  label: "Total Revenue",
                  value: formatCurrency(s?.totalRevenueReceived ?? 0),
                  icon: TrendingUp,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        {stat.label}
                      </span>
                      <Icon className="h-4 w-4 text-amber-700" />
                    </div>
                    <p className="mt-2.5 font-display text-xl font-bold text-stone-900">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Platform Monthly Revenue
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

            {/* Aggregated Manager Performance & Popular Packages */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Bookings & Revenue by Catering Manager
                </h2>
                {!data?.bookingsPerManager?.length ? (
                  <p className="text-sm text-stone-500">No manager bookings yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                          <th className="py-2 pr-3">Catering Business</th>
                          <th className="py-2 pr-3">Bookings</th>
                          <th className="py-2 pr-3">Completed</th>
                          <th className="py-2 text-right">Paid Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {data.bookingsPerManager.map((m) => (
                          <tr key={m._id}>
                            <td className="py-3 pr-3 font-semibold text-stone-900">
                              {m.businessName}
                            </td>
                            <td className="py-3 pr-3 text-stone-700">{m.totalBookings}</td>
                            <td className="py-3 pr-3 text-stone-700">{m.completedEvents}</td>
                            <td className="py-3 text-right font-bold text-amber-800">
                              {formatCurrency(m.paidRevenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Most Popular Catering Packages
                </h2>
                {!data?.popularPackages?.length ? (
                  <p className="text-sm text-stone-500">No package bookings yet.</p>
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
                            {p.businessName} · {p.categoryName}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge tone="amber">{p.bookings} bookings</Badge>
                          <p className="mt-1 text-xs font-semibold text-stone-700">
                            {formatCurrency(p.totalValue)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Completed Bookings Awaiting Payment */}
            {data?.awaitingPaymentBookings && data.awaitingPaymentBookings.length > 0 && (
              <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-lg font-bold text-stone-900 mb-4">
                  Completed Bookings Awaiting Payment ({s?.awaitingPaymentCount ?? 0} ·{" "}
                  {formatCurrency(s?.awaitingPaymentAmount ?? 0)})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                        <th className="py-2 pr-4">Booking</th>
                        <th className="py-2 pr-4">Customer</th>
                        <th className="py-2 pr-4">Caterer</th>
                        <th className="py-2 pr-4">Event Date</th>
                        <th className="py-2 text-right">Amount Due</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.awaitingPaymentBookings.map((b) => (
                        <tr key={b._id}>
                          <td className="py-3 pr-4 font-semibold">{b.bookingCode}</td>
                          <td className="py-3 pr-4">{b.customerName}</td>
                          <td className="py-3 pr-4">{b.businessName}</td>
                          <td className="py-3 pr-4">{formatDate(b.eventDate)}</td>
                          <td className="py-3 text-right font-bold text-amber-800">
                            {formatCurrency(b.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
