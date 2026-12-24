import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A53';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A53.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A53', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A53.d1', 'A53.d2', 'A53.d3', 'A53.d4', 'A53.d5', 'A53.d6']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('two current accounts', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toMatch(/₹ 2,18,500[^]*₹ 1,67,000[^]*₹ 28,000[^]*₹ 13,000[^]*₹ 9,000[^]*₹ 11,000[^]*₹ 65,500/);
    // 1,67,000 + 22,000. Gap: 2,18,500 + 11,000 − 28,000 − 1,89,000.
    expect(values(s)).toEqual({ agreed: 189_000, cheque: 12_500, transit: 40_500, profit: 43_500 });
  });

  it('three branches', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/₹ 59,500[^]*₹ 19,500[^]*₹ 8,500[^]*₹ 12,000[^]*₹ 14,500[^]*₹ 3,000[^]*₹ 81,000 [^]*₹ 1,45,000/);
    // 59,500 + 8,500 − 19,500 − 12,000 − 3,000, and 59,500 + 8,500 + 14,500 − 3,000.
    expect(values(s)).toEqual({ p: 33_500, q: 79_500, r: 46_000, bp: 114_500, bq: 65_500 });
  });

  it('incorporation', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/₹ 1,58,400[^]*₹ 10,500[^]*₹ 20,500[^]*₹ 8,000[^]*₹ 62,500/);
    expect(cells(s)).toEqual(['47,500 | —', '60,000 | —', '1,12,000 | —', '45,500 | —', '20,900 | —', '4,000 | —', '32,000 | —', '56,000 | —', '35,000 | —', '— | 2,68,300', '— | 2,200', '— | 23,000', '— | 1,19,400', '4,12,900 | 4,12,900']);
    // 3,30,800 − 2,19,500. Then + 2,200 − 86,000. Assets 1,82,300 less 24,900.
    expect(values(s)).toEqual({ gross: 111_300, net: 27_500, agreed: 129_900, worth: 157_400 });
  });

  it('combined accounts', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/profit of 25% on that price\. .*₹ 43,000 .* ₹ 47,600/);
    expect(cells(s).slice(1, 7)).toEqual(['51,000 | — | 56,000 | —', '— | 14,000 | — | —', '3,73,100 | — | — | —', '— | 2,69,000 | — | 3,11,000', '— | 2,58,800 | 2,37,600 | —', '62,000 | — | 32,000 | —']);
    // One-fourth of 68,800. Branch: 3,58,600 − 2,93,600 − 32,000 − 5,800.
    expect(values(s)).toEqual({ road: 21_200, cheque: 21_000, reserve: 17_200, netB: 27_200, netH: 68_700, total: 458_000 });
  });

  it('a branch abroad', () => {
    const s = deskSheet(unit(5), 7);
    expect(s.prompt.text).toMatch(/₹ 26,23,500[^]*₹ 38,50,000[^]*₹ 38,72,000[^]*₹ 70\.00[^]*₹ 86\.50[^]*₹ 89\.00[^]*₹ 88\.50[^]*₹ 90\.00[^]*US\$ 7,000/);
    expect(cells(s)).toEqual(['14,000 | —', '13,000 | —', '44,000 | —', '44,000 | —', '7,000 | —', '3,000 | —', '14,000 | —', '5,000 | —', '— | 66,000', '— | 1,000', '— | 77,000', '1,44,000 | 1,44,000']);
    // Net assets: 8,82,000 + 6,23,000 + 12,60,000 + 4,50,000 − 90,000. Profit: that + 38,72,000 − 64,73,500.
    expect(values(s)).toEqual({ diff: 17_000, gross: 1_489_500, net: 523_500, worth: 3_125_000 });
  });

  it('a non-integral branch abroad', () => {
    const s = deskSheet(unit(6), 7);
    expect(s.prompt.text).toMatch(/₹ 52,46,000[^]*₹ 25,23,000[^]*₹ 86\.00[^]*₹ 87\.50[^]*₹ 88\.50[^]*US\$ 17,000/);
    expect(cells(s)).toEqual(['36,000 | —', '4,000 | —', '15,000 | —', '90,000 | —', '17,000 | —', '5,000 | —', '29,000 | —', '16,000 | —', '5,000 | —', '— | 1,30,000', '— | 13,000', '— | 13,000', '— | 61,000', '2,17,000 | 2,17,000']);
    // Gross: 40,000 × 87.50 + 15,04,500 − 12,90,000. Net: less 26,000 × 87.50. Assets: 74,000 × 88.50.
    // Net assets of 48,000 × 88.50 = 42,48,000, against 52,46,000 + 14,39,500 − 25,23,000 = 41,62,500.
    expect(values(s)).toEqual({ reserve: 85_500, gross: 3_714_500, net: 1_439_500, balance: 4_162_500, sheet: 6_549_000 });
  });

  it('a rate that moves up gives a reserve in credit, and one that moves down a debit', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const s = deskSheet(unit(6), seed);
      const [first, , close] = [...s.prompt.text.matchAll(/₹ (\d\d\.\d\d)/g)].map((m) => Number(m[1])) as [number, number, number];
      const side = /a (credit|debit) balance$/.exec(s.checkpoints[0]!.label)?.[1] ?? '';
      expect(side, `seed ${seed}`).toBe(close > first ? 'credit' : 'debit');
      seen.add(side);
    }
    expect(seen.size).toBe(2);
  });
});
