import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A58';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A58.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A58', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A58.d1', 'A58.d2', 'A58.d3', 'A58.d4', 'A58.d5', 'A58.d6']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('full repossession', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toMatch(/₹ 3,25,000 .*₹ 90,000 .* ₹ 1,13,500 .* ₹ 8,500 on repairs .* ₹ 1,59,000 in cash/);
    expect(s.conventions.join(' ')).toMatch(/rate is 10% a year.*depreciates at 20% a year/);
    // 2,35,000 + 23,500 − 1,13,500 = 1,45,000, + 14,500. Book 3,25,000 × 0.64. Resale 1,59,000 − 1,68,000.
    expect(values(s)).toEqual({ debt: 159_500, book: 208_000, loss: 48_500, resale: 9000 });
  });

  it('partial repossession', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/bought five like .* ₹ 80,000 for each .*₹ 80,000 was paid .* ₹ 1,38,400 .*took back two of/);
    expect(s.conventions.join(' ')).toMatch(/rate is 12% a year.*depreciates at 10% a year.*less 25% a year/);
    // 3,20,000 + 38,400 − 1,38,400 = 2,20,000, + 26,400. Two machines: 1,29,600 in the books, 90,000 agreed.
    expect(values(s)).toEqual({ debt: 246_400, agreed: 90_000, loss: 39_600, left: 156_400, kept: 194_400 });
  });

  it('debtors system', () => {
    const s = deskSheet(unit(3), 7);
    expect(cells(s)).toEqual(['63,000', '2,27,200', '14,000', '2,97,000', '4,97,000', '18,500', '62,000', '13,000']);
    expect(s.conventions[0]).toContain('cost plus 60%');
    // Sent 2,98,000 at cost. Fell due 4,96,000, of which 1,86,000 is profit.
    expect(values(s)).toEqual({ sent: 476_800, due: 496_000, stock: 208_000, profit: 167_500 });
  });

  it('stock and debtors system', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/₹ 7,500 was due .* ₹ 16,800 was not yet due\. They were valued at ₹ 8,500/);
    expect(cells(s)).toEqual(['45,000', '2,42,400', '21,000', '4,89,000', '4,72,000', '5,12,500', '17,000']);
    expect(s.conventions[0]).toContain('cost plus 20%');
    // Adjustment: 40,400 + 94,400 − 46,000 − 15,800.
    expect(values(s)).toEqual({ due: 516_000, stock: 276_000, loss: 15_800, profit: 73_000 });
  });

  it('instalment sale', () => {
    const s = deskSheet(unit(5), 7);
    expect(s.prompt.text).toMatch(/₹ 2,90,000, .* ₹ 4,10,000\. ₹ 1,10,000 .* ₹ 93,000, ₹ 88,500, ₹ 84,000 and ₹ 79,500, .*Interest is 12%/);
    // 6% of 3,00,000 and of 2,25,000 in the first year, of 1,50,000 and of 75,000 in the second.
    expect(values(s)).toEqual({ interest: 45_000, first: 31_500, later: 13_500, net: 150_000, profit: 151_500 });
  });

  it('final accounts method', () => {
    const s = deskSheet(unit(6), 7);
    expect(s.prompt.text).toMatch(/₹ 7,000 was due .* ₹ 15,000 was not yet due\. They were valued at ₹ 9,500/);
    expect(cells(s)).toEqual(['35,000', '2,13,000', '26,000', '4,97,000', '5,61,000', '11,500', '72,000', '40,000']);
    expect(s.conventions[0]).toContain('cost plus 50%');
    // Sent 4,60,000 at cost, 6,90,000 at price. 5,82,000 + 9,500 + 72,000 + 2,04,000 against 35,000 + 1,42,000 + 4,97,000 + 11,500 + 7,000.
    expect(values(s)).toEqual({ due: 582_000, stock: 306_000, cost: 204_000, profit: 175_000 });
  });
});
