/**
 * L12 templates on caveat emptor and its exceptions (c7: Section 16 with Sections 15 and 17). The
 * judges re-classify each printed situation by its marker phrases: which exception it shows, or that
 * the rule of caveat emptor applies.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { BRANDS } from './L12.implied';
import {
  ACT, answerText, byRules, caseMcqTemplate, err, foodLot, mcqFromErrorsSafe, mcqOk, pickCast, pickFood, pickGoods, priceOf, rupees, tf, tfTemplate, type Body, type Cast, type Goods, type McqCase, type TfItem
} from './L12.shared';

const brandOf = (rng: Rng) => `${rng.pick(BRANDS)} ${rng.pick(['X', 'Z', 'M'])}-${rng.pick([100, 200, 300, 450])}`;

// ---------------------------------------------------------------- exception labels

const E_FIT = 'Fitness for a particular purpose made known to the seller';
const E_MERCH = 'Merchantable quality in a sale by description from a dealer';
const E_SAMPLE = 'Sale by sample';
const E_DESC = 'Correspondence with description';
const E_FRAUD = 'Fraud or active concealment of a defect by the seller';
const NONE = 'None: caveat emptor applies, and the buyer bears the loss';

const ASK_EXCEPTION = 'Which exception to the rule of caveat emptor, if any, protects the buyer?';

const exceptionCases = [
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${c.b} tells ${c.firm}, a dealer in ${goods.trade}, that ${goods.a} is needed ${goods.purpose}, and leaves the choice to the firm. The ${goods.the} supplied for ${rupees(priceOf(rng, goods))} works well for ordinary use but ${goods.failsPurpose}. ${ASK_EXCEPTION}`,
      correct: E_FIT,
      errors: [
        err(E_MERCH, 'Took unfitness for a stated purpose as a defect in quality.', 'The goods work well for ordinary use, so they are merchantable; they fail only the particular purpose made known.', true),
        err(NONE, 'Applied caveat emptor where the buyer relied on the seller.', 'The buyer made the purpose known and left the choice to the dealer, which brings in Section 16(1).'),
        err(E_SAMPLE, 'Picked an exception the facts do not raise.', 'No sample was shown.'),
      ],
      working: 'Section 16(1): purpose made known, reliance on the seller’s skill or judgment, and a seller who supplies such goods in the course of business. All three are present.',
      explanation: 'The implied condition of fitness for the purpose made known protects the buyer.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${c.b} orders ${goods.a} from ${c.firm}, a dealer in ${goods.trade}, by its catalogue description, naming no purpose and seeing no sample, for ${rupees(priceOf(rng, goods))}. In normal use, ${goods.latent}. ${ASK_EXCEPTION}`,
      correct: E_MERCH,
      errors: [
        err(E_FIT, 'Picked fitness for purpose though no purpose was named.', 'The buyer made no particular purpose known; the goods fail in ordinary use, which is a matter of merchantable quality.', true),
        err(NONE, 'Applied caveat emptor to a hidden defect in goods from a dealer.', 'Section 16(2) implies merchantable quality in a purchase by description from a dealer.'),
        err(E_SAMPLE, 'Picked an exception the facts do not raise.', 'No sample was shown.'),
      ],
      working: 'Section 16(2): goods bought by description from a seller who deals in such goods must be of merchantable quality. There was no examination to bring in the proviso.',
      explanation: 'The implied condition of merchantable quality protects the buyer.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const food = pickFood(rng);
    const lot = foodLot(rng, food);
    return {
      text: `${c.b} buys ${lot.qty} ${food.unit} of ${food.name} from ${c.firm} for ${rupees(lot.price)} after seeing a sample, naming no purpose. The bulk delivered is of a clearly lower grade than the sample. ${ASK_EXCEPTION}`,
      correct: E_SAMPLE,
      errors: [
        err(NONE, 'Thought seeing the sample put the risk on the buyer.', 'In a sale by sample the bulk must correspond with the sample in quality (Section 17).', true),
        err(E_FIT, 'Picked fitness for purpose though no purpose was named.', 'The complaint is that the bulk is below the sample.'),
        err(E_FRAUD, 'Assumed fraud without facts to show it.', 'Nothing shows that the seller hid anything; the bulk is simply below the sample.'),
      ],
      working: 'Section 17(2)(a): in a sale by sample, the bulk must correspond with the sample in quality.',
      explanation: 'The conditions implied in a sale by sample protect the buyer.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const food = pickFood(rng);
    const lot = foodLot(rng, food);
    return {
      text: `${c.b} orders ${lot.qty} ${food.unit} of ${food.name} from ${c.firm} for ${rupees(lot.price)}, naming no purpose and seeing no sample. ${c.firm} delivers ${food.other}, which is of good quality. ${ASK_EXCEPTION}`,
      correct: E_DESC,
      errors: [
        err(E_MERCH, 'Took a wrong variety as a defect in quality.', `The ${food.other} is of good quality; it is simply not what was described.`, true),
        err(NONE, 'Applied caveat emptor to a wrong description.', 'Section 15 implies that goods sold by description correspond with it.'),
        err(E_SAMPLE, 'Picked an exception the facts do not raise.', 'No sample was shown.'),
      ],
      working: 'Section 15: in a sale by description, the goods must correspond with the description.',
      explanation: 'The implied condition of correspondence with description protects the buyer.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${c.s}, who does not deal in such goods, sells a used ${goods.the} to ${c.b} for ${rupees(priceOf(rng, goods))}. Before the sale, ${c.s} filled a crack in its body with paste and painted over it so that ${c.b} would not see it. The crack soon makes the ${goods.the} useless. ${ASK_EXCEPTION}`,
      correct: E_FRAUD,
      errors: [
        err(NONE, 'Thought a private seller can always rely on caveat emptor.', 'Caveat emptor does not protect a seller who actively conceals a defect.', true),
        err(E_MERCH, 'Picked merchantable quality though the seller is not a dealer.', 'Section 16(2) needs a seller who deals in such goods.'),
        err(E_FIT, 'Picked fitness for purpose though no purpose was named.', 'The buyer made no particular purpose known.'),
      ],
      working: 'Caveat emptor does not apply where the seller actively conceals a defect or is guilty of fraud. Painting over the crack so that the buyer would not see it is active concealment.',
      explanation: 'The seller’s active concealment takes the case out of caveat emptor.',
    };
  },
];

const judgeException = byRules<RegExp>([
  [/painted over it so that/, new RegExp(`^${E_FRAUD}$`)],
  [/clearly lower grade than the sample/, new RegExp(`^${E_SAMPLE}$`)],
  [/delivers .+, which is of good quality/, new RegExp(`^${E_DESC}$`)],
  [/and leaves the choice to the firm/, new RegExp(`^${E_FIT}$`)],
  [/by its catalogue description, naming no purpose and seeing no sample/, new RegExp(`^${E_MERCH}$`)],
]);

export const mcqCaveatExceptionTemplate = caseMcqTemplate({
  id: 'L12.mcq-caveat-emptor-exception',
  conceptId: 'c7',
  difficulty: 'medium',
  version: 2,
  cases: exceptionCases,
  hints: ['Look for a purpose made known, a dealer selling by description, a sample, a wrong description, or concealment.', 'If none is present, the buyer bears the loss.'],
  judge: judgeException,
});

// ---------------------------------------------------------------- mcq: which situation leaves the buyer without a remedy (c7)

interface Situation {
  text: string;
  applies: boolean;
  mistake: string;
  why: string;
}

/** Situations in which caveat emptor applies; each names its marker. */
const APPLIES: ((c: Cast, g: Goods, rng: Rng) => Situation)[] = [
  (c, g) => ({ text: `${c.b} examined the ${g.the} before buying from a dealer, and the dent now complained of was plain to see at the time.`, applies: true, mistake: '', why: '' }),
  (c, g, rng) => ({ text: `${c.b} asked a dealer for "the ${brandOf(rng)}" ${g.the} by its trade name, and it proved unsuited to the use ${c.b} had in mind.`, applies: true, mistake: '', why: '' }),
  (c, g) => ({ text: `${c.b} bought a used ${g.the} from a neighbour who does not deal in such goods and knew of no defect; a hidden defect appeared a month later.`, applies: true, mistake: '', why: '' }),
  (c, g) => ({ text: `${c.b} chose ${g.a} from a dealer on ${c.b}’s own judgment, without saying what it was for, and it proved unsuitable for that use, though sound for ordinary use.`, applies: true, mistake: '', why: '' }),
];

