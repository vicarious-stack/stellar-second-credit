import {readFileSync} from 'node:fs';

export const capture = JSON.parse(readFileSync(new URL('../data/testnet-capture.json', import.meta.url), 'utf8'));

/**
 * Two overlapping reads of this project's own Testnet payments, plus a simulated
 * journal. `double` credits the payment that both reads saw a second time.
 */
export function demo(mode) {
  if (!['repeat','double'].includes(mode)) throw new Error('DEMO_MODE');
  const {network, account} = capture, scope = {network, account};
  const exports = capture.exports.map(e => ({...scope, source: e.source, records: structuredClone(e.records)}));
  const payments = new Map(exports.flatMap(e => e.records).map(r => [r.id, r]));
  const posting = (r, n) => ({postingId: `sim-${n}`, operationId: r.id, amount: r.amount,
    asset_type: r.asset_type, ...(r.asset_code && {asset_code: r.asset_code, asset_issuer: r.asset_issuer})});
  const postings = [...payments.values()].map((r, i) => posting(r, i + 1));
  if (mode === 'double') {
    const [first, second] = exports.map(e => e.records.map(r => r.id));
    const reread = payments.get(first.find(id => second.includes(id)));
    postings.push(posting(reread, postings.length + 1));
  }
  return {version: 1, ...scope, exports, journal: {...scope, complete: true, postings}};
}
