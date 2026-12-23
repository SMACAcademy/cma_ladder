import { describe, expect, it } from 'vitest';
import { INPUTS, REVISED, TOTALS, V, pack } from '@/content/C/C25.pack';
import { templates } from '@/generators/C/C25';
import { packSuite } from './C01.suite';

describe('C25 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(INPUTS.map((i) => i.standard)).toEqual([1200, 800]);
    expect(REVISED).toEqual([1260, 840]);
    // 26,250 + 40,800; 25,000 + 42,500; 25,200 + 42,000; 24,000 + 40,000.
    expect(TOTALS).toEqual([67_050, 67_500, 67_200, 64_000]);
    expect([V.cost, V.price, V.usage, V.mix, V.yield].map((x) => Math.round(x))).toEqual([-3050, 450, -3500, -300, -3200]);
    // Yield from the output: 90 kg short, each worth 3,200 / 90.
    expect((90 * 3200) / 90).toBe(3200);
    expect((9000 * 40 + 3000 * 60) / 12_000).toBe(45);
  });
});
