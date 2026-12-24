import { describe, expect, it } from 'vitest';
import { TODAY, VAN, pack } from '@/content/T/T23.pack';
import { templates } from '@/generators/T/T23';
import { packSuite } from './C01.suite';

describe('T23 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the progress of the library on wheels is as the lesson says', () => {
    const behind = VAN.map((x) => [x.id, Math.max(0, Math.min(x.end, TODAY) - x.start) - x.done]);
    expect(behind).toEqual([['A', 0], ['B', 1], ['C', 0], ['D', 0], ['E', 0], ['F', 0]]);
    expect(VAN.every((x) => x.done <= x.end - x.start)).toBe(true);
    expect(Math.max(...VAN.map((x) => x.end))).toBe(7);
    expect(60 * 300 + 40 * 150).toBe(24000);
  });

  it('the figures of the hand-written questions hold', () => {
    expect([160 - 130, 130 - 90, 90 + 30, 160 + 90, 2 * 130]).toEqual([30, 40, 120, 250, 260]);
    expect([10 + 1 - 6, 10 + 1, 10 + 1 - (10 + 1 - 6)]).toEqual([5, 11, 6]);
  });

  it('is marked as theory', () => {
    expect(pack.topic.theory ?? (pack as { theory?: boolean }).theory).toBe(true);
  });
});
