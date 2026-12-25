import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S01';
import { ADVANTAGE } from '@/generators/S/S01.advantage';
import { DIRECTION_ITEMS, LEVELS, NATURE, WEAK } from '@/generators/S/S01.nature';
import { MISSING, OCEANS, PROCESS, PURPOSE } from '@/generators/S/S01.process';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map(([name, ...x]) => ({ name: name!, x: x.map((c) => Math.round(Number(c.replace('%', '')) * 10)) }));

describe('S01 strategy and strategic management: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S01.firm-against-its-industry': (q) => {
        const [firm, others] = rows(q);
        const wins = firm!.x.filter((v, i) => v > others!.x[i]!).length;
        const last = firm!.x[3]! - others!.x[3]!;
        if (firm!.x.every((v, i) => v === others!.x[i])) return 'Competitive parity in all four years';
        if (wins === 4) return 'A sustained competitive advantage';
        if (wins === 0) return 'A competitive disadvantage in all four years';
        return wins === 1 && last > 0 ? 'An advantage gained in the last year only' : wins === 3 && last < 0 ? 'An advantage that was lost in the last year' : 'none';
      },
      'S01.which-firm-leads-for-good': (q) => {
        const all = rows(q);
        const average = all.pop()!;
        const lead = all.filter((r) => Math.min(...r.x.map((v, i) => v - average.x[i]!)) > 0);
        return lead.length === 1 ? lead[0]!.name : 'none';
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { NATURE, LEVELS, PROCESS, PURPOSE, ADVANTAGE }, scenes: { WEAK, MISSING, OCEANS } });

  sortedSuite({ DIRECTION_ITEMS: { items: DIRECTION_ITEMS, names: { field: /diversif|new field/i, chain: /integrat|vertical/i, keep: /stabil/i, cut: /retrench|cuts? back/i } } });

  it('four firms: the wrong options are the best average, the best last year and the steady riser', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S01.which-firm-leads-for-good', seed);
      const all = rows(q).slice(0, -1);
      const top = (f: (x: number[]) => number) => all.reduce((a, b) => (f(b.x) > f(a.x) ? b : a)).name;
      const wrong = (re: RegExp) => q.options.find((o) => o.id === q.errors.find((e) => re.test(e.mistake))!.value)!.text;
      expect(wrong(/average return/)).toBe(top((x) => x.reduce((a, b) => a + b, 0)));
      expect(wrong(/last year/)).toBe(top((x) => x[3]!));
      const riser = all.find((r) => r.name === wrong(/rises every year/))!.x;
      expect(riser.every((v, i) => i === 0 || v > riser[i - 1]!)).toBe(true);
      expect(answerOf(q)).not.toBe(top((x) => x[3]!));
    }
  });

  it('one firm: all five standings come up', () => {
    const met = new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'S01.firm-against-its-industry', i + 1))));
    expect(met.size).toBe(5);
  });
});
