/**
 * DEV-only launch arguments for the e2e runner and screenshots (required from store.ts under `__DEV__`, so it runs
 * before anything reads the stores or the language):
 *   -pasujkiReset 1     forget settings, progress and the review state (a first launch)
 *   -pasujkiLang <xx>   start in this language (saved in the settings like the first-launch detection would)
 */
import Storage from 'expo-sqlite/kv-store';
import { Platform, Settings as IOSSettings } from 'react-native';

import { REVIEW_PROMPT_KEY } from '@/feedback/review-prompt';

export function applyDevArgs(keys: { settings: string; progress: string; review: string }): void {
  if (Platform.OS !== 'ios') return;
  try {
    if (String(IOSSettings.get('pasujkiReset') ?? '') === '1') {
      for (const k of [keys.settings, keys.progress, keys.review, REVIEW_PROMPT_KEY]) Storage.removeItemSync(k);
    }
    const lang = IOSSettings.get('pasujkiLang') as unknown;
    if (lang) {
      const old = JSON.parse(Storage.getItemSync(keys.settings) ?? '{}') as object;
      Storage.setItemSync(keys.settings, JSON.stringify({ ...old, lang: String(lang) }));
    }
  } catch {
    // not on a simulator with arguments
  }
}
