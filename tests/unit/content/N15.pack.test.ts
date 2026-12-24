import { describe, expect, it } from 'vitest';
import { DAYS, FREE, HELD, P, ROWS, SADDLE, pack, withDays } from '@/content/N/N15.pack';
import { kindOf, quadAt, slopesAt, testFigure } from '@/engine/operations/optimum';
import { templates } from '@/generators/N/N15';
import { packSuite } from './C01.suite';

/** The best plan in halves of a piece, by trying all of them. */
const tried = (value: (x: number, y: number) => number, fits: (x: number, y: number) => boolean) => {
  let best = { x: 0, y: 0, v: -Infinity };
  for (let x = 0; x <= 60; x += 0.5) for (let y = 0; y <= 60; y += 0.5) if (fits(x, y) && value(x, y) > best.v) best = { x, y, v: value(x, y) };
  return best;
};
const profit = (x: number, y: number) => 80 * x + 70 * y - x * x - x * y - y * y;

describe('N15 topic pack', () => {
  packSuite(pack, templates, 20);

  it('sofas and beds: the best plan with and without the limit, by trying all plans', () => {
    expect(tried(profit, () => true)).toEqual({ ...FREE, v: 1900 });
    expect(slopesAt(P, FREE)).toEqual([0, 0]);
    expect([testFigure(P), kindOf(P)]).toEqual([3, 'top']);
    expect(tried(profit, (x, y) => x + y <= DAYS)).toEqual({ x: 25, y: 15, v: 1825 });
    expect(HELD).toEqual({ x: 25, y: 15, worth: 15 });
    expect([profit(26, 14), profit(24, 16), profit(40, 35)]).toEqual([1824, 1824, 1425]);
  });

  it('days: each row of the table by trying, and four days at ₹ 900 as the best number', () => {
    for (const r of ROWS) expect(tried(profit, (x, y) => x + y <= r.m)).toEqual({ x: r.x, y: r.y, v: r.profit });
    expect(ROWS.map((r) => r.worth)).toEqual([15, 13.5, 9, 0]);
    const gain = (n: number) => withDays(40 + n).profit - 1825 - 9 * n;
    const all = Array.from({ length: 11 }, (_, n) => gain(n));
    expect(all.indexOf(Math.max(...all))).toBe(4);
    expect([gain(4), gain(10)]).toEqual([12, -15]);
  });

  it('the saddle: one good alone brings more than the level point', () => {
    expect(slopesAt(SADDLE, { x: 10, y: 10 })).toEqual([0, 0]);
    expect([testFigure(SADDLE), kindOf(SADDLE)]).toEqual([-12, 'saddle']);
    expect([quadAt(SADDLE, { x: 10, y: 10 }), quadAt(SADDLE, { x: 20, y: 0 })]).toEqual([600, 800]);
  });
});
