/** R03.d3: another beta for some months: with index futures that are rolled over, or by trading the shares themselves. Lots, costs of both ways, and a recommendation. */
import { lotsForBeta } from '@/engine/markets/hedging';
import type { Rng } from '@/generators/rng';
import { clearRound, crore, level, pickFund, pickIndex } from '@/generators/R/R03.shared';
import type { DeskSheet } from '../types';
import { amount, dec, near, patient, plainCheck, tidy } from './V32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

/** Beta now and the beta that is wished for. */
const PAIRS: [number, number][] = [[1.2, 0.6], [1.2, 0.9], [1.25, 0.5], [1.5, 0.9], [0.8, 0.6], [1, 0.4], [1.2, 1.5], [1, 1.4], [0.8, 1.2], [1.25, 1.5], [1.6, 0.8]];

function build(rng: Rng): DeskSheet | null {
  const [name, index] = [pickFund(rng), pickIndex(rng)];
  const [beta, target] = rng.pick(PAIRS);
  const up = target > beta;
  const value = rng.step(20, 100, 5) * 1e7;
  const [futures, point] = [rng.step(16_000, 28_000, 200), rng.pick([25, 50, 75])];
  const lot = futures * point;
  const exact = lotsForBeta(value, beta, lot, target);
  if (!clearRound(exact)) return null;
  const n = Math.abs(Math.round(exact));
  const months = rng.pick([2, 3, 4, 8, 9, 10, 12]);
  const each = Math.round((lot * rng.int(6, 12)) / 10_000 / 10) * 10;
  const fee = rng.pick([0.3, 0.4, 0.5]);
  const change = Math.abs(target / beta - 1);
  const traded = near(value * change);
  const [viaFutures, viaShares] = [n * each * months, tidy((traded * fee * 2) / 100)];
  if (!clean(viaFutures, traded, viaShares) || Math.abs(viaFutures - viaShares) < 0.15 * viaShares) return null;
  const cheap = viaFutures < viaShares;
  const [buy, sell] = up ? ['buy', 'sold'] : ['sell', 'bought back'];
  return {
    prompt: {
      text: `The shares of ${name} are worth ${crore(value)} and have a beta of ${beta} against the ${index} index. For the next ${months} months the manager wants a beta of ${target}. After that, the fund is to go back to ${beta}. There are two ways:\n\n**Way 1: index futures.** They stand at ${level(futures)}, and one lot stands for ₹ ${point} for each point. Only contracts for one month are traded well, so the position is rolled over each month. Opening and closing one lot costs ${inr(each)} in all, and this falls due for each of the ${months} months.\n**Way 2: the shares themselves.** ${up ? 'The fund borrows money and buys more of all its shares, in the same mix. Later it sells them again and repays the loan.' : 'The fund sells a part of all its shares, in the same mix, and lends the money. Later it buys the shares back.'} Each purchase and each sale costs ${fee}% of the value traded.\n\n(a) What has to be done in Way 1, and with how many lots? (2 marks)\n(b) Shares of which value have to be traded in Way 2? (1 mark)\n(c) Compare the costs of both ways for the whole time. (2 marks)\n(d) Which way do you recommend? Name one point besides the costs that speaks for each way. (2 marks)`,
    },
    conventions: [
      'Take the futures price for the value of one lot. Round to the nearest whole lot, and keep this number for all months.',
      `Work with the prices of today for all deals. Interest on the money ${up ? 'borrowed' : 'lent'} in Way 2 and the gap between futures and index in Way 1 cancel out, so leave out both.`,
    ],
    checkpoints: [
      plainCheck('lots', 'Lots in Way 1', n, 'Change of the beta × value of the shares ÷ value of one lot.'),
      amount('one', 'Costs of Way 1', viaFutures, 'Lots × costs of one lot × months.', (o) => (o.lots ?? 0) * each * months),
      amount('traded', 'Value of the shares traded in Way 2', traded, `The beta has to ${up ? 'climb' : 'fall'} from ${beta} to ${target}. Which part of ${beta} is that?`),
      amount('two', 'Costs of Way 2', viaShares, 'The shares are traded twice: now and at the end.', (o) => ((o.traded ?? 0) * fee * 2) / 100),
    ],
    answer: [
      { text: `**(a) Way 1**\nOne lot: ${level(futures)} × ₹ ${point} = ${inr(lot)}. The beta has to change by ${up ? '+' : '−'}${tidy(Math.abs(target - beta))}.\n${tidy(Math.abs(target - beta))} × ${crore(value)} ÷ ${inr(lot)} = ${num(tidy(Math.round(Math.abs(exact) * 100) / 100))}. The fund has to **${buy} ${num(n)} lots**, which are ${sell} at the end.` },
      { text: `**(b) Way 2**\n${up ? `With a loan, the shares have to grow to ${target} ÷ ${beta} of today.` : `Money that is lent has a beta of nil. So only ${target} ÷ ${beta} of the shares may stay.`} The change is ${tidy(Math.abs(target - beta))} ÷ ${beta} = ${num(tidy(Math.round(change * 10_000) / 100))}% of ${crore(value)}, or **${inr(traded)}**.` },
      {
        text: '**(c) Costs**',
        tables: [{ head: ['Way', 'Working', 'Costs'], rows: [
          ['1: futures', `${num(n)} × ${inr(each)} × ${months}`, `**${inr(viaFutures)}**`],
          ['2: shares', `${inr(traded)} × ${fee}% × 2`, `**${inr(viaShares)}**`],
        ] }],
      },
      { text: `Way ${cheap ? 1 : 2} is cheaper by ${inr(Math.abs(viaFutures - viaShares))}. The costs of Way 1 grow with each month, and those of Way 2 do not.` },
      { text: `**(d) Recommendation: Way ${cheap ? '1, index futures' : '2, trading the shares'}.**\n- **For futures:** the shares stay untouched, no tax falls due on their sale, and the position can be ended within minutes. Against them: margins and daily settlement need cash, and the shares may not follow the index.\n- **For the shares:** ${up ? 'no margin calls, and no basis risk at each renewal. Against them: a loan is needed, and the fund rules may forbid it.' : 'no margin calls, and no basis risk at each renewal. The risk of the single companies falls as well.'}\n${cheap ? `For ${months} months the futures are the cheap and quick way.` : `Over ${months} months the monthly renewals add up, so futures suit short periods better.`}` },
    ],
    guide: [
      step(1, `Way 1: ${buy} futures, as the beta has to ${up ? 'climb' : 'fall'}`),
      step(1, `Number of lots: ${num(n)}`),
      step(1, `Way 2: shares worth ${inr(traded)}`),
      step(1, `Costs of Way 1 for ${months} months: ${inr(viaFutures)}`),
      step(1, `Costs of Way 2 for two deals: ${inr(viaShares)}`),
      step(1, `Recommendation: Way ${cheap ? 1 : 2}, based on the costs`),
      step(1, 'One further point for each way, such as cash for margins or tax on a sale'),
    ],
    watch: [
      `Use the change of the beta, ${tidy(Math.abs(target - beta))}, and not ${target}.`,
      `In Way 2, the change is measured as a part of ${beta}.`,
      'Way 2 has two rounds of costs, Way 1 one for each month.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [v, b, months, target, f, p, each, fee] = [/are worth ₹ ([\d,.]+) crore/, /a beta of ([\d.]*\d) against/, /next (\d+) months/, /wants a beta of ([\d.]*\d)\./, /They stand at ([\d,]+),/, /stands for ₹ (\d+) for/, /one lot costs ₹ ([\d,]+) in/, /sale costs ([\d.]+)% of/].map((re) => dec(s, re)) as [number, number, number, number, number, number, number, number];
  const lots = Math.round((Math.abs(target - b) * v * 1e7) / (f * p));
  const traded = near((v * 1e7 * Math.abs(target - b)) / b);
  const [one, two] = [lots * each * months, tidy((traded * fee) / 50)];
  const words = s.answer.map((x) => x.text).join('\n');
  return words.includes(one < two ? 'Recommendation: Way 1' : 'Recommendation: Way 2') && words.includes(`has to **${target > b ? 'buy' : 'sell'} `) && agrees(s, { lots, one, traded, two });
}

export const betaUnit = unitsFor('R03')(3, 'Another beta for some months', 'Raising or lowering the beta with index futures or by trading the shares, the costs of both ways over time, and a recommendation', { build: patient(build, 2000), verify });
