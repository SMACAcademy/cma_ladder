import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P08/C20';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number): DeskUnit => units.find((u) => u.id === `C20.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

deskSuite(units, { theory: ['C20.d5'], noAccounts: ['C20.d1', 'C20.d2', 'C20.d3'] });

it('numbers its units in order', () => {
  expect(units.map((u) => u.id)).toEqual([1, 2, 3, 4, 5].map((n) => `C20.d${n}`));
});

/** One question of each kind worked by hand; the first lines repeat the printed figures. */
describe('joint products worked by hand', () => {
  it('net realisable value and what to process', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['2,600 | 6,100 | 3,200', '₹ 37 | ₹ 29 | ₹ 60', '₹ 51 | ₹ 37 | ₹ 69', '₹ 41,600 | ₹ 24,400 | ₹ 12,800']);
    expect(s.prompt.text).toContain('joint cost of the year was ₹ 4,00,240');
    // Net: 91,000 + 2,01,300 + 2,08,000 = 5,00,300; joint cost is 80% of it.
    // Extra sales 36,400, 48,800, 28,800: the first is 5,200 short of its cost.
    expect(values(s)).toEqual({ nrv: 500300, shareA: 72800, shareB: 161040, all: 100060, lost: 5200, best: 105260 });
    expect(s.answer.at(-1)?.text).toContain('Sell Rose Oil at split-off');
  });

  it('by-products by reverse cost, with an offer', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 2,94,000 | ₹ 58,000 | ₹ 23,000', '₹ 19,000 | ₹ 17,500 | ₹ 6,000', 'To be found | 10% | 15%']);
    for (const x of ['joint cost was ₹ 1,48,000', '10% of sales', 'offers ₹ 16,700']) expect(s.prompt.text).toContain(x);
    // 58,000 − 5,800 − 5,800 − 17,500; 23,000 − 3,450 − 2,300 − 6,000; 1,48,000 − 40,150.
    // 2,94,000 − 29,400 − 19,000 − 1,07,850 = 1,37,750. Offer 16,700 against 14,700.
    expect(values(s)).toEqual({ shareB: 28900, shareC: 11250, shareA: 107850, profitA: 137750, total: 147000, better: 2000 });
    expect(s.answer.at(-1)?.text).toContain('**accept**');
  });

  it('one cost on three bases', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['1,900 | 3,500', '₹ 140 | ₹ 57', '₹ 54,000 | ₹ 36,000']);
    expect(s.prompt.text).toContain('joint cost of ₹ 2,59,125');
    // Sales 2,66,000 + 1,99,500 = 4,65,500; less 90,000 = 3,75,500; less joint cost = 1,16,375, which is 25%.
    // 2,59,125 ÷ 5,400 = 47.986 x 1,900 = 91,174. x 2,12,000 ÷ 3,75,500 = 1,46,297. 1,99,500 − 54,000 = 1,45,500.
    expect(values(s)).toEqual({ total: 116375, q: 91174, nrv: 375500, n: 146297, m: 145500 });
  });

  it('accounts of a joint process with a by-product', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s)).toEqual(['₹ 2,78,200', '₹ 85,000', '₹ 64,000', '₹ 68', '₹ 32', '₹ 27,500', '₹ 18,100']);
    for (const x of ['6,000 kg of Light Oil', '3,000 kg of Heavy Oil', '1,500 kg of a by-product', 'sold at ₹ 17', 'packing at ₹ 1 a kg']) expect(s.prompt.text).toContain(x);
    // 1,500 x 16 = 24,000. 4,27,200 − 24,000 = 4,03,200 over 4,08,000 : 96,000, which is 80%.
    // 3,26,400 + 27,500 + 18,100 = 3,72,000 ÷ 6,000 = 62.
    expect(values(s)).toEqual({ nrvBy: 24000, toShare: 403200, shareA: 326400, shareB: 76800, costA: 372000, unitA: 62 });
  });

  it('three bases: the product the manager would stop is the one with the lowest profit by quantity', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const rows = deskSheet(unit(3), seed).answer[1]!.tables![0]!.rows;
      const money = (x: string) => (x.startsWith('(') ? -1 : 1) * Number(x.replace(/[(),]/g, ''));
      expect(money(rows[1]![2]!)).toBeLessThan(money(rows[1]![1]!));
    }
  });

  it('theory: asks for two different bases each time and explains both', () => {
    const asked = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const m = /\(i\) ([\w -]+?) and \(ii\) ([\w -]+?)\. \(2 marks\)/.exec(deskSheet(unit(5), seed).prompt.text)!;
      expect(m[1]).not.toBe(m[2]);
      asked.add(m[1]!).add(m[2]!);
    }
    expect(asked.size).toBe(4);
  });
});
