import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A35';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[1]);

describe('the written questions of A35', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A35.d1', 'A35.d2', 'A35.d3', 'A35.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures. */
describe('worked by hand', () => {
  it('a bill renewed and retired', () => {
    const s = deskSheet(units[0]!, 11);
    expect(cells(s)).toEqual(['1,12,000', '1,08,000', '400', '60,400']);
    // 9% for 2 months; 48,000 at 15% for 3 months; 49,800 at 8% for 2 months.
    expect(values(s)).toEqual({ discount: 1620, interest: 1800, fresh: 49_800, rebate: 664, got: 49_136 });
  });

  it('two accommodation bills', () => {
    const s = deskSheet(units[1]!, 11);
    expect(cells(s)).toEqual(['72,000', '70,920', '1,08,000', '1,05,600']);
    // Shared 2 : 1, 30 paise in the rupee: 70,920 ÷ 3; (1,05,600 − 72,000) × 2 ÷ 3; 1,08,000 × 2 ÷ 3.
    expect(values(s)).toEqual({ sent1: 23_640, sent2: 22_400, owed: 72_000, paid: 21_600, lost: 50_400 });
  });

  it('the bills of a year', () => {
    const s = deskSheet(units[2]!, 11);
    expect(cells(s)).toEqual(['50,000', '1,71,000', '8,35,000', '2,30,000', '4,25,000', '1,31,000', '85,000', '69,000', '74,000', '47,000', '15,000', '5,000', '7,000', '850', '1,53,000']);
    expect(values(s)).toEqual({ inHand: 4_75_000 - 3_59_000, withBank: 15_000, assets: 1_31_000, back: 27_850, owed: 10_33_850 - 6_55_000, running: 2_16_000 - 1_73_000 });
  });

  it('an acceptor fails', () => {
    const s = deskSheet(units[3]!, 11);
    expect(cells(s)).toEqual(['13,000', '33,000', '34,000', '12,000', '140', '100', '3,000']);
    // 92,240 − 3,000, at 25 paise in the rupee.
    expect(values(s)).toEqual({ claim: 89_240, paid: 22_310, lost: 66_930, cash: 67_240 - 22_310 });
  });
});
