/**
 * Examiner probe for L04. Every answer is decided again from the printed question alone by a rule
 * table written here: the facts are recognised by their own wording, the party who may complain is
 * read out of the text, and the verdict, factor, status or amount follows from the provision that
 * applies. Seeds 1000 to 1300 of every template are probed, and each test records
 * which case of the bank (and which branch) every seed drew, failing if a case never appears.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/L/L04';
import { caseTemplates } from '@/generators/L/L04.cases';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);

const ACT = 'The Indian Contract Act, 1872 applies as currently in force.';
const MINOR = 'A minor is a person who has not completed 18 years of age.';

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
const factsOf = (q: Question) => q.prompt.text.split('\n\n')[0] ?? '';

function mcqForm(q: McqQuestion) {
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
  const wrong = q.options.filter((o) => o.id !== q.answer).map((o) => o.id).sort();
  expect(q.errors.map((e) => e.value).sort()).toEqual(wrong);
  expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
  for (const e of q.errors) expect(e.mistake.length * e.why.length).toBeGreaterThan(0);
}

/** The one rule of a table that fits the text; fails when none or several fit. */
function one<R extends { re: RegExp }>(table: R[], text: string): R {
  const hits = table.filter((r) => r.re.test(text));
  expect(hits.length, text).toBe(1);
  return hits[0] as R;
}

const N = '([A-Z][a-z]+ [A-Z][a-z]+)';
const rx = (s: string) => new RegExp(s);
const rupees = (s: string) => Number(s.replace(/[^\d]/g, ''));

// ---------------------------------------------------------------- true/false rule tables

interface TfRule {
  re: RegExp;
  verdict: boolean;
}

function probeTf(id: string, rules: TfRule[], conventions: string[]) {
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
    for (const c of conventions) expect(q.conventions).toContain(c);
  }
  expect(seen.size, id).toBe(rules.length);
}

// ---------------------------------------------------------------- multiple-choice rule tables

interface McqRule {
  re: RegExp;
  /** The answer a sound learner gives, as a pattern on the option text. */
  answer: RegExp | ((m: RegExpExecArray) => string);
  /** The key slip, as a pattern on the option text. */
  key: RegExp;
}

function probeMcq(id: string, rules: McqRule[], conventions: string[], text: (q: McqQuestion) => string = factsOf) {
  const seen = new Set<RegExp>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    mcqForm(q);
    const facts = text(q);
    const r = one(rules, facts);
    seen.add(r.re);
    const m = r.re.exec(facts) as RegExpExecArray;
    if (typeof r.answer === 'function') expect(answerText(q), facts).toBe(r.answer(m));
    else expect(answerText(q), facts).toMatch(r.answer);
    expect(keyText(q), facts).toMatch(r.key);
    for (const c of conventions) expect(q.conventions).toContain(c);
  }
  expect(seen.size, id).toBe(rules.length);
}

// ---------------------------------------------------------------- the free-consent situations

type Status = 'void' | 'voidable' | 'valid';
interface Situation {
  re: RegExp;
  status: Status;
  /** Capture group holding the party who may avoid, for a voidable contract. */
  who?: number;
  factor?: string;
  /** The factor most often confused with the right one: the key slip of a factor question. */
  slip?: string;
}

