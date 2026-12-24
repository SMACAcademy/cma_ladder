import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T12';
import type { DeskSheet } from '@/desk/types';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T12.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('mix and blend: the table of corners has the best plan in bold, once', () => {
    for (const k of [1, 2]) {
      sweep(unit(k), (s) => {
        const rows = s.answer.flatMap((a) => a.tables ?? []).flatMap((t) => t.rows);
        const worth = rows.map((r) => Number(/= ₹ ([\d,]+)/.exec(r[3]!)![1]!.replace(/,/g, '')));
        const best = k === 1 ? Math.max(...worth) : Math.min(...worth);
        const bold = rows.map((r, i) => (r[0]!.startsWith('**') ? i : -1)).filter((i) => i >= 0);
        expect(bold).toEqual([worth.indexOf(best)]);
        expect(worth.filter((w) => w === best)).toHaveLength(1);
        expect(values(s)[k === 1 ? 'z' : 'cost']).toBe(best);
      });
    }
  });

  it('mix: each kind of hours is the one left over now and then', () => {
    const at = [0, 0, 0];
    sweep(unit(1), (s) => {
      const name = /\n(\w+) has a slack/.exec(all(s))![1]!;
      const k = s.prompt.tables![0]!.rows.findIndex((r) => r[0] === name);
      at[k] = at[k]! + 1;
    });
    expect(at[1]! + at[2]!, at.join(' ')).toBeGreaterThan(30);
  });

  it('prices: the equal contribution lies between the old and the new one', () => {
    sweep(unit(3), (s) => {
      const c = [/x contributes ₹ (\d+)/, /x rises to ₹ (\d+)/].map((r) => Number(r.exec(s.prompt.text)![1]));
      expect(values(s).even).toBeGreaterThan(c[0]!);
      expect(values(s).even).toBeLessThan(c[1]!);
      expect(all(s)).not.toMatch(/−(\d+)\/\1\b/);
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('mix', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['4 | 3 | 160', '2 | 5 | 150', '1 | 5 | 130', '₹ 45 | ₹ 110 | —']);
    // Shaping and fitting cross at (25, 20): 1,125 + 2,200. Puzzles alone: 26 × 110 = 2,860. Packing: 130 − 25 − 100.
    expect(values(s)).toEqual({ x: 25, y: 20, z: 3325, more: 465, slack: 5 });
  });

  it('blend', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['6 | 1 | 272', '4 | 4 | 288', '1 | 6 | 172', '₹ 38 | ₹ 46 | —']);
    // x + y = 72 and x + 6y = 172 give 5y = 100. Cost 1,976 + 920. Husk alone: 172 kg at ₹ 38 = 6,536. Protein: 312 + 20 − 272.
    expect(values(s)).toEqual({ x: 52, y: 20, cost: 2896, save: 3640, extra: 60 });
  });

  it('prices', () => {
    const s = deskSheet(unit(3), 1);
    expect(s.prompt.text).toContain('4x + 4y ≤ 160 (workshop hours)\n3x + 5y ≤ 160 (packing hours)\n5x + y ≤ 140');
    expect(s.prompt.text).toMatch(/x contributes ₹ 110 and each unit of y ₹ 140.* rises to ₹ 195/);
    // (20, 20): 2,200 + 2,800. (25, 15): 4,875 + 2,100. Old plan then: 3,900 + 2,800. Equal: 5c = 5 × 140.
    expect(values(s)).toEqual({ now: 5000, then: 6975, stay: 6700, lost: 275, even: 140 });
  });
});
