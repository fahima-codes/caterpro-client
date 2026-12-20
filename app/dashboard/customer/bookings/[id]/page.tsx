"use client";

import { FormEvent, Suspense, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  MapPin,
  Pencil,
  Star,
  Users,
  Utensils,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge, statusBadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { downloadBookingQuotationPdf } from "@/lib/pdf-quotation";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Booking } from "@/types";

const WORKFLOW_STEPS = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed"];

function CustomerBookingDetailsContent({ bookingId }: { bookingId: string }) {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const paymentCancelled = searchParams.get("payment") === "cancelled";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReview, setEditingReview] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: Booking }>(`/api/bookings/${bookingId}`, {
        auth: true,
      });
      setBooking(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load booking");
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  useEffect(() => {
    if (paymentCancelled) {
      toast.info("Payment was cancelled. You can try again whenever you're ready.");
    }
  }, [paymentCancelled]);

  useEffect(() => {
    if (!sessionId) return;
    setVerifying(true);
    apiFetch<{ paid: boolean; message: string }>("/api/payments/verify-session", {
      method: "POST",
      auth: true,
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (res.paid) {
          toast.success("Payment verified successfully! Booking marked as Paid.");
          loadBooking();
        }
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Payment verification failed");
      })
      .finally(() => setVerifying(false));
  }, [sessionId, loadBooking]);

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    try {
      const res = await apiFetch<{ data: { url: string } }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ bookingId: booking._id }),
        }
      );
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Unable to start Stripe checkout");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment initiation failed");
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/bookings/${booking._id}/cancel`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Booking request cancelled");
      setCancelOpen(false);
      loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    if (comment.trim().length < 5) {
      toast.error("Please write a short review (at least 5 characters)");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiFetch(
        booking.review ? `/api/reviews/${booking._id}` : "/api/reviews",
        {
          method: booking.review ? "PATCH" : "POST",
          auth: true,
          body: JSON.stringify({
            bookingId: booking._id,
            rating,
            comment: comment.trim(),
          }),
        }
      );
      toast.success(
        booking.review
          ? "Your review has been updated"
          : "Thank you for reviewing this catering service!"
      );
      setEditingReview(false);
      loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const canPay =
    booking?.status === "Completed" && booking?.paymentStatus !== "Paid";

  return (
    <AuthGuard allowedRoles={["customer"]}>
      <DashboardShell
        role="customer"
        title={booking ? `Booking ${booking.bookingCode}` : "Booking Details"}
        subtitle={
          booking
            ? `${booking.packageName} · ${booking.businessName}`
            : "Loading booking information..."
        }
        actions={
          booking && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadBookingQuotationPdf(booking)}
              >
                <Download className="h-4 w-4" />
                PDF Quotation
              </Button>
              {booking.status === "Pending" && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setCancelOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Request
                </Button>
              )}
              {canPay && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handlePayNow}
                  isLoading={paying || verifying}
                >
                  <CreditCard className="h-4 w-4" />
                  Pay Full Amount ({formatCurrency(booking.totalAmount)})
                </Button>
              )}
            </div>
          )
        }
      >
        <div className="mb-5">
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Bookings
          </Link>
        </div>

        {loading || verifying ? (
          <DashboardSkeleton />
        ) : !booking ? (
          <EmptyState
            title="Booking Not Found"
            description="We could not locate this booking record."
          />
        ) : (
          <div className="space-y-6">
            {/* Progress Stepper */}
            {booking.status !== "Cancelled" && booking.status !== "Rejected" ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
                  Live Event Progress
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const currentIdx = WORKFLOW_STEPS.indexOf(booking.status);
                    const reached = currentIdx >= idx;
                    return (
                      <div
                        key={step}
                        className={`rounded-xl border p-3 text-center ${
                          reached
                            ? "border-amber-600 bg-amber-50 text-amber-900"
                            : "border-stone-200 bg-stone-50 text-stone-400"
                        }`}
                      >
                        <CheckCircle2
                          className={`mx-auto h-5 w-5 ${
                            reached ? "text-amber-700" : "text-stone-300"
                          }`}
                        />
                        <p className="mt-1.5 text-xs font-bold">{step}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                <strong>Booking Status: {booking.status}</strong>
                {booking.rejectionReason && (
                  <p className="mt-1 text-xs">Reason: {booking.rejectionReason}</p>
                )}
              </div>
            )}

            {/* Pricing & Event Details */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    Event Information
                  </h2>
                  <Badge tone={statusBadgeTone(booking.status)}>{booking.status}</Badge>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="h-4 w-4 text-amber-700 mt-0.5" />
                    <div>
                      <p className="text-xs text-stone-400">Event Date & Type</p>
                      <p className="font-semibold text-stone-900">
                        {formatDate(booking.eventDate)} · {booking.eventType}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Users className="h-4 w-4 text-amber-700 mt-0.5" />
                    <div>
                      <p className="text-xs text-stone-400">Guest Count</p>
                      <p className="font-semibold text-stone-900">
                        {booking.guestCount} guests
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 sm:col-span-2">
                    <MapPin className="h-4 w-4 text-amber-700 mt-0.5" />
                    <div>
                      <p className="text-xs text-stone-400">Venue / Location</p>
                      <p className="font-semibold text-stone-900">
                        {booking.eventLocation}
                      </p>
                    </div>
                  </div>
                </div>

                {booking.specialInstructions && (
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 text-xs text-stone-700">
                    <strong>Special Instructions:</strong> {booking.specialInstructions}
                  </div>
                )}
              </div>

              {/* Payment Summary */}
              <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <h2 className="font-display text-xl font-bold text-stone-900">
                    Payment Summary
                  </h2>
                  <Badge
                    tone={
                      booking.paymentStatus === "Paid"
                        ? "emerald"
                        : canPay
                        ? "amber"
                        : "neutral"
                    }
                  >
                    {canPay ? "Awaiting Payment" : booking.paymentStatus}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Fixed Price Per Person</span>
                    <span>{formatCurrency(booking.pricePerPerson)}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Guests</span>
                    <span>× {booking.guestCount}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-bold text-stone-900">
                    <span>Total Booking Amount</span>
                    <span className="text-amber-800">
                      {formatCurrency(booking.totalAmount)}
                    </span>
                  </div>
                </div>

                {booking.transaction ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900 space-y-1">
                    <p className="font-bold">Payment Verified (Paid)</p>
                    <p>Transaction ID: {booking.transaction.transactionId}</p>
                    <p>
                      Paid On:{" "}
                      {formatDate(
                        booking.transaction.paidAt || booking.transaction.createdAt
                      )}
                    </p>
                  </div>
                ) : canPay ? (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={handlePayNow}
                    isLoading={paying}
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay {formatCurrency(booking.totalAmount)} with Stripe
                  </Button>
                ) : (
                  <p className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-500">
                    Online payment unlocks automatically once the Catering Manager
                    marks your event as <strong>Completed</strong>.
                  </p>
                )}
              </div>
            </div>

            {/* Included Menu Items */}
            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-xl font-bold text-stone-900">
                Included Menu Snapshot ({booking.menuSnapshot.length} Items)
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {booking.menuSnapshot.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5"
                  >
                    <Utensils className="h-4 w-4 text-amber-700 mt-1 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">
                          {item.name}
                        </span>
                        <Badge tone="neutral">{item.category}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-stone-600">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Review Section after Completed + Paid */}
            {booking.status === "Completed" && booking.paymentStatus === "Paid" && (
              <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="font-display text-xl font-bold text-stone-900">
                  Your Service Review
                </h2>
                {booking.review ? (
                  <>
                    {!editingReview && (
                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: booking.review.rating }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="h-4 w-4 fill-amber-500 text-amber-500"
                            />
                          ))}
                        </div>
                        <p className="mt-2 text-sm text-stone-700">
                          {booking.review.comment}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => {
                            setRating(booking.review!.rating);
                            setComment(booking.review!.comment);
                            setEditingReview(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit Review
                        </Button>
                      </div>
                    )}
                    {editingReview && (
                      <form onSubmit={handleSubmitReview} className="mt-4 space-y-4 max-w-xl">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                            Rating
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className="p-1 cursor-pointer"
                              >
                                <Star
                                  className={`h-6 w-6 ${
                                    star <= rating
                                      ? "fill-amber-500 text-amber-500"
                                      : "text-stone-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                            Share Your Experience
                          </label>
                          <Textarea
                            rows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="How was the food quality, punctuality, and presentation?"
                            required
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button type="submit" variant="primary" isLoading={submittingReview}>
                            Save Changes
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditingReview(false)}
                            disabled={submittingReview}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    )}
                  </>
                ) : (
                  <form onSubmit={handleSubmitReview} className="mt-4 space-y-4 max-w-xl">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Rating
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                star <= rating
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-stone-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
                        Share Your Experience
                      </label>
                      <Textarea
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="How was the food quality, punctuality, and presentation?"
                        required
                      />
                    </div>
                    <Button type="submit" variant="primary" isLoading={submittingReview}>
                      Submit Review
                    </Button>
                  </form>
                )}
              </section>
            )}
          </div>
        )}

        <ConfirmDialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          onConfirm={handleCancel}
          title="Cancel Booking Request?"
          message="This will cancel your pending catering booking request."
          confirmLabel="Cancel Booking"
          destructive
          isLoading={cancelling}
        />
      </DashboardShell>
    </AuthGuard>
  );
}

export default function CustomerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CustomerBookingDetailsContent bookingId={id} />
    </Suspense>
  );
}
