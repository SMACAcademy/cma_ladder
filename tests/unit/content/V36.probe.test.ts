import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V36.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V36';
import { build } from './C01.suite';

describe('V36: drawing, names and words', () => {
  it('the figures over the bars keep clear of the heading', () => {
    const svg = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []))[0]!;
    const ys = [...svg.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*>([^<]+)/g)].map((m) => ({ y: Number(m[1]), s: m[2]! }));
    const head = ys.find((t) => t.s.startsWith('Return of the year'))!;
    for (const t of ys) if (t !== head) expect(t.y - head.y).toBeGreaterThanOrEqual(24);
    expect(Math.max(...ys.map((t) => t.y))).toBeLessThan(Number(/viewBox="0 0 \d+ (\d+)"/.exec(svg)![1]) - 6);
  });

  it('index funds are praised as cheaper only when the style has brought something', () => {
    const met = new Set<boolean>();
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'V36.lead-that-is-left-after-the-style', seed);
      const plus = !/Of this, −/.test(q.explanation);
      expect(q.explanation.includes('more cheaply')).toBe(plus);
      met.add(plus);
    }
    expect(met.size).toBe(2);
  });

  it('the constant ratio is tied to the constant mix of V31', () => {
    expect(JSON.stringify(pack.lesson)).toContain('constant mix');
  });
});
