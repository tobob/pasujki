/**
 * The play backdrop's colour (Bob 2026-12-20): every time a new category / level starts, the soft background
 * takes another random pastel (never the same one twice in a row); the "well done" screen keeps the colour of
 * the level that was just played.
 */
// clearly different colour families (warm yellow, mint, sky, rose, lavender, peach, aqua, lime), still soft
const PASTELS = ['#FFE9A8', '#BFEBD2', '#C6DDFF', '#F9C9DC', '#D9C9F7', '#FFD2B4', '#BDEBEE', '#E1F0AE'];
let last = '';

/** a fresh random pastel, different from the previous one */
export function nextBackdropTint(): string {
  const options = PASTELS.filter((c) => c !== last);
  last = options[Math.floor(Math.random() * options.length)] ?? PASTELS[0];
  return last;
}

/** the colour of the level being played (or just played) */
export const currentBackdropTint = (): string => last || PASTELS[0];
