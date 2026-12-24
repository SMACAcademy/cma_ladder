import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S08';
import { ENTRIES, FAULTY, SIDES, STEPS, STEP_ITEMS, SWOTC } from '@/generators/S/S08.cells';
import { BEST, DANGER_ITEMS, INDUSTRY, LIMITS, PAIRS, PAIR_ITEMS, WHOLE_ITEMS } from '@/generators/S/S08.use';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const only = (xs: string[]) => (xs.length === 1 ? xs[0]! : `none of ${xs.length}`);
const wrong = (q: McqQuestion, re: RegExp) => q.options.find((o) => o.id === q.errors.find((e) => re.test(e.mistake))!.value)!.text;
const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows.map(([name, ...x]) => ({ name: name!, x: x.map((c) => Number(c.replace('%', ''))) }));
const top = (rows: ReturnType<typeof rowsOf>, f: (x: number[]) => number) => only(rows.filter((r) => f(r.x) === Math.max(...rows.map((s) => f(s.x)))).map((r) => r.name));

describe('S08 SWOTC analysis: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S08.real-strength': (q) => only(rowsOf(q).filter(({ x: [w, own, rival] }) => w! >= 7 && own! > rival!).map((r) => r.name)),
      'S08.threat-to-tackle-first': (q) => top(rowsOf(q), ([l, c]) => l! * c!),
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { SWOTC, STEPS, PAIRS, LIMITS, INDUSTRY }, scenes: { FAULTY, BEST } });
  sortedSuite({
    ENTRIES: { items: ENTRIES, names: { S: /strength|strong/i, W: /weak/i, O: /opportunit/i, T: /threat|challenge/i } },
    STEP_ITEMS: { items: STEP_ITEMS, names: { aim: /objective/i, list: /collect/i, weigh: /matters most/i, act: /draw up/i } },
    SIDES: { items: SIDES, names: { in: /inside/i, out: /outside/i } },
    PAIR_ITEMS: { items: PAIR_ITEMS, names: { SO: /strength|opportunit/i, ST: /strength|threat\b/i, WO: /weakness|opportunit/i, WT: /weakness|threat\b/i } },
    DANGER_ITEMS: { items: DANGER_ITEMS, names: { long: /\blong|priorit/i, vague: /general|vague/i, mixed: /mixed/i, biased: /\bview\b/i } },
    WHOLE_ITEMS: { items: WHOLE_ITEMS, names: { industry: /industry/i, firm: /\bfirm\b/i } },
  });

  it('empty cell: three different cells are filled, and each cell is empty at times', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S08.empty-cell', seed);
      const cells = q.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => ENTRIES.find((e) => e.short === l.slice(2))!.is);
      expect(new Set(cells).size).toBe(3);
      const names = { S: 'Strengths', W: 'Weaknesses', O: 'Opportunities', T: 'Threats (challenges)' };
      expect(cells.map((c) => names[c])).not.toContain(answerOf(q));
      met.add(answerOf(q));
    }
    expect(met.size).toBe(4);
  });

  it('strengths: the wrong options are the best own mark, the widest lead and the greatest weight', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S08.real-strength', seed);
      const rows = rowsOf(q);
      const level = rows.find((r) => r.name === wrong(q, /best mark/))!;
      expect(level.x[1]).toBe(Math.max(...rows.map((r) => r.x[1]!)));
      expect(level.x[1]).toBe(level.x[2]);
      expect(wrong(q, /widest lead/)).toBe(top(rows, ([, a, b]) => a! - b!));
      expect(wrong(q, /want most/)).toBe(top(rows, ([w]) => w!));
    }
  });

  it('threats: the wrong options are the largest loss and the greatest chance', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S08.threat-to-tackle-first', seed);
      expect(wrong(q, /largest possible/)).toBe(top(rowsOf(q), ([l]) => l!));
      expect(wrong(q, /most likely/)).toBe(top(rowsOf(q), ([, c]) => c!));
    }
  });
});
