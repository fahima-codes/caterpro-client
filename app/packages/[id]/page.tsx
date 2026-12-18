"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  Phone,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { BookingModal } from "@/components/packages/BookingModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { FALLBACK_FOOD_IMAGE, formatCurrency, formatDate } from "@/lib/utils";
import { CateringPackage, Review } from "@/types";

interface PackageDetailData extends CateringPackage {
  manager?: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    businessName?: string;
    businessDescription?: string;
    businessImage?: string;
  };
  reviews?: Review[];
  avgRating?: number;
  reviewCount?: number;
}

export default function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();

  const [pkg, setPkg] = useState<PackageDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch<{ data: PackageDetailData }>(`/api/packages/${id}`)
      .then((res) => {
        if (!mounted) return;
        setPkg(res.data);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Package not found");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleBookClick = () => {
    if (!session?.user) {
      toast.info("Please sign in to submit a booking request");
      router.push(`/login?redirect=/packages/${id}`);
      return;
    }
    setBookingOpen(true);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 space-y-6">
        <Skeleton className="h-8 w-44" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="lg:col-span-7 h-96" />
          <Skeleton className="lg:col-span-5 h-96" />
        </div>
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Catering Package Not Found"
          description={error || "This package may have been removed or archived."}
          action={
            <Link href="/packages">
              <Button variant="primary">Back to All Packages</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const images = pkg.images?.length ? pkg.images : [FALLBACK_FOOD_IMAGE];

  return (
    <div className="bg-[#FAF8F5] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catering Packages
        </Link>

        {/* Top overview grid */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Images */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-stone-200 bg-stone-100 shadow-sm">
              <Image
                src={images[selectedImage] || FALLBACK_FOOD_IMAGE}
                alt={pkg.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 cursor-pointer ${
                      selectedImage === i
                        ? "border-amber-700"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="amber">{pkg.categoryName}</Badge>
                {pkg.reviewCount ? (
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    <span>{pkg.avgRating}</span>
                    <span className="text-stone-400">({pkg.reviewCount} reviews)</span>
                  </div>
                ) : null}
              </div>

              <h1 className="font-display text-3xl font-bold text-stone-900">
                {pkg.name}
              </h1>
              <p className="text-sm leading-relaxed text-stone-600">
                {pkg.description}
              </p>

              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Price Per Person
                  </span>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-800">
                    {formatCurrency(pkg.pricePerPerson)}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Minimum Guests
                  </span>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-display text-2xl font-bold text-stone-900">
                    <Users className="h-5 w-5 text-amber-700" />
                    {pkg.minGuests}
                  </p>
                </div>
              </div>

              {pkg.additionalInfo && (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-600">
                  <strong className="text-stone-800">Package Notes: </strong>
                  {pkg.additionalInfo}
                </div>
              )}

              <ul className="space-y-2 text-xs text-stone-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-lime-700" />
                  Transparent fixed rate — zero surprise surcharges
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-lime-700" />
                  Pay only after the catering service is marked Completed
                </li>
              </ul>

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={handleBookClick}
              >
                <CalendarCheck2 className="h-4 w-4" />
                Book This Package
              </Button>
            </div>
          </div>
        </div>

        {/* Included Menu Items */}
        <section className="mt-12 rounded-3xl border border-stone-200 bg-white p-7 shadow-xs">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-stone-100 pb-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-stone-900">
                Complete Included Menu ({pkg.menuItems.length} Items)
              </h2>
              <p className="text-sm text-stone-500">
                Every course below is included in the fixed {formatCurrency(pkg.pricePerPerson)} per-guest rate.
              </p>
            </div>
            <Utensils className="h-6 w-6 text-amber-700 hidden sm:block" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {pkg.menuItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-4"
              >
                {item.image ? (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-800">
                    <Utensils className="h-6 w-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-stone-900 truncate">{item.name}</h3>
                    <Badge tone="neutral">{item.category}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Catering Manager Business Card + Reviews */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="lg:col-span-5 rounded-3xl border border-stone-200 bg-white p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                  Verified Catering Partner
                </p>
                <h2 className="font-display text-xl font-bold text-stone-900">
                  {pkg.manager?.businessName || pkg.businessName}
                </h2>
              </div>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              {pkg.manager?.businessDescription ||
                `Operated by ${pkg.managerName}, delivering full-service event catering with dedicated service staff.`}
            </p>
            <div className="space-y-2 border-t border-stone-100 pt-4 text-xs text-stone-600">
              {pkg.manager?.address && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-700" />
                  {pkg.manager.address}
                </p>
              )}
              {pkg.manager?.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-amber-700" />
                  {pkg.manager.phone}
                </p>
              )}
            </div>
          </section>

          <section className="lg:col-span-7 rounded-3xl border border-stone-200 bg-white p-7 shadow-xs">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Customer Reviews ({pkg.reviews?.length || 0})
            </h2>
            {!pkg.reviews?.length ? (
              <p className="mt-4 text-sm text-stone-500">
                No verified reviews yet for this package. Reviews appear once an event
                is completed and paid.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {pkg.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-2xl border border-stone-100 bg-[#FAF8F5] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-stone-900">
                        {rev.customerName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="mt-2 text-[11px] text-stone-400">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        pkg={pkg}
      />
    </div>
  );
}
