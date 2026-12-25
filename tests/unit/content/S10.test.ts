import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S10.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S10';
import { BIAS_ITEMS, DECISIONS, FACTORS, REMEDIES, SOURCE_ITEMS, TECHNIQUE_ITEMS } from '@/generators/S/S10.decide';
import { CRITICS, OPTIONS, ORIGIN_ITEMS, PLANNERS, PROCESS, SIGNPOSTS, STAGES, STAGE_ITEMS, WAY_ITEMS } from '@/generators/S/S10.plan';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const n = (s: string | undefined) => Number((s ?? '').replace('−', '-').replace(/[%₹,\s]/g, ''));
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const rows = (q: McqQuestion) => table(q).rows;
const wrong = (q: McqQuestion, re: RegExp) => q.options.find((o) => o.id === q.errors.find((e) => re.test(e.mistake))!.value)!.text;
const only = (xs: string[]) => (xs.length === 1 ? xs[0]! : `none of ${xs.length}`);
const scores = (q: McqQuestion, weighted: boolean) => table(q).head.slice(2).map((name, k) => ({ name, v: rows(q).reduce((a, r) => a + n(r[k + 2]) * (weighted ? n(r[1]) / 100 : 1), 0) })).sort((a, b) => b.v - a.v);

describe('S10 Stages and alternatives in strategic planning: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S10.plan-for-every-scenario': (q) => { const floor = n(/₹ (\d+) crore in every/.exec(q.prompt.text)![1]); return only(rows(q).filter((r) => Math.min(...r.slice(1).map(n)) >= floor).map((r) => r[0]!)); },
      'S10.plan-with-the-best-score': (q) => scores(q, true)[0]!.name,
      'S10.project-worth-finishing': (q) => only(rows(q).filter((r) => n(r[3]) - n(r[2]) > 0).map((r) => r[0]!)),
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { PROCESS, CRITICS, OPTIONS, FACTORS, DECISIONS }, scenes: { SIGNPOSTS, REMEDIES } });
  sortedSuite({
    STAGE_ITEMS: { items: STAGE_ITEMS, names: { mission: /mission and major goals/i, outer: /external/i, inner: /internal/i, choice: /\bchoice\b/i, action: /implement/i } },
    ORIGIN_ITEMS: { items: ORIGIN_ITEMS, names: { plan: /formal plan/i, below: /lower level/i, luck: /\bluck/i, event: /unforeseen/i } },
    PLANNERS: { items: PLANNERS, names: { tower: /ivory/i, spread: /decentral/i } },
    WAY_ITEMS: { items: WAY_ITEMS, names: { owner: /\bowner/i, storm: /brainstorm/i, retreat: /special meeting/i, consultant: /consultant/i, joint: /joint/i } },
    SOURCE_ITEMS: { items: SOURCE_ITEMS, names: { structure: /structure/i, position: /position/i, environment: /environment/i, moment: /passing/i } },
    BIAS_ITEMS: { items: BIAS_ITEMS, names: { prior: /prior|hypothesis/i, commit: /escalat|commitment/i, analogy: /analog/i, sample: /represent/i, control: /control/i } },
    TECHNIQUE_ITEMS: { items: TECHNIQUE_ITEMS, names: { devil: /devil/i, dialectic: /dialectic/i, outside: /outside view/i, group: /groupthink/i } },
  });

  it('missing step: four different steps are shown, and each step is missing at times', () => {
    const met = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'S10.missing-step', seed);
      const shown = q.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => STAGE_ITEMS.find((i) => i.short === l.slice(2))!.is);
      expect(new Set(shown).size).toBe(4);
      expect(shown.map((s) => STAGES[s].label)).not.toContain(answerOf(q));
      met.add(answerOf(q));
    }
    expect(met.size).toBe(5);
  });

  it('scenarios: the wrong plans are best in one scenario or in the total', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S10.plan-for-every-scenario', seed);
      const lead = (f: (r: string[]) => number) => only(rows(q).filter((r) => f(r) === Math.max(...rows(q).map(f))).map((r) => r[0]!));
      expect(wrong(q, /best case/)).toBe(lead((r) => n(r[1])));
      expect(wrong(q, /best case/)).toBe(lead((r) => n(r[1]) + n(r[2]) + n(r[3])));
      expect(wrong(q, /only at the pessimistic/)).toBe(lead((r) => n(r[3])));
    }
  });

  it('no sum is asked for that a learner of the syllabus was never taught: the outside view stays in words', () => {
    expect(templates.map((t) => t.id)).not.toContain('S10.outside-view-of-the-cost');
    expect(TECHNIQUE_ITEMS.some((i) => i.is === 'outside')).toBe(true);
    expect(build<McqQuestion>(templates, 'S10.plan-with-the-best-score', 1).conventions.join(' ')).toContain('sum of weight × mark');
  });

  it('scores: the plain total names another plan, and it is the usual mistake', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S10.plan-with-the-best-score', seed);
      expect(wrong(q, /without the weights/)).toBe(scores(q, false)[0]!.name);
      expect(rows(q).reduce((a, r) => a + n(r[1]), 0)).toBe(100);
    }
  });

  it('projects: the usual mistake is the one with the most money spent, and no project has earned back everything', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S10.project-worth-finishing', seed);
      expect(wrong(q, /already spent/)).toBe(only(rows(q).filter((r) => n(r[1]) === Math.max(...rows(q).map((x) => n(x[1])))).map((r) => r[0]!)));
      for (const r of rows(q)) expect(n(r[3])).toBeLessThan(n(r[1]) + n(r[2]));
    }
  });
});
