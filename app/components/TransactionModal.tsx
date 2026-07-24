import { useState } from "react";
import type { ModalMode } from "~/lib/types";

const ADD_TAGS = ["laptop", "profit", "rent"];
const REMOVE_TAGS = ["fees", "bill", "qamaeti", "stock", "laptop", "rent"];

interface Props {
  accountName: string;
  mode: ModalMode;
  onClose: () => void;
  onConfirm: (amount: number, description: string, tag: string) => void;
}

export function TransactionModal({ accountName, mode, onClose, onConfirm }: Props) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [customTag, setCustomTag] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    const finalTag = tag === "other" ? customTag.trim() : tag;
    onConfirm(num, description.trim(), finalTag);
    setAmount("");
    setDescription("");
    setTag("");
    setCustomTag("");
  };

  const title = mode === "add" ? "Add Money" : "Remove Money";
  const btnColor = mode === "add"
    ? "bg-green-600 hover:bg-green-500"
    : "bg-red-600 hover:bg-red-500";

  const tags = mode === "add" ? ADD_TAGS : REMOVE_TAGS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold text-gray-900">
          {title} - {accountName}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Amount (PKR)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 5000"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tag <span className="text-gray-400">(optional)</span></label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => { setTag(""); setCustomTag(""); }}
                className={`rounded px-2.5 py-1 text-xs font-medium border ${
                  tag === ""
                    ? "bg-gray-200 text-gray-700 border-gray-400"
                    : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                }`}
              >
                none
              </button>
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setTag(t); setCustomTag(""); }}
                  className={`rounded px-2.5 py-1 text-xs font-medium border ${
                    tag === t
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {t}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTag("other")}
                className={`rounded px-2.5 py-1 text-xs font-medium border ${
                  tag === "other"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                }`}
              >
                other
              </button>
            </div>
            {tag === "other" && (
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Enter tag"
                className="mt-2 block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Salary, Groceries, etc."
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white ${btnColor} focus:outline-none focus:ring-2 focus:ring-offset-2`}
            >
              {mode === "add" ? "Add" : "Remove"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
