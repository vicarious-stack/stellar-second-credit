import test from 'node:test';
import assert from 'node:assert/strict';
import {capture, demo} from '../src/demo.mjs';

test('capture holds two overlapping reads of the project payments', () => {
  const [first, second] = capture.exports.map(e => e.records.map(r => r.id));
  assert.equal(first.filter(id => second.includes(id)).length, 1);
  assert.equal(new Set([...first, ...second]).size, 3);
  assert.ok(capture.exports.flatMap(e => e.records).every(r => r.from === capture.payer && r.to === capture.account));
  assert.equal(capture.exports[0].skipped[0].type, 'create_account');
});

test('two payments share a transaction and an amount but not an operation id', () => {
  const rows = [...new Map(capture.exports.flatMap(e => e.records).map(r => [r.id, r])).values()];
  const twins = rows.filter(r => r.amount === '10.0000000');
  assert.equal(twins.length, 2);
  assert.equal(twins[0].transaction_hash, twins[1].transaction_hash);
  assert.notEqual(twins[0].id, twins[1].id);
});

test('double adds exactly one simulated posting and never alters the exports', () => {
  const a = demo('repeat'), b = demo('double');
  assert.deepEqual(a.exports, b.exports);
  assert.equal(a.journal.postings.length, 3);
  assert.equal(b.journal.postings.length, 4);
  assert.throws(() => demo('something else'));
});
