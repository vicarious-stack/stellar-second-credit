# Second Credit: submission draft

Ready to paste into DoraHacks. **Not filed.** Signing in, filling the form and pressing Submit are left to the entrant.

**Name**
Second Credit

**One-liner**
Was a Stellar deposit seen twice, or credited twice?

**Repository**
https://github.com/vicarious-stack/stellar-second-credit

**Track**
Open pool (payments and developer tooling)

**Description**
A restarted import can read the same payment again, which is harmless, or post it twice, which is not. Second Credit counts each payment operation once, compares it with your credit journal, and reports excess or shortfall per asset with the posting IDs that caused it. It can read an account's payments from Testnet, lists every record it skipped, and never invents a journal.

The demo uses the project's own Testnet payments, including two identical 10 XLM payments inside one transaction, which de-duplicating by hash or amount would merge. Against a simulated journal it shows one balanced replay and one with a 10 XLM over-credit.

**Who it is for**
Operators and developers who credit customers for incoming Stellar payments.

**Tech stack**
JavaScript (ES modules), Node.js standard library only, Horizon.

**On-chain evidence (Stellar Testnet)**
Sender GDQKVOPO47PZAQNRJ64SKD5S5I3SPPRJ3NC3PPNS64OLBJTUWKB5EGCC
Receiver GC77EQELTIF7TLP3KKRCYGRB2VADYPZYXUC3VKRIAHKYZTZUL7FNEI5B
- 47ea950f98cc6f1dfe00632da370b3e8780167d8fc08669d282f3767c7f146b3 (ledger 6403172, 25 XLM)
- adad646e7256d41e08fc2a6862dd702653fe9ea2a5eb6f86478c0541f48b7519 (ledger 6403174, two payments of 10 XLM)

No smart contract: this reconciles classic payments.

**How to run**
Node.js 22.12 or later, no install step, no environment variables.
```
node bin/second-credit.mjs demo double
```
Exit code 1 is the expected finding. Re-check the payments with `node bin/second-credit.mjs verify`.

**What is unfinished or simulated**
Every journal posting is simulated. Only classic payment operations are reconciled; path payments, account creation and claimable balances are listed as skipped, and muxed payments return REVIEW. It assumes one full credit per deposit. Import reads one page at a time, Testnet only.

**Demo video**
[Captioned demo video](https://github.com/vicarious-stack/stellar-second-credit/releases/tag/demo-walkthrough)

**Before filing, the entrant confirms**
Eligibility under the official rules, the team and payee details, and the live DoraHacks deadline (captured as 2026-12-29 20:00 UTC).