/** Situations covered by an exception; the first is the key slip. */
const EXCEPTIONS: ((c: Cast, g: Goods) => Situation)[] = [
  (c, g) => ({
    text: `${c.b} told a dealer in ${g.trade} that the ${g.the} was needed ${g.purpose}, relied on the dealer’s advice, and it proved unfit for that purpose.`,
    applies: false,
    mistake: 'Missed the exception for a purpose made known to a dealer.',
    why: 'A purpose made known, with reliance on a seller who deals in such goods, brings in the implied condition of fitness (Section 16(1)).',
  }),
  (c, g) => ({
    text: `${c.b} bought a consignment of ${g.the}s by sample, and the bulk delivered was of a lower grade than the sample.`,
    applies: false,
    mistake: 'Missed the exception for a sale by sample.',
    why: 'In a sale by sample the bulk must correspond with the sample in quality (Section 17).',
  }),
  (c, g) => ({
    text: `${c.b} bought a used ${g.the} from a private seller who had painted over a crack so that ${c.b} would not see it.`,
    applies: false,
    mistake: 'Missed the exception for active concealment.',
    why: 'Caveat emptor does not protect a seller who actively conceals a defect.',
  }),
  (c, g) => ({
    text: `${c.b} ordered ${g.a} by catalogue description from a dealer, without examining it, and a hidden defect made it fail in normal use.`,
    applies: false,
    mistake: 'Missed the exception for merchantable quality.',
    why: 'Goods bought by description from a dealer must be of merchantable quality (Section 16(2)).',
  }),
];

