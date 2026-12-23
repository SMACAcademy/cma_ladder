import { describe, expect, it } from 'vitest';
import type { FormatQuestion, McqQuestion, NumericQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { makeRng } from '@/generators/rng';
import { own as ownTemplates, templates } from '@/generators/A/A13';
import { bsRows, buildCase, closingTable, figuresOf, ieRows, openingTable, rpTable } from '@/generators/A/A13.case';
import { booksFrom, rebuild } from '@/generators/A/A13.check';
import { ENTRANCE_CAPITAL, ENTRANCE_REVENUE, sameRows } from '@/generators/A/A13.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['A13.subscription-income', 'numeric', 'easy', 'c2'],
  ['A13.subscription-income-four-balances', 'numeric', 'medium', 'c2'],
  ['A13.subscriptions-outstanding-from-members', 'numeric', 'medium', 'c2'],
  ['A13.subscriptions-received-in-cash', 'numeric', 'complex', 'c2'],
  ['A13.consumables-consumed', 'numeric', 'easy', 'c3'],
  ['A13.expense-on-accrual-basis', 'numeric', 'easy', 'c1'],
  ['A13.capital-fund-opening', 'numeric', 'medium', 'c5'],
  ['A13.special-fund-closing-balance', 'numeric', 'medium', 'c6'],
  ['A13.fund-excess-charged-to-income', 'numeric', 'complex', 'c6'],
  ['A13.format-income-and-expenditure', 'format', 'medium', 'c1'],
  ['A13.format-balance-sheet', 'format', 'complex', 'c7'],
  ['A13.closing-cash-balance', 'numeric', 'easy', 'c1'],
  ['A13.entry-subscription-adjustment', 'entry', 'easy', 'c2'],
  ['A13.entry-special-receipt', 'entry', 'medium', 'c4'],
  ['A13.entry-special-fund', 'entry', 'medium', 'c6'],
  ['A13.format-subscriptions-account', 'format', 'medium', 'c2'],
  ['A13.tf-receipts-and-payments', 'tf', 'easy', 'c1'],
  ['A13.tf-subscriptions', 'tf', 'easy', 'c2'],
  ['A13.tf-consumables', 'tf', 'easy', 'c3'],
  ['A13.tf-special-items', 'tf', 'medium', 'c4'],
  ['A13.tf-special-funds', 'tf', 'medium', 'c6'],
  ['A13.tf-capital-fund', 'tf', 'medium', 'c5'],
  ['A13.mcq-treatment-of-receipt', 'mcq', 'easy', 'c4'],
  ['A13.mcq-capital-or-revenue', 'mcq', 'medium', 'c4'],
  ['A13.mcq-which-account', 'mcq', 'easy', 'c1'],
  ['A13.mcq-balance-sheet-placement', 'mcq', 'easy', 'c7'],
  ['A13.mcq-subscription-income', 'mcq', 'medium', 'c2'],
  ['A13.mcq-consumables', 'mcq', 'medium', 'c3'],
  ['A13.mcq-fund-excess', 'mcq', 'complex', 'c6'],
  ['A13.mcq-capital-fund-closing', 'mcq', 'complex', 'c5'],
  ['A13.mcq-canteen-profit', 'mcq', 'medium', 'c1'],
  ['A13.mcq-surplus-corrected', 'mcq', 'complex', 'c1'],
  ['A13.mcq-life-membership-fund', 'mcq', 'medium', 'c4'],
  ['A13.mcq-furniture-sold', 'mcq', 'complex', 'c4'],
  ['A13.mcq-building-from-fund', 'mcq', 'complex', 'c6'],
  ['A13.mcq-capital-fund-worked-back', 'mcq', 'complex', 'c7'],
];

function byId(id: string): Template {
  const t = [...ownTemplates, ...templates].find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

function build<Q extends Question>(id: string, seed: number): Q {
  return buildQuestion(byId(id), seed).question as Q;
}

/** Read an amount out of a cell such as '₹ 1,20,000'. */
function amount(cell: string | undefined): number {
  if (cell === undefined) throw new Error('missing cell');
  return Number(cell.replace(/[^\d.]/g, ''));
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
    case 'entry':
      return { ...q, answer: q.answer.map((l) => ({ ...l, amount: l.amount + 1000 })) };
    case 'format': {
      // Move 1000 from one scored row to another on the same side, so the totals still agree.
      const side = q.answer.findIndex((r) => !r.given && !r.subtotal && r.cells[0] !== null);
      const other = q.answer.findIndex((r, i) => i !== side && !r.given && !r.subtotal && r.cells[0] !== null);
      return {
        ...q,
        answer: q.answer.map((r, i) =>
          i === side ? { ...r, cells: [(r.cells[0] ?? 0) + 1000, null] } : i === other ? { ...r, cells: [(r.cells[0] ?? 0) - 1000, null] } : r,
        ),
      };
    }
    case 'set':
      return { ...q, items: q.items.map((item, i) => (i === 0 ? (tampered(item) as typeof item) : item)) };
    case 'long':
      return { ...q, steps: [...q.steps].reverse() };
  }
}

