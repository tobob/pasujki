#!/usr/bin/env node
/**
 * End-to-end runner (docs/E2E.md), the same way as Bajki's and Dobranoc's headless runner: no UI driver. It launches
 * the DEV app on a booted iOS simulator with `-pasujkiE2E <suite>` (xcrun simctl launch); the app runs that suite by
 * itself (src/e2e/suites.ts: it presses the real controls by testID and checks what the screens report) and writes a
 * history to its key-value store (`pasujki.e2e.log`), which this script reads from the app's container with sqlite3.
 *
 *   npm run e2e                          every suite on the simulator "Pasujki E2E" (else the booted one)
 *   npm run e2e -- play-flow gate        the suites whose id starts with these
 *   npm run e2e -- --udid <udid>         another simulator
 *   npm run e2e:list
 *   options: --port <n> (Metro, default 8081; started here when it is not running; stopped again if started here)
 *
 * Needs: the DEV app installed on that simulator (`npx expo run:ios`), sqlite3. Screenshots and logs: tools/e2e/.out/<device>/.
 * Never use another app's simulator ("Dobranoc E2E", "Bajki iPhone" ...).
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BUNDLE = 'com.tobob.pasujki';
const LOG_KEY = 'pasujki.e2e.log';
const DEVICE = 'Pasujki E2E';

/**
 * The suites: one or more launches each (a relaunch keeps the storage unless it resets), with launch arguments; a
 * launch passes when the app's history ends with `done=ok` and meets `must` (regexps), and fails at `fail=`.
 */
const BASE = { pasujkiReset: '1', pasujkiLang: 'pl' };
const SUITES = [
  { id: 'launch', title: 'launch: start screen with Play / map / ? / grown-ups, Polish labels, no console errors', launches: [{ args: { pasujkiE2E: 'launch' }, must: ['home='] }] },
  { id: 'play-flow', title: 'Play -> level 1: every round answered, well-done screen with 3 stars, back to the start', timeout: 120, launches: [{ args: { pasujkiE2E: 'play-flow' }, must: ['complete=w1-l1'] }] },
  { id: 'guide', title: '"?" guide: 4 general cards + 11 world cards, left only with its Home button', launches: [{ args: { pasujkiE2E: 'guide' }, must: ['guide=4\\+11'] }] },
  { id: 'i18n-guide', title: 'the guide in all 8 languages (title, cards, filled texts)', timeout: 120, launches: [{ args: { pasujkiE2E: 'i18n-guide' }, must: ['guideLang=nl'] }] },
  { id: 'gate', title: "grown-ups' gate: the wrong answer leaves, the right one opens", timeout: 90, launches: [{ args: { pasujkiE2E: 'gate' }, must: ['gateAnswer=wrong', 'gateRight=open'] }] },
  { id: 'language', title: "language in the grown-ups' area: pl -> de -> pl relabels the start screen; German survives a relaunch", timeout: 120, launches: [
    { args: { pasujkiE2E: 'language' }, must: ['langSet=de'] },
    { args: { pasujkiE2E: 'language-check', pasujkiReset: '', pasujkiLang: '' }, must: ['remembered=de'] },
  ] },
  { id: 'lang-device', title: 'first launch on a German device (-AppleLanguages (de)) starts in German', launches: [{ args: { pasujkiE2E: 'lang-device', pasujkiLang: '', AppleLanguages: '(de)' }, must: ['detected=de'] }] },
  { id: 'backdrop', title: 'play backdrop: a different pastel for every level, never the same twice in a row', timeout: 150, launches: [{ args: { pasujkiE2E: 'backdrop' }, must: ['keptOnComplete='] }] },
  { id: 'persist', title: 'relaunch: stars, hints, unlock-all and language are remembered', timeout: 150, launches: [
    { args: { pasujkiE2E: 'persist-set' }, must: ['set='] },
    { args: { pasujkiE2E: 'persist-check', pasujkiReset: '', pasujkiLang: '' }, must: ['remembered=true'] },
  ] },
];

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv.splice(i, 2)[1] : d;
};
const port = Number(opt('--port', process.env.E2E_PORT ?? 8081));
let udid = opt('--udid', process.env.E2E_UDID);
const filters = argv.filter((a) => !a.startsWith('--'));
if (argv.includes('--list')) {
  for (const s of SUITES) console.log(`${s.id.padEnd(14)} ${s.title}`);
  process.exit(0);
}

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pickDevice() {
  const devs = Object.values(JSON.parse(sh('xcrun', ['simctl', 'list', 'devices', 'available', '-j'])).devices).flat();
  if (udid) return devs.find((d) => d.udid === udid);
  return devs.find((d) => d.name === DEVICE);
}

let metro = null;
const stopMetro = () => {
  if (!metro) return;
  try {
    process.kill(-metro.pid);
  } catch {
    // already gone
  }
};
async function ensureMetro(out) {
  const up = async () => {
    try {
      return (await (await fetch(`http://localhost:${port}/status`)).text()).includes('running');
    } catch {
      return false;
    }
  };
  if (await up()) return;
  console.log(`starting Metro on :${port}`);
  const fd = openSync(join(out, 'metro.log'), 'a');
  metro = spawn('npx', ['expo', 'start', '--port', String(port)], { cwd: ROOT, detached: true, stdio: ['ignore', fd, fd] });
  metro.unref();
  for (let i = 0; i < 90 && !(await up()); i++) await sleep(1000);
}

