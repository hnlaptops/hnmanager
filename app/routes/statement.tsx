import { useState } from "react";
import { useFinance } from "~/lib/finance";
import type { Route } from "./+types/statement";
import { Link } from "react-router";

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
    { title: "All Statements - Manager HN" },
    { name: "description", content: "Combined statement of all accounts" },
  ];
}

export default function Statement() {
  const { accounts, totalBalance, removeTransaction } = useFinance();
  const [month, setMonth] = useState(currentMonth);
  const [search, setSearch] = useState("");

  const allTransactions = accounts.flatMap((acc) =>
    acc.transactions.map((tx) => ({ ...tx, accountName: acc.name, accountIcon: acc.icon, accountId: acc.id }))
  ).filter((tx) => txMonth(tx.date) === month);

  const lowerSearch = search.toLowerCase();
  const filtered = (search
    ? allTransactions.filter((tx) =>
        [tx.accountName, tx.tag, tx.description].some(
          (field) => field && field.toLowerCase().includes(lowerSearch)
        )
      )
    : allTransactions
  ).sort((a, b) => {
    const da = a.date.split("/").reverse().join("-");
    const db = b.date.split("/").reverse().join("-");
    const dateCmp = db.localeCompare(da);
    if (dateCmp !== 0) return dateCmp;
    return b.id.localeCompare(a.id);
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900">&larr; Home</Link>
            <h1 className="text-xl font-bold text-gray-900">All Statements</h1>
          </div>
          <p className="text-sm text-gray-500">
            Total:{" "}
            <span className="font-bold text-gray-900">
              Rs. {totalBalance.toLocaleString("en-US")}
            </span>
          </p>
        </div>
      </header>

      <main className="px-6 py-6">
        <div className="mb-4 flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-700"
          />
          <input
            type="text"
            placeholder="Search by bank, tag, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-700 placeholder-gray-400"
          />
        </div>
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          {filtered.length === 0 ? (
            <p className="p-10 text-center text-sm text-gray-400">No transactions yet</p>
          ) : (
            <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-y border-gray-100 text-xs text-gray-500">
                      <th className="px-5 py-2.5 font-medium">Date</th>
                      <th className="px-5 py-2.5 font-medium">Account</th>
                      <th className="px-5 py-2.5 font-medium">Tag</th>
                      <th className="px-5 py-2.5 font-medium">Reason</th>
                      <th className="px-5 py-2.5 font-medium text-right">Credit/Debit</th>
                      <th className="px-5 py-2.5 font-medium text-center">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((tx) => (
                      <tr key={tx.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                        <td className="px-5 py-2.5 text-gray-500 whitespace-nowrap text-xs">
                          {tx.date}
                        </td>
                        <td className="px-5 py-2.5 text-gray-700">
                          {tx.accountIcon} {tx.accountName}
                        </td>
                        <td className="px-5 py-2.5 text-xs text-blue-600 font-medium">
                          {tx.tag || "-"}
                        </td>
                        <td className="px-5 py-2.5 text-gray-700">{tx.description}</td>
                        <td
                          className={`px-5 py-2.5 text-right font-medium ${
                            tx.type === "add" ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {tx.type === "add" ? "+" : "-"}{tx.amount.toLocaleString("en-US")}
                        </td>
                        <td className="px-5 py-2.5 text-center">
                          <button
                            onClick={() => { if (confirm("Delete this entry?")) removeTransaction(tx.accountId, tx.id); }}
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
      </main>
    </div>
  );
}
