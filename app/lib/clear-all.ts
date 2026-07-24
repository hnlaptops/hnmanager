import { collection, deleteDoc, doc, getDocs, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "~/firebase/firebase";

const ACCOUNT_IDS = ["mcb", "meezan", "jazzcash", "cash"] as const;

export async function clearAllData() {
  for (const id of ACCOUNT_IDS) {
    const batch = writeBatch(db);
    const txs = await getDocs(collection(db, "accounts", id, "transactions"));
    for (const tx of txs.docs) {
      batch.delete(doc(db, "accounts", id, "transactions", tx.id));
    }
    batch.update(doc(db, "accounts", id), { balance: 0 });
    await batch.commit();
  }
}