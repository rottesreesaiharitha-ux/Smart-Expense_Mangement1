import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Leaf,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  ShieldCheck,
  PiggyBank,
  BarChart3,
  Sprout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/wallet";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ApexWallet — Sustainable Wealth & Expense Tracking" },
      {
        name: "description",
        content:
          "Track expenses, automate savings vaults and read deep analytics on your money — ApexWallet is eco-conscious neo-banking for everyday people.",
      },
      { property: "og:title", content: "ApexWallet — Sustainable Wealth & Expense Tracking" },
      {
        property: "og:description",
        content:
          "Eco-conscious neo-banking: expense tracking, savings vaults and deep financial analytics in one clean dashboard.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: Sprout,
    title: "Carbon & Expense Tracking",
    body: "Every transaction is tagged with a category and carbon weight, so you see cost and impact side by side.",
  },
  {
    icon: PiggyBank,
    title: "Automated Savings Vaults",
    body: "Round-ups and the 30% rule move money into green vaults the moment your inflow lands.",
  },
  {
    icon: BarChart3,
    title: "Deep Financial Analytics",
    body: "Weekly and monthly cash-flow charts reveal habits before they become patterns.",
  },
];

function Landing() {
  return (
    <div className="mint-canvas min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-6">
        <span className="gradient-emerald grid size-9 place-items-center rounded-xl text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        <span className="font-display text-lg font-bold">ApexWallet</span>
        <nav className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/login">Secure Login</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/register">Open Free Account</Link>
          </Button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="size-3.5" /> Eco-Green tier · zero setup
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Sustainable Wealth Management &amp; Smart Expense Tracking
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            ApexWallet gives you a bank-grade view of every rupee — inflow, outflow, vaults and
            carbon footprint — without spreadsheets, statements or sign-up friction.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/register">Open Free Account</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/login">Secure Login</Link>
            </Button>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Vault APY</dt>
              <dd className="font-display text-lg font-semibold">7.4%</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Trees funded</dt>
              <dd className="font-display text-lg font-semibold">128k</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Members</dt>
              <dd className="font-display text-lg font-semibold">92,400</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center gap-3">
              <span className="gradient-emerald grid size-10 place-items-center rounded-2xl text-primary-foreground">
                <Wallet className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Available Balance</p>
                <p className="font-display text-3xl font-bold">{formatINR(142500)}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <PreviewStat label="Monthly Inflow" value={98400} up />
              <PreviewStat label="Monthly Outflow" value={34200} />
            </div>
          </div>
          <div className="glass-card rounded-3xl p-6">
            <p className="text-sm font-semibold">Eco vault progress</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatINR(64000)} of {formatINR(100000)} goal
            </p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="gradient-emerald h-full w-[64%] rounded-full" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="text-2xl font-bold sm:text-3xl">Built for conscious money</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="glass-card rounded-3xl p-6">
              <span className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-border/70 py-8 text-center text-xs text-muted-foreground">
        ApexWallet · Demo experience with local-only data
      </footer>
    </div>
  );
}

function PreviewStat({ label, value, up }: { label: string; value: number; up?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-center gap-1 font-display text-lg font-semibold">
        {up ? (
          <ArrowUpRight className="size-4 text-success" />
        ) : (
          <ArrowDownRight className="size-4 text-expense" />
        )}
        {formatINR(value)}
      </p>
    </div>
  );
}
