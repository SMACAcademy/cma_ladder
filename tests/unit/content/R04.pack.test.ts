import { describe, expect, it } from 'vitest';
import { COVERED, EVEN, GUARDED, LOWEST, RESULTS, SURE, WORST, pack } from '@/content/R/R04.pack';
import { templates } from '@/generators/R/R04';
import { packSuite } from './C01.suite';
import { allClashes } from './R04.kit';

describe('R04 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the four positions agree with a hand working', () => {
    expect(RESULTS.callBought).toEqual([-24, -24, -24, 0, 56]);
    expect(RESULTS.callWritten).toEqual([24, 24, 24, 0, -56]);
    expect(RESULTS.putBought).toEqual([44, 0, -16, -16, -16]);
    expect(RESULTS.putWritten).toEqual([-44, 0, 16, 16, 16]);
    expect(EVEN).toEqual({ call: [524], put: [484] });
    expect(WORST).toEqual({ callBought: -24, callWritten: -Infinity, putBought: -16, putWritten: -484 });
  });

  it('the cheap call and the two first uses agree with a hand working', () => {
    expect(LOWEST).toBeCloseTo(500 - 450.8, 9);
    expect(SURE).toBeCloseTo(465.31 - 460, 2);
    expect(GUARDED).toEqual([-29, -29, -9, 21, 91]);
    expect(COVERED).toEqual([-89, -9, 11, 41, 41]);
  });

  it('figures of cards and hand-written questions hold', () => {
    expect((80 - 24) / 24).toBeCloseTo(2.333, 3);
    expect(530 * 0.98 - 500).toBeCloseTo(19.4, 9);
    expect(450 * 0.97 - 400).toBeCloseTo(36.5, 9);
    expect(50 * 0.97).toBeCloseTo(48.5, 9);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(1);
    for (const svg of drawings) expect(allClashes(svg)).toEqual([]);
  });
});
