# Privacy — Mirror House

Mirror House is a single-page game that runs entirely in your browser. Short version: **nothing reaches us unless you send it — and the only thing you can send is the feedback you explicitly write.**

## No accounts, no cookies, no telemetry

- There is **no account system** — nothing to sign up for, nothing to log into.
- The game sets **no cookies**. Ever.
- There is **no telemetry, analytics, or crash reporting**. No beacon, no fingerprint, no "phone home": the bundle's only network calls are fetching its own assets and — when you explicitly press SEND in the 📮 composer — one POST of your feedback to this same origin (see Feedback below). The Content-Security-Policy (below) allows no third party at all.

## Your save lives on your device

Everything persistent — your look, input mode, mute and language choices, shards, streak, best times, accessibility settings, and your floor in the campaign — is one record in your browser's **IndexedDB** (database `mirror-house`, store `save`, key `main`). A legacy save from earlier milestones sat in `localStorage` and migrates itself to IndexedDB once on boot; nothing is written there afterwards.

Clearing the site's browser data (or the IndexedDB record) deletes your progress completely and unrecoverably. Nothing sends it anywhere on its own.

Deleting your save is yours alone: clear the site's storage in your browser, or uninstall the installed app — we cannot do it for you, and we cannot read it.

## The export file contains gameplay data only

The 💾 **export** button writes `mirror-house-save.json` — pretty-printed JSON of that same record: version, look name, input mode, mute/language, shards, streak, best times, campaign position, accessibility settings, and the quality preference. **No personal data exists to export** — no name, email, device identifiers, or tracking tokens, because none are ever collected. The 📂 **import** button reads such a file back; it is validated field-by-field before anything is stored and rejected with a toast if tampered or truncated.

If you choose to send someone your save file, you are sending floor codes and timings. Nothing else is in it.

## Feedback — the one thing that leaves (only when you press SEND)

The 📮 composer ships three things in one POST to this site's own `/api/feedback`, and only when you press SEND: your note (the exact text you see and can edit — it carries the diagnostics block: version, language, quality preset, your seed, floor and tier, run phase, venue pack, accessibility flags, a count of remapped keys, your browser's user agent, and the last few runtime errors this tab saw), one screenshot (the moment you opened the form — previewed in the form itself), and a small technical context read at open time (floor, tier, input mode, view, language, quality preset, seed, device-pixel ratio, user agent, and the JS heap size where the browser exposes it). The GitHub-issue and email buttons are always there instead — nothing auto-sends.

What the server does with it: validates the payload against the same contract the browser builds it with, rate-limits to 4 reports per hour per IP (keyed on a truncated, one-way hash of your IP — enough to count a burst, not enough to reverse), and stores one self-contained JSON object in a **private** R2 bucket (`mirror-house-feedback`) together with the connection's Cloudflare datacenter code and country. There is no public read path and no dashboard — reports leave the bucket only when the maintainer reads or deletes them from their own terminal.

## Your rights (EEA/UK & California)

If you visit from the EEA or the UK (GDPR): the one optional flow on this site — feedback — runs on your consent. You give it by pressing SEND, after the form has disclosed exactly what ships; you withdraw it by simply not pressing SEND. You can ask us to erase a report you already sent: write to **itsupport01@seolith.com** and we locate the report by its title, content, and date and delete it from the private bucket. We store no account, no profile, and nothing else about you.

If you are a California resident (CCPA/CPRA): nothing about you is sold or shared — no third party receives anything from us. The right to know is this policy; the right to delete is the same email request.

One honest limit of the mechanism: reports carry no identity. If your note didn't include contact details, we match your request to the report by its title, content, and date.

## Security

In transit: the site is HTTPS-only. The host sets HSTS for a year (subdomains included), and the CSP below carries `upgrade-insecure-requests`, so nothing is loaded over plain HTTP.

At rest: feedback reports sit in a **private** Cloudflare R2 bucket — R2 encrypts stored objects at rest by default. There is no public read path (see Feedback above).

Your save never leaves your device, so its security is your device's.

## No cookies

The site sets no cookies — verified 2026-11-30 against the production host: no `Set-Cookie` header on the game or on the feedback endpoint. There is no cookie banner because there is nothing to consent to.

## Content-Security-Policy

The served site locks the browser down with a strict CSP (`public/_headers`):

```
default-src 'self'; script-src 'self'; style-src 'self' __MH_STYLE_HASHES__; img-src 'self' data:; connect-src 'self'; font-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests; require-trusted-types-for 'script'; trusted-types mh
```

The one token that is not literal is `__MH_STYLE_HASHES__`: at build, the pipeline sha256-hashes each shipped page's single inline `<style>` block and stamps those hashes into the served header — so `style-src` allows exactly these pages' own stylesheets, and no other inline style. The page you are reading is served under this same policy.

Scripts and connections may only come from this origin — so even a hypothetical injected script could not exfiltrate to any third party; the only writable network door is this origin's own, schema-validated and rate-limited feedback endpoint. `object-src 'none'` admits no plugin content, `upgrade-insecure-requests` upgrades every request to HTTPS, Trusted Types (`require-trusted-types-for 'script'; trusted-types mh`) fence the script sinks, and `frame-ancestors 'none'` forbids embedding the game elsewhere.

## Offline

Mirror House is installable (PWA) and plays with the network cut. Once the service worker has cached the shell, the game never needs the network again to run.

## Contact

Questions about any of this: open an issue at **github.com/seolith-llc/mirror-house/issues**. Bugs can be filed with a seed code — a seed reproduces a floor layout and contains no information about you.

Or write to the support alias the composer's [Email instead] button offers: **itsupport01@seolith.com**. You see and edit everything before anything is sent. This is also the address for the erasure and rights requests described above.
