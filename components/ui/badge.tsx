import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "neutral"
  | "amber"
  | "emerald"
  | "blue"
  | "red"
  | "purple"
  | "olive";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-stone-100 text-stone-700 border-stone-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  blue: "bg-sky-50 text-sky-800 border-sky-200",
  red: "bg-red-50 text-red-700 border-red-200",
  purple: "bg-violet-50 text-violet-800 border-violet-200",
  olive: "bg-lime-50 text-lime-800 border-lime-200",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusBadgeTone(status: string): BadgeTone {
  switch (status) {
    case "Pending":
      return "amber";
    case "Confirmed":
      return "blue";
    case "Preparation":
      return "purple";
    case "In Progress":
      return "olive";
    case "Completed":
    case "Paid":
      return "emerald";
    case "Rejected":
    case "Cancelled":
    case "Failed":
      return "red";
    default:
      return "neutral";
  }
}
