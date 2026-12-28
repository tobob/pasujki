# Changelog

All notable changes to this app. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions are the store versions (`expo.version`). Store "What's New" texts per language live in
`store/whats-new.json`.

## [Unreleased]

### Fixed
- iOS: no more “Do you like it?” card for grown-ups; instead the system rating dialog may appear now and then in the grown-ups’ area, behind the parental gate.

## [1.0.9] - 2026-12-20

### Added
- Twice as many levels: 136 in 11 worlds. Every world got more levels, and there are three new worlds: Big and small (what is bigger or smaller), Same group (animals, food, clothes, vehicles, toys) and Where is it? (kitchen, bedroom, garden, farm, sky, water). The ? guide and all 17 languages cover them.
- Nine more languages: Swedish, Turkish, Japanese, Chinese, Ukrainian, Czech, Slovak, Romanian and Hungarian.

### Fixed
- Fixed a crash at launch on some devices (the tilt effect of the welcome screen is gone).

## [1.0.8] - 2026-12-20

### Added
- A new, magical welcome screen with a softly moving background (it follows the tilt of the phone), and a ? button with a short guide to how to play and what each world is about, for grown-ups and children.
- The language follows the device at the first launch and can be changed in the grown-ups' area.

## [1.0.7] - 2026-12-19

### Added
- Grown-ups area "On our website": support, privacy policy and terms on pastelki.club, with a notice before any web page opens in the browser.
- "Check for updates" shows the installed version and opens the app's own App Store / Google Play page.

### Changed
- Android: smoother game board.

## [1.0.6] - 2026-12-17

### Fixed
- The top buttons stay clear of the window controls when Pasujki runs in a resizable window on iPad, and clear of the folded iPhone Duo's rounded corners.
- Pasujki now turns with the iPad and fills the unfolded iPhone Duo instead of showing a small portrait picture with black bars: the start screen, the map, the levels and the Well done screen have landscape layouts, and a game keeps its place when the device turns or the window is resized.

## [1.0.5] - 2026-12-12

### Changed
- 35 pictures updated to the newest Pastelki versions (giraffe, zebra, lion, elephant, farm animals, birds and more); the toothbrush and the party hat are now blue, the sandwich yellow, as in Pastelki.

### Fixed
- Android: after a solved round the previous round's pictures no longer flash for a moment before the next round appears; the board fades in only once the new pictures are drawn.

## [1.0.4] - 2026-12-07

### Changed
- Checked against the deduplicated Pastelki library: every picture in the app is still published there, no picture changes.

## [1.0.3] - 2026-11-20

### Added
- Parents' area: links to rate Pasujki and to a short feedback page on pastelki.club (opens in the browser), and a one-time, gentle "Do you like Pasujki?" question for grown-ups. Everything stays behind the parental gate; the app itself still sends nothing.

## [1.0.2] - 2026-11-18

### Changed
- 72 pictures updated to newer versions from Pastelki: animals, fruit and food, toys, weather and everyday things.

## [1.0.1] - 2026-11-18

### Changed
- 45 animal pictures updated to newer versions from Pastelki; pictures now sync from the Pastelki library.
- Clearer illustrations of the zebra, birds, crow, giraffe and tiger.

### Fixed
- Added the expo-asset dependency that expo-audio needs.

## [1.0.0] - 2026-11-16

### Added
- First release: a calm matching game for children aged 2 to 4. A prompt (picture, colour, shape, shadow or pattern) goes to the matching corner by tap or drag.
- 68 levels in 8 worlds, including Shadows and the open-ended Make-believe world.
- 8 languages for the text parents see: Polish, English, German, French, Italian, Spanish, Portuguese and Dutch.
- Parents' area and privacy policy behind a parental gate. Fully offline, no data collected.
