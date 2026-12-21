# Second Credit: Tell a repeated deposit record from a duplicate credit

**Problem.** A deposit operator sees the same payment twice after an import restarts. To find out whether money was also credited twice, they have to trace the chain record and the customer's credit journal separately.

**Solution.** Deposit operators compare Stellar payment records with their credit journal to see whether the same deposit was seen twice or actually credited twice.

**Must-have demo features**
1. Read overlapping local Horizon exports of successful classic payment operations for one named network and receiving account. Show sightings separately from unique payments; use operation identity, not transaction hash or amount alone. Never merge conflicting evidence silently.
2. Compare those payments with an independent, one-credit-per-deposit journal that references operation IDs. Report the individual posting references and the exact excess or shortfall by asset. Native XLM has no issuer; an issued asset is identified by code and issuer. Missing, conflicting or unsupported information must not yield a balanced verdict.
3. Let the operator replay both cases offline against the same published payment: a harmless repeated import with one credit, and two distinct journal credits for that one payment. Mark local journal and overlap scenarios as simulated, not real exchange records.

**Target sponsor track(s).** Single open pool, Stellar Development Foundation. Focus: Stellar payments and developer tooling; no separate bounty.

**Judging criteria (published).** Working product 30, innovation 25, market fit 25, code quality 20. This private version does not meet the separate public-repository and on-chain-proof submission requirements.

**Why it wins.** [Stellar Lab's operations explorer](https://lab.stellar.org/endpoints/horizon/operations/account) shows the chain record; [SettleMap](https://www.teapawt.org/gwdc2026korea) is described in the supplied winners corpus as batch payments, risk checks and reconciliation. The proposed market-fit edge for a deposit operator is a specific answer neither cited description demonstrates: the same repeated import can balance with one posting or expose two distinct credits and their exact excess. No superiority claim about production reliability or code quality.

**Demo money shot (15 seconds).** Before (0–4s): two sightings of a 0.0380000 TFC payment and two simulated journal postings are visible. One action (4–6s): run the local reconciliation. After (6–15s): one unique payment, two credits, **+0.0380000 TFC over-credited**; show both journal references, the operation ID and its documentation source. The one-posting control balances.

**Out of scope.** No chain writes, deploys, signing, accounts, credentials, network requests at demo time, wallets, live monitoring, corrections to books, refunding or payouts. No inference of recipient identity from a memo; muxed routing, path payments, split postings, fee deductions and net settlement are outside this one-to-one journal model. No bank data, compliance verdicts, forensic attribution, production claims, recording, public release or submission. Report only what the supplied scope proves; a documentation snapshot is not a fresh or project-generated transaction.

**Feasibility notes for the architect (primitives, not design).**
- Official [Horizon Page Arguments, Example Response](https://developers.stellar.org/docs/data/apis/horizon/api-reference/structure/pagination/page-arguments): operation ID `113725249324908545` is a successful classic payment of `0.0380000` TFC on the documented testnet page, dated 2019-10-25. Issuer `GDS3XDJAA4VY6MJYASIGSIMPHZ7AQNZ54RKLWT7MWCOU5YKYEVCNLVS3`; recipient `GAMKXMT23OMMOFJMZIHT5T3C65JI5YGAOHJMDYBBS4JJBB3X2CVLT3GO`; transaction `36907ac7f802a079fa1d7e7fddeb31decbed1218b47924243daaa508af8b1bbe`. Preserve factual fields and a citation locally, distinguish observation from generated fixtures, and do not expect the historical testnet link to resolve today.
- Horizon exposes `type`, `transaction_successful`, `id`, `from`, `to`, `asset_type`, issued-asset code and issuer, and a decimal string `amount`. Keep IDs as strings. [Stellar asset semantics](https://developers.stellar.org/docs/learn/fundamentals/stellar-data-structures/assets) support exact seven-decimal units. One 0.0380000 deposit equals 380000 smallest units; two such credits total 760000. Do not net across assets.
- Resource pack's testnet passphrase, verbatim: "Test SDF Network ; September 2015". No contract, contract addresses, SDK, RPC node or API key is necessary to read a static Horizon record. Day-one dependency: the cited historical documentation fixture; its identifying fields are above. Runtime JS/Node, local only.

**Assumptions (autonomous).** No required input was blank. Local demo-only contract supersedes external gates. Demo journal has stable posting references and explicit operation IDs, one full credit per successful in-scope deposit; source export scope, network and receiving account are declared, not inferred. No real customer journals or live settlement evidence are available or needed.
