import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-200">
        <UtensilsCrossed className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-stone-900 sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone-600 leading-relaxed">
        The catering menu or page you are looking for may have been moved or is
        no longer available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">
            <Home className="h-4 w-4" />
            Return to Homepage
          </Button>
        </Link>
        <Link href="/packages">
          <Button variant="outline">Browse Packages</Button>
        </Link>
      </div>
    </div>
  );
}
