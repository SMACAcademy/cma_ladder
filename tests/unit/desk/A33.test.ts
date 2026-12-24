import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A33';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A33.d${k}`)!;
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, '') || 0);
/** The amount beside a label in an account of the answer, on either side. */
const cell = (k: number, seed: number, caption: RegExp, label: RegExp) => {
  const t = deskSheet(unit(k), seed).answer.flatMap((p) => p.tables ?? []).find((x) => caption.test(x.caption ?? ''));
  for (const row of t?.rows ?? []) for (const i of [0, 2]) if (label.test(row[i] ?? '')) return read(row[i + 1]);
  return 0;
};

describe('the written questions of A33', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A33.d1', 'A33.d2', 'A33.d3', 'A33.d4']));
  deskSuite(units, { noAccounts: ['A33.d3'] });

  it('closing balances are the opening balances of the next year', () => {
    for (let seed = 1; seed <= 200; seed++) {
      expect(cell(1, seed, /2025$/, /By Balance c\/d/)).toBe(cell(1, seed, /2026$/, /To Balance b\/d/));
      for (const name of ['Sinking Fund Account', 'Sinking Fund Investments Account']) {
        const c = (y: string, l: RegExp) => cell(4, seed, new RegExp(`${name}, ${y}`), l);
        expect(c('2023-24', /Balance c\/d/)).toBe(c('2024-25', /Balance b\/d/));
        expect(c('2024-25', /Balance c\/d/)).toBe(c('2025-26', /Balance b\/d/));
      }
      // Fund and investments are equal until the last year.
      expect(cell(4, seed, /Fund Account, 2024/, /Balance c\/d/)).toBe(cell(4, seed, /Investments Account, 2024/, /Balance c\/d/));
    }
  });
});
