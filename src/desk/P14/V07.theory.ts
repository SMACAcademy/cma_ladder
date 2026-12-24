/** V07.d4: a case without figures to work out. Four errors in a paper on a risky plan, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** What the firm does today: 'makes steel cupboards'. */
  does: string;
  /** 'a chain of climbing halls' */
  plan: string;
  /** The trade of the plan: 'climbing halls'. */
  trade: string;
  /** The best result, used as the forecast. */
  hope: string;
  /** A certain payment at the end: 'take down the walls and hand back the site'. */
  end: string;
  /** The risk that is counted twice. */
  risk: string;
}
const CASES: Case[] = [
  { firm: 'Loha Cupboards', does: 'makes steel cupboards', plan: 'a chain of climbing halls', trade: 'climbing halls', hope: 'every hall is full on every evening', end: 'take down the walls and hand back the sites', risk: 'that guests stay away' },
  { firm: 'Pishtaka Flour', does: 'mills flour', plan: 'a pet hotel near the airport', trade: 'pet care', hope: 'all rooms are taken in every week of the year', end: 'turn the site back into farm land', risk: 'that people travel less' },
  { firm: 'Kalpataru Paper', does: 'makes writing paper', plan: 'an indoor farm for strawberries', trade: 'indoor farming', hope: 'no harvest is ever lost', end: 'clear the halls and recycle the lamps', risk: 'that plants fall ill' },
  { firm: 'Setubandh Cement', does: 'makes cement', plan: 'a diving school on an island', trade: 'holiday sports', hope: 'the sea is calm for ten months a year', end: 'remove the jetty', risk: 'that storms close the beach' },
  { firm: 'Resham Threads', does: 'spins sewing thread', plan: 'a studio for computer games', trade: 'computer games', hope: 'every second game is a hit', end: 'pay the staff what was promised for the closing of the studio', risk: 'that players do not like the games' },
  { firm: 'Gomti Pipes', does: 'makes water pipes', plan: 'a fleet of hot-air balloons', trade: 'balloon flights', hope: 'there are 300 days a year with good wind', end: 'take back the landing fields', risk: 'that flights are called off' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const errorsIn = (x: Case): Part => ({
  ask: '(a) The paper contains four errors of method. Name each one and say what should be done instead. (4 marks)',
  title: '(a) Four errors',
  points: [
    `**Hopeful flows.** The flows assume that ${x.hope}. This is the best case. A method for risky flows starts from expected flows, an average over good and bad results with their chances. No rate can mend a forecast that is too high.`,
    `**Risk is counted twice.** The flows are cut for the risk ${x.risk}, and the rate holds a premium for the same risk. After the cut the risk-free rate is right. Or the flows stay as expected, and the rate carries the premium.`,
    `**The wrong starting rate.** The cost of capital of a firm that ${x.does} fits plans of that trade. The rate must follow the risk of ${x.trade}. The betas of listed firms of that trade, cleared of the effect of their debt, are a better start.`,
    `**A sure cost at a high rate.** The sum to ${x.end} is fixed in a contract. A high rate makes it look small and the plan better than it is. It belongs to the risk-free rate.`,
  ],
  guide: ['Expected flows are needed, not the best case', 'The risk is taken off in the flows and again in the rate; one allowance is enough', `The rate must follow the risk of ${x.trade}, not of the firm`, 'The fixed closing cost must be discounted at the risk-free rate'],
});

const SECOND: Record<'sure' | 'rate' | 'choice', (x: Case) => Part> = {
  sure: (x) => ({
    ask: '(b) The board thinks of using certainty equivalents. Give two points for this method and one against it. (3 marks)',
    title: '(b) Certainty equivalents: for and against',
    points: [
      `**For: time and risk are kept apart.** The rate pays for waiting only. The risk ${x.risk} shows openly in the coefficients and is not hidden in one figure.`,
      '**For: each year is judged by itself.** If the first year is the doubtful one, its coefficient can be low and later ones higher. One fixed rate cannot do this.',
      '**Against: the coefficients are personal.** They show how much this board dislikes risk. Another board would choose others, and nobody outside can check them. For a company with many owners this is a real weakness.',
    ],
    guide: ['For: the allowance for risk is open and apart from the waiting', 'For: the risk of each year can be judged by itself', 'Against: the coefficients rest on the judgement of the board'],
  }),
  rate: (x) => ({
    ask: '(b) The finance team prefers a risk-adjusted rate. Give two points for this method and one against it. (3 marks)',
    title: '(b) Risk-adjusted rate: for and against',
    points: [
      '**For: it is easy to use and to explain.** Managers think in rates of return. One rate for each class of plans can be set once and used by all branches.',
      `**For: it can lean on the market.** Listed firms in ${x.trade} show what investors ask for this risk. The rate then follows the wishes of the owners and not the mood of the board.`,
      '**Against: it assumes that risk grows evenly with time.** The premium is compounded from year to year. If the doubt ends after a first trial, later flows are cut too much, and long plans suffer most.',
    ],
    guide: ['For: easy to explain, and one rate for each class of plans', 'For: the market shows what return such a risk calls for', 'Against: the premium is compounded, as if risk grew evenly'],
  }),
  choice: (x) => ({
    ask: `(b) No listed firm runs exactly ${x.plan}. Suggest three steps by which the firm can still reach a sensible rate. (3 marks)`,
    title: '(b) A rate without an exact model',
    points: [
      `**Look for near relatives.** Some listed firms earn a good part of their money with ${x.trade} or something close to it. The betas of several such firms, cleared of debt, give a range.`,
      `**Ask what drives the flows.** If the income falls sharply when people have less money, and if most costs are fixed, the beta lies at the upper end of the range.`,
      '**Test the verdict over the range.** If the NPV keeps its sign at the lowest and at the highest rate, the exact rate does not matter. If it does not, the board must know at which rate the verdict turns.',
    ],
    guide: ['Several near firms, betas cleared of debt, as a range', 'Place within the range: how the flows follow the economy, and fixed costs', 'Verdict tested at both ends, with the rate at which it turns'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [errorsIn(x), SECOND[rng.pick(['sure', 'rate', 'choice'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} ${x.does}. It now plans ${x.plan}. At the end, the firm will have to ${x.end}. A contractor will see to this for a fixed price, agreed today.\n\nThe finance team has written this for the board:\n“Our flows assume that ${x.hope}. To allow for the risk ${x.risk}, we have cut every flow with the coefficients of the board. Then we discounted at our cost of capital, plus 4 points for the same risk. All sums were discounted at this rate, and the closing cost too. We take our own cost of capital as the start, since our firm pays for the plan.”\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Ask of every sentence in the note: does it speak of the flows or of the rate?',
      'Say what is wrong and what should be done instead. Half an answer earns half the marks.',
      'An extra premium does not make a careless sum careful.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.hope, x.end, x.trade, x.risk, x.does].every((w) => text.includes(w));
}

export const theoryUnit = unitsFor('V07')(4, 'Case: a paper that is careful in the wrong places', 'Errors in the allowance for risk, then points for and against a method, or a rate for a new trade', { build, verify });
