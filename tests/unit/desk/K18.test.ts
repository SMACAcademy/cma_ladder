import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K18';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K18.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('two makes: the lines add up to the life cost, and all four kinds of advice occur', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      for (const [col, life] of [[2, c.l1], [4, c.l2]] as const) {
        const l = (x: RegExp) => { const v = line(s, /Life cost/, x, col); return Number.isNaN(v) ? 0 : v; };
        expect(Math.abs(l(/^Price/) + l(/^Running/) + l(/^Overhaul/) - l(/^Less: Sale/) - life!)).toBeLessThanOrEqual(2);
      }
      const t = s.answer[4]!.text;
      seen.add(`${t.includes('**Keep the old')} ${/buy make (E|F)\./.exec(t)![1]}`);
      const hours = Number(/for about ([\d,]+) hours/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      // Above the turning point make F is the cheaper one.
      expect(c.y2! < c.y1!).toBe(hours > c.turn!);
    });
    expect(seen.size).toBe(4);
  });

  it('uncertain life: the weighted column adds up, and the contract is at times dearer and at times cheaper', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const parts = [/^3/, /^4/, /^5/, /^6/].map((x) => line(s, /each life/, x, 5));
      expect(Math.abs(parts.reduce((a, b) => a + b, 0) - c.ev!)).toBeLessThanOrEqual(2);
      expect(c.sure!).toBeGreaterThan(0);
      expect(s.prompt.text).toContain('would not buy a second');
      seen.add(c.sure! > c.ev!);
    });
    expect(seen.size).toBe(2);
  });

  it('power paths: the chance found makes both equal, and both makes are advised at times', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const p = Number(/about \*\*(\d+)%/.exec(s.answer[3]!.text)![1]) / 100;
      expect(Math.abs(p - c.lose! / (c.lose! + c.win!))).toBeLessThanOrEqual(0.005);
      // Waiting for the path to show is ruled out in the case.
      expect(s.prompt.text).toContain('cannot wait');
      expect(line(s, /Thrifty make/, /^Gain/, 1)).toBe(-c.lose!);
      seen.add(/\*\*Buy the (\w+)/.exec(s.answer[4]!.text)![1]!);
    });
    expect(seen.size).toBe(2);
  });
});
