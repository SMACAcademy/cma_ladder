import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S12.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S12';
import { CHOOSE, MIXED, STRUCTURE } from '@/generators/S/S12.types';
import { SAME, TESTS, UNITS } from '@/generators/S/S12.units';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const COUNT = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];

describe('S12 structure and strategic business units: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // Lines are joined pair by pair if no column tells them apart.
      'S12.how-many-business-units': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const firsts = rows.filter((r, i) => !rows.slice(0, i).some((s) => [1, 2, 3, 4].every((c) => s[c] === r[c])));
        return COUNT[firsts.length - 1]!;
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { STRUCTURE, MIXED, UNITS, TESTS }, scenes: { CHOOSE, SAME } });

  it('business units: two, three and four all come up, and the options are four different numbers', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S12.how-many-business-units', seed);
      met.add(answerOf(q));
      expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
    }
    expect([...met].sort()).toEqual(['Four', 'Three', 'Two']);
  });
});
