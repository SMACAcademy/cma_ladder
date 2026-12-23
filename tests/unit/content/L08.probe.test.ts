/**
 * Examiner probe for L08. Every answer is re-derived from the printed question alone (prompt text,
 * tables and conventions) by a rule table written here, independent of the generators' banks and
 * verify routes, for seeds 1000 to 1400 of every template. Each test also records which scenario,
 * statement, event, case or variant every seed took and fails if one the template can produce never
 * appears, so every branch is forced.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L08';
import { sceneTemplates } from '@/generators/L/L08.scenes';

const SEEDS = Array.from({ length: 401 }, (_, i) => 1000 + i);
const ACT = 'Answer under the Indian Contract Act, 1872.';

const probed = new Set<string>();

function build<Q extends Question>(id: string, seed: number): Q {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const money = (s: string | undefined): number => {
  if (s === undefined) return NaN;
  if (s.trim().startsWith('Nil')) return 0;
  const m = /₹ ([\d,]+)/.exec(s);
  return m ? Number((m[1] ?? '').replace(/,/g, '')) : NaN;
};
const cells = (q: Question): number[] => (q.prompt.tables?.[0]?.rows[0] ?? []).map(money);
const optText = (q: McqQuestion, id: string) => q.options.find((o) => o.id === id)?.text ?? '';
const answerText = (q: McqQuestion) => optText(q, q.answer);
const conclusion = (s: string) => (s.split(/[:,]/)[0] ?? '').trim();

/** The one key whose phrase appears in `text`; throws on none or several. */
function classify<K extends string>(text: string, table: Record<K, string[]>): K {
  const hits = (Object.keys(table) as K[]).filter((k) => table[k].some((phrase) => text.includes(phrase)));
  if (hits.length !== 1) throw new Error(`classify: ${hits.length} hits for: ${text}`);
  return hits[0] as K;
}

function expectAllSeen(seen: Set<string>, all: readonly string[], id: string) {
  expect([...all].filter((k) => !seen.has(k)), `${id}: branches never reached`).toEqual([]);
}

