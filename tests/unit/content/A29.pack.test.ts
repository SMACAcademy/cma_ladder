import { describe, expect, it } from 'vitest';
import { atOnce, charge, cost, depreciation, EX, pack } from '@/content/A/A29.pack';
import { templates } from '@/generators/A/A29';
import { packSuite } from './C01.suite';

describe('A29 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example accounts for every rupee that was paid', () => {
    const paid = EX.price + EX.freight + EX.test + EX.course + EX.campaign + EX.moving - EX.samples;
    expect(cost + atOnce).toBe(paid);
    expect(depreciation).toBe(32_000);
    expect(paid - charge).toBe(cost - depreciation);
  });
});
