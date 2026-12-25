import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A72';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units[n - 1]!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A72', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A72.d1', 'A72.d2', 'A72.d3', 'A72.d4']));
  it('has one full question', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]));
  deskSuite(units, { theory: ['A72.d4'], noAccounts: ['A72.d1', 'A72.d2'] });

  it('joint underwriters: worked by hand at seed 7', () => {
    const s = deskSheet(unit(1), 7);
    expect(s.prompt.tables?.[0]?.rows.map((r) => r.slice(1))).toEqual([['78,000', '38,000'], ['26,000', '27,000'], ['26,000', '11,500']]);
    // 85,500 − 76,500 = 9,000 shared 3 : 1 : 1. 26,000 − 27,000 − 1,800 = −2,800, passed on 3 : 1.
    expect(values(s)).toEqual({ pool: 9000, excess: 2800, a: 34_600 - 2100, b: 12_700 - 700, fees: 130_000 * 2.5, net: 32_500 * 125 - 195_000 + 12_000 * 125 - 65_000 });
  });

  it('firm shares: worked by hand at seed 7', () => {
    const s = deskSheet(unit(2), 7);
    expect(s.prompt.text).toContain('46,500 shares in all');
    expect(values(s)).toEqual({ one: 4500, first: 40_000 - 15_500 - 5500 - 2250 + 5500, two: 12_000, second: 40_000 - 15_500 - 6000 + 5500, total: 33_500 + 7500 });
  });

  it('a part underwritten: worked by hand at seed 7', () => {
    const s = deskSheet(unit(3), 7);
    expect(s.prompt.text).toContain('underwrote 70% of the issue');
    expect(values(s)).toEqual({ contract: 53_000, total: 59_000, left: 20_000, fee: 126_000, cash: 885_000 - 126_000, kept: 220_000 * 5 - 126_000 });
  });
});
