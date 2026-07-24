import { useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { AccountCard } from "~/components/AccountCard";
import { TransactionModal } from "~/components/TransactionModal";
import { useFinance } from "~/lib/finance";
import { clearAllData } from "~/lib/clear-all";
import { ACCOUNTS } from "~/lib/types";
import type { AccountId, ModalMode } from "~/lib/types";

function txMonth(dateStr: string): string {
  const [d, m, y] = dateStr.split("/");
  return `20${y}-${m.padStart(2, "0")}`;
}

function currentMonth(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${mm}`;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Manager HN - Money Manager" },
    { name: "description", content: "Track your savings and expenses" },
  ];
}

export default function Home() {
  const { accounts, loading, addTransaction, removeTransaction, editBalance, totalBalance } = useFinance();
  const [selected, setSelected] = useState<{ id: AccountId; name: string; mode: ModalMode } | null>(null);
  const [viewing, setViewing] = useState<AccountId | null>(null);
  const [month, setMonth] = useState(currentMonth);

  const viewedAccount = viewing ? accounts.find((a) => a.id === viewing) : null;

  const filtered = viewedAccount
    ? viewedAccount.transactions.filter((tx) => txMonth(tx.date) === month)
    : [];

  const oldestFirst = [...filtered].reverse();
  let running = 0;
  const withBalance = oldestFirst.map((tx) => {
    running += tx.type === "add" ? tx.amount : -tx.amount;
    return { ...tx, balance: running };
  });
  const statementRows = withBalance.reverse();

  async function handleClearAll() {
    const password = prompt("Enter password to clear all data:");
    if (password !== "1973") return;
    if (confirm("Clear all transactions and reset balances to 0?")) {
      await clearAllData();
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900">
              💰 Manager HN
            </h1>
            <Link to="/statement" className="text-sm text-gray-500 hover:text-gray-900 underline">
              All Statements
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-500">
              Total:{" "}
              <span className="font-bold text-gray-900">
                Rs. {totalBalance.toLocaleString("en-US")}
              </span>
            </p>
            <button
              onClick={handleClearAll}
              className="rounded-lg border border-red-400 bg-white px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50"
            >
              Clear All
            </button>
          </div>
        </div>
      </header>

      <main className="px-6 py-6">
        <div className="flex gap-6">
          {ACCOUNTS.map((acc) => {
            const account = accounts.find((a) => a.id === acc.id) || { id: acc.id, name: acc.name, icon: acc.icon, balance: 0, transactions: [] };
            return (
              <AccountCard
                key={acc.id}
                account={account}
                selected={viewing === acc.id}
                detailOpen={viewing !== null}
                onAction={(mode) =>
                  setSelected({ id: acc.id, name: acc.name, mode })
                }
                onSelect={() => setViewing(viewing === acc.id ? null : acc.id)}
                onEditBalance={(newBalance) => editBalance(acc.id, newBalance)}
              />
            );
          })}
        </div>

        {viewedAccount && (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 px-5 pt-4 pb-2 border-b border-gray-100">
              <span className="text-lg">{viewedAccount.icon}</span>
              <h2 className="text-base font-bold text-gray-900">{viewedAccount.name} - Statement</h2>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="ml-auto border border-gray-300 rounded px-2 py-1 text-xs text-gray-700"
              />
              <button
                onClick={() => setViewing(null)}
                className="ml-2 rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              >
                Close
              </button>
            </div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="p-10 text-center text-sm text-gray-400">No transactions for this month</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-y border-gray-100 text-xs text-gray-500">
                      <th className="px-5 py-2.5 font-medium">Date</th>
                      <th className="px-5 py-2.5 font-medium">Tag</th>
                      <th className="px-5 py-2.5 font-medium">Reason</th>
                      <th className="px-5 py-2.5 font-medium text-right">Credit/Debit</th>
                      <th className="px-5 py-2.5 font-medium text-right">Balance</th>
                      <th className="px-5 py-2.5 font-medium text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statementRows.map((tx) => (
                      <tr key={tx.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                        <td className="px-5 py-2.5 text-gray-500 whitespace-nowrap text-xs">{tx.date}</td>
                        <td className="px-5 py-2.5 text-xs text-blue-600 font-medium">
                          {tx.tag || "-"}
                        </td>
                        <td className="px-5 py-2.5 text-gray-700">{tx.description}</td>
                        <td className={`px-5 py-2.5 text-right font-medium ${tx.type === "add" ? "text-green-600" : "text-red-600"}`}>
                          {tx.type === "add" ? "+" : "-"}{tx.amount.toLocaleString("en-US")}
                        </td>
                        <td className="px-5 py-2.5 text-right text-gray-900 font-medium">
                          {tx.balance.toLocaleString("en-US")}
                        </td>
                        <td className="px-5 py-2.5 text-center">
                          <button
                            onClick={() => { if (confirm("Delete this entry?")) removeTransaction(viewing!, tx.id); }}
                            className="rounded border border-red-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-red-500 hover:bg-red-50 hover:text-red-700"
                          >
                            &times;
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </main>

      {selected && (
        <TransactionModal
          accountName={selected.name}
          mode={selected.mode}
          onClose={() => setSelected(null)}
          onConfirm={(amount, description, tag) => {
            addTransaction(selected.id, selected.mode, amount, description, tag);
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}