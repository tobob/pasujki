/**
 * The end-to-end suites the app runs by itself (`-pasujkiE2E <suite>`, DEV on iOS; tools/e2e/run.mjs launches them
 * and reads the history). Each suite presses the real controls by testID (src/e2e/probe.ts: the same handlers a
 * finger reaches) and checks what the screens report. A suite ends with `done=ok`, or `fail=<why>` at the first
 * broken expectation.
 */
import { router } from 'expo-router';

import { findLevel } from '@/game/engine/progression';
import { LANGS, getLang, setLanguage } from '@/i18n';
import { GUIDES, LOCALES } from '@/i18n/core';
import { WORLDS } from '@/game/levels';
import { progressStore, settingsStore } from '@/storage/store';

import { canPress, errorCount, log, press, seen } from './probe';

class Fail extends Error {}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** wait until `ok()` holds (polling), or fail with `what` */
async function until(what: string, ok: () => unknown, ms = 8000): Promise<void> {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (ok()) return;
    await wait(100);
  }
  throw new Fail(`timed out: ${what}`);
}
function expect(ok: unknown, what: string): void {
  if (!ok) throw new Fail(what);
}
/** press a control, waiting for it to be on screen first */
async function tap(id: string, ms = 8000): Promise<void> {
  await until(`control ${id}`, () => canPress(id), ms);
  press(id);
  await wait(250);
}

type Home = { lang: string; play: string; map: string; guide: string; parents: string };
type Board = { level: string; round: number; rounds: number; rule: string; pick: number; misses: number; celebrating: number | null; ready: boolean };
type Gate = { stage: 'hold' | 'question'; answer: number; options: number[] };
const home = () => seen('home') as Home | undefined;
const route = () => (seen('route') as { path: string } | undefined)?.path;
const board = () => seen('board') as Board | undefined;
const gate = () => seen('gate') as Gate | undefined;
const parents = () => seen('parents') as { passed: boolean; lang: string } | undefined;
const guide = () => seen('guide') as { lang: string; title: string; basics: number; worlds: number } | undefined; // basics = the intro card + the tip cards
const complete = () => seen('complete') as { levelId: string; stars: number; tint: string } | undefined;
const play = () => seen('play') as { levelId: string; tint: string } | undefined;

async function atHome() {
  await until('the start screen', () => route() === '/' && home());
}

/** the grown-ups' gate: open it from the start screen, skip the 3 s hold, answer (right or wrong) */
async function openGate(answer: 'right' | 'wrong') {
  await atHome();
  await tap('home-parents');
  await until('the gate', () => route() === '/parents' && gate()?.stage === 'hold');
  expect(parents()?.passed === false, 'the grown-ups\' area is open before the gate');
  await tap('gate-hold');
  await until('the question', () => gate()?.stage === 'question');
  const g = gate()!;
  const i = answer === 'right' ? g.options.indexOf(g.answer) : g.options.findIndex((o) => o !== g.answer);
  expect(i >= 0, `no ${answer} option in ${g.options.join(',')}`);
  log({ gateAnswer: answer, options: g.options.join(','), answerIs: g.answer });
  await tap(`gate-opt-${i}`);
}
async function openParents() {
  await openGate('right');
  await until('the grown-ups\' area', () => parents()?.passed === true);
}
async function parentsHome() {
  await tap('top-back');
  await atHome();
}

/** play a level from the start screen or by route: answer every round through the real quadrant handlers */
async function playLevel(id: string, via: 'button' | 'route'): Promise<string> {
  const lvl = findLevel(id)!;
  if (via === 'button') {
    await atHome();
    await tap('home-play');
  } else {
    router.push({ pathname: '/play/[levelId]', params: { levelId: id } });
  }
  await until(`level ${id}`, () => route()?.startsWith('/play/') && board()?.level === id && board()?.ready, 10000);
  const tint = play()?.tint ?? '';
  for (let r = 0; r < lvl.rounds.length; r++) {
    await until(`round ${r + 1}`, () => board()?.level === id && board()?.round === r && board()?.ready && board()?.celebrating === null, 10000);
    const b = board()!;
    expect(b.pick >= 0, `round ${r + 1}: no corner to press`);
    log({ round: `${id}:${r + 1}`, rule: b.rule, pick: b.pick });
    // a round fades in for a moment during which a touch is ignored (the board is locked): press again if it was
    const accepted = () => route() !== `/play/${id}` || board()?.round !== r || board()?.celebrating !== null;
    for (let n = 1; !accepted(); n++) {
      expect(n <= 5, `round ${r + 1}: the right corner is not accepted after 5 presses`);
      await tap(`quad-${b.pick}`);
      await wait(1200);
    }
    if (r + 1 < lvl.rounds.length) await until(`round ${r + 2}`, () => board()?.round === r + 1, 10000);
  }
  await until('the well-done screen', () => route() === '/complete' && complete()?.levelId === id, 10000);
  return tint;
}

