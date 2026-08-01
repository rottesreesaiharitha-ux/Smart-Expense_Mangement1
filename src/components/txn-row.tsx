import { formatINR, type Txn } from "@/lib/wallet";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TxnRow({ txn, onDelete }: { txn: Txn; onDelete?: () => void }) {
  return (
    <tr className="border-t border-border/70">
      <td className="py-3 pr-3 text-muted-foreground">{txn.date}</td>
      <td className="py-3 pr-3 font-medium">
        {txn.category}
        {txn.note && <span className="block text-xs text-muted-foreground">{txn.note}</span>}
      </td>
      <td className={cn("py-3 pr-3 font-semibold", txn.type === "income" ? "text-success" : "text-expense")}>
        {txn.type === "income" ? "+" : "−"}
        {formatINR(txn.amount)}
      </td>
      <td className="py-3 pr-3">
        <Badge variant={txn.type === "income" ? "secondary" : "outline"}>
          {txn.type === "income" ? "Income" : "Expense"}
        </Badge>
      </td>
      <td className="py-3 text-xs text-muted-foreground">
        {txn.status}
        {onDelete && (
          <button onClick={onDelete} className="ml-3 font-medium text-expense hover:underline">
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}
