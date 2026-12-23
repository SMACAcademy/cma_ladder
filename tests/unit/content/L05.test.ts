import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L05';
import { readBills } from '@/generators/L/L05.appropriation';
import { readRecovered } from '@/generators/L/L05.performance';
import { datesIn, fill, readBack, rupeesIn } from '@/generators/L/L05.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L05.mcq-who-performs', 'mcq', 'easy', 'c1'],
  ['L05.tf-who-performs', 'tf', 'easy', 'c1'],
  ['L05.num-joint-contribution-mcq', 'mcq', 'medium', 'c1'],
  ['L05.mcq-time-place', 'mcq', 'easy', 'c2'],
  ['L05.mcq-time-essence', 'mcq', 'medium', 'c2'],
  ['L05.tf-time-of-performance', 'tf', 'medium', 'c2'],
  ['L05.mcq-reciprocal-order', 'mcq', 'easy', 'c3'],
  ['L05.mcq-reciprocal-default', 'mcq', 'medium', 'c3'],
  ['L05.tf-reciprocal', 'tf', 'medium', 'c3'],
  ['L05.num-appropriation-debtor-mcq', 'mcq', 'easy', 'c4'],
  ['L05.num-appropriation-order-mcq', 'mcq', 'medium', 'c4'],
  ['L05.num-appropriation-equal-mcq', 'mcq', 'complex', 'c4'],
  ['L05.mcq-appropriation-rule', 'mcq', 'medium', 'c4'],
  ['L05.tf-appropriation', 'tf', 'medium', 'c4'],
  ['L05.mcq-discharge-mode', 'mcq', 'easy', 'c5'],
  ['L05.tf-impossibility', 'tf', 'medium', 'c5'],
  ['L05.mcq-restitution', 'mcq', 'medium', 'c5'],
  ['L05.mcq-agreed-discharge', 'mcq', 'medium', 'c6'],
  ['L05.mcq-valid-tender', 'mcq', 'medium', 'c7'],
  ['L05.tf-tender', 'tf', 'easy', 'c7'],
  ['L05.mcq-tender-right', 'mcq', 'easy', 'c7'],
  ['L05.mcq-performers-three', 'mcq', 'complex', 'c1'],
  ['L05.mcq-reciprocal-three', 'mcq', 'complex', 'c3'],
  ['L05.mcq-impossibility-cases', 'mcq', 'complex', 'c5'],
  ['L05.mcq-still-bound', 'mcq', 'complex', 'c6'],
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
      return { ...q, answer: !q.answer, errors: [] };
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    default:
      return q;
  }
}

const optionOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;
/** The sum in the right option, and in the option of the key mistake. */
const sumOf = (q: McqQuestion) => rupeesIn(optionOf(q) ?? '')[0];
const keyOf = (q: McqQuestion) => rupeesIn(q.options.find((o) => o.id === q.errors.find((e) => e.key === true)?.value)?.text ?? '')[0];

describe('L05 performance of contract generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L05']);
    }
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  });

  it('uses multiple-choice and true/false questions only, at every difficulty', () => {
    for (const kind of ['mcq', 'tf'] as const) expect(templates.some((t) => t.kind === kind), kind).toBe(true);
    expect(new Set(templates.map((t) => t.kind))).toEqual(new Set(['mcq', 'tf']));
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
  });

  it('all L05 templates pass the harness over 300 seeds', () => {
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
        prompts.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? []) + JSON.stringify('options' in q ? q.options.map((o) => o.text).sort() : []));
      }
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(6);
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

  it('no learner-facing text names a case, a source or an unfilled token', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) {
          expect(s, t.id).not.toMatch(/ v\. | vs\.? |study material|textbook|publisher|the book\b|\{\w+\}/i);
        }
      }
    }
  });
});

