"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = [
  "#b45309",
  "#0284c7",
  "#7c3aed",
  "#4d7c0f",
  "#059669",
  "#dc2626",
  "#78716c",
];

export function MonthlyRevenueChart({
  data,
}: {
  data: { month: string; revenue: number; transactions?: number }[];
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-stone-200 text-sm text-stone-400">
        No paid revenue recorded yet
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#57534e" }} />
          <YAxis tick={{ fontSize: 12, fill: "#57534e" }} />
          <Tooltip
            formatter={(value: unknown) => [
              `${new Intl.NumberFormat("en-BD").format(Number(value || 0))} BDT`,
              "Revenue",
            ]}
          />
          <Bar dataKey="revenue" fill="#b45309" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDistributionChart({
  data,
}: {
  data: { status: string; count: number }[];
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-stone-200 text-sm text-stone-400">
        No booking distribution data yet
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={88}
            paddingAngle={3}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
