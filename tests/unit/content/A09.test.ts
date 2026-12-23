import { describe, expect, it } from 'vitest';
import type {
  EntryQuestion,
  FormatQuestion,
  McqQuestion,
  NumericQuestion,
  Question,
  Response,
  TfQuestion,
} from '@/content/types';
import { disposal, schedule, slmAnnual } from '@/engine/accounting/depreciation';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness } from '@/generators/harness';
import { own as ownTemplates, templates } from '@/generators/A/A09';
import { ALL_ASSETS, PUT_TO_USE, hasLedger } from '@/generators/A/A09.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const PART_1_IDS: [string, Question['kind'], Question['difficulty']][] = [
  ['A09.slm-annual', 'numeric', 'easy'],
  ['A09.slm-rate-from-life', 'numeric', 'easy'],
  ['A09.wdv-annual', 'numeric', 'easy'],
  ['A09.wdv-second-year', 'numeric', 'medium'],
  ['A09.book-value-after-n', 'numeric', 'medium'],
  ['A09.prorata-purchase', 'numeric', 'medium'],
  ['A09.prorata-two-assets', 'numeric', 'complex'],
  ['A09.residual-from-charge', 'numeric', 'medium'],
  ['A09.disposal-slm-profit', 'numeric', 'medium'],
  ['A09.disposal-wdv-prorata', 'numeric', 'complex'],
  ['A09.amortise-intangible', 'numeric', 'easy'],
  ['A09.total-dep-mixed-assets', 'numeric', 'complex'],
  ['A09.cost-to-capitalise', 'numeric', 'easy'],
  ['A09.tf-wdv-uniform-charge', 'tf', 'easy'],
  ['A09.tf-land-not-depreciated', 'tf', 'easy'],
  ['A09.tf-depreciation-cash', 'tf', 'easy'],
  ['A09.tf-amortisation-vs-depreciation', 'tf', 'easy'],
  ['A09.tf-provision-account-asset-at-cost', 'tf', 'medium'],
  ['A09.mcq-identify-method', 'mcq', 'easy'],
  ['A09.mcq-factor-not-relevant', 'mcq', 'easy'],
  ['A09.mcq-effect-on-profit', 'mcq', 'medium'],
  ['A09.mcq-cause-of-depreciation', 'mcq', 'easy'],
  ['A09.mcq-method-suits-asset', 'mcq', 'medium'],
  ['A09.mcq-internal-or-external', 'mcq', 'easy'],
  ['A09.mcq-kind-of-loss', 'mcq', 'medium'],
  ['A09.mcq-sale-result', 'mcq', 'medium'],
  ['A09.mcq-sale-with-provision', 'mcq', 'complex'],
  ['A09.mcq-book-value-after-part-year', 'mcq', 'complex'],
  ['A09.mcq-cost-from-book-value', 'mcq', 'complex'],
];

const CONCEPTS = new Set(['c1', 'c2', 'c3', 'c4', 'c6', 'c7']);

function byId(id: string): Template {
  const t = [...ownTemplates, ...templates].find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

function build<Q extends Question>(id: string, seed: number): Q {
  return buildQuestion(byId(id), seed).question as Q;
}

/** Read an amount back out of a cell such as '₹ 1,20,000', '8 years' or 'Nil'. */
function amount(cell: string | undefined): number {
  if (cell === undefined) throw new Error('missing cell');
  if (cell.trim() === 'Nil') return 0;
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
    case 'entry': {
      // Raise the first debit and the first credit alike, so the entry still balances.
      const dr = q.answer.findIndex((l) => l.side === 'dr');
      const cr = q.answer.findIndex((l) => l.side === 'cr');
      return { ...q, answer: q.answer.map((l, i) => (i === dr || i === cr ? { ...l, amount: l.amount + 1000 } : l)) };
    }
    case 'format': {
      const at = q.answer.findIndex((r) => !r.given && !r.subtotal);
      return {
        ...q,
        answer: q.answer.map((r, i) => (i === at ? { ...r, cells: r.cells.map((c) => (c === null ? null : c + 1000)) } : r)),
      };
    }
    case 'set':
      return { ...q, items: q.items.map((item, i) => (i === 0 ? (tampered(item) as typeof item) : item)) };
    case 'long':
      return { ...q, steps: [...q.steps].reverse() };
  }
}

