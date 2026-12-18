"use client";

import { Quote, Star } from "lucide-react";
import { Review } from "@/types";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

export function TestimonialsSection({
  reviews,
  isLoading,
}: {
  reviews: Review[];
  isLoading: boolean;
}) {
  if (!isLoading && reviews.length === 0) return null;

  return (
    <section className="py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
            Client Stories
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
            Trusted by Event Hosts Across the Country
          </h2>
        </div>

        {isLoading ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-52 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((rev) => (
              <article
                key={rev._id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-600">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-stone-300" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-700">
                    “{rev.comment}”
                  </p>
                </div>
                <div className="mt-6 border-t border-stone-100 pt-4">
                  <p className="text-sm font-bold text-stone-900">{rev.customerName}</p>
                  <p className="text-xs text-stone-500">
                    {rev.packageName} · {formatDate(rev.createdAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
