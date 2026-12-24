import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T13';
import type { DeskSheet } from '@/desk/types';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('turns: Z rises from table to table, and the last index row has no negative figure', () => {
    sweep(unit(1), (s) => {
      const last = s.answer.flatMap((a) => a.tables ?? []).map((t) => t.rows.at(-1)!);
      expect(last).toHaveLength(3);
      const z = last.map((r) => Number(r.at(-1)!.replace(/,/g, '')));
      expect(z).toEqual([0, values(s).one, values(s).z]);
      expect(z[2]).toBeGreaterThan(z[1]!);
      expect(last[2]!.slice(2).some((c) => c.startsWith('−'))).toBe(false);
      expect(last[1]!.slice(2).some((c) => c.startsWith('−'))).toBe(true);
    });
  });

  it('last table: the new product is taken up now and then', () => {
    const seen = { yes: 0, no: 0 };
    sweep(unit(2), (s) => {
      const price = Number(/would contribute ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const yes = /some pieces should be made/.test(all(s));
      expect(price > values(s).need!).toBe(yes);
      seen[yes ? 'yes' : 'no'] += 1;
    });
    expect(Math.min(seen.yes, seen.no)).toBeGreaterThan(50);
  });

  it('dual: the best corner is in bold once, and it beats every other', () => {
    sweep(unit(3), (s) => {
      const rows = s.answer.flatMap((a) => a.tables ?? []).flatMap((t) => t.rows);
      const w = rows.map((r) => Number(r[3]!.replace(/[^\d]/g, '')));
      const bold = rows.findIndex((r) => r[0]!.startsWith('**'));
      expect(w[bold]).toBe(values(s).w);
      expect(w.filter((v) => v >= w[bold]!)).toHaveLength(1);
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('turns', () => {
    const s = deskSheet(unit(1), 1);
    expect(s.prompt.text).toContain('Maximise Z = 41x₁ + 54x₂ + 26x₃\nsubject to\n4x₁ + 3x₂ + x₃ ≤ 120 (cutting hours)\nx₁ + 3x₂ + 2x₃ ≤ 135');
    // x₂ enters at 40: 2,160. Then 3x₂ + x₃ = 120 and 3x₂ + 2x₃ = 135: x₃ = 15, x₂ = 35. Prices: 3p + 3q = 54, p + 2q = 26.
    expect(values(s)).toEqual({ one: 2160, a: 35, b: 15, z: 1890 + 390, p: 10, q: 8 });
  });

  it('last table', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['0 | 0 | 0 | 1 | 3/2 | −3/2 | 30', '151 | 1 | 0 | 0 | 5/2 | −1/2 | 25', '225 | 0 | 1 | 0 | −3/2 | 1/2 | 25', '— | 0 | 0 | 0 | 40 | 37 | 9,400']);
    expect(s.prompt.text).toMatch(/12 more dyeing hours for ₹ 27 .* takes 3 cutting hours, 2 stitching hours and 3 dyeing hours/s);
    // 12 × (37 − 27); 2 × 40 + 3 × 37.
    expect(values(s)).toEqual({ slack: 30, p: 40, q: 37, gain: 120, need: 191 });
  });

  it('dual', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['1 | 4 | ₹ 43', '2 | 4 | ₹ 30', '4 | 2 | ₹ 36']);
    expect(s.prompt.text).toMatch(/at least 150 units .* at least 120 units/);
    // 2p + 4q = 150 and 4p + 2q = 120: q = 30, p = 15, cost 450 + 1,080. Bone meal alone: 60 kg, 2,160.
    expect(values(s)).toEqual({ y: 7, w: 1530, a: 15, b: 30, save: 630 });
  });
});