const SITUATIONS: Situation[] = [
  { re: rx(`^${N} threatens to set fire to the godown of ${N}`), status: 'voidable', who: 2, factor: 'Coercion', slip: 'Undue influence' },
  { re: rx(`^${N} has paid the agreed storage charges`), status: 'voidable', who: 1, factor: 'Coercion', slip: 'Undue influence' },
  { re: rx(`^${N}, a relative of ${N}, threatens suicide unless`), status: 'voidable', who: 2, factor: 'Coercion', slip: 'None: the consent is free' },
  { re: rx(`threatens to beat up the brother of ${N}`), status: 'voidable', who: 1, factor: 'Coercion', slip: 'None: the consent is free' },
  { re: rx(`a spiritual guide to whom ${N} is deeply devoted`), status: 'voidable', who: 1, factor: 'Undue influence', slip: 'Coercion' },
  { re: rx(`a doctor treating ${N} for a serious illness`), status: 'voidable', who: 1, factor: 'Undue influence', slip: 'Coercion' },
  { re: rx(`^${N}, aged 84 and weak`), status: 'voidable', who: 1, factor: 'Undue influence', slip: 'Coercion' },
  { re: rx(`sells a used car to ${N} for .*, though .* knows`), status: 'voidable', who: 1, factor: 'Fraud', slip: 'Misrepresentation' },
  { re: rx(`paints over deep cracks .* sells the house to ${N}`), status: 'voidable', who: 1, factor: 'Fraud', slip: 'None: the consent is free' },
  { re: rx(`buys goods worth ₹ [\\d,]+ from ${N} on credit, intending from the start never to pay`), status: 'voidable', who: 1, factor: 'Fraud', slip: 'Misrepresentation' },
  { re: rx(`^${N} tells ${N}: "Unless you tell me otherwise`), status: 'voidable', who: 1, factor: 'Fraud', slip: 'None: the consent is free' },
  { re: rx(`^${N} tells ${N} that a packing machine .* honestly`), status: 'voidable', who: 2, factor: 'Misrepresentation', slip: 'Fraud' },
  { re: rx(`selling land to ${N} .* honestly believing so`), status: 'voidable', who: 1, factor: 'Misrepresentation', slip: 'Fraud' },
  { re: /knows the gearbox is weak but says nothing about it.*neither a relative nor an adviser/, status: 'valid', factor: 'None: the consent is free', slip: 'Fraud' },
  { re: /"In my opinion this painting will double/, status: 'valid', factor: 'None: the consent is free', slip: 'Misrepresentation' },
  { re: /tea that both believe .* had been destroyed by fire/, status: 'void', factor: 'Mistake of fact', slip: 'Misrepresentation' },
  { re: /Unknown to both, the house had been completely destroyed by a flood/, status: 'void', factor: 'Mistake of fact', slip: 'Fraud' },
  { re: /believing it to be solid gold/, status: 'valid' },
  { re: /time-barred under the Indian law of limitation/, status: 'valid' },
  { re: /An expert later values it/, status: 'valid' },
  { re: /a law of Singapore .* a point essential to the deal/, status: 'void' },
  { re: /, aged 16, borrows/, status: 'void' },
  { re: /delirious from a high fever, signs/, status: 'void' },
  { re: /illegal gambling den/, status: 'void' },
  { re: /if it rains in/, status: 'void' },
];

const FACTORS = ['Coercion', 'Undue influence', 'Fraud', 'Misrepresentation', 'Mistake of fact', 'None: the consent is free'];

function expectedStatus(s: Situation, facts: string): string {
  if (s.status === 'void') return 'Void';
  if (s.status === 'valid') return 'Valid';
  const m = s.re.exec(facts);
  return `Voidable at the option of ${m?.[s.who ?? 1] ?? '?'}`;
}

/** The key slip of a status question: a voidable contract called void, anything else called voidable. */
const statusSlip = (s: Situation) => (s.status === 'voidable' ? 'Void' : 'Voidable at the option of ');

function probeStatus(id: string, wanted: number) {
  const seen = new Set<RegExp>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    mcqForm(q);
    const facts = factsOf(q);
    const s = one(SITUATIONS, facts);
    seen.add(s.re);
    expect(answerText(q), facts).toBe(expectedStatus(s, facts));
    expect(keyText(q).startsWith(statusSlip(s)), facts).toBe(true);
    if (s.status === 'voidable') expect(keyText(q)).toBe('Void');
    expect(q.conventions).toContain(ACT);
  }
  expect(seen.size, id).toBe(wanted);
}

