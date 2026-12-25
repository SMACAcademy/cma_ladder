import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V19';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V19.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (text: string, re: RegExp) => Number(re.exec(text)![1]!.replace(/,/g, ''));
/** Dividends one by one, without rounding. */
const long = (last: number, g: (year: number) => number, k: number) => {
  let [d, v] = [last, 0];
  for (let y = 1; y <= 1200; y++) v += (d *= 1 + g(y) / 100) / (1 + k / 100) ** y;
  return v;
};

describe('worked by hand from the printed figures', () => {
  it('stages: the values lie near a long sum of dividends, and the price falls on all sides of them', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const [fast, slow, last, k] = [read(t, /should grow by (\d+)%/), read(t, /on, (\d+)% a year is/), read(t, /dividend of ₹ (\d+) a share/), read(t, /require (\d+)%/)];
      expect(fast).toBeGreaterThan(k);
      for (const [v, g] of [[c.value!, slow], [c.low!, slow - 1]] as const) expect(Math.abs(v / long(last, (y) => (y <= 4 ? fast : g), k) - 1)).toBeLessThan(0.012);
      expect(Math.abs(c.fade! / long(last, (y) => (y <= 8 ? fast - ((fast - slow) * y) / 8 : slow), k) - 1)).toBeLessThan(0.08);
      expect(c.low!).toBeLessThan(c.value!);
      expect(s.answer[3]!.text.includes('a little more')).toBe(c.fade! > c.value!);
      seen.add(/lies \*\*(\w+)/.exec(s.answer[5]!.text)![1]!);
    });
    expect([...seen].sort()).toEqual(['above', 'below', 'within']);
  });

  it('plans: keeping money is good only if it earns enough, and both plans can win', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [e, k] = [read(s.prompt.text, /earnings of ₹ (\d+)/), read(s.prompt.text, /require (\d+)%/)];
      const [b, m] = s.prompt.tables![0]!.rows.slice(1).map((r) => [parseFloat(r[1]!), parseFloat(r[2]!)] as const) as [readonly [number, number], readonly [number, number]];
      for (const [v, [part, back]] of [[c.vb!, b], [c.vc!, m]] as const) {
        const g = (part * back) / 100;
        expect(Math.abs(long((e * (1 - part / 100)) / (1 + g / 100), () => g, k) - v)).toBeLessThan(0.51);
        expect(v > c.va!).toBe(back > k);
      }
      expect((m[0] * m[1]) / 100).toBeGreaterThan((b[0] * b[1]) / 100);
      seen.add(c.vc! > c.vb! ? 'C' : 'B');
      if (c.vc! < c.va!) seen.add('growth that costs value');
    });
    expect(seen.size).toBe(3);
  });

  it('pause: the holder gains in some cases and loses in others', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const k = read(t, /require (\d+)%/);
      const [due, g, first, h] = [read(t, /dividend of ₹ (\d+) a share in/), read(t, /from there by (\d+)%/), read(t, /year 3, a dividend of ₹ (\d+)/), read(t, /growth of (\d+)% a year from/)];
      expect(Math.abs(long(due, () => g, k) - c.old!)).toBeLessThan(0.6);
      const plan = long(first / (1 + h / 100), () => h, k) / (1 + k / 100) ** 2;
      expect(Math.abs(plan / c.fresh! - 1)).toBeLessThan(0.01);
      expect(c.cum! - c.old!).toBe(due);
      seen.add(c.fresh! > c.old!);
    });
    expect(seen.size).toBe(2);
  });

  it('remarks: right and wrong ones are mixed', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect(verdicts.size).toBeGreaterThanOrEqual(4);
  });
});
