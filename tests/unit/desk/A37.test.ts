import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A37';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[1]);

describe('the written questions of A37', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A37.d1', 'A37.d2', 'A37.d3', 'A37.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures. */
describe('worked by hand', () => {
  it('a contract with separate books', () => {
    const s = deskSheet(units[0]!, 11);
    expect(cells(s)).toEqual(['2,05,000', '2,00,000', '20,000', '11,000', '2,00,000', '1,15,000', '40,000', '15,000', '5,05,000', '75,000', '71,000', '16,000']);
    // 5,21,000 − 4,05,000, shared 3 : 1.
    expect(values(s)).toEqual({ fall: 4000, profit: 1_16_000, dueA: 2_05_000 + 20_000 + 87_000 - 71_000, dueB: 2_00_000 + 11_000 + 15_000 + 29_000 - 16_000, bank: 8_35_000 });
  });

  it('own dealings with a bill, interest and commission', () => {
    const s = deskSheet(units[1]!, 11);
    expect(cells(s)).toEqual(['2,20,000', '8,000', '1,10,000', '1,700', '5,500', '2,30,000', '55,000', '3,000', '10,000']);
    // 2,95,000 − 2,58,400, shared 5 : 3. The cheque: 2,85,000 − 5,500 − 3,000 − 11,400 − 1,10,000 − 13,725.
    expect(values(s)).toEqual({ interest: 8800, fee: 11_400, profit: 36_600, share: 22_875, due: 1_41_375 });
  });

  it('an agent sells for the venture', () => {
    const s = deskSheet(units[2]!, 11);
    expect(cells(s)).toEqual(['2,10,000', '10,000', '1,45,000', '7,000', '45,000', '4,70,000', '11,000', '2,60,000']);
    expect(values(s)).toEqual({ fee: 23_500, profit: 4_70_000 - 4_06_500, bill: 1_75_500, due: 45_000 + 1_75_500 - 1_52_000 - 15_875 });
  });

  it('a venture over two years', () => {
    const s = deskSheet(units[3]!, 11);
    expect(cells(s)).toEqual(['200', '620', '2,400', '150', '790', '6,500', '750', '1,000']);
    // 150 × (790 − 632) − 6,500 and 50 × (750 − 632) − 1,000, shared equally.
    expect(values(s)).toEqual({ stock: 31_600, p1: 17_200, down: 15_800, p2: 4900, pay2: 18_250 });
  });
});
