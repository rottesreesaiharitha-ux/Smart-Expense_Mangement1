import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { categoryBreakdown, monthlySeries, weeklySeries, PIE_COLORS } from "@/lib/chart-data";
import { formatINR, useWallet } from "@/lib/wallet";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — ApexWallet" },
      {
        name: "description",
        content: "Deep-dive monthly and weekly analytics on your income, spending habits and category mix.",
      },
      { property: "og:title", content: "Analytics — ApexWallet" },
      {
        property: "og:description",
        content: "Deep-dive monthly and weekly analytics on your income, spending habits and category mix.",
      },
    ],
  }),
  component: AnalyticsPage,
});

const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid var(--color-border)",
  background: "var(--color-card)",
};

function AnalyticsPage() {
  const { transactions, totals } = useWallet();
  const monthly = monthlySeries(transactions);
  const weekly = weeklySeries(transactions);
  const pie = categoryBreakdown(transactions);
  const savingsRate = totals.income ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0;
  const topCategory = pie[0];

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5">
        <h1 className="text-2xl font-bold">Analytics</h1>

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Savings rate" value={`${savingsRate}%`} />
          <Stat label="Avg. monthly outflow" value={formatINR(Math.round(totals.expense / Math.max(1, monthly.length)))} />
          <Stat label="Top category" value={topCategory ? `${topCategory.name} · ${formatINR(topCategory.value)}` : "—"} />
        </div>

        <section className="glass-card rounded-3xl p-5">
          <h2 className="text-base font-semibold">Monthly trend</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-expense)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--color-expense)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} width={60} />
                <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={tooltipStyle} />
                <Legend />
                <Area type="monotone" dataKey="income" name="Income" stroke="var(--color-success)" fill="url(#inc)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="var(--color-expense)" fill="url(#exp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="glass-card rounded-3xl p-5">
            <h2 className="text-base font-semibold">Weekly habits</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} width={60} />
                  <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="var(--color-warning)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card rounded-3xl p-5">
            <h2 className="text-base font-semibold">Category mix</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" nameKey="name" outerRadius={100}>
                    {pie.map((entry, i) => (
                      <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length] ?? "var(--color-primary)"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(Number(v))} contentStyle={tooltipStyle} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-card rounded-3xl p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-xl font-bold">{value}</p>
    </div>
  );
}
