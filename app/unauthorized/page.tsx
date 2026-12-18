import Link from "next/link";
import { Home, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-200">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
        403 — Unauthorized Access
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-stone-900 sm:text-4xl">
        You Don’t Have Permission to View This Page
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone-600 leading-relaxed">
        This section is restricted to a different stakeholder role (Customer,
        Catering Manager, or Admin). If you believe this is an error, please
        sign in with an authorized account.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">
            <Home className="h-4 w-4" />
            Return to Homepage
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline">Go to My Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
