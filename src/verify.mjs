import {isDeepStrictEqual} from 'node:util';
import {NETWORK, getJson, toExport} from './horizon.mjs';
import {check} from './values.mjs';

/**
 * Ask Testnet whether the saved payments are really there: each transaction
 * succeeded, was sent by the project's account, and contains exactly the saved
 * operations. The simulated journal is not evidence and is not checked.
 */
export async function verify(capture, fetchImpl) {
  try {
    check(capture.network === NETWORK && capture.transactions.length > 0, 'CAPTURE');
    const saved = new Map(capture.exports.flatMap(e => e.records).map(r => [r.id, r]));
    const transactions = [];
    let confirmed = 0;
    for (const {hash, ledger} of capture.transactions) {
      const live = await getJson(`/transactions/${hash}`, fetchImpl);
      check(live.successful === true && live.source_account === capture.payer && live.ledger === ledger,
        'TRANSACTION_MISMATCH');
      const page = await getJson(`/transactions/${hash}/operations?order=asc&limit=200`, fetchImpl);
      const {records} = toExport(page._embedded.records, capture.account);
      for (const record of records) check(isDeepStrictEqual(record, saved.get(record.id)), 'PAYMENT_MISMATCH');
      check(records.length === [...saved.values()].filter(r => r.transaction_hash === hash).length,
        'PAYMENT_MISMATCH');
      confirmed += records.length;
      transactions.push({hash, ledger, payments: records.length});
    }
    check(confirmed === saved.size, 'UNLISTED_TRANSACTION');
    return {status: 'VERIFIED', network: NETWORK, account: capture.account, payer: capture.payer,
      payments: confirmed, transactions, notChecked: 'journal postings (simulated)'};
  } catch (error) {
    const unavailable = error.message === 'HORIZON_UNAVAILABLE' || error.message === 'HORIZON_NOT_FOUND';
    return {status: unavailable ? 'REVIEW' : 'MISMATCH', issue: error.message,
      ...(unavailable && {hint: 'Testnet is periodically reset; the saved capture still replays offline.'})};
  }
}
