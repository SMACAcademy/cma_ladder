/** Checks of the written theory questions of the strategy topics, beside `deskSuite`. */
import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import type { DeskUnit } from '@/desk/types';

export function theorySuite(units: readonly DeskUnit[], { scenes, ends }: { scenes: number; ends: number }) {
  it.each(units.map((u) => [u.id, u] as const))('%s: every case and every second part comes up, and each point is long enough to earn its mark', (_, u) => {
    const [openings, asks] = [new Set<string>(), new Set<string>()];
    for (let seed = 1; seed <= 300; seed++) {
      const s = deskSheet(u, seed);
      const [opening, tasks] = s.prompt.text.split('\n\n') as [string, string];
      openings.add(opening);
      const lines = tasks.split('\n');
      expect(lines).toHaveLength(2);
      expect(lines.map((l) => /\((\d) marks\)$/.exec(l)?.[1])).toEqual(['4', '3']);
      asks.add((s.answer[1]?.text ?? '').split('\n')[0] ?? '');
      const parts = s.answer.map((p) => p.text.split('\n').slice(1));
      expect(parts.map((p) => p.length)).toEqual([4, 3]);
      for (const p of parts.flat()) {
        expect(p, `seed ${seed}`).toMatch(/^\d\. \*\*.+[.”]$/);
        expect(p.split(' ').length, p).toBeGreaterThanOrEqual(18);
        expect(p.split(' ').length, p).toBeLessThanOrEqual(75);
        expect(p, p).not.toMatch(/\.\.|\b(she|he|her|his|him)\b/i);
      }
    }
    expect(openings.size).toBe(scenes);
    expect(asks.size).toBe(ends);
  });
}
