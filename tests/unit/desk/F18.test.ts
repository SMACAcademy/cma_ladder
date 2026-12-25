import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P11/F18';
import type { DeskSheet } from '@/desk/types';
import { cells, line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const said = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)?.[1]!.replace(/,/g, ''));

describe('answers hold together over many seeds', () => {
  it('new product: cash and profit after tax come to the same total over the life', () => {
    sweep(unit(1), (s) => {
      const v = values(s);
      const t = said(s, /tax rate is (\d+)%/) / 100;
      const profits = s.prompt.tables![0]!.rows.map((r) => Number(r[1]!.replace(/,/g, '')));
      const [scrap, sale, lost] = [said(s, /down to ₹ ([\d,]+)\./), said(s, /sold for ₹ ([\d,]+) at/), said(s, /lose ₹ ([\d,]+)/)];
      const wc = said(s, /capital of ₹ ([\d,]+) is/);
      const cost = v.outlay! - wc;
      // Lifetime profit after tax: all cash profits, less the cost, plus the sale.
      const profit = (profits.reduce((a, b) => a + b - lost, 0) - cost + sale) * (1 - t);
      expect(v.end).toBeCloseTo(sale - (sale - scrap) * t + wc, 6);
      const total = profits.reduce((a, b) => a + b - lost - (b - lost - (cost - scrap) / 4) * t, 0) + v.end! - v.outlay!;
      expect(total).toBeCloseTo(profit, 4);
    });
  });

  it('replacement: advice follows the sign, and both signs come up', () => {
    let [go, stay] = [0, 0];
    sweep(unit(2), (s) => {
      const v = values(s);
      const up = v.pv! > v.net!;
      if (up) go += 1;
      else stay += 1;
      expect(all(s)).toContain(up ? '**Advice:** replace the machine' : '**Advice:** keep the old machine');
      expect(v.size).toBe(Math.abs(v.pv! - v.net!));
    });
    expect(Math.min(go, stay)).toBeGreaterThan(5);
  });

  it('block: everything that goes into the block comes out as depreciation, price or loss', () => {
    let [gain, loss] = [0, 0];
    sweep(unit(3), (s) => {
      const v = values(s);
      const [open, bought, sold, end] = [said(s, /value is ₹ ([\d,]+)/), said(s, /bought for ₹ ([\d,]+)/), said(s, /machines is sold for ₹ ([\d,]+)/), said(s, /are left for ₹ ([\d,]+)/)];
      const isGain = /\*\*\(b\) Capital gain/.test(all(s));
      if (isGain) gain += 1;
      else loss += 1;
      expect(open + bought).toBeCloseTo(v.dep1! + v.dep2! + sold + end + (isGain ? -1 : 1) * v.gap!, 6);
    });
    expect(Math.min(gain, loss)).toBeGreaterThan(5);
  });

  it('old machine alone: tax on its sale moves the outlay the right way, and either verdict may come', () => {
    const seen = { gain: 0, loss: 0, go: 0, stay: 0 };
    sweep(unit(4), (s) => {
      const v = values(s);
      const [sale, price, wc] = [said(s, /sold today for ₹ ([\d,]+)/), said(s, /costs ₹ ([\d,]+) in place/), said(s, /needs ₹ ([\d,]+) more/)];
      const gain = sale > v.book!;
      seen[gain ? 'gain' : 'loss'] += 1;
      expect(v.net! > price + wc - sale).toBe(gain);
      expect(line(s, /^Net outlay/, gain ? /^Add: tax on the gain/ : /^Less: tax saved by the loss/)).toBeCloseTo(v.net! - (price + wc - sale), 6);
      const go = v.pv! > v.net!;
      seen[go ? 'go' : 'stay'] += 1;
      expect(all(s)).toContain(go ? '**Advice:** replace' : '**Advice:** keep');
    });
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(5);
  });

  it('new product: an equal charge in every year of use is allowed for, and no emptied block is claimed', () => {
    // In the year in which a block ends, it gets no depreciation. The question must not say both.
    sweep(unit(1), (s) => {
      expect(s.conventions.join(' ')).toContain('allows the charge for all 4 years');
      expect(s.conventions.join(' ')).not.toContain('only asset in its');
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('new product', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['5,20,000 | 0.893', '6,20,000 | 0.797', '6,80,000 | 0.712', '4,40,000 | 0.636']);
    expect(s.prompt.text).toMatch(/₹ 10,60,000, and ₹ 60,000 more.*₹ 1,60,000 is needed.*lose ₹ 40,000.*down to ₹ 80,000.*sold for ₹ 20,000.*rate is 30% .* is 12%/s);
    // 70% of the cash after the lost contribution, plus a shield of 30% of 2,60,000 = 78,000: 4,14,000; 4,84,000; 5,26,000; 3,58,000.
    // Last day: 20,000 + 18,000 + 1,60,000. PV: 3,69,702 + 3,85,748 + 3,74,512 + 5,56,000 × 0.636 (3,53,616).
    expect(values(s)).toEqual({ outlay: 1_280_000, dep: 260_000, flow1: 414_000, end: 198_000, pv: 1_483_578, npv: 203_578 });
  });

  it('replacement', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['0.877', '0.769', '0.675', '0.592']);
    expect(s.prompt.text).toMatch(/today for ₹ 2,50,000.*then sold for ₹ 20,000.*₹ 14,00,000 in all.*₹ 2,50,000 after 4 years.*₹ 11,50,000 a year.*₹ 8,60,000.*40% a year.*25%.*14%/s);
    // Kept saving 2,17,500 × 2.913 = 6,33,577.5; shields 1,15,000 × 0.877 + 69,000 × 0.769 + 41,400 × 0.675 + 24,840 × 0.592 = 1,96,566.3; sales 2,30,000 × 0.592 = 1,36,160.
    expect(633_577.5 + 196_566.28 + 136_160).toBeCloseTo(966_304, 0);
    expect(values(s)).toEqual({ net: 1_150_000, dep1: 460_000, flow1: 332_500, flow4: 472_340, pv: 966_305, size: 183_695 });
  });

  it('block', () => {
    const s = deskSheet(unit(3), 11);
    expect(s.prompt.text).toMatch(/₹ 24,00,000 at.*₹ 9,00,000 and used for 88 days.*₹ 4,00,000\..*₹ 9,30,000\..*30% a year.*rate is 30%.*at 12%/s);
    // Old machines 16,80,000 and the new one 7,65,000 after year 1. Less 4,00,000: 20,45,000. After 30%: 14,31,500.
    expect(values(s)).toEqual({ dep1: 855_000, dep2: 613_500, close2: 1_431_500, gap: 501_500, pv: 482_863 });
  });

  it('old machine alone', () => {
    const s = deskSheet(unit(4), 11);
    expect(s.prompt.text).toMatch(/5 years ago for ₹ 6,00,000.*over 10 years.*today for ₹ 2,50,000.*save ₹ 3,90,000.*₹ 15,50,000 in place.*to ₹ 50,000.*₹ 20,000 more.*40%.*15%.*3\.352.*0\.497/s);
    // Loss 50,000, tax saved 20,000. Extra charge 3,00,000 − 60,000. 3,90,000 − 40% of 1,50,000. 11,06,160 + 34,790.
    expect(values(s)).toEqual({ book: 300_000, net: 1_300_000, more: 240_000, flow: 330_000, pv: 1_140_950, size: 159_050 });
    expect(all(s)).toContain('−₹ 1,59,050');
  });
});
