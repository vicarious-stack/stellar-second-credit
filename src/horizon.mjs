import {account} from './values.mjs';

export const HORIZON = 'https://horizon-testnet.stellar.org';
export const NETWORK = 'Test SDF Network ; September 2015';

const FIELDS = ['id','type','transaction_successful','source_account','from','to','asset_type','asset_code',
  'asset_issuer','amount','transaction_hash'];

export async function getJson(path, fetchImpl = fetch) {
  let response;
  try { response = await fetchImpl(HORIZON + path, {signal: AbortSignal.timeout(20_000)}); }
  catch { throw new Error('HORIZON_UNAVAILABLE'); }
  if (response.status === 404) throw new Error('HORIZON_NOT_FOUND');
  if (!response.ok) throw new Error('HORIZON_UNAVAILABLE');
  return response.json();
}

/**
 * Split Horizon records into payments received by `receiver` and everything else.
 * Nothing is dropped silently: every other record is listed with a reason.
 * Muxed fields are carried over so that reconciliation can refuse them.
 */
export function toExport(rows, receiver) {
  const records = [], skipped = [];
  for (const row of rows) {
    const reason = row.type !== 'payment' ? 'NOT_A_PAYMENT' : row.to !== receiver ? 'NOT_TO_ACCOUNT' : null;
    if (reason) { skipped.push({id: row.id, type: row.type, reason}); continue; }
    records.push(Object.fromEntries(Object.entries(row)
      .filter(([key]) => FIELDS.includes(key) || key.includes('muxed'))));
  }
  return {records, skipped};
}

/** Read one page of an account's successful payment-like operations, oldest first. */
export async function readPayments(receiver, {after, limit = 200} = {}, fetchImpl) {
  account(receiver);
  if (after !== undefined && !/^[0-9]+$/.test(after)) throw new Error('CURSOR');
  if (!Number.isInteger(limit) || limit < 1 || limit > 200) throw new Error('LIMIT');
  const query = new URLSearchParams({order: 'asc', limit: String(limit), ...(after && {cursor: after})});
  const path = `/accounts/${receiver}/payments?${query}`;
  const rows = (await getJson(path, fetchImpl))._embedded.records;
  return {
    source: HORIZON + path,
    ...toExport(rows, receiver),
    nextAfter: rows.at(-1)?.paging_token ?? after ?? null,
    pageFull: rows.length === limit
  };
}
