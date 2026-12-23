import {NETWORK, readPayments} from './horizon.mjs';
import {account, check} from './values.mjs';

const emptyPacket = receiver => ({version: 1, network: NETWORK, account: receiver, exports: [],
  journal: {network: NETWORK, account: receiver, complete: false, postings: []}});

/**
 * Append one Horizon read to a packet as a new export. Running it again adds a
 * second sighting, which is what a restarted importer does. The journal is never
 * invented: it stays incomplete until the caller supplies their own postings.
 */
export async function importInto(existing, receiver, {after, limit, postings} = {}, fetchImpl) {
  account(receiver);
  const packet = existing === undefined ? emptyPacket(receiver) : structuredClone(existing);
  check(packet?.version === 1 && packet.network === NETWORK && packet.account === receiver &&
    Array.isArray(packet.exports) && packet.journal, 'PACKET_MISMATCH');
  if (postings !== undefined) {
    check(Array.isArray(postings), 'JOURNAL_FILE');
    packet.journal = {network: NETWORK, account: receiver, complete: true, postings};
  }
  const read = await readPayments(receiver, {after, limit}, fetchImpl);
  packet.exports.push({network: NETWORK, account: receiver, source: read.source,
    records: read.records, skipped: read.skipped});
  return {packet, summary: {status: 'IMPORTED', imported: read.records.length, skipped: read.skipped,
    exports: packet.exports.length, nextAfter: read.nextAfter, pageFull: read.pageFull,
    journal: packet.journal.complete ? 'supplied' : 'missing'}};
}
