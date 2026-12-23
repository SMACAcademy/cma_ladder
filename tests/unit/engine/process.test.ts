import { describe, expect, it } from 'vitest';
import { equivalentUnits, evaluate, inputFor, interProcessStage, normalLossUnits, processResult, stockLayers, totalOf, transferProfit } from '@/engine/costing/process';

describe('losses in one process', () => {
  // 2,000 units and Rs 58,000 in all; 10% normal loss sold at Rs 20: (58,000 - 4,000) / 1,800 = 30.
  const base = { input: 2000, cost: 58_000, normalLoss: normalLossUnits(2000, 10), scrap: 20 };

  it('values an abnormal loss at the cost of a good unit', () => {
    const r = processResult({ ...base, output: 1750 });
    expect(r).toEqual({ normalScrap: 4000, expectedOutput: 1800, unitCost: 30, outputValue: 52_500, abnormalLoss: 50, abnormalGain: 0, abnormalValue: 1500, abnormalNet: 500, scrapReceived: 5000 });
    expect(r.normalScrap + r.outputValue + r.abnormalValue).toBe(58_000);
  });

  it('values an abnormal gain the same way, with the same rate', () => {
    const r = processResult({ ...base, output: 1840 });
    expect(r).toMatchObject({ unitCost: 30, outputValue: 55_200, abnormalLoss: 0, abnormalGain: 40, abnormalValue: 1200, abnormalNet: 400, scrapReceived: 3200 });
    expect(r.normalScrap + r.outputValue).toBe(58_000 + r.abnormalValue);
  });

  it('shows neither when the loss is just as expected', () => {
    expect(processResult({ ...base, output: 1800 })).toMatchObject({ abnormalLoss: 0, abnormalGain: 0, abnormalValue: 0, abnormalNet: 0 });
  });

  it('works back from output through several processes', () => {
    expect(inputFor(7200, [10, 20])).toBeCloseTo(10_000, 9);
    expect(inputFor(500, [])).toBe(500);
  });

  it('refuses figures that make no sense', () => {
    expect(() => processResult({ ...base, output: 2100 })).toThrow(RangeError);
    expect(() => processResult({ ...base, normalLoss: 2000, output: 0 })).toThrow(RangeError);
    expect(() => normalLossUnits(100, 120)).toThrow(RangeError);
    expect(() => inputFor(100, [100])).toThrow(RangeError);
    expect(() => processResult({ ...base, cost: NaN, output: 1800 })).toThrow(RangeError);
  });
});

describe('equivalent units', () => {
  const elements = ['material', 'conversion'] as const;

  it('no opening stock, with a normal and an abnormal loss', () => {
    // 5,000 in; 4,200 finished; 500 left at 100% and 40%; normal loss 250, so 50 abnormal at 100% and 60%.
    const s = equivalentUnits({ elements, method: 'fifo', introduced: 5000, completed: 4200, closing: { units: 500, done: { material: 100, conversion: 40 } }, normalLoss: 250, lossDone: { material: 100, conversion: 60 } });
    expect(s.openingFinished).toBeNull();
    expect(s.abnormalLoss).toEqual({ units: 50, equivalent: { material: 50, conversion: 30 } });
    expect(s.total).toEqual({ material: 4750, conversion: 4430 });
    const v = evaluate({ elements, method: 'fifo' }, s, { material: 47_500, conversion: 22_150 });
    expect(v).toMatchObject({ rates: { material: 10, conversion: 5 }, unitCost: 15, completed: 63_000, abnormalLoss: 650, closing: 6000 });
    expect(v.completed + v.abnormalLoss + v.closing).toBe(47_500 + 22_150);
  });

  // 400 units open (material complete, conversion 25%), 2,000 introduced, 2,100 finished, 300 left (100%, 50%).
  const stocks = { elements, opening: { units: 400, done: { material: 100, conversion: 25 } }, introduced: 2000, completed: 2100, closing: { units: 300, done: { material: 100, conversion: 50 } } };

  it('FIFO counts only the work of this period', () => {
    const s = equivalentUnits({ ...stocks, method: 'fifo' });
    expect(s.openingFinished).toEqual({ units: 400, equivalent: { material: 0, conversion: 300 } });
    expect(s.completed.units).toBe(1700);
    expect(s.total).toEqual({ material: 2000, conversion: 2150 });
    const v = evaluate({ elements, method: 'fifo' }, s, { material: 24_000, conversion: 17_200 }, { material: 4400, conversion: 700 });
    expect(v).toMatchObject({ rates: { material: 12, conversion: 8 }, openingFinished: 2400, completed: 5100 + 2400 + 34_000, closing: 4800 });
    expect(v.completed + v.closing).toBe(24_000 + 17_200 + 5100);
  });

  it('the average method counts all work in the units and all cost in the rate', () => {
    const s = equivalentUnits({ ...stocks, method: 'average' });
    expect(s.total).toEqual({ material: 2400, conversion: 2250 });
    const v = evaluate({ elements, method: 'average' }, s, { material: 24_000, conversion: 17_200 }, { material: 4800, conversion: 800 });
    expect(v).toMatchObject({ rates: { material: 12, conversion: 8 }, completed: 42_000, closing: 4800 });
  });

  it('takes an abnormal gain off at full completion', () => {
    const s = equivalentUnits({ elements, method: 'average', introduced: 1000, completed: 850, closing: { units: 100, done: { material: 100, conversion: 50 } }, normalLoss: 60 });
    expect(s.abnormalGain).toEqual({ units: 10, equivalent: { material: 10, conversion: 10 } });
    expect(s.total).toEqual({ material: 940, conversion: 890 });
  });

  it('refuses more units out than in', () => {
    expect(() => equivalentUnits({ ...stocks, method: 'fifo', completed: 2200 })).toThrow(RangeError);
  });
});

describe('inter-process profit', () => {
  it('adds profit on cost or on the transfer price', () => {
    expect(transferProfit(80_000, 25, 'cost')).toBe(20_000);
    expect(transferProfit(80_000, 20, 'transfer price')).toBe(20_000);
    expect(() => transferProfit(100, 100, 'transfer price')).toThrow(RangeError);
  });

  it('carries cost and profit apart through two processes', () => {
    const a = interProcessStage({ primeCosts: 60_000, overheads: 20_000, profitPct: 25, on: 'cost' });
    expect(a.transfer).toEqual({ cost: 80_000, profit: 20_000 });
    // 1,00,000 received + 50,000 = 1,50,000, of which 20,000 is profit; a stock of 15,000 holds 2,000.
    const b = interProcessStage({ received: a.transfer, primeCosts: 50_000, closing: 15_000, overheads: 25_000, profitPct: 20, on: 'transfer price' });
    expect(b.closing).toEqual({ cost: 13_000, profit: 2000 });
    expect(b.added).toBe(40_000);
    expect(b.transfer).toEqual({ cost: 142_000, profit: 58_000 });
    expect(totalOf(b.transfer)).toBe(200_000);
    expect(stockLayers(b.transfer, 20_000)).toEqual({ cost: 14_200, profit: 5800 });
  });
});
