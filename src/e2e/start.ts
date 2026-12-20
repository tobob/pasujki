/**
 * DEV only (required from the root layout under `__DEV__`): starts the history and, once the first screen is up,
 * runs the suite named by `-pasujkiE2E` (src/e2e/suites.ts).
 */
import { E2E, startLog } from './probe';
import { runSuite } from './suites';

startLog();
let started = false;

/** call when the first screen has laid out */
export function startE2E(): void {
  if (!E2E || started) return;
  started = true;
  void runSuite(E2E);
}
