/** F03.d3: two funds and one sum of money: the mix with the least risk, in rupees, and why nobody should go below it. */
import { toDecimals } from '@/engine/math/round';
import { pairVariance } from '@/engine/finance/riskReturn';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, bare, grab, plainCheck, rate, rowOf, rupeeCheck, squareCheck } from './F03.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('F03');

/** Risks of the riskier and the safer fund, their correlation, percent in the riskier one at the least risk, variance there. */
const CASES = [
  [25, 10, -0.3, 20, 65], [25, 10, 0.2, 8, 96], [25, 15, -0.2, 30, 135], [25, 20, -0.1, 40, 220], [25, 20, 0.4, 32, 336],
  [30, 25, 0.1, 40, 405], [30, 25, 0.6, 28, 576], [35, 25, 0.2, 30, 490], [40, 25, 0.3, 20, 560],
] as const;
const PEOPLE = ['Meera', 'Salim', 'Kavitha', 'Thomas', 'Gurpreet', 'Anjali', 'Prakash', 'Zoya'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(PEOPLE);
  const [a, b, r, w, least] = rng.pick(CASES);
  const money = rng.int(4, 30) * 100_000;
  const rb = rng.int(8, 12);
  const ra = rb + rng.int(3, 8);
  const cov = Math.round(r * a * b);
  const risky = (money * w) / 100;
  const safe = money - risky;
  const gain = (risky * ra + safe * rb) / 100;
  if (!Number.isInteger(gain)) return null;
  const half = pairVariance(0.5, a, b, r);
  const low = Math.max(0, w - (w > 10 ? 10 : 4));
  const under = pairVariance(low / 100, a, b, r);
  const cText = bare(cov);
  return {
    prompt: {
      text: `${who} will put ${inr(money)} into two funds and nothing else. The returns of the funds have a correlation of ${bare(r).replace(/[()]/g, '')}.\n\n(a) Find the covariance of the two returns.\n(b) How many rupees must go into each fund if the risk is to be as low as possible?\n(c) Find the standard deviation of this mix. Compare it with that of the City Fund alone, and with that of equal sums in both funds.\n(d) What gain does ${who} expect in a year from the mix in (b)?\n(e) A friend says: “Put less into the Growth Fund, just ${low}%, and be safer still.” Reply in two or three sentences.`,
      tables: [{ head: ['Item', 'Growth Fund', 'City Fund'], rows: [['Expected return', `${ra}%`, `${rb}%`], ['Standard deviation', `${a}%`, `${b}%`]] }],
    },
    conventions: ['Take returns in percent, as 12 and not 0.12. Neither fund is sold short.', 'Ignore charges and tax.'],
    checkpoints: [
      squareCheck('cov', `Covariance, ${cov < 0 ? 'without its minus sign' : 'which is above nil'}`, Math.abs(cov), 'Multiply the correlation by both standard deviations.'),
      rupeeCheck('risky', 'Money in the Growth Fund', risky, 'On top stands the variance of the other fund less the covariance.', (o) => (money * (b * b - Math.sign(cov) * (o.cov ?? 0))) / (a * a + b * b - 2 * Math.sign(cov) * (o.cov ?? 0))),
      plainCheck('least', 'Variance of this mix (in percent squared)', least, 'Two squares and the joint term, with the shares found in (b).', (o) => {
        const x = (o.risky ?? 0) / money;
        return (x * a) ** 2 + ((1 - x) * b) ** 2 + 2 * x * (1 - x) * Math.sign(cov) * (o.cov ?? 0);
      }, 0.4),
      rupeeCheck('gain', 'Expected gain in a year', gain, 'Each fund earns its own rate on its own sum.', (o) => ((o.risky ?? 0) * ra + (money - (o.risky ?? 0)) * rb) / 100),
    ],
    answer: [
      { text: `**(a) Covariance**\n${bare(r)} × ${a} × ${b} = **${cText.replace(/[()]/g, '')}**, in percent squared.` },
      {
        text: `**(b) The mix with the least risk**\nShare in the Growth Fund = (variance of the City Fund − covariance) ÷ (both variances − 2 × covariance)\n= (${b * b} − ${cText}) ÷ (${num(a * a)} + ${b * b} − 2 × ${cText}) = ${num(b * b - cov)} ÷ ${num(a * a + b * b - 2 * cov)} = **${w}%**.\nGrowth Fund: ${w}% of ${inr(money)} = **${inr(risky)}**. City Fund: **${inr(safe)}**.`,
      },
      {
        text: `**(c) Its risk**\nVariance = (${w / 100} × ${a})² + (${(100 - w) / 100} × ${b})² + 2 × ${w / 100} × ${(100 - w) / 100} × ${cText} = **${least}**.\nStandard deviation = √${least} = **${toDecimals(Math.sqrt(least), 2)}%**.\nThe City Fund alone has ${b}%, so even the safer fund becomes safer when some of the riskier one is added. Equal sums would give a variance of ${bare(half, 2)} and a standard deviation of ${toDecimals(Math.sqrt(half), 2)}%.`,
      },
      { text: `**(d) Expected gain**\n${inr(risky)} × ${ra}% + ${inr(safe)} × ${rb}% = **${inr(gain)}**, which is ${rate((gain / money) * 100)} of the money.` },
      {
        text: `**(e) Reply to the friend**\nThe advice does not hold. At ${low}% in the Growth Fund the variance is ${bare(under, 2)}, which is above ${least}. The expected return falls too, to ${rate((low * ra + (100 - low) * rb) / 100)}. Below ${w}% there is more risk **and** less return, so such a mix is not efficient. Someone who wants a higher return may go above ${w}%, and accepts more risk for it.`,
      },
    ],
    guide: [
      step(1, 'Covariance from the correlation, with its sign'),
      step(1, `Share of ${w}% in the Growth Fund, from the variances and the covariance`),
      step(1, `Split in rupees: ${inr(risky)} and ${inr(safe)}`),
      step(1, `Variance of ${least} and standard deviation of ${toDecimals(Math.sqrt(least), 2)}%`),
      step(1, 'Comparison with the City Fund alone and with equal sums'),
      step(1, `Expected gain of ${inr(gain)}`),
      step(1, `Reply: below ${w}% both risk and return get worse`),
    ],
    watch: [
      'The share of one fund has the variance of the **other** fund on top.',
      'A covariance below nil is added when you take it away. Watch the signs.',
      'The safest mix is not simply all the money in the safer fund.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b] = rowOf(s, 'Standard deviation') as [number, number];
  const [ra, rb] = rowOf(s, 'Expected return') as [number, number];
  const money = grab(s, /will put ₹ ([\d,]+) into/);
  const m = /correlation of (−?)(0\.\d)/.exec(s.prompt.text);
  const cov = Math.round((m?.[1] ? -1 : 1) * Number(m?.[2]) * a * b);
  // Least variance by trying every whole percent.
  const v = (w: number) => (w * w * a * a + (100 - w) ** 2 * b * b + 2 * w * (100 - w) * cov) / 10_000;
  const w = Array.from({ length: 101 }, (_, i) => i).reduce((x, y) => (v(y) < v(x) ? y : x));
  return agrees(s, { cov: Math.abs(cov), risky: (money * w) / 100, least: Math.round(at([v(w)], 0)), gain: Math.round((money * (w * ra + (100 - w) * rb)) / 10_000) });
}

export const mixUnit = unitOf(3, 'The safest mix of two funds', 'Covariance, the mix with the least risk in rupees, its risk and gain, and a reply to a friend', { build, verify });
