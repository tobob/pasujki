# Pasujki — odpowiedzi do Google Play Console (krok po kroku)

Pakiet: `com.tobob.pasujki` · wersja w app.json: 1.0.3 · gra dla dzieci 2–5 lat · polityka prywatności i teksty: w tym katalogu.
Kolejność poniżej odpowiada kolejności w Konsoli (Utwórz aplikację → Dashboard „Skonfiguruj aplikację” → Obecność w sklepie).
Nazwy pól w Konsoli bywają inaczej sformułowane niż tu — czytaj pytanie i odpowiadaj według sensu; gdzie nie jestem pewien brzmienia, jest „(brzmienie do sprawdzenia)”.
Tam, gdzie widzisz `<...>`, wpisz własną wartość (nic osobistego nie jest zapisane w plikach).

## 0. Utwórz aplikację (Wszystkie aplikacje → Utwórz aplikację)

| Pole | Odpowiedź |
|---|---|
| Nazwa aplikacji | `Pasujki – gra dla maluchów` (to samo co `listing/pl-PL.json` → title, 26/30 znaków) |
| Domyślny język | **polski – pl-PL** (główny język w Apple to też polski; Pasujki są polską marką, teksty bazowe po polsku) |
| Aplikacja czy gra | **Gra** |
| Bezpłatna czy płatna | **Bezpłatna** (uwaga: zmiana na płatną później jest niemożliwa — tu to nie przeszkadza; płatne rzeczy w przyszłości = zakupy w aplikacji, tylko za bramką rodzica) |
| Deklaracje | Zasady programu dla deweloperów: zaznacz; przepisy eksportowe USA: zaznacz |

## 1. Dostęp do aplikacji (App access)

Odpowiedź: **„Wszystkie funkcje są dostępne bez specjalnego dostępu”** (brak logowania, kont, haseł). Nie dodawaj instrukcji logowania.
Ale: strefa rodzica jest za bramką — dla recenzenta wklej w polu „instrukcje” / notatkach (po angielsku, bo recenzent czyta po angielsku):

```
No login or account exists. All features are available right away.
The only restricted area is the "For parents" screen, which is behind a parental gate (the grown-ups area
holds settings, the privacy policy and links that open outside the app).
How to pass the gate: tap the small round person icon in the top corner of the home screen ("For parents"),
press and HOLD the "Hold" button for 3 seconds (a bar fills up; keep the finger down until it is full). A question
appears: "What is <number> times <number>?" (numbers written out as words, e.g. "What is seven times four?")
with four large answer buttons. Tap the correct product (e.g. 28). A wrong answer quietly closes the gate;
simply open it again - the question is new each time. Gate text follows the device language (English on an
English device).
```

## 2. Reklamy (Ads)

**Nie, moja aplikacja nie zawiera reklam.** (W aplikacji nie ma żadnego SDK reklamowego, w tym linków „inne aplikacje” — na Androidzie nie ma żadnej reklamy krzyżowej.)

## 3. Ocena treści (Content rating, IARC)

Aplikacje → Ocena treści → Rozpocznij kwestionariusz. E-mail do certyfikatu: `<twój e-mail kontaktowy>`.

| Pytanie | Odpowiedź |
|---|---|
| Kategoria | **Gra** (jeśli jest tylko lista: „Gry”; wśród typów: puzzle/edukacyjna — nie ma znaczenia dla wyniku) |
| Przemoc (również kreskówkowa/fantasy, przemoc wobec postaci) | **Nie** |
| Krew / okaleczenia | **Nie** |
| Strach / horror / treści niepokojące | **Nie** |
| Seksualność, nagość | **Nie** |
| Wulgaryzmy, grubiański humor | **Nie** |
| Substancje kontrolowane (alkohol, tytoń, narkotyki — także odniesienia) | **Nie** |
| Hazard, symulowany hazard, loot boxy, losowe płatne przedmioty | **Nie** |
| Użytkownicy mogą się komunikować / wymieniać treści | **Nie** |
| Udostępnianie lokalizacji innym | **Nie** |
| Udostępnianie danych osobowych innym | **Nie** |
| Zakupy cyfrowe | **Nie** |
| Nieograniczony dostęp do internetu / przeglądarka | **Nie** (linki w strefie rodzica otwierają zewnętrzną przeglądarkę po bramce; w aplikacji nie ma przeglądarki ani WebView) |
| Treści generowane przez użytkowników | **Nie** |
| Reklamy / konkursy / promowanie produktów z ograniczeniem wieku | **Nie** |