function probeFactor(id: string, wanted: number) {
  const seen = new Set<RegExp>();
  for (const seed of SEEDS) {
    const q = build<McqQuestion>(id, seed);
    mcqForm(q);
    const facts = factsOf(q);
    const s = one(SITUATIONS, facts);
    seen.add(s.re);
    expect(s.factor, facts).toBeDefined();
    expect(answerText(q), facts).toBe(s.factor);
    expect(keyText(q), facts).toBe(s.slip);
    for (const o of q.options) expect(FACTORS).toContain(o.text);
    // The question names the party whose consent is in issue.
    if (s.status === 'voidable') expect(q.prompt.text).toContain(`affects the consent of ${s.re.exec(facts)?.[s.who ?? 1]}?`);
  }
  expect(seen.size, id).toBe(wanted);
}

// ---------------------------------------------------------------- necessaries

const NECESSARY = /^(Textbooks prescribed|Medicines prescribed|Two sets of ordinary winter clothing|Hostel mess charges|Spectacles prescribed)/;
const LUXURY = /^(A gold chain|A gaming console|A designer wristwatch|A high-end music system)/;

function readTable(q: Question) {
  const t = q.prompt.tables?.[0];
  if (!t) throw new Error('no table');
  expect(t.head).toEqual(['Item', 'Price charged', 'Reasonable value']);
  return t.rows.map(([label = '', charged = '', reasonable = '']) => {
    const nec = NECESSARY.test(label);
    expect(nec || LUXURY.test(label), label).toBe(true);
    return { label, nec, charged: rupees(charged), reasonable: rupees(reasonable) };
  });
}

function figures(rows: ReturnType<typeof readTable>) {
  let nec = 0;
  let necCharged = 0;
  let all = 0;
  let allCharged = 0;
  for (const r of rows) {
    all += r.reasonable;
    allCharged += r.charged;
    if (r.nec) {
      nec += r.reasonable;
      necCharged += r.charged;
    }
  }
  return { nec, necCharged, all, allCharged };
}

// ================================================================ the probe

