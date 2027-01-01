# Pasujki on Google Play: audit, proposals, production checklist

Audit date: 2026-12-17. Package `com.tobob.pasujki`. Live state was read with the Play Developer API (read-only edit,
deleted without commit). The App Store text work is in `docs/ASO.md`; this file covers Google Play only.

## 1. Live state (2026-12-17)

| Item | Live | Verdict |
|---|---|---|
| Track | `alpha` (closed testing): release "3 (1.0.5)", versionCode 3, completed, release notes in 12 languages | OK. iOS is at 1.0.6; Android 1.0.6 (landscape) is not released on purpose |
| Testers | Google Group `testers-community@googlegroups.com` on `alpha` | OK. The feedback email field is not visible through the API: check it in Play Console |
| Countries | 177 + rest of world | OK |
| Locales | pl-PL (default), en-US, en-GB, de-DE, fr-FR, fr-CA, it-IT, es-ES, es-419, pt-BR, pt-PT, nl-NL | OK: the same 12 as the App Store (es-MX = es-419, it = it-IT) |
| Texts | identical to `store/play/listing/*.json` (approved 2026-12-16) | OK. Titles 26-30, short 70-77, full 2355-2750 of 4000 |
| Icon 512 | `store/play/graphics/icon-512.png` | OK |
| Feature graphic | one image for all locales: heart in a circle, no characters, no text | Works, but weak (see 3.3) |
| Phone screenshots | 4, the same Polish-UI frames in every locale; one shows the worlds list with padlocks | Weak: below the 6-8 that convert, Polish UI in English listings, locked worlds look like a paywall |
| 7" tablet screenshots | none | **Fixed 2026-12-17** (see 2) |
| 10" tablet screenshots | none | **Fixed 2026-12-17** (see 2) |
| Video | none | Optional |
| Contact | website `http://https://pastelki.club/en/apps/pasujki/support` (http, not https), public email set | Change the website to `https://` |
| Privacy policy | `https://pastelki.club/en/apps/pasujki/privacy` answers 200 | OK (the URL in Console is not readable through the API) |

Not readable through the API, check in Play Console (expected answers are in `store/play/console-answers.md`):
category (Games > Educational), tags, target audience (only "5 and under"), Families declarations, Teacher Approved,
content rating (PEGI 3), Data safety ("No data collected / shared"), Ads ("No"), Advertising ID ("No"), App access.

Update 2027-01-01: pushed to Play: 11 worlds / 136 levels and the 17-language sentence in all 12 locales (also applied to `store/play/proposed`); developer website is now https://pastelki.club/en/apps/pasujki/support. The table above is the 2026-12-17 state.

Found in the app (not changed here, app code is out of scope): the parents' area says "The game respects the iPhone's
silent switch" (`src/i18n/locales/*.ts`, `soundNote`) and the Android build shows it too. A reviewer or a parent on
Android reads a wrong statement; fix it in the next Android build.

## 2. Pushed to Google Play on 2026-12-17 (additive, no text)

- 7" tablet screenshots (6, 1080x1920) and 10" tablet screenshots (6, 1440x2560) in all 12 locales, portrait only.
  Real Android tablet layout of the app (Android emulator with a tablet-sized window, release 1.0.5 JavaScript), no
  captions. pl-PL gets the Polish UI, every other locale the English UI.
  Files: `store/play/screenshots/tablet7/<pl|en>/`, `store/play/screenshots/tablet10/<pl|en>/`
  (colours, shadows, patterns, who lives where, the 8 worlds unlocked, home).

## 3. Proposals for Bob (not pushed)

### 3.1 Full description: one "who it's for" paragraph (Play indexes the full description)

Live texts cover colours, shapes and shadows well, but never use the words parents search on Play: "gra edukacyjna"
in the full text, "2-latka / 3-latka", "przedszkolak", "żłobek"; in English "educational", "learning", "2/3/4 year
olds", "puzzle", "logic", "tablet". The proposal adds one natural paragraph before the parents' section in 12
locales, nothing else changes (title and short description stay as approved).

Files: `store/play/proposed/listing/<locale>.json` (complete listings, ready for
`bin/play push-listing com.tobob.pasujki store/play/proposed` after Bob's OK; it changes only the texts, because the
preview graphics in `store/play/proposed/graphics/` do not use the names `icon-512.png` / `feature-graphic.png` and
there is no `screenshots/` folder there).

pl-PL (added):
> DLA KOGO
> Pasujki to gra edukacyjna dla 2-latka, 3-latka i 4-latka: dla maluchów ze żłobka i przedszkolaków. To spokojna nauka
> kolorów i kształtów, zagadki z cieniami i proste łamigłówki logiczne. Gra działa na telefonie i na tablecie.