describe('A09 depreciation generators, part 1', () => {
  it('has every part 1 template with the planned kind, difficulty and topic', () => {
    for (const [id, kind, difficulty] of PART_1_IDS) {
      const t = byId(id);
      expect(t.kind, id).toBe(kind);
      expect(t.difficulty, id).toBe(difficulty);
      expect(t.topicId, id).toBe('A09');
      expect(CONCEPTS.has(t.conceptId), id).toBe(true);
    }
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
  });

  it('fits the exam: 18 templates or more, 70% mcq, five mcq at each difficulty, unique ids, every concept served', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    expect(templates.length).toBeGreaterThanOrEqual(18);
    const mcq = templates.filter((t) => t.kind === 'mcq');
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    for (const c of ['c1', 'c2', 'c3', 'c4', 'c6', 'c7']) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
  });

  it('all A09 templates pass the harness over 300 seeds within 20 s', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 20_000);

  it('A09.slm-annual seed 1 matches the engine recomputed from the prompt table', () => {
    const q = build<NumericQuestion>('A09.slm-annual', 1);
    const [cost, residual, life] = (q.prompt.tables?.[0]?.rows[0] ?? []).map(amount);
    expect(q.answer).toBe(slmAnnual(cost as number, residual as number, life as number));
    expect(Number.isInteger(q.answer)).toBe(true);
    expect(q.errors.some((e) => e.key === true && e.value === Math.round((cost as number) / (life as number)))).toBe(true);
  });

  it('A09.wdv-second-year answers match a schedule built from the prompt', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const q = build<NumericQuestion>('A09.wdv-second-year', seed);
      const [cost, rate] = (q.prompt.tables?.[0]?.rows[0] ?? []).map(amount);
      const lines = schedule({ cost: cost as number, residual: 0, ratePct: rate as number, purchasedMonth: 12 }, 'wdv', 2);
      expect(q.answer).toBe(lines[1]?.depreciation);
    }
  });

  it('A09.disposal-slm-profit gives the signed result the engine gives', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const q = build<NumericQuestion>('A09.disposal-slm-profit', seed);
      const [cost, residual, life, years, proceeds] = (q.prompt.tables?.[0]?.rows[0] ?? []).map(amount);
      const d = disposal(
        { cost: cost as number, residual: residual as number, lifeYears: life as number, purchasedMonth: 12 },
        'slm',
        years as number,
        0,
        proceeds as number,
        false,
      );
      expect(q.answer).toBe(d.profitOrLoss);
      expect(q.display.startsWith(q.answer > 0 ? 'Profit' : 'Loss')).toBe(true);
    }
  });

  it('hand-checked: cost to capitalise excludes the two revenue items', () => {
    for (const seed of [1, 2, 3]) {
      const q = build<NumericQuestion>('A09.cost-to-capitalise', seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      expect(rows).toHaveLength(5);
      const all = rows.reduce((s, r) => s + amount(r[1]), 0);
      expect(q.answer).toBeLessThan(all);
      expect(q.errors.find((e) => e.key === true)?.value).toBe(all);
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

  it('true/false templates produce both verdicts and a reason', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const seen = new Set<boolean>();
      for (let seed = 1; seed <= 60; seed++) {
        const q = buildQuestion(t, seed).question as TfQuestion;
        seen.add(q.answer);
        expect(q.reason.length, t.id).toBeGreaterThan(10);
        expect(q.errors.every((e) => e.value !== q.answer), t.id).toBe(true);
      }
      expect(seen.size, t.id).toBe(2);
    }
  });

  it('true/false templates are true on 35% to 65% of 300 seeds', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 300; seed++) if ((buildQuestion(t, seed).question as TfQuestion).answer) trues++;
      expect(trues / 300, t.id).toBeGreaterThanOrEqual(0.35);
      expect(trues / 300, t.id).toBeLessThanOrEqual(0.65);
    }
  });

  it('mcq-effect-on-profit states the asset-account convention and speaks of book value', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const q = build<McqQuestion>('A09.mcq-effect-on-profit', seed);
      expect(q.conventions).toContain('Depreciation is credited directly to the asset account.');
      for (const o of q.options) expect(o.text).toMatch(/book value of the asset/);
    }
  });

  it('every verify rejects a question whose answer has been tampered with', () => {
    for (const t of templates) {
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const q = buildQuestion(t, seed).question;
        expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
        expect(t.verify(tampered(q)), `${t.id} seed ${seed}`).toBe(false);
      }
    }
  });

  it('mcq templates show four distinct options', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const q = buildQuestion(t, 11).question as McqQuestion;
      expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
    }
  });

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) prompts.add(buildQuestion(t, seed).question.prompt.text);
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });
});

// ---------------------------------------------------------------- part 2: entry, format, set, long