describe('L04 probe: capacity (c1, c2)', () => {
  it('mcq-minor-position: the position of a minor in each situation', () => {
    probeMcq(
      'L04.mcq-minor-position',
      [
        { re: rx(`^${N}, aged 16, borrowed .* On turning 18, .* confirming the debt`), answer: /cannot recover: the agreement was void, and what is void cannot be ratified/, key: /ratified the agreement after coming of age/ },
        { re: rx(`^${N}, aged 17, obtained a loan .* by falsely stating in writing an age of 19`), answer: /cannot enforce the loan: a minor who lies about age may still plead minority/, key: /may not plead minority/ },
        { re: rx(`^${N}, aged 16, lent ₹ [\\d,]+ to ${N}, an adult`), answer: (m) => `${m[1]} can recover through a guardian: a minor may take the benefit of a promise.`, key: /an agreement with a minor is void for every party/ },
        { re: rx(`^${N}, aged 17, is studying .* provided .* with food and lodging`), answer: /can recover a reasonable price, but only out of the property of/, key: /can recover the agreed price from .* personally/ },
        { re: rx(`^${N}, aged 17, agreed to sell a plot`), answer: /^It will refuse: the agreement is void because .* is a minor\.$/, key: /price is found to be fair/ },
      ],
      [ACT, MINOR],
    );
  });

  it('tf-minor: each statement judged by the rules on minors', () => {
    probeTf(
      'L04.tf-minor',
      [
        { re: /at the age of 16 stays void even if .* confirms it after turning 18/, verdict: true },
        { re: /^A supplier of necessaries to .*, a minor, can be reimbursed out of the property .* but cannot hold .* personally liable/, verdict: true },
        { re: /falsely claiming to be an adult is still not bound/, verdict: true },
        { re: /^A minor can be a promisee/, verdict: true },
        { re: /^An agreement made by a minor is voidable/, verdict: false },
        { re: /is stopped from pleading minority and must repay/, verdict: false },
        { re: /^The parents of .* are personally liable/, verdict: false },
        { re: /can recover whatever price was agreed/, verdict: false },
      ],
      [ACT, MINOR],
    );
  });

  it('mcq-necessaries-amount: the reasonable value of the necessaries only, every item drawn', () => {
    const labels = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L04.mcq-necessaries-amount', seed);
      mcqForm(q);
      const rows = readTable(q);
      rows.forEach((r) => labels.add(r.label));
      expect(rows.filter((r) => !r.nec)).toHaveLength(1);
      const f = figures(rows);
      const fd = rupees(/a fixed deposit of (₹ [\d,]+)/.exec(q.prompt.text)?.[1] ?? '');
      expect(fd).toBeGreaterThan(f.allCharged);
      expect(rupees(answerText(q))).toBe(f.nec);
      expect(rupees(keyText(q))).toBe(f.necCharged);
      expect(f.necCharged).toBeGreaterThan(f.nec);
      for (const o of q.options.filter((x) => x.id !== q.answer)) {
        if (o.text !== 'Nothing') expect([f.necCharged, f.all, f.allCharged]).toContain(rupees(o.text));
      }
      expect(q.conventions.join(' ')).toMatch(/goods and services suited to the condition in life/);
    }
    expect(labels.size).toBe(9);
  });

  it('mcq-sound-mind: the state of mind at the time of contracting decides', () => {
    probeMcq(
      'L04.mcq-sound-mind',
      [
        { re: /has lucid intervals\. During one such interval/, answer: /^Yes: .* is of sound mind at the time\.$/, key: /^No: a patient of a mental hospital can never/ },
        { re: /a sane businessperson, signs .* while so drunk/, answer: /^No: .* so it is void\.$/, key: /is usually of sound mind, and so it binds/ },
        { re: /while delirious from it, signs/, answer: /^No: .* could not judge its effect while delirious\.$/, key: /^Yes: a fever does not make/ },
        { re: /is slow at arithmetic but fully understands/, answer: /^Yes: .* understands it and can judge its effect/, key: /slow at arithmetic is of unsound mind/ },
        { re: /mental disability since birth and has never been able to understand/, answer: /^No: .* void\.$/, key: /may avoid the agreement at any later time/ },
      ],
      [ACT],
    );
  });

  it('mcq-disqualified: what each disqualification covers', () => {
    probeMcq(
      'L04.mcq-disqualified',
      [
        { re: /a national of a country at war with India .* without any permission/, answer: /^Void: an alien enemy needs the permission of the Government/, key: /any foreigner may contract freely/ },
        { re: /the ambassador of a foreign country/, answer: /may sue .* only with the consent of the Central Government/, key: /made by an ambassador is always void/ },
        { re: /is serving a sentence of imprisonment/, answer: /cannot make this contract until the sentence has ended/, key: /imprisonment does not affect capacity/ },
        { re: /has been declared insolvent/, answer: /cannot sell it: the machine is now with the official receiver/, key: /keeps full control of the property/ },
        { re: /a company whose memorandum allows it only to run hotels/, answer: /^Void: it is beyond the objects/, key: /all the shareholders approve it/ },
      ],
      [ACT],
    );
  });

  it('tf-capacity: each statement judged by Section 12 and the disqualifications', () => {
    probeTf(
      'L04.tf-capacity',
      [
        { re: /usually of unsound mind can make a contract during a spell of sound mind/, verdict: true },
        { re: /usually of sound mind cannot make a contract during a spell of unsound mind/, verdict: true },
        { re: /^A supplier of necessaries to .*, a person of unsound mind, can be reimbursed/, verdict: true },
        { re: /^A convict cannot enter into a contract while undergoing a sentence/, verdict: true },
        { re: /made by a person of unsound mind is voidable/, verdict: false },
        { re: /can never make a valid contract, even during a lucid interval/, verdict: false },
        { re: /at least average intelligence/, verdict: false },
        { re: /beyond the objects in its memorandum valid by having all its shareholders approve/, verdict: false },
      ],
      [ACT],
    );
  });
});

