import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcile} from '../src/reconcile.mjs';
const A = 'G'+'A'.repeat(55), B = 'G'+'B'.repeat(55), scope = {network:'demo-net', account:A};
const r = {id:'9',type:'payment',transaction_successful:true,from:B,to:A,transaction_hash:'f'.repeat(64),asset_type:'native',amount:'1'};
const j = {postingId:'first',operationId:'9',asset_type:'native',amount:'1'};
const packet = (records=[r,r],postings=[j]) => ({version:1,...scope,exports:[{...scope,records}],journal:{...scope,complete:true,postings}});
test('identical sightings and posting IDs are independently idempotent', () => {
  const result = reconcile(packet([r,{...r,amount:'1.0'}],[j,{...j,amount:'1.00'}]));
  assert.equal(result.status, 'BALANCED'); assert.equal(result.rawSightings,2); assert.equal(result.uniquePayments,1);
  assert.deepEqual(result.rows[0].postings,[{id:'first',amount:'1.0000000'}]);
});
test('same tx hash can contain two distinct operations; no netting', () => {
  const r2 = {...r,id:'10'}, posts = [{...j,amount:'2'}];
  const a = reconcile(packet([r2,r],posts)), b = reconcile(packet([r,r2],posts));
  assert.deepEqual(a,b); assert.equal(a.status,'DISCREPANCY');
  assert.deepEqual(a.rows.map(x => [x.operationId,x.status]),[['9','OVER'],['10','SHORT']]);
  assert.deepEqual(a.byAsset,[{asset:'XLM',excess:'1.0000000',shortfall:'1.0000000'}]);
});
test('multiple half postings violate the model without fabricating excess', () => {
  const a = reconcile(packet([r],[{...j,amount:'0.5',postingId:'z'},{...j,amount:'0.5',postingId:'a'}]));
  assert.equal(a.status,'DISCREPANCY'); assert.equal(a.rows[0].status,'MULTIPLE_POSTINGS');
  assert.equal(a.rows[0].difference,'0.0000000'); assert.deepEqual(a.rows[0].postings.map(x=>x.id),['a','z']);
  assert.equal(reconcile(packet([r],[])).rows[0].difference,'-1.0000000');
  assert.equal(reconcile(packet([r],[{...j,amount:'0.7'}])).rows[0].status,'SHORT');
});
test('contradictory or incomplete data yields review, never a partial balance', () => {
  const tests = [
    [null,'PACKET_SCOPE'],[packet([],[]),'NO_PAYMENTS'],[{...packet(),journal:undefined},'JOURNAL_SCOPE_OR_COMPLETENESS'],
    [{...packet(),journal:{...packet().journal,complete:false}},'JOURNAL_SCOPE_OR_COMPLETENESS'],
    [{...packet(),exports:[{...scope,network:'other',records:[r]}]},'EXPORT_SCOPE'],
    [packet([r,{...r,amount:'2'}]),'CONFLICTING_PAYMENT'],[packet([{...r,to:B}]),'RECIPIENT'],
    [packet([{...r,transaction_successful:false}]),'UNSUPPORTED_PAYMENT'],[packet([{...r,type:'path_payment_strict_send'}]),'UNSUPPORTED_PAYMENT'],
    [packet([{...r,to_muxed_id:'42'}]),'UNSUPPORTED_PAYMENT'],[packet([{...r,id:9}]),'PAYMENT_ID_OR_HASH'],
    [packet([r],[j,{...j,amount:'2'}]),'CONFLICTING_POSTING'],[packet([r],[{...j,operationId:'10'}]),'UNKNOWN_OPERATION']
  ];
  const currency = {asset_type:'credit_alphanum4',asset_code:'USD',asset_issuer:B};
  tests.push([packet([{...r,...currency}],[{...j,...currency,asset_issuer:A}]),'POSTING_ASSET_MISMATCH']);
  for (const [p,issue] of tests) assert.deepEqual(reconcile(p),{status:'REVIEW',issue});
});
