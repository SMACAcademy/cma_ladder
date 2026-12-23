/**
 * Q26 word-option templates: true statements about index numbers (c8), the choices made when an
 * index is built (c8), and naming a method from its formula (c3). Each verify classifies the answer
 * from its own fact table rather than trusting the generator's choice.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Template } from '../api';
import { TOWNS, answerText, err, mcqMeta, person, textMcq, withRetries, type McqBody } from './Q26.shared';

const WHERE = ['a revision sheet', 'a newspaper article', 'a class test', 'a quiz at a commerce club', 'a practice sheet', 'a mock paper'] as const;

// ---------------------------------------------------------------- c8: which statement is correct

interface Pair {
  truth: string;
  myth: string;
  mistake: string;
  why: string;
}

const PAIRS: Pair[] = [
  {
    truth: 'An index number measures the relative change in a variable, or a group of variables, against a base period.',
    myth: 'An index number measures the absolute change, in rupees, in a group of prices.',
    mistake: 'Took an index number to measure absolute change.',
    why: 'An index number is a relative measure: a percentage of the base-period level, free of units.',
  },
  {
    truth: 'The index number of the base period is always 100.',
    myth: 'The index number of the base period is always 0, because nothing has changed yet.',
    mistake: 'Confused the base-period index with the change since the base.',
    why: 'The base period is the 100 against which every other period is compared; no change means 100, not 0.',
  },
  {
    truth: 'The base period should be a normal period, free of unusual events such as droughts, wars or booms.',
    myth: 'The base period should be the year with the highest prices, so that later indices stay below 100.',
    mistake: 'Thought an unusual year makes a good base.',
    why: 'An abnormal base distorts every comparison made against it; the base should be a normal period.',
  },
  {
    truth: 'Weights are used so that the more important items count for more in the index.',
    myth: 'Weights are never needed, because every item in a household budget is equally important.',
    mistake: 'Thought weights are unnecessary.',
    why: 'Items differ in importance: a rise in the price of rice matters more to a household than a rise in the price of salt.',
  },
  {
    truth: 'Index numbers can measure changes in prices, in quantities and in values.',
    myth: 'An index number can measure changes only in prices, never in quantities.',
    mistake: 'Thought index numbers measure only prices.',
    why: 'There are price, quantity and value index numbers.',
  },
  {
    truth: 'No single index number serves every purpose; the items, weights and base must suit the question asked.',
    myth: 'One all-purpose index measures the change in the cost of living of every group of people equally well.',
    mistake: 'Thought one index suits every purpose.',
    why: 'Different groups buy different baskets, so an index built for one group can mislead about another.',
  },
  {
    truth: 'An index number is a specialised average: it sums up the changes in many items in a single figure.',
    myth: 'An index number gives the exact change in the price of every item in the group.',
    mistake: 'Thought an index shows each item’s own change.',
    why: 'An index averages the changes; single items may move more, less or the other way.',
  },
  {
    truth: 'Index numbers are called economic barometers, because they show the trend of economic activity.',
    myth: 'Index numbers are of no use for comparing prices between two places, only between two years.',
    mistake: 'Thought index numbers compare only across time.',
    why: 'An index can compare a place, a group or a period against a base, not only one year against another.',
  },
];

export const trueStatementTemplate: Template<McqQuestion> = {
  ...mcqMeta('true-statement', 'c8', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const [target, ...rest] = rng.shuffle(PAIRS) as [Pair, ...Pair[]];
    const others = rest.slice(0, 2);
    const errors: CommonError<string>[] = [
      err(target.myth, target.mistake, target.why, true),
      ...others.map((p) => err(p.myth, p.mistake, p.why)),
    ];
    const text = rng.pick([
      `${person(rng)} finds four statements about index numbers in ${rng.pick(WHERE)}. Which one is correct?`,
      `Which of these statements about index numbers is correct?`,
      `In ${rng.pick(WHERE)}, ${person(rng)} must pick the one correct statement about index numbers. Which is it?`,
    ]);
    return textMcq(rng, {
      prompt: rich(text),
      conventions: [],
      hints: ['Remember what the base period reads and what an index measures.', 'Three of the statements contain a common misunderstanding.'],
      working: [{ title: 'Correct statement', text: target.truth }],
      explanation: target.truth,
      correct: target.truth,
      errors,
    });
  }),
  verify(q) {
    const truths = new Set(PAIRS.map((p) => p.truth));
    const myths = new Set(PAIRS.map((p) => p.myth));
    return truths.has(answerText(q)) && q.options.filter((o) => o.id !== q.answer).every((o) => myths.has(o.text));
  },
};

// ---------------------------------------------------------------- c8: the choices made in building an index

const CHOICES = {
  purpose: 'Deciding the purpose of the index',
  base: 'Selecting the base period',
  items: 'Selecting the items to include',
  prices: 'Collecting the price quotations',
  average: 'Choosing the kind of average',
  weights: 'Fixing the weights',
} as const;
type Choice = keyof typeof CHOICES;

/** Each scene, the choice it is about, the choice it is most often taken for, and why. */
export const CHOICE_SCENES: [string, Choice, Choice, string][] = [
  ['a team rejects 2020, because lockdowns made its prices and sales unusual, and looks for an ordinary year', 'base', 'items', 'The year that will read 100 is the base period, and it should be a normal one.'],
  ['a team moves from a comparison year twenty years back to a more recent one, because habits have changed since then', 'base', 'purpose', 'The comparison year is the base period; a very old one loses its meaning.'],
  ['a team leaves out imported cheese and keeps rice, dal and cooking oil, since those are what the workers buy', 'items', 'weights', 'The question is what goes into the basket, not how much each thing counts.'],
  ['a team drops film cameras from its list, because hardly anyone buys them now', 'items', 'base', 'Goods that people no longer use are taken out of the basket.'],
  ['a team decides that food will count for 46 and clothing for 7 out of 100, in line with what families spend', 'weights', 'items', 'These figures say how much each group counts in the total.'],
  ['a team takes the quantities bought last year as a measure of how much each item matters', 'weights', 'prices', 'Quantities used to show importance are weights.'],
  ['a team visits the same ten shops on the same day of every month, and notes retail rates, not wholesale ones', 'prices', 'items', 'Where, when and at which rate prices are noted is a matter of price quotations.'],
  ['a team checks whether the rates sent by its field staff are for the same grade of rice as before', 'prices', 'weights', 'Quotations can be compared only when they are for the same quality.'],
  ['a team prefers the geometric mean of the price relatives, because one very large rise pulls it up less', 'average', 'weights', 'The geometric and arithmetic means are kinds of average.'],
  ['a team debates whether the relatives should be combined by the arithmetic mean, which is easier to work out', 'average', 'purpose', 'How the relatives are combined into one figure is the choice of an average.'],
  ['a team asks first whether the index is meant for the wages of mill workers or for the prices paid by exporters', 'purpose', 'items', 'What the index is for comes first; the items, prices and weights follow from it.'],
  ['a team writes down who will use the index and which decision it should help with, before anything else', 'purpose', 'base', 'Who will use the index and for what is its purpose.'],
];

