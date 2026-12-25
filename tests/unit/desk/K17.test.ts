import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K17';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K17.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (x: string) => (x.includes('(') ? -1 : 1) * Number(x.replace(/[₹,%*()\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('two price plans: both tables add up, and all kinds of advice occur', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      [[0, c.pa, c.va], [1, c.pb, c.vb]].forEach(([i, profit, value]) => {
        const rows = s.answer[i!]!.tables![0]!.rows;
        const body = rows.slice(0, 6);
        expect(body.reduce((a, r) => a + plain(r[2]!), 0)).toBeCloseTo(profit!, 6);
        expect(body.reduce((a, r) => a + plain(r[4]!), 0)).toBeCloseTo(value!, 6);
        for (const r of body) expect(Math.abs(plain(r[4]!) - plain(r[2]!) * Number(r[3]))).toBeLessThanOrEqual(0.5000001);
      });
      expect(JSON.stringify(s)).not.toMatch(/₹ [\d,]+ thousand/);
      const t = s.answer[4]!.text;
      seen.add(t.includes('low start.**') ? 'low' : t.includes('If a partner') ? 'high, money short' : 'high');
      expect(line(s, /Deepest/, /^Room/, 1)).toBe(line(s, /Deepest/, /^Limit/, 1) - line(s, /Deepest/, /^Money/, 1));
      expect(line(s, /Deepest/, /^Room/, 1)).toBeGreaterThan(0);
    });
    expect(seen.size).toBe(3);
  });

  it('traced costs: the two statements share out the same research and service', () => {
    sweep(unit(2), (s) => {
      const flat = [1, 2].reduce((a, col) => a + line(s, /flat rates/, /^Less: Research/, col), 0);
      const traced = [1, 2].reduce((a, col) => a + line(s, /traced costs/, /^Less: Research/, col) + line(s, /traced costs/, /^Less: Service/, col), 0);
      expect(flat).toBe(traced);
      const c = values(s);
      const last = [1, 2].reduce((a, col) => a + line(s, /traced costs/, /^Less: Last/, col), 0);
      expect(c.a0! + c.b0! - c.a1! - c.b1!).toBe(last);
    });
  });

  it('growth: rivals enter soon only where the product is easy to copy', () => {
    const seen = new Set<boolean>();
    sweep(unit(4), (s) => {
      const t = s.answer.map((p) => p.text).join('\n');
      const hard = /protect|only two firms/.test(s.prompt.text);
      if (!t.includes('**Growth.**')) return;
      seen.add(hard);
      expect(t.includes('they will enter soon')).toBe(!hard);
    });
    expect(seen.size).toBe(2);
  });

  it('decline: both ways win at times, and stopping comes after year 2 or 3', () => {
    const [ways, stops] = [new Set<boolean>(), new Set<string>()];
    sweep(unit(3), (s) => {
      const c = values(s);
      ways.add(c.re! > c.keep!);
      stops.add(/stop \*\*after year (\d)/.exec(s.answer[1]!.text)![1]!);
      expect(s.answer[3]!.text.includes('**Relaunch.**')).toBe(c.re! > c.keep!);
    });
    expect(ways.size).toBe(2);
    expect(stops.size).toBeGreaterThanOrEqual(2);
  });
});
