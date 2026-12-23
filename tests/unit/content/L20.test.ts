import { describe, expect, it } from 'vitest';
import type { LongQuestion, McqQuestion, Question, SetQuestion, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L20';
import { payableOn } from '@/generators/L/L20.maturity';
import { ACT, addDays, addMonths, fmt, parseDay, plusDaysB, plusMonthsB, readBack, weekday, weekdayB } from '@/generators/L/L20.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L20.mcq-feature', 'mcq', 'easy', 'c1'],
  ['L20.tf-nature', 'tf', 'easy', 'c1'],
  ['L20.mcq-identify-instrument', 'mcq', 'easy', 'c2'],
  ['L20.mcq-classify-instrument', 'mcq', 'medium', 'c3'],
  ['L20.tf-classification', 'tf', 'medium', 'c3'],
  ['L20.tf-negotiation', 'tf', 'easy', 'c4'],
  ['L20.mcq-maturity-months', 'mcq', 'easy', 'c6'],
  ['L20.mcq-maturity-term', 'mcq', 'medium', 'c6'],
  ['L20.mcq-maturity-holiday', 'mcq', 'complex', 'c6'],
  ['L20.mcq-name-the-party', 'mcq', 'easy', 'c9'],
  ['L20.mcq-endorsement-type', 'mcq', 'easy', 'c4'],
  ['L20.mcq-kind-of-bill', 'mcq', 'easy', 'c3'],
  ['L20.mcq-compare-instruments', 'mcq', 'medium', 'c2'],
  ['L20.mcq-valid-note', 'mcq', 'medium', 'c2'],
  ['L20.mcq-inland-foreign', 'mcq', 'medium', 'c3'],
  ['L20.mcq-delivery', 'mcq', 'medium', 'c4'],
  ['L20.mcq-holder-in-due-course', 'mcq', 'medium', 'c5'],
  ['L20.mcq-capacity', 'mcq', 'medium', 'c9'],
  ['L20.mcq-due-course', 'mcq', 'medium', 'c10'],
  ['L20.mcq-instruments-three', 'mcq', 'complex', 'c2'],
  ['L20.mcq-holder-three', 'mcq', 'complex', 'c5'],
  ['L20.mcq-parties-three', 'mcq', 'complex', 'c9'],
  ['L20.mcq-payment-three', 'mcq', 'complex', 'c10'],
];

function byId(id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

function build<Q extends Question>(id: string, seed: number): Q {
  return buildQuestion(byId(id), seed).question as Q;
}

/** The same question with its answer changed in a way that still looks well formed. */
function tampered(q: Question): Question {
  switch (q.kind) {
    case 'tf':
      return { ...q, answer: !q.answer, errors: q.errors.map((e) => ({ ...e, value: q.answer })) };
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    case 'numeric':
      return { ...q, answer: q.answer + 100 };
    case 'set':
      return { ...q, items: q.items.map((item, i) => (i === 0 ? (tampered(item) as typeof item) : item)) };
    case 'long':
      return { ...q, steps: [...q.steps].reverse() };
    default:
      return q;
  }
}

const optionOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;

describe('L20 Negotiable Instruments Act, 1881 generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L20']);
    }
  });

  it('all L20 templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 120_000);

  it('every verify rejects a question whose answer has been tampered with', () => {
    for (const t of templates) {
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const q = buildQuestion(t, seed).question;
        expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
        expect(t.verify(tampered(q)), `${t.id} seed ${seed}`).toBe(false);
      }
    }
  });

  it('every question names the governing Act first in its conventions', () => {
    for (const t of templates) {
      for (const seed of [1, 9, 17]) {
        const q = buildQuestion(t, seed).question;
        expect(q.conventions[0], t.id).toBe(ACT);
        if (q.kind === 'set') for (const item of q.items) expect(item.conventions[0], item.id).toBe(ACT);
      }
    }
  });

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        prompts.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? []) + (q.kind === 'mcq' ? q.options.map((o) => o.text).sort().join() : '') + (q.kind === 'set' ? q.items.map((i) => i.prompt.text).join() : ''));
      }
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(10);
    }
  });

  it('true/false templates give both verdicts, on 35% to 65% of 300 seeds', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = buildQuestion(t, seed).question as TfQuestion;
        if (q.answer) trues++;
        expect(q.reason.length, t.id).toBeGreaterThan(20);
      }
      expect(trues / 300, t.id).toBeGreaterThanOrEqual(0.35);
      expect(trues / 300, t.id).toBeLessThanOrEqual(0.65);
    }
  });

  it('mcq templates show four distinct options and mark the key mistake', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (const seed of [3, 11, 19, 27]) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
        const key = q.errors.find((e) => e.key === true);
        expect(key, t.id).toBeDefined();
        expect(mark(q, { kind: 'mcq', option: key?.value ?? 'a' }).feedback?.mistake, t.id).toBe(key?.mistake);
        expect(mark(q, { kind: 'mcq', option: q.answer }).correct, t.id).toBe(true);
      }
    }
  });

  it('set answers can be marked correct with their own answers', () => {
    for (const t of templates.filter((x) => x.kind === 'set')) {
      for (const seed of [5, 6, 7]) {
        const q = buildQuestion(t, seed).question as SetQuestion;
        for (const item of q.items) {
          const r = item.kind === 'mcq' ? mark(item, { kind: 'mcq', option: item.answer }) : item.kind === 'tf' ? mark(item, { kind: 'tf', value: item.answer }) : null;
          expect(r?.correct, `${t.id} ${item.id}`).toBe(true);
        }
      }
    }
  });

  it('long answers follow provision, facts, conclusion, variation, variation conclusion for 2/2/1/1/1 of 7 marks', () => {
    for (const t of templates.filter((x) => x.kind === 'long')) {
      for (const seed of [1, 2, 3, 4]) {
        const q = buildQuestion(t, seed).question as LongQuestion;
        expect(q.marks, t.id).toBe(7);
        expect(q.steps.map((s) => s.marks), t.id).toEqual([2, 2, 1, 1, 1]);
        expect(q.working.map((w) => w.title), t.id).toEqual(['Provision', 'Facts applied', 'Conclusion', 'Variation', 'Variation conclusion']);
        expect(q.prompt.text, t.id).toMatch(/\(b\) What would be your answer if /);
        expect(q.explanation, t.id).toMatch(/^On the facts given: .+ On the changed facts: /);
      }
    }
  });

  it('cites sections only as "Section N" and names no source or case', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) {
          expect(s, t.id).not.toMatch(/study material|textbook|publisher|the book|\bv\.\s|\bvs\.?\s|\bs\.\s?\d|\bsec\.\s?\d|\bu\/s\b|AIR \d|SCC/i);
        }
      }
    }
  });
});

