import { describe, expect, it } from 'vitest';
import { forecasts, mae, misses, pack, PRICES, profits } from '@/content/D/D08.pack';
import { templates } from '@/generators/D/D08';
import { packSuite } from './C01.suite';

describe('D08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the confusion matrix in the lesson hold', () => {
    const text = JSON.stringify(pack.lesson);
    // 1,000 loans, 100 bad; 60 found, 20 good ones called bad
    expect([(100 * (60 + 900 - 20)) / 1000, (100 * 60) / 100, (100 * 60) / 80]).toEqual([94, 60, 75]);
    expect(text).toContain('(60 + 880) ÷ 1,000 = 94%');
    expect(text).toContain('60 ÷ 80 = 75%');
  });

  it('the figures of the bakery hold', () => {
    expect(forecasts).toEqual([500, 520, 504, 508, 516]);
    expect(misses).toEqual([50, -40, 10, 20]);
    expect(mae).toBe(30);
    expect(profits).toEqual([6000, 7800, 7200]);
    expect(PRICES[profits.indexOf(Math.max(...profits))]!.price).toBe(35);
  });
});