describe('L04 probe: free consent (c3, c4, c5, c8)', () => {
  it('mcq-coercion-or-undue-influence: every coercion and undue influence situation', () => {
    probeFactor('L04.mcq-coercion-or-undue-influence', 7);
  });

  it('mcq-presumed-domination: domination is presumed only for authority or trust, and spouses are always the key slip', () => {
    const PRESUMED = /is (the spiritual guide|the doctor treating|the lawyer|a trustee|the guardian) /;
    const NOT = /(has been the spouse|is the landlord|is a creditor|is the shopkeeper) /;
    const rights = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L04.mcq-presumed-domination', seed);
      mcqForm(q);
      const names = /^In which of these cases does the law presume that (.+?) can dominate the will of (.+?)\?$/.exec(q.prompt.text);
      expect(names).not.toBeNull();
      const presumed = q.options.filter((o) => PRESUMED.test(o.text));
      expect(presumed).toHaveLength(1);
      expect(q.options.filter((o) => NOT.test(o.text))).toHaveLength(3);
      expect(presumed[0]?.id).toBe(q.answer);
      rights.add(PRESUMED.exec(answerText(q))?.[1] ?? '');
      for (const o of q.options) expect(o.text.startsWith(`${names?.[1]} `) && o.text.includes(` ${names?.[2]}`), o.text).toBe(true);
      expect(keyText(q)).toMatch(/the spouse of/);
    }
    expect(rights.size).toBe(5);
  });

  it('tf-coercion-undue-influence: each statement judged by Sections 15, 16 and 19A', () => {
    probeTf(
      'L04.tf-coercion-undue-influence',
      [
        { re: /^An outsider to the contract may use coercion/, verdict: true },
        { re: /refuses to return goods belonging to .* unless .* signs a new agreement/, verdict: true },
        { re: /court may set it aside absolutely or on terms it thinks just/, verdict: true },
        { re: /appears unconscionable, .* must prove that undue influence was not used/, verdict: true },
        { re: /^Coercion is committed only when the threat comes from the other party/, verdict: false },
        { re: /threatened to burn down the shop .* is void\.$/, verdict: false },
        { re: /presumes that one spouse/, verdict: false },
        { re: /^Undue influence requires a threat/, verdict: false },
      ],
      [ACT],
    );
  });

  it('mcq-fraud-or-misrepresentation: knowledge, honest belief, silence and opinion', () => {
    probeFactor('L04.mcq-fraud-or-misrepresentation', 8);
  });

  it('tf-fraud-misrepresentation: each statement judged by Sections 17, 18 and 19', () => {
    probeTf(
      'L04.tf-fraud-misrepresentation',
      [
        { re: /^Mere silence about facts .* is not fraud, unless/, verdict: true },
        { re: /buys goods from .* on credit, never intending to pay/, verdict: true },
        { re: /^Misrepresentation differs from fraud because/, verdict: true },
        { re: /caused by fraud may rescind the contract and may also claim damages/, verdict: true },
        { re: /^Every statement of opinion/, verdict: false },
        { re: /caused by misrepresentation is void from the start/, verdict: false },
        { re: /hiding a defect in goods .* is not fraud/, verdict: false },
        { re: /says nothing about it always commits fraud/, verdict: false },
      ],
      [ACT],
    );
  });

  it('mcq-consent-remedy: the remedy follows the factor, and ordinary diligence bars avoidance', () => {
    probeMcq(
      'L04.mcq-consent-remedy',
      [
        { re: /stating that the car has never been in an accident, though .* knows/, answer: /^Rescind the contract, and claim damages for the fraud/, key: /^Rescind the contract, but without any claim for damages\.$/ },
        { re: /packing machine .* honestly relying/, answer: /^Rescind the contract, but without any claim for fraud\.$/, key: /claim damages for fraud as well\.$/ },
        { re: /honestly says that its carpet area .* which .* read before signing, gives the carpet area/, answer: /^None: .* could have found the truth with ordinary care/, key: /^Rescind the contract, as .* misrepresentation\.$/ },
        { re: /aged 84 and weak/, answer: /^Have the agreement set aside/, key: /void from the very start/ },
      ],
      [ACT],
    );
  });

  it('mcq-mistake-effect: shared, one-sided, legal, foreign-law and value mistakes', () => {
    probeStatus('L04.mcq-mistake-effect', 6);
  });

  it('tf-mistake: each statement judged by Sections 20 to 22', () => {
    probeTf(
      'L04.tf-mistake',
      [
        { re: /^An agreement is void where both parties are wrong about an essential fact\.$/, verdict: true },
        { re: /^A contract is not voidable merely because .* alone/, verdict: true },
        { re: /law of a foreign country is treated like a mistake of fact/, verdict: true },
        { re: /^An erroneous opinion of both parties about the value .* is not a mistake/, verdict: true },
        { re: /^A contract is voidable at the option of .* where .* alone was mistaken/, verdict: false },
        { re: /makes the agreement voidable\.$/, verdict: false },
        { re: /law in force in India is void/, verdict: false },
        { re: /later found to be worth far less, the sale is void/, verdict: false },
      ],
      [ACT],
    );
  });

  it('mcq-void-or-voidable: every situation of the bank, with the right party holding the option', () => {
    probeStatus('L04.mcq-void-or-voidable', SITUATIONS.length);
  });

  it('tf-void-or-voidable: each statement judged by the void and voidable rules', () => {
    probeTf(
      'L04.tf-void-or-voidable',
      [
        { re: /made with a minor is void, while a contract caused by coercion is voidable/, verdict: true },
        { re: /because of fraud by .* remains valid until .* chooses to avoid it/, verdict: true },
        { re: /^A contract induced by undue influence is voidable at the option/, verdict: true },
        { re: /by way of wager between .* is void\.$/, verdict: true },
        { re: /caused by misrepresentation is void from the start/, verdict: false },
        { re: /person of unsound mind is voidable/, verdict: false },
        { re: /threatened .* can be avoided by/, verdict: false },
        { re: /unlawful is voidable at the option of either party/, verdict: false },
      ],
      [ACT, MINOR],
    );
  });
});

