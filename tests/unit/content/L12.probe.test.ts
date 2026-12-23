/**
 * Examiner probe for L12. Every answer is decided again from the printed question alone by a rule
 * table written here: the facts are recognised by their own wording, and the verdict follows from the
 * provision of the Sale of Goods Act, 1930 that applies (Sections 11 to 17 and caveat emptor). Seeds
 * 1000 to 1300 of every template are probed, and each test records which case of the bank (and which
 * branch of a set or long answer) every seed drew, failing if a case never appears.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L12';
import { sceneTemplates } from '@/generators/L/L12.scenes';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);
const ACT = 'Answer under the Sale of Goods Act, 1930.';
const probed = new Set<string>();

function build<Q extends Question>(id: string, seed: number): Q {
  probed.add(id);
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const keyText = (q: McqQuestion) => q.options.find((o) => o.id === q.errors.find((e) => e.key === true)?.value)?.text ?? '';
const statement = (q: TfQuestion) => q.prompt.text.split('\n\n').slice(1).join('\n\n');

function mcqForm(q: McqQuestion) {
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
  const wrong = q.options.filter((o) => o.id !== q.answer).map((o) => o.id).sort();
  expect(q.errors.map((e) => e.value).sort()).toEqual(wrong);
  expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
  for (const e of q.errors) expect(e.mistake.length * e.why.length).toBeGreaterThan(0);
  // A Yes/No answer never shares its verdict with a wrong option.
  const verdict = /^(Yes|No)\b/.exec(answerText(q))?.[1];
  if (verdict !== undefined) for (const o of q.options.filter((x) => x.id !== q.answer)) expect(o.text.startsWith(verdict), o.text).toBe(false);
}

/** The one rule of a table that fits the text; fails when none or several fit. */
function one<R extends { re: RegExp }>(table: R[], text: string): R {
  const hits = table.filter((r) => r.re.test(text));
  expect(hits.length, text).toBe(1);
  return hits[0] as R;
}

const W = '([A-Z][a-z]+)';
const FIRM = '([A-Z][a-z]+ [A-Z][a-z]+)';
const rx = (s: string) => new RegExp(s);

// ---------------------------------------------------------------- true/false rule tables

interface TfRule {
  re: RegExp;
  verdict: boolean;
}

function probeTf(id: string, rules: TfRule[]) {
  const seen = new Set<RegExp>();
  for (const seed of SEEDS) {
    const q = build<TfQuestion>(id, seed);
    const r = one(rules, statement(q));
    seen.add(r.re);
    expect(q.answer, statement(q)).toBe(r.verdict);
    expect(q.marks).toBe(2);
    expect(q.errors).toHaveLength(1);
    expect(q.errors[0]?.value).toBe(!r.verdict);
    expect(q.errors[0]?.key).toBe(true);
    expect(q.conventions).toEqual([ACT]);
    expect(q.reason).toMatch(/Sections? 1[1-7]|caveat emptor/i);
  }
  expect(seen.size, id).toBe(rules.length);
}

// ---------------------------------------------------------------- multiple-choice rule tables

interface McqRule {
  re: RegExp;
  /** The answer a sound learner gives: a pattern, or a function of the facts' captures. */
  answer: RegExp | ((m: RegExpExecArray) => RegExp);
  /** The key slip, as a pattern (or a function of the captures). */
  key: RegExp | ((m: RegExpExecArray) => RegExp);
}

function probeMcq(id: string, rules: McqRule[], conventions: string[] = [ACT], extra?: (q: McqQuestion, m: RegExpExecArray) => void) {
  const seen = new Set<RegExp>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    mcqForm(q);
    const facts = q.prompt.text;
    const r = one(rules, facts);
    seen.add(r.re);
    const m = r.re.exec(facts) as RegExpExecArray;
    const ans = typeof r.answer === 'function' ? r.answer(m) : r.answer;
    const key = typeof r.key === 'function' ? r.key(m) : r.key;
    expect(answerText(q), facts).toMatch(ans);
    for (const o of q.options.filter((x) => x.id !== q.answer)) expect(o.text, facts).not.toMatch(ans);
    expect(keyText(q), facts).toMatch(key);
    expect(q.conventions).toEqual(conventions);
    extra?.(q, m);
  }
  expect(seen.size, id).toBe(rules.length);
}

// ---------------------------------------------------------------- c1: conditions, warranties, time

