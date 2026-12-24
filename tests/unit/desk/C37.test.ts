import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C37';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['C37.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('machine: the columns add up, and both years of change come up', () => {
    const when = { one: 0, two: 0 };
    sweep(unit(1), (s) => {
      const v = values(s);
      const o = (l: RegExp, c: number) => line(s, /^Cost of keeping/, l, c);
      for (const c of [1, 2, 3]) expect(o(/^Running/, c) + o(/^Repairs/, c) + o(/^Fall/, c) + o(/^Interest/, c)).toBe(o(/^Cost of the year/, c));
      expect([o(/^Cost of the year/, 1), o(/^Cost of the year/, 2)]).toEqual([v.first, v.second]);
      expect(o(/^Cost of the year/, 3)).toBeGreaterThan(v.fresh as number);
      expect(v.saved).toBeGreaterThan(0);
      when[/end of Year 1\*\*/.test(all(s)) ? 'one' : 'two'] += 1;
    });
    expect(Math.min(when.one, when.two), JSON.stringify(when)).toBeGreaterThan(40);
  });

  it('expand: the statement adds up, and lower sales always change the best way', () => {
    const best = { shift: 0, plant: 0 };
    sweep(unit(2), (s) => {
      const g = (l: RegExp, c: number) => line(s, /^With /, l, c);
      for (const c of [1, 2, 3]) expect(g(/^Contribution, /, c) - g(/^Less: Extra/, c)).toBe(g(/^Rise/, c));
      expect([g(/^Rise/, 2), g(/^Rise/, 3)]).toEqual([values(s).shift, values(s).plant]);
      const top = Math.max(g(/^Rise/, 1), g(/^Rise/, 2), g(/^Rise/, 3));
      best[top === values(s).plant ? 'plant' : 'shift'] += 1;
      expect(all(s)).toContain(top === values(s).plant ? 'The best way is the **new plant**' : 'The best way is the **second shift**');
      const poor = /best way would be the \*\*(.+?)\*\*/.exec(all(s))?.[1];
      expect(poor).toBeDefined();
      expect(poor).not.toBe(top === values(s).plant ? 'new plant' : 'second shift');
    });
    expect(Math.min(best.shift, best.plant), JSON.stringify(best)).toBeGreaterThan(40);
  });

  it('closing: both columns add up, and the advice goes both ways', () => {
    const kind = { stay: 0, turned: 0, close: 0 };
    sweep(unit(3), (s) => {
      const v = values(s);
      const c = (l: RegExp, k: number) => line(s, /^Loss over/, l, k);
      for (const k of [1, 2]) expect(c(/^Fixed/, k) + c(/^Guard/, k) + c(/^Pay/, k) + c(/^Opening/, k) - c(/^Less/, k)).toBe(c(/^Loss/, k));
      expect([c(/^Loss/, 1), c(/^Loss/, 2)]).toEqual([v.loss, v.closed]);
      expect(all(s)).toContain((v.loss as number) < (v.closed as number) ? 'should **work on**' : 'should **close**');
      kind[/becomes stronger/.test(all(s)) ? 'stay' : /turns the choice/.test(all(s)) ? 'turned' : 'close'] += 1;
    });
    expect(Math.min(kind.stay, kind.turned), JSON.stringify(kind)).toBeGreaterThan(40);
    expect(kind.close, JSON.stringify(kind)).toBeGreaterThan(5);
  });

  it('closing: the dealer’s lower price is said to leave other sales alone', () => sweep(unit(3), (s) => {
    expect((s.conventions ?? []).join(' ')).toContain('does not affect the other sales');
  }));

  it('theory: both forms', () => {
    const asked = new Set<boolean>();
    sweep(unit(4), (s) => asked.add(s.prompt.text.includes('Trade is poor')));
    expect(asked.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('machine', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 1,30,000 | ₹ 1,40,000 | ₹ 1,50,000', '₹ 20,000 | ₹ 35,000 | ₹ 55,000', '₹ 90,000 | ₹ 70,000 | ₹ 55,000']);
    expect(s.prompt.text).toMatch(/today is ₹ 1,10,000\. .* costs ₹ 3,20,000\. It lasts 5 years, can be sold for ₹ 20,000 .* costs ₹ 1,10,000 a year/);
    expect(s.conventions?.join(' ')).toMatch(/Interest is 8%/);
    // New: 60,000 + 25,600 + 1,10,000. Old: 1,50,000 + 20,000 + 8,800, then 1,75,000 + 20,000 + 7,200. So only Year 1 is cheaper.
    expect(values(s)).toEqual({ fresh: 195_600, first: 178_800, second: 202_200, plan: 178_800 + 2 * 195_600, saved: 16_800 });
  });

  it('expand', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 183 | ₹ 175 | ₹ 170', 'None | ₹ 32,000 | ₹ 28,000']);
    expect(s.prompt.text).toMatch(/take 6,500 more units a year at the present price of ₹ 198/);
    expect(s.prompt.text).toMatch(/new plant for ₹ 2,00,000, which would last 10 years/);
    expect(s.conventions?.join(' ')).toMatch(/Interest is 12%/);
    // Plant: 20,000 + 24,000 + 28,000. Per unit 15, 23 and 28. 32,000 ÷ 8 and 40,000 ÷ 5.
    expect(values(s)).toEqual({ fixed: 72_000, shift: 149_500 - 32_000, plant: 182_000 - 72_000, low: 4000, high: 8000 });
  });

  it('closing', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 1,24,500', '₹ 35,000', '₹ 2,000', '₹ 55,000', '₹ 55,000']);
    expect(s.prompt.text).toMatch(/slump of 4 months\. .* be 1,800 units a month at ₹ 160, with a variable cost of ₹ 120/);
    expect(s.prompt.text).toMatch(/take 1,100 more units in each month of the slump at ₹ 150, .* tool for ₹ 17,000/);
    // Open: 4 × (1,24,500 − 72,000). Closed: 4 × 37,000 + 1,10,000. Closing saves 87,500 − 27,500 a month, at 40 a unit. Order: 4,400 × 30.
    expect(values(s)).toEqual({ loss: 210_000, closed: 258_000, gap: 48_000, level: 1500, after: 210_000 - 132_000 + 17_000 });
  });
});
