/**
 * Update safety: the levels that shipped (ids saved in players' progress) must never change or vanish.
 * `npx tsx scripts/snapshot-levels.ts` WRITES scripts/levels-snapshot.json (only when adding a new release's levels);
 * test-logic.ts compares every level listed there with the live WORLDS.
 */
/// <reference types="node" />
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { WORLDS } from '../src/game/levels';

export const levelHash = (l: unknown) => createHash('sha1').update(JSON.stringify(l)).digest('hex').slice(0, 12);
if (process.argv[1]?.endsWith('snapshot-levels.ts')) {
  const snap: Record<string, string> = {};
  for (const w of WORLDS) for (const l of w.levels) snap[l.id] = levelHash(l);
  writeFileSync(join(process.cwd(), 'scripts/levels-snapshot.json'), JSON.stringify(snap, null, 1) + '\n');
  console.log(`snapshot: ${Object.keys(snap).length} levels`);
}
