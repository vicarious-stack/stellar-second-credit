import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {demo,source} from '../src/demo.mjs';
const cli = fileURLToPath(new URL('../bin/second-credit.mjs',import.meta.url));
function run(...args) {
  const p=spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
  assert.equal(p.error,undefined); assert.equal(p.stderr,''); return [p.status,JSON.parse(p.stdout)];
}
test('both demos expose 2 sightings/1 payment and distinguish the harm', () => {
  for (const [mode,exit,posts,diff] of [['repeat',0,1,'0.0000000'],['double',1,2,'+0.0380000']]) {
    const [status,r] = run('demo',mode); assert.equal(status,exit); assert.deepEqual(run('demo',mode),[status,r]);
    assert.equal(r.rawSightings,2);assert.equal(r.uniquePayments,1);
    assert.equal(r.rows[0].postingCount,posts);assert.equal(r.rows[0].difference,diff);
    assert.equal(r.rows[0].operationId,'113725249324908545');
    assert.deepEqual(r.rows[0].postings.map(x=>x.id),['sim-A','sim-B'].slice(0,posts));
    assert.equal(r.provenance.source,source); assert.equal(r.provenance.simulated.length,2);
  }
});
test('custom replay never self-attests and input errors exit 2', t => {
  const folder=mkdtempSync(join(tmpdir(),'second-credit-'));t.after(()=>rmSync(folder,{recursive:true,force:true}));
  const file=join(folder,'packet.json'), p=demo('repeat'); p.provenance={mode:'historical-example'};
  writeFileSync(file,JSON.stringify(p)); let [exit,r]=run('replay',file);
  assert.equal(exit,0);assert.equal(r.provenance.mode,'unverified-caller-supplied');
  p.journal.complete=false;writeFileSync(file,JSON.stringify(p));assert.equal(run('replay',file)[0],2);
  writeFileSync(file,'{');assert.equal(run('replay',file)[1].issue,'INVALID_JSON');
  assert.equal(run('replay',join(folder,'missing'))[1].issue,'FILE_READ_FAILED');
  for(const args of [[],['demo','other'],['demo','repeat','extra']]) assert.equal(run(...args)[0],2);
});