describe('L05 hand-worked checks', () => {
  it('tokens fill and read back', () => {
    const p = 'When {p} refuses, {q} may act; {p} is liable.';
    const text = fill(p, { p: 'Bhavna Shah', q: 'Tariq Ansari' });
    expect(readBack(p, text)).toEqual({ p: 'Bhavna Shah', q: 'Tariq Ansari' });
    expect(readBack(p, 'When Bhavna Shah refuses, Tariq Ansari may act; Vivek Pandey is liable.')).toBeNull();
  });

  it('contribution follows Section 43: an equal share plus half of what the third leaves unpaid', () => {
    // A hand-worked case: ₹ 12,00,000; the third promisor pays one-quarter of its ₹ 4,00,000 share.
    expect((1200000 - 100000) / 2).toBe(550000);
    expect(400000 + (400000 - 100000) / 2).toBe(550000);
    const seen = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>('L05.num-joint-contribution-mcq', seed);
      const [total = 0] = rupeesIn(q.prompt.text);
      const f = readRecovered(q.prompt.text) ?? -1;
      seen.add(f);
      expect(sumOf(q)).toBe((total - (f * total) / 3) / 2);
    }
    expect(seen).toEqual(new Set([0, 0.25, 0.5, 0.75, 1]));
  });

  it('a named bill takes the whole payment, whatever the dates', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const q = build<McqQuestion>('L05.num-appropriation-debtor-mcq', seed);
      const bills = readBills(q.prompt.tables?.[0]);
      const no = /is for (Bill \d+)\./.exec(q.prompt.text)?.[1];
      const [paid = 0] = rupeesIn(q.prompt.text);
      expect(no).not.toBe(bills[0]?.no);
      expect(sumOf(q)).toBe((bills.find((b) => b.no === no)?.amount ?? 0) - paid);
    }
  });

  it('order of time starts at the oldest bill, and a time-barred bill still counts', () => {
    let barred = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const q = build<McqQuestion>('L05.num-appropriation-order-mcq', seed);
      const [a, b] = readBills(q.prompt.tables?.[0]);
      const [paid = 0] = rupeesIn(q.prompt.text);
      expect(sumOf(q)).toBe((a?.amount ?? 0) + (b?.amount ?? 0) - paid);
      if (/is barred by the law of limitation/.test(q.prompt.text)) {
        barred++;
        expect(datesIn(q.prompt.tables?.[0]?.rows.flat().join(' ') ?? '').some((d) => d < 20230000)).toBe(true);
        expect(keyOf(q)).toBe((b?.amount ?? 0) - paid);
      }
    }
    expect(barred).toBeGreaterThan(5);
  });

  it('debts of equal standing share a payment by size', () => {
    // A hand-worked case: ₹ 1,20,000, ₹ 1,80,000 and ₹ 3,00,000; ₹ 1,50,000 paid; the middle bill takes ₹ 45,000.
    expect((150000 * 180000) / 600000).toBe(45000);
    for (let seed = 1; seed <= 30; seed++) {
      const q = build<McqQuestion>('L05.num-appropriation-equal-mcq', seed);
      const bills = readBills(q.prompt.tables?.[0]);
      const no = /goes towards (Bill \d+)\?/.exec(q.prompt.text)?.[1];
      const [paid = 0] = rupeesIn(q.prompt.text);
      const total = bills.reduce((s, b) => s + b.amount, 0);
      expect(sumOf(q)).toBe((paid * (bills.find((b) => b.no === no)?.amount ?? 0)) / total);
      expect(keyOf(q)).toBe(paid / 3);
    }
  });

  it('classification answers follow the facts', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>('L05.mcq-time-essence', seed);
      const answer = optionOf(q) ?? '';
      if (/without saying anything about compensation/.test(q.prompt.text)) expect(answer).toMatch(/cannot claim compensation/);
      if (/told .+ that compensation for the delay would be claimed/.test(q.prompt.text)) expect(answer).toMatch(/may claim compensation for the delay/);
      const t = build<McqQuestion>('L05.mcq-valid-tender', seed);
      const a = optionOf(t) ?? '';
      if (/brought 70 cartons/.test(t.prompt.text)) expect(a).toMatch(/whole/);
      if (/at 11 p\.m\./.test(t.prompt.text)) expect(a).toMatch(/proper time/);
      if (/would be unloaded only if/.test(t.prompt.text)) expect(a).toMatch(/unconditional/);
      if (/let .+ open and check them/.test(t.prompt.text)) expect(a).toMatch(/^Yes/);
    }
  });

  it('the order of reciprocal promises never puts payment first', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = build<McqQuestion>('L05.mcq-reciprocal-order', seed);
      const shown = [...q.prompt.text.matchAll(/^\((i+)\) (.+)$/gm)].map((m) => m[2] ?? '');
      const firstLabel = (optionOf(q) ?? '').split(', ')[0] ?? '';
      const first = shown[['(i)', '(ii)', '(iii)'].indexOf(firstLabel)] ?? '';
      expect(first).not.toMatch(/pays the (price|fixed price|freight|balance)/);
    }
  });
});
