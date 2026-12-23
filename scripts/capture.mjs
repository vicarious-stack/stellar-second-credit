/**
 * Rebuild data/testnet-capture.json from Testnet (no key needed):
 *
 *   node scripts/capture.mjs
 *
 * The second read resumes after the first payment, not after the last one seen,
 * so one payment is read twice, as it would be by an importer that crashed
 * before saving its cursor.
 */
import {writeFileSync} from 'node:fs';
import {NETWORK, getJson, readPayments} from '../src/horizon.mjs';

const account = 'GC77EQELTIF7TLP3KKRCYGRB2VADYPZYXUC3VKRIAHKYZTZUL7FNEI5B';
const payer = 'GDQKVOPO47PZAQNRJ64SKD5S5I3SPPRJ3NC3PPNS64OLBJTUWKB5EGCC';

const first = await readPayments(account, {limit: 3});
const second = await readPayments(account, {limit: 3, after: first.records[0].id});
const exports = [first, second].map(({source, records, skipped}) => ({source, records, skipped}));

const hashes = [...new Set(exports.flatMap(e => e.records).map(r => r.transaction_hash))];
const transactions = [];
for (const hash of hashes) {
  const {ledger, created_at: createdAt} = await getJson(`/transactions/${hash}`);
  transactions.push({hash, ledger, createdAt});
}

const capture = {network: NETWORK, account, payer, capturedAt: new Date().toISOString(), transactions, exports};
writeFileSync(new URL('../data/testnet-capture.json', import.meta.url), JSON.stringify(capture, null, 2) + '\n');
console.log(`Saved ${transactions.length} transactions, ${exports.length} overlapping exports.`);