export const SUITES: Record<string, () => Promise<void>> = {
  /** the start screen: title, play / map / ? / grown-ups buttons, no console errors */
  async launch() {
    await atHome();
    for (const id of ['home-play', 'home-map', 'home-guide', 'home-parents']) expect(canPress(id), `${id} is missing`);
    const h = home()!;
    expect(h.lang === 'pl', `language is ${h.lang}, not pl`);
    expect(h.play === LOCALES.pl.strings.play && h.map === LOCALES.pl.strings.map && h.parents === LOCALES.pl.strings.parents, 'the buttons are not labelled in Polish');
    expect(h.guide === GUIDES.pl.title, `the ? is labelled "${h.guide}"`);
    log({ home: JSON.stringify(h) });
  },

  /** Play -> level 1: every round through the real handlers, the well-done screen with stars, back to the start */
  async 'play-flow'() {
    await playLevel('w1-l1', 'button');
    const c = complete()!;
    expect(c.stars === 3, `no mistakes should give 3 stars, got ${c.stars}`);
    expect(canPress('complete-map') && canPress('complete-next'), 'the well-done screen lacks its buttons');
    expect(progressStore.get().stars['w1-l1'] === 3, 'the stars were not saved');
    log({ complete: 'w1-l1', stars: c.stars });
    await tap('complete-map');
    await until('the map', () => route() === '/map');
    await tap('top-back');
    await atHome();
  },

  /** the "?" guide: 4 general cards + one per world, left only with its Home button */
  async guide() {
    await atHome();
    await tap('home-guide');
    await until('the guide', () => route() === '/guide' && guide());
    const g = guide()!;
    expect(g.basics === 4, `${g.basics} general cards (intro + tips), not 4`);
    expect(g.worlds === WORLDS.length && WORLDS.length === 11, `${g.worlds} world cards of ${WORLDS.length}`);
    await wait(1500);
    expect(route() === '/guide', 'the guide closed by itself');
    log({ guide: `${g.basics}+${g.worlds}` });
    await tap('guide-home');
    await atHome();
  },

  /** the guide in every language: its title, 4 + 11 cards, filled texts; Home leaves it */
  async 'i18n-guide'() {
    for (const l of LANGS) {
      setLanguage(l);
      await atHome();
      await until(`home in ${l}`, () => home()?.lang === l && home()?.guide === GUIDES[l].title);
      await tap('home-guide');
      await until(`guide in ${l}`, () => route() === '/guide' && guide()?.lang === l);
      const g = guide()!;
      const G = GUIDES[l];
      expect(g.title === G.title && g.basics === 1 + G.basics.length && g.basics === 4 && g.worlds === 11, `${l}: title/cards wrong (${JSON.stringify(g)})`);
      const empty = [G.intro, G.worldsTitle, G.tipLabel, ...G.basics.flatMap((b) => [b.title, b.body]), ...G.worlds.flatMap((w) => [w.what, w.tip])].some((s) => !s.trim());
      expect(!empty, `${l}: an empty guide text`);
      log({ guideLang: l });
      await tap('guide-home');
    }
    setLanguage('pl');
  },

  /** the grown-ups' gate: the wrong answer leaves, the right one opens */
  async gate() {
    await openGate('wrong');
    await until('back at the start after a wrong answer', () => route() === '/' && !parents());
    log({ gateWrong: 'locked' });
    await openGate('right');
    await until('the grown-ups\' area', () => parents()?.passed === true);
    log({ gateRight: 'open' });
    await parentsHome();
  },

  /** language in the grown-ups' area: pl -> de -> pl relabels the start screen; ends in German (a relaunch checks it) */
  async language() {
    await atHome();
    expect(home()!.play === LOCALES.pl.strings.play, 'does not start in Polish');
    await openParents();
    await tap('lang-de');
    await until('German in the grown-ups\' area', () => parents()?.lang === 'de');
    await parentsHome();
    await until('German start screen', () => home()?.lang === 'de');
    expect(home()!.play === LOCALES.de.strings.play && home()!.map === LOCALES.de.strings.map && home()!.guide === GUIDES.de.title, 'the start screen is not German');
    expect(settingsStore.get().lang === 'de', 'German not saved');
    log({ home: JSON.stringify(home()) });
    await openParents();
    await tap('lang-pl');
    await until('Polish', () => parents()?.lang === 'pl');
    await parentsHome();
    await until('Polish start screen', () => home()?.lang === 'pl' && home()?.play === LOCALES.pl.strings.play && home()?.guide === GUIDES.pl.title);
    expect(settingsStore.get().lang === 'pl', 'Polish not saved');
    // and leave German chosen, for the relaunch
    await openParents();
    await tap('lang-de');
    await until('German again', () => parents()?.lang === 'de');
    await parentsHome();
    log({ langSet: 'de' });
  },
  /** relaunch of `language`: German is remembered */
  async 'language-check'() {
    await atHome();
    expect(settingsStore.get().lang === 'de' && getLang() === 'de', `language is ${getLang()}, not de`);
    expect(home()!.play === LOCALES.de.strings.play && home()!.guide === GUIDES.de.title, 'the start screen is not German');
    log({ remembered: 'de' });
  },

  /** the first launch follows the device language (`-AppleLanguages (de)`, no saved language) */
  async 'lang-device'() {
    await atHome();
    const h = home()!;
    expect(h.lang === 'de', `first launch in "${h.lang}" on a German device`);
    expect(h.play === LOCALES.de.strings.play, 'the buttons are not German');
    expect(settingsStore.get().lang === 'de', 'the detected language was not saved');
    log({ detected: h.lang });
  },

  /** the play backdrop: every level draws a fresh pastel, never the same twice in a row; "well done" keeps it */
  async backdrop() {
    const ids = ['w1-l1', 'w1-l2', 'w2-l1', 'w1-l1', 'w2-l2', 'w3-l1'];
    let prev = '';
    for (const id of ids) {
      router.push({ pathname: '/play/[levelId]', params: { levelId: id } });
      await until(`level ${id}`, () => route()?.startsWith('/play/') && play()?.levelId === id);
      const tint = play()!.tint;
      log({ level: id, tint });
      expect(/^#[0-9A-F]{6}$/i.test(tint), `${id}: tint "${tint}" is not a colour`);
      expect(tint !== prev, `${id}: the same backdrop ${tint} twice in a row`);
      prev = tint;
      await tap('play-exit');
      await atHome();
    }
    // the well-done screen keeps the colour of the level just played
    const tint = await playLevel('w1-l1', 'route');
    expect(complete()!.tint === tint, `well done shows ${complete()!.tint}, the level had ${tint}`);
    log({ keptOnComplete: tint });
  },

  /** first launch: stars, settings and language are written (the relaunch below checks them) */
  async 'persist-set'() {
    await playLevel('w1-l1', 'button');
    await tap('complete-map');
    await until('the map', () => route() === '/map');
    await tap('top-back');
    await openParents();
    await tap('setting-showHints');
    await tap('setting-unlockAll');
    await tap('lang-de');
    await until('German', () => parents()?.lang === 'de');
    await parentsHome();
    expect(progressStore.get().stars['w1-l1'] === 3, 'the stars were not written');
    log({ set: 'stars,showHints,unlockAll,de' });
  },
  /** relaunch without reset: all of it is remembered */
  async 'persist-check'() {
    await atHome();
    const s = settingsStore.get();
    expect(progressStore.get().stars['w1-l1'] === 3, 'the stars were forgotten');
    expect(s.showHints && s.unlockAll, `settings forgotten: ${JSON.stringify(s)}`);
    expect(s.lang === 'de' && home()!.play === LOCALES.de.strings.play, 'the language was forgotten');
    await tap('home-map');
    await until('the map', () => route() === '/map');
    await tap('top-back');
    await atHome();
    log({ remembered: true });
  },
};

/** run the launch's suite (root layout, after the first screen is up) */
export async function runSuite(name: string): Promise<void> {
  const suite = SUITES[name];
  if (!suite) return log({ fail: `no suite ${name}` });
  await wait(1500);
  try {
    await suite();
    const errors = errorCount();
    log(errors ? { fail: `${errors} console error(s)` } : { done: 'ok' });
  } catch (e) {
    log({ fail: e instanceof Fail ? e.message : `crash: ${String(e)}`, errors: errorCount() });
  }
}