Spodziewany wynik: PEGI 3, ESRB Everyone, USK 0, IARC 3+ (ocenę przyznaje IARC). Zapisz → Prześlij.

## 4. Grupa docelowa i treść (Target audience and content)

| Krok | Odpowiedź |
|---|---|
| Grupy wiekowe | zaznacz **TYLKO „5 lat i mniej”** (5 & under). Nie zaznaczaj 6–8. |
| Czy aplikacja przyciąga dzieci? („Appeals to children”) | **Tak** |
| Reklamy w aplikacji dla dzieci | Aplikacja nie ma reklam → pytanie o certyfikowane SDK reklamowe Families nie dotyczy |
| Polityka Families / deklaracje | zaakceptuj; nowa sekcja „Aplikacja i plan zgodności z Families” — odpowiedz zgodnie z tabelą w §4a |
| Teacher Approved | opcjonalnie włącz udział (zgłoszenie bez gwarancji); w opisie NIE wspominaj o odznace, dopóki jej nie dostaniemy |

**Dlaczego tylko „5 i mniej”:** treść jest zaprojektowana dla 2–5 lat (opis w sklepach: „od 2 do 5 lat”), Google sprawdza zgodność deklaracji z treścią, a wybranie starszych grup obok młodszych utrudnia zgodność i obniża szanse na Teacher Approved. Marka Pastelki mówi „2–6”, ale w opisach obu aplikacji stoi 2–5, więc deklaracja musi być spójna z opisem. Można rozszerzyć później.

### 4a. Zgodność z Families — co potwierdzić
- Brak reklam i SDK reklamowych/analitycznych/crash — tak.
- Brak zbierania danych osobowych, brak konta, brak prośby o lokalizację, brak AD_ID, brak uprawnień wrażliwych (CAMERA, RECORD_AUDIO, lokalizacja, odczyt pamięci) — w app.json: `blockedPermissions` zawiera m.in. AD_ID, RECORD_AUDIO, CAMERA, ACCESS_*_LOCATION, READ/WRITE_EXTERNAL_STORAGE; w `permissions` zostają tylko VIBRATE i MODIFY_AUDIO_SETTINGS.
- Linki wychodzące (ocena w Google Play, formularz opinii na pastelki.club, YouTube, pastelki.club) są wyłącznie w strefie rodzica za bramką; nie ma linków dla dziecka poza grą.
- Polityka prywatności dostępna w Konsoli i w aplikacji (strefa rodzica).
- Treści edukacyjne bez fałszywych obietnic.

## 5. Bezpieczeństwo danych (Data safety)

Aplikacje → Bezpieczeństwo danych:

| Pytanie | Odpowiedź |
|---|---|
| Czy aplikacja zbiera lub udostępnia wymagane typy danych użytkownika? | **Nie** |
| (jeśli pyta) szyfrowanie w tranzycie | nie dotyczy (nic nie jest przesyłane) |
| (jeśli pyta) możliwość usunięcia danych / URL usuwania konta | nie dotyczy (brak kont; postępy tylko na urządzeniu; strefa rodzica ma „zeruj postępy”) |
| Znacznik „zobowiązanie do polityki Play Families” (sekcja bezpieczeństwo: grupa docelowa i treść) | **zaznacz**, jeśli Konsola oferuje |
| URL polityki prywatności | `https://pastelki.club/en/apps/pasujki/privacy` |

Wynik na stronie sklepu: „Brak zbieranych danych”, „Brak udostępnianych danych”.
Sprawdzone w kodzie (`src/`): aplikacja sama nie wykonuje żadnych zapytań sieciowych. Jedyne ruchy w sieć to otwarcie linków w zewnętrznej przeglądarce po przejściu bramki: ocena w Google Play, `pastelki.club/<język>/feedback?app=pasujki&version=…&build=…&platform=android[&liked=1|0]`, YouTube, `pastelki.club`. Wersja, numer buildu, platforma, język i ewentualna odpowiedź „czy lubisz” są dopisane do adresu strony formularza (informacja jest w polityce prywatności) — to robi przeglądarka na żądanie rodzica, nie aplikacja. Uznajemy to za brak „zbierania” w sensie Data safety (patrz pytanie otwarte w README). Automatyczna kopia Androida (Auto Backup do Dysku Google użytkownika) nie jest zbieraniem przez dewelopera.

