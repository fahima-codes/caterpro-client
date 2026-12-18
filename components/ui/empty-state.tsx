import { UtensilsCrossed } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/80 px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/70">
        {icon || <UtensilsCrossed className="h-6 w-6" />}
      </div>
      <h3 className="text-lg font-bold text-stone-900">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
