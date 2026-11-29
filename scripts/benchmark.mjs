#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
//
// The weekly scorecard: performance, security, features, functionality and
// reach, measured the same way every time so weeks compare honestly.
//
//   node scripts/benchmark.mjs            # everything except e2e
//   node scripts/benchmark.mjs --e2e      # also run the Playwright suite
//   node scripts/benchmark.mjs --url=...  # audit another origin
//
// Writes docs/benchmarks/<date>.json and appends one row to
// docs/benchmarks/README.md. Every probe degrades to null instead of failing
// the run — a missing tool is a gap in the row, not a crash.

import { execSync, spawnSync } from 'node:child_process';
import {
  readFileSync,
  writeFileSync,
  readdirSync,
  statSync,
  mkdirSync,
  existsSync,
  rmSync,
} from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const args = new Set(process.argv.slice(2));
const urlArg = [...args].find((a) => a.startsWith('--url='));
const SITE = urlArg ? urlArg.slice(6) : 'https://mirror-house.seolith.com';
const REPO = 'seolithdev01/mirror-house';
const date = new Date().toISOString().slice(0, 10);

const sh = (cmd, opts = {}) => {
  try {
    return execSync(cmd, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 1 << 28,
      ...opts,
    });
  } catch (e) {
    return e.stdout ?? null;
  }
};
const json = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
const log = (m) => process.stderr.write(`· ${m}\n`);

// ---- performance -----------------------------------------------------------
log('build');
sh('npm run build --silent');
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const dist = existsSync('dist') ? walk('dist') : [];
const gz = (re) =>
  dist.filter((f) => re.test(f)).reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
const kb = (b) => Math.round(b / 102.4) / 10;
const perf = {
  jsGzipKB: kb(gz(/\.js$/)),
  cssGzipKB: kb(gz(/\.css$/)),
  distTotalKB: kb(dist.reduce((n, f) => n + statSync(f).size, 0)),
  lighthouse: null,
};

log('lighthouse (mobile)');
const chrome = (() => {
  const base = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  if (!existsSync(base)) return null;
  const dir = readdirSync(base)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort()
    .pop();
  const exe = dir && join(base, dir, 'chrome-win64', 'chrome.exe');
  return exe && existsSync(exe) ? exe : null;
})();
const lhRaw = sh(
  `npx --yes lighthouse@13.6.0 ${SITE} --quiet --output=json --output-path=stdout ` +
    `--chrome-flags="--headless=new --no-sandbox" --only-categories=performance,accessibility,best-practices,seo`,
  { env: { ...process.env, ...(chrome ? { CHROME_PATH: chrome } : {}) }, timeout: 300_000 },
);
const lh = json(lhRaw);
if (lh?.categories) {
  const c = lh.categories;
  const a = lh.audits;
  perf.lighthouse = {
    performance: Math.round(c.performance.score * 100),
    accessibility: Math.round(c.accessibility.score * 100),
    bestPractices: Math.round(c['best-practices'].score * 100),
    seo: Math.round(c.seo.score * 100),
    fcpMs: Math.round(a['first-contentful-paint'].numericValue),
    lcpMs: Math.round(a['largest-contentful-paint'].numericValue),
    tbtMs: Math.round(a['total-blocking-time'].numericValue),
    cls: Math.round(a['cumulative-layout-shift'].numericValue * 1000) / 1000,
  };
}

// ---- security --------------------------------------------------------------
log('npm audit + live headers');
const audit = (extra) => json(sh(`npm audit --json ${extra}`))?.metadata?.vulnerabilities ?? null;
const sumVulns = (v) => (v ? v.low + v.moderate + v.high + v.critical : null);
const allV = audit('');
const prodV = audit('--omit=dev');
let headers = null;
try {
  const r = await fetch(SITE, { redirect: 'manual' });
  const want = [
    'content-security-policy',
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
    'cross-origin-opener-policy',
  ];
  const present = want.filter((h) => r.headers.has(h));
  const csp = r.headers.get('content-security-policy') ?? '';
  headers = {
    present: present.length,
    of: want.length,
    missing: want.filter((h) => !present.includes(h)),
    cspUnsafeInline: /'unsafe-inline'/.test(csp),
    cspUnsafeEval: /'unsafe-eval'/.test(csp),
  };
} catch {
  /* offline — leave null */
}
const security = {
  vulnsAll: sumVulns(allV),
  vulnsProd: sumVulns(prodV),
  vulnsHighOrCritical: allV ? allV.high + allV.critical : null,
  headers,
};

// ---- functionality ---------------------------------------------------------
log('unit tests');
// vitest's JSON reporter interleaves with console output on stdout, so it
// goes to a file (in the OS temp dir, never the repo)
const vtFile = join(tmpdir(), `mh-bench-vitest-${process.pid}.json`);
sh(`npx vitest run --reporter=json --outputFile="${vtFile}"`, { timeout: 600_000 });
const vt = existsSync(vtFile) ? json(readFileSync(vtFile, 'utf8')) : null;
if (existsSync(vtFile)) rmSync(vtFile);
const functionality = {
  unitTotal: vt?.numTotalTests ?? null,
  unitFailed: vt ? vt.numFailedTests : null,
  lintErrors: (() => {
    const r = json(sh('npx eslint src tests --format json'));
    return r ? r.reduce((n, f) => n + f.errorCount, 0) : null;
  })(),
  typecheckOk: spawnSync('npx', ['tsc', '--noEmit'], { shell: true }).status === 0,
  e2eTotal: null,
  e2eFailed: null,
  e2eFlaky: null,
};
if (args.has('--e2e')) {
  log('e2e (slow)');
  const pw = json(sh('npx playwright test --reporter=json', { timeout: 1_800_000 }));
  if (pw?.stats) {
    functionality.e2eTotal = pw.stats.expected + pw.stats.unexpected + pw.stats.flaky;
    functionality.e2eFailed = pw.stats.unexpected;
    functionality.e2eFlaky = pw.stats.flaky;
  }
}

