import { createFileRoute } from "@tanstack/react-router";
import { Search, Plus, Minus, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { TxnDialog } from "@/components/txn-dialog";
import { TxnRow } from "@/components/txn-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { exportCsv } from "@/lib/reports";
import { formatINR, useWallet } from "@/lib/wallet";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — ApexWallet" },
      {
        name: "description",
        content: "Search, filter and manage every income and expense entry in your ApexWallet ledger.",
      },
      { property: "og:title", content: "Transactions — ApexWallet" },
      {
        property: "og:description",
        content: "Search, filter and manage every income and expense entry in your ApexWallet ledger.",
      },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { transactions, removeTransaction } = useWallet();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [dialog, setDialog] = useState<"income" | "expense" | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => (filter === "all" ? true : t.type === filter))
      .filter((t) =>
        q
          ? `${t.category} ${t.note ?? ""} ${t.date} ${t.amount}`.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [transactions, query, filter]);

  const net = rows.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">Transactions</h1>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            {rows.length} entries · net {formatINR(net)}
          </span>
          <div className="ml-auto flex gap-2">
            <Button size="sm" onClick={() => setDialog("income")}>
              <Plus className="size-4" /> Income
            </Button>
            <Button size="sm" variant="outline" onClick={() => setDialog("expense")}>
              <Minus className="size-4" /> Expense
            </Button>
            <Button size="sm" variant="outline" onClick={() => exportCsv(rows)}>
              <Download className="size-4" /> CSV
            </Button>
          </div>
        </div>

        <div className="glass-card flex flex-wrap gap-3 rounded-3xl p-4">
          <div className="relative min-w-52 flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search category, note, date or amount"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="income">Income only</SelectItem>
              <SelectItem value="expense">Expenses only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="glass-card overflow-x-auto rounded-3xl p-5">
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
              {rows.map((t) => (
                <TxnRow
                  key={t.id}
                  txn={t}
                  onDelete={() => {
                    removeTransaction(t.id);
                    toast.success("Entry deleted");
                  }}
                />
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No entries match your search yet.
            </p>
          )}
        </div>
      </div>

      <TxnDialog type="income" open={dialog === "income"} onOpenChange={(v) => setDialog(v ? "income" : null)} />
      <TxnDialog type="expense" open={dialog === "expense"} onOpenChange={(v) => setDialog(v ? "expense" : null)} />
    </AppShell>
  );
}