describe('L20 hand-computed checks', () => {
  it('the two date routes agree with each other and with the Act', () => {
    // Section 23: 30 and 31 August at three months both reach 30 November, then grace gives 3 December.
    for (const d of [30, 31]) expect(fmt(addDays(addMonths({ y: 2026, m: 8, d }, 3), 3))).toBe('3 December 2026');
    expect(fmt(addDays(addMonths({ y: 2026, m: 1, d: 31 }, 1), 3))).toBe('3 March 2026');
    for (let i = 0; i < 800; i++) {
      const x = addDays({ y: 2025, m: 1, d: 1 }, i);
      expect(weekdayB(x)).toBe(weekday(x));
      expect(plusDaysB(x, 45)).toEqual(addDays(x, 45));
      expect(plusMonthsB(x, 3)).toEqual(addMonths(x, 3));
    }
  });

  it('moves a due date back over Sundays and printed holidays', () => {
    // 2 August 2026 is a Sunday.
    expect(fmt(payableOn({ y: 2026, m: 8, d: 2 }, undefined))).toBe('1 August 2026');
    // A Monday holiday goes back over the Sunday to the Saturday.
    expect(fmt(payableOn({ y: 2026, m: 8, d: 3 }, { y: 2026, m: 8, d: 3 }))).toBe('1 August 2026');
    expect(fmt(payableOn({ y: 2026, m: 8, d: 5 }, { y: 2026, m: 8, d: 5 }))).toBe('4 August 2026');
    expect(fmt(payableOn({ y: 2026, m: 8, d: 5 }, undefined))).toBe('5 August 2026');
  });

  it('every maturity answer is worked from the printed facts', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>('L20.mcq-maturity-months', seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const date = parseDay(rows.find((r) => r[0] === 'Date of the instrument')?.[1]);
      const months = Number(/^(\d+) month/.exec(rows.find((r) => r[0] === 'Term')?.[1] ?? '')?.[1]);
      if (date === undefined) throw new Error('no date');
      expect(optionOf(q)).toBe(fmt(addDays(addMonths(date, months), 3)));
    }
  });

  it('a holiday answer is always a business day before the due date', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>('L20.mcq-maturity-holiday', seed);
      const paid = parseDay(optionOf(q));
      if (paid === undefined) throw new Error('no date');
      expect(weekday(paid)).not.toBe(0);
    }
  });

  it('reads a filled bank text back to its tokens', () => {
    expect(readBack('{p} pays {p}', 'A pays A')).toEqual({ p: 'A' });
    expect(readBack('{p} pays {p}', 'A pays B')).toBeNull();
  });
});
