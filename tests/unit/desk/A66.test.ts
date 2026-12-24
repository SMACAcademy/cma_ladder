import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A66';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A66.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A66', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A66.d1', 'A66.d2', 'A66.d3', 'A66.d4', 'A66.d5']));
  deskSuite(units, { theory: ['A66.d5'], noAccounts: ['A66.d1', 'A66.d2', 'A66.d3', 'A66.d4'] });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('partly paid shares and a bonus', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.text).toMatch(/55,000 equity shares .* 25,000 equity shares .* ₹ 6 has been called[^]*one fully paid bonus share for every four/);
    expect(s.prompt.tables![0]!.rows.map((r) => r[1])).toEqual(['2,30,000', '70,000', '90,000', '80,000']);
    // Call 25,000 × 4. Bonus 80,000 ÷ 4 × 10, of which 1,60,000 comes from the first two reserves.
    expect(values(s)).toEqual({ call: 100_000, need: 200_000, fromGr: 40_000, left: 90_000, capital: 1_000_000 });
  });

  it('value of a right', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toMatch(/sell at ₹ 107 each .* one new share for every two held, at ₹ 80 each\.\n\n\w+ holds 200 shares/);
    // (214 + 80) ÷ 3 = 98.
    expect(values(s)).toEqual({ ex: 98, right: 18, sale: 1800, nothing: 1800 });
  });

  it('sweat equity shares', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toMatch(/issued 55,000 sweat .* ₹ 6 a share in cash\. .* was ₹ 80\.[^]*valuer put at ₹ 25,60,000\..* over 8 years/);
    // 44,00,000 − 3,30,000 − 25,60,000 = 15,10,000; one eighth of the asset is 3,20,000.
    expect(values(s)).toEqual({ value: 4_400_000, expense: 1_510_000, premium: 3_850_000, charge: 1_830_000 });
  });

  it('rights issue, then bonus', () => {
    const s = deskSheet(unit(4), 7);
    expect(s.prompt.text).toMatch(/had 1,40,000 equity shares[^]*two new shares for every five held, at ₹ 13 a share.* were ₹ 7,000[^]*one fully paid bonus share for every four/);
    expect(s.prompt.tables![0]!.rows.map((r) => r[1])).toEqual(['2,70,000', '2,50,000']);
    expect(values(s)).toEqual({ cash: 728_000, spMid: 431_000, need: 490_000, left: 191_000, capital: 2_450_000 });
  });
});
