/**
 * What the app's components call to take part in the e2e suites (docs/E2E.md). In a release build both hooks are
 * empty functions and `./probe` is never required (the `__DEV__` branch is folded away by Metro), so e2e code does
 * not enter the shipped bundle.
 */
type Probe = typeof import('./probe');

// eslint-disable-next-line @typescript-eslint/no-require-imports
const probe: Probe | null = __DEV__ ? (require('./probe') as Probe) : null;

/** register a control's press handler under its testID (a suite presses it) */
export const usePressable: Probe['usePressable'] = probe ? probe.usePressable : () => {};
/** report a screen's state while it is mounted */
export const useReport: Probe['useReport'] = probe ? probe.useReport : () => {};
