import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type TxnType = "income" | "expense";

export type Txn = {
  id: string;
  type: TxnType;
  amount: number;
  category: string;
  date: string; // yyyy-mm-dd
  note?: string;
  status: "Completed" | "Verified" | "Pending";
};

export type SessionUser = {
  name: string;
  email: string;
  username: string;
};

const TXN_KEY = "apexwallet.transactions";
const USER_KEY = "apexwallet.session";
const BUDGET_KEY = "apexwallet.budget";

export const INCOME_CATEGORIES = [
  "Salary",
  "Investments",
  "Freelance",
  "Green Bonds",
  "Refunds",
];

export const EXPENSE_CATEGORIES = [
  "Groceries",
  "Eco-Travel",
  "Utilities",
  "Rent",
  "Wellness",
  "Subscriptions",
];

const SEED: Txn[] = [
  { id: "s1", type: "income", amount: 84000, category: "Salary", date: "2026-07-01", status: "Verified" },
  { id: "s2", type: "income", amount: 14400, category: "Investments", date: "2026-07-06", status: "Completed" },
  { id: "s3", type: "expense", amount: 12400, category: "Rent", date: "2026-07-03", status: "Completed" },
  { id: "s4", type: "expense", amount: 7800, category: "Groceries", date: "2026-07-09", status: "Completed" },
  { id: "s5", type: "expense", amount: 5200, category: "Eco-Travel", date: "2026-07-14", status: "Verified" },
  { id: "s6", type: "expense", amount: 4300, category: "Utilities", date: "2026-07-18", status: "Completed" },
  { id: "s7", type: "expense", amount: 2600, category: "Wellness", date: "2026-07-22", status: "Completed" },
  { id: "s8", type: "expense", amount: 1900, category: "Subscriptions", date: "2026-07-27", status: "Pending" },
];

export const OPENING_BALANCE = 78300;
export const SAVINGS_VAULT = 64000;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

type WalletCtx = {
  ready: boolean;
  transactions: Txn[];
  user: SessionUser | null;
  budget: number;
  addTransaction: (t: Omit<Txn, "id" | "status">) => void;
  removeTransaction: (id: string) => void;
  setBudget: (n: number) => void;
  login: (u: SessionUser) => void;
  logout: () => void;
  updateProfile: (u: Partial<SessionUser>) => void;
  totals: { balance: number; income: number; expense: number; vault: number };
};

const Ctx = createContext<WalletCtx | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [transactions, setTransactions] = useState<Txn[]>(SEED);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [budget, setBudgetState] = useState(60000);

  useEffect(() => {
    setTransactions(read<Txn[]>(TXN_KEY, SEED));
    setUser(read<SessionUser | null>(USER_KEY, null));
    setBudgetState(read<number>(BUDGET_KEY, 60000));
    setReady(true);
  }, []);

  const persist = useCallback((next: Txn[]) => {
    setTransactions(next);
    localStorage.setItem(TXN_KEY, JSON.stringify(next));
  }, []);

  const addTransaction: WalletCtx["addTransaction"] = useCallback(
    (t) => {
      const entry: Txn = {
        ...t,
        id: `t${Date.now()}${Math.round(Math.random() * 999)}`,
        status: "Completed",
      };
      setTransactions((prev) => {
        const next = [entry, ...prev];
        localStorage.setItem(TXN_KEY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const removeTransaction = useCallback((id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      localStorage.setItem(TXN_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setBudget = useCallback((n: number) => {
    setBudgetState(n);
    localStorage.setItem(BUDGET_KEY, JSON.stringify(n));
  }, []);

  const login = useCallback((u: SessionUser) => {
    setUser(u);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
  }, []);

  const updateProfile = useCallback((u: Partial<SessionUser>) => {
    setUser((prev) => {
      const next = { ...(prev ?? { name: "", email: "", username: "" }), ...u };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const totals = useMemo(() => {
    const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return {
      income,
      expense,
      balance: OPENING_BALANCE + income - expense,
      vault: SAVINGS_VAULT,
    };
  }, [transactions]);

  const value = useMemo<WalletCtx>(
    () => ({
      ready,
      transactions,
      user,
      budget,
      addTransaction,
      removeTransaction,
      setBudget,
      login,
      logout,
      updateProfile,
      totals,
    }),
    [ready, transactions, user, budget, addTransaction, removeTransaction, setBudget, login, logout, updateProfile, totals],
  );

  // eslint-disable-next-line react/jsx-no-constructed-context-values
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWallet() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}

export function formatINR(n: number) {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n)}`;
}

export function persistNothing() {}
