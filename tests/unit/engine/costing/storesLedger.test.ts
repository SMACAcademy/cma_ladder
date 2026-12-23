import { describe, expect, it } from 'vitest';
import { storesLedger, type Movement } from '@/engine/costing/storesLedger';

const MOVES: Movement[] = [
  { kind: 'in', qty: 300, rate: 40 },
  { kind: 'in', qty: 200, rate: 45 },
  { kind: 'out', qty: 350 },
  { kind: 'in', qty: 50, rate: 40 },
  { kind: 'out', qty: 160 },
];

describe('stores ledger', () => {
  it('FIFO: oldest first, and a return waits its turn', () => {
    const l = storesLedger('fifo', MOVES);
    expect(l[2]).toEqual({ moved: [{ qty: 300, rate: 40 }, { qty: 50, rate: 45 }], amount: 14_250, balance: [{ qty: 150, rate: 45 }], balanceQty: 150, balanceValue: 6750 });
    expect(l[4]?.moved).toEqual([{ qty: 150, rate: 45 }, { qty: 10, rate: 40 }]);
    expect(l[4]?.balance).toEqual([{ qty: 40, rate: 40 }]);
  });
  it('LIFO: newest first', () => {
    const l = storesLedger('lifo', MOVES);
    expect(l[2]?.moved).toEqual([{ qty: 200, rate: 45 }, { qty: 150, rate: 40 }]);
    expect(l[4]?.balance).toEqual([{ qty: 40, rate: 40 }]);
  });
  it('weighted average: a new rate after each receipt, and none after an issue', () => {
    const l = storesLedger('average', MOVES);
    // (12,000 + 9,000) / 500 = 42; 150 x 42 + 50 x 40 = 8,300 / 200 = 41.5.
    expect(l.map((x) => x.balance[0]?.rate)).toEqual([40, 42, 42, 41.5, 41.5]);
    expect(l[4]).toMatchObject({ amount: 6640, balanceQty: 40, balanceValue: 1660 });
  });
  it('whatever the method, stock and issues share out all that came in', () => {
    for (const m of ['fifo', 'average', 'lifo'] as const) {
      const l = storesLedger(m, MOVES);
      const issued = (l[2]?.amount ?? 0) + (l[4]?.amount ?? 0);
      expect(issued + (l[4]?.balanceValue ?? 0)).toBeCloseTo(300 * 40 + 200 * 45 + 50 * 40, 9);
    }
  });
  it('goods sent back to the supplier leave at the price of their own receipt', () => {
    const back: Movement[] = [{ kind: 'in', qty: 100, rate: 30 }, { kind: 'in', qty: 100, rate: 40 }, { kind: 'back', qty: 20, rate: 40 }];
    expect(storesLedger('fifo', back)[2]?.balance).toEqual([{ qty: 100, rate: 30 }, { qty: 80, rate: 40 }]);
    expect(storesLedger('average', back)[2]?.balanceValue).toBeCloseTo(6200, 9);
  });
  it('refuses to issue more than is held', () => {
    expect(() => storesLedger('fifo', [{ kind: 'in', qty: 10, rate: 1 }, { kind: 'out', qty: 11 }])).toThrow(RangeError);
  });
});
