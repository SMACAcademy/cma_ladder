import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C35';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const text = (s: ReturnType<typeof deskSheet>) => s.answer.map((a) => a.text).join('\n');
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;
const near = (s: ReturnType<typeof deskSheet>, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));

describe('tables hold together', () => {
  it('taps: the good ones and the spoiled ones add up, and the choice follows the figures', () => {
    let sentOut = 0;
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const t = /^Taps polished outside/;
      expect(line(s, t, /^Brass/) + line(s, t, /^Carriage/) + line(s, t, /^Charge/)).toBe(line(s, t, /^Cost of/));
      expect(line(s, t, /^Cost of/) / v.short!).toBe(v.out!);
      expect((v.sent! * near(s, /taps sent, (\d+)%/)) / 100).toBe(v.sent! - v.short!);
      const [price, charge] = [near(s, /a dealer at ₹ ([\d,]+)/), near(s, /shop charges ₹ ([\d,]+)/)];
      // At the highest charge the two ways cost the same.
      expect(v.out! - charge + v.top!).toBe(price);
      const send = v.out! < price;
      if (send) sentOut += 1;
      expect(text(s)).toContain(send ? 'Send the taps to the polishing shop.' : 'Buy finished taps from the dealer.');
      expect(text(s)).toContain(charge < v.top! ? 'The shop asks less than this.' : 'The shop asks more than this.');
    });
    expect(sentOut).toBeGreaterThanOrEqual(20);
  });

  it('suppliers: the columns add up, B is the cheapest, and the next best way is named', () => {
    const next = new Set<boolean>();
    sweep(unit(2), (s) => {
      const t = /^Cost of a year/;
      const all = [1, 2, 3].map((c) => line(s, t, /^Total/, c));
      for (const c of [1, 2, 3]) expect(line(s, t, /^Price/, c) + line(s, t, /^Putting/, c) + line(s, t, /^Machine/, c)).toBe(all[c - 1]);
      expect(Math.min(...all)).toBe(all[1]);
      expect(text(s)).toContain(`${all[2]! < all[0]! ? 'making the valves' : 'buying from supplier A'}, costs ${inr(Math.min(all[0]!, all[2]!) - all[1]!)} more`);
      next.add(all[2]! < all[0]!);
      const v = values(s) as Record<string, number>;
      expect(near(s, /needs ([\d,]+) valves/) * (near(s, /A\*\* asks ₹ ([\d,]+)/) - v.topA!)).toBe(v.yearA! - v.yearB!);
      // B still supplies more than its first step when the second source is used.
      expect(near(s, /needs ([\d,]+) valves/) - near(s, /buys ([\d,]+) valves from A/)).toBeGreaterThan(near(s, /of the first ([\d,]+) valves/));
    });
    expect(next.size).toBe(2);
  });

  it('workshop: the plan loses by itself and gains with the hinge, and the price may rise by that gain', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    const t = /^Change in the profit/;
    expect(line(s, t, /^Change in profit/, 1)).toBe(-v.alone!);
    expect(line(s, t, /^Contribution/, 2) - line(s, t, /^Less: Adv/, 2) - line(s, t, /^Less: Extra/, 2)).toBe(v.change!);
    const price = near(s, /for the firm at ₹ ([\d,]+) each/);
    expect(near(s, /makes ([\d,]+) brackets/) * (v.most! - price)).toBe(v.change!);
    expect(cells(s)).toHaveLength(5);
  }));
});

describe('what the answer depends on is said', () => {
  it('workshop: interest on the dies is left out', () => sweep(unit(3), (s) => expect((s.conventions ?? []).join(' ')).toMatch(/Interest on the money put into them is left out/)));
  it('suppliers: the second source is judged by the days it prevents', () => sweep(unit(2), (s) => expect(text(s)).toContain('likely to prevent more days of stoppage')));
});

describe('worked by hand from the printed figures', () => {
  it('taps to be polished', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 65', '₹ 30', '₹ 40', '₹ 35', '₹ 170']);
    for (const x of ['come to 1,840 taps', 'only 3,600 polishing hours, and a tap needs 3', 'dealer at ₹ 199', 'charges ₹ 57', '20% are spoiled', 'Carriage is ₹ 5']) expect(s.prompt.text).toContain(x);
    // 1,840 - 1,200; 640 / 0.8; 100 / 0.8 + 57; 640 x (182 - 135); 199 - 125.
    expect(values(s)).toEqual({ short: 640, sent: 800, out: 182, extra: 30_080, top: 74 });
  });

  it('two suppliers', () => {
    const s = deskSheet(unit(2), 11);
    for (const x of ['needs 16,000 valves', 'A** asks ₹ 156', 'B** asks ₹ 151 for each of the first 4,000', '₹ 139 for each one after', '2% of A’s valves and 6% of B’s', 'costs ₹ 200 in all', '₹ 7,52,000 a year', 'would be ₹ 116', 'buys 3,200 valves', 'loses ₹ 5,000 a day']) expect(s.prompt.text).toContain(x);
    // 16,000 x 160; 6,04,000 + 16,68,000 + 1,92,000; 18,56,000 + 7,52,000; 156 - 6; 3,200 x (160 - 151).
    expect(values(s)).toEqual({ yearA: 2_560_000, yearB: 2_464_000, make: 2_608_000, gap: 6, topA: 150, safety: 28_800 });
    expect(text(s)).toContain('= 5.8 days');
  });

  it('the workshop', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 61', '₹ 40', '₹ 8', '₹ 25', '₹ 134']);
    for (const x of ['makes 9,600 brackets', 'at ₹ 93 each', 'cost ₹ 2,59,200 and serve for 28,800', '₹ 4,800 a month', '20% would go on', 'contribution of ₹ 31', 'take 5,000 hinges', 'cost ₹ 39,800 a year']) expect(s.prompt.text).toContain(x);
    // 61 + 32 + 8; 93 + 9 + 6; 9,600 x 7; 1,55,000 - 39,800 - 67,200; 93 + 5.
    expect(values(s)).toEqual({ stops: 101, cost: 108, alone: 67_200, change: 48_000, most: 98 });
  });
});
