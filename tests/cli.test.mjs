import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {demo} from '../src/demo.mjs';
const cli = fileURLToPath(new URL('../bin/second-credit.mjs',import.meta.url));
function run(...args) {
  const p=spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
  assert.equal(p.error,undefined); assert.equal(p.stderr,''); return [p.status,JSON.parse(p.stdout)];
}
test('both demos expose 4 sightings/3 payments and distinguish the harm', () => {
  for (const [mode,exit,posts,excess] of [['repeat',0,3,'0.0000000'],['double',1,4,'10.0000000']]) {
    const [status,r] = run('demo',mode); assert.equal(status,exit); assert.deepEqual(run('demo',mode),[status,r]);
    assert.equal(r.rawSightings,4);assert.equal(r.uniquePayments,3);
    assert.equal(r.rows.reduce((n,row)=>n+row.postingCount,0),posts);
    assert.deepEqual(r.byAsset,[{asset:'XLM',excess,shortfall:'0.0000000'}]);
    assert.equal(r.provenance.mode,'project-testnet-capture'); assert.equal(r.provenance.simulated.length,2);
  }
});
test('custom replay never self-attests and input errors exit 2', t => {
  const folder=mkdtempSync(join(tmpdir(),'second-credit-'));t.after(()=>rmSync(folder,{recursive:true,force:true}));
  const file=join(folder,'packet.json'), p=demo('repeat'); p.provenance={mode:'project-testnet-capture'};
  writeFileSync(file,JSON.stringify(p)); let [exit,r]=run('replay',file);
  assert.equal(exit,0);assert.equal(r.provenance.mode,'unverified-caller-supplied');
  p.journal.complete=false;writeFileSync(file,JSON.stringify(p));assert.equal(run('replay',file)[0],2);
  writeFileSync(file,'{');assert.equal(run('replay',file)[1].issue,'INVALID_JSON');
  assert.equal(run('replay',join(folder,'missing'))[1].issue,'FILE_READ_FAILED');
  for(const args of [[],['demo','other'],['demo','repeat','extra'],['verify','x'],['demo','repeat','--limit','1'],
    ['--nope']]) assert.equal(run(...args)[0],2,args.join(' '));
});
