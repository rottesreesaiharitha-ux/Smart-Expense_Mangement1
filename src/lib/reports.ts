import { formatINR, type Txn } from "./wallet";

export function exportCsv(transactions: Txn[]) {
  const rows = [
    ["Date", "Category", "Type", "Amount", "Status", "Notes"],
    ...transactions.map((t) => [
      t.date,
      t.category,
      t.type,
      String(t.amount),
      t.status,
      (t.note ?? "").replace(/,/g, ";"),
    ]),
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "apexwallet-transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function printReport(transactions: Txn[], totals: { balance: number; income: number; expense: number }) {
  const win = window.open("", "_blank", "width=900,height=1000");
  if (!win) return;
  const rows = transactions
    .map(
      (t) =>
        `<tr><td>${t.date}</td><td>${t.category}</td><td>${t.type}</td><td style="text-align:right">${formatINR(
          t.amount,
        )}</td><td>${t.status}</td></tr>`,
    )
    .join("");
  win.document.write(`<!doctype html><html><head><title>ApexWallet Statement</title>
  <style>
    body{font-family:ui-sans-serif,system-ui;padding:40px;color:#0f172a}
    h1{color:#065f46;margin:0 0 4px}
    .sum{display:flex;gap:16px;margin:24px 0}
    .sum div{flex:1;border:1px solid #d1fae5;border-radius:12px;padding:12px;background:#f0fdf4}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th,td{border-bottom:1px solid #e5e7eb;padding:8px;text-align:left}
    th{background:#065f46;color:#fff}
  </style></head><body>
  <h1>ApexWallet</h1><p>Eco-Green financial statement</p>
  <div class="sum">
    <div><small>Balance</small><h3>${formatINR(totals.balance)}</h3></div>
    <div><small>Income</small><h3>${formatINR(totals.income)}</h3></div>
    <div><small>Expenses</small><h3>${formatINR(totals.expense)}</h3></div>
  </div>
  <table><thead><tr><th>Date</th><th>Category</th><th>Type</th><th style="text-align:right">Amount</th><th>Status</th></tr></thead>
  <tbody>${rows}</tbody></table></body></html>`);
  win.document.close();
  win.focus();
  win.print();
}
