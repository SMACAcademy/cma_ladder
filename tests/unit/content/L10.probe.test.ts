/**
 * Examiner probe for L10. Every verdict is re-derived from the printed question alone, by a rule table
 * written here (the Indian Contract Act, 1872 as the examiner reads it), for seeds 1000 to 1400 of every
 * template. Nothing from the generator files is imported except the template list. Each test records
 * which case of its table every seed took, and fails if a case in the table never appears, so every
 * statement, scenario, event and variant is forced.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/L/L10';

const SEEDS = Array.from({ length: 401 }, (_, i) => 1000 + i);
const TF_ASK = 'State whether the statement is true or false, and give a reason.';

function build<Q extends Question>(id: string, seed: number): Q {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const money = (s: string | undefined) => Number((s ?? '').replace(/[^\d]/g, ''));
const statement = (q: TfQuestion) => q.prompt.text.slice(TF_ASK.length + 2);

/** Each row: a phrase only that statement has, and the verdict the Act gives. */
type Row = [string, boolean];

const TF: Record<string, Row[]> = {
  'L10.tf-basics': [
    ['is employed to act for another', true],
    ['No consideration is necessary', true],
    ['Only a person who has reached the age', true],
    ['A minor may act as an agent', true],
    ['authorised to carry on a business', true],
    ['cannot be created unless the agent is paid', false],
    ['A minor may validly appoint', false],
    ['A minor agent is answerable', false],
    ['must always be given in express words', false],
    ['called the third person', false],
  ],
  'L10.tf-creation': [
    ['may be given in spoken as well as', true],
    ['is worked out from the circumstances', true],
    ['led the third person to believe', true],
    ['In an emergency an agent may do', true],
    ['may arise after the act is done', true],
    ['A partner is an agent of the firm', true],
    ['A wife living with the husband', true],
    ['must always be created in writing', false],
    ['more profitable for the principal', false],
    ['can always escape a contract', false],
    ['can never be inferred', false],
    ['could easily have been reached', false],
  ],
  'L10.tf-principal': [
    ['same legal consequences as if the principal had made them', true],
    ['only the part within authority binds', true],
    ['need not recognise', true],
    ['Notice given to an agent', true],
    ['in the course of business', true],
    ['personally bound by every contract', false],
    ['bound by the whole deal', false],
    ['outside the agent’s authority', false],
    ['falsely claims', false],
    ['until passed on', false],
  ],
  'L10.tf-undisclosed': [
    ['keeps back the principal', true],
    ['merchant resident abroad', true],
    ['cannot be sued', true],
    ['may hold the agent, or the principal, or both', true],
    ['cannot afterwards hold the principal liable', true],
    ['may require performance', true],
    ['can never be held personally liable', false],
    ['can sue only the agent', false],
    ['can never enforce', false],
    ['must always go on', false],
    ['may still hold the agent liable', false],
    ['exceeds authority and misleads', false],
  ],
};

/** Each row: a phrase only those facts have, and the words the right option must open with. */
const SCENARIOS: Record<string, [string, string][]> = {
  'L10.mcq-agency-type': [
    ['signed a letter', 'Express agency'],
    ['At a family meal', 'Express agency'],
    ['in charge of', 'Implied agency'],
    ['All my purchases go through', 'Agency by estoppel'],
    ['landslide', 'Agency by necessity'],
    ['are partners in a firm', 'Agency by operation of law'],
    ['adopting the purchase', 'Agency by ratification'],
  ],
  'L10.mcq-sub-or-substituted': [
    ['distant port', 'A sub-agent properly appointed'],
    ['property broker', 'A substituted agent'],
    ['art dealer', 'A sub-agent appointed without authority'],
    ['collect debts', 'A sub-agent properly appointed'],
  ],
  'L10.mcq-principal-bound': [
    ['up to 500 bags', 'Wholly bound'],
    ['each at its own stated price', 'Bound only for the part within authority'],
    ['one lump sum', 'Not bound at all'],
    ['which was untrue', 'Not bound at all'],
  ],
};

