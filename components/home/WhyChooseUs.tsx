"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarRange,
  Layers,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";

const BENEFITS = [
  {
    title: "Verified Catering Partners",
    description:
      "Every catering business is reviewed and authorized by platform administrators before publishing menus.",
    icon: BadgeCheck,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "Choose from heritage banquets, corporate buffets, birthday feasts, and outdoor live grills.",
    icon: Layers,
  },
  {
    title: "Transparent Fixed Pricing",
    description:
      "Clear per-person rates with automatic guest-count calculation — never negotiate blindly.",
    icon: ReceiptText,
  },
  {
    title: "Easy Booking Management",
    description:
      "Track every milestone from Pending to Confirmed, Preparation, In Progress, and Completed.",
    icon: CalendarRange,
  },
  {
    title: "Secure Pay-After-Completion",
    description:
      "Pay the full verified booking amount via Stripe only after your catering service is delivered.",
    icon: ShieldCheck,
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-lime-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-lime-900 border border-lime-200">
              Why Choose CaterPro
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
              Built for Hosts Who Value Reliability and Culinary Craft
            </h2>
          </div>
          <p className="max-w-md text-sm text-stone-600">
            Whether hosting 30 executives or 500 wedding guests, CaterPro keeps
            menus, schedules, and payments crystal clear.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="flex flex-col rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800 border border-amber-200/70">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
