"use client";

import { motion } from "framer-motion";
import { CalendarCheck2, CheckCircle2, PartyPopper, Search } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Explore Catering Packages",
    description:
      "Compare verified catering houses, transparent per-person rates, and complete course-by-course menus.",
    icon: Search,
  },
  {
    step: "02",
    title: "Submit Event Requirements",
    description:
      "Choose your package, enter guest count, event date, and venue details. Total pricing is calculated upfront.",
    icon: CalendarCheck2,
  },
  {
    step: "03",
    title: "Confirm Without Upfront Payment",
    description:
      "Your Catering Manager reviews availability and confirms your booking with zero advance payment required.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Enjoy & Pay After Completion",
    description:
      "Track live kitchen preparation to delivery, celebrate your event, and pay securely online once completed.",
    icon: PartyPopper,
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 bg-white border-y border-stone-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
            How CaterPro Works
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
            From Menu Discovery to Celebration in Four Clear Steps
          </h2>
          <p className="mt-3 text-base text-stone-600">
            No hidden quotes, endless phone tag, or risky deposits.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative flex flex-col rounded-2xl border border-stone-200 bg-[#FAF8F5] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-700 text-white shadow-xs">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-display text-3xl font-bold text-stone-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-stone-900">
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
