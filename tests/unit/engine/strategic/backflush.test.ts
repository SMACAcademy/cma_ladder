import { describe, expect, it } from 'vitest';
import { backflush, fullCostStock, workedBack } from '@/engine/strategic/backflush';

const month = { bought: 500_000, made: 1000, sold: 900, material: 400, conversion: 250, spent: 260_000 };

describe('backflush accounting', () => {
  it('shows the stock that each choice of trigger points leaves in the books', () => {
    expect(backflush('purchase and completion', month)).toEqual({ allocated: 250_000, under: 10_000, cogs: 595_000, materialStock: 100_000, finished: 65_000, stock: 165_000 });
    expect(backflush('purchase and sale', month)).toEqual({ allocated: 225_000, under: 35_000, cogs: 620_000, materialStock: 140_000, finished: null, stock: 140_000 });
    expect(backflush('completion', month)).toEqual({ allocated: 250_000, under: 10_000, cogs: 595_000, materialStock: null, finished: 65_000, stock: 65_000 });
    expect(backflush('sale', month)).toEqual({ allocated: 225_000, under: 35_000, cogs: 620_000, materialStock: null, finished: null, stock: 0 });
  });
  it('loses no cost: what came in is sold or in stock, with purchase as a point', () => {
    for (const points of ['purchase and completion', 'purchase and sale'] as const) {
      const b = backflush(points, { ...month, openFinished: 50, openMaterial: 30_000 });
      const opening = 30_000 + 50 * (points === 'purchase and sale' ? 400 : 650);
      expect(b.cogs + b.stock).toBe(opening + month.bought + month.spent);
    }
    expect(() => backflush('sale', { ...month, sold: 1001 })).toThrow(RangeError);
  });
  it('all choices agree when nothing is left over', () => {
    const lean = { bought: 400_000, made: 1000, sold: 1000, material: 400, conversion: 250, spent: 260_000 };
    const cogs = (['purchase and completion', 'purchase and sale', 'completion', 'sale'] as const).map((x) => backflush(x, lean));
    expect(cogs.map((b) => [b.cogs, b.stock])).toEqual(Array(4).fill([660_000, 0]));
  });
  it('full costing puts conversion cost into goods in process', () => {
    expect(fullCostStock({ rawMaterial: 60_000, inProcess: 100, donePercent: 50, finished: 100, material: 400, conversion: 250 })).toEqual({ inProcess: 52_500, wipConversion: 12_500, finished: 65_000, total: 177_500 });
    expect(() => fullCostStock({ rawMaterial: 0, inProcess: 1, donePercent: 120, finished: 0, material: 1, conversion: 1 })).toThrow(RangeError);
  });
  it('material worked back from the output', () => {
    // 200 + 1,000 kg, 500 units at 2 kg and 30 kg of scrap: the books show 170 kg. 140 are there.
    expect(workedBack({ opening: 200, bought: 1000, counted: 140, made: 500, each: 2, reportedScrap: 30 })).toEqual({ called: 1030, book: 170, used: 1060, gap: 30 });
  });
});
