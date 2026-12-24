import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A32';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A32.d${k}`)!;
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, '') || 0);

describe('the written questions of A32', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A32.d1', 'A32.d2', 'A32.d3', 'A32.d4']));
  deskSuite(units, { noAccounts: ['A32.d3'] });

  it('journals balance, and the table of effects balances line by line', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const k of [1, 2]) {
        const rows = deskSheet(unit(k), seed).answer[0]?.tables?.[0]?.rows ?? [];
        expect(rows.reduce((a, r) => a + read(r[1]) - read(r[2]), 0)).toBe(0);
      }
      const rows = deskSheet(unit(3), seed).answer[0]?.tables?.[0]?.rows ?? [];
      const sum = (x: string | undefined) => (x === '—' ? 0 : Number((x ?? '').replace(/[*, +]/g, '').replace('−', '-')));
      for (const r of rows) expect(sum(r[3]), r[0]).toBe(sum(r[4]) + sum(r[5]));
    }
  });
});
