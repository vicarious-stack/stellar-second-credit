#!/usr/bin/env node
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {capture, demo} from '../src/demo.mjs';
import {importInto} from '../src/import.mjs';
import {reconcile} from '../src/reconcile.mjs';
import {verify} from '../src/verify.mjs';

const USAGE = 'USAGE: demo repeat|double OR replay FILE OR import ACCOUNT FILE [--after CURSOR] [--limit N] [--journal FILE] OR verify';
const EXIT = {BALANCED: 0, IMPORTED: 0, VERIFIED: 0, DISCREPANCY: 1, MISMATCH: 1, REVIEW: 2};

function readJson(path) {
  let raw;
  try { raw = readFileSync(path, 'utf8'); } catch { throw new Error('FILE_READ_FAILED'); }
  try { return JSON.parse(raw); } catch { throw new Error('INVALID_JSON'); }
}

async function run(argv) {
  let parsed;
  try {
    parsed = parseArgs({args: argv, allowPositionals: true,
      options: {after: {type: 'string'}, limit: {type: 'string'}, journal: {type: 'string'}}});
  } catch { throw new Error(USAGE); }
  const {values, positionals: [action, ...args]} = parsed;
  const flags = Object.keys(values).length;

  if (action === 'demo' && !flags && args.length === 1 && (args[0] === 'repeat' || args[0] === 'double')) {
    return {...reconcile(demo(args[0])), provenance: {mode: 'project-testnet-capture',
      transactions: capture.transactions.map(t => `https://stellar.expert/explorer/testnet/tx/${t.hash}`),
      simulated: ['all journal postings', 'journal completeness']}};
  }
  if (action === 'replay' && !flags && args.length === 1) {
    return {...reconcile(readJson(args[0])), provenance: {mode: 'unverified-caller-supplied'}};
  }
  if (action === 'import' && args.length === 2) {
    const [receiver, file] = args;
    let postings;
    if (values.journal !== undefined) {
      const journal = readJson(values.journal);
      postings = Array.isArray(journal) ? journal : journal?.postings ?? null;
    }
    const {packet, summary} = await importInto(existsSync(file) ? readJson(file) : undefined, receiver,
      {after: values.after, limit: values.limit === undefined ? undefined : Number(values.limit), postings});
    writeFileSync(file, JSON.stringify(packet, null, 2) + '\n');
    return {...summary, file};
  }
  if (action === 'verify' && !flags && !args.length) return verify(capture);
  throw new Error(USAGE);
}

let report;
try { report = await run(process.argv.slice(2)); }
catch (error) { report = {status: 'REVIEW', issue: error.message}; }
console.log(JSON.stringify(report, null, 2));
process.exitCode = EXIT[report.status];
