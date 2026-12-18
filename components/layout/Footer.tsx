"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "./Logo";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

function XLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 8.2V6.8c0-.7.5-1.1 1.2-1.1H17V2h-2.8C11.2 2 10 4.1 10 6.5v1.7H7v4h3V22h4v-9.8h3l.5-4H14z" />
    </svg>
  );
}

function LinkedInLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M5.3 3.5A2.3 2.3 0 1 1 5.3 8a2.3 2.3 0 0 1 0-4.5zM3.3 9.5h4v11h-4zm6.5 0h3.8v1.5h.1c.5-1 1.8-2.1 3.8-2.1 4.1 0 4.9 2.7 4.9 6.2v5.4h-4v-4.8c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6v4.9h-4z" />
    </svg>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed to CaterPro seasonal menus & event guides!");
    setEmail("");
  };

  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-stone-400">
              Connecting discerning hosts with verified catering houses across
              weddings, corporate summits, and milestone celebrations with
              transparent pricing and pay-after-completion security.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-600 hover:text-white transition-colors"
              >
                <XLogoIcon className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-600 hover:text-white transition-colors"
              >
                <InstagramLogoIcon className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-600 hover:text-white transition-colors"
              >
                <FacebookLogoIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:border-amber-600 hover:text-white transition-colors"
              >
                <LinkedInLogoIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-amber-400 transition-colors">
                  Catering Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-400 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-400 transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact Info
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <span>Level 6, Gulshan Avenue, Dhaka 1212, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-500" />
                <span>+880 1700-450900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                <span>concierge@caterpro.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Seasonal Menu Dispatch
            </h4>
            <p className="mt-4 text-sm text-stone-400">
              Receive curated event menu ideas, festive package launches, and
              planning checklists.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5">
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-stone-900 border-stone-800 text-white placeholder:text-stone-500"
              />
              <Button type="submit" variant="primary" className="w-full">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-800/80 pt-8 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-stone-300">
              Trust & Quality Standards
            </Link>
            <Link href="/contact" className="hover:text-stone-300">
              Partner Onboarding
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
