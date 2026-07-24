import admin from "firebase-admin";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const serviceAccount = JSON.parse(
  readFileSync(resolve(__dirname, "../service-account-key.json"), "utf-8")
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const ACCOUNT_IDS = ["mcb", "meezan", "jazzcash", "cash"];

async function clearAll() {
  for (const id of ACCOUNT_IDS) {
    // Delete all transactions
    const txs = await db.collection("accounts").doc(id).collection("transactions").listDocuments();
    console.log(`Deleting ${txs.length} transactions from ${id}...`);
    for (const tx of txs) {
      await tx.delete();
    }

    // Reset balance to 0
    await db.collection("accounts").doc(id).update({ balance: 0 });
    console.log(`Reset ${id} balance to 0`);
  }
  console.log("Done! All data cleared.");
}

clearAll().catch(console.error);