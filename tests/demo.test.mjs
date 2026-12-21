import test from 'node:test';
import assert from 'node:assert/strict';
import {demo,source} from '../src/demo.mjs';
test('historical example has independently generated overlapping pages and journal', () => {
  const a=demo('repeat'), b=demo('double'), r=a.exports[0].records[0];
  assert.match(source,/^https:\/\/developers\.stellar\.org\//);
  assert.equal(r.id,'113725249324908545'); assert.equal(r.amount,'0.0380000');
  assert.equal(r.from,'GBVI7F7QBE3ZEHP7HUAXAEKENITQKCXR5CML5JMOCHJN6EOQXLTSJYJI');
  assert.equal(r.transaction_hash,'36907ac7f802a079fa1d7e7fddeb31decbed1218b47924243daaa508af8b1bbe');
  assert.deepEqual(a.exports,b.exports); assert.notEqual(a.exports[0].records[0],a.exports[1].records[0]);
  assert.equal(a.journal.postings.length,1); assert.equal(b.journal.postings.length,2);
  assert.throws(() => demo('something else'));
});