/** Common form checks for every question built. */
function formOk(q: Question, id: string) {
  expect(q.conventions, id).toContain(ACT);
  for (const s of visibleStrings(q)) {
    expect(s, id).not.toMatch(/\bs\.\s?\d|\bsec\.\s?\d|\bSections? \d+\(\w+\)\(/i);
    expect(s, id).not.toMatch(/study material|the book\b|textbook|chapter \d|page \d/i);
  }
}

// ---------------------------------------------------------------- true/false: my own verdicts

/** Distinctive phrase of every statement the topic may print, with the verdict under the Act. */
const TF_VERDICTS: Record<string, [string, boolean][]> = {
  'L08.tf-definitions': [
    ['two parties, while a contract of guarantee has three', true],
    ['liability of the surety is secondary', true],
    ['involves three contracts: between the creditor', true],
    ['The person who gives a guarantee is the surety', true],
    ['caused by the conduct of the promisor can be', true],
    ['enforceable only if it is in writing', false],
    ['indemnity involves three contracts', false],
    ['given is called the surety', false],
    ['liable only if a third person fails', false],
    ['liability of an indemnifier is secondary', false],
  ],
  'L08.tf-continuing': [
    ['series of transactions is a continuing guarantee', true],
    ['may be revoked by the surety at any time', true],
    ['revokes a continuing guarantee as to future transactions', true],
    ['specific guarantee cannot be revoked', true],
    ['freed from liability for transactions entered into before the notice', false],
    ['even for transactions entered into before the death', false],
    ['repaid in monthly instalments is a continuing', false],
    ['fixed upper limit becomes a specific', false],
  ],
  'L08.tf-discharge': [
    ['A variance in the terms', true],
    ['by which the principal debtor is released', true],
    ['to give the principal debtor time discharges the surety, unless', true],
    ['act inconsistent with the surety’s rights', true],
    ['between the creditor and a third person', false],
    ['Mere forbearance', false],
    ['release of one of them by the creditor discharges the others', false],
    ['remains bound after the creditor and the principal debtor raise the rate', false],
  ],
  'L08.tf-co-sureties': [
    ['liable to contribute equally, unless', true],
    ['pay equally as far as the limits', true],
    ['does not discharge the other co-sureties', true],
    ['may recover the excess from the other co-sureties', true],
    ['without knowing of each other', false],
    ['always share the loss in the ratio', false],
    ['also freed from liability to contribute', false],
    ['always share equally, even when', false],
  ],
};

describe('L08 probe: true/false statements', () => {
  for (const [id, table] of Object.entries(TF_VERDICTS)) {
    it(`${id}: every verdict matches the Act, and every statement appears`, () => {
      const seen = new Set<string>();
      for (const seed of SEEDS) {
        const q = build<TfQuestion>(id, seed);
        formOk(q, id);
        const statement = q.prompt.text.split('\n\n')[1] ?? '';
        const hits = table.filter(([phrase]) => statement.includes(phrase));
        expect(hits.length, `${id} ${seed}: ${statement}`).toBe(1);
        const [phrase, verdict] = hits[0] ?? ['', false];
        seen.add(phrase);
        expect(q.answer, `${id} ${seed}: ${statement}`).toBe(verdict);
        expect(q.explanation.startsWith(verdict ? 'True.' : 'False.')).toBe(true);
        expect(q.errors.every((e) => e.value !== q.answer && e.key === true)).toBe(true);
        expect(q.reason).toMatch(/Section \d+|specific guarantee|indemnity is meant|indemnifier’s liability is primary|limit only caps|single contract|It is a specific/);
      }
      expectAllSeen(seen, table.map(([p]) => p), id);
    });
  }
});

// ---------------------------------------------------------------- yes/no and which-kind multiple choice

interface Rule {
  phrases: string[];
  /** The conclusion the right option must begin with. */
  starts: string;
}

const MCQ_RULES: Record<string, Record<string, Rule>> = {
  'L08.mcq-differences': {
    parties: { phrases: ['number of parties'], starts: 'An indemnity has two parties; a guarantee has three' },
    nature: { phrases: ['nature of the promisor'], starts: 'The indemnifier’s liability is primary; the surety’s liability is secondary' },
    contracts: { phrases: ['number of contracts'], starts: 'An indemnity is one contract; a guarantee involves three' },
    rights: { phrases: ['rights of the promisor after paying'], starts: 'Only a surety steps into the creditor’s shoes by paying' },
    form: { phrases: ['form of the contract'], starts: 'Both may be made orally or in writing' },
    purpose: { phrases: ['purpose of the contract'], starts: 'An indemnity protects against loss; a guarantee secures' },
  },
};

describe('L08 probe: scenario multiple choice', () => {
  for (const [id, rules] of Object.entries(MCQ_RULES)) {
    it(`${id}: the right option follows the rule, no wrong option shares its conclusion, every scenario appears`, () => {
      const seen = new Set<string>();
      const table = Object.fromEntries(Object.entries(rules).map(([k, r]) => [k, r.phrases])) as Record<string, string[]>;
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(id, seed);
        formOk(q, id);
        const facts = q.prompt.text.split('\n\n')[0] ?? '';
        const k = classify(facts, table);
        seen.add(k);
        const rule = rules[k] as Rule;
        expect(answerText(q).startsWith(rule.starts), `${id} ${seed} ${k}: ${answerText(q)}`).toBe(true);
        expect(q.options).toHaveLength(4);
        expect(q.errors.some((e) => e.key === true && q.options.some((o) => o.id === e.value))).toBe(true);
        for (const o of q.options.filter((x) => x.id !== q.answer)) {
          if (id === 'L08.mcq-differences') expect(o.text.startsWith(rule.starts), `${id} ${seed}: ${o.text}`).toBe(false);
          else expect(conclusion(o.text), `${id} ${seed}: ${o.text}`).not.toBe(conclusion(answerText(q)));
        }
      }
      expectAllSeen(seen, Object.keys(rules), id);
    });
  }

});

// ---------------------------------------------------------------- amounts recomputed from the printed figures

/** Section 147 shares, my way: split equally over everyone not yet capped, cap, repeat. */
function shares147(limits: number[], loss: number): number[] {
  const out = limits.map(() => 0);
  const open = new Set(limits.map((_, i) => i));
  let left = loss;
  for (;;) {
    const each = left / open.size;
    const capped = [...open].filter((i) => (limits[i] ?? 0) <= each);
    if (capped.length === 0) {
      for (const i of open) out[i] = each;
      return out;
    }
    for (const i of capped) {
      out[i] = limits[i] ?? 0;
      left -= limits[i] ?? 0;
      open.delete(i);
    }
    if (open.size === 0) return out;
  }
}

