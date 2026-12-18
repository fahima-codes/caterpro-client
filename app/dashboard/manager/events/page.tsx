"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking, BookingStatus } from "@/types";

const NEXT_STAGE: Record<string, BookingStatus | null> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
  Completed: null,
};

export default function ManagerConfirmedEventsPage() {
  const [events, setEvents] = useState<Booking[]>([]);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: Booking[] }>(
        "/api/bookings/manager?scope=events",
        { auth: true }
      );
      setEvents(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load confirmed events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleAdvanceStatus = async (booking: Booking, nextStatus: BookingStatus) => {
    setUpdatingId(booking._id);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/bookings/${booking._id}/status`,
        {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      toast.success(res.message);
      loadEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update event progress");
    } finally {
      setUpdatingId(null);
    }
  };

  // Group events by formatted month/date for Calendar schedule view
  const groupedByDate = events.reduce<Record<string, Booking[]>>((acc, ev) => {
    const key = formatDate(ev.eventDate);
    if (!acc[key]) acc[key] = [];
    acc[key].push(ev);
    return acc;
  }, {});

  return (
    <AuthGuard allowedRoles={["manager"]}>
      <DashboardShell
        role="manager"
        title="Confirmed Events & Schedule"
        subtitle="Progress confirmed catering events from Preparation to In Progress and Completed to unlock customer payment."
        actions={
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                view === "list"
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" />
              Event List
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                view === "calendar"
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Event Calendar
            </button>
          </div>
        }
      >
        {loading ? (
          <DashboardSkeleton />
        ) : events.length === 0 ? (
          <EmptyState
            title="No Confirmed Events Yet"
            description="Accepted booking requests appear here for kitchen preparation and delivery tracking."
          />
        ) : view === "calendar" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(groupedByDate).map(([dateLabel, dayEvents]) => (
              <div
                key={dateLabel}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <span className="inline-flex items-center gap-2 font-display text-base font-bold text-stone-900">
                    <CalendarDays className="h-4 w-4 text-amber-700" />
                    {dateLabel}
                  </span>
                  <Badge tone="neutral">{dayEvents.length} event(s)</Badge>
                </div>
                <div className="space-y-2.5">
                  {dayEvents.map((ev) => (
                    <div
                      key={ev._id}
                      className="rounded-xl border border-stone-100 bg-[#FAF8F5] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-stone-900">{ev.packageName}</span>
                        <Badge tone={statusBadgeTone(ev.status)}>{ev.status}</Badge>
                      </div>
                      <p className="text-stone-600">
                        {ev.customerName} · {ev.guestCount} guests
                      </p>
                      <p className="text-stone-500 truncate">{ev.eventLocation}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-3.5">Event Date & Venue</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Package & Guests</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Event Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Workflow Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {events.map((b) => {
                  const nextStatus = NEXT_STAGE[b.status] || null;
                  const awaitingPay =
                    b.status === "Completed" && b.paymentStatus !== "Paid";

                  return (
                    <tr key={b._id} className="hover:bg-stone-50/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-stone-900">
                          {formatDate(b.eventDate)}
                        </p>
                        <p className="text-xs text-stone-500 max-w-[200px] truncate">
                          {b.eventLocation}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-stone-900">{b.customerName}</p>
                        <p className="text-xs text-stone-500">{b.customerPhone || b.customerEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-stone-800">{b.packageName}</p>
                        <p className="text-xs text-stone-500">{b.guestCount} guests</p>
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
                              : awaitingPay
                              ? "amber"
                              : "neutral"
                          }
                        >
                          {awaitingPay ? "Awaiting Payment" : b.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {nextStatus ? (
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={updatingId === b._id}
                            onClick={() => handleAdvanceStatus(b, nextStatus)}
                          >
                            Mark {nextStatus}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700">
                            Service Delivered
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardShell>
    </AuthGuard>
  );
}
