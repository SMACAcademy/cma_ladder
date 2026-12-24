import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A30';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A30.d${k}`)!;
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,—]/g, '') || 0);

describe('the written questions of A30', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A30.d1', 'A30.d2', 'A30.d3']));
  deskSuite(units, { noAccounts: ['A30.d1', 'A30.d3'] });

  it('every trial balance of the answers and of the questions agrees', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const k of [1, 2, 3]) {
        const s = deskSheet(unit(k), seed);
        const tables = [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])].filter((t) => t.head[0] === 'Account');
        expect(tables.length).toBeGreaterThan(0);
        for (const t of tables) {
          const body = t.rows.slice(0, -1);
          const total = t.rows[t.rows.length - 1];
          for (const c of [1, 2]) expect(body.reduce((a, r) => a + read(r[c]), 0)).toBe(read(total?.[c]));
          expect(total?.[1]).toBe(total?.[2]);
        }
      }
    }
  });

  it('d1: the profit follows from the growth of the net assets', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = deskSheet(unit(1), seed);
      const v = (l: string) => { const r = s.prompt.tables?.[0]?.rows.find((x) => x[0] === l); return read(r?.[1]) + read(r?.[2]); };
      const end = v('Debtors') + v('Cash at Bank') + v('Machinery') + v('Closing Stock') - v('Creditors') - v('Rent Payable');
      expect(s.checkpoints.find((c) => c.id === 'net')?.value).toBe(end - v('Capital') + v('Drawings'));
    }
  });
});
