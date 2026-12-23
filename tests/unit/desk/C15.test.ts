import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C15';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `C15.d${n}`)!;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables ?? []).flatMap((t) => t.rows).map((r) => r.slice(1).join(' | '));
const read = (x: string | undefined) => Number((x ?? '').replace(/[*,]/g, ''));

describe('the written questions of C15', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['C15.d1', 'C15.d2', 'C15.d3']));
  deskSuite(units, { noAccounts: ['C15.d2'] });

  it('trial balances agree, and the journal has a credit for every debit', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const trial = deskSheet(unit(1), seed).answer.at(-1)?.tables?.[0]?.rows ?? [];
      const add = (rows: string[][], i: number) => rows.reduce((a, r) => a + read(r[i]), 0);
      expect(add(trial.slice(0, -1), 1)).toBe(read(trial.at(-1)?.[1]));
      expect(add(trial.slice(0, -1), 2)).toBe(read(trial.at(-1)?.[1]));
      const lines = deskSheet(unit(2), seed).answer[0]?.tables?.[0]?.rows ?? [];
      expect(add(lines, 1)).toBe(add(lines, 2));
    }
  });
});

/** One question of each kind worked by hand from its printed figures, which are repeated in the first lines. */
describe('worked by hand', () => {
  it('the control accounts', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['30,500', '14,500', '36,000', '82,000', '3,500', '69,000', '9,000', '46,000', '18,000', '12,300', '20,000', '1,48,300', '1,46,800', '1,91,000']);
    expect(s.conventions[0]).toContain('80%');
    // Overheads 39,300 against 36,800. Stores 1,12,500 − 81,500. Work in progress 1,66,300 − 1,48,300.
    // Profit 1,91,000 − 1,66,800 − 2,500. Stocks 31,000 + 18,000 + 37,500 = 86,500.
    expect(values(s)).toEqual({ stores: 31000, gap: 2500, wip: 18000, profit: 21700, gla: 86500 });
  });

  it('the journal', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 83,000', '₹ 6,000', '₹ 1,19,500', '₹ 4,500', '₹ 85,500', '₹ 25,500', '₹ 9,500', '₹ 3,500', '1,050', '₹ 50', '₹ 6,100', '₹ 1,400']);
    expect(values(s)).toEqual({ wages: 124000, absorbed: 52500, wip: 6000 + 85500 + 52500, abnormal: 4700, loss: 3500 + 4700 });
  });

  it('the incomplete records', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['28,000 | 18,500', '15,500 | 35,000', '30,000 | 17,500', '₹ 4,00,000', '10%', '₹ 56,000', '50%', '₹ 6,000', '₹ 5,500']);
    // Forward again: stores 28,000 + 2,79,500 + 5,500 − 2,88,500 − 6,000 = 18,500; work in progress
    // 15,500 + 2,88,500 − 5,500 + 56,000 + 28,000 − 3,47,500 = 35,000; finished 30,000 + 3,47,500 − 3,60,000 = 17,500.
    expect(values(s)).toEqual({ cost: 360000, done: 347500, absorbed: 28000, material: 288500, bought: 279500 });
  });
});
