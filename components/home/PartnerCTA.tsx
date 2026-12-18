"use client";

import Link from "next/link";
import { ArrowRight, ChefHat } from "lucide-react";
import { Button } from "../ui/button";

export function PartnerCTA() {
  return (
    <section className="py-20 bg-white border-t border-stone-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-stone-900 px-8 py-14 text-white sm:px-14 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              <ChefHat className="h-3.5 w-3.5" />
              For Catering Businesses & Culinary Studios
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
              Grow Your Catering Business on CaterPro
            </h2>
            <p className="mt-3 text-base text-stone-300 leading-relaxed">
              Publish curated packages with embedded menus, manage event requests
              from one dashboard, track preparation stages, and receive verified
              online payouts without chasing invoices.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Link href="/register?partner=true">
              <Button variant="primary" size="lg">
                Become a Catering Partner
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                variant="outline"
                size="lg"
                className="border-stone-700 bg-transparent text-white hover:bg-stone-800 hover:text-white"
              >
                Talk to Onboarding
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
