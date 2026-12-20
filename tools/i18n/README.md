# New languages (sv tr ja zh uk cs sk ro hu), data-driven

Handwritten: pl en de fr it es pt nl (`src/i18n/locales|guides/*.ts`). The other nine are generated from data.

1. `npx tsx tools/i18n/extract.ts` writes `source.json` (English + Polish sources, sentence frames with slots).
2. `python3 tools/i18n/translate.py sv tr ...` translates on Jacek (Ollama, JACEK FIRST) stage by stage into
   `data/<code>.json` (resumable; validates placeholders, script, em dashes). Claude then reviews the data.
3. `npx tsx tools/i18n/build.ts` writes `src/i18n/locales/<code>.ts` and `guides/<code>.ts` (never edit those by hand).
4. `npm run check` (check-i18n renders every hint of every language).

Slots in hint frames: `{n}` noun phrase (nominative/definite), `{a}` object, `{t}` the "than" phrase, `{w}` the "with"
phrase, `{c}` colour word, `{cn}` colour as object, `{s}`/`{sa}` shape. Each item has four forms n/a/t/w so every
language keeps its own articles and case endings. Adding a new item/colour/shape/level means re-running steps 1-3.
Reviewing: the grown-ups' texts and hints are spot-checked by Claude; native-speaker review is still wanted.
