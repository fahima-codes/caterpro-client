"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Heart, Users } from "lucide-react";
import { CateringPackage } from "@/types";
import { FALLBACK_FOOD_IMAGE, formatCurrency } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export function PackageCard({
  pkg,
  isSaved = false,
  onToggleSave,
}: {
  pkg: CateringPackage;
  isSaved?: boolean;
  onToggleSave?: (packageId: string) => void;
}) {
  const imageUrl = pkg.images?.[0] || FALLBACK_FOOD_IMAGE;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
        <Image
          src={imageUrl}
          alt={pkg.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/50 via-transparent to-transparent" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <Badge tone="amber" className="bg-white/95 backdrop-blur-xs border-stone-200 text-stone-800">
            {pkg.categoryName}
          </Badge>
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(pkg._id);
            }}
            aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
            className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-amber-700 cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${isSaved ? "fill-amber-700 text-amber-700" : ""}`}
            />
          </button>
        )}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-medium text-white">
          <span className="truncate">{pkg.businessName}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-stone-900 line-clamp-1 group-hover:text-amber-800 transition-colors">
          {pkg.name}
        </h3>
        <p className="mt-2 text-sm text-stone-600 line-clamp-2 flex-1">
          {pkg.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4 text-xs text-stone-500">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-stone-400">
              Fixed Price
            </span>
            <span className="text-base font-bold text-stone-900">
              {formatCurrency(pkg.pricePerPerson)}
            </span>
            <span className="text-stone-500"> / guest</span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] uppercase tracking-wider text-stone-400">
              Minimum
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-stone-700">
              <Users className="h-3.5 w-3.5 text-amber-700" />
              {pkg.minGuests} guests
            </span>
          </div>
        </div>

        <Link href={`/packages/${pkg._id}`} className="mt-4 block">
          <Button variant="secondary" className="w-full justify-between">
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </motion.article>
  );
}
