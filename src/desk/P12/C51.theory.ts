/** C51.d5: theory. Expected value and three of its limits, then one of three shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** What is decided again and again: "how many loaves to bake each morning". */
  often: string;
  /** A large decision that comes once. */
  once: string;
  /** A probability found by counting past cases. */
  records: string;
  /** A probability that somebody can only judge. */
  judged: string;
  /** What a perfect forecast would tell. */
  forecast: string;
}

const SCENES: Scene[] = [
  { firm: 'Kaveri Bakes', often: 'how many loaves to bake each morning', once: 'whether to build a second bakery with borrowed money', records: 'that 60 loaves are asked for, as this happened on 90 of 300 days', judged: 'that a new kind of bread will be liked', forecast: 'how many loaves will be asked for the next day' },
  { firm: 'Sahyadri Blooms', often: 'how many roses to buy each day', once: 'whether to buy a farm of its own', records: 'that a box arrives spoilt, as 12 of the last 400 boxes did', judged: 'that a rival will open in the same street', forecast: 'how many roses will be asked for the next day' },
  { firm: 'Deccan Umbrellas', often: 'how many umbrellas to send to each fair', once: 'whether to move the whole works to another state', records: 'that it rains on a day in July, as it did on 180 of 240 such days', judged: 'that a new folding model will sell', forecast: 'on which days it will rain' },
  { firm: 'Godavari Fish Stall', often: 'how much fish to buy each dawn', once: 'whether to put all its savings into a cold store', records: 'that 80 kg are asked for, as on 50 of 200 days', judged: 'that a large hotel will become a customer', forecast: 'how much fish will be asked for on the day' },
  { firm: 'Malwa News Agency', often: 'how many papers to order each day', once: 'whether to buy the business of its rival', records: 'that 500 papers are asked for, as on 75 of 250 days', judged: 'that readers will pay for an evening paper', forecast: 'how many papers will be asked for the next day' },
  { firm: 'Teesta Tents', often: 'how many tents to keep ready each weekend', once: 'whether to buy a hall for large weddings', records: 'that a booking is cancelled, as 30 of 600 were', judged: 'that the state will hold a great fair next year', forecast: 'how many tents will be booked for the weekend' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const expectedValue = (x: Scene): Part => ({
  ask: '(a) What is an expected value, and what are three of its limits as a guide to decisions? (4 marks)',
  title: '(a) Expected value and its limits',
  points: [
    `**Meaning.** Each possible result is multiplied by its probability, and the products are added. The total is the average result if the decision could be repeated many times. It suits a question such as ${x.often}.`,
    `**It is an average.** The figure itself may never occur in any single case. For a large decision that comes once, such as ${x.once}, the average of many repetitions says little.`,
    '**It hides the spread.** Two choices may have the same expected value, though one can end in a heavy loss and the other cannot. The range of results or the standard deviation must be looked at as well.',
    '**It rests on the probabilities.** If these are only judged, or come from records of other times, the expected value is no better than they are. Other figures should be tried, to see whether the choice changes.',
  ],
  guide: ['Meaning: results weighed by their probabilities and added, an average over many repetitions', 'Limit: an average that may never occur, weak for a decision that comes once', 'Limit: the spread of the results and a possible heavy loss are not shown', 'Limit: only as good as the probabilities used'],
});

const ENDS: Record<'information' | 'attitude' | 'sources', (x: Scene) => Part> = {
  information: (x) => ({
    ask: '(b) What is the expected value of perfect information, how is it found, and what is it used for? (3 marks)',
    title: '(b) Expected value of perfect information',
    points: [
      `**Meaning.** It is the rise in the average profit if the firm always knew the event before it decided. Here that would be to know ${x.forecast}.`,
      '**Working.** Take the best profit of each event, multiply it by the probability of the event, and add. Take off the highest expected profit without the information. The smallest expected regret gives the same figure.',
      '**Use.** It is the most that any forecast can be worth. One that costs more is refused at once. One that is sometimes wrong is worth less, so a price below the limit does not yet prove that it pays.',
    ],
    guide: ['Meaning: the gain on average from knowing the event before deciding', 'Working: expected profit with the information less the best expected profit without it, or the smallest expected regret', 'Use: the upper limit for the price of any forecast'],
  }),
  attitude: (x) => ({
    ask: '(b) Distinguish people who are neutral to risk, who avoid it and who seek it, and say how each would use expected values. (3 marks)',
    title: '(b) Attitudes to risk',
    points: [
      '**Neutral to risk.** Such a person looks only at the expected value and takes the choice where it is highest, however far the results lie apart.',
      '**Avoiding risk.** Such a person gives up some expected profit for a safer result, as everybody does who buys insurance. Of two choices with the same expected value, the one with the smaller spread is taken.',
      `**Seeking risk.** Such a person accepts a lower expected value for the chance of a great gain. The owners of ${x.firm} should therefore say how much loss they could bear before anybody advises them.`,
    ],
    guide: ['Neutral: follows the expected value alone', 'Avoiding: accepts a lower expected value for less spread', 'Seeking: accepts a lower expected value for the chance of a great gain'],
  }),
  sources: (x) => ({
    ask: '(b) Name three sources of the probabilities used in such decisions, with a remark on how far each can be trusted. (3 marks)',
    title: '(b) Where probabilities come from',
    points: [
      '**Reasoning.** Where all cases are equally likely, as with a fair coin or tokens in a bag, they are counted. Such a probability is exact, but business seldom offers cases like these.',
      `**Records.** The cases in which the event came are divided by all cases. Example: the chance ${x.records}. It can be trusted if there are many cases and conditions have not changed.`,
      `**Judgement.** A person with experience states a figure. Example: the chance ${x.judged}. Two people may differ, so the decision should be tested with other figures.`,
    ],
    guide: ['Reasoning from equally likely cases: exact, but rare in business', 'Records of past cases: good if they are many and conditions are the same', 'Judgement of experienced people: personal, so test other figures'],
  }),
};

const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = expectedValue(x);
  const b = ENDS[rng.pick(['information', 'attitude', 'sources'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: { text: `${x.firm} uses expected values to decide ${x.often}. Its owners now ask whether they can use them for every decision, also to settle ${x.once}.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'An expected value is not the most likely result. It is the average of all results, weighed by their probabilities.',
      'Give each limit with its reason, not only as a heading.',
      'Link your points to the firm in the question where you can.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} `));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && s.prompt.text.includes(x.once) && s.answer[0]!.text.includes(x.once);
}

export const theoryUnit = unitsFor('C51')(5, 'Theory: expected value and its limits', 'What an expected value tells and hides, then three points on a second question', { build, verify });