describe('L04 probe: legality and void agreements (c6, c7)', () => {
  it('mcq-unlawful-object: exactly one option has an unlawful object or consideration', () => {
    const UNLAWFUL = [/arranging the marriage of/, /using influence with officials/, /never to plead limitation/, /selling fake gold coins as genuine/, /illegal gambling den/, /work for .* unpaid for five years/, /drop a prosecution for robbery/];
    const seen = new Set<RegExp>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L04.mcq-unlawful-object', seed);
      mcqForm(q);
      const hits = q.options.filter((o) => UNLAWFUL.some((r) => r.test(o.text)));
      expect(hits).toHaveLength(1);
      expect(hits[0]?.id).toBe(q.answer);
      UNLAWFUL.forEach((r) => r.test(answerText(q)) && seen.add(r));
    }
    expect(seen.size).toBe(UNLAWFUL.length);
  });

  it('tf-lawful-object: each statement judged by Sections 23 and 24', () => {
    probeTf(
      'L04.tf-lawful-object',
      [
        { re: /opposed to public policy is void/, verdict: true },
        { re: /knowing that .* will use it for an unlawful purpose, .* cannot recover the agreed rent/, verdict: true },
        { re: /^Where any part of a single consideration .* the whole agreement is void/, verdict: true },
        { re: /fee for arranging a marriage .* is void/, verdict: true },
        { re: /unlawful object is voidable/, verdict: false },
        { re: /enforced for the lawful part/, verdict: false },
        { re: /only if its object is a crime/, verdict: false },
        { re: /a lawyer, a fee for defending .* is void/, verdict: false },
      ],
      [ACT],
    );
  });

  it('mcq-expressly-void: the section that makes each agreement void, with "valid" as the key slip', () => {
    const valid = /^None: the agreement is valid$/;
    probeMcq(
      'L04.mcq-expressly-void',
      [
        { re: /an adult, ₹ [\d,]+ if .* never marries/, answer: /^Restraint of marriage \(Section 26\)$/, key: valid },
        { re: /a tailor in .* never work as a tailor again/, answer: /^Restraint of trade \(Section 27\)$/, key: valid },
        { re: /after leaving the service of .* will not work for any other firm/, answer: /^Restraint of trade \(Section 27\)$/, key: valid },
        { re: /must be filed in court within one month .* the claim is lost/, answer: /^Restraint of legal proceedings \(Section 28\)$/, key: valid },
        { re: /sells several kinds of edible oil.* without saying which oil/, answer: /^Uncertainty \(Section 29\)$/, key: valid },
        { re: /if India wins its next cricket match/, answer: /^Wagering \(Section 30\)$/, key: valid },
        { re: /No share is ever to be bought, sold or delivered/, answer: /^Wagering \(Section 30\)$/, key: valid },
      ],
      [ACT],
    );
  });

  it('mcq-void-agreement-exceptions: each exception applied, and the two restraints no exception saves', () => {
    probeMcq(
      'L04.mcq-void-agreement-exceptions',
      [
        { re: /sells the goodwill of a sweet shop .* within the city limits .* for three years/, answer: /^Valid: a seller of goodwill may agree to a reasonable local limit/, key: /^Void: every agreement that restrains a trade/ },
        { re: /will be referred to arbitration/, answer: /^Valid: a clause that refers disputes to arbitration/, key: /^Void: it keeps the parties from going to court/ },
        { re: /the guardian of .*, aged 15, .* not married before turning 18/, answer: /^Valid: the restraint is on the marriage of a minor/, key: /^Void: every agreement that restrains marriage/ },
        { re: /riding club contribute towards a prize of ₹ [\d,]+ to be awarded to the winner of a horse race/, answer: /^Valid: a prize of ₹ 500 or more/, key: /^Void: money staked .* is a wager/ },
        { re: /not to work for any competitor .* while in the service of/, answer: /^Valid: an employee may promise full service while employed/, key: /^Void: it keeps .* from a lawful trade/ },
        { re: /after leaving the service of .* will not work for any other firm/, answer: /^Void: it restrains .* after the service has ended/, key: /signed it freely/ },
        { re: /crossword competition .* decided by skill/, answer: /^Valid: the prize depends on skill/, key: /^Void: every competition with a prize in money/ },
        { re: /insures a factory owned by/, answer: /^Valid: .* has an insurable interest/, key: /^Void: it is a wager on whether a fire/ },
        { re: /must be filed in court within one month .* the claim is lost/, answer: /^Void: it ends the right to sue after a set period/, key: /any time limit they like/ },
      ],
      [ACT],
    );
  });

  it('tf-void-agreements: each statement judged by Sections 26 to 30 and their exceptions', () => {
    probeTf(
      'L04.tf-void-agreements',
      [
        { re: /seller of goodwill agrees not to carry on a similar business within specified local limits is valid/, verdict: true },
        { re: /refer disputes that may arise in future to arbitration is not void/, verdict: true },
        { re: /restraint of the marriage of a minor is not void/, verdict: true },
        { re: /^An agreement is void if its meaning is unclear/, verdict: true },
        { re: /not to take up a similar job anywhere in India after leaving .* is valid/, verdict: false },
        { re: /wagering agreement .* is voidable at the option of the loser/, verdict: false },
        { re: /ends all rights to sue one month after a dispute arises is valid/, verdict: false },
        { re: /subscription .* towards a prize of ₹ [\d,]+ for the winner of a horse race is void as a wager/, verdict: false },
      ],
      [ACT],
    );
  });
});

describe('L04 probe: coverage', () => {
  it('probed every template of the topic but the case banks, which lawCases.test.ts checks', () => {
    const banks = new Set(caseTemplates.map((t) => t.id));
    expect([...probed].sort()).toEqual(templates.map((t) => t.id).filter((id) => !banks.has(id)).sort());
  });
});
