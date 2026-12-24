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

  it('no hour is counted in the plural when there is one, and no equation shows a 1', () => {
    sweep(unit(2), (s) => { for (const m of s.prompt.text.matchAll(/\b(\d+) (?!an )\w+ (hours?)\b/g)) expect(m[2]).toBe(m[1] === '1' ? 'hour' : 'hours'); });
    sweep(unit(3), (s) => expect(all(s)).not.toMatch(/\b1[pqxy]\b/));
  });

  it('big M: each table meets the needs, with what is missing in the artificial variables', () => {
    const f = (c: string) => { const [a, b = '1'] = c.replace('−', '-').replace(/,/g, '').split('/'); return Number(a) / Number(b); };
    sweep(unit(4), (s) => {
      const units = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => Number(c.replace(/[^\d]/g, ''))));
      const needs = [...s.prompt.text.matchAll(/at least ([\d,]+) units/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
      const tables = s.answer.flatMap((a) => a.tables ?? []);
      expect(tables).toHaveLength(3);
      for (const t of tables) {
        const at = Object.fromEntries(t.rows.slice(0, 2).map((r) => [r[0]!, f(r.at(-1)!)]));
        for (const i of [0, 1]) {
          const sub = '₁₂'[i];
          const got = units[0]![i]! * (at['x₁'] ?? 0) + units[1]![i]! * (at['x₂'] ?? 0) - (at[`s${sub}`] ?? 0) + (at[`A${sub}`] ?? 0);
          expect(Math.abs(got - needs[i]!)).toBeLessThan(1e-9);
        }
      }
      const last = tables[2]!;
      expect(last.head.some((h) => h.startsWith('A'))).toBe(false);
      expect(last.rows.at(-1)!.slice(2, -1).every((c) => /^\d/.test(c))).toBe(true);
      expect(last.rows.at(-1)!.at(-1)).toBe(`−${values(s).z!.toLocaleString('en-IN')}`);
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
