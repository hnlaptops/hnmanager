import { doc, collection, onSnapshot, addDoc, deleteDoc, updateDoc, query, orderBy, getDoc, setDoc } from "firebase/firestore";
import { db } from "~/firebase/firebase";
import type { Account, AccountId, Transaction } from "./types";

const ACCOUNT_IDS: AccountId[] = ["mcb", "meezan", "jazzcash", "cash"];

const ACCOUNT_META: Record<AccountId, { name: string; icon: string }> = {
  mcb: { name: "MCB Account", icon: "\u{1F3E6}" },
  meezan: { name: "Meezan Account", icon: "\u{1F3DB}" },
  jazzcash: { name: "JazzCash", icon: "\u{1F4F1}" },
  cash: { name: "Cash", icon: "\u{1F4B5}" },
};

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "numeric",
    year: "2-digit",
  });
}

async function ensureAccountDoc(id: AccountId) {
  const ref = doc(db, "accounts", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { id, name: ACCOUNT_META[id].name, icon: ACCOUNT_META[id].icon, balance: 0 });
  }
  return ref;
}

export function subscribeAccounts(onData: (accounts: Account[]) => void): () => void {
  const unsubs: (() => void)[] = [];
  const state = new Map<AccountId, { balance: number; transactions: Transaction[] }>();

  ACCOUNT_IDS.forEach((id) => {
    state.set(id, { balance: 0, transactions: [] });
    ensureAccountDoc(id);

    const docUnsub = onSnapshot(doc(db, "accounts", id), (snap) => {
      if (snap.exists()) {
        state.get(id)!.balance = snap.data().balance ?? 0;
      }
      emit();
    });

    const txQuery = query(collection(db, "accounts", id, "transactions"), orderBy("createdAt", "desc"));
    const txUnsub = onSnapshot(txQuery, (snap) => {
      state.get(id)!.transactions = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as unknown as Transaction[];
      emit();
    });

    unsubs.push(docUnsub, txUnsub);
  });

  let lastJson = "";
  function emit() {
    const accounts: Account[] = ACCOUNT_IDS.map((id) => {
      const s = state.get(id)!;
      return {
        id,
        name: ACCOUNT_META[id].name,
        icon: ACCOUNT_META[id].icon,
        balance: s.balance,
        transactions: s.transactions,
      };
    });
    const json = JSON.stringify(accounts);
    if (json === lastJson) return;
    lastJson = json;
    onData(accounts);
  }

  return () => unsubs.forEach((u) => u());
}

export async function addTransactionToFirestore(
  accountId: AccountId,
  type: Transaction["type"],
  amount: number,
  description: string,
  tag?: string
) {
  const txCollection = collection(db, "accounts", accountId, "transactions");
  const accountRef = doc(db, "accounts", accountId);

  const transaction = {
    type,
    amount,
    description,
    tag: tag || "",
    date: formatDate(new Date()),
    createdAt: Date.now(),
  };

  const txRef = await addDoc(txCollection, transaction);
  const balanceChange = type === "add" ? amount : -amount;
  const snap = await getDoc(accountRef);
  const currentBalance = snap.data()?.balance ?? 0;
  await updateDoc(accountRef, { balance: currentBalance + balanceChange });

  return txRef.id;
}

export async function removeTransactionFromFirestore(accountId: AccountId, transactionId: string) {
  const txRef = doc(db, "accounts", accountId, "transactions", transactionId);
  const accountRef = doc(db, "accounts", accountId);

  const txSnap = await getDoc(txRef);
  if (!txSnap.exists()) return;

  const txData = txSnap.data() as Transaction;
  const balanceChange = txData.type === "add" ? -txData.amount : txData.amount;

  await deleteDoc(txRef);
  const snap = await getDoc(accountRef);
  const currentBalance = snap.data()?.balance ?? 0;
  await updateDoc(accountRef, { balance: currentBalance + balanceChange });
}

export async function editBalanceOnFirestore(accountId: AccountId, newBalance: number) {
  const accountRef = doc(db, "accounts", accountId);
  const snap = await getDoc(accountRef);
  const currentBalance = snap.data()?.balance ?? 0;
  const diff = newBalance - currentBalance;

  if (diff === 0) return;

  const txCollection = collection(db, "accounts", accountId, "transactions");

  const transaction = {
    type: diff > 0 ? "add" as const : "remove" as const,
    amount: Math.abs(diff),
    description: "edited",
    tag: "",
    date: formatDate(new Date()),
    createdAt: Date.now(),
  };

  await addDoc(txCollection, transaction);
  await updateDoc(accountRef, { balance: newBalance });
}