// ---- features --------------------------------------------------------------
const srcFiles = walk('src').filter((f) => /\.ts$/.test(f) && !/\.test\.ts$/.test(f));
const i18n = existsSync('src/ui/i18n.ts') ? readFileSync('src/ui/i18n.ts', 'utf8') : '';
const features = {
  srcModules: srcFiles.length,
  srcLines: srcFiles.reduce((n, f) => n + readFileSync(f, 'utf8').split('\n').length, 0),
  e2eScenarios: walk('tests/e2e')
    .filter((f) => f.endsWith('.spec.ts'))
    .reduce(
      (n, f) => n + (readFileSync(f, 'utf8').match(/^\s*test(\.skip|\.only)?\(/gm) ?? []).length,
      0,
    ),
  i18nKeys: (i18n.match(/^\s+'[a-zA-Z0-9.]+':/gm) ?? []).length,
  pwa: existsSync('dist/sw.js') || dist.some((f) => /manifest\.(webmanifest|json)$/.test(f)),
  androidBuild: existsSync('android/app/build.gradle'),
  iosBuild: existsSync('ios'),
};

// ---- reach -----------------------------------------------------------------
log('reach');
const gh = (p, q) => {
  const out = sh(`gh api ${p} -q "${q}"`);
  return out == null || out.trim() === '' ? null : Number(out.trim());
};
const reach = {
  siteStatus: await fetch(SITE)
    .then((r) => r.status)
    .catch(() => null),
  ghStars: gh(`repos/${REPO}`, '.stargazers_count'),
  ghForks: gh(`repos/${REPO}`, '.forks_count'),
  ghWatchers: gh(`repos/${REPO}`, '.subscribers_count'),
  ghViews14d: gh(`repos/${REPO}/traffic/views`, '.count'),
  ghUniqueVisitors14d: gh(`repos/${REPO}/traffic/views`, '.uniques'),
  ghClones14d: gh(`repos/${REPO}/traffic/clones`, '.count'),
  ghOpenIssues: gh(`repos/${REPO}`, '.open_issues_count'),
  // Store presence is a manual fact until a listing exists: flip these in
  // docs/benchmarks/reach-manual.json (also the place for Ko-fi supporters,
  // Play installs, App Store units — numbers only the owner can see).
  ...(json(
    existsSync('docs/benchmarks/reach-manual.json')
      ? readFileSync('docs/benchmarks/reach-manual.json', 'utf8')
      : 'null',
  ) ?? {}),
};

// ---- write -----------------------------------------------------------------
const commit = sh('git rev-parse --short HEAD')?.trim() ?? null;
const result = {
  date,
  commit,
  site: SITE,
  performance: perf,
  security,
  functionality,
  features,
  reach,
};
mkdirSync('docs/benchmarks', { recursive: true });
writeFileSync(`docs/benchmarks/${date}.json`, JSON.stringify(result, null, 2) + '\n');

const v = (x) => (x == null ? '—' : String(x));
const L = perf.lighthouse;
const row = [
  date,
  `\`${v(commit)}\``,
  L ? `${L.performance}/${L.accessibility}/${L.bestPractices}/${L.seo}` : '—',
  L ? `${L.lcpMs}` : '—',
  v(perf.jsGzipKB),
  `${v(security.vulnsAll)} (${v(security.vulnsProd)})`,
  headers ? `${headers.present}/${headers.of}` : '—',
  `${v(functionality.unitTotal)}${functionality.unitFailed ? ` ✗${functionality.unitFailed}` : ''}`,
  functionality.e2eTotal == null
    ? '—'
    : `${functionality.e2eTotal}${functionality.e2eFailed ? ` ✗${functionality.e2eFailed}` : ''}`,
  v(features.e2eScenarios),
  `${v(reach.ghStars)}★ ${v(reach.ghUniqueVisitors14d)}👤`,
];
const readme = 'docs/benchmarks/README.md';
const head = `# Benchmarks

One row per weekly run of \`node scripts/benchmark.mjs --e2e\`; the full
numbers are in the dated JSON beside this file.

| Date | Commit | Lighthouse P/A/BP/SEO | LCP ms | JS gz KB | Vulns all (prod) | Headers | Unit | E2E | Scenarios | Reach |
| ---- | ------ | --------------------- | ------ | -------- | ---------------- | ------- | ---- | --- | --------- | ----- |
`;
const prev = existsSync(readme) ? readFileSync(readme, 'utf8') : head;
const lines = prev.split('\n').filter((l) => !l.startsWith(`| ${date} `));
writeFileSync(readme, lines.join('\n').replace(/\n*$/, '\n') + `| ${row.join(' | ')} |\n`);

process.stdout.write(JSON.stringify(result, null, 2) + '\n');