describe('L12 probe: conditions and warranties (Sections 11 and 12)', () => {
  it('mcq-condition-or-warranty: essential is a condition, a free extra a warranty, and the label does not decide', () => {
    probeMcq('L12.mcq-condition-or-warranty', [
      // Section 12(4): called a "warranty", but the use is the only reason for buying: condition.
      { re: /calls it a "warranty" that the .+ will be able .+ buying it only for that use\. How is this stipulation classified\?$/, answer: /^A condition: the parties’ label does not decide/, key: /^A warranty: the parties themselves called it a warranty/ },
      // Section 12(3): a free side item is collateral.
      { re: /will supply a free (.+) with it\. How is the promise of the free \1 classified\?$/, answer: /^A warranty: it is collateral/, key: /^A condition: every stipulation/ },
      // Section 12(2): the stated use is the whole reason for the purchase.
      { re: /must be able .+, which is the whole reason \w+ is buying it\. How is this stipulation classified\?$/, answer: /^A condition: it is essential to the main purpose/, key: /^A warranty: it is collateral/ },
    ]);
  });

  probeTfCase('tf-condition-warranty', [
    { re: /call one of the terms of their contract of sale a "warranty"\. That term may still be a condition\.$/, verdict: true },
    { re: /breaks a warranty in its contract with \w+, \w+ may claim damages but may not reject the goods/, verdict: true },
    { re: /breaks a warranty in its contract with \w+, \w+ may reject the goods/, verdict: false },
    { re: /30 days’ credit, and the contract says nothing more about payment\. The time of payment is not of the essence/, verdict: true },
    { re: /30 days’ credit, and the contract says nothing more about payment\. The time of payment is of the essence/, verdict: false },
    { re: /that is essential to its main purpose is a condition\.$/, verdict: true },
    { re: /that is collateral to its main purpose is a condition\.$/, verdict: false },
    { re: /depends only on the word the contract uses/, verdict: false },
  ]);

  it('mcq-remedy-for-breach: a broken condition refused at once allows rejection; a missing free extra gives damages', () => {
    probeMcq('L12.mcq-remedy-for-breach', [
      {
        re: rx(`^${W} agrees to buy an? (.+?) from ${FIRM} .+which is the whole reason \\1 is buying it\\. On delivery, \\1 tests it, finds that it .+, and at once refuses to take it\\.`),
        answer: (m) => rx(`^${m[1]} may reject the ${m[2]} and treat the contract as repudiated\\.$`),
        key: (m) => rx(`^${m[1]} may claim damages only and must keep the ${m[2]}\\.$`),
      },
      {
        re: rx(`^${W} agrees to buy an? (.+?) from ${FIRM} .+will supply a free (.+) with it\\. The \\2 is delivered and works exactly as agreed, but \\3 fails to supply the free \\4\\.`),
        answer: (m) => rx(`^${m[1]} may claim damages but may not reject the ${m[2]}\\.$`),
        key: (m) => rx(`^${m[1]} may reject the ${m[2]} and treat the contract as repudiated\\.$`),
      },
    ]);
  });
});

// ---------------------------------------------------------------- c2: condition treated as warranty

function probeTfCase(name: string, rules: TfRule[]) {
  it(`${name}: every statement re-judged`, () => probeTf(`L12.${name}`, rules));
}

describe('L12 probe: when a condition is treated as a warranty (Section 13)', () => {
  probeTfCase('tf-condition-as-warranty', [
    { re: /breaks a condition it was to fulfil, \w+ may waive the condition or elect to treat the breach as a breach of warranty\.$/, verdict: true },
    { re: /accepted the whole of the goods .+ not severable.+ can treat a breach of condition by .+ only as a breach of warranty\.$/, verdict: true },
    { re: /accepted the whole of the goods .+ not severable.+ may still reject the goods for a breach of condition\.$/, verdict: false },
    { re: /elects to treat a breach of condition .+ as a breach of warranty, \w+ may still claim damages\.$/, verdict: true },
    { re: /elects to treat a breach of condition .+ as a breach of warranty, \w+ loses every remedy\.$/, verdict: false },
    { re: /cannot waive a condition that .+ was to fulfil/, verdict: false },
  ]);
});

// ---------------------------------------------------------------- c3 to c6: implied terms