export const problemTemplate: Template<McqQuestion> = {
  ...mcqMeta('choice-in-building-an-index', 'c8', 'medium'),
  generate: withRetries((rng): McqBody | null => {
    const [scene, right, confused, why] = rng.pick(CHOICE_SCENES);
    const others = rng.shuffle((Object.keys(CHOICES) as Choice[]).filter((k) => k !== right && k !== confused)).slice(0, 2);
    const said = (k: Choice) => CHOICES[k].charAt(0).toLowerCase() + CHOICES[k].slice(1);
    return textMcq(rng, {
      prompt: rich(
        rng.pick([
          `While building a price index in ${rng.pick(TOWNS)}, ${scene}. Which step in making an index is this?`,
          `${person(rng)} reads that, for a new price index, ${scene}. Which step does this describe?`,
        ]),
      ),
      conventions: [],
      hints: ['Ask what is being settled: the use, the year, the goods, the rates, the mean, or the importance of each item.'],
      working: [{ title: 'Step', text: why }],
      explanation: `${why} The step is ${said(right)}.`,
      correct: CHOICES[right],
      errors: [err(CHOICES[confused], `Took it for ${said(confused)}.`, why, true), ...others.map((k) => err(CHOICES[k], `Picked ${said(k)}.`, why))],
    });
  }),
  verify(q) {
    const hits = CHOICE_SCENES.filter(([scene]) => q.prompt.text.includes(scene));
    return hits.length === 1 && CHOICES[hits[0]![1]] === answerText(q);
  },
};