const sq = (v) => `'${String(v).replace(/'/g, "''")}'`;
function readLog() {
  try {
    const dir = sh('xcrun', ['simctl', 'get_app_container', udid, BUNDLE, 'data']).trim();
    const db = join(dir, 'Documents/SQLite/ExpoSQLiteStorage');
    if (!existsSync(db)) return '';
    return sh('sqlite3', ['-readonly', db, `select value from storage where key=${sq(LOG_KEY)}`]);
  } catch {
    return '';
  }
}
const terminate = () => {
  try {
    sh('xcrun', ['simctl', 'terminate', udid, BUNDLE]);
  } catch {
    // not running
  }
};

async function runLaunch(suite, L, k) {
  const run = `${Date.now().toString(36)}${k}`;
  terminate();
  const args = { RCT_jsLocation: `localhost:${port}`, ...BASE, ...L.args, pasujkiRun: run };
  sh('xcrun', ['simctl', 'launch', udid, BUNDLE, ...Object.entries(args).flatMap(([a, v]) => [`-${a}`, String(v)])]);
  const deadline = Date.now() + (suite.timeout ?? 90) * 1000;
  let log = '';
  while (Date.now() < deadline) {
    await sleep(1000);
    log = readLog();
    if (!new RegExp(`^\\d+ launch= run=${run} `).test(log)) continue;
    const ls = log.split('\n').filter(Boolean);
    const fail = ls.find((l) => / fail=/.test(l));
    if (fail) return { ok: false, why: fail.replace(/^\d+ /, ''), log, args };
    if (ls.some((l) => / done=ok/.test(l))) {
      const missing = (L.must ?? []).filter((m) => !ls.some((l) => new RegExp(m).test(l)));
      return missing.length ? { ok: false, why: `never saw ${missing.join(', ')}`, log, args } : { ok: true, log, args };
    }
  }
  return { ok: false, why: log ? `timed out after: ${log.trim().split('\n').pop()}` : 'the app never started an e2e history (DEV build installed? Metro up?)', log, args };
}

async function main() {
  const suites = SUITES.filter((s) => !filters.length || filters.some((f) => s.id === f || s.id.startsWith(f)));
  const dev = pickDevice();
  if (!dev) throw new Error('no simulator "Pasujki E2E": create it (xcrun simctl create "Pasujki E2E" iPhone-17 ...) or pass --udid');
  if (/Dobranoc|Bajki|Plac|Sunset/.test(dev.name)) throw new Error(`not on "${dev.name}": another app uses it`);
  udid = dev.udid;
  // a simulator this run booted is shut down when it ends (Bob 2026-12-20: left-over booted test sims made
  // `expo run:ios` install into a hidden one); E2E_KEEP_SIM=1 keeps it up for debugging
  if (dev.state !== 'Booted') {
    sh('xcrun', ['simctl', 'boot', udid]);
    if (!process.env.E2E_KEEP_SIM) process.on('exit', () => { try { sh('xcrun', ['simctl', 'shutdown', udid]); } catch {} });
  }
  const out = join(ROOT, 'tools/e2e/.out', dev.name.replace(/\W+/g, '-'));
  mkdirSync(out, { recursive: true });
  await ensureMetro(out);
  console.log(`device ${dev.name} (${udid}), Metro :${port}, ${suites.length} suite(s)`);
  const results = [];
  for (const s of suites) {
    const t0 = Date.now();
    let r = { ok: true };
    const logs = [];
    // a suite may need another system text size (Dynamic Type); it is set back afterwards
    const size = s.size ? sh('xcrun', ['simctl', 'ui', udid, 'content_size']).trim() : null;
    if (s.size) sh('xcrun', ['simctl', 'ui', udid, 'content_size', s.size]);
    try {
      for (let k = 0; k < s.launches.length && r.ok; k++) {
        r = await runLaunch(s, s.launches[k], k);
        logs.push(`${JSON.stringify(r.args)}\n${r.log ?? ''}`);
      }
      try {
        sh('xcrun', ['simctl', 'io', udid, 'screenshot', join(out, `${s.id}.png`)]);
      } catch {
        // no screenshot
      }
    } finally {
      if (size) sh('xcrun', ['simctl', 'ui', udid, 'content_size', size]);
    }
    writeFileSync(join(out, `${s.id}.log`), logs.join('\n'));
    const secs = Math.round((Date.now() - t0) / 1000);
    console.log(`${r.ok ? 'PASS' : 'FAIL'} ${s.id} (${secs} s)${r.ok ? '' : `: ${r.why}`}`);
    results.push({ id: s.id, ok: r.ok, secs, why: r.why });
  }
  terminate();
  stopMetro();
  writeFileSync(join(out, 'results.json'), JSON.stringify({ device: dev.name, results }, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed on ${dev.name}${failed.length ? `; failed: ${failed.map((f) => f.id).join(', ')}` : ''}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  stopMetro();
  console.error(e.message ?? e);
  process.exit(2);
});