describe('L12 probe: implied conditions and warranties (Sections 14 to 17)', () => {
  probeTfCase('tf-title-description', [
    { re: /agrees to sell goods to \w+ next month\. The implied condition as to title requires only that .+ will have the right to sell when the property is to pass\.$/, verdict: true },
    { re: /by sample as well as by description\. It is not enough that the bulk corresponds with the sample/, verdict: true },
    { re: /by sample as well as by description\. If the bulk corresponds with the sample, .+ has performed even though/, verdict: false },
    { re: /who does not deal in such goods, sells goods to \w+ by description\. The goods must still correspond with the description\.$/, verdict: true },
    { re: /who does not deal in such goods, sells goods to \w+ by description\. Because \w+ is not a dealer, the goods need not correspond/, verdict: false },
    { re: /sold stolen goods to .+ Because the right to sell is only an implied warranty/, verdict: false },
  ]);

  probeTfCase('tf-sample', [
    { re: /by sample\. There is an implied condition that the bulk shall correspond with the sample in quality\.$/, verdict: true },
    { re: /by sample\. \w+ is entitled to a reasonable opportunity to compare/, verdict: true },
    { re: /by sample\. .+ is liable for a hidden defect .+ would not have revealed\.$/, verdict: true },
    { re: /by sample\. .+ is liable even for a defect that a reasonable examination of the sample would have revealed\.$/, verdict: false },
    { re: /by sample\. Once the bulk corresponds with the sample, \w+ has no claim even if a hidden defect/, verdict: false },
    { re: /by sample\. .+ may require \w+ to accept the goods without any chance of comparing/, verdict: false },
  ]);

  probeTfCase('tf-quality-fitness', [
    { re: /examined the goods before buying them from .+, a dealer\. There is no implied condition of merchantable quality as regards defects that the examination ought to have revealed\.$/, verdict: true },
    { re: /examined the goods before buying them from .+, a dealer\. .+ is therefore free of the condition .+ even for a hidden defect that no examination could reveal\.$/, verdict: false },
    { re: /buys "the [A-Z][a-z]+ [XZM]-\d+" by its trade name from .+\. There is no implied condition as to its fitness/, verdict: true },
    { re: /express warranty about the goods\. That express warranty does not take away a condition implied by the Act unless it is inconsistent/, verdict: true },
    { re: /express warranty about the goods\. That express warranty always takes away every condition/, verdict: false },
    { re: /deals in the goods but does not make them\. If \w+ makes a particular purpose known and relies/, verdict: true },
    { re: /who does not deal in such goods, sells goods to \w+ by description\. The goods must therefore be of merchantable quality\.$/, verdict: false },
    { re: /never makes known to .+ the purpose for which the goods are wanted\. There is still an implied condition/, verdict: false },
  ]);

  probeTfCase('tf-implied-warranties', [
    { re: /there is an implied warranty that \w+ is to enjoy quiet possession of the goods\.$/, verdict: true },
    { re: /the right of \w+ to quiet possession of the goods is an implied condition, so any disturbance/, verdict: false },
    { re: /there is an implied warranty that the goods are free from any charge in favour of a third party not declared or known/, verdict: true },
    { re: /who knew when contracting that the goods were pledged to a bank\. .+ is liable under the implied warranty/, verdict: false },
    { re: /^A warranty as to the quality of goods .+ may be annexed to the contract by the usage of trade\.$/, verdict: true },
    { re: /^No warranty as to the quality of goods .+ can be annexed/, verdict: false },
  ]);
});

// ---------------------------------------------------------------- c7: caveat emptor

/** My own table of the exception, if any, that each printed situation raises. */
type Exc = 'fitness' | 'merchantable' | 'sample' | 'description' | 'fraud' | 'none';
const EXC_FACTS: { re: RegExp; e: Exc }[] = [
  { re: /that an? .+ is needed to .+, and leaves the choice to the firm\./, e: 'fitness' },
  { re: /, a dealer in .+, by its catalogue description, naming no purpose and seeing no sample, .+ In normal use, its /, e: 'merchantable' },
  { re: /after seeing a sample, naming no purpose\. The bulk delivered is of a clearly lower grade than the sample\./, e: 'sample' },
  { re: /naming no purpose and seeing no sample\. .+ delivers (.+), which is of good quality\./, e: 'description' },
  { re: /who does not deal in such goods, sells a used .+ filled a crack .+ painted over it so that \w+ would not see it\./, e: 'fraud' },
];
const EXC_LABEL: Record<Exc, string> = {
  fitness: 'Fitness for a particular purpose made known to the seller',
  merchantable: 'Merchantable quality in a sale by description from a dealer',
  sample: 'Sale by sample',
  description: 'Correspondence with description',
  fraud: 'Fraud or active concealment of a defect by the seller',
  none: 'None: caveat emptor applies, and the buyer bears the loss',
};
const EXC_KEY: Record<Exclude<Exc, 'none'>, Exc> = { fitness: 'merchantable', merchantable: 'fitness', sample: 'none', description: 'merchantable', fraud: 'none' };

