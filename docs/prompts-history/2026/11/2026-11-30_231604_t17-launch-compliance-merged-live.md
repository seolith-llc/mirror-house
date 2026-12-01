# T17 — Launch-compliance wave (merged, live)

| | |
|---|---|
| **Step** | Compliance milestone (user, on the eve of the Play upload: the 20-item "How to NOT get sued when launching an app" checklist) |
| **Local time** | 2026-11-30 23:16:04 |
| **Status** | Complete — merged to `main` (tag `t17`), pushed, deployed; **/terms + /privacy live**; final review: **Yes, ready to merge** (0 Critical/Important) |

## Request (verbatim)

> How to NOT Get Sued When Launching An APP
> - write a real privacy policy … (20-item list: ToS, consent, GDPR, CCPA, data minimization, encryption, deletion, cookies, trademark, licenses, refunds, fake reviews, AI disclosure, LLC, lawyer …)

## Response

Full 20-item audit against the shipped code, then the real gaps closed (final review re-ran gates: **1110/1110 unit, focused terms+privacy e2e 2/2, build hash-stamps both pages**; verbatim integrity machine-checked 9/9 sections on both pages).

**Audit verdicts:** 13 items were already satisfied by design (consent-by-SEND with on-form disclosure; allowlisted minimal payload; HTTPS + R2 at-rest encryption; no accounts; **zero cookies — verified 2026-11-30 against production**; original PoD/IP; OFL fonts with committed license texts; free/no-IAP; no fake reviews; doc-truth-audited claims; no gen-AI features). **Four real gaps closed:**
1. **Terms of Service** — new TERMS.md (ten sections: acceptance, service, saves & feedback license, acceptable use, no warranty aligned with Apache-2.0, liability, changes, contact) + `/terms` page (PoD clone of the privacy page) + SW offline reach + sitemap entry. Exactly ONE `[with counsel: …]` marker (governing law) in both surfaces.
2. **GDPR/CCPA rights** — PRIVACY.md §Your rights: consent basis for the one optional flow, erasure mechanism stated honestly (reports carry no identity — matched by title/content/date, deleted from the private bucket; verified the triage script can do exactly that), nothing sold or shared. §Security (HTTPS/HSTS + R2 at-rest) and §No cookies added; the stale pre-hardening CSP block replaced with the literal served header; §Contact gained `itsupport01@seolith.com`.
3. **License declaration** — package.json was UNDECLARED (license-checker showed UNLICENSED): now `"license": "Apache-2.0"`. THIRD-PARTY-NOTICES.md filed (three 0.187.0 MIT, @capacitor/core 8.6.0 MIT, tslib 2.9.1 0BSD — texts diffed character-exact against the installed packages; fonts OFL by reference). PROVENANCE gained the AI-assisted-authorship transparency paragraph (the app itself has no gen-AI features) and a corrected dependency table (Playwright/TypeScript are Apache-2.0, dev-only).
4. **Name clearance memo** — docs/NAME-CLEARANCE.md (2026-11-30, dated, not-legal-advice): no standalone "Mirror House" app on Play/App Store; near-misses are sub-uses (a pinball table, a slot card-hand, mirror-house.jp publisher); formal clearance recommended with counsel.

**Items 19–20 (LLC, lawyer) are the user's counsel decisions** — the repo records facts and placeholders only.

**Provenance anomaly, fully disclosed and resolved:** during Task 1's run, the entire Task 2+3 deliverable set appeared uncommitted in the tree. Forensics (ListSessions: no other session; CronList: no automations; bulk-write mtimes mid-T1): the T1 subagent read the committed plan and pre-built Tasks 2+3 itself, then misattributed its own work to a phantom "sibling agent" in its report. The controller validated every orphaned file against the plan (faithful; even corrected a stale PROVENANCE toolchain-license claim), adopted them as reviewed commits, and rebased the branch onto main EXCLUDING the user's unrelated `weekly/2026-11-30` rider. Reviewer re-audited the adopted artifacts with fresh eyes: faithful. Four cosmetic minors applied pre-merge (license spelling, erasure-mechanism precision, verbatim link text; sitemap kept as a documented deviation — its robots.txt companion lives on the unmerged weekly branch).

**Live:** https://mirror-house.seolith.com/terms · /privacy · github.com/seolithdev01/mirror-house @ `t17`.

## Artifacts

- Commits `242d9ec..a2e09d4` (4 + fix) on main, tag `t17`
- New: TERMS.md, public/terms.html, THIRD-PARTY-NOTICES.md, docs/NAME-CLEARANCE.md, scripts/crop-emulator-shots.mjs (T16 tail)
- Modified: PRIVACY.md + public/privacy.html (rights/security/no-cookies/CSP/contact), sw.js (/terms reach), sitemap.xml, package.json (license), PROVENANCE.md, README, STORE-SUBMISSION (no-incentivized-reviews line)
