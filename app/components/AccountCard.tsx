import { useState, useRef, useEffect } from "react";
import type { Account, ModalMode } from "~/lib/types";

interface Props {
  account: Account;
  selected: boolean;
  detailOpen: boolean;
  onAction: (mode: ModalMode) => void;
  onSelect: () => void;
  onEditBalance: (newBalance: number) => void;
}

export function AccountCard({ account, selected, detailOpen, onAction, onSelect, onEditBalance }: Props) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rows = [...account.transactions];

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  function startEdit(e: React.MouseEvent) {
    e.stopPropagation();
    setEditValue(String(account.balance));
    setEditing(true);
  }

  function finishEdit() {
    setEditing(false);
    const num = parseFloat(editValue);
    if (!isNaN(num) && num !== account.balance) {
      onEditBalance(num);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    } else if (e.key === "Escape") {
      setEditing(false);
    }
  }

  return (
    <div
      onClick={onSelect}
      className={`flex-1 min-w-[200px] rounded-xl border bg-white shadow-sm cursor-pointer transition ${
        selected ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className="flex flex-col items-center gap-1 border-b border-gray-100 p-5">
        <span className="text-3xl">{account.icon}</span>
        <h3 className="text-base font-semibold text-gray-900">{account.name}</h3>
        {editing ? (
          <input
            ref={inputRef}
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            className="text-3xl font-bold text-center text-gray-900 bg-transparent border-b-2 border-blue-500 w-48 outline-none"
          />
        ) : (
          <span
            onClick={startEdit}
            className={`text-3xl font-bold cursor-pointer hover:opacity-70 ${
              account.balance >= 0 ? "text-green-800" : "text-red-600"
            }`}
            title="Click to edit balance"
          >
            Rs. {account.balance.toLocaleString("en-US")}
          </span>
        )}
        <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onAction("add")}
            className="rounded-lg border-2 border-green-600 bg-white px-4 py-2 text-lg font-bold text-green-600 hover:bg-green-50"
          >
            +
          </button>
          <button
            onClick={() => onAction("remove")}
            className="rounded-lg border-2 border-red-600 bg-white px-4 py-2 text-lg font-bold text-red-600 hover:bg-red-50"
          >
            -
          </button>
        </div>
      </div>

      {!detailOpen && (
      <div>
        <div className="overflow-x-auto max-h-40 overflow-y-auto">
          {rows.length === 0 ? (
            <p className="p-5 text-center text-sm text-gray-400">No transactions yet</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-gray-100 text-xs text-gray-500">
                  <th className="px-5 py-2.5 font-medium">Date</th>
                  <th className="px-5 py-2.5 font-medium">Reason</th>
                  <th className="px-5 py-2.5 font-medium text-right">Credit/Debit</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tx) => (
                  <tr key={tx.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-2.5 text-gray-500 whitespace-nowrap text-xs">{tx.date}</td>
                    <td className="px-5 py-2.5 text-gray-700">{tx.description}</td>
                    <td className={`px-5 py-2.5 text-right font-medium ${tx.type === "add" ? "text-green-600" : "text-red-600"}`}>
                      {tx.type === "add" ? "+" : "-"}{tx.amount.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
