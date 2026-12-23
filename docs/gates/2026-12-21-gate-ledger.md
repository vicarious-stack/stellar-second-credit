# Second Credit · private preflight gate ledger
2026-12-21 UTC · MODE preflight. Card rows 5–8,15: no browser/device/inbox/wallet/store is granted or required. Verified granted local shell, Git and Node respond. No credentials sought, created, read or stored. All five manifest flags are false; reviewed every task, including its command. No task executes a human-gated action. Compared brief, spec, form draft, supplied event pack and runsheet. Order below is conditional only; no external gate is runnable or required by the locked private build.

| Gate | Tier and reason | Pass | Tool plan (not executed) | Human moment | Risk | Status |
|---|---|---|---|---|---|---|
| Burner wallet or extension | B · no grant | preflight | No tool; offline build needs neither | Would require a separately scoped campaign | Key exposure | declined |
| Faucet claim | B · no grant | preflight | No tool; no funds used | Not required | External funds/account | declined |
| Provider account / API key | B · no grant | preflight | No tool; all runtime inputs are local | Not required | Credentials / terms | declined |
| Deploy or broadcast; fresh project on-chain proof | B · no grant | closing | No tool; no wallet or network write | Separate action and consent required | Broadcast cannot be undone | declined |
| Public repo flip or release | B · no grant | closing | No tool; only a private Git bundle | Separate publication authority required | Source exposure | declined |
| Fill event form | B · no grant | closing | No tool; local research draft stays private | Separate verified account and authority required | Personal info / rights | declined |
| Submit event form | B · no grant | closing | No tool; filing is expressly excluded | Separate verified account and submission authority required | Filing is external | declined |
| KYC, mainnet, real funds, main wallet | C · reserved for human | closing | None | Not required; never performed here | Identity or financial loss | declined |

Demo recording/video is a separate Step 2.5 dependency, not a concierge gate; outside the private amendment. No registration, signed transaction, public repo or submission evidence exists for this build.

## Public campaign · 2026-12-23

Everything above describes the private build of 2026-12-21. On 2026-12-23 the owner approved, for this repository, one Testnet-only burner key, Friendbot funding and Testnet payments, an MIT license, and making the repository public after tests and a secret scan pass. Mainnet, real funds, KYC and any DoraHacks action remain not approved.

| Gate | Tier | Tool | Status and evidence |
|---|---|---|---|
| Burner key (Testnet only) | A | Stellar CLI 30.0.1, OS secure store | done: alias `full-orbit-second-credit`, public key `GDQKVOPO47PZAQNRJ64SKD5S5I3SPPRJ3NC3PPNS64OLBJTUWKB5EGCC`. No secret in the repository. |
| Friendbot funding | A | `stellar keys fund` | done: funded on Testnet |
| Testnet payments | A | `stellar tx new`, `tx operation add`, `tx sign`, `tx send` | done: create account `b8ebf9fbf09e1b0026d92803dc4695717cc4ad5c9ed18dee6861550e2a2f6eaf`, payment `47ea950f98cc6f1dfe00632da370b3e8780167d8fc08669d282f3767c7f146b3`, two payments `adad646e7256d41e08fc2a6862dd702653fe9ea2a5eb6f86478c0541f48b7519`; re-checked by `node bin/second-credit.mjs verify` |
| MIT license | A | file | done: `LICENSE` |
| Tests | A | `node --test tests/*.test.mjs` | done: 15 pass |
| History scan for secrets and personal data | A | `git log --all -p` pattern scan | done before publishing: no secret keys, tokens, private keys, email addresses or local paths; commit identities are placeholders |
| Make repository public | A | `gh repo edit` | done 2026-12-23, on the owner's approval; anonymous clone runs the tests and `verify` |
| Demo video | B | none | not made (optional) |
| DoraHacks sign-in, form, Submit | C | none | not approved; left to the entrant. Draft: [`submission-draft.md`](submission-draft.md) |
| Mainnet, real funds, KYC | C | none | not approved, not performed |
