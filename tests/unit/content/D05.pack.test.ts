import { describe, expect, it } from 'vitest';
import { counted, pack, reached, score } from '@/content/D/D05.pack';
import { templates } from '@/generators/D/D05';
import { packSuite } from './C01.suite';

describe('D05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the score of the courier firm holds', () => {
    // 342/360, 95/95, 260/200, the last held at 120%
    expect(reached.map((x) => Math.round(x))).toEqual([95, 100, 130]);
    expect(counted[2]).toBe(120);
    expect(score).toBeCloseTo(47.5 + 30 + 24, 9);
    expect(JSON.stringify(pack.lesson)).toContain('103.5%');
  });

  it('the lesson names the three objectives of visualisation', () => {
    for (const w of ['**Better analysis**', '**Quicker decisions**', '**Making sense of complicated data**']) expect(JSON.stringify(pack.lesson)).toContain(w);
  });
});
