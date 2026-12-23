import test from 'node:test';
import assert from 'node:assert/strict';
import {capture, demo} from '../src/demo.mjs';
import {toExport, readPayments} from '../src/horizon.mjs';
import {importInto} from '../src/import.mjs';
import {reconcile} from '../src/reconcile.mjs';
import {verify} from '../src/verify.mjs';

const receiver = capture.account;
const payments = [...new Map(capture.exports.flatMap(e => e.records).map(r => [r.id, r])).values()];
const funding = {id: '1', paging_token: '1', type: 'create_account', account: receiver};
const served = rows => ({ok: true, status: 200, json: async () => ({_embedded: {records: rows}})});
const horizon = rows => async () => served(rows.map(r => ({paging_token: r.id, _links: {}, ...r})));

test('only payments to the account are imported; the rest are listed', () => {
  const outgoing = {...payments[0], id: '2', to: capture.payer};
  const muxed = {...payments[1], to_muxed: 'M', to_muxed_id: '5'};
  const out = toExport([funding, outgoing, muxed], receiver);
  assert.deepEqual(out.skipped.map(s => [s.id, s.reason]), [['1','NOT_A_PAYMENT'], ['2','NOT_TO_ACCOUNT']]);
  assert.equal(out.records[0].to_muxed_id, '5');
  const packet = {...demo('repeat'), exports: [{network: capture.network, account: receiver, records: out.records}]};
  assert.equal(reconcile(packet).issue, 'UNSUPPORTED_PAYMENT');
});

test('importing twice adds a second sighting and never invents a journal', async () => {
  const fetchImpl = horizon([funding, ...payments]);
  const once = await importInto(undefined, receiver, {}, fetchImpl);
  assert.equal(once.summary.imported, 3);
  assert.equal(once.summary.journal, 'missing');
  assert.equal(reconcile(once.packet).issue, 'JOURNAL_SCOPE_OR_COMPLETENESS');

  const postings = demo('repeat').journal.postings;
  const twice = await importInto(once.packet, receiver, {postings}, fetchImpl);
  const report = reconcile(twice.packet);
  assert.equal(report.status, 'BALANCED');
  assert.deepEqual([report.rawSightings, report.uniquePayments], [6, 3]);
  assert.equal(once.packet.exports.length, 1, 'input packet is not mutated');
});

test('import refuses another account\'s packet and bad paging input', async () => {
  const fetchImpl = horizon([]);
  await assert.rejects(importInto(demo('repeat'), capture.payer, {}, fetchImpl), /PACKET_MISMATCH/);
  await assert.rejects(readPayments(receiver, {after: 'abc'}, fetchImpl), /CURSOR/);
  await assert.rejects(readPayments(receiver, {limit: 201}, fetchImpl), /LIMIT/);
  await assert.rejects(readPayments('nope', {}, fetchImpl), /ACCOUNT_SHAPE/);
  await assert.rejects(readPayments(receiver, {}, async () => ({ok: false, status: 500})), /HORIZON_UNAVAILABLE/);
});

function chain(change = row => row) {
  return async url => {
    const [, hash, operations] = new URL(url).pathname.match(/^\/transactions\/([0-9a-f]{64})(\/operations)?$/);
    if (operations) return served(payments.filter(r => r.transaction_hash === hash).map(change));
    const {ledger} = capture.transactions.find(t => t.hash === hash);
    return {ok: true, status: 200, json: async () => ({successful: true, source_account: capture.payer, ledger})};
  };
}

test('verify confirms matching payments, and reports changes and outages differently', async () => {
  const good = await verify(capture, chain());
  assert.deepEqual([good.status, good.payments, good.transactions.length], ['VERIFIED', 3, 2]);
  assert.equal((await verify(capture, chain(r => ({...r, amount: '11.0000000'})))).status, 'MISMATCH');
  assert.equal((await verify(capture, async () => ({ok: false, status: 404}))).status, 'REVIEW');
  assert.equal((await verify(capture, async () => { throw new Error('offline'); })).issue, 'HORIZON_UNAVAILABLE');
});