/** Does caveat emptor leave this buyer without a remedy? Decided from the situation's own facts. */
function caveatHolds(s: string): boolean {
  const rules: { re: RegExp; holds: boolean }[] = [
    { re: /examined the .+ before buying from a dealer, and the dent now complained of was plain to see at the time\.$/, holds: true }, // proviso to Section 16(2)
    { re: /asked a dealer for "the [A-Z][a-z]+ [XZM]-\d+" .+ by its trade name, and it proved unsuited to the use/, holds: true }, // proviso to Section 16(1)
    { re: /bought a used .+ from a neighbour who does not deal in such goods and knew of no defect; a hidden defect appeared a month later\.$/, holds: true }, // no dealer, no concealment
    { re: /chose an? .+ from a dealer on \w+’s own judgment, without saying what it was for/, holds: true }, // no purpose made known
    { re: /told a dealer in .+ that the .+ was needed to .+, relied on the dealer’s advice, and it proved unfit/, holds: false }, // Section 16(1)
    { re: /bought a consignment of .+s by sample, and the bulk delivered was of a lower grade than the sample\.$/, holds: false }, // Section 17
    { re: /bought a used .+ from a private seller who had painted over a crack so that \w+ would not see it\.$/, holds: false }, // concealment
    { re: /ordered an? .+ by catalogue description from a dealer, without examining it, and a hidden defect made it fail in normal use\.$/, holds: false }, // Section 16(2)
  ];
  return one(rules, s).holds;
}

describe('L12 probe: caveat emptor and its exceptions', () => {
  it('mcq-caveat-emptor-exception: the exception is read from the facts, and the key slip is the nearest one', () => {
    const seen = new Set<Exc>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L12.mcq-caveat-emptor-exception', seed);
      mcqForm(q);
      const e = one(EXC_FACTS, q.prompt.text).e as Exclude<Exc, 'none'>;
      seen.add(e);
      expect(answerText(q), q.prompt.text).toBe(EXC_LABEL[e]);
      expect(keyText(q), q.prompt.text).toBe(EXC_LABEL[EXC_KEY[e]]);
      expect(q.prompt.text).not.toMatch(/normal use.+normal use/);
      expect(q.conventions).toEqual([ACT]);
    }
    expect(seen.size).toBe(5);
  });

  it('mcq-caveat-emptor-applies: exactly one situation leaves the buyer without a remedy, and it is the answer', () => {
    const answers = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L12.mcq-caveat-emptor-applies', seed);
      mcqForm(q);
      const holding = q.options.filter((o) => caveatHolds(o.text));
      expect(holding.map((o) => o.id), q.options.map((o) => o.text).join(' | ')).toEqual([q.answer]);
      // The key slip is the purpose made known to a dealer who was relied on.
      expect(keyText(q)).toMatch(/relied on the dealer’s advice/);
      answers.add(/^\w+ (examined|asked|bought|chose) /.exec(answerText(q))?.[1] ?? answerText(q));
      expect(q.options.some((o) => /bought an? (water pump|diesel generator|commercial oven|paint sprayer|printing machine|air compressor) by sample/.test(o.text))).toBe(false);
    }
    expect(answers.size).toBe(4);
  });

  probeTfCase('tf-caveat-emptor', [
    { re: /actively conceals a defect in goods sold to \w+\. \w+ cannot rely on the rule of caveat emptor\.$/, verdict: true },
    { re: /hides a defect in goods sold to \w+ by painting over it\. \w+ can rely on caveat emptor/, verdict: false },
    { re: /on \w+’s own judgment, without making known any particular purpose\. \w+ cannot later complain/, verdict: true },
    { re: /apart from the exceptions in the Act, there is no implied condition or warranty as to their quality or fitness/, verdict: true },
    { re: /the rule of caveat emptor means that .+ is never responsible for their quality\.$/, verdict: false },
    { re: /makes a particular purpose known to .+, a dealer in such goods, and relies on the firm’s skill and judgment\. The rule of caveat emptor still applies/, verdict: false },
  ]);
});

// ---------------------------------------------------------------- the whole topic

describe('L12 probe: coverage and house rules', () => {
  it('every template is probed', () => {
    expect([...probed].sort()).toEqual(templates.filter((t) => !sceneTemplates.some((s) => s.id === t.id)).map((t) => t.id).sort());
  });

  it('learner text cites "Section N(x)" only, names no case or source, and uses no gendered pronoun', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 40)) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) {
          expect(s, t.id).not.toMatch(/\b(he|she|him|her|his|hers|himself|herself)\b/i);
          expect(s, t.id).not.toMatch(/\bs\. ?\d|\bSec\. ?\d|\bss\. ?\d| v\. | vs\.? |study material|the book\b/i);
          for (const m of s.matchAll(/Section (\d+)(\([a-z0-9]+\))*/g)) expect(Number(m[1]), s).toBeGreaterThanOrEqual(11);
          expect(s, t.id).not.toMatch(/Section (1[89]|[2-5]\d|6[013-9]|[7-9]\d)\b/);
        }
      }
    }
  });
});
