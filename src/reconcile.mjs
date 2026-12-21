import {account, asset, check, money, units} from './values.mjs';
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const lex = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const id = x => typeof x === 'string' && x.trim() === x && /^[1-9][0-9]*$/.test(x);
const tag = x => typeof x === 'string' && x.length > 0 && x.trim() === x && /^[ -~]+$/.test(x);
function compute(p) {
  check(obj(p) && p.version === 1 && typeof p.network === 'string' && p.network.trim() === p.network && p.network.length > 0, 'PACKET_SCOPE');
  account(p.account);
  const scoped = s => obj(s) && s.network === p.network && s.account === p.account;
  check(Array.isArray(p.exports) && p.exports.length > 0, 'EXPORTS');
  check(scoped(p.journal) && p.journal.complete === true && Array.isArray(p.journal.postings), 'JOURNAL_SCOPE_OR_COMPLETENESS');
  const ops = new Map(), entries = new Map();
  let rawSightings = 0;
  for (const s of p.exports) {
    check(scoped(s) && Array.isArray(s.records), 'EXPORT_SCOPE');
    for (const r of s.records) {
      check(obj(r) && r.type === 'payment' && r.transaction_successful === true && !Object.keys(r).some(k => k.includes('muxed')), 'UNSUPPORTED_PAYMENT');
      check(id(r.id) && typeof r.transaction_hash === 'string' && r.transaction_hash.length === 64 && !/[^0-9a-f]/.test(r.transaction_hash), 'PAYMENT_ID_OR_HASH');
      const sender = account(r.from);
      check(account(r.to) === p.account, 'RECIPIENT');
      check(!('source_account' in r) || r.source_account === sender, 'SOURCE_CONFLICT');
      const key = asset(r), amount = units(r.amount);
      const fingerprint = JSON.stringify([sender, r.to, r.transaction_hash, key, String(amount)]);
      const old = ops.get(r.id);
      check(!old || old.fingerprint === fingerprint, 'CONFLICTING_PAYMENT');
      if (!old) ops.set(r.id, {fingerprint, key, amount, postings:[]});
      rawSightings++;
    }
  }
  check(ops.size > 0, 'NO_PAYMENTS');
  for (const j of p.journal.postings) {
    check(obj(j) && tag(j.postingId) && id(j.operationId), 'POSTING_ID');
    const op = ops.get(j.operationId);
    check(op, 'UNKNOWN_OPERATION');
    const key = asset(j), n = units(j.amount);
    check(key === op.key, 'POSTING_ASSET_MISMATCH');
    const signature = JSON.stringify([j.operationId, key, String(n)]);
    check(!entries.has(j.postingId) || entries.get(j.postingId) === signature, 'CONFLICTING_POSTING');
    if (!entries.has(j.postingId)) {
      op.postings.push({id:j.postingId, n});
      entries.set(j.postingId, signature);
    }
  }
  const totals = new Map(), rows = [];
  for (const operationId of [...ops.keys()].sort((a,b) => a.length - b.length || lex(a,b))) {
    const {key, amount, postings} = ops.get(operationId);
    postings.sort((a,b) => lex(a.id,b.id));
    const credited = postings.reduce((sum,j) => sum + j.n, 0n), diff = credited - amount;
    const status = postings.length > 1 ? 'MULTIPLE_POSTINGS' : diff < 0n ? 'SHORT' : diff > 0n ? 'OVER' : 'MATCH';
    const sums = totals.get(key) || {excess:0n, shortfall:0n};
    if (diff > 0n) sums.excess += diff; else sums.shortfall -= diff;
    totals.set(key, sums);
    rows.push({operationId, asset:key, expected:money(amount), credited:money(credited),
      difference:money(diff,true), status, postingCount:postings.length,
      postings:postings.map(j => ({id:j.id, amount:money(j.n)}))});
  }
  const byAsset = [...totals.keys()].sort(lex).map(key => ({asset:key,
    excess:money(totals.get(key).excess), shortfall:money(totals.get(key).shortfall)}));
  return {status:rows.every(r => r.status === 'MATCH') ? 'BALANCED' : 'DISCREPANCY',
    network:p.network, account:p.account, rawSightings, uniquePayments:ops.size, rows, byAsset};
}
export function reconcile(packet) {
  try { return compute(packet); }
  catch (error) { return {status:'REVIEW', issue:error.message}; }
}