## 6. Reklama — identyfikator reklamy (Advertising ID)

**Nie** — aplikacja nie używa identyfikatora reklamowego. Podstawa: `com.google.android.gms.permission.AD_ID` jest w `android.blockedPermissions` w app.json. Po pierwszym buildzie sprawdź w Konsoli (Test i wydanie → App bundle explorer → Uprawnienia/Manifest) lub `aapt dump permissions`, że AD_ID nie występuje w scalonym manifeście.

## 7. Pozostałe deklaracje (Treść aplikacji)

| Deklaracja | Odpowiedź |
|---|---|
| Aplikacje rządowe | **Nie** |
| Funkcje finansowe | **Brak** (zaznacz „Moja aplikacja nie oferuje żadnych funkcji finansowych”) |
| Aplikacje zdrowotne / Health Connect | **Brak** — nie jest aplikacją zdrowotną |
| Aplikacje informacyjne (news) | **Nie** |
| COVID-19 (śledzenie kontaktów / status) | **Nie** (jeśli ta sekcja jeszcze się pojawia) |
| Uprawnienia usługi działającej na pierwszym planie (foreground service) | **brak** — `FOREGROUND_SERVICE*` zablokowane, audio w tle wyłączone |
| Uprawnienia do zdjęć i filmów | nie dotyczy |
| Polityka prywatności | `https://pastelki.club/en/apps/pasujki/privacy` |
| Ograniczenie dostępu dla nieletnich / wiek | nie dotyczy (aplikacja dla dzieci) |
| Deklaracja DSA (handlarz, UE) | wg konta: konto osobiste, nie-handlowiec/handlarz — zdecyduj przy weryfikacji konta (to samo, co w Apple) |

## 8. Kategoria i tagi (Obecność w sklepie → Ustawienia sklepu)

| Pole | Odpowiedź |
|---|---|
| Aplikacja/gra | Gra |
| Kategoria | **Gry → Edukacyjne** (alternatywa: Logiczne/Puzzle). Powód: gra do dopasowywania kolorów, kształtów i cieni, bez rywalizacji; „Edukacyjne” zgadza się z Apple (Education) i z opisem; miejsce w zakładce dla dzieci wynika z grupy docelowej + Families, nie z kategorii. Jest to zmienialne później. |
| Tagi | wybierz z listy (max 5): dziecięce/dla maluchów, edukacja (przedszkole), dopasowywanie / układanki, logiczne, offline (te tagi, które Konsola oferuje; nie wymyślaj własnych) |
| Dane kontaktowe | E-mail: `<publiczny e-mail kontaktowy>` (wymagany, widoczny publicznie). Strona: `https://pastelki.club/en/apps/pasujki/support`. Telefon: opcjonalnie, można pominąć. |
| Zewnętrzny marketing | zostaw włączone (domyślnie) lub wyłącz — bez znaczenia |

## 9. Główna wersja sklepowa (Obecność w sklepie → Główna wersja)

Dla każdego języka: **Tytuł**, **Krótki opis**, **Pełny opis** z `listing/<język>.json` (długości sprawdzone skryptem `play/build_listings.py`; tytuły ≤30, krótkie ≤80, pełne ≤4000).
Zaczynamy od `pl-PL`, potem Dodaj tłumaczenie: en-US, en-GB, de-DE, fr-FR, fr-CA, it-IT, es-ES, es-419, pt-BR, pt-PT, nl-NL (12 języków).
Grafika: ikona 512 = `graphics/icon-512.png`; grafika funkcyjna 1024×500 = `graphics/feature-graphic.png` (bez tekstu); zrzuty ekranu: `screenshots/` (patrz README).
„Co nowego” (release notes ≤500) — jest w każdym JSON (`release_notes`), wpisujesz przy tworzeniu wydania w Wersjach.

## 10. Dalsze kroki w Konsoli
- Kraje i regiony: Polska + reszta świata (Families: sprawdź ostrzeżenia dla poszczególnych krajów).
- Testy: patrz `../README.md` (test wewnętrzny → testy zamknięte: 12 testerów × 14 dni jeśli konto powstało po 13.11.2023).
- Wersja w Konsoli ma `versionCode` z EAS (`appVersionSource: remote`, autoIncrement).