describe('L10 examiner probe', () => {
  for (const [id, rows] of Object.entries(TF)) {
    it(`${id}: every statement gets the verdict the Act gives`, () => {
      const seen = new Set<string>();
      for (const seed of SEEDS) {
        const q = build<TfQuestion>(id, seed);
        const s = statement(q);
        const hits = rows.filter(([phrase]) => s.includes(phrase));
        // Several phrases can sit in one statement; the longest is the specific one.
        const row = hits.sort((x, y) => y[0].length - x[0].length)[0];
        expect(row, s).toBeDefined();
        expect(q.answer, s).toBe(row?.[1]);
        seen.add(row?.[0] ?? '');
      }
      expect([...rows.map((r) => r[0])].filter((p) => !seen.has(p)), id).toEqual([]);
    });
  }

  for (const [id, rows] of Object.entries(SCENARIOS)) {
    it(`${id}: every scenario opens the right option with the right conclusion`, () => {
      const seen = new Set<string>();
      for (const seed of SEEDS) {
        const q = build<McqQuestion>(id, seed);
        const text = q.prompt.text;
        const hits = rows.filter(([phrase]) => text.includes(phrase));
        const row = hits.sort((x, y) => y[0].length - x[0].length)[0];
        expect(row, text).toBeDefined();
        expect(answerText(q).startsWith(row?.[1] ?? '?'), `${text} => ${answerText(q)}`).toBe(true);
        expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
        seen.add(row?.[0] ?? '');
      }
      expect(rows.map((r) => r[0]).filter((p) => !seen.has(p)), id).toEqual([]);
    });
  }

  it('L10.mcq-delegate-liability: who answers follows Sections 192 to 195', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L10.mcq-delegate-liability', seed);
      const t = q.prompt.text;
      const a = answerText(q);
      let want: RegExp;
      if (t.includes('forged a receipt')) want = /^From either/;
      else if (t.includes('negligently sold')) want = /^Only from/;
      else if (t.includes('promised to do the work personally')) want = /^Only from/;
      else if (t.includes('After careful enquiry')) want = /^Only from/;
      else if (t.includes('Without any enquiry')) want = /^From either/;
      else throw new Error(t);
      expect(a).toMatch(want);
      seen.add(t.slice(0, 12) + want.source);
      if (t.includes('After careful enquiry')) {
        // The named person, not the agent, answers.
        const named = /enquiry (.+?) named (.+?),/.exec(t);
        expect(a).toBe(`Only from ${named?.[2]}`);
      }
      if (t.includes('negligently sold')) {
        const agent = /of .+?, (.+?) appointed/.exec(t);
        expect(a).toBe(`Only from ${agent?.[1]}`);
      }
    }
    expect(seen.size).toBeGreaterThan(5);
  });

  it('L10.mcq-who-pays-seller: Section 230 and Sections 233 and 234', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L10.mcq-who-pays-seller', seed);
      const t = q.prompt.text;
      const a = answerText(q);
      expect(t.endsWith('Whom can the seller sue for the price?')).toBe(true);
      if (t.includes('I am buying this timber as agent')) {
        seen.add('named');
        expect(a).toMatch(/^Only /);
        expect(t).toContain(`as agent for ${a.replace('Only ', '')}”`);
      } else if (t.includes('whose name I cannot give') || t.includes('merchant resident in Dubai')) {
        seen.add(t.includes('Dubai') ? 'abroad' : 'unnamed');
        expect(a).toMatch(/^Either .+ or .+, or both$/);
      } else if (t.includes('cannot be sued')) {
        seen.add('cannot-sue');
        expect(t.startsWith(a.replace('Only ', ''))).toBe(true);
      } else if (t.includes('I will look only to')) {
        seen.add('looked');
        expect(t.startsWith(a.replace('Only ', ''))).toBe(true);
      } else throw new Error(t);
    }
    expect(seen.size).toBe(5);
  });

  it('L10.mcq-excess-amount: the separable part, or nil on a lump sum over two different goods', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L10.mcq-excess-amount', seed);
      const t = q.prompt.text;
      expect(t).toMatch(/bags of cement/);
      expect(t).toMatch(/bags of lime/);
      if (t.includes('lump sum')) {
        seen.add('lump');
        expect(answerText(q)).toBe('Nil');
      } else {
        seen.add('separate');
        expect(money(answerText(q))).toBe(money(/bags of cement for ₹ ([\d,]+)/.exec(t)?.[1]));
      }
    }
    expect(seen.size).toBe(2);
  });

  it('no wrong option in the agency-type question calls estoppel or necessity by their parent, implied', () => {
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L10.mcq-agency-type', seed);
      if (['Agency by estoppel', 'Agency by necessity'].includes(answerText(q))) expect(q.options.map((o) => o.text)).not.toContain('Implied agency');
    }
  });
});
