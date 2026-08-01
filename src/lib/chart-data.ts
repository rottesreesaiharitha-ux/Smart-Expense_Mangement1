import { type Txn } from "@/lib/wallet";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthlySeries(transactions: Txn[]) {
  const map = new Map<string, { month: string; income: number; expense: number }>();
  for (const t of transactions) {
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
    const row = map.get(key) ?? { month: label, income: 0, expense: 0 };
    row[t.type] += t.amount;
    map.set(key, row);
  }
  return [...map.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, v]) => v);
}

export function categoryBreakdown(transactions: Txn[]) {
  const map = new Map<string, number>();
  for (const t of transactions.filter((x) => x.type === "expense")) {
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function weeklySeries(transactions: Txn[]) {
  const buckets = [
    { week: "Week 1", income: 0, expense: 0 },
    { week: "Week 2", income: 0, expense: 0 },
    { week: "Week 3", income: 0, expense: 0 },
    { week: "Week 4+", income: 0, expense: 0 },
  ];
  for (const t of transactions) {
    const day = Number(t.date.slice(8, 10));
    const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    const bucket = buckets[idx];
    if (bucket) bucket[t.type] += t.amount;
  }
  return buckets;
}

export const PIE_COLORS = [
  "var(--color-primary)",
  "var(--color-success)",
  "var(--color-expense)",
  "var(--color-warning)",
  "var(--color-chart-5)",
  "var(--color-accent-foreground)",
];
