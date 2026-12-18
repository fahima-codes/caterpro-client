import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-700 text-white shadow-xs transition-transform group-hover:scale-105">
        <UtensilsCrossed className="h-5 w-5" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-bold tracking-tight ${
            dark ? "text-stone-50" : "text-stone-900"
          }`}
        >
          Cater<span className="text-amber-700">Pro</span>
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-[0.18em] ${
            dark ? "text-stone-400" : "text-stone-500"
          }`}
        >
          Curated Catering
        </span>
      </div>
    </Link>
  );
}
