import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F31';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;

describe('answers hold together over many seeds', () => {
  it('two models: the higher price goes with the payout that the rates call for', () => {
    const ways = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const [r, k] = [/it earns (\d+)%/, /equity is (\d+)%/].map((re) => Number(re.exec(s.prompt.text)![1])) as [number, number];
      // The first payout is always the lower one.
      expect(v.wa! > v.wb!).toBe(r > k);
      expect(v.ga! > v.gb!).toBe(r > k);
      const best = Number(/\*\*₹ ([\d,]+)\*\*/.exec(s.answer[2]!.text)![1]!.replace(/,/g, ''));
      expect(best).toBeGreaterThanOrEqual(Math.max(v.wa!, v.wb!));
      expect(s.answer[2]!.text).toContain(r > k ? 'pay out nothing' : 'pay out everything');
      ways.add(r > k);
    });
    expect(ways.size).toBe(2);
  });

  it('no effect of the dividend: both columns end in the same total', () => {
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const f = (re: RegExp, l: RegExp, c: number) => line(s, re, l, c);
      expect(f(/^Value today/, /^Total at/, 1)).toBe(f(/^Value today/, /^Total at/, 2));
      expect(f(/^Money to raise/, /^New shares/, 1) * f(/^Money to raise/, /^Price of a new/, 1)).toBe(v.money);
      expect(f(/^Value today/, /^Value today/, 1)).toBe(v.value);
      expect(v.more!).toBeGreaterThan(v.fewer!);
    });
  });

  it('dividend, bonus or split: funds add up and the holder is as well off in every column', () => {
    sweep(unit(3), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Shareholders’ funds after/, l, c);
      const h = (l: RegExp, c: number) => line(s, /^Worth of the holding/, l, c);
      for (const c of [1, 2, 3, 4]) {
        expect(f(/^Share capital/, c) + f(/^Securities/, c) + f(/^Free/, c)).toBe(f(/^Total funds/, c));
        expect(f(/^Number of shares/, c) * f(/^Face value/, c)).toBe(f(/^Share capital/, c));
        expect(h(/^Shares held/, c) * h(/^Price/, c)).toBe(h(/^Worth of the shares/, c));
        expect(h(/^Total/, c)).toBe(h(/^Total/, 1));
      }
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('two models', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/earns ₹ 32 a share.*it earns 20%.*equity is 16%.*paying out 40% and 60%/);
    // 12.80 + 24 = 36.80 and 19.20 + 16 = 35.20, at 16%; 12.80 ÷ 4% and 19.20 ÷ 8%.
    expect(values(s)).toEqual({ ta: 3680, wa: 230, tb: 3520, wb: 220, ga: 320, gb: 240 });
  });

  it('no effect of the dividend', () => {
    const s = deskSheet(unit(2), 12);
    expect(s.prompt.text).toMatch(/35,000 equity shares.*₹ 50 each.*10%.*₹ 3,85,000.*₹ 7,70,000.*₹ 5 a share/);
    expect(values(s)).toEqual({ ex: 50, money: 560_000, more: 11_200, fewer: 7_000, value: 1_750_000 });
  });

  it('dividend, bonus or split', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 30,00,000', '₹ 3,00,000', '₹ 36,00,000']);
    expect(s.prompt.text).toMatch(/₹ 270[^]*₹ 4 a share[^]*1 new share for every 4[^]*shares of ₹ 2\./);
    expect(values(s)).toEqual({ cash: 2_400_000, capital: 3_750_000, left: 2_850_000, many: 1_500_000, price: 216, split: 54 });
  });
});
