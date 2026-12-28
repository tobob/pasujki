/**
 * Fast logic checks without a simulator (part of `npm run check`): the play backdrop colours, the engine's answers
 * and stars, the "How to play" guide in every language, and that the guide screen can only be left with its Home
 * button. The simulator suites are in docs/E2E.md (`npm run e2e`).
 */
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  recordAreaEntry,
  recordRequest,
  recordUse,
  REVIEW_PROMPT_DEFAULTS,
  shouldRequestReview,
} from '../src/feedback/review-prompt-logic';
import { currentBackdropTint, nextBackdropTint } from '../src/game/engine/backdrop';
import { continueLevelId, findLevel, isLevelUnlocked, isWorldUnlocked, nextLevelId, starsFor, isCorrect, worldStars } from '../src/game/engine/progression';
import { WORLDS } from '../src/game/levels';
import { GUIDES, LANGS, LOCALES } from '../src/i18n/core';
import { levelHash } from './snapshot-levels';

let failed = 0;
const ok = (cond: unknown, what: string) => {
  if (!cond) {
    failed++;
    console.error(`FAIL ${what}`);
  }
};

// backdrop: a fresh pastel each time, never the same twice in a row; `current` is the one just given
let prev = '';
const seenColours = new Set<string>();
for (let i = 0; i < 500; i++) {
  const c = nextBackdropTint();
  ok(/^#[0-9A-F]{6}$/i.test(c), `backdrop ${c} is not a colour`);
  ok(c !== prev, `backdrop ${c} twice in a row (draw ${i})`);
  ok(currentBackdropTint() === c, 'currentBackdropTint is not the last drawn colour');
  seenColours.add(c);
  prev = c;
}
ok(seenColours.size >= 6, `only ${seenColours.size} backdrop colours in 500 draws`);

// engine: every round has exactly one right corner, and it is the one the engine accepts
for (const w of WORLDS) {
  for (const l of w.levels) {
    ok(l.rounds.length > 0, `${l.id}: no rounds`);
    for (const [i, r] of l.rounds.entries()) {
      const good = [0, 1, 2, 3].filter((q) => isCorrect(r, q));
      if (r.rule === 'free') ok(good.length === r.targets.filter(Boolean).length && good.length > 0, `${l.id} round ${i + 1}: free round`);
      else ok(good.length === 1 && good[0] === r.answer, `${l.id} round ${i + 1}: right corners ${good.join(',')} vs answer ${r.answer}`);
    }
    const free = l.rounds.every((r) => r.rule === 'free'); // abstract levels always give 3
    ok(starsFor(l, 0) === 3 && starsFor(l, l.rounds.length * 5) === (free ? 3 : 1), `${l.id}: stars (no mistakes = 3, many = 1)`);
  }
}

// update safety: every level that ever shipped keeps its id AND its content (players' saved stars are keyed by level id),
// ids and world ids are unique, and the map order of worlds does not depend on their ids
const shipped = JSON.parse(readFileSync(join(process.cwd(), 'scripts/levels-snapshot.json'), 'utf8')) as Record<string, string>;
const liveLevels = new Map(WORLDS.flatMap((w) => w.levels).map((l) => [l.id, l] as const));
for (const [id, h] of Object.entries(shipped)) {
  const l = liveLevels.get(id);
  ok(l, `shipped level ${id} is gone (it would break saved progress)`);
  if (l) ok(levelHash(l) === h, `shipped level ${id} changed (run snapshot-levels only when adding NEW levels, never to bless a change)`);
}
ok(new Set(WORLDS.map((w) => w.id)).size === WORLDS.length, 'duplicate world id');
ok(liveLevels.size === WORLDS.flatMap((w) => w.levels).length, 'duplicate level id');
ok(WORLDS.every((w) => w.levels.every((l) => l.id.startsWith(`w${w.id}-l`))), 'level id does not match its world');
ok(WORLDS[WORLDS.length - 1].levels.every((l) => l.rounds.every((r) => r.rule === 'free')), 'the make-believe world must stay last on the map');

// a save from an older version (only old ids, even ids this build never had) must never throw or lock the player out
{
  const settings = { music: true, sounds: true, showHints: false, unlockAll: false, lang: null };
  const old = { stars: Object.fromEntries([...Object.keys(shipped).map((id) => [id, 2]), ['w99-l1', 3], ['bogus', 1]]) };
  for (const prog of [old, { stars: {} }, { stars: { 'w1-l1': 3 } }]) {
    for (const w of WORLDS) {
      isWorldUnlocked(w, prog, settings);
      const ws = worldStars(w, prog);
      ok(ws.earned <= ws.max, `${w.id}: stars ${ws.earned} > ${ws.max}`);
      for (const l of w.levels) isLevelUnlocked(l, prog, settings);
    }
    ok(findLevel(continueLevelId(prog, settings)), 'continue button has no level');
  }
  // after finishing everything that shipped, the new worlds are open and the Play button leads into new levels
  const continueOld = continueLevelId(old, settings);
  ok(continueOld && !(continueOld in shipped), `a player who finished 1.0.8 should continue in a NEW level, got ${continueOld}`);
  ok(nextLevelId('w7-l10') === 'w7-l11' && nextLevelId('w7-l15') === 'w9-l1' && nextLevelId('w11-l11') === 'w8-l1', 'level order across worlds');
  ok(nextLevelId('w8-l13') === undefined, 'the last level has no next');
}

// guide: 4 general cards (the intro + 3 tips), one card per world, filled texts, in every language
ok(WORLDS.length === 11, `${WORLDS.length} worlds, the guide expects 11`);
for (const lang of LANGS) {
  const g = GUIDES[lang];
  ok(g.basics.length === 3, `${lang}: ${g.basics.length} tip cards, not 3 (+ the intro card = 4 general cards)`);
  ok(g.worlds.length === WORLDS.length, `${lang}: ${g.worlds.length} world cards for ${WORLDS.length} worlds`);
  const texts = [g.title, g.intro, g.worldsTitle, g.tipLabel, ...g.basics.flatMap((b) => [b.title, b.body]), ...g.worlds.flatMap((w) => [w.what, w.tip])];
  ok(texts.every((s) => s.trim().length > 0), `${lang}: an empty guide text`);
  ok(LOCALES[lang].strings.languageTitle.trim().length > 0, `${lang}: no language title`);
}

// the guide screen is left only by its Home button: no edge swipe, no Android back
const root = join(process.cwd());
const layout = readFileSync(join(root, 'src/app/_layout.tsx'), 'utf8');
const guide = readFileSync(join(root, 'src/app/guide.tsx'), 'utf8');
ok(/<Stack\.Screen name="guide" options=\{\{ gestureEnabled: false \}\} \/>/.test(layout), 'Stack.Screen guide must have gestureEnabled: false');
ok(/BackHandler\.addEventListener\('hardwareBackPress', \(\) => true\)/.test(guide), 'the guide must swallow the Android back button');
ok(/onBack=\{\(\) => router\.back\(\)\}[^>]*icon="home"/.test(guide), 'the guide must leave with its Home button');

// iOS system review dialog: 5 days, 3 days of use, 2nd entry into the grown-ups' area, then 120 days and a new version
{
  const DAY = 24 * 60 * 60 * 1000;
  const t0 = new Date(2027, 0, 1, 12).getTime();
  const at = (d: number) => t0 + d * DAY;
  const used = (...days: number[]) => days.reduce((s, d) => recordUse(s, at(d)), REVIEW_PROMPT_DEFAULTS);
  const ready = recordAreaEntry(recordAreaEntry(used(0, 1, 2)));
  ok(used(0, 0, 0).useDays === 1, 'several launches on one day are one day of use');
  ok(used(0, 3).firstUseAt === t0, 'the first use is kept');
  ok(!shouldRequestReview(REVIEW_PROMPT_DEFAULTS, at(100), '1.0'), 'never without any use');
  ok(!shouldRequestReview(ready, at(5) - 1, '1.0'), 'not before 5 days');
  ok(shouldRequestReview(ready, at(5), '1.0'), 'asks when all conditions hold');
  ok(!shouldRequestReview(recordAreaEntry(recordAreaEntry(used(0, 1))), at(9), '1.0'), 'not with 2 days of use');
  ok(!shouldRequestReview(recordAreaEntry(used(0, 1, 2)), at(9), '1.0'), 'not on the 1st entry');
  const asked = recordRequest(ready, at(5), '1.0');
  ok(!shouldRequestReview(asked, at(124), '1.1'), 'not within 120 days');
  ok(!shouldRequestReview(asked, at(125), '1.0'), 'not again in the same version');
  ok(shouldRequestReview(asked, at(125), '1.1'), 'again after 120 days in a new version');
}

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
// 1.0.8 crashed at launch on real devices (a Reanimated gravity-sensor frame worklet threw; the simulator has no sensor, so
// every simulator test passed). No sensor / per-frame worklet code may ship in the app source.
{
  const { readdirSync, statSync } = require('node:fs') as typeof import('node:fs');
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  for (const f of walk(join(root, 'src')).filter((f) => /\.(tsx?|jsx?)$/.test(f))) {
    const code = readFileSync(f, 'utf8');
    if (/useAnimatedSensor|useFrameCallback|expo-sensors|DeviceMotion|Accelerometer|Gyroscope/.test(code) && !f.endsWith('test-logic.ts')) {
      throw new Error(`${f}: sensors / per-frame worklets are banned (1.0.8 launch crash on real devices)`);
    }
  }
}

console.log(`test-logic ok: backdrop, ${WORLDS.flatMap((w) => w.levels).length} levels, ${LANGS.length} guides, guide lock`);
