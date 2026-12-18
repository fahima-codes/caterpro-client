"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Booking, CateringPackage } from "@/types";
import { Button } from "../ui/button";
import { Input, Select, Textarea } from "../ui/input";
import { Modal } from "../ui/modal";

export function BookingModal({
  open,
  onClose,
  pkg,
}: {
  open: boolean;
  onClose: () => void;
  pkg: CateringPackage;
}) {
  const router = useRouter();
  const [guestCount, setGuestCount] = useState(pkg.minGuests);
  const [eventType, setEventType] = useState(pkg.categoryName || "Wedding");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().split("T")[0];
  const estimatedTotal = Math.max(0, Number(guestCount) || 0) * pkg.pricePerPerson;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (guestCount < pkg.minGuests) {
      toast.error(`Minimum guest requirement is ${pkg.minGuests} guests.`);
      return;
    }
    if (!eventDate || eventDate < todayStr) {
      toast.error("Please select a valid upcoming event date.");
      return;
    }
    if (eventLocation.trim().length < 4) {
      toast.error("Please enter the complete venue or event location.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: Booking; message: string }>("/api/bookings", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          packageId: pkg._id,
          guestCount: Number(guestCount),
          eventType,
          eventDate,
          eventLocation: eventLocation.trim(),
          customerPhone: customerPhone.trim(),
          specialInstructions: specialInstructions.trim(),
        }),
      });

      toast.success("Booking request submitted! Your Catering Manager will review it shortly.");
      onClose();
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit booking request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Book: ${pkg.name}`}
      description={`Provided by ${pkg.businessName} · ${formatCurrency(pkg.pricePerPerson)} per guest`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Expected Guests * (Min {pkg.minGuests})
            </label>
            <div className="relative">
              <Users className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
              <Input
                type="number"
                min={pkg.minGuests}
                max={10000}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Event Date *
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
              <Input
                type="date"
                min={todayStr}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Event Type *
            </label>
            <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
              <option value="Wedding">Wedding</option>
              <option value="Corporate Meeting">Corporate Meeting</option>
              <option value="Birthday Party">Birthday Party</option>
              <option value="Outdoor Event">Outdoor Event</option>
              <option value="Family Gathering">Family Gathering</option>
              <option value="Other Celebration">Other Celebration</option>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
              Contact Phone
            </label>
            <Input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Event Venue & Location *
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" />
            <Input
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="e.g. Sena Malancha Convention Hall, Dhaka"
              className="pl-10"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
            Special Dietary or Setup Instructions
          </label>
          <Textarea
            rows={3}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="Allergies, halal/vegetarian notes, serving time preferences..."
          />
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center justify-between text-xs text-stone-600">
            <span>
              {formatCurrency(pkg.pricePerPerson)} × {guestCount || 0} guests
            </span>
            <span className="font-semibold text-amber-800">Pay After Completion</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-sm font-bold text-stone-900">Estimated Total</span>
            <span className="font-display text-2xl font-bold text-amber-800">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-stone-500">
            Final amount is verified server-side. No payment is required until your
            event is marked Completed.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={submitting}>
            Submit Booking Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