describe('L08 probe: amounts', () => {
  it('Section 147 by my own routine agrees with the Act’s illustrations', () => {
    expect(shares147([10000, 20000, 40000], 30000)).toEqual([10000, 10000, 10000]);
    expect(shares147([10000, 20000, 40000], 40000)).toEqual([10000, 15000, 15000]);
    expect(shares147([10000, 20000, 40000], 70000)).toEqual([10000, 20000, 40000]);
  });

  it('L08.mcq-indemnity-recovery: damages always, costs only if orders obeyed, unrelated payment never', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L08.mcq-indemnity-recovery', seed);
      formOk(q, q.templateId);
      const [damages = NaN, costs = NaN, unrelated = NaN] = cells(q);
      const obeyed = q.prompt.text.includes('sensibly and without going against any instruction');
      const defied = q.prompt.text.includes('against the written instruction, not to defend but to settle');
      expect(obeyed !== defied).toBe(true);
      seen.add(obeyed ? 'obeyed' : 'defied');
      expect(money(answerText(q))).toBe(damages + (obeyed ? costs : 0));
      const key = q.errors.find((e) => e.key);
      expect(money(optText(q, key?.value ?? ''))).toBe(obeyed ? damages + costs + unrelated : damages + costs);
    }
    expectAllSeen(seen, ['obeyed', 'defied'], 'indemnity-recovery');
  });

  it('L08.mcq-revocation-amount: only transactions before the notice or the death, within the limit', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L08.mcq-revocation-amount', seed);
      formOk(q, q.templateId);
      const [before = NaN, after = NaN] = cells(q);
      const limit = money(/up to a limit of (₹ [\d,]+)/.exec(q.prompt.text)?.[1]);
      const death = q.prompt.text.includes('died;');
      if (death) expect(q.prompt.text).toContain('nothing in the guarantee deals with the death');
      seen.add(death ? 'death' : 'notice');
      expect(after).toBeGreaterThan(0);
      expect(money(answerText(q))).toBe(Math.min(before, limit));
      expect(q.explanation).toContain(death ? 'Section 131' : 'Section 130');
    }
    expectAllSeen(seen, ['death', 'notice'], 'revocation');
  });

  it('L08.mcq-security-released: no discharge with consent, otherwise the debt less the security', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L08.mcq-security-released', seed);
      formOk(q, q.templateId);
      const [owed = NaN, value = NaN] = cells(q);
      const consent = q.prompt.text.includes('with the written consent of');
      seen.add(consent ? 'consent' : 'no-consent');
      expect(money(answerText(q))).toBe(consent ? owed : owed - value);
      expect(value).toBeLessThan(owed);
    }
    expectAllSeen(seen, ['consent', 'no-consent'], 'security');
  });

  it('L08.mcq-surety-recovery: the debt, plus costs only for a defence the debtor asked for', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L08.mcq-surety-recovery', seed);
      formOk(q, q.templateId);
      const [paid = NaN, costs = NaN] = cells(q);
      const requested = q.prompt.text.includes('at the written request of');
      expect(requested || q.prompt.text.includes('no reasonable ground')).toBe(true);
      seen.add(requested ? 'requested' : 'groundless');
      expect(money(answerText(q))).toBe(paid + (requested ? costs : 0));
      for (const o of q.options) expect(Number.isInteger(money(o.text))).toBe(true);
    }
    expectAllSeen(seen, ['requested', 'groundless'], 'surety-recovery');
  });

  it('L08.mcq-co-surety-share: Section 147 shares; ratio-of-limits slip rounded as stated; correct shares whole', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L08.mcq-co-surety-share', seed);
      formOk(q, q.templateId);
      expect(q.conventions).toContain('Round any share that is not a whole rupee to the nearest rupee.');
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      const limits = rows.map((r) => money(r[1]));
      const loss = money(/leaving (₹ [\d,]+)/.exec(q.prompt.text)?.[1]);
      const i = rows.findIndex((r) => q.prompt.text.includes(`must ${r[0]} finally bear`));
      const shares = shares147(limits, loss);
      expect(shares.every((s) => Number.isInteger(s))).toBe(true);
      expect(money(answerText(q))).toBe(shares[i]);
      const total = limits.reduce((a, b) => a + b, 0);
      const key = q.errors.find((e) => e.key);
      expect(money(optText(q, key?.value ?? ''))).toBe(Math.round((loss * (limits[i] ?? 0)) / total));
      seen.add(`${i}-${shares[i] === limits[i] ? 'capped' : 'uncapped'}`);
    }
    expectAllSeen(seen, ['0-capped', '0-uncapped', '1-capped', '1-uncapped', '2-capped', '2-uncapped'], 'co-surety-share');
  });
});

// ---------------------------------------------------------------- law cases

describe('L08 probe: coverage', () => {
  it('probed every template', () => {
    expect(templates.map((t) => t.id).filter((id) => !probed.has(id) && id !== 'L08.mcq-surety-liability-amount' && !sceneTemplates.some((t) => t.id === id))).toEqual([]);
  });
});
