import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S02';
import { JUDGE_VISION, OBJECTIVES, SERVES, VISION } from '@/generators/S/S02.aims';
import { CULTURE, DILEMMAS, DRIVES, ETHICS } from '@/generators/S/S02.culture';
import { answerOf, at, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

describe('S02 vision, mission, objectives and culture: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'S02.aim-that-the-money-shows': (q) => {
        const spent = q.prompt.tables![0]!.rows.map((r) => ({ name: r[0]!, sum: at(q, r[0]!, 1) + at(q, r[0]!, 2) })).sort((a, b) => b.sum - a.sum);
        return spent[0]!.sum > spent[1]!.sum ? spent[0]!.name : 'none';
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { VISION, OBJECTIVES, CULTURE, ETHICS }, scenes: { JUDGE_VISION, SERVES, DRIVES, DILEMMAS } });

  it('spending: the professed aim gets least, and each column alone misleads', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S02.aim-that-the-money-shows', seed);
      const rows = q.prompt.tables![0]!.rows;
      const top = (f: (r: string[]) => number) => rows.reduce((a, b) => (f(b) > f(a) ? b : a))[0]!;
      const [run, inv, least] = [top((r) => Number(r[1])), top((r) => Number(r[2])), top((r) => -Number(r[1]) - Number(r[2]))];
      expect(new Set([run, inv, least, answerOf(q)]).size).toBe(4);
      expect(q.prompt.text).toContain(`“${least.toLowerCase()}” as its first aim`);
    }
  });
});
