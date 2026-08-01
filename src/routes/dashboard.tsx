import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Minus,
  FileText,
  Download,
  Lightbulb,
  Pencil,
} from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ComposedChart,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { TxnDialog } from "@/components/txn-dialog";
import { TxnRow } from "@/components/txn-row";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { categoryBreakdown, monthlySeries, PIE_COLORS } from "@/lib/chart-data";
import { exportCsv, printReport } from "@/lib/reports";
import { formatINR, useWallet } from "@/lib/wallet";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ApexWallet" },
      {
        name: "description",
        content: "Your balance, cash flow, savings vault and spending analytics in one eco-clean view.",
      },
      { property: "og:title", content: "Dashboard — ApexWallet" },
      {
        property: "og:description",
        content: "Your balance, cash flow, savings vault and spending analytics in one eco-clean view.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { transactions, totals, budget, user } = useWallet();
  const [dialog, setDialog] = useState<"income" | "expense" | null>(null);
  const series = monthlySeries(transactions);
  const pie = categoryBreakdown(transactions);
  const used = Math.min(100, Math.round((totals.expense / budget) * 100));

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon={Wallet} label="Total Balance" value={totals.balance} tone="primary" />
          <MetricCard icon={TrendingUp} label="Monthly Income" value={totals.income} tone="success" />
          <MetricCard icon={TrendingDown} label="Monthly Expenses" value={totals.expense} tone="expense" />
          <MetricCard icon={PiggyBank} label="Savings Vault" value={totals.vault} tone="warning" />
        </div>

        <div className="glass-card flex flex-wrap gap-3 rounded-3xl p-5">
          <Button onClick={() => setDialog("income")}>
            <Plus className="size-4" /> Deposit Funds
          </Button>
          <Button variant="outline" onClick={() => setDialog("expense")}>
            <Minus className="size-4" /> Log Expense
          </Button>
          <Button variant="outline" onClick={() => printReport(transactions, totals)}>
            <FileText className="size-4" /> Generate PDF Report
          </Button>
          <Button variant="outline" onClick={() => exportCsv(transactions)}>
            <Download className="size-4" /> Export CSV Data
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <section className="glass-card rounded-3xl p-5">
            <h2 className="text-base font-semibold">Cash Flow: Income vs Expense</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={series}>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} width={60} />
                  <Tooltip
                    formatter={(v) => formatINR(Number(v))}
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--color-border)",
                      background: "var(--color-card)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="var(--color-success)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="var(--color-expense)" radius={[8, 8, 0, 0]} />
                  <Line type="monotone" dataKey="income" stroke="var(--color-primary)" strokeWidth={2} dot={false} legendType="none" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card rounded-3xl p-5">
            <h2 className="text-base font-semibold">Monthly Spending Distribution</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3}>
                    {pie.map((entry, i) => (
                      <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length] ?? "var(--color-primary)"} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatINR(Number(v))}
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--color-border)",
                      background: "var(--color-card)",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <section className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Recent Transactions</h2>
              <Button asChild variant="ghost" size="sm">
                <Link to="/transactions">View All</Link>
              </Button>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Date</th>
                    <th className="py-2 pr-3 font-medium">Category</th>
                    <th className="py-2 pr-3 font-medium">Amount</th>
                    <th className="py-2 pr-3 font-medium">Type</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 6).map((t) => (
                    <TxnRow key={t.id} txn={t} />
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-4">
            <section className="glass-card rounded-3xl p-5">
              <h2 className="text-base font-semibold">Monthly Budget Tracker</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatINR(totals.expense)} of {formatINR(budget)} utilised
              </p>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all", used > 85 ? "bg-expense" : "gradient-emerald")}
                  style={{ width: `${used}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{used}% of your eco-budget used</p>
            </section>

            <ProfileCard />

            <section className="glass-card rounded-3xl p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Lightbulb className="size-4 text-warning" /> Financial Tips
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• Automate 30% of every inflow into your green vault.</li>
                <li>• Cap Eco-Travel at 10% of monthly outflow.</li>
                <li>• Review subscriptions weekly — silent leaks add up.</li>
                <li>• Keep 3 months of expenses as a liquid buffer.</li>
              </ul>
            </section>
          </div>
        </div>

        <p className="pb-2 text-center text-xs text-muted-foreground">
          Signed in as {user?.email ?? "demo@apexwallet.app"} · data stored locally on this device
        </p>
      </div>

      <TxnDialog type="income" open={dialog === "income"} onOpenChange={(v) => setDialog(v ? "income" : null)} />
      <TxnDialog type="expense" open={dialog === "expense"} onOpenChange={(v) => setDialog(v ? "expense" : null)} />
    </AppShell>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Wallet;
  label: string;
  value: number;
  tone: "primary" | "success" | "expense" | "warning";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/15 text-success",
    expense: "bg-expense/10 text-expense",
    warning: "bg-warning/15 text-warning",
  } as const;
  return (
    <div className="glass-card rounded-3xl p-5">
      <span className={cn("grid size-10 place-items-center rounded-2xl", tones[tone])}>
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-xs text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-bold">{formatINR(value)}</p>
    </div>
  );
}

function ProfileCard() {
  const { user, updateProfile } = useWallet();
  const [name, setName] = useState(user?.name ?? "Aarav Mehta");
  const [email, setEmail] = useState(user?.email ?? "aarav@apexwallet.app");
  const [open, setOpen] = useState(false);

  return (
    <section className="glass-card rounded-3xl p-5">
      <div className="flex items-center gap-3">
        <span className="gradient-emerald grid size-11 place-items-center rounded-2xl font-semibold text-primary-foreground">
          {(user?.name ?? "Aarav Mehta")
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user?.name ?? "Aarav Mehta"}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email ?? "aarav@apexwallet.app"}</p>
        </div>
      </div>
      <Badge className="mt-4">Apex Eco-Green Member</Badge>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="mt-4 w-full">
            <Pencil className="size-3.5" /> Edit Profile
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Edit profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pname">Full name</Label>
              <Input id="pname" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pemail">Email</Label>
              <Input id="pemail" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                updateProfile({ name, email });
                setOpen(false);
              }}
              className="w-full"
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
