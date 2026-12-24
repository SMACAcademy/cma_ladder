import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F17';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const percent = (text: string, re: RegExp) => Number(re.exec(text)![1]);

describe('answers hold together over many seeds', () => {
  it('two averages: the statements add up, and market weights give more', () => {
    sweep(unit(1), (s) => {
      for (const [cap, k] of [[/^Average at book/, 2], [/^Average at market/, 4]] as const) {
        const rows = [/^Equity share/, /^Retained/, /preference/, /debentures/];
        for (const c of [1, 3]) expect(rows.reduce((t, r) => t + line(s, cap, r, c), 0)).toBeCloseTo(line(s, cap, /^Total/, c), 6);
        const shown = percent(s.answer[k]!.text, /\*\*([\d.]+)%/);
        expect(Math.abs(shown - (100 * line(s, cap, /^Total/, 3)) / line(s, cap, /^Total/, 1))).toBeLessThan(0.0051);
      }
      expect(percent(s.answer[4]!.text, /\*\*([\d.]+)%/)).toBeGreaterThan(percent(s.answer[2]!.text, /\*\*([\d.]+)%/));
    });
  });

  it('bands: the money raised adds up to the outlay, and both sources can run out first', () => {
    const first = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const t = s.answer[2]!.tables![1]!.rows.map((r) => r.map((c) => Number(c.replace(/[*,%]/g, ''))));
      const parts = t.slice(0, -1);
      expect(parts.reduce((a, r) => a + r[1]!, 0)).toBe(v.spend);
      expect(parts.reduce((a, r) => a + (r[1]! * r[2]!) / 100, 0)).toBeCloseTo(v.cost!, 4);
      expect(parts.length).toBeGreaterThanOrEqual(3);
      first.add(v.kept! < v.loan!);
    });
    expect(first.size).toBe(2);
  });

  it('new loan: the advice follows the figures, and goes both ways', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const loan = Number(/plant that costs ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const good = percent(s.prompt.text, /earn (\d+)% a year/) > (100 * v.extra!) / loan;
      expect(s.answer.at(-1)!.text.includes('should be accepted')).toBe(good);
      seen.add(good);
    });
    expect(seen.size).toBe(2);
  });
});

describe('from terms to one hurdle rate', () => {
  it('the printed terms give the costs, and the decision follows the market average', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      const t = s.prompt.tables![1]!.rows;
      // The preference shares are never issued below face value: the law forbids it.
      expect(t.find((r) => r[0] === 'Discount on issue')![1]).toBe('None');
      expect(v.kd! < v.kp! && v.kp! < v.ke!).toBe(true);
      const hurdle = (100 * v.ym!) / v.mv!;
      const earns = percent(s.prompt.text, /to earn ([\d.]+)% a year after tax/);
      const last = s.answer.at(-1)!.text;
      expect(/should \*\*accept\*\*/.test(last)).toBe(earns > hurdle);
      expect(Math.abs(earns - hurdle)).toBeGreaterThan(0.29);
      const book = percent(s.answer[3]!.text, /\*\*([\d.]+)%/);
      expect(/wrong decision/.test(last)).toBe(earns > book !== earns > hurdle);
      seen.add(String(earns > hurdle));
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('two averages', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s).slice(0, 2)).toEqual(['₹ 40,00,000 | ₹ 10 | ₹ 27', '₹ 50,00,000 | — | —']);
    expect(s.prompt.text).toMatch(/income tax at 25%.*\n\nEquity shares cost 19%\. Retained earnings cost 15%/);
    // 7.6 + 7.5 + 2 + 2.0625 lakh; 4 lakh shares at ₹ 27, split 4:5; 9.12 + 9 + 1.92 + 1.93875 lakh.
    expect(values(s)).toEqual({ yb: 1_916_250, mv: 10_800_000, vc: 4_800_000, total: 15_070_000, ym: 2_197_875 });
  });

  it('new loan', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 25,00,000', '₹ 10,00,000', '₹ 20,00,000']);
    expect(values(s)).toEqual({ k0: 17, y0: 730_000, k1: 19, y1: 965_000, extra: 235_000 });
  });
});