en-US (added):
> WHO IT'S FOR
> Pasujki is an educational game for 2, 3 and 4 year olds: toddlers and preschoolers. Kids learn colors and shapes,
> find matching shadows and solve simple logic puzzles. It plays on phones and tablets.

### 3.2 Short description: keep, test one variant

Live (approved) and the variant for a Play store listing experiment (text experiments are allowed on Play; one at a
time, 50/50, at least 7 days):

| Locale | Live (A) | Variant (B) |
|---|---|---|
| pl-PL | Spokojna gra edukacyjna offline: kolory, kształty i cienie dla dzieci 2-5 lat (77) | Gry dla dzieci 2-5 lat: dopasowywanie kolorów, kształtów, cieni i zwierząt (74) |
| en-US | Calm offline learning game: match colors, shapes and shadows. Ages 2 to 5 (73) | Toddler matching games: colors, shapes, shadows and animals for ages 2 to 5 (75) |

Why B: "gry dla dzieci" and "toddler games" are the head searches; A leads with "calm", which converts but is not
searched.

### 3.3 Graphics

- **Feature graphic per locale with Edyta and Bob** (Pastelki meadow, approved title text, centre left free for
  Play's overlay): `studio/tools/store-shots/compose.mjs pasujki --store play --device feature` writes
  `store/marketing/play/graphics/feature-graphic-<locale>.png` (gitignored). Preview copies of pl-PL and en-US:
  `store/play/proposed/graphics/`. The files generated on 2026-12-16 showed the old title "Pasujki: gry dla dzieci 2+";
  they were regenerated today with the approved title "Pasujki - gra dla maluchów" / "Toddler Matching".
- **Phone screenshots (6-8, localized, captioned):** the captioned Play set from 2026-12-16
  (`store/marketing/play/screenshots/<locale>/phone`) must NOT be uploaded as it is: its frames are iPhone captures with
  the iOS status bar and Dynamic Island. Re-render it from Android frames (the tablet frames in
  `store/play/screenshots/tablet*/` show the right scenes; phone frames need the same emulator pass at 1080x1920).
  Keep captions from `studio/tools/store-shots/captions.mjs` (same as the App Store set).
- Do not show landscape on Play until Android landscape ships.

### 3.4 Contact details

Website `http://` -> `https://pastelki.club/en/apps/pasujki/support` (Play Console > Store settings, or
`bin/play details com.tobob.pasujki --website https://pastelki.club/en/apps/pasujki/support`).

## 4. Production launch checklist (in order)

1. Play Console > Test and release > Closed testing > Alpha > Testers: Google Group set (verified), check that the
   "Feedback URL or email address" field holds Bob's feedback address (rule in `studio/CLAUDE.md`), and copy the
   "Join on the web" link for Community Testing.
2. Count opted-in testers: at least 12, opted in without a break for 14 days. The 14 days start when the 12th tester
   is in. Aim for 15-20.
3. During the 14 days: read the pre-launch report and Android vitals (crash rate under 1.09%, ANR under 0.47%), note
   tester feedback, and ship at least one closed-test update with a fix (for example the iPhone silent-switch text).
   An update during the test strengthens the production application.
4. Store listing before the application: decide on 3.1-3.4; replace the 4 Polish phone screenshots with 6-8 localized
   Android shots; keep the tablet sets.
5. App content, recheck each item against `store/play/console-answers.md`: privacy policy URL, App access
   (parental gate instructions), Ads = No, Content rating, Target audience = 5 and under, Data safety = no data
   collected or shared, Advertising ID = No, government/financial/health/news = No.
6. Dashboard > **Apply for production**. Draft answers (English):
   - How testers were recruited: family and friends plus a Google Group of app developers testing each other's apps
     (Community Testing); testers are adults with Android phones, children played on their parents' devices.
   - How testers used the app: short calm sessions, all worlds, phones and tablets; feedback through Play's private
     feedback and the feedback email.
   - What changed after testing: list the real fixes (fill in on the day).
   - Readiness: no data collection, no ads, offline, Families policy compliant, crash-free in vitals.
7. After approval: promote the tested build to Production, 100% rollout, Managed publishing off (studio rule),
   all countries, release notes from `store/whats-new.json`.
8. After launch: a custom store listing for traffic from pastelki.club and YouTube (URL-based), the short description
   experiment (3.2), then a graphics experiment (feature graphic + first screenshot). After 4 weeks read Play Console >
   Statistics > Store performance (search terms per country) and adjust the full description.
