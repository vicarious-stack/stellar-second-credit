import test from 'node:test';
import assert from 'node:assert/strict';
import {account, units, money, asset} from '../src/values.mjs';
const A = 'G' + 'A'.repeat(55), B = 'G' + 'B'.repeat(55);
test('smallest units, signed difference and inclusive i64 bound', () => {
  assert.equal(units('0.0000001'), 1n);
  assert.equal(units('922337203685.4775807'), 9223372036854775807n);
  assert.equal(money(-1n, true), '-0.0000001');
  assert.equal(money(380000n, true), '+0.0380000');
  assert.equal(money(0n, true), '0.0000000');
  for (const v of [0, '0', '-1', '1.00000001', '1e2', '922337203685.4775808', '1\n']) assert.throws(() => units(v));
});
test('issuer is identity; native and issued XLM differ; validate shape only', () => {
  const issued = {asset_type:'credit_alphanum4', asset_code:'XLM', asset_issuer:A};
  assert.equal(asset({asset_type:'native'}), 'XLM');
  assert.equal(asset(issued), 'XLM:' + A);
  assert.notEqual(asset(issued), asset({...issued,asset_issuer:B}));
  assert.throws(() => asset({...issued,asset_type:'native'}));
  assert.throws(() => asset({...issued,asset_type:'credit_alphanum12'}));
  assert.equal(asset({...issued,asset_type:'credit_alphanum12',asset_code:'ABCDE'}), 'ABCDE:' + A);
  assert.throws(() => account('G123'));
});