const PART_2_IDS: [string, Question['kind'], Question['difficulty']][] = [
  ['A09.entry-purchase-with-installation', 'entry', 'easy'],
  ['A09.entry-annual-charge-direct', 'entry', 'easy'],
  ['A09.entry-annual-charge-provision', 'entry', 'medium'],
  ['A09.entry-transfer-to-pl', 'entry', 'easy'],
  ['A09.entry-disposal-loss', 'entry', 'medium'],
  ['A09.entry-disposal-provision-method', 'entry', 'complex'],
  ['A09.format-asset-account-one-year', 'format', 'medium'],
];

const PART_2 = new Set(PART_2_IDS.map(([id]) => id));

/** The response a learner who knows the answer would give. */
function correctResponse(q: Question): Response {
  switch (q.kind) {
    case 'entry':
      return { kind: 'entry', lines: q.answer.map((l) => ({ ...l })) };
    case 'format':
      return { kind: 'format', rows: q.answer.map((r) => ({ label: r.label, cells: [...r.cells] })) };
    case 'set':
      return { kind: 'set', items: q.items.map(correctResponse) };
    case 'long':
      return { kind: 'long', tickedSteps: q.steps.map((_, i) => i) };
    case 'numeric':
      return { kind: 'numeric', text: String(q.answer) };
    case 'tf':
      return { kind: 'tf', value: q.answer };
    case 'mcq':
      return { kind: 'mcq', option: q.answer };
  }
}

/**
 * Split a ledger account into years: each year ends with its 'Balance c/d' row and the 'Total' row
 * after it, if any. Every year's debits must equal its credits, and a total row must show that sum.
 */
function yearsBalance(q: FormatQuestion): string[] {
  const problems: string[] = [];
  let dr = 0;
  let cr = 0;
  let closed = false;
  let years = 0;
  q.answer.forEach((row, i) => {
    if (row.subtotal) {
      if (!closed || row.cells[0] !== dr || row.cells[1] !== cr) problems.push(`row ${i}: total does not match`);
      dr = 0;
      cr = 0;
      closed = false;
      return;
    }
    if (closed) {
      dr = 0;
      cr = 0;
      closed = false;
    }
    dr += row.cells[0] ?? 0;
    cr += row.cells[1] ?? 0;
    if (/balance c\/d/i.test(row.label)) {
      years += 1;
      if (dr !== cr) problems.push(`year ${years}: Dr ${dr} and Cr ${cr} differ`);
      closed = true;
    }
  });
  if (years === 0) problems.push('no balancing row');
  return problems;
}

