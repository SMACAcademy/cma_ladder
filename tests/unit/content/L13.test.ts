import { describe, expect, it } from 'vitest';
import type { McqQuestion, NumericQuestion, Question, SetQuestion, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L13';
import { APPROVAL_CASES, NOT_YET, readAppropriation } from '@/generators/L/L13.property';
import { addDays, datesIn, dayText, fill, fills, judgeStatement, type TfPair } from '@/generators/L/L13.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L13.mcq-property-date', 'mcq', 'medium', 'c1'],
  ['L13.tf-property-rules', 'tf', 'easy', 'c1'],
  ['L13.mcq-appropriation', 'mcq', 'medium', 'c2'],
  ['L13.tf-appropriation', 'tf', 'medium', 'c2'],
  ['L13.mcq-approval', 'mcq', 'medium', 'c3'],
  ['L13.tf-approval', 'tf', 'easy', 'c3'],
  ['L13.tf-risk', 'tf', 'medium', 'c4'],
  ['L13.mcq-title-exception', 'mcq', 'easy', 'c5'],
  ['L13.tf-title', 'tf', 'medium', 'c5'],
  ['L13.mcq-delivery-mode', 'mcq', 'easy', 'c6'],
  ['L13.mcq-delivery-rule', 'mcq', 'medium', 'c6'],
  ['L13.tf-delivery-rules', 'tf', 'medium', 'c6'],
  ['L13.mcq-wrong-quantity', 'mcq', 'easy', 'c7'],
  ['L13.tf-instalments-acceptance', 'tf', 'medium', 'c7'],
  ['L13.mcq-property-rule', 'mcq', 'easy', 'c1'],
  ['L13.mcq-accepted', 'mcq', 'easy', 'c7'],
  ['L13.mcq-carrier-and-disposal', 'mcq', 'medium', 'c2'],
  ['L13.mcq-good-title', 'mcq', 'medium', 'c5'],
  ['L13.mcq-quantity-amount', 'mcq', 'medium', 'c7'],
  ['L13.mcq-risk', 'mcq', 'complex', 'c4'],
  ['L13.mcq-neglect-amount', 'mcq', 'complex', 'c7'],
  ['L13.mcq-passing-three', 'mcq', 'complex', 'c3'],
  ['L13.mcq-title-three', 'mcq', 'complex', 'c5'],
  ['L13.mcq-delivery-three', 'mcq', 'complex', 'c6'],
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
    case 'numeric':
      return { ...q, answer: q.answer + 1000 };
    case 'tf':
      return { ...q, answer: !q.answer, errors: [] };
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    case 'set':
      return { ...q, items: q.items.map((item, i) => (i === 0 ? (tampered(item) as typeof item) : item)) };
    case 'long':
      return { ...q, steps: [...q.steps].reverse() };
    default:
      return q;
  }
}

const optionOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;

