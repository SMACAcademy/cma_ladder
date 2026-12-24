import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F16';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;

describe('answers hold together over many seeds', () => {
  it('four sources: the statement adds up and the ranking runs upwards', () => {
    sweep(unit(1), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Yearly cost and/, l, c);
      for (const c of [1, 2]) {
        expect(f(/^Face/, c) - f(/^Less: Discount/, c) - f(/^Less: Issue/, c)).toBe(f(/^Net proceeds/, c));
        expect(f(/^Interest or/, c) - f(/^Less: Tax/, c)).toBe(f(/^Payment after/, c));
        expect(f(/^Payment after/, c) + f(/^Add: Yearly/, c)).toBe(f(/^Yearly cost/, c));
        const row = s.answer[0]!.tables![0]!.rows.at(-1)!;
        expect(Math.abs(Number(row[c]!.replace(/[*%]/g, '')) - (f(/^Yearly cost/, c) / f(/^Average/, c)) * 100)).toBeLessThan(0.0051);
      }
      const order = [...s.answer.at(-1)!.text.split('\n')[1]!.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1]));
      expect(order).toHaveLength(4);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
    });
  });

  it('by yield: the cost brings the payments back to the net proceeds', () => {
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const kd = Number(/= \*\*([\d.]+)%/.exec(s.answer[0]!.text)![1]);
      const y = Number(/= \*\*([\d.]+)%/.exec(s.answer[2]!.text)![1]);
      expect(Math.abs(kd - y)).toBeLessThan(0.6);
      const years = Number(/after (\d+) years/.exec(s.prompt.text)![1]);
      const count = Number(/issue ([\d,]+) deb/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const back = count * Number(/years at ₹ (\d+)/.exec(s.prompt.text)![1]);
      let owed = v.net!;
      for (let i = 0; i < years; i++) owed = owed * (1 + y / 100) - v.paid!;
      expect(Math.abs(owed - back) / back).toBeLessThan(0.02);
    });
  });

  it('four approaches: the earnings approach is said to be low when kept profit earns more, and it is', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const says = /gives too (low|high) a figure/.exec(s.answer[2]!.text)![1]!;
      expect(says).toBe(v.ep! < v.kg! ? 'low' : 'high');
      seen.add(says);
      expect(s.prompt.text.includes('are riskier')).toBe(Number(s.prompt.tables![0]!.rows.at(-1)![1]) > 1);
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('four sources', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['50,000 | 25,000', '10% | 13%', '₹ 3 each | None', '₹ 2 each | ₹ 3 each', '8 years | 5 years', '₹ 105 each | ₹ 105 each']);
    expect(s.prompt.text).toMatch(/income tax at 40%.*\n\nThe market price of its equity share is ₹ 220\. The next dividend is expected to be ₹ 22 a share, and dividends should grow at 5%.*₹ 8 below.*further ₹ 12 /);
    // One debenture: gets 95, pays 6 after tax and 10 ÷ 8 of the gap. One preference share: gets 97, pays 13 and 8 ÷ 5.
    expect(values(s)).toEqual({ dNet: 4_750_000, dYear: 50_000 * 7.25, pNet: 2_425_000, pYear: 25_000 * 14.6, fresh: 16, old: 15 });
  });

  it('by yield', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['5.747 | 5.335', '0.540 | 0.467']);
    expect(s.prompt.text).toMatch(/70,000 debentures of ₹ 100, with interest of 10% .* sold at ₹ 97, .* cost ₹ 1 for each.* after 8 years at ₹ 110.* income tax at 20%/);
    // One debenture: gets 96, pays 8 a year and 110 at the end: 45.976 + 59.40 at 8%, 42.68 + 51.37 at 10%.
    expect(values(s)).toEqual({ net: 6_720_000, paid: 560_000, share: 122_500, v1: 7_376_320, v2: 6_583_500 });
    expect(s.answer[2]!.text).toContain('**9.66%**');
  });

  it('four approaches', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 60', '50%', '14%', '₹ 375', '7%', '12%', '1.2']);
    expect(values(s)).toEqual({ next: 30, growth: 7, dy: 8, kg: 15, ep: 16, km: 13 });
  });
});
