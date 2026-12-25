import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V20';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V20.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (text: string, re: RegExp) => Number(re.exec(text)![1]!.replace(/,/g, ''));
const cell = (x: string) => Number(x.replace(/[^\d.−]/g, '').replace('−', '-'));

describe('worked by hand from the printed figures', () => {
  it('cash flow: the value lies near a long sum of flows, and the price falls on all sides', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const k = read(s.answer[0]!.text, /\*\*(\d+)%\*\*/);
      const [own, ke, kd, g] = [read(t, /with (\d+)% equity/), read(t, /cost of equity is (\d+)%/), read(t, /Loans cost (\d+)%/), read(t, /flow grows by (\d+)%/)];
      expect((own * ke) / 100 + ((100 - own) * kd * 0.75) / 100).toBeCloseTo(k, 9);
      const flows = s.answer[1]!.tables![0]!.rows[5]!.slice(1).map(cell);
      expect(flows[2]).toBe(c.flow);
      let [v, x] = [0, 0];
      for (let y = 1; y <= 1200; y++) {
        x = y <= 3 ? flows[y - 1]! : x * (1 + g / 100);
        v += x / (1 + k / 100) ** y;
      }
      expect(Math.abs(c.firm! / v - 1)).toBeLessThan(0.005);
      const [debt, cash, n] = [read(t, /owes ₹ ([\d,]+)/), read(t, /cash of ₹ ([\d,]+)/), read(t, /and (\d+) crore shares/)];
      expect(Math.abs(c.share! * n + debt - cash - c.firm!)).toBeLessThanOrEqual(n / 2 + 0.01);
      seen.add(/lies \*\*(\w+)/.exec(s.answer[6]!.text)![1]!);
    });
    expect([...seen].sort()).toEqual(['above', 'below', 'between']);
  });

  it('like firms: the odd one would change the result a lot, and prices lie on both sides', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const rows = s.prompt.tables![0]!.rows;
      const eps = read(s.prompt.text, /Earnings per share: ₹ ([\d,]+)/) - read(s.prompt.text, /includes ₹ (\d+)/);
      const all = rows.reduce((x, r) => x + cell(r[1]!), 0) / 4;
      expect((eps * all) / c.pe!).toBeGreaterThan(1.08);
      const three = [c.pe!, c.ev!, c.pb!];
      expect(c.value!).toBeGreaterThanOrEqual(Math.min(...three));
      expect(c.value!).toBeLessThanOrEqual(Math.max(...three));
      seen.add(/lies \*\*(\w+)\*\*/.exec(s.answer[2]!.text)![1]!);
    });
    expect([...seen].sort()).toEqual(['above', 'below']);
  });

  it('rights: using and selling leave the holder as rich as before, and the plan is enough in some cases only', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const [price, lot] = [read(t, /trade at ₹ ([\d,]+)/), read(t, /owns ([\d,]+) shares/)];
      const [use, sell, lapse] = s.answer[1]!.tables![0]!.rows[3]!.slice(1).map(cell);
      expect(use).toBe(lot * price + 200000);
      expect(sell).toBe(use);
      expect(use! - lapse!).toBe(c.sale);
      expect(cell(s.answer[1]!.tables![0]!.rows[2]![1]!)).toBeGreaterThanOrEqual(0);
      seen.add(s.answer[3]!.text.includes('This is enough'));
    });
    expect(seen.size).toBe(2);
  });

  it('settlement: the average lies between two values that part on both sides, and the books show less than the land is worth', () => {
    const seen = new Set<string>();
    sweep(unit(5), (s) => {
      const c = values(s);
      const n = read(s.prompt.text, /and (\d+) lakh equity/);
      const now = s.prompt.tables![0]!.rows.reduce((x, r) => x + cell(r[2]!), 0);
      const first = read(s.prompt.text, /owes ₹ ([\d,]+)/) + read(s.prompt.text, /bank and ₹ ([\d,]+)/) + read(s.prompt.text, /shares of ₹ ([\d,]+) lakh/);
      expect(c.nav! * n + first).toBe(now);
      expect(c.fair! - c.nav!).toBe(c.byYield! - c.fair!);
      const back = (100 * c.eps!) / c.nav!;
      const normal = Number(/earnings of ([\d.]+)% on/.exec(s.prompt.text)![1]);
      const word = /This is \*\*(\w+)\*\*/.exec(s.answer[4]!.text)![1]!;
      expect(word).toBe(back > normal ? 'more' : 'less');
      seen.add(word);
    });
    expect(seen.size).toBe(2);
  });

  it('methods: four companies of four kinds, and every kind occurs', () => {
    const firms = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => firms.add(/\) ([^:]+):/.exec(a.text)![1]!)));
    expect(firms.size).toBe(10);
  });
});
