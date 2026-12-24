import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A56';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A56.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));

describe('the written questions of A56', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A56.d1', 'A56.d2', 'A56.d3']));
  deskSuite(units, { noAccounts: ['A56.d1', 'A56.d2', 'A56.d3'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the full claim', () => {
    const s = deskSheet(unit(1), 7);
    expect(cells(s)).toEqual(['18,20,000', '1,55,000', '1,75,000', '2,16,000', '78,000', '4,00,000 | 3,60,000', '7,10,000 | 2,05,000']);
    expect(s.prompt.text).toMatch(/for ₹ 4,00,500,[\s\S]*for ₹ 40,000 .*sales of ₹ 90,000\. .* by ₹ 2,400 /);
    // 5,46,000 on 18,20,000. Short 6,39,000 − 2,05,000. Tests 40,000, 27,000, 35,000. Needed 17,80,000 × 0.9 × 30%.
    expect(values(s)).toEqual({ rate: 30, short: 434_000, allowed: 27_000, gross: 154_800, claim: 129_000 });
  });

  it('quarterly returns', () => {
    const s = deskSheet(unit(2), 7);
    expect(cells(s)).toEqual(['4,00,000 | 4,32,000', '3,80,000 | 2,73,000', '5,20,000 | 3,68,000', '4,50,000 | Not yet known', '1,00,000 | 1,18,000', '2,00,000 | 87,000']);
    expect(s.prompt.text).toMatch(/for ₹ 3,46,500\.[\s\S]*₹ 2,20,000 .*₹ 2,17,500, .*₹ 7,500 /);
    // 5,00,000 became 5,50,000. Standard 4,80,000 × 1.1, sales 1,55,000 + 87,000. Needed 18,00,000 × 1.1 × 25%, cover 70%.
    expect(values(s)).toEqual({ trend: 10, standard: 528_000, short: 286_000, gross: 64_000, claim: 44_800 });
  });

  it('a year of net loss', () => {
    const s = deskSheet(unit(3), 7);
    expect(cells(s)).toEqual(['31,00,000', '85,000', '1,64,000', '2,76,000', '50,000', '60,000', '13,50,000', '6,55,000', '30,30,000', '8,500', '3,900', '4,500', '4,44,400']);
    expect(s.prompt.text).toMatch(/by 4 percentage points and to raise .* by 10%/);
    // 4,40,000 − 85,000 × 0.8 = 3,72,000, or 12%. Short 14,85,000 − 6,55,000. Needed 33,33,000 × 16%, cover five-sixths.
    expect(values(s)).toEqual({ profit: 372_000, rate: 16, short: 830_000, gross: 137_400, claim: 114_500 });
  });
});
