import {readFileSync} from 'node:fs';
import {demo,source} from '../src/demo.mjs';
import {reconcile} from '../src/reconcile.mjs';
const [action, arg, ...extra] = process.argv.slice(2);
let report;
try {
  if (extra.length || !arg) throw new Error('USAGE: demo repeat|double OR replay FILE');
  if (action === 'demo' && (arg === 'repeat' || arg === 'double')) {
    report = {...reconcile(demo(arg)), provenance:{mode:'historical-example',source,
      historical:'2019-10-25 documented testnet payment', simulated:['second export sighting','all journal postings']}};
  } else if (action === 'replay') {
    let raw, packet;
    try { raw = readFileSync(arg,'utf8'); } catch { throw new Error('FILE_READ_FAILED'); }
    try { packet = JSON.parse(raw); } catch { throw new Error('INVALID_JSON'); }
    report = {...reconcile(packet),provenance:{mode:'unverified-caller-supplied'}};
  } else throw new Error('USAGE: demo repeat|double OR replay FILE');
} catch (error) { report = {status:'REVIEW',issue:error.message}; }
console.log(JSON.stringify(report,null,2));
process.exitCode = {BALANCED:0, DISCREPANCY:1, REVIEW:2}[report.status];
