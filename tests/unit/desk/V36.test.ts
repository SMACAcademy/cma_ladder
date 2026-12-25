import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V36';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V36.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('attribution: each printed effect is right, and all of them add up to the lead', () => {
    const said = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const xs = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read) as [number, number, number, number]);
      const [own, norm] = [total(xs.map((x) => (x[0] * x[1]) / 100)), total(xs.map((x) => (x[2] * x[3]) / 100))];
      expect([own * 100 - v.own!, norm * 100 - v.norm!].every((d) => Math.abs(d) <= 0.51)).toBe(true);
      expect(Math.abs(Math.abs(own - norm) * pick(s, /₹ ([\d,]+) lakh/) * 1000 - v.rupees!)).toBeLessThanOrEqual(0.51);
      const rows = s.answer[1]!.tables![0]!.rows.map((r) => r.slice(1).map(read));
      xs.forEach(([w, r, n, b], i) => {
        const e = [((w - n) * (b - norm)) / 100, (n * (r - b)) / 100, ((w - n) * (r - b)) / 100];
        [...e, total(e)].forEach((x, k) => expect(Math.abs(x - rows[i]![k]!)).toBeLessThanOrEqual(0.00051));
      });
      expect(Math.abs(rows[4]![3]! - (own - norm))).toBeLessThanOrEqual(0.00051);
      const [weights, choice] = [rows[4]![0]! > 0, rows[4]![1]! + rows[4]![2]! > 0];
      const advice = s.answer[4]!.text;
      expect(advice.includes('with both tasks')).toBe(weights && choice);
      expect(advice.includes('with index funds')).toBe(weights && !choice);
      expect(advice.includes('at those of the benchmark')).toBe(!weights && choice);
      said.add(`${weights}${choice}`);
    });
    expect(said.size).toBe(3);
  });

  it('plans: followed in units and bank money, date by date', () => {
    const runs = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const p = s.prompt.tables![0]!.rows.map((r) => read(r[1]!));
      const t = pick(s, /has ₹ ([\d,]+) and/);
      const [low, high] = [pick(s, /up to a price of ₹ ([\d.]+\d)/), pick(s, /30% above ₹ ([\d.]+\d)/)];
      const run = (want: (price: number, whole: number) => number) => {
        let u = t / 2 / p[0]!;
        let bank = t / 2;
        for (const price of p.slice(1, 4)) { const whole = u * price + bank; const w = want(price, whole); u = w / price; bank = whole - w; expect(bank).toBeGreaterThan(0); }
        return u * p[4]! + bank;
      };
      const out = [run(() => t / 2), run((_, w) => w / 2), run((x, w) => w * (x <= low ? 0.7 : x > high ? 0.3 : 0.5)), (t / 2 / p[0]!) * p[4]! + t / 2];
      [v.rupee!, v.ratio!, v.variable!, v.hold!].forEach((x, i) => expect(Math.abs(x - out[i]!)).toBeLessThanOrEqual(0.51));
      const first = ['constant rupee value', 'constant ratio', 'variable ratio', 'no trades'][out.indexOf(Math.max(...out))]!;
      expect(s.answer[3]!.text).toContain(`- 1. ${first}:`);
      const kind = /Prices (swung|rose|fell)/.exec(s.answer[4]!.text)![1]!;
      if (kind === 'swung') expect(first).toBe('variable ratio');
      else expect(first).toBe('no trades');
      runs.add(kind);
    });
    expect(runs.size).toBe(3);
  });

  it('switches: money at the end with and without the switch', () => {
    const said = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const [fee, tax] = [pick(s, /purchase costs ([\d.]+)%/), pick(s, /taxed at ([\d.]+)%/)];
      s.prompt.tables![0]!.rows.forEach((r, i) => {
        const [worth, paid, old, fresh] = r.slice(1, 5).map(read) as [number, number, number, number];
        const years = Number(/\d/.exec(r[5]!)![0]);
        const cost = worth * fee * 0.02 + (worth > paid ? ((worth - paid) * tax) / 100 : 0);
        const lead = worth * (1 + (years * fresh) / 100) - cost - worth * (1 + (years * old) / 100);
        expect(Math.abs(cost - (i ? v.costB! : v.costA!))).toBeLessThanOrEqual(0.51);
        expect(Math.abs(Math.abs(lead) - (i ? v.netB! : v.netA!))).toBeLessThanOrEqual(0.51);
        expect(s.answer[1]!.text).toContain(`${lead > 0 ? '**Switch**' : '**Do not switch**'} from ${r[0]}`);
        said.add(`${lead > 0}${worth > paid}`);
      });
      expect(pick(s, /grown to ₹ ([\d,]+)/) - v.sell!).toBe(pick(s, /worth ₹ ([\d,]+) in all/) * 0.2);
    });
    expect(said.size).toBeGreaterThanOrEqual(3);
  });

  it('round table: every voice comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => s.prompt.text.split('\n').filter((l) => /^\([a-d]\)/.test(l)).forEach((l) => seen.add(l.slice(4))));
    expect(seen.size).toBe(8);
  });
});
