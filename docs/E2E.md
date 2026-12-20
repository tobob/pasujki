# Pasujki - end-to-end tests

The same headless harness as Bajki's and Dobranoc's: no UI driver. The DEV build is launched on an iOS simulator with
launch arguments; the app runs a suite by itself (`src/e2e/suites.ts`), presses the real controls through their press
handlers (by testID: `SoftButton`, the board's corners, the gate's buttons, the language chips) and checks what each
screen reports (`useReport`). Every step goes to the key-value store (`pasujki.e2e.log`, one `<ms> k=v ...` line each);
`tools/e2e/run.mjs` reads it from the app container with `sqlite3`: `done=ok` passes, `fail=<why>` or a timeout fails.
Any `console.error` during a suite fails it.

```bash
npm run e2e                                 # every suite on the simulator "Pasujki E2E"
npm run e2e -- play-flow gate               # some suites (id or prefix)
npm run e2e -- --udid <udid> --port 8197    # another simulator / Metro port
npm run e2e:list
```

Needs the DEV app on that simulator (`npx expo run:ios --device <udid>`) and Metro (the runner starts it on `--port`,
default 8081, when it is not up, and stops it again). Create the simulator once:
`xcrun simctl create "Pasujki E2E" com.apple.CoreSimulator.SimDeviceType.iPhone-17 <ios runtime>`; shut it down when
done. Output: `tools/e2e/.out/<device>/<suite>.log|png`, `results.json` (git-ignored). Never run on another app's
simulator (Dobranoc E2E, Bajki iPhone ...). **Not part of `npm run check`** (it needs a simulator); `npm run check`
runs the fast simulator-free `scripts/test-logic.ts` instead.

## Suites

| id | What it checks |
|---|---|
| `launch` | the start screen: Play / map / "?" / grown-ups buttons exist, Polish labels, no console errors |
| `play-flow` | Play -> level w1-l1: every round answered through the real corner handlers (the engine knows the right corner), "well done" with 3 stars and its buttons, stars saved, map, back to the start |
| `guide` | the "?" opens the guide: 4 general cards (intro + 3 tips) and a card for each of the 11 worlds; it stays open; its Home button leaves |
| `i18n-guide` | the guide in all 8 languages: title, 4 + 11 cards, no empty texts; the start screen's "?" label follows the language |
| `gate` | grown-ups' gate: the area is closed before it; a wrong answer leaves (back at the start, area closed); the right answer opens it |
| `language` | in the grown-ups' area pl -> de -> pl: the start screen's button labels and the "?" label change each time, the language is saved; ends in German, then a **relaunch** (`language-check`, no reset) is still German |
| `lang-device` | a first launch with `-AppleLanguages (de)` and no saved language starts in German and saves it |
| `backdrop` | six levels in a row: every play screen has a pastel `#RRGGBB` backdrop, never the same twice in a row; the "well done" screen keeps the colour of the level just played |
| `persist` | launch 1 plays a level, turns hints and "open everything" on, picks German; launch 2 (no reset) still has the stars, both switches and German |

`scripts/test-logic.ts` (`npm run test-logic`, in `npm run check`, ~4 s, no simulator): 500 backdrop draws (valid colour,
never twice in a row, several colours), every level of every world has exactly the one right corner the engine accepts
(`free` rounds accept every filled corner) and the star rules, every language's guide (3 tips + intro, one card per world,
no empty text), and the guide's lock (below).

## The guide is left only with Home

`src/app/guide.tsx` has `Stack.Screen name="guide" options={{ gestureEnabled: false }}` in `src/app/_layout.tsx` (no
edge swipe back) and swallows Android's back button (`BackHandler`); only the Home button in its top bar leaves. A
swipe can't be simulated by the harness, so `scripts/test-logic.ts` checks those three lines in the source, and the
`guide` suite checks the screen stays open and that Home (`guide-home`) leaves.

## Launch arguments (DEV, iOS; `src/storage/dev-args.ts`, `src/e2e/probe.ts`)

| Argument | Effect |
|---|---|
| `-pasujkiE2E <suite>` | run this suite after launch (`src/e2e/suites.ts`) |
| `-pasujkiRun <id>` | tag in the `launch=` line, so the runner tells launches apart |
| `-pasujkiReset 1` | settings, stars and the review state forgotten at launch (a first launch) |
| `-pasujkiLang pl\|en\|...` | start in this language (saved) |
| `-AppleLanguages (de)` | the simulated device language (with `-pasujkiReset 1`, no `-pasujkiLang`: first-launch detection) |
| `-RCT_jsLocation localhost:<port>` | load the bundle from this Metro |

The older `pasujki.dev` key (`src/game/engine/dev.ts`: route / demo / gate / site, for screenshots) is unchanged.

## Nothing in the release

All e2e code is behind `__DEV__`: `src/e2e/hooks.ts` requires `./probe` only when `__DEV__` (Metro folds the branch away
in a release bundle), the root layout requires `src/e2e/start.ts` the same way, `src/storage/store.ts` requires
`dev-args.ts` the same way. In a release the two hooks are empty functions. Checked with `npx expo export --platform ios`:
`pasujki.e2e.log`, `pasujkiE2E` and `pasujkiReset` are not in the Hermes bundle (only the testID strings remain).

## Not automated

- Real touches: the suites call the handlers a touch calls (they cannot catch a hit area or a gesture threshold that is
  wrong). The 3 s hold of the gate is skipped (`gate-hold` goes straight to the question), dragging the centre picture
  (pan gesture) is not driven, and the swipe-back / Android back on the guide are covered by the source check above.
- Looks (backdrop gradient, aurora, bubbles, gyro parallax), sound, haptics, frame rate: by eye / on a device.
