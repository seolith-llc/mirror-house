# T17 — Launch-compliance wave (privacy truth, ToS, licenses, name memo) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the real gaps a 20-point launch-legal checklist found in Mirror House — Terms of Service, privacy-policy international/security sections (GDPR/EEA, California, encryption, no-cookies evidence), the undeclared package license, a third-party notices file, AI-assisted-authorship transparency, and a dated name-clearance memo — while documenting every item the product already satisfies by design.

**Architecture:** Doc-first wave in the established voice: PRIVACY.md stays the canonical privacy source (its live page `public/privacy.html` re-syncs verbatim in the same task); TERMS.md is new and ships as a sibling PoD page `/terms` cross-linked from `/privacy`; the license/provenance/memo work is three small files plus one package.json field. Nothing in `src/` changes; the only build-system touch is the new static page flowing through the existing hashed-headers pipeline.

**Tech Stack:** Markdown + static HTML (atlas.html/privacy.html patterns), license-checker (devDependency? verify — else `npm ls --json` + manual table), wrangler Pages deploy.

## Global Constraints

- Repo: `D:\src\amtocsoft\amtocsoft-mirror-house`; branch `feat/t17-compliance`; merge to `main`; no store-facing version bump (docs-only wave; web version stays 0.2.0-beta.4; the store AAB is unaffected).
- **Doc truth**: every factual claim must trace to shipped behavior or a dated verification (cite the 2026-11-30 cookie check, the T15/R2 mechanics, `_headers` literal). Never overclaim legal effect; where a clause needs counsel, use a clearly-marked placeholder in the form `[with counsel: …]` — one such marker maximum, in ToS governing law.
- **The privacy promise stays intact**: "nothing reaches us unless you send it." New sections DESCRIBE the existing mechanics; they never introduce collection.
- Privacy page discipline (from T3): `public/privacy.html` prose must stay VERBATIM to PRIVACY.md; single `<style>` block (hash-stamped), zero inline scripts, zero `style=""`; fonts via the atlas.html mechanism; `lang="hi"` on the Devanagari line.
- **Not legal advice posture**: the docs speak plainly; the memo + report note counsel items explicitly (trademark clearance, ToS final review, LLC/business structure are the user's lawyer decisions — the repo only records facts and placeholders).
- Gates: `npm run typecheck && npm run lint && npm test && npm run build` before each commit; kill stale :5173 before any e2e.
- No CSP/SW/keymap/dock changes EXCEPT the sanctioned sw.js addition of `/terms.html` to PRECACHE + the navigate fallback (exact same pattern as `/privacy.html` from T3).
- i18n: page chrome (titles/nav) en+hi where the privacy page already does so; body text of TERMS.md ships English (mirror the privacy page's single हिंदी opening-line pattern).

---

## Background the implementers need

- `PRIVACY.md` (root, ~47 lines + T15 feedback section) is canonical; sections are `##`-numbered prose. Known stale spots (from the T16 final review): its **§Content-Security-Policy shows the simplified pre-hardening block** (`style-src 'self' 'unsafe-inline'`, missing worker-src/manifest-src/object-src/upgrade-insecure-requests/trusted-types) — the served header in `public/_headers` is stricter and hash-stamped; its **§Contact lists only the GitHub issues URL** — the support alias `itsupport01@seolith.com` (`SUPPORT_EMAIL` in `src/game/feedback.ts:19`) is what every other consumer uses.
- `public/privacy.html` (T3) mirrors PRIVACY.md verbatim (machine-verified 30/30 at creation) as a PoD page: header plate (kicker/title), one `lang="hi"` Devanagari opening line, seven `<h2>` sections, footer link to `/`. READ IT FULLY before editing — new sections must join its structure and keep the verbatim contract (compare prose side-by-side with PRIVACY.md after editing BOTH files).
- `public/sw.js`: PRECACHE array (~line 50) + navigate fallback ternary (atlas → privacy → `/`). `/terms.html` joins exactly the way `/privacy.html` did.
- The `public/_headers` global block applies to every path (CSP with `__MH_STYLE_HASHES__`, HSTS, nosniff, no-referrer, DENY framing, COOP, Permissions-Policy deny-list) — a new `/terms.html` inherits all of it, same as privacy.html did.
- **Dated verifications to cite (already performed 2026-11-30 by the controller)**:
  - Production sets **zero cookies**: `curl -sI https://mirror-house.seolith.com/` and a POST to `/api/feedback` both returned no `Set-Cookie` header.
  - Production license inventory (`npx license-checker --production`): `@capacitor/core@8.6.0` MIT, `three@0.187.0` MIT, `tslib@2.9.1` 0BSD; `mirror-house@0.2.0-beta.4` shows UNLICENSED because **package.json declares no `license` field** (it has `"private": true`); the repo LICENSE file is Apache-2.0.
  - Name search (2026-11-30, web): **no standalone app named "Mirror House"** on Google Play or the App Store; near-misses are sub-use only — a "Mirror House" pinball table inside Pinball Deluxe: Reloaded, a card-hand name in a slot game, and mirror-house.jp (a Japanese publisher's site, unrelated product).
- Fonts: `public/fonts/` carries the SIL OFL license texts (16 woff2, Big Shoulders Display + Mukta) — documented in PROVENANCE.md since beta.2; do not re-document, reference.
- Music: procedural synth authored in-repo (`src/audio/`) — original work, no samples.
- The store listing copy lives in `docs/STORE-LISTING.md`; the store walkthrough is `docs/STORE-SUBMISSION.md` — Play has NO ToS console field for free apps, so TERMS.md is linked from the site pages (footer of both /privacy and /terms) and referenced from README; do NOT touch store listing docs for this.
- The e2e suite (tests/e2e/smoke.spec.ts) has the t16 privacy test as the model for a terms test; `?test=1` is irrelevant here (no game surface involved), the pattern is `request.get` + content assertions.

---

### Task 1: PRIVACY.md truth refresh + international sections + page re-sync

**Files:**
- Modify: `PRIVACY.md`
- Modify: `public/privacy.html` (re-sync verbatim + footer gains the Terms link)
- Test: `tests/e2e/smoke.spec.ts` (extend the t16 privacy test's assertions minimally — new section headers present)

**Interfaces:**
- Produces: PRIVACY.md as the single canonical privacy source covering EEA/California/security/deletion; the live `/privacy` page in verbatim sync; a footer "Terms" link (Task 2's page).

- [ ] **Step 1: PRIVACY.md edits** (keep every existing true claim; edit surgically):
  1. **§Content-Security-Policy**: replace the stale simplified block with the literal served policy from `public/_headers` (copy it exactly; it contains the `__MH_STYLE_HASHES__` placeholder — render it as the deployed page does, i.e. state that style-src carries per-deploy hash-stamps for the two pages' inline styles, and quote the directive list verbatim minus the hash value). One sentence noting the page you're reading inherits the same policy.
  2. **§Contact**: add `itsupport01@seolith.com` as the support address (alongside the GitHub issues link) — this is also the erasure/request channel the new sections name.
  3. **New §Your rights (EEA/UK & California)** — placed after the Feedback section, before CSP. Content (plain prose, ~10 lines): For EEA/UK visitors (GDPR): the one optional flow (feedback) runs on your consent — given by pressing SEND after the form discloses exactly what ships; you may withdraw by simply not pressing it; you can request erasure of a sent report by email — reports are located by their title/date and deleted from the private bucket; the operator stores no account, no profile, and nothing else. For California residents (CCPA/CPRA): nothing is sold or shared (no third parties receive anything); the right to know is this policy; the right to delete is the same email request. Note the honest mechanism limit: reports carry no identity — if your note didn't include contact details, the request is matched by title/content/date.
  4. **New §Security** — after Your rights: in transit HTTPS-only (HSTS, CSP `upgrade-insecure-requests`); at rest, feedback reports sit in a private bucket whose objects are encrypted at rest by the host (Cloudflare R2 default); your save never leaves your device, so its security is your device's.
  5. **New §No cookies** — one line, evidence-backed: the site sets no cookies (verified 2026-11-30 against the production host: no Set-Cookie on the game or the feedback endpoint); no banner is needed because there is nothing to consent to.
  6. **§No accounts… save deletion**: add one clarifying sentence — deleting your save is yours alone: clear the site's storage in your browser or uninstall; the operator cannot do it for you (and cannot read it).
- [ ] **Step 2: re-sync `public/privacy.html`** — apply the same six edits to the page's mirrored prose (verbatim, structure per the file's existing `<h2>`/`<p>`/`<ul>` patterns), add a Terms footer link (`<a href="/terms">Terms</a>` styled like the existing back-to-/ link, placed beside it), and after BOTH files are edited do a **machine verbatim check**: for each PRIVACY.md `##` section, its prose lines appear in privacy.html (node/grep one-liner; report the per-section pass). The hi opening line stays as-is.
- [ ] **Step 3: e2e assertion extension** — in the existing `t16: privacy page serves…` test add: `expect(html).toContain('Your rights')` and `expect(html).toContain('No cookies')` and `expect(html).toContain('/terms')`.
- [ ] **Step 4: Gates + commit** — full gates → `feat(t17): privacy truth — rights, security, no-cookies, real CSP block, terms link`.

---

### Task 2: TERMS.md + the /terms page + SW reach

**Files:**
- Create: `TERMS.md`
- Create: `public/terms.html`
- Modify: `public/sw.js` (PRECACHE + fallback branch — the sanctioned edit)
- Modify: `README.md` (one line: Terms at https://mirror-house.seolith.com/terms)
- Test: `tests/e2e/smoke.spec.ts` (a terms test mirroring the t16 privacy test)

**Interfaces:**
- Consumes: Task 1's footer link target (`/terms`).
- Produces: `https://mirror-house.seolith.com/terms` — the ToS the listing/memo can reference.

- [ ] **Step 1: TERMS.md** — mirror PRIVACY.md's voice (short sections, plain words, no legalese cosplay). Section list (write the actual text in the file — complete prose, no placeholders except the ONE sanctioned counsel marker):
  1. `## The short version` — 4 bullets: free game, no accounts; your save is yours, on your device; feedback you send is used to fix and improve the house; the game is provided as-is.
  2. `## Acceptance` — using the site or the app means you accept these terms; if you disagree, don't play.
  3. `## The service` — a free, open-source browser game (and its store wraps); no accounts, no purchases, no ads; the operator runs the site and the private feedback bucket, nothing else.
  4. `## Your saves and your words` — saves live on your device and belong to you; feedback you SEND is yours too, and you grant the operator a narrow, perpetual license to use, reproduce, and adapt it (including screenshots) to operate, fix, and improve Mirror House — nothing beyond that; don't send anyone else's personal data or content you have no right to share.
  5. `## Acceptable use` — don't attack the site, flood the feedback endpoint (it is rate-limited), or use the game to break the law.
  6. `## No warranty` — the game is provided "as is", without warranty of any kind, express or implied (aligned with the Apache-2.0 disclaimer; reference the LICENSE).
  7. `## Limitation of liability` — to the maximum extent the law allows, the operator is not liable for indirect or consequential damages; nothing limits liability where doing so would be unenforceable.
  8. `## Changes` — the game and these terms evolve; material changes are announced in the repository changelog; continued play after a change means acceptance.
  9. `## Governing law` — `[with counsel: governing law and venue — the operator's counsel to finalize; the operator operates from India]` (the repo's ONLY counsel marker).
  10. `## Contact` — `itsupport01@seolith.com` and the GitHub issues URL.
- [ ] **Step 2: `public/terms.html`** — clone the privacy.html structure exactly (same head, same font mechanism, same plate skeleton; kicker `TERMS` / title `MIRROR HOUSE`); one `lang="hi"` opening line: `सदन मुफ़्त है — आपकी सेव आपकी, आपके शब्द आपके। बाकी औपचारिकता नीचे।`; the ten sections verbatim from TERMS.md (markdown → HTML as T3 did); footer links: Terms (self, aria-current) + Privacy + back to `/`.
- [ ] **Step 3: sw.js** — `'/terms.html',` in PRECACHE (beside privacy) + the fallback chain gains `url.pathname.includes('terms') ? caches.match('terms.html') :` between the privacy branch and `/`. Machine-verbatim check TERMS.md ↔ terms.html like Task 1's.
- [ ] **Step 4: e2e** — new `t17: terms page serves and sw reaches it` test (clone the t16 privacy test; assert 200, `The short version`, `Governing law`, the `/privacy` footer link; clean console per file conventions).
- [ ] **Step 5: README line** — in the section describing the site/pages (find where /privacy or the pages are mentioned; if none, add to the top block): `Terms: https://mirror-house.seolith.com/terms · Privacy: https://mirror-house.seolith.com/privacy`.
- [ ] **Step 6: Gates + commit** — full gates + focused playwright `-g "terms page"` → `feat(t17): /terms — the ten-section ToS, on-site and offline-reachable`.

---

### Task 3: License declarations, notices file, provenance transparency, name memo

**Files:**
- Modify: `package.json` (add `"license": "Apache-2.0"`)
- Create: `THIRD-PARTY-NOTICES.md`
- Modify: `PROVENANCE.md` (AI-assisted authorship paragraph)
- Create: `docs/NAME-CLEARANCE.md` (dated memo)
- Modify: `docs/STORE-SUBMISSION.md` (one policy line: never incentivize reviews)

- [ ] **Step 1: package.json** — add `"license": "Apache-2.0",` (after version/`private` stays true; npm honors an explicit license even on private packages). Verify: `npx license-checker --production --json | grep -A2 mirror-house` → Apache-2.0.
- [ ] **Step 2: THIRD-PARTY-NOTICES.md** — header explaining scope (runtime dependencies of the shipped web + android builds), then one block per runtime dep with name/version/license/homepage: `@capacitor/core` (MIT — include the one-paragraph MIT text verbatim), `three` (MIT — MIT text verbatim), `tslib` (0BSD — text verbatim), plus the fonts paragraph: Big Shoulders Display + Mukta under SIL OFL 1.1, license texts shipped at `public/fonts/` (reference, not duplicated); the game's own code/assets: Apache-2.0 / CC-BY 4.0 per LICENSE + PROVENANCE. Get exact versions from `npm ls --depth=0` (2026-11-30 inventory: capacitor 8.6.0, three 0.187.0, tslib 2.9.1).
- [ ] **Step 3: PROVENANCE.md** — add a short paragraph (match the file's voice): code, text, and asset drafts were prepared with AI assistance under human review, direction, and testing; every shipped line lives in this repository and is reviewable; the procedural music is synthesized in-repo from original code (no samples); third-party runtime dependencies and their licenses are enumerated in THIRD-PARTY-NOTICES.md.
- [ ] **Step 4: docs/NAME-CLEARANCE.md** — dated memo (2026-11-30): the search performed (web search, "Mirror House" game/app), findings (no standalone game app by this name on Play or the App Store; near-misses: a pinball table in Pinball Deluxe: Reloaded, a card-hand name in a slot title, mirror-house.jp a Japanese publisher unrelated to games), the assessment (descriptive common phrase; low collision risk for a puzzle/adventure app; no identical-name app found), and the explicit limits (not legal advice; formal clearance — trademark search + counsel — is recommended before marketing spend or any expansion beyond the current free release; the internal app id `com.amtocsoft.mirrorhouse` and repo name predate this memo).
- [ ] **Step 5: STORE-SUBMISSION.md** — one line in the store-conduct area (near the tester-invite or listing section): never incentivize or fake reviews — testers play free builds; reviews must be organic (Play policy).
- [ ] **Step 6: Gates + commit** — `npm run typecheck && npm run lint && npm test && npx license-checker --production --summary` → `feat(t17): licenses declared, notices filed, name memo — the paper trail`.

---

### Final wave (controller): review, merge, deploy, verify, archive

1. Whole-branch final review agent (established pattern; gates re-run).
2. Merge ff → main, tag `t17`, push, deploy, verify: `https://mirror-house.seolith.com/terms` → 200 + CSP header; `/privacy` → 200 with the new sections; both pages' footer cross-links.
3. Archive `docs/prompts-history/2026/11/` (2026-11-30 file) + memory update.

## Compliance-checklist disposition (audit record — the report's spine)

| # | Item | Verdict | Where |
|---|---|---|---|
| 1 | Real privacy policy | ✅ had; **strengthened (T1)** | PRIVACY.md + /privacy |
| 2 | Terms of service | ❌→✅ **built (T2)** | TERMS.md + /terms |
| 3 | Consent before collecting | ✅ by design (SEND = informed act, disclosure on the form) | ui/feedback.ts + FBK cases |
| 4 | GDPR (EU users) | ⚠️→✅ **rights section (T1)** | PRIVACY.md §Your rights |
| 5 | CCPA (California) | ⚠️→✅ **same section (T1)** | PRIVACY.md §Your rights |
| 6 | Don't over-collect | ✅ by design (allowlisted payload, no analytics) | feedbackNet.ts validator |
| 7 | Encrypt user data | ✅ HTTPS/HSTS + R2 at-rest; **stated (T1)** | PRIVACY.md §Security |
| 8 | Account/data deletion | ✅ N/A accounts; **erasure path stated (T1)** | PRIVACY.md §Your rights/Contact |
| 9 | Cookie banner | ✅ N/A — **zero cookies verified 2026-11-30; stated (T1)** | PRIVACY.md §No cookies |
| 10 | Name not trademarked | ✅ first-pass clear; **memo filed (T3)**; counsel for formal clearance | docs/NAME-CLEARANCE.md |
| 11 | No copied designs/copy | ✅ original PoD/IP (lineage decision bars IP expression) | repo + PROVENANCE |
| 12 | Font/image/icon licenses | ✅ OFL texts committed; icons generated in-repo | public/fonts + PROVENANCE |
| 13 | OSS licenses | ⚠️→✅ **package.json license + THIRD-PARTY-NOTICES (T3)** | package.json, THIRD-PARTY-NOTICES.md |
| 14 | Refund/cancellation rules | ✅ N/A free, no IAP (listing states it) | STORE-LISTING.md |
| 15 | Subscriptions cancelable | ✅ N/A none exist | — |
| 16 | No fake reviews | ✅ none; **conduct line added (T3)** | STORE-SUBMISSION.md |
| 17 | No unprovable claims | ✅ doc-truth audits (T14–T16) verified listing claims to code | review records |
| 18 | AI content disclosure | ✅ no gen-AI features in the app (store policies target features); **authorship transparency added (T3)** | PROVENANCE.md |
| 19 | Form an LLC | 👤 **user + counsel** (business structure; outside the repo) | report note |
| 20 | Talk to a lawyer | 👤 **recommended: ToS final read + trademark clearance** (the two counsel-marked surfaces) | report note |

## Self-Review

- **Coverage**: all 20 items dispositioned; the four real gaps each map to a task; the by-design satisfactions are cited with their evidence files; counsel items isolated to the one sanctioned marker + the memo.
- **Placeholders**: exactly one sanctioned `[with counsel: …]` (ToS governing law) — deliberate and flagged, not a plan gap; no other TBD/TODO anywhere.
- **Type consistency**: `/terms` referenced identically in T1's footer link, T2's page/SW/test, and the README line; `itsupport01@seolith.com` used in PRIVACY §Contact and TERMS §Contact; verbatim-sync method identical in T1 and T2.
