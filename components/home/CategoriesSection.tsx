"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Category } from "@/types";
import { FALLBACK_FOOD_IMAGE } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

export function CategoriesSection({
  categories,
  isLoading,
}: {
  categories: Category[];
  isLoading: boolean;
}) {
  return (
    <section className="py-20 bg-white border-t border-stone-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
              Popular Categories
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
              Tailored Menus for Every Occasion
            </h2>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 hover:text-amber-900"
          >
            Browse all categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {categories.slice(0, 5).map((cat, idx) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Link
                  href={`/packages?category=${encodeURIComponent(cat._id)}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-stone-200 bg-stone-900 p-5 shadow-xs"
                >
                  <Image
                    src={cat.image || FALLBACK_FOOD_IMAGE}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 20vw"
                    className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/35 to-transparent" />
                  <div className="relative z-10">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      {cat.packageCount ?? 0} packages
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-white">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs text-stone-300 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
