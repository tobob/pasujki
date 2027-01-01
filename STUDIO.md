# Pasujki — karta aplikacji

Plik studia: czytaj go zanim zaczniesz pracę nad aplikacją, a po każdej istotnej zmianie dopisz linijkę do **Historii**.

| | |
|---|---|
| Slug / folder | `pasujki` · `studio/apps/pasujki` |
| iOS bundle ID | `com.tobob.pasujki` |
| Android package | `com.tobob.pasujki` |
| EAS | konto `tobobu`, projectId w `app.json` → `extra.eas.projectId` (`studio link pasujki`) |
| Repo | [github.com/tobob/pasujki](https://github.com/tobob/pasujki) (publiczne, MIT) · strona: tobob/pasujki-site |
| Utworzona | 2026-11-16 |

## Co robi

Spokojna gra w dopasowywanie dla dzieci 2–4 lat. Ekran podzielony na 4 ćwiartki z obrazkami; na środku pojawia się kolor / tekstura / kształt / obrazek, który dziecko tapnięciem albo przeciągnięciem przypisuje do pasującej ćwiartki. 7 światów, 34 poziomy po 6 rund, ostatni świat „Wymyślanki” (abstrakcyjny, każda odpowiedź dobra). Całość offline, zero zbieranych danych.

## Architektura i pułapki

- Kontrakt: `src/game/types.ts` (id obrazków/kolorów/tekstur/kształtów/dźwięków), paleta `src/game/palette.ts`, zasady spokoju `docs/DESIGN.md` + `docs/CALM_DESIGN_RESEARCH.md`.
- Poziomy: `src/game/levels.ts` (generator z seedem) + `src/game/item-attributes.ts`; walidator `npx tsx scripts/validate-levels.ts` (MUSI przechodzić).
- Grafika: `src/art/**` (SVG, react-native-svg), rejestr generowany `node tools/art/gen-registry.mjs`; arkusz `tools/art/contact-sheet.png`.
- Dźwięk: `assets/audio/*.m4a` generowane `tools/audio/generate.py` (venv w tools/audio/.venv), mapa `src/audio/index.ts`.
- Silnik: `src/game/engine/` (progression, sound, dev hook pod `__DEV__`), ekrany `src/app/`, bramka rodzicielska `src/components/parental-gate.tsx`.
- app.json: expo-audio bez mikrofonu i tła, `android.blockedPermissions`, `ios.privacyManifests`. Sprawdzaj `npx expo config --type introspect` po zmianie pluginów.
- Budowa lokalna iOS: `PATH=/opt/homebrew/opt/cocoapods/bin:$PATH` (shim asdf zasłania pod).
- Przed wydaniem: uzupełnić DEVELOPER/CONTACT/UPDATED w `src/constants/privacy.ts`; wymagania sklepów: `docs/STORE_COMPLIANCE.md`.

## Sklepy

- **iOS:** 1.0 (build 2) wysłana do App Review 2026-11-16, wydanie automatyczne po akceptacji. ASC app 6835474239.
- **Android:** publiczna w Google Play (sprawdzone 2026-12-31, https://play.google.com/store/apps/details?id=com.tobob.pasujki).

## Historia
- 2026-11-16 — v0.1: 6 agentów równolegle (poziomy, grafika, audio, silnik, zgodność ze sklepami, badania spokojnego designu + biblioteki); działa na symulatorze iPhone i iPad
- 2026-11-16 — v0.2: 68 poziomów / 8 światów (nowy świat „Cienie”, sylwetki), reguły różnorodności w walidatorze, 20 nowych obrazków, przyjaźniejsze proporcje zwierząt; fix bramki rodzica (porównanie z iloczynem)
- 2026-11-16 — 1.0: 8 języków, strona tobob.github.io/pasujki-site, wysłane do App Review (build 2); repo publiczne (MIT), historia oczyszczona z danych kontaktowych
- 2026-11-16 22:37 — DSA: zweryfikowano w App Store Connect — konto i aplikacja jako non-trader (darmowa, bez zarobku)
- 2026-11-17 12:17 — build 4 (1.0.1, fix expo-asset peer dep) uruchomiony, potem anulowany (421b42cb)
- 2026-11-18 14:37 — sync-art: updated 45: cat v1 → v2; dog v1 → v2; cow v1 → v2; pig v1 → v2; sheep v1 → v2; horse v1 → v2; hen v1 → v2; duck v1 → v2; frog v1 → v2; fish v1 → v2; elephant v1 → v2; lion v1 → v2; giraffe v1 → v2; zebra v1 → v2; tiger v1 → v2; ladybug v1 → v3; bee v1 → v2; butterfly v1 → v2; bear v1 → v2; rabbit v1 → v2; mouse v1 → v2; owl v1 → v2; penguin v1 → v2; monkey v1 → v2; snail v1 → v2; turtle v1 → v2; squirrel v1 → v2; flamingo v1 → v2; whale v1 → v2; parrot v1 → v2; chick v1 → v2; kitten v1 → v2; puppy v1 → v2; lamb v1 → v2; calf v1 → v2; duckling v1 → v2; worm v1 → v2; kennel_bowl v? → v3; snowman v? → v2; crow v1 → v2; bird v1 → v2; fox v1 → v2; hedgehog v1 → v2; octopus v1 → v3; dinosaur v1 → v2 (następny build sklepowy dostarczy zmiany)
- 2026-11-18 14:39 — build ios (production) wysłany na EAS
- 2026-11-18 14:39 — build 5 (1.0.1) z 45 nowszymi obrazkami z Pastelek: EAS c1a0a659, auto-submit do ASC zaplanowany (submission 493401ca); do review wysyła Bob
- 2026-11-18 15:00 — sync-art: updated 72: cat v2 → v4; dog v2 → v4; cow v2 → v4; pig v2 → v4; horse v2 → v4; hen v2 → v4; duck v2 → v4; frog v2 → v4; fish v2 → v4; elephant v2 → v4; lion v2 → v4; giraffe v2 → v4; tiger v2 → v4; ladybug v3 → v5; bee v2 → v4; bear v2 → v4; rabbit v2 → v4; mouse v2 → v4; owl v2 → v4; monkey v2 → v4; snail v2 → v4; turtle v2 → v4; squirrel v2 → v4; flamingo v2 → v4; whale v2 → v4; parrot v2 → v4; chick v2 → v4; kitten v2 → v4; puppy v2 → v4; duckling v2 → v4; strawberry v1 → v3; banana v1 → v3; lemon v1 → v3; orange v1 → v3; apple v1 → v3; pear v1 → v3; grapes v1 → v3; honey v1 → v3; acorn v1 → v3; blueberries v1 → v3; bread v1 → v3; egg v1 → v3; worm v2 → v4; tree v1 → v3; sea v1 → v3; kennel_bowl v3 → v5; ball v1 → v3; sun v1 → v3; moon v1 → v3; cloud v1 → v3; umbrella v1 → v3; raindrop v1 → v3; snowman v2 → v4; soap v1 → v3; pillow v1 → v3; key v1 → v3; balloon v1 → v3; teddy v1 → v3; tomato v1 → v3; pumpkin v1 → v3; heart_toy v1 → v3; hay v1 → v3; bird v2 → v4; cake v1 → v3; shovel v1 → v3; mushroom v1 → v3; cherry v1 → v3; plum v1 → v3; fox v2 → v4; hedgehog v2 → v4; octopus v3 → v5; dinosaur v2 → v4 (następny build sklepowy dostarczy zmiany)
- 2026-11-18 19:21 — wersja 1.0.1 → 1.0.2 (każdy upload do sklepu = nowa wersja)
- 2026-11-18 19:22 — build ios (production) wysłany na EAS
- 2026-11-19 23:01 — ocena + opinia w strefie dorosłych: przyciski na dole (write-review, link do pastelki.club/<lang>/feedback w przeglądarce), karta „Podobają Ci się Pasujki?” przy 3. wizycie (StoreKit przez expo-store-review); aplikacja dalej bez sieci, App Privacy bez zmian; wymaga nowego buildu (expo-store-review, expo-application)
- 2026-11-20 10:25 — wersja 1.0.2 → 1.0.3 (każdy upload do sklepu = nowa wersja): The parents' area (behind the parental gate) now has a link to a short page on pastelki.club where you can tell us what could be better.
- 2026-11-20 10:26 — build ios (production) wysłany na EAS
- 2026-11-20 10:41 — metadata:push 1.0.3 (bez apple.review)
- 2026-11-20 10:43 — 1.0.3 (7) wysłane do App Review przez iris (wersja 1.0.3, What's New w 12 językach, notatki z linkami i oceną przy 6. wejściu); automatyczne wydanie po akceptacji.
- 2026-11-23 15:17 — wersja 1.0.3 → 1.0.4 (każdy upload do sklepu = nowa wersja): Small improvements and fixes.
- 2026-11-23 15:18 — release 1.0.4 nieudany: EAS odmówił buildu (limit iOS buildów planu Free wyczerpany do 2026-12-01), nic nie wysłano; commit Release 1.0.4 cofnięty, Unreleased + What's New gotowe na ponowny release
- 2026-12-07 20:07 — wersja 1.0.3 → 1.0.4 (każdy upload do sklepu = nowa wersja): Small improvements and fixes.
- 2026-12-07 20:07 — build android (production) wysłany na EAS
- 2026-12-12 17:59 — wersja 1.0.4 → 1.0.5 (każdy upload do sklepu = nowa wersja): Refreshed pictures and small improvements.
- 2026-12-12 17:59 — build ios (production) wysłany na EAS
- 2026-12-12 18:02 — build android 1.0.5 (production) wysłany na EAS ręcznie (ta sama wersja co iOS, bez podbijania): 27055b0e; do zamkniętego testu wgrywa Bob / Chrome (brak konta serwisowego Play w EAS)
- 2026-12-12 — 1.0.5 (9) wysłane do App Review przez Chrome/iris (What's New w 12 językach, notatki z 1.0.3); automatyczne wydanie po akceptacji. Android 1.0.5 (versionCode 3) gotowy na EAS, czeka na eas submit do testu zamkniętego.
- 2026-12-17 10:59 — wersja 1.0.5 → 1.0.6 (każdy upload do sklepu = nowa wersja): Now in landscape too: on iPad and on an unfolded iPhone the app fills the whole screen. Plus small fixes.
- 2026-12-17 10:59 — build ios (production) wysłany na EAS
- 2026-12-17 11:05 — metadata:push 1.0.6 (bez apple.review)
- 2026-12-17 — 1.0.6 (10) wysłane do App Review przez Chrome/iris: nowe zrzuty iPhone 6.9", iPad 13" i APP_IPHONE_DUO (12 języków), teksty z metadata:push; automatyczne wydanie po akceptacji. Android z układem poziomym jeszcze nie wydany.
- 2026-12-17 13:45 — 2026-12-17 - Google Play: tablet screenshots 7" and 10" (portrait, Android emulator, pl + en) pushed to all listings via the API (additive); audit, text/graphic proposals and production checklist in docs/PLAY_ASO.md (proposals not live, waiting for Bob).
- 2026-12-19 - Grown-ups "Na naszej stronie" card: new button "Sprawdź aktualizacje" / "Check for updates", with the installed version under it (existing "Wersja" + version, e.g. "Wersja 1.0.6"); tap = the same LeaveNotice (store wording), then this app's store page (iOS apps.apple.com/app/id6835474239, Android play.google.com/store/apps/details?id=com.tobob.pasujki). No network check, no popup, no update SDK. Bob pre-approved the feature 2026-12-18; texts to review: siteUpdate, storeTitle, storeIos, storeAndroid (pl/en drafted, de fr it es pt nl machine-translated). Review notes (store.config.json) got one line about it (3992/4000 characters).
- 2026-12-19 - Performance pass (agent, measured on Bob's Galaxy Tab S6 Lite, local Release build arm64, `dumpsys gfxinfo`, 8 s idle on the first game round, 2 runs each). Bottleneck: the endlessly breathing prompt card animated `boxShadow` together with its transform, so every frame went through a ShadowTree commit and re-applied the shadow on the UI thread. Fixes: the shadow has its own animated style that only changes on pick-up/put-down (`game-board.tsx`), and Reanimated's `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` static flag (package.json: transform/opacity skip the ShadowTree commit on Android). Before: frames with a slow UI thread 489/539 and 440/564 (≈ 85 %), frame time p50 44-48 ms, GPU p50 17-18 ms. After: 226/472 and 297/536 (≈ 50 %), p50 38-42 ms, GPU p50 16-20 ms. Home screen unchanged (≈ 60 fps, GPU p50 14 ms). Cold start (`am start -W`, median of 5) 2101 ms before, 1777 ms after (noise-level, no startup change was made). Checked on the tablet: tap answer, drag answer, Exit, Play tapped at its edge while breathing. Needs a native rebuild (static flag). iOS flag left off (not measured on a device).
- 2026-12-19 12:23 — wersja 1.0.6 → 1.0.7 (każdy upload do sklepu = nowa wersja): New in the grown-ups area: “On our website” with help, privacy and a way to check for updates. Smoother play on Android.
- 2026-12-19 12:24 — build all (production) wysłany na EAS
- 2026-12-19 12:48 — metadata:push 1.0.7 (bez apple.review)
- 2026-12-20 12:23 — wersja 1.0.7 → 1.0.8 (każdy upload do sklepu = nowa wersja): A brand new welcome screen with a soft, magical background that gently follows the tilt of the phone. A ? button now explains how to play and what each world is about, for grown-ups and children. The app also follows your device language, and you can change it in the grown-ups' area.
- 2026-12-20 13:03 — 1.0.8: EAS bez limitu buildów, więc build lokalny (iOS .ipa przez eas submit do ASC, Android .aab na Google Play alpha). Nowy ekran startowy z magicznym tłem, '?' z instrukcją, wybór języka, testy e2e. Mail z linkiem Play wysłany do Boba.
- 2026-12-20 13:12 — metadata:push 1.0.8 (bez apple.review)
- 2026-12-20 13:20 — 1.0.8 (14) wysłane do App Review przez Chrome (ASC), status Waiting for Review; wydanie automatyczne po akceptacji.
- 2026-12-20 — poziomy x2 (68 → 136), 3 nowe światy (Duże i małe, Do jednej gromadki, Gdzie to jest?: reguły bigger/smaller/kind/place), opisy w ? i tłumaczenia 8 języków, test bezpieczeństwa aktualizacji (scripts/levels-snapshot.json: wydane poziomy nie mogą się zmienić), jeszcze nie wydane
- 2026-12-20 - TODO PO AKCEPTACJI 1.0.8 (Bob): wgrać w App Store Connect nowe screenshoty (iPhone 6.9"/6.1", iPhone Duo, iPad 13") i zrzuty dla recenzenta (app review) zrobione na najnowszej wersji (1.0.9, 11 światów); zestawy: `node tools/store-shots/compose.mjs pasujki --store ios`, surowe klatki w `store/screenshots/`. W 1.0.9 też Google Play (telefon/tablet 7"/10") i nowe języki (17) w metadanych.
- 2026-12-20 14:47 — wersja 1.0.8 → 1.0.9 (każdy upload do sklepu = nowa wersja): Twice as many levels: 136 in all. Three new worlds: Big and small, Same group, and Where is it? A calm way to practise comparing, sorting and noticing where things belong.
- 2026-12-20 15:55 — 1.0.9 (build 16 iOS, kod 8 Android): poprawka crasha przy starcie (usunięty czujnik grawitacji z magic-background; 1.0.8 odrzucone 2.1(a)), 136 poziomów/11 światów, 17 języków. Build lokalny (limit EAS). Play alpha completed; iOS: wersja 1.0.8 w ASC przemianowana na 1.0.9, opisy/What's New/notatki zaktualizowane, wysłane do review 20.12 (WAITING_FOR_REVIEW). TODO po akceptacji: wgrać nowe zrzuty sklepu (agent je odświeża) i zrzuty dla recenzenta.
- 2026-12-20 16:24 — Store screenshots refreshed (iPhone 6.9, iPad 13 bez paska statusu, iPhone Duo; pl+en) na buildzie z 11 swiatami; zestawy: node tools/store-shots/compose.mjs pasujki --store ios (dymki Edyty i Boba poprawione, 6 tekstow x 12 jezykow). Do wgrania w ASC po akceptacji 1.0.8.
- 2026-12-20 16:40 — 1.0.9: wycofane z review, wymieniono WSZYSTKIE zrzuty w ASC (12 lokalizacji x iPhone 6.9/6.1, iPad 13, Duo x 6 = 288, nowe klatki i dymki) i wysłano ponownie do review 20.12 (WAITING_FOR_REVIEW). TODO ze zrzutami ASC zrealizowane; zostają zrzuty Google Play (telefon/tablet) i recenzja tłumaczeń przez native speakerów.
- 2026-12-28 14:38 — Google Play: dostęp do produkcji przyznany 28.12; 1.0.9 (kod 8, ten z testu zamkniętego) wysłane na produkcję do review 28.12: 100%, 178 krajów/regionów, What's New w 12 językach, Managed publishing off. Po publikacji: strona sklepu, linki na pastelki.club, opis w Play (mówi o 8 światach/68 poziomach).
- 2026-12-28 17:17 — ASO 2026-12-28: nowe słowa kluczowe/podtytuły na następną wersję w repo, czekają na OK Boba; studio metadata nie uruchamiane (studio/docs/ASO-2026-12-28.md)
- 2027-01-01 — Google Play: opis w 12 językach na 11 światów / 136 poziomów + zdanie o 17 językach (z App Store), strona dewelopera na pastelki.club/en/apps/pasujki/support (wysłane przez API); link Google Play dodany pod filmem o aplikacjach (dKvMpSqQCj8, jKkI3w5OI4I). Strona i news z linkiem były od 31.12.
