/**
 * Data-driven languages: the nine added in 1.0.9 (sv tr ja zh uk cs sk ro hu) are translated by Jacek into
 * tools/i18n/data/<code>.json and turned into src/i18n/locales|guides/<code>.ts by `npx tsx tools/i18n/build.ts`.
 * This file rebuilds the same `Locale` shape the handwritten languages have (hint pack included) from that data:
 * sentence frames with slots ({n} {a} {t} {w} {c} {cn} {s} {sa}) filled with per-item forms, so each language keeps
 * its own articles and case endings without any code. Handwritten: pl en de fr it es pt nl.
 */
import { CONTACT, DEVELOPER } from '../constants/contact';
import { GROUP_IDS, PLACE_IDS, type GroupId, type PlaceId } from '../game/item-attributes';
import { COLOR_IDS, ITEM_IDS, SHAPE_IDS, TEXTURE_IDS, type ColorId, type ItemId, type ShapeId, type TextureId } from '../game/types';
import type { HintPack, Locale, Policy, UiStrings } from './types';

export type ItemForms = { n: string; a: string; t: string; w: string };
export type LocaleData = {
  code: string;
  name: string;
  /** every UiStrings key; {a}{b} / {store} / {url} placeholders for the keys that are functions in the handwritten languages */
  ui: Record<string, string>;
  numbers: string[];
  /** `world-<id>` and every level id */
  titles: Record<string, string>;
  /** texture.<id> weather.<id> baby.<id> freeTexture.<id> kind.<group> place.<place> shadow.0-2 live.0-2 wear.0-1 play.0-1 suits give */
  fixed: Record<string, string>;
  templates: Record<'isColor' | 'looksLike' | 'same' | 'food' | 'home' | 'pair' | 'bigger' | 'smaller' | 'likesColor' | 'suitsColor' | 'getsShape' | 'eat' | 'wants', string>;
  colors: Record<ColorId, { c: string; cn: string }>;
  shapes: Record<ShapeId, { s: string; sa: string }>;
  items: Record<ItemId, ItemForms>;
  privacy: { title: string; sections: { heading?: string; body: string }[] };
};

/** Date the policy text was last changed (the same text as in the other languages): language-neutral ISO form. */
const UPDATED = '2026-11-19';
const fillRaw = (tpl: string, v: Record<string, string>) => tpl.replace(/\{([a-z]+)\}/g, (m, k: string) => v[k] ?? m);
/** A hint line starts with a capital even when the slot began the sentence (Turkish i -> İ). */
const cap = (s: string, code: string) => (s ? s.charAt(0).toLocaleUpperCase(code === 'tr' ? 'tr' : undefined) + s.slice(1) : s);
const fill = fillRaw;

export function makeHints(d: LocaleData): HintPack {
  const fill = (tpl: string, v: Record<string, string>) => cap(fillRaw(tpl, v), d.code);
  const f = (k: string) => {
    const v = d.fixed[k];
    if (v === undefined) throw new Error(`${d.code}: missing fixed hint ${k}`);
    return v;
  };
  const T = d.templates;
  const pick = (i: ItemId, k: keyof ItemForms) => d.items[i][k];
  const rec = <K extends string>(ids: readonly K[], prefix: string) => Object.fromEntries(ids.map((id) => [id, f(`${prefix}.${id}`)])) as Record<K, string>;
  const three = (p: string): [string, string, string] => [f(`${p}.0`), f(`${p}.1`), f(`${p}.2`)];
  return {
    isColor: (c) => fill(T.isColor, { c: d.colors[c].c }),
    looksLike: (s) => fill(T.looksLike, { s: d.shapes[s].s }),
    texture: rec<TextureId>(TEXTURE_IDS, 'texture'),
    shadow: three('shadow'),
    weather: { sun: f('weather.sun'), raindrop: f('weather.raindrop'), cloud: f('weather.cloud'), snowflake: f('weather.snowflake') },
    same: (i) => fill(T.same, { n: pick(i, 'n') }),
    food: (i) => fill(T.food, { a: pick(i, 'a') }),
    home: (i) => fill(T.home, { n: pick(i, 'n') }),
    baby: { chick: f('baby.chick'), kitten: f('baby.kitten'), puppy: f('baby.puppy'), lamb: f('baby.lamb'), calf: f('baby.calf'), duckling: f('baby.duckling') },
    pair: (i) => fill(T.pair, { w: pick(i, 'w') }),
    bigger: (i) => fill(T.bigger, { t: pick(i, 't') }),
    smaller: (i) => fill(T.smaller, { t: pick(i, 't') }),
    kind: rec<GroupId>(GROUP_IDS, 'kind'),
    place: rec<PlaceId>(PLACE_IDS, 'place'),
    likesColor: (c) => fill(T.likesColor, { cn: d.colors[c].cn }),
    suitsColor: (c) => fill(T.suitsColor, { cn: d.colors[c].cn }),
    freeTexture: Object.fromEntries(['stripes_bw', 'bricks', 'waves', 'honeycomb', 'wool'].map((id) => [id, f(`freeTexture.${id}`)])) as Partial<Record<TextureId, string>>,
    getsShape: (s) => fill(T.getsShape, { sa: d.shapes[s].sa }),
    eat: (i) => fill(T.eat, { n: pick(i, 'n') }),
    live: three('live'),
    wear: [f('wear.0'), f('suits'), f('wear.1')],
    play: [f('play.0'), f('give'), f('play.1')],
    suits: f('suits'),
    wants: (i) => fill(T.wants, { a: pick(i, 'a') }),
    give: f('give'),
  };
}

const FN1 = ['rateApp', 'rateShort'] as const;
const FN_URL = ['leaveIos', 'leaveAndroid', 'storeIos', 'storeAndroid'] as const;

export function makeLocale(d: LocaleData): Locale {
  const strings: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d.ui)) {
    if (k === 'gateQuestion') strings[k] = (a: string, b: string) => fill(v, { a, b });
    else if ((FN1 as readonly string[]).includes(k)) strings[k] = (store: string) => fill(v, { store });
    else if ((FN_URL as readonly string[]).includes(k)) strings[k] = (url: string) => fill(v, { url });
    else strings[k] = v;
  }
  const vars = { developer: DEVELOPER, contact: CONTACT, updated: UPDATED };
  const privacy: Policy = {
    title: fill(d.privacy.title, vars),
    sections: d.privacy.sections.map((s) => ({ ...(s.heading ? { heading: fill(s.heading, vars) } : {}), body: fill(s.body, vars) })),
  };
  const worlds: Record<number, string> = {};
  const levels: Record<string, string> = {};
  for (const [k, v] of Object.entries(d.titles)) {
    if (k.startsWith('world-')) worlds[Number(k.slice(6))] = v;
    else levels[k] = v;
  }
  return {
    name: d.name,
    strings: strings as unknown as UiStrings,
    numbers: d.numbers as Locale['numbers'],
    worlds,
    levels,
    hints: makeHints(d),
    privacy,
  };
}

/** Compile-time anchor so a new item/colour/shape id forces the data files to be regenerated. */
export const GENERIC_IDS = { items: ITEM_IDS, colors: COLOR_IDS, shapes: SHAPE_IDS };
