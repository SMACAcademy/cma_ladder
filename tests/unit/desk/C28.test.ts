import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C28';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C28.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('budgets add up', () => {
  it('purchases: the maker has a name that fits any product', () => sweep(unit(1), (s) => {
    expect(s.prompt.text).not.toMatch(/^\S+ (Oils|Foods|Soaps|Paints|Coatings|Chemicals|Extracts|Polymers)/);
  }));

  it('purchases: usage, stocks and cost', () => sweep(unit(1), (s) => {
    for (const col of [1, 2]) {
      const v = (l: RegExp) => line(s, /^Material purchase budget/, l, col);
      expect(v(/^For .*: .* × \d+ and/)).toBeGreaterThan(0);
      expect(v(/^Material to be used/) + v(/^Add: Stock/) - v(/^Less: Stock/)).toBe(v(/^Material to be bought/));
      expect(v(/^Material to be bought/) * v(/^Price/)).toBe(v(/^Cost of purchases/));
      const p = (l: RegExp) => line(s, /^Production budget/, l, col);
      expect(p(/^Units to be sold/) + p(/^Add/) - p(/^Less/)).toBe(p(/^Units to be made/));
    }
  }));

  it('labour: overtime follows a slack first month, and three months make the total', () => sweep(unit(2), (s) => {
    const over = [1, 2, 3].map((c) => line(s, /hours$/, /^Overtime/, c));
    expect(over[0]).toBe(0);
    expect(over[1]! + over[2]!).toBeGreaterThan(0);
    expect(line(s, /hours$/, /^Idle/, 1)).toBeGreaterThan(0);
    const wages = [1, 2, 3, 4].map((c) => line(s, /wages/, /^Wages/, c));
    expect(wages[0]! + wages[1]! + wages[2]!).toBe(wages[3]);
    for (const c of [1, 2]) expect(line(s, /^Production budget/, /^Add: Closing/, c)).toBe(line(s, /^Production budget/, /^Less: Opening/, c + 1));
  }));

  it('cash: each closing balance opens the next month, and the lines make the totals', () => sweep(unit(3), (s) => {
    for (const c of [1, 2, 3]) {
      const v = (l: RegExp) => line(s, /^Cash budget/, l, c);
      expect(v(/^Cash sales/) + v(/^Collected/) + v(/^Sale of/)).toBe(v(/^Total receipts/));
      expect(v(/^Paid to/) + v(/^Wages/) + v(/^Overheads/) + v(/^New machine/) + v(/^Income tax/)).toBe(v(/^Total payments/));
      expect(v(/^Opening/) + v(/^Total receipts/) - v(/^Total payments/)).toBe(v(/^Closing/));
      if (c < 3) expect(line(s, /^Cash budget/, /^Opening/, c + 1)).toBe(v(/^Closing/));
    }
  }));

  it('overdraft: the least balance is kept, and the debt is the sum of what was drawn', () => sweep(unit(4), (s) => {
    const least = Number(/at least ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
    const table = s.answer.flatMap((p) => p.tables ?? []).find((t) => /^Cash budget/.test(t.caption ?? ''))!;
    const read = (l: RegExp) => table.rows.find((r) => l.test(r[0]!.replace(/\*/g, '')))!.slice(1).map((c) => (/\(/.test(c) ? -1 : 1) * Number(c.replace('Nil', '0').replace(/[^\d]/g, '')));
    const [before, drawn, close, owed] = [/^Balance before/, /^Overdraft drawn/, /^Closing/, /^Overdraft owed/].map(read) as [number[], number[], number[], number[]];
    let debt = 0;
    for (const i of [0, 1, 2]) {
      debt += drawn[i]!;
      expect(before[i]! + drawn[i]!).toBe(close[i]);
      expect(owed[i]).toBe(debt);
      expect(debt > 0 ? close[i] : least).toBe(least);
    }
    expect(debt).toBe(0);
    expect(close[2]).toBeGreaterThan(least);
  }));
});

