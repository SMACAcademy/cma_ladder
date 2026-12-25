/** V34.d4: a case without figures. Why the beta of the firm does not fit a new trade and how peers help; then weak peers, a loan with a guarantee, or debt that grows with the firm. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; trade: string; plan: string; why: string; peer: string }
const CASES: Case[] = [
  { firm: 'Annapurna Rice', trade: 'rice milling', plan: 'a film studio', why: 'people give up films before they give up rice', peer: 'a group that makes films and also owns farm land' },
  { firm: 'Setu Bearings', trade: 'making ball bearings', plan: 'a chain of pharmacies', why: 'orders for bearings fall in a slump, while people go on buying medicines', peer: 'a group with pharmacies and a large hospital' },
  { firm: 'Bhagirathi Water', trade: 'supplying water', plan: 'a ski resort', why: 'holidays are cut in a weak year, but water is not', peer: 'a hotel group that runs one ski resort among many hotels' },
  { firm: 'Kalinga Steel', trade: 'making steel', plan: 'a dairy', why: 'steel follows every swing of the building trade, while milk is bought each day', peer: 'a food group with dairies and tea estates' },
  { firm: 'Mayur Matches', trade: 'making matches', plan: 'a maker of sports cars', why: 'a car for pleasure is the first purchase to be put off', peer: 'a car group that sells far more vans than sports cars' },
  { firm: 'Doaba Salt', trade: 'making salt', plan: 'an airline', why: 'travel falls sharply in a slump, and the sale of salt does not', peer: 'a group that flies passengers and also runs airports' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const first = (x: Case): Part => ({
  ask: '(a) Reply to the finance manager. Why is the beta of the firm wrong for this plan, and how can a better one be found from listed firms? (4 marks)',
  title: '(a) From listed firms to the beta of the plan',
  points: [
    `**Risk belongs to the use of the money.** Shareholders of ${x.firm} could put their money straight into ${x.plan}. They would ask for the pay that goes with that risk. The two trades differ: ${x.why}. So the beta of ${x.trade} does not fit.`,
    '**Take the trade from peers.** Look for listed firms that work in the new trade and in little else. Their equity betas show how the market sees this trade. Several firms are better than one, as errors partly cancel out.',
    '**Take their debt out.** An equity beta also holds the risk that comes from the debt of that firm. Each beta is divided by 1 + (1 − tax rate) × debt ÷ equity, with market values and the figures of that firm. The average of the results is the asset beta of the trade.',
    '**Put the debt of the plan in.** The asset beta is multiplied by the same term, now with the mix that the plan itself can carry. The result leads to the rate for equity, and with the cost of debt after tax to the average rate of the plan.',
  ],
  guide: [`risk of the plan and not of the firm, with the contrast to ${x.trade}`, 'listed firms of one trade as a source, and more than one of them', 'effect of debt taken out of each beta, with its own mix', 'debt of the plan put in, and the step to the rate'],
});

const SECOND: Record<'peers' | 'loan' | 'growing', (x: Case) => Part> = {
  peers: (x) => ({
    ask: '(b) Only one listed firm is near: PEER. Which problems does this bring, and what can be done? (3 marks)',
    title: '(b) A peer that does not fit',
    points: [
      '**The beta is an average.** It mixes the trade that is wanted with another one. Taking out the debt does not help here, since the asset beta of the group is a mix of its businesses too.',
      '**Split it.** If the value of each business can be estimated and the beta of the other trade is known, the missing beta follows: the asset beta of the group is the average weighted by value. The result is only as good as the values.',
      `**Look further, and test.** Firms abroad or firms next to the trade can serve as a second source, with care for other markets and other taxes. Then the plan is tested with a range of betas. If ${x.plan} pays at the highest of them, the doubt does not matter.`,
    ],
    guide: ['beta of the peer as a mix of two trades', 'split by value, with the known beta of the other trade', 'more sources or a range of betas, and a test of the decision'],
  }),
  loan: (x) => ({
    ask: '(b) A bank would lend nearly the whole sum at a low rate, if the firm gives a guarantee. The manager wants to use this rate for the plan. Is that right? (3 marks)',
    title: '(b) A cheap loan with a guarantee',
    points: [
      `**What the bank looks at.** The low rate is no judgement on ${x.plan}. The bank relies on the whole of ${x.firm}, which has to pay if the plan fails. So the rate shows the risk of the lender and not that of the plan.`,
      '**Who bears the risk.** With so much debt, nearly all swings of the plan fall on the shareholders. The beta of their equity rises, and so does the return that they need. The loan also uses up room for debt that other plans could have used.',
      '**What to do.** Judge the plan at the average rate from the asset beta of its trade, with a mix that it could carry without help. If it pays at that rate, the loan is a good way to pay for it. If not, a cheap loan does not make it good.',
    ],
    guide: ['guarantee by the whole firm as the reason for the low rate', 'risk left with the shareholders, or room for debt used up', 'average rate from the trade, with a mix that the plan can carry'],
  }),
  growing: () => ({
    ask: '(b) One adviser uses 1 − tax rate in the formula for beta, another leaves it out. Under which conditions is each of them right, and does it matter? (3 marks)',
    title: '(b) With or without the tax factor',
    points: [
      '**With the factor.** The debt is taken as a fixed sum that stays for good. The yearly tax saving is then as safe as the interest. It carries no market risk, so debt counts with 1 − tax rate only.',
      '**Without the factor.** The firm keeps debt at a fixed part of its value and borrows more as it grows. The tax saving then rises and falls with the business and is as risky as the business. The formula has the full debt in it.',
      '**Does it matter?** If the same version is used to take debt out and to put it in, the two effects cancel out in part. The gap is small if peers and plan have a like mix, and grows if they differ. So choose one version, say which, and keep to it.',
    ],
    guide: ['fixed, lasting debt with a safe tax saving', 'debt as a fixed part of value, with a tax saving as risky as the business', 'one version used throughout, with a small gap for like mixes'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [first(x), SECOND[rng.pick(['peers', 'loan', 'growing'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `${x.firm} has earned its living by ${x.trade} for forty years. Now it wants to invest in ${x.plan}. The finance manager says: “Our beta is known, and it is our money. So we discount the plan at our own rate.” An outside member of the board doubts this, because ${x.why}.\n\n${a.ask}\n${b.ask.replace('PEER', x.peer)}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Name both steps: debt of the peer out, debt of the plan in.',
      'Keep the risk of the business apart from the risk that comes from debt.',
      'Say which values are used. Betas go with market values and not with book values.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} has earned`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.firm, x.trade, x.plan, x.why].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('V34')(4, 'Case: an old firm in a new trade', 'Why the beta of the firm does not fit and how peers help; then a poor peer, a cheap loan with a guarantee, or the tax factor', { build, verify });
