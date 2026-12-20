/**
 * Fast logic checks without a simulator (part of `npm run check`): the play backdrop colours, the engine's answers
 * and stars, the "How to play" guide in every language, and that the guide screen can only be left with its Home
 * button. The simulator suites are in docs/E2E.md (`npm run e2e`).
 */
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { currentBackdropTint, nextBackdropTint } from '../src/game/engine/backdrop';
import { isCorrect, starsFor } from '../src/game/engine/progression';
import { WORLDS } from '../src/game/levels';
import { GUIDES, LANGS, LOCALES } from '../src/i18n/core';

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

// guide: 4 general cards (the intro + 3 tips), one card per world, filled texts, in every language
ok(WORLDS.length === 8, `${WORLDS.length} worlds, the guide expects 8`);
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

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log(`test-logic ok: backdrop, ${WORLDS.flatMap((w) => w.levels).length} levels, ${LANGS.length} guides, guide lock`);
