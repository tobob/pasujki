/**
 * Dumps the English (and Polish) source texts that every NEW language is translated from (tools/i18n/translate.py,
 * Jacek/Ollama) into tools/i18n/source.json. Run: npx tsx tools/i18n/extract.ts
 * Placeholders: {a} {b} {store} {url} {developer} {contact} {updated} in UI strings and privacy; {n} {a} {t} {w} {c}
 * {cn} {s} {sa} in hint templates (see tools/i18n/README.md).
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { CONTACT, DEVELOPER } from '../../src/constants/contact';
import { ITEM_ATTRS, GROUP_IDS, PLACE_IDS } from '../../src/game/item-attributes';
import { WORLDS } from '../../src/game/levels';
import { COLOR_IDS, ITEM_IDS, SHAPE_IDS, TEXTURE_IDS } from '../../src/game/types';
import { GUIDES, LOCALES } from '../../src/i18n/core';

const en = LOCALES.en;
const pl = LOCALES.pl;
const H = en.hints!;

const fn = (v: unknown, ...args: string[]) => (typeof v === 'function' ? (v as (...a: string[]) => string)(...args) : (v as string));
const ui: Record<string, string> = {};
for (const [k, v] of Object.entries(en.strings)) {
  let s: string;
  if (k === 'gateQuestion') s = fn(v, '{a}', '{b}');
  else if (k === 'rateApp' || k === 'rateShort') s = fn(v, '{store}');
  else if (/^(leave|store)(Ios|Android)$/.test(k)) s = fn(v, '{url}');
  else s = fn(v);
  ui[k] = s;
}
const deplace = (s: string) => s.replaceAll(DEVELOPER, '{developer}').replaceAll(CONTACT, '{contact}').replaceAll('19 November 2026', '{updated}');
const privacy = {
  title: en.privacy.title,
  sections: en.privacy.sections.map((s) => ({ ...(s.heading ? { heading: s.heading } : {}), body: deplace(s.body) })),
};

const src = {
  ui,
  uiPl: Object.fromEntries(Object.entries(pl.strings).map(([k, v]) => [k, typeof v === 'function' ? '' : v])),
  numbers: en.numbers,
  worlds: Object.fromEntries(WORLDS.map((w) => [w.id, w.title_en])),
  levels: Object.fromEntries(WORLDS.flatMap((w) => w.levels.map((l) => [l.id, l.title_en]))),
  /** fixed hint lines (translated as they are) */
  fixed: {
    texture: Object.fromEntries(TEXTURE_IDS.map((id) => [id, H.texture[id]])),
    shadow: H.shadow,
    weather: H.weather,
    baby: H.baby,
    freeTexture: H.freeTexture,
    live: H.live,
    wear: [H.wear[0], H.wear[2]],
    play: [H.play[0], H.play[2]],
    suits: H.suits,
    give: H.give,
    kind: H.kind,
    place: H.place,
  },
  /** hint sentence frames; the slots are filled with the per-item / per-colour / per-shape forms below */
  templates: {
    isColor: 'What is {c}?',
    looksLike: 'What looks like {s}?',
    same: 'Where is the same {n}?',
    food: 'Who likes {a}?',
    home: 'Where does {n} live?',
    pair: 'What goes with {w}?',
    bigger: 'What is bigger than {t}?',
    smaller: 'What is smaller than {t}?',
    likesColor: 'Who likes {cn}?',
    suitsColor: 'Who suits {cn}?',
    getsShape: 'Who gets {sa}?',
    eat: 'What would {n} eat?',
    wants: 'Who wants {a}?',
  },
  colors: Object.fromEntries(COLOR_IDS.map((c) => [c, { c: H.isColor(c).replace(/^What is /, '').replace(/\?$/, ''), cn: H.isColor(c).replace(/^What is /, '').replace(/\?$/, '') }])),
  shapes: Object.fromEntries(SHAPE_IDS.map((s) => [s, { s: H.looksLike(s).replace(/^What looks like /, '').replace(/\?$/, ''), sa: H.getsShape(s).replace(/^Who gets /, '').replace(/\?$/, '') }])),
  items: Object.fromEntries(ITEM_IDS.map((i) => [i, { en: ITEM_ATTRS[i].en, pl: ITEM_ATTRS[i].pl }])),
  groups: GROUP_IDS,
  places: PLACE_IDS,
  privacy,
  guide: GUIDES.en,
};
writeFileSync(join(__dirname, 'source.json'), JSON.stringify(src, null, 1) + '\n');
console.log('ui', Object.keys(ui).length, 'levels', Object.keys(src.levels).length, 'items', ITEM_IDS.length, 'privacy sections', privacy.sections.length);
