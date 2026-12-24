import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A31';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A31.d${k}`)!;
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, '') || 0);
const tables = (k: number, seed: number) => deskSheet(unit(k), seed).answer.flatMap((p) => p.tables ?? []);

describe('the written questions of A31', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A31.d1', 'A31.d2', 'A31.d3', 'A31.d4']));
  deskSuite(units, { noAccounts: ['A31.d3', 'A31.d4'] });

  it('the statements add up line by line', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const k of [1, 2]) {
        const rows = tables(k, seed).find((t) => /pass book/.test(t.caption ?? ''))?.rows ?? [];
        const value = (x: string | undefined) => (/^\(/.test(x ?? '') ? -read((x ?? '').replace(/[()]/g, '')) : read(x));
        expect(rows.slice(0, -1).reduce((a, r) => a + value(r[1]), 0)).toBe(value(rows[rows.length - 1]?.[1]));
      }
    }
  });

  it('the columns of the cash book and of the petty cash book add up', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const [dr, cr] = tables(3, seed);
      for (const t of [dr, cr]) for (const c of [1, 2, 3]) expect(t!.rows.slice(0, -1).reduce((a, r) => a + read(r[c]), 0)).toBe(read(t!.rows[t!.rows.length - 1]?.[c]));
      const last = (t: typeof dr, c: number) => read(t!.rows[t!.rows.length - 1]?.[c]);
      expect([last(dr, 2), last(dr, 3)]).toEqual([last(cr, 2), last(cr, 3)]);
      const petty = tables(4, seed)[0]!.rows;
      for (const r of petty.slice(0, 11)) expect(r.slice(2).reduce((a, x) => a + read(x), 0)).toBe(read(r[1]));
      expect(petty.slice(0, 10).reduce((a, r) => a + read(r[1]), 0)).toBe(read(petty[10]?.[1]));
    }
  });
});