describe('A13 not-for-profit generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(ownTemplates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'A13']);
    }
  });

  it('fits the exam: 18 templates or more, 70% mcq, five mcq at each difficulty, unique ids, every concept served', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    expect(templates.length).toBeGreaterThanOrEqual(18);
    const mcq = templates.filter((t) => t.kind === 'mcq');
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    for (const c of ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
  });

  it('all A13 templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 60_000);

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
        prompts.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? []));
      }
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });

  it('every numeric template marks its key mistake and gives its feedback', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      const q = buildQuestion(t, 7).question as NumericQuestion;
      const key = q.errors.find((e) => e.key === true);
      expect(key, t.id).toBeDefined();
      expect(q.errors.length, t.id).toBeGreaterThanOrEqual(3);
      const r = mark(q, { kind: 'numeric', text: String(key?.value) });
      expect(r.correct, t.id).toBe(false);
      expect(r.feedback?.mistake, t.id).toBe(key?.mistake);
      expect(mark(q, { kind: 'numeric', text: String(q.answer) }).correct, t.id).toBe(true);
    }
  });

  it('true/false templates give both verdicts, on 35% to 65% of 300 seeds', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = buildQuestion(t, seed).question as TfQuestion;
        if (q.answer) trues++;
        expect(q.reason.length, t.id).toBeGreaterThan(10);
      }
      expect(trues / 300, t.id).toBeGreaterThanOrEqual(0.35);
      expect(trues / 300, t.id).toBeLessThanOrEqual(0.65);
    }
  });

  it('mcq templates show four distinct options', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (const seed of [3, 11, 19]) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
      }
    }
  });

  it('format answers, alone or in a set, can be marked correct with their own rows', () => {
    for (const t of templates.filter((x) => x.kind === 'format' || x.kind === 'set')) {
      const q = buildQuestion(t, 5).question;
      const formats = q.kind === 'set' ? (q.items.filter((i) => i.kind === 'format') as FormatQuestion[]) : [q as FormatQuestion];
      for (const f of formats) {
        const r = mark(f, { kind: 'format', rows: f.answer.map((x) => ({ label: x.label, cells: x.cells })) });
        expect(r.correct, t.id).toBe(true);
      }
    }
  });

  it('subscription income from four balances matches a hand-worked Subscriptions Account', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const q = build<NumericQuestion>('A13.subscription-income-four-balances', seed);
      const [recv, o1, a1, o2, a2] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => amount(r[1]));
      expect(q.answer, `seed ${seed}`).toBe((recv ?? 0) - (o1 ?? 0) + (o2 ?? 0) + (a1 ?? 0) - (a2 ?? 0));
      expect(q.errors.find((e) => e.key === true)?.value).toBe(recv);
    }
  });

  it('the excess of fund spending is only the part beyond the fund and its interest', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const q = build<NumericQuestion>('A13.fund-excess-charged-to-income', seed);
      const [open, interest, spent] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => amount(r[1])) as [number, number, number];
      expect(q.answer).toBe(spent - open - interest);
    }
  });

  it('legacies, life membership and capitalised entrance fees never reach the Income and Expenditure Account', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const q = build<FormatQuestion>('A13.format-income-and-expenditure', seed);
      const labels = q.answer.map((r) => r.label);
      expect(labels).not.toContain('By Legacy');
      expect(labels).not.toContain('By Life Membership Fees');
      expect(labels).not.toContain('By Sale of Old Furniture');
      if (q.conventions.includes(ENTRANCE_CAPITAL)) expect(labels).not.toContain('By Entrance Fees');
      if (q.conventions.includes(ENTRANCE_REVENUE)) expect(labels).toContain('By Entrance Fees');
    }
  });

  it('no learner-facing text names a source', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) {
          expect(s, t.id).not.toMatch(/study material|textbook/i);
        }
      }
    }
  });
});

describe('A13 case model', () => {
  it('the formula statements and the ledger statements agree over 300 random cases', () => {
    let built = 0;
    let deficits = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const rng = makeRng(`a13-case:${seed}`);
      const m = buildCase(rng);
      if (m === null) continue;
      built++;
      const x = figuresOf(m);
      if (x.surplus < 0) deficits++;
      const conventions = m.entrance?.capital ? [ENTRANCE_CAPITAL] : [];
      const b = booksFrom([openingTable(m), rpTable(m, x), closingTable(m)], conventions);
      const r = b === null ? null : rebuild(b);
      if (r === null) throw new Error(`seed ${seed}: the books could not be read`);
      expect(sameRows(ieRows(m, x), r.ie), `ie ${seed}`).toBe(true);
      expect(sameRows(bsRows(m, x), r.bs), `bs ${seed}`).toBe(true);
    }
    expect(built).toBeGreaterThan(200);
    expect(deficits).toBeGreaterThan(0);
  });

  it('every printed Receipts and Payments Account agrees and every Balance Sheet balances', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const m = buildCase(makeRng(`a13-rp:${seed}`));
      if (m === null) continue;
      const total = rpTable(m).rows.at(-1) ?? [];
      expect(total[1]).toBe(total[3]);
      const bs = bsRows(m);
      const sum = (i: 0 | 1) => bs.filter((r) => !r.subtotal).reduce((s, r) => s + (r.cells[i] ?? 0), 0);
      expect(sum(0)).toBe(sum(1));
    }
  });
});
