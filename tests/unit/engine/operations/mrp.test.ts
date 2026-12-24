import { describe, expect, it } from 'vitest';
import { byLevel, lotCost, planItem, requirements, totalLead, type Tree } from '@/engine/operations/mrp';

const tree: Tree = {
  trolley: [{ part: 'frame', per: 1 }, { part: 'axle set', per: 2 }, { part: 'bolt', per: 6 }],
  'axle set': [{ part: 'wheel', per: 2 }, { part: 'bolt', per: 4 }],
};

describe('material requirements planning', () => {
  it('lot for lot: stock is used first, and orders go out a lead time earlier', () => {
    const p = planItem({ gross: [0, 40, 60, 0, 50], scheduled: [30, 0, 0, 0, 0], onHand: 20, lead: 2 });
    expect(p.net).toEqual([0, 0, 50, 0, 50]);
    expect(p.receipts).toEqual([0, 0, 50, 0, 50]);
    expect(p.releases).toEqual([50, 0, 50, 0, 0]);
    expect(p.stock).toEqual([50, 10, 0, 0, 0]);
    expect(p.late).toBe(0);
  });

  it('lots of a fixed size leave stock, and safety stock is never touched', () => {
    const p = planItem({ gross: [30, 30, 30, 30], onHand: 50, safety: 10, lead: 1, lot: 80 });
    expect(p.net).toEqual([0, 20, 0, 0]);
    expect(p.receipts).toEqual([0, 80, 0, 0]);
    expect(p.stock).toEqual([20, 70, 40, 10]);
    expect(p.releases).toEqual([80, 0, 0, 0]);
    expect(Math.min(...p.stock)).toBeGreaterThanOrEqual(10);
  });

  it('a need inside the lead time is reported as late', () => {
    expect(planItem({ gross: [25, 0], onHand: 5, lead: 1 }).late).toBe(20);
  });

  it('stock is taken off level by level, and a part used at two levels is added up once', () => {
    expect(byLevel(tree, 'trolley').at(-1)).toMatch(/wheel|bolt/);
    const r = requirements(tree, 'trolley', 100, { trolley: 10, 'axle set': 30, wheel: 50, bolt: 200 });
    expect(r['axle set']).toEqual({ gross: 180, net: 150 });
    expect(r.wheel).toEqual({ gross: 300, net: 250 });
    expect(r.bolt).toEqual({ gross: 90 * 6 + 150 * 4, net: 940 });
    expect(r.frame).toEqual({ gross: 90, net: 90 });
  });

  it('the longest way through the tree sets the total lead time', () => {
    expect(totalLead(tree, { trolley: 1, frame: 4, 'axle set': 2, wheel: 3, bolt: 1 }, 'trolley')).toBe(6);
  });

  it('cost of lots', () => {
    expect(lotCost([40, 30, 20], [40, 30, 20], 500, 2)).toEqual({ setUps: 3, held: 0, total: 1500 });
    expect(lotCost([40, 30, 20], [90, 0, 0], 500, 2)).toEqual({ setUps: 1, held: 70, total: 640 });
  });
});