const APPLIES_RE = /plain to see at the time|by its trade name, and it proved unsuited|from a neighbour who does not deal in such goods|on \S+ own judgment, without saying what it was for/;
const EXCEPTION_RE = /relied on the dealer’s advice|by sample, and the bulk|had painted over a crack|by catalogue description from a dealer, without examining it/;

/** True when the situation shows caveat emptor applying; undefined when it matches neither bank. */
export function caveatApplies(text: string): boolean | undefined {
  const a = APPLIES_RE.test(text);
  const e = EXCEPTION_RE.test(text);
  return a === e ? undefined : a;
}

export const mcqCaveatAppliesTemplate: Template<McqQuestion> = {
  id: 'L12.mcq-caveat-emptor-applies',
  topicId: 'L12',
  conceptId: 'c7',
  kind: 'mcq',
  difficulty: 'complex',
  version: 2,
  marks: 1,
  generate(rng): Body<McqQuestion> | null {
    const c = pickCast(rng);
    const g = pickGoods(rng);
    const right = rng.pick(APPLIES)(c, g, rng);
    const [key, ...rest] = EXCEPTIONS.map((f) => f(c, g));
    if (key === undefined) return null;
    const others = rng.shuffle(rest).slice(0, 2);
    const errors: CommonError<string>[] = [err(key.text, key.mistake, key.why, true), ...others.map((s) => err(s.text, s.mistake, s.why))];
    const built = mcqFromErrorsSafe(rng, right.text, errors);
    if (built === null) return null;
    return {
      prompt: { text: `In which of these purchases by ${c.b} does the rule of caveat emptor apply, so that the seller is not liable for the complaint?` },
      conventions: [ACT],
      hints: ['For each purchase, look for a purpose made known, a sample, concealment, or a dealer selling by description.', 'The one with none of these, or with a proviso that removes the condition, is the answer.'],
      working: [{ title: 'The answer', text: right.text }],
      explanation: 'In the purchase chosen, no implied condition protects the buyer: either the facts raise none, or the trade-name or examination proviso, or the absence of a dealer, takes it away.',
      ...built,
    };
  },
  verify(q) {
    const verdicts = q.options.map((o) => caveatApplies(o.text));
    const fits = q.options.filter((o) => caveatApplies(o.text) === true);
    return verdicts.every((v) => v !== undefined) && fits.length === 1 && fits[0]?.id === q.answer && mcqOk(q, new RegExp(`^${escapeRe(answerText(q))}$`));
  },
};

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------------------------------------------------------------- tf: caveat emptor (c7)