it('theory: all six items and both second parts come up', () => {
  const [items, parts] = [new Set<string>(), new Set<string>()];
  sweep(unit(5), (s) => {
    s.answer[0]!.text.split('\n').slice(1).forEach((l) => items.add(/\*\*(\w+)/.exec(l)![1]!));
    parts.add(/\(b\) (.*)\*\*/.exec(s.answer[1]!.text)![1]!);
  });
  expect([items.size, parts.size]).toEqual([6, 2]);
});

describe('worked by hand from the printed figures', () => {
  it('purchases for two products', () => {
    const s = deskSheet(unit(1), 5);
    expect(cells(s).slice(0, 5)).toEqual(['4,800 | 4,600', '1,200 | 600', '700 | 700', '6 kg | 7 kg', '2 kg | 1 kg']);
    expect(s.prompt.tables![1]!.rows.map((r) => r.slice(1).join(' | '))).toEqual(['2,300 | 2,800', '1,000 | 1,200', '₹ 44 | ₹ 81']);
    // Stock of trunks falls 500, of cots rises 100. Metal 4,300 x 6 + 4,700 x 7 = 58,700, less 1,300 from store = 57,400; paint 13,300 - 1,600 = 11,700.
    expect(values(s)).toEqual({ made1: 4300, made2: 4700, used: 58_700, buy: 57_400, total: 57_400 * 44 + 11_700 * 81 });
  });

  it('labour: hours above what the workers are paid for', () => {
    const s = deskSheet(unit(2), 5);
    expect(cells(s)).toEqual(['2,800', '3,000', '2,800', '5,800']);
    expect(s.prompt.text).toMatch(/equal to 20% .* takes 4 standard hours.* has 63 workers.*for 200 hours a month at ₹ 120/s);
    // 2,240 + 600 = 2,840; 2,240 + 1,160 = 3,400 units. 13,600 hours less 12,600 paid. 37,800 x 120 = 45,36,000, and 1,000 x 180.
    expect(values(s)).toEqual({ first: 2840, third: 3400, normal: 12_600, overtime: 1000, total: 4_716_000 });
  });

  it('cash budget: change over the quarter from totals', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual([
      '3,40,000 | 2,10,000 | 71,000 | 42,000', '2,60,000 | 1,10,000 | 71,000 | 69,000', '2,20,000 | 1,30,000 | 56,000 | 62,000', '2,50,000 | 1,60,000 | 62,000 | 59,000', '3,30,000 | 1,50,000 | 46,000 | 48,000',
    ]);
    // In: 25% of 8,00,000 + 75% of 8,20,000 + 15,000 = 8,30,000. Out: steel 4,00,000; wages 1,76,500; overheads 1,69,000 - 21,000; machine 1,20,000; tax 30,000 = 8,74,500.
    expect(55_000 + 830_000 - 874_500).toBe(10_500);
    expect(values(s)).toEqual({ receipts: 310_000, wages: 59_000, payments: 361_000, close1: 136_500, close2: 48_000, close3: 10_500 });
  });

  it('overdraft: what is missing over two months together', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['5,50,000 | Not needed', '5,90,000 | Not needed', '5,00,000 | 5,66,000', '5,10,000 | 5,47,000', '2,70,000 | 2,67,000']);
    expect(s.prompt.text).toMatch(/40% of a month.*discount of 4%.*50% in the next month and for 8%.*₹ 55,000 on 1 October.*at least ₹ 40,000/s);
    // October 1,92,000 + 2,95,000 + 44,000; November 1,95,840 + 2,50,000 + 47,200; December 1,03,680 + 2,55,000 + 40,000.
    // To November: 55,000 + 10,24,040 - 11,13,000 = -33,960, so 73,960 to reach 40,000. December: -33,960 + 3,98,680 - 2,67,000 = 97,720.
    expect(values(s)).toEqual({ first: 531_000, second: 493_040, owed1: 20_000, owed2: 73_960, close: 97_720 });
  });
});
