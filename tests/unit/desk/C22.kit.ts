/** Helpers for the tests of the written units of C22 to C26: what a sheet prints, and statements that must add up. */
import { expect } from 'vitest';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';

export const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
export const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

const read = (x: string | undefined) => {
  const t = (x ?? '').replace(/\*/g, '');
  if (t === 'Nil' || t === '') return 0;
  const n = Number(t.replace(/[(),]/g, ''));
  return t.startsWith('(') ? -n : n;
};
/** The figure of a statement line (the first one with this start of a label) in the answer. */
export function line(s: DeskSheet, caption: RegExp, label: RegExp, col = 1): number {
  const t = s.answer.flatMap((p) => p.tables ?? []).find((x) => caption.test(x.caption ?? ''));
  const row = t?.rows.find((r) => label.test((r[0] ?? '').replace(/\*/g, '')));
  if (!row) throw new Error(`no line ${label} in ${caption}`);
  return read(row[col]);
}

/** Every seed of every unit builds; `each` may add checks. */
export function sweep(unit: DeskUnit, each: (s: DeskSheet, seed: number) => void, seeds = 200): void {
  for (let seed = 1; seed <= seeds; seed++) each(deskSheet(unit, seed), seed);
  expect(seeds).toBeGreaterThan(0);
}
