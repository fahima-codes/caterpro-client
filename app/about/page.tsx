import Image from "next/image";
import Link from "next/link";
import { Award, CheckCircle2, ShieldCheck, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F5]">
      <section className="border-b border-stone-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-block rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 border border-amber-200">
                About CaterPro
              </span>
              <h1 className="font-display text-4xl font-bold text-stone-900 sm:text-5xl">
                Bringing Transparency and Craft to Every Shared Table
              </h1>
              <p className="text-base leading-relaxed text-stone-600">
                Planning catering for weddings, corporate summits, or family
                milestones used to mean endless phone calls, opaque pricing, and
                uncertain schedules. CaterPro unifies discovery, menu clarity,
                event tracking, and post-delivery payment in one platform.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/packages">
                  <Button variant="primary">Explore Packages</Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline">Contact Our Team</Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 relative aspect-[16/10] overflow-hidden rounded-3xl border border-stone-200 shadow-md">
              <Image
                src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80"
                alt="CaterPro culinary team plating courses"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                title: "Curated & Verified Kitchens",
                description:
                  "Every Catering Manager is vetted and authorized by platform administrators before listing menus.",
                icon: Award,
              },
              {
                title: "Fixed Per-Guest Pricing",
                description:
                  "Each package declares its exact per-person cost and complete food items up front with zero hidden add-ons.",
                icon: UtensilsCrossed,
              },
              {
                title: "Pay After Completion",
                description:
                  "Bookings are confirmed with zero deposit; customers settle online through Stripe only after the event is marked Completed.",
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800 border border-amber-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-stone-900">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-stone-200 bg-white p-8">
            <h2 className="font-display text-2xl font-bold text-stone-900">
              Built Around Three Clear Stakeholders
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  role: "Customers",
                  points: [
                    "Compare verified catering packages & menus",
                    "Get personalized help from CaterPro AI Assistant",
                    "Track real-time event preparation to delivery",
                    "Pay via Stripe only after completion & leave reviews",
                  ],
                },
                {
                  role: "Catering Managers",
                  points: [
                    "Publish rich packages with inline course menus",
                    "Accept or decline incoming event requests",
                    "Update live status: Confirmed → Preparation → In Progress → Completed",
                    "Monitor verified revenue & upcoming event schedules",
                  ],
                },
                {
                  role: "Platform Admins",
                  points: [
                    "Authorize & oversee catering businesses",
                    "Manage service categories & moderate packages",
                    "Monitor platform-wide analytics via MongoDB aggregations",
                    "Audit bookings & Stripe payment transactions",
                  ],
                },
              ].map((s) => (
                <div key={s.role} className="space-y-3">
                  <h3 className="font-display text-lg font-bold text-amber-800">
                    {s.role}
                  </h3>
                  <ul className="space-y-2">
                    {s.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-stone-600">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-700 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
