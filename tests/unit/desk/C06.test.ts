import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C06';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

describe('the written questions of C06', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C06.d1', 'C06.d2', 'C06.d3', 'C06.d4']));
  deskSuite(units, { noAccounts: units.map((u) => u.id) });
});

const unit = (n: number) => units.find((u) => u.id === `C06.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the cost sheet', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toMatch(/₹ 7,000 for March.*70% of the rent and 40% of the salaries/);
    expect(cells(s)).toEqual(['4,05,000', '8,000', '6,000', '1,70,000', '13,000', '38,000', '35,000', '1,20,000', '28,000', '2,000', '56,000', '18,000', '27,000', '9,75,000', '56,000 | 35,000', '21,000 | 27,000', '36,000 | 54,000']);
    // 56 + 405 − 8 + 6 − 35 = 424; + 177 + 13 = 614. 38 + 24.5 + 48 + 28 − 2 = 136.5. 614 + 136.5 − 6 = 744.5.
    // 744.5 + 10.5 + 72 − 18 = 809; 975 − 809 − 56 = 110.
    expect(values(s)).toEqual({ consumed: 424000, prime: 614000, factory: 136500, works: 744500, sold: 809000, profit: 110000 });
  });

  it('the tender', () => {
    const s = deskSheet(unit(2), 11);
    expect(s.prompt.text).toMatch(/10% higher.*[\s\S]*offers ₹ 1,80,000/);
    expect(cells(s)).toEqual(['3,35,000', '1,90,000', '95,000', '93,000', '35,650', '9,98,200', '42,500', '48,000', '7,500']);
    // 95/190 = 50%, now 55%. 98,000 + 26,400 = 1,24,400; × 1.15 = 1,43,060; × 1.05 = 1,50,213; ÷ 0.75 = 2,00,284.
    expect(values(s)).toEqual({ rate: 55, works: 124400, production: 143060, cost: 150213, price: 200284, left: 29787 });
  });

  it('the estimate for next year', () => {
    const s = deskSheet(unit(3), 11);
    expect([...s.prompt.text.matchAll(/(\d+)%/g)].map((m) => m[1])).toEqual(['25', '20', '20', '10', '25', '10']);
    expect(cells(s)).toEqual(['4,500', '₹ 3,51,000', '₹ 1,89,000', '₹ 90,000', '₹ 2,16,700', '₹ 9,96,000']);
    // Per unit 78, 42 and 20 now; 93.60, 42 × 1.2 ÷ 1.25 = 40.32 and 22 next year, for 5,625 units. Fixed 2,36,700.
    expect(values(s)).toEqual({ m: 526500, w: 226800, v: 123750, cost: 1113750, profit: 123750, price: 220 });
  });

  it('the fire', () => {
    const s = deskSheet(unit(4), 11);
    expect(s.prompt.text).toMatch(/₹ 7,500 was saved[\s\S]*50% of direct wages.*10% of works cost.*15% of sales/);
    expect(cells(s)).toEqual(['5,40,000', '21,500', '29,000', '26,000', '1,18,000', '39,000', '1,96,000', '9,000']);
    // Down the sheet: 2,18,000 + 1,77,000 = 3,95,000; × 1.1 = 4,34,500; + 3,000 = 4,37,500; + 21,500 = 4,59,000 = 85% of 5,40,000.
    expect(values(s)).toEqual({ cost: 459000, sold: 437500, production: 434500, works: 395000, consumed: 218000, claim: 18500 });
  });
});