const tfC7Truths = [
  (c: Cast): TfItem => tf(`${c.s} actively conceals a defect in goods sold to ${c.b}. ${c.s} cannot rely on the rule of caveat emptor.`, true, 'Caveat emptor does not protect a seller who actively conceals a defect or is guilty of fraud.', 'Thought caveat emptor protects every seller.', 'Concealment is an exception to the rule.'),
  (c: Cast): TfItem => tf(`${c.b} selects goods at ${c.firm} on ${c.b}’s own judgment, without making known any particular purpose. ${c.b} cannot later complain that the goods do not suit that purpose.`, true, 'Under Section 16, apart from its exceptions, there is no implied condition as to fitness for a particular purpose; a buyer who relies on the buyer’s own judgment bears that risk.', 'Thought fitness for purpose is always implied.', 'Fitness is implied only when the purpose is made known and the seller is relied on.'),
  (c: Cast): TfItem => tf(`For goods ${c.b} buys from ${c.firm}, the rule of caveat emptor means that, apart from the exceptions in the Act, there is no implied condition or warranty as to their quality or fitness for any particular purpose.`, true, 'This is the general rule in the opening words of Section 16.', 'Thought the seller always answers for quality.', 'Quality and fitness are implied only in the cases the Act lists.'),
];

const tfC7Falsehoods = [
  (c: Cast): TfItem => tf(`For goods ${c.b} buys from ${c.firm}, the rule of caveat emptor means that ${c.firm} is never responsible for their quality.`, false, 'Caveat emptor is subject to exceptions: description, sample, fitness for a purpose made known, merchantable quality, usage of trade and fraud.', 'Read caveat emptor as an absolute rule.', 'The exceptions cover most purchases from dealers.'),
  (c: Cast): TfItem => tf(`${c.b} makes a particular purpose known to ${c.firm}, a dealer in such goods, and relies on the firm’s skill and judgment. The rule of caveat emptor still applies to the fitness of the goods for that purpose.`, false, 'Section 16(1) implies a condition that the goods are reasonably fit for a purpose made known, with reliance on a seller who supplies such goods.', 'Ignored the exception in Section 16(1).', 'Reliance on the seller shifts the risk to the seller.'),
  (c: Cast): TfItem => tf(`${c.s} hides a defect in goods sold to ${c.b} by painting over it. ${c.s} can rely on caveat emptor because ${c.b} did not inspect closely.`, false, 'Caveat emptor does not protect a seller who actively conceals a defect or is guilty of fraud.', 'Thought caveat emptor protects every seller.', 'Concealment is an exception to the rule.'),
];

const judgeTfC7 = byRules<boolean>([
  [/actively conceals a defect .+ cannot rely on the rule/, true],
  [/hides a defect .+ can rely on caveat emptor/, false],
  [/cannot later complain that the goods do not suit that purpose\./, true],
  [/apart from the exceptions in the Act, there is no implied condition/, true],
  [/is never responsible for their quality\./, false],
  [/still applies to the fitness of the goods for that purpose\./, false],
]);

export const tfCaveatEmptorTemplate = tfTemplate({
  id: 'L12.tf-caveat-emptor',
  conceptId: 'c7',
  difficulty: 'medium',
  truths: tfC7Truths,
  falsehoods: tfC7Falsehoods,
  hints: ['Caveat emptor is the general rule of Section 16; recall its exceptions.'],
  judge: judgeTfC7,
});

// ---------------------------------------------------------------- long: caveat emptor and its exceptions (c7)

export const caveatTemplates: Template[] = [
  mcqCaveatExceptionTemplate,
  mcqCaveatAppliesTemplate,
  tfCaveatEmptorTemplate,
] as Template[];
