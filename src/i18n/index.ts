/**
 * Language layer. Children never need text to play; it is only for the parents' area, the parental
 * gate, world titles, the guide and the optional hint line. The language is chosen at the first launch from the
 * device's preferred languages (first supported one wins; anything else falls back to English) and SAVED in the
 * settings; the grown-ups can change it in their area (`setLanguage`). Texts live in ./locales/<lang>.ts and
 * ./guides/<lang>.ts; the logic in ./core.ts.
 *
 * `t` and `GUIDE` always read the CURRENT language (they are proxies), so no call site holds a stale string; a screen
 * that can stay mounted under the grown-ups' area calls `useLang()` to redraw after a change.
 */
import { useSyncExternalStore } from 'react';

import type { Level, Round, World } from '../game/types';
import { settingsStore, updateSettings } from '../storage/store';
import { GUIDES, LOCALES, hintTextIn, isLang, levelTitleIn, numberWordIn, worldTitleIn, type Lang } from './core';

export type { Lang } from './types';
export { LANGS } from './types';

function detect(): Lang {
  try {
    // Required lazily: if the native module were ever missing, fall back to English instead of crashing.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getLocales } = require('expo-localization') as typeof import('expo-localization');
    for (const l of getLocales()) {
      const code = l.languageCode?.toLowerCase();
      if (isLang(code)) return code;
    }
  } catch {
    // fall through to English
  }
  return 'en';
}

// first launch: take the device's language and keep it (a later change of the phone's language does not flip the app)
let current: Lang = (() => {
  const saved = settingsStore.get().lang;
  if (isLang(saved)) return saved;
  const lang = detect();
  updateSettings({ lang });
  return lang;
})();

const listeners = new Set<() => void>();

/** The current language of the app. */
export const getLang = (): Lang => current;

/** Grown-ups' language switch: saves it and redraws whatever listens (`useLang`). */
export function setLanguage(lang: Lang) {
  if (lang === current) return;
  current = lang;
  updateSettings({ lang });
  listeners.forEach((l) => l());
}

/** Re-renders the component when the language changes; returns the language. */
export function useLang(): Lang {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getLang,
    getLang,
  );
}

/** a read-only view that always looks at the current language */
const live = <T extends object>(pick: (lang: Lang) => T): T =>
  new Proxy({} as T, {
    get: (_, key) => (pick(current) as Record<string | symbol, unknown>)[key],
    has: (_, key) => key in pick(current),
    ownKeys: () => Reflect.ownKeys(pick(current)),
    getOwnPropertyDescriptor: (_, key) => ({ enumerable: true, configurable: true, value: (pick(current) as Record<string | symbol, unknown>)[key] }),
  });

export const t = live((l) => LOCALES[l].strings);
/** The "How to play" guide in the current language. */
export const GUIDE = live((l) => GUIDES[l]);
export const numberWord = (n: number) => numberWordIn(current, n);
export const worldTitle = (w: World) => worldTitleIn(current, w);
export const levelTitle = (l: Level) => levelTitleIn(current, l);
export const hintText = (r: Round) => hintTextIn(current, r);
/** Name of a language in itself (the language picker). */
export const languageName = (l: Lang) => LOCALES[l].name;


/**
 * For screens that stay mounted while the language changes: the current language plus ITS strings as plain values.
 * React Compiler caches JSX by value, and the module-level `t` / `GUIDE` proxies never change identity, so a screen
 * must take `t` and `GUIDE` from here (shadowing the imports) to redraw.
 */
export function useI18n() {
  const lang = useLang();
  return { lang, t: LOCALES[lang].strings, GUIDE: GUIDES[lang] };
}