// ---------------------------------------------------------------- c3: name the method from its formula

interface Method {
  name: string;
  formula: string;
  /** The method most often mistaken for this one. */
  confused: string;
}

const METHODS: Method[] = [
  { name: 'Laspeyres’ price index', formula: 'Σp₁q₀ ÷ Σp₀q₀ × 100', confused: 'Paasche’s price index' },
  { name: 'Paasche’s price index', formula: 'Σp₁q₁ ÷ Σp₀q₁ × 100', confused: 'Laspeyres’ price index' },
  { name: 'Bowley’s price index', formula: '½ × (Σp₁q₀ ÷ Σp₀q₀ + Σp₁q₁ ÷ Σp₀q₁) × 100', confused: 'Fisher’s ideal price index' },
  { name: 'Fisher’s ideal price index', formula: '√(Σp₁q₀ ÷ Σp₀q₀ × Σp₁q₁ ÷ Σp₀q₁) × 100', confused: 'Bowley’s price index' },
  { name: 'Simple aggregative price index', formula: 'Σp₁ ÷ Σp₀ × 100', confused: 'Laspeyres’ price index' },
  { name: 'Value index', formula: 'Σp₁q₁ ÷ Σp₀q₀ × 100', confused: 'Paasche’s price index' },
  { name: 'Laspeyres’ quantity index', formula: 'Σq₁p₀ ÷ Σq₀p₀ × 100', confused: 'Laspeyres’ price index' },
];

const methodByName = (n: string) => METHODS.find((m) => m.name === n);
/** A method's name as it reads inside a sentence: 'the value index', 'Laspeyres’ price index'. */
const inSentence = (n: string) => (/^(Simple|Value)/.test(n) ? `the ${n.charAt(0).toLowerCase()}${n.slice(1)}` : n);

export const methodFromFormulaTemplate: Template<McqQuestion> = {
  ...mcqMeta('method-from-formula', 'c3', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const target = rng.pick(METHODS);
    const askName = rng.bool();
    const keyMethod = methodByName(target.confused);
    if (!keyMethod) return null;
    const others = rng.shuffle(METHODS.filter((m) => m !== target && m !== keyMethod)).slice(0, 2);
    const describe = (m: Method) => `${m.name} is ${m.formula}.`;
    const errors: CommonError<string>[] = [
      err(askName ? keyMethod.name : keyMethod.formula, `Mixed up ${inSentence(target.name)} with ${inSentence(keyMethod.name)}.`, describe(keyMethod), true),
      ...others.map((m) => err(askName ? m.name : m.formula, `Picked ${inSentence(m.name)}.`, describe(m))),
    ];
    const text = askName
      ? rng.pick([
          `${person(rng)} sees the formula ${target.formula} in ${rng.pick(WHERE)}. Which index does it give?`,
          `Which index number is given by ${target.formula}?`,
          `In ${rng.pick(WHERE)}, an index is worked out as ${target.formula}. Name the index.`,
        ])
      : rng.pick([
          `Which formula gives ${inSentence(target.name)}?`,
          `${person(rng)} needs ${inSentence(target.name)} for ${rng.pick(WHERE)}. Which formula should be used?`,
          `Pick the formula for ${inSentence(target.name)}.`,
        ]);
    return textMcq(rng, {
      prompt: rich(text),
      conventions: ['p₀, q₀ are base-year prices and quantities; p₁, q₁ are current-year prices and quantities.'],
      hints: ['Look at which quantities are used as weights: q₀, q₁, both, or none.', 'A square root over a product marks a geometric mean.'],
      working: [{ title: 'Formula', text: describe(target) }],
      explanation: describe(target),
      correct: askName ? target.name : target.formula,
      errors,
    });
  }),
  verify(q) {
    const answer = answerText(q);
    const byName = METHODS.find((m) => m.name === answer);
    if (byName) return q.prompt.text.includes(byName.formula);
    const byFormula = METHODS.find((m) => m.formula === answer);
    return byFormula !== undefined && q.prompt.text.includes(inSentence(byFormula.name));
  },
};
