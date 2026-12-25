import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V34';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V34.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const pick = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('worked by hand from the printed figures', () => {
  it('peers: the two rates always disagree, and both decisions occur', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s, seed) => {
      const c = values(s);
      const [flow, outlay] = [pick(s, /brings ₹ ([\d,]+) a year/), pick(s, /outlay of ₹ ([\d,]+)/)];
      const [head, row] = [s.prompt.tables![1]!.head, s.prompt.tables![1]!.rows[0]!];
      const factor = (r: number) => Number(row[head.indexOf(`${r}%`)]);
      const [own, right] = [pick(s, /rate of (\d+)%\./), c.average! / 1000];
      const [npv, wrong] = [flow * factor(right) - outlay, flow * factor(own) - outlay];
      expect(Math.abs(npv), `seed ${seed}`).toBeCloseTo(c.npv!, 0);
      expect(Math.abs(wrong)).toBeCloseTo(c.wrong!, 0);
      expect(npv > 0).toBe(wrong < 0);
      expect(flow > c.least!).toBe(npv > 0);
      // The plan pays its lenders and its shareholders at this rate and no more.
      const w = pick(s, /with (\d+)% debt/) / 100;
      expect((1 - w) * c.equity! + w * pick(s, /debt costs (\d+)%/) * 750).toBeCloseTo(c.average!, 0);
      // The question says that a debt beta of 0 is a simplification. With the beta that the rate for debt would imply, the advice stands.
      expect(s.conventions.join(' ')).toContain('Take its beta as 0, although lenders ask');
      const [f, p, kd, n] = [pick(s, /risk-free rate (\d+)%/), pick(s, /premium (\d+) points/), pick(s, /debt costs (\d+)%/), pick(s, /each of (\d+) years/)];
      const bd = (kd - f) / p;
      const asset = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number)).reduce((t, [b, d, e]) => t + (b! * e! + bd * d! * 0.75) / (e! + d! * 0.75) / 2, 0);
      const strict = ((1 - w) * (f + (asset + ((asset - bd) * 0.75 * w) / (1 - w)) * p) + w * kd * 0.75) / 100;
      expect((flow * (1 - (1 + strict) ** -n)) / strict > outlay, `seed ${seed}`).toBe(npv > 0);
      seen.add(String(npv > 0));
    });
    expect(seen.size).toBe(2);
  });

  it('buy-back: price × number of shares + debt = new value, and nobody is favoured', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      const [n, p0, d] = [pick(s, /Its ([\d,]+) shares/), pick(s, /stand at ₹ ([\d,]+)/), pick(s, /borrow ₹ ([\d,]+)/)];
      const t = pick(s, /tax rate is (\d+)%/) / 100;
      expect(c.price! * c.left! + d).toBeCloseTo(n * p0 + t * d, 2);
      expect(c.price! * (n - c.left!)).toBeCloseTo(d, 2);
      const lift = pick(s, /rise by ([\d.]+)%/) / 100;
      expect(c.later! / c.left! / ((c.price! * 0 + pick(s, /before tax is ₹ ([\d,]+)/) * (1 - t)) / n) - 1).toBeCloseTo(lift, 2);
      // Earnings per share rise by more than the price.
      expect(lift).toBeGreaterThan(c.price! / p0 - 1);
    });
  });

  it('group: missed gains and accepted losses both occur', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const text = s.answer.map((p) => p.text).join('\n');
      if (/turns down/.test(text)) seen.add('missed');
      if (/The board takes/.test(text)) seen.add('taken');
      expect(c.harm! === c.extraA! || c.harm! === c.extraB! || c.harm! === c.extraA! + c.extraB!).toBe(true);
    });
    expect(seen.size).toBe(2);
  });

  it('case: three kinds of second part', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(s.answer[1]!.text.split('\n')[0]!));
    expect(seen.size).toBe(3);
  });
});
