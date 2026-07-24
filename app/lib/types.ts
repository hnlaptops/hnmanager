export type AccountId = "mcb" | "meezan" | "jazzcash" | "cash";

export interface Transaction {
  id: string;
  type: "add" | "remove";
  amount: number;
  description: string;
  tag?: string;
  date: string;
  createdAt: number;
}

export interface Account {
  id: AccountId;
  name: string;
  icon: string;
  balance: number;
  transactions: Transaction[];
}

export const ACCOUNTS: { id: AccountId; name: string; icon: string }[] = [
  { id: "mcb", name: "MCB Account", icon: "🏦" },
  { id: "meezan", name: "Meezan Account", icon: "🏛️" },
  { id: "jazzcash", name: "JazzCash", icon: "📱" },
  { id: "cash", name: "Cash", icon: "💵" },
];

export type ModalMode = "add" | "remove";
