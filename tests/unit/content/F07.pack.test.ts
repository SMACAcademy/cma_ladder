import { describe, expect, it } from 'vitest';
import { AVOIDED, NET, TO_PAY, pack } from '@/content/F/F07.pack';
import { templates } from '@/generators/F/F07';
import { packSuite } from './C01.suite';

describe('F07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the netting example holds', () => {
    expect(TO_PAY).toBe(12_00_000 - 7_29_000);
    expect(NET.bought - NET.sold).toBe(1200);
    expect(NET.bought + NET.sold).toBe(4800);
  });

  it('the loss avoided and the figures of the questions hold', () => {
    expect(AVOIDED).toBe(6_00_000);
    expect(4000 * 300 - 4000 * 296).toBe(16_000);
    expect(new Date(Date.UTC(2026, 6, 28) + 120 * 86_400_000).toISOString().slice(0, 10)).toBe('2026-11-25');
  });
});
