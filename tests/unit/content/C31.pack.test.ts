import { describe, expect, it } from 'vitest';
import { DESK, KIRAN, margin, pack, toServe } from '@/content/C/C31.pack';
import { templates } from '@/generators/C/C31';
import { packSuite } from './C01.suite';

describe('C31 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example holds', () => {
    expect([margin(KIRAN.schools), margin(KIRAN.shops)]).toEqual([200_000, 260_000]);
    expect([toServe(KIRAN.schools), toServe(KIRAN.shops)]).toEqual([10_000 + 6000, 150_000 + 48_000 + 36_000]);
    expect(margin(KIRAN.schools) - toServe(KIRAN.schools)).toBe(184_000);
    expect(margin(KIRAN.shops) - toServe(KIRAN.shops)).toBe(26_000);
  });
  it('the order desk and the budget hold', () => {
    expect([DESK.rate, DESK.usedCost, DESK.unusedCost]).toEqual([500, 800_000, 180_000]);
    expect(DESK.usedCost + DESK.unusedCost).toBe(900_000 + 1600 * 50);
    expect((480_000 / 800) * 5).toBe(3000);
    expect(2 * 240_000 + 600 * 100).toBe(540_000);
    expect(Math.ceil((300 * 5) / 1600) * 240_000 + 300 * 100).toBe(270_000);
  });
});
