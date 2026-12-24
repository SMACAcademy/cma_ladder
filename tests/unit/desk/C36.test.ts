import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C36';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('mix: the hours are used up, and profit follows', () => {
    sweep(unit(1), (s) => {
      const v = values(s);
      const m = (l: RegExp, c: number) => line(s, /^Mix for/, l, c);
      expect(m(/as promised/, 3) + m(/full demand/, 3) + m(/hours left/, 3)).toBe(v.kept);
      expect(m(/as promised/, 2) + m(/full demand/, 2) + m(/hours left/, 2)).toBe(line(s, /^Need of/, /^Available/, 1));
      expect(m(/^Contribution/, 3) - m(/^Less: Fixed/, 3)).toBe(m(/^Profit or/, 3));
      expect(m(/^Profit or/, 3)).toBe(v.profit);
      expect(v.gain).toBeGreaterThan(0);
    });
  });

  it('buying: the plan sets the missing hours free, and each plan is cheaper now and then', () => {
    const cheaper = { buy: 0, shift: 0 };
    sweep(unit(2), (s) => {
      const v = values(s);
      const p = (l: RegExp, c: number) => line(s, /^Plan for/, l, c);
      expect([p(/^Total/, 2), p(/^Total/, 3)]).toEqual([v.short, v.cost]);
      expect(p(/all$/, 3) + p(/part of/, 3)).toBe(v.cost);
      cheaper[/Buying in is cheaper/.test(all(s)) ? 'buy' : 'shift'] += 1;
    });
    expect(Math.min(cheaper.buy, cheaper.shift), JSON.stringify(cheaper)).toBeGreaterThan(50);
  });

  it('corners: the best plan beats the other two, and hiring pays now and then', () => {
    const hire = { yes: 0, no: 0 };
    sweep(unit(3), (s) => {
      const c = (k: number) => line(s, /^Three plans/, /^Contribution/, k);
      expect(c(3)).toBe(values(s).worth);
      expect(Math.max(c(1), c(2))).toBe(values(s).one);
      expect(c(3)).toBeGreaterThan(Math.max(c(1), c(2)));
      hire[/not hire/.test(all(s)) ? 'no' : 'yes'] += 1;
    });
    expect(Math.min(hire.yes, hire.no), JSON.stringify(hire)).toBeGreaterThan(50);
  });
});

describe('worked by hand from the printed figures', () => {
  it('mix', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 206 | ₹ 252 | ₹ 296', '₹ 170 | ₹ 60 | ₹ 200', '2 | 6 | 4', '3 | 3 | 5', '1,150 | 1,500 | 500']);
    expect(s.prompt.text).toMatch(/has 10,400 machine .* cost is ₹ 2,00,000 .* shop 200 lanterns/);
    expect(s.prompt.text).toMatch(/run 1,000 hours longer .* at ₹ 14 an hour/);
    // Per hour 18, 32 and 24. Promise 400 h, lamps 9,000 h, 1,000 h left for 250 torches: 7,200 + 2,88,000 + 24,000.
    // No promise: 1,400 h for 350 torches, 2,88,000 + 33,600. Longer: 1,000 h at 24 − 14.
    expect(values(s)).toEqual({ kept: 319_200, profit: 119_200, second: 250, best: 321_600, cost: 2400, gain: 10_000 });
  });

  it('buying', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 50 | ₹ 140 | ₹ 90 | ₹ 60', '₹ 30 | ₹ 20 | ₹ 30 | ₹ 20', '₹ 30 | ₹ 15 | ₹ 20 | ₹ 30', '₹ 128 | ₹ 196 | ₹ 160 | ₹ 176', '6 | 3 | 4 | 6', '500 | 900 | 450 | 700']);
    expect(s.prompt.text).toMatch(/has 8,500 machine hours/);
    expect(s.prompt.text).toMatch(/cost ₹ 12,000 a month .* and ₹ 6 more/);
    // 3,000 + 2,700 + 1,800 + 4,200 = 11,700 h. Per hour: A 8, B 12, C 10, D 16. All of A frees 3,000, and 50 of C the other 200.
    expect(values(s)).toEqual({ short: 3200, units: 50, cost: 24_000 + 2000, shift: 12_000 + 19_200, gap: 5200 });
  });

  it('corners', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 110 | ₹ 130', '4 | 2', '1 | 3']);
    expect(s.prompt.text).toMatch(/has 1,680 machine hours and 1,620 kg/);
    expect(s.prompt.text).toMatch(/hire 500 more machine hours .* at ₹ 27/);
    // 4X + 2Y = 1,680 and X + 3Y = 1,620: X = 180, Y = 480. With 2,180 h: X = 330, Y = 430.
    expect(values(s)).toEqual({ x: 180, y: 480, worth: 19_800 + 62_400, one: 540 * 130, x2: 330, gain: 36_300 + 55_900 - 82_200 });
  });

  it('mix: the material suits the goods, and the working names the same one', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const stuff = /kg of ([a-z]+)\. Fixed/.exec(s.prompt.text)![1]!;
      seen.add(stuff);
      if (/Raincoats|Files/.test(s.prompt.tables![0]!.head!.join())) expect(stuff).not.toBe('steel');
      expect(all(s)).toContain(`There is enough ${stuff} for the whole demand`);
      expect(s.prompt.tables![0]!.rows.map((r) => r[0]!.toLowerCase())).toContain(`${stuff} (kg)`);
    });
    expect(seen.size).toBeGreaterThan(3);
  });

  it('buying: the hours missing are not called units', () => sweep(unit(2), (s) => {
    expect(s.checkpoints.find((c) => c.id === 'short')).toMatchObject({ unit: 'plain', label: 'Machine hours missing in a month' });
  }));
});
