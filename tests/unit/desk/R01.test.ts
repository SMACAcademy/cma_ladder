import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R01';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R01.d3'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const money = (t: string, re: RegExp) => Number(re.exec(t)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('the trading desk: back from the answers, and both verdicts', () => {
    let above = 0;
    let total = 0;
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      total++;
      // The shares alone, back to their spread.
      expect((c.shares! / 2.33 / money(t, /shares worth ₹ ([\d,]+)/)) * 100).toBeCloseTo(Number(/deviations of ([\d.]+)%/.exec(t)![1]), 5);
      const b = (money(t, /and \w+ worth ₹ ([\d,]+)/) * Number(/shares and ([\d.]+)%/.exec(t)![1]) * 2.33) / 100;
      const r = (c.both! ** 2 - c.shares! ** 2 - b * b) / (2 * c.shares! * b);
      expect(r).toBeCloseTo(Number(/correlation is ([−+][\d.]+\d)/.exec(t)![1]!.replace('−', '-')), 3);
      const days = Number(/take (\d+) trading/.exec(t)![1]);
      expect(Math.abs(c.more! / c.both! / Math.sqrt(days) - 1)).toBeLessThan(2e-4);
      const xs = /lakh, were ([\d., ]+)\. Read/.exec(t)![1]!.split(', ').map((x) => Math.round(Number(x) * 1e5));
      const worse = xs.filter((x) => x > c.border!);
      expect(worse).toHaveLength(2);
      expect((worse[0]! + worse[1]!) / 2).toBe(c.beyond);
      const over = c.more! > money(t, /limit of ₹ ([\d,]+)/);
      const last = s.answer.at(-1)!.text;
      expect(last.includes('cut the shares')).toBe(over);
      if (over) {
        above++;
        const half = Math.sqrt((c.shares! / 2) ** 2 + b * b + r * c.shares! * b) * Math.sqrt(days);
        const said = money(last, /steps give ₹ ([\d,]+) for/);
        expect(Math.abs(said / half - 1)).toBeLessThan(5e-4);
        expect(said).toBeLessThanOrEqual(money(t, /limit of ₹ ([\d,]+)/));
      }
    });
    expect(above / total).toBeGreaterThan(0.25);
    expect(above / total).toBeLessThan(0.75);
  });

  it('the loan: average result as one weighted sum, and both recommendations', () => {
    const seen = { with: 0, without: 0 };
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const c = values(s);
      const loan = money(t, /lend ₹ ([\d,]+)/);
      const [plain, lost] = [Number(/firm pays ([\d.]+)%/.exec(t)![1]), Number(/fails, (\d+)%/.exec(t)![1])];
      const [p, funds] = [Number(/probability of (\d+)%/.exec(t)![1]) / 100, Number(/money costs the lender ([\d.]+)%/.exec(t)![1])];
      const margin = (loan * (plain - funds)) / 100;
      expect((1 - p) * margin + p * (margin - (loan * lost) / 100)).toBeCloseTo(c.net1!, 3);
      const safe = Number(/and pays ([\d.]+)%/.exec(t)![1]);
      const back = money(t, /bring ₹ ([\d,]+)/) * (1 - Number(/costs of (\d+)%/.exec(t)![1]) / 100);
      expect((loan * (safe - funds)) / 100 - p * (loan - back) - money(t, /costs the lender ₹ ([\d,]+)/)).toBeCloseTo(c.net2!, 3);
      const best = c.net2! > c.net1! ? 'with' : 'without';
      expect(s.answer.at(-1)!.text).toContain(best === 'with' ? 'lend against security' : 'lend without security');
      seen[best]++;
    });
    expect(Math.min(seen.with, seen.without)).toBeGreaterThan(50);
  });

  it('the case: each note turns up', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => { for (const m of s.answer[0]!.text.matchAll(/\d\. \*\*(.+?)\.\*\* (.{20})/g)) seen.add(m[1]! + m[2]!); });
    expect(seen.size).toBe(10);
  });

  it('the desk within its limit: a list that passes the limit is not passed over in silence', () => {
    const seen = { passed: 0, kept: 0 };
    sweep(unit(1), (s) => {
      const last = s.answer.at(-1)!.text;
      if (last.includes('cut the shares')) return;
      const root = Number(/√\d+ = ([\d.]*\d)/.exec(s.conventions.join(' '))![1]);
      const passed = values(s).border! * root > money(s.prompt.text, /limit of ₹ ([\d,]+)/);
      expect(last.includes('which is **above** the limit')).toBe(passed);
      seen[passed ? 'passed' : 'kept']++;
    });
    expect(Math.min(seen.passed, seen.kept)).toBeGreaterThan(5);
  });
});
