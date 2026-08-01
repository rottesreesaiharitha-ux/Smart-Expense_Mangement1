import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ListOrdered,
  PieChart,
  Leaf,
  LogOut,
  Bell,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useWallet } from "@/lib/wallet";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ListOrdered },
  { to: "/analytics", label: "Analytics", icon: PieChart },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useWallet();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="mint-canvas min-h-screen">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-sidebar/80 backdrop-blur-xl lg:flex",
          open && "flex",
        )}
      >
        <SidebarBody pathname={pathname} onNavigate={() => setOpen(false)} onLogout={logout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-sidebar">
            <SidebarBody pathname={pathname} onNavigate={() => setOpen(false)} onLogout={logout} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/70 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
          <button
            className="grid size-9 place-items-center rounded-xl border border-border text-foreground lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold">
              Welcome back, {user?.name?.split(" ")[0] ?? "Aarav"} 🌱
            </p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Apex Eco-Green Member · Sustainable balance in focus
            </p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative grid size-9 place-items-center rounded-xl border border-border" aria-label="Notifications">
              <Bell className="size-4" />
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-expense text-[10px] font-semibold text-expense-foreground">
                3
              </span>
            </button>
            <div className="gradient-emerald grid size-9 place-items-center rounded-xl text-sm font-semibold text-primary-foreground">
              {(user?.name ?? "Aarav Mehta")
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("")}
            </div>
          </div>
        </header>

        <main className="px-4 pb-28 pt-6 sm:px-6 lg:pb-10">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-xl lg:hidden">
        <ul className="mx-auto flex max-w-md">
          {NAV.map((item) => {
            const active = pathname === item.to;
            return (
              <li key={item.to} className="flex-1">
                <Link
                  to={item.to}
                  className={cn(
                    "flex flex-col items-center gap-1 py-3 text-[11px] font-medium transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function SidebarBody({
  pathname,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <Link to="/" className="flex items-center gap-2 px-5 py-6" onClick={onNavigate}>
        <span className="gradient-emerald grid size-9 place-items-center rounded-xl text-primary-foreground">
          <Leaf className="size-5" />
        </span>
        <span className="font-display text-lg font-bold tracking-tight">ApexWallet</span>
      </Link>
      <ul className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map((item) => {
          const active = pathname === item.to;
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="m-3 rounded-2xl border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground">Carbon offset this month</p>
        <p className="font-display text-xl font-bold text-primary">42.6 kg CO₂</p>
        <button
          onClick={onLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-expense"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </>
  );
}
