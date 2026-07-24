import { useState, useCallback, useEffect } from "react";
import type { Account, AccountId, Transaction } from "./types";
import { subscribeAccounts, addTransactionToFirestore, removeTransactionFromFirestore, editBalanceOnFirestore } from "./firebase-service";

export function useFinance() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeAccounts((data) => {
      setAccounts(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const addTransaction = useCallback(
    (accountId: AccountId, type: Transaction["type"], amount: number, description: string, tag?: string) => {
      addTransactionToFirestore(accountId, type, amount, description, tag);
    },
    [],
  );

  const removeTransaction = useCallback(
    (accountId: AccountId, transactionId: string) => {
      removeTransactionFromFirestore(accountId, transactionId);
    },
    [],
  );

  const editBalance = useCallback(
    (accountId: AccountId, newBalance: number) => {
      editBalanceOnFirestore(accountId, newBalance);
    },
    [],
  );

  const getAccount = useCallback(
    (id: AccountId) => accounts.find((a) => a.id === id),
    [accounts],
  );

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return { accounts, loading, addTransaction, removeTransaction, editBalance, getAccount, totalBalance };
}