describe('A09 depreciation generators, part 2', () => {
  it('has every part 2 template with the planned kind, difficulty and topic', () => {
    for (const [id, kind, difficulty] of PART_2_IDS) {
      const t = byId(id);
      expect(t.kind, id).toBe(kind);
      expect(t.difficulty, id).toBe(difficulty);
      expect(t.topicId, id).toBe('A09');
      expect(CONCEPTS.has(t.conceptId), id).toBe(true);
    }
  });

  it('every format template balances each year', () => {
    for (const t of templates.filter((x) => x.kind === 'format')) {
      for (let seed = 1; seed <= 50; seed++) {
        const q = buildQuestion(t, seed).question as FormatQuestion;
        expect(yearsBalance(q), `${t.id} seed ${seed}`).toEqual([]);
        expect(q.columns, t.id).toEqual(['Dr ₹', 'Cr ₹']);
        for (const row of q.answer) {
          const side = row.label.startsWith('To ') ? 0 : row.label.startsWith('By ') ? 1 : -1;
          if (side === -1) expect(row.subtotal, `${t.id} ${row.label}`).toBe(true);
          else expect(row.cells[1 - side], `${t.id} ${row.label}`).toBeNull();
        }
      }
    }
  });

  it('the correct response scores full marks for every part 2 template', () => {
    for (const t of ownTemplates.filter((x) => PART_2.has(x.id))) {
      for (let seed = 1; seed <= 50; seed++) {
        const q = buildQuestion(t, seed).question;
        const r = mark(q, correctResponse(q));
        expect(r.correct, `${t.id} seed ${seed}`).toBe(true);
        expect(r.score, `${t.id} seed ${seed}`).toBe(r.maxScore);
        expect(r.maxScore, `${t.id} seed ${seed}`).toBe(q.marks);
      }
    }
  });

  it('every entry marks its key mistake with feedback and offers two or three distractor accounts', () => {
    const entries = ownTemplates.filter((x) => x.kind === 'entry');
    expect(entries).toHaveLength(6);
    for (const t of entries) {
      for (const seed of [1, 2, 3, 4, 5]) {
        const q = buildQuestion(t, seed).question as EntryQuestion;
        const key = q.errors.find((e) => e.key === true);
        expect(key, t.id).toBeDefined();
        const r = mark(q, { kind: 'entry', lines: key?.value ?? [] });
        expect(r.correct, t.id).toBe(false);
        expect(r.feedback?.mistake, t.id).toBe(key?.mistake);
        const used = new Set(q.answer.map((l) => l.account));
        const spare = q.accounts.filter((a) => !used.has(a));
        expect(spare.length, t.id).toBeGreaterThanOrEqual(2);
        expect(spare.length, t.id).toBeLessThanOrEqual(3);
        expect(q.narration, t.id).toMatch(/^Being [^.]+\.$/);
      }
    }
  });

  it('sale proceeds stay below 90% of original cost in every disposal template', () => {
    const readers: Record<string, (q: Question) => [number, number]> = {
      'A09.entry-disposal-loss': (q) => [amount(q.prompt.tables?.[0]?.rows[0]?.[1]), amount(q.prompt.tables?.[0]?.rows[0]?.[3])],
      'A09.entry-disposal-provision-method': (q) => [amount(q.prompt.tables?.[0]?.rows[0]?.[1]), amount(q.prompt.tables?.[0]?.rows[0]?.[3])],
    };
    for (const [id, read] of Object.entries(readers)) {
      for (let seed = 1; seed <= 300; seed++) {
        const [cost, proceeds] = read(build(id, seed));
        expect(proceeds, `${id} seed ${seed}`).toBeGreaterThan(0);
        expect(proceeds, `${id} seed ${seed}`).toBeLessThan(0.9 * cost);
      }
    }
  });

  it('every A09 template whose prompt mentions a purchase date says when the asset was put to use', () => {
    const DATE = String.raw`\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}`;
    const mentionsPurchase = (q: Question) =>
      new RegExp(String.raw`\b(?:bought|purchase)\b[^.]*?\bon ${DATE}`).test(q.prompt.text) ||
      (q.prompt.tables ?? []).some((t) => t.head.some((h) => /bought/i.test(h)) || t.rows.some((r) => r.some((c) => /\bbought\b/i.test(c))));
    const saysInPrompt = (q: Question) =>
      /put (?:it )?(?:in)?to use|started using it the same day|ready for use that day/i.test(
        [q.prompt.text, ...(q.prompt.tables ?? []).flatMap((t) => t.head)].join(' '),
      );
    const check = (t: Template, q: Question, where: string) => {
      if (!mentionsPurchase(q)) return;
      if (PART_2.has(t.id)) expect(q.conventions, where).toContain(PUT_TO_USE);
      else expect(q.conventions.includes(PUT_TO_USE) || saysInPrompt(q), where).toBe(true);
    };
    let checked = 0;
    for (const t of templates) {
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        check(t, q, `${t.id} seed ${seed}`);
        if (q.kind === 'set') q.items.forEach((item, i) => check(t, item, `${t.id} seed ${seed} item ${i}`));
        if (mentionsPurchase(q)) checked++;
      }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('every scenario asset is recorded in a named account', () => {
    expect(ALL_ASSETS.filter((a) => !hasLedger(a))).toEqual([]);
  });

  it('entry-purchase-with-installation capitalises the extra charges', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const q = build<EntryQuestion>('A09.entry-purchase-with-installation', seed);
      const paid = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + amount(r[1]), 0);
      expect(q.answer).toHaveLength(2);
      expect(q.answer.find((l) => l.side === 'dr')?.amount).toBe(paid);
      expect(q.answer.find((l) => l.side === 'cr')?.account).toBe('Bank A/c');
      expect(q.accounts).toContain('Purchases A/c');
      expect(q.errors.find((e) => e.key === true)?.value.some((l) => /(Expenses|Inwards) A\/c$/.test(l.account))).toBe(true);
    }
  });

  it('format templates state the years, method, rate and part-year rule', () => {
    for (const t of templates.filter((x) => x.kind === 'format')) {
      for (const seed of [1, 2, 3]) {
        const q = buildQuestion(t, seed).question as FormatQuestion;
        const all = q.conventions.join(' ');
        expect(all, t.id).toMatch(/straight-line|written-down value/);
        expect(all, t.id).toMatch(/\d+%/);
        expect(all, t.id).toMatch(/months/);
        expect(q.prompt.text, t.id).toMatch(/prepare .+ for the (year|two years|three years) ended/i);
        expect(q.prompt.text, t.id).toMatch(
          /\d{1,2} (April|May|June|July|August|September|October|November|December|January|February|March) \d{4}/,
        );
      }
    }
  });
});
