<!-- readme-schema: R3-cli-tool v1 + event-overlay -->
# Second Credit

Was a Stellar deposit seen twice or credited twice? Compare exported payments with an independent journal, offline.

## Demo

Both cases use [the fourth record in Stellar’s pagination example](https://developers.stellar.org/docs/data/apis/horizon/api-reference/structure/pagination/page-arguments), published as a testnet example for 2019-10-25. Only the original payment fields are historical. We generated the overlapping export and both journal scenarios. Neither is an actual customer record.

| Case | Raw sightings | Unique payments | Posting IDs | Difference |
|---|---:|---:|---|---:|
| Repeat | 2 | 1 | sim-A | 0.0000000 TFC |
| Double | 2 | 1 | sim-A, sim-B | +0.0380000 TFC |

## What it does

A restarted import can see a payment twice without changing a customer's books. Second Credit checks whether the journal contains one full posting for each distinct payment in the file. It shows individual operation and posting IDs and reports excess and shortfall separately for each asset. It cannot tell you what happened outside the supplied data.

## Quickstart

From this repository with Node 22.12 or later:

```sh
node bin/second-credit.mjs demo double
```

Exit 1 here is the expected finding: two postings for operation 113725249324908545. Run the repeat control to see the balanced case.

## Built at Stellar Hacks: Full Orbit

Team: solo + AI. Private build for the event’s open pool, focused on Stellar payments tooling. The local replay, two simulated cases and tests are project work; the historical record is not. No participant identity, event entry, on-chain proof or public release is claimed.

## Install

Node.js 22.12 or newer. No third-party modules, install command, account or network connection required.

## Usage

```sh
node bin/second-credit.mjs demo repeat
node bin/second-credit.mjs demo double
```

To try the file input without preparing a packet manually:

```sh
node --input-type=module -e "import {demo} from './src/demo.mjs'; console.log(JSON.stringify(demo('repeat')))" > sample-packet.json
node bin/second-credit.mjs replay sample-packet.json
```

## Commands / API reference

- `demo repeat` and `demo double`: print one JSON report with a source link, simulated components and scoped result.
- `replay FILE`: read one local JSON packet and report unverified caller-supplied provenance regardless of labels in the file.
- Exit 0: balanced. Exit 1: discrepancy. Exit 2: review needed, unsupported arguments, unreadable file or invalid JSON. A review result has an issue code, not a partial balance.

Packet keys: `version:1`, `network` (nonempty passphrase), `account` (receiving G-address), `exports` (array of objects with the same network, account and a records array), and `journal` (same scope, `complete:true` and a postings array). Each record needs a positive canonical decimal-string `id`, `type:"payment"`, `transaction_successful:true`, `from`, `to`, a 64-character lowercase hexadecimal `transaction_hash`, an asset and an amount. Each posting needs a printable unique `postingId`, string `operationId`, asset and amount. Identical reposts of the same posting ID count once; conflicting reuse requires review.

Amounts are positive plain decimal strings with no leading zeroes except the integer zero, at most seven fractional digits and a maximum of 922337203685.4775807. Use `asset_type:"native"` alone for native XLM. Otherwise supply `asset_type:"credit_alphanum4"` (1–4 alphanumeric characters) or `"credit_alphanum12"` (5–12), `asset_code`, and `asset_issuer`. G-address validation checks shape only, not checksum or existence.

## How it works

Within the declared network and account, normalize each payment by string operation ID and compare its sender, recipient, transaction hash, issuer-qualified asset and exact integer amount against repeated sightings. Compare the resulting payments with the separately deduplicated posting IDs. A complete empty journal means shortage; a missing journal or empty chain evidence means review. Multiple postings remain a discrepancy even if they exactly sum to the payment. Excess and shortfall do not cancel each other. This tool cannot verify completeness, finality or authenticity, and refuses unsupported operations and muxed recipients.

## How to run

From the project root run `node --test tests/*.test.mjs`, then `node bin/second-credit.mjs demo repeat` and `node bin/second-credit.mjs demo double`. No deployment, funded balance or API access is part of the demo.

## License

Private evaluation only. No public distribution license has been selected.
