"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "../ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] pt-10 pb-16 sm:pt-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              Curated Catering Marketplace & Event Management
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Extraordinary Catering,{" "}
              <span className="text-amber-700">Booked with Clarity.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Discover verified catering kitchens, compare fixed-price menus per
              guest, schedule weddings, corporate summits, and family feasts,
              and pay securely only after your event is completed.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/packages">
                <Button variant="primary" size="lg">
                  Explore Catering Services
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register?partner=true">
                <Button variant="outline" size="lg">
                  Become a Catering Partner
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3 border-t border-stone-200/80">
              {[
                "Fixed Per-Person Pricing",
                "Zero Advance Payment",
                "AI Menu Concierge",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-semibold text-stone-700"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-700" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7 relative aspect-[4/5] overflow-hidden rounded-3xl border border-stone-200 shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=85"
                  alt="Artisanal catering banquet spread"
                  fill
                  priority
                  sizes="(max-width: 1024px) 60vw, 35vw"
                  className="object-cover"
                />
              </div>
              <div className="col-span-5 flex flex-col gap-4">
                <div className="relative flex-1 overflow-hidden rounded-3xl border border-stone-200 shadow-md">
                  <Image
                    src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80"
                    alt="Wedding reception table styling"
                    fill
                    sizes="(max-width: 1024px) 40vw, 22vw"
                    className="object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                    Pay After Delivery
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-stone-900">
                    100% Verified
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Stripe-backed settlement only once service is marked Completed.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
