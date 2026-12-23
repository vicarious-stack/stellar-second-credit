# Second Credit

Was a Stellar deposit seen twice, or credited twice? Compare payment records with your credit journal.

A restarted import can read the same payment again without changing a customer's balance. It can also post that payment twice. Second Credit keeps those apart: it counts each on-chain operation once, then checks that your journal holds exactly one full posting for it, and reports any excess or shortfall per asset with the posting IDs.

[Watch the demo video](https://github.com/vicarious-stack/stellar-second-credit/releases/tag/demo-walkthrough) (2:00, captioned MP4).

## Who it is for

Operators and developers who credit customers for incoming classic Stellar payments and keep their own journal of those credits.

## How to run

Node.js 22.12 or later. No third-party packages, install step, account, key or environment variable.

```sh
node bin/second-credit.mjs demo double
```

This replays two overlapping reads of the project's own Testnet payments against a simulated journal. It **exits 1 on purpose**: it found that one 10 XLM deposit was credited twice. The control, `demo repeat`, has the same repeated read with one credit each and exits 0.

| Demo | Records read | Unique payments | Journal postings | Excess |
|---|---:|---:|---:|---:|
| `repeat` | 4 | 3 | 3 | 0.0000000 XLM |
| `double` | 4 | 3 | 4 | +10.0000000 XLM |

The demo and replay run offline. Two commands read Testnet:

```sh
node bin/second-credit.mjs verify
node bin/second-credit.mjs import GC77EQELTIF7TLP3KKRCYGRB2VADYPZYXUC3VKRIAHKYZTZUL7FNEI5B packet.json
```

Tests: `node --test tests/*.test.mjs` (15 tests, offline).

## Testnet proof

Payments sent by this project's Testnet-only account [`GDQKVOPO…5EGCC`](https://stellar.expert/explorer/testnet/account/GDQKVOPO47PZAQNRJ64SKD5S5I3SPPRJ3NC3PPNS64OLBJTUWKB5EGCC) to its receive-only account [`GC77EQEL…NEI5B`](https://stellar.expert/explorer/testnet/account/GC77EQELTIF7TLP3KKRCYGRB2VADYPZYXUC3VKRIAHKYZTZUL7FNEI5B) (that account's secret was never kept).

| Ledger | Payments | Transaction |
|---|---|---|
| 6403172 | 25 XLM | [`47ea950f…146b3`](https://stellar.expert/explorer/testnet/tx/47ea950f98cc6f1dfe00632da370b3e8780167d8fc08669d282f3767c7f146b3) |
| 6403174 | 10 XLM **and** another 10 XLM | [`adad646e…b7519`](https://stellar.expert/explorer/testnet/tx/adad646e7256d41e08fc2a6862dd702653fe9ea2a5eb6f86478c0541f48b7519) |

The second transaction is the interesting one: same hash, same amount, same sender and recipient, but two deposits. An importer that de-duplicates by transaction hash or amount loses one. Operation IDs keep them apart.

`verify` asks Horizon whether each transaction succeeded, was sent by that account and contains exactly the saved payments. It exits 0 when they match, 1 when they differ and 2 when Horizon cannot answer. Testnet is reset from time to time; after a reset `verify` can no longer confirm anything, while `demo` still runs from [`data/testnet-capture.json`](data/testnet-capture.json). `node scripts/capture.mjs` rebuilds that file.

**What is simulated:** every journal posting (`sim-1` …), and the claim that the journal is complete. No real customer or exchange record is used. The payments and both reads of them are real Testnet data.

## Using your own data

1. Read your account's payments into a packet. Run it again, as a restarted importer would, to add a second read.

   ```sh
   node bin/second-credit.mjs import <ACCOUNT> packet.json
   node bin/second-credit.mjs import <ACCOUNT> packet.json --after <CURSOR>
   ```

2. Add your journal: a JSON array of postings, one per credit.

   ```json
   [{"postingId": "inv-1001", "operationId": "27501414330679297", "asset_type": "native", "amount": "25"}]
   ```

   ```sh
   node bin/second-credit.mjs import <ACCOUNT> packet.json --journal journal.json
   ```

   This also adds one more read, which cannot change the totals. Any imported payment without a posting is reported as `SHORT`.

3. Reconcile:

   ```sh
   node bin/second-credit.mjs replay packet.json
   ```

`import` reads one page (up to `--limit`, default 200) from `https://horizon-testnet.stellar.org`. It keeps successful `payment` operations received by the account and **lists everything else it skipped, with a reason**. It never writes a journal: until you supply one, `replay` answers `REVIEW`. When `pageFull` is true there may be more records; continue with `--after` set to `nextAfter`. Supplying `--journal` states that the journal is complete.

## Commands and exit codes

| Command | Result |
|---|---|
| `demo repeat`, `demo double` | reconcile the saved project payments with a simulated journal |
| `replay FILE` | reconcile one JSON packet; provenance is always reported as unverified |
| `import ACCOUNT FILE [--after C] [--limit N] [--journal J]` | append one Testnet read to a packet |
| `verify` | re-check the saved project payments on Testnet |

Exit 0: balanced, imported or verified. Exit 1: discrepancy or mismatch. Exit 2: review needed, bad arguments or unreadable input. A `REVIEW` result carries an issue code and no partial balance.

## Packet format

`version: 1`, `network` (passphrase), `account` (receiving G-address), `exports` (each with the same network and account and a `records` array) and `journal` (same scope, `complete: true`, `postings`).

Each record needs a decimal-string `id`, `type: "payment"`, `transaction_successful: true`, `from`, `to`, a 64-character lowercase hex `transaction_hash`, an asset and an `amount`. Each posting needs a unique `postingId`, a string `operationId`, an asset and an `amount`. Identical repeats count once; the same ID with different content needs review.

Amounts are positive decimal strings with at most seven fractional digits, up to 922337203685.4775807, computed as integers. Use `asset_type: "native"` alone for XLM; otherwise `credit_alphanum4` or `credit_alphanum12` with `asset_code` and `asset_issuer`.

## Limits

- Models one full credit per deposit. Split postings, fee deductions and net settlement show up as discrepancies.
- Only classic `payment` operations. Path payments, account creation and claimable balances are listed as skipped and **not** reconciled, even though they can move funds to an account. A muxed payment makes the whole packet `REVIEW`.
- `replay` cannot check that a supplied file is complete or authentic. Account addresses are checked for shape only, not checksum.
- Testnet only for `import` and `verify`. The tool never signs, sends or changes a balance.

## About this build

Built during Stellar Hacks: Full Orbit (open pool, payments tooling), solo with AI assistance. Dated files under `docs/` record an earlier local-only stage; where they disagree with this README, this README is current.

## License

[MIT](LICENSE)
