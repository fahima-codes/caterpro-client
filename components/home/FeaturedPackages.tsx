"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CateringPackage } from "@/types";
import { PackageCard } from "../packages/PackageCard";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { PackageCardSkeleton } from "../ui/skeleton";

export function FeaturedPackages({
  packages,
  isLoading,
}: {
  packages: CateringPackage[];
  isLoading: boolean;
}) {
  return (
    <section className="py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
              Featured Packages
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
              Signature Culinary Packages
            </h2>
            <p className="mt-2 max-w-xl text-sm text-stone-600">
              Handpicked catering packages with fixed per-guest pricing and
              complete course lists.
            </p>
          </div>
          <Link href="/packages">
            <Button variant="outline">
              View All Catering Packages
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <PackageCardSkeleton key={i} />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No Featured Packages Available Yet"
              description="Our catering partners are preparing seasonal menus. Explore all packages or check back shortly."
              action={
                <Link href="/packages">
                  <Button variant="primary">Explore All Packages</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.slice(0, 6).map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
