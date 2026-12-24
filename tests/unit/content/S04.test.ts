import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S04';
import { AIMS, BALANCE, TRADE, VIEWS, type View } from '@/generators/S/S04.balance';
import { FITS, LINKS, MAPS, USE } from '@/generators/S/S04.map';
import { answerOf, at, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

describe('S04 the balanced scorecard: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S04.share-of-the-way-to-target': (q) => {
        const name = q.prompt.tables![0]!.rows[0]![0]!;
        const [start, now, target] = [1, 2, 3].map((c) => at(q, name, c)) as [number, number, number];
        return 100 - (100 * Math.abs(target - now)) / Math.abs(target - start);
      },
      'S04.pace-for-the-rest-of-the-way': (q) => {
        const n = q.prompt.text.replaceAll(',', '').match(/\d+/g)!.map(Number);
        const [, target, , total, gone, now] = n as [number, number, number, number, number, number];
        let level = now;
        let pace = 0;
        while (level > target) {
          pace += 1;
          level = now - pace * (total - gone);
        }
        return pace;
      },
      'S04.line-furthest-behind': (q) =>
        q.prompt.tables![0]!.rows
          .map((r) => ({ name: r[0]!, left: (at(q, r[0]!, 3) - at(q, r[0]!, 2)) / (at(q, r[0]!, 3) - at(q, r[0]!, 1)) }))
          .reduce((a, b) => (b.left > a.left ? b : a)).name,
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { BALANCE, MAPS }, scenes: { TRADE, LINKS, FITS, USE } });

  it('the perspective left out has no objective in the list, and each of the four comes up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S04.perspective-left-out', seed);
      const shown = q.prompt.tables![0]!.rows.map((r) => r[0]!);
      expect(new Set(shown).size).toBe(6);
      const view = (Object.keys(VIEWS) as View[]).find((v) => VIEWS[v] === answerOf(q))!;
      expect(shown.filter((a) => AIMS[view].includes(a))).toEqual([]);
      seen.add(view);
    }
    expect(seen.size).toBe(4);
  });

  it('a line that lacks its measure still states a level and a date, so that the target is not missing as well', () => {
    let met = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S04.what-the-line-lacks', seed);
      if (answerOf(q) !== 'The measure') continue;
      met += 1;
      expect(q.prompt.text).toMatch(/Wanted: \d+ instead of \d+ (by|this)/);
    }
    expect(met).toBeGreaterThan(10);
  });
});
