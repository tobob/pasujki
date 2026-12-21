# PIPELINE: Pasujki (pasujki)

**Etap teraz:** 7 Wydanie (1.0.9: iOS w review, Android alpha)  |  **Wersja:** 1.0.9  |  **Ostatnia zmiana:** 2026-12-21
**Metro:** port 8090 (`studio dev pasujki`)  |  **Urządzenia testowe:** iPhone Boba, Galaxy Tab S6 Lite

(Utworzone wstecznie 2026-12-21 z STUDIO.md i apps.json; aplikacja powstała przed pipeline, więc dowody etapów 0-2 to STUDIO.md.)

## Bramki
| Etap | Status | Data | Dowód (plik/commit) |
|---|---|---|---|
| 0 Pomysł + formularz | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 1 UI-PLAN | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 2 Vertical slice | ok (przed pipeline) | 2026-11 | STUDIO.md |
| 3 Treść i głębia | ok | 2026-12-20 | 136 poziomów, 11 światów, 17 języków (STUDIO.md) |
| 4 Wow pass | nie zrobiony |  | brak docs/POLISH.md |
| 5 Bramki jakości | częściowo | 2026-12 | docs/E2E.md; brak QA-<wersja>.md i critique |
| 6 Zestaw sklepowy | ok | 2026-12-20 | zrzuty ASC wymienione, docs/store |
| 7 Wydanie | w toku | 2026-12-20 | iOS WAITING_FOR_REVIEW 1.0.9; Play alpha completed |
| 8 Launch | - |  |  |
| 9 Po starcie | - |  |  |

## Otwarte decyzje Boba
- brak

## Następny krok
Po akceptacji 1.0.9: zrzuty Google Play (telefon/tablet), `app-polish` + `device-qa` przed kolejną wersją; apps.json status do aktualizacji po decyzji Apple.

## Blokery / pułapki
- 1.0.8 odrzucone 2.1(a) (crash przy starcie, naprawiony w 1.0.9).
- Build lokalny (limit EAS).