describe('L13 transfer of ownership and delivery generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L13']);
    }
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  });

  it('has enough templates at every difficulty', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
  });

  it('all L13 templates pass the harness over 300 seeds', () => {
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

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        prompts.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? []) + (q.kind === 'mcq' ? q.options.map((o) => o.text).sort().join() : ''));
      }
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(t.kind === 'long' && t.id.endsWith('note') ? 3 : 12);
    }
  });

  it('every numeric template marks its key mistake and gives its feedback', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (const seed of [3, 7, 11]) {
        const q = buildQuestion(t, seed).question as NumericQuestion;
        const key = q.errors.find((e) => e.key === true);
        expect(key, t.id).toBeDefined();
        expect(q.errors.length, t.id).toBeGreaterThanOrEqual(2);
        const r = mark(q, { kind: 'numeric', text: String(key?.value) });
        expect(r.correct, t.id).toBe(false);
        expect(r.feedback?.mistake, t.id).toBe(key?.mistake);
        expect(mark(q, { kind: 'numeric', text: String(q.answer) }).correct, t.id).toBe(true);
      }
    }
  });

  it('true/false templates give both verdicts, on 35% to 65% of 300 seeds', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = buildQuestion(t, seed).question as TfQuestion;
        if (q.answer) trues++;
        expect(q.reason.length, t.id).toBeGreaterThan(10);
        expect(q.errors.every((e) => e.value !== q.answer), t.id).toBe(true);
      }
      expect(trues / 300, t.id).toBeGreaterThanOrEqual(0.35);
      expect(trues / 300, t.id).toBeLessThanOrEqual(0.65);
    }
  });

  it('mcq templates show four distinct options and mark the key mistake', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (const seed of [3, 11, 19]) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
        const key = q.errors.find((e) => e.key === true);
        expect(key, t.id).toBeDefined();
        expect(mark(q, { kind: 'mcq', option: key?.value ?? 'a' }).feedback?.mistake, t.id).toBe(key?.mistake);
      }
    }
  });

  it('set items are markable with their own answers and add up to the set marks', () => {
    for (const t of templates.filter((x) => x.kind === 'set')) {
      for (const seed of [2, 5, 9]) {
        const q = buildQuestion(t, seed).question as SetQuestion;
        expect(q.items.reduce((s, i) => s + i.marks, 0), t.id).toBe(q.marks);
        for (const item of q.items) {
          const r =
            item.kind === 'mcq'
              ? mark(item, { kind: 'mcq', option: item.answer })
              : item.kind === 'numeric'
                ? mark(item, { kind: 'numeric', text: String(item.answer) })
                : item.kind === 'tf'
                  ? mark(item, { kind: 'tf', value: item.answer })
                  : null;
          expect(r?.correct, `${t.id} ${item.id}`).toBe(true);
        }
      }
    }
  });

  it('every question states the Act and cites sections only as "Section N(x)"', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        const q = buildQuestion(t, seed).question;
        expect(q.conventions, t.id).toContain('Answer under the Sale of Goods Act, 1930.');
        for (const s of visibleStrings(q)) {
          expect(s, t.id).not.toMatch(/\b[Ss]ec\.|\bs\.\s?\d|\bss\.\s?\d|§/);
          expect(s, t.id).not.toMatch(/Sections? \d+\s?\(\w+\)\s?\(/);
        }
      }
    }
  });

  it('no learner-facing text names a case, a source or a repealed rule', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) {
          expect(s, t.id).not.toMatch(/ v\. | vs\.? |study material|textbook|publisher|the book\b|%[A-Z]%/i);
        }
      }
    }
  });
});

describe('L13 hand-worked checks', () => {
  it('fill-in patterns read back only their own fillings, and dates move on the calendar', () => {
    const p = 'When %A% sells, %B% may act.';
    expect(fill(p, { A: 'Patil and Sons', B: 'Annapurna Foods' })).toBe('When Patil and Sons sells, Annapurna Foods may act.');
    expect(fills(p, 'When Patil and Sons sells, Annapurna Foods may act.')).toBe(true);
    expect(fills(p, 'When Patil and Sons sells, Annapurna Foods must wait.')).toBe(false);
    const pair: TfPair = { truth: '%A% may end it.', lie: '%A% must wait.', rule: 'r', slip: 's', slipWhy: 'w' };
    expect(judgeStatement([pair], 'Annapurna Foods may end it.')).toBe(true);
    expect(judgeStatement([pair], 'Annapurna Foods must wait.')).toBe(false);
    expect(dayText(addDays({ d: 26, m: 1, y: 2026 }, 5))).toBe('3 March 2026');
    expect(datesIn('On 31 January 2026 and 3 March 2026.')).toEqual([20260131, 20260303]);
  });

  it('unascertained goods pass on appropriation with assent, or on delivery to a carrier, and not under a reserved right of disposal', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>('L13.mcq-appropriation', seed);
      const t = q.prompt.text;
      const ds = datesIn(t);
      const answer = optionOf(q) ?? '';
      if (/wrote back approving/.test(t)) {
        seen.add('assent');
        expect(datesIn(answer)[0]).toBe(ds[2]);
      } else if (/without reserving any right of disposal/.test(t)) {
        seen.add('carrier');
        expect(datesIn(answer)[0]).toBe(ds[1]);
      } else {
        seen.add('none');
        expect(answer).toBe(NOT_YET);
      }
      expect(readAppropriation(t)).toBeDefined();
    }
    expect(seen.size).toBe(3);
  });

  it('goods on approval pass on adoption, approval or keeping them too long, never on delivery', () => {
    for (const c of APPROVAL_CASES) {
      expect(c.errors.some((e) => e.key === true)).toBe(true);
      expect(c.errors.map((e) => e.value)).not.toContain(c.correct);
    }
    for (let seed = 1; seed <= 30; seed++) {
      const q = build<McqQuestion>('L13.mcq-approval', seed);
      expect(optionOf(q)).not.toBe('When the goods were delivered to the buyer');
    }
  });
});
