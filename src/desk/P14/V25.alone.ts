/** V25.d3: invest alone or through a fund. Costs in rupees against costs in per cent, the return needed, and the sum at which both are equal. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BP, agrees, amount, grab, inPoints, inr, near, num, patient, points, rateCheck, step, unitsFor } from './V25.kit';

const PEOPLE = ['Hemant', 'Farida', 'Lalrin', 'Subodh', 'Annapurna', 'Joseph'] as const;
const d1 = (x: number) => toDecimals(x, 1);

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(PEOPLE);
  const alone = rng.int(110, 160) / 10;
  const fund = alone + rng.int(-8, 8) / 10;
  const e = rng.pick([0.8, 1, 1.2, 1.5, 1.8, 2]);
  const fixed = rng.int(8, 40) * 500;
  const deal = rng.pick([0.2, 0.3, 0.4, 0.5]);
  const edge = alone - deal - (fund - e);
  if (edge < 0.25) return null;
  const even = (fixed * 100) / edge;
  const sum = near((even * rng.pick([0.35, 0.5, 0.65, 1.5, 2, 2.8])) / 50_000) * 50_000;
  if (sum < 200_000 || sum > 9_000_000 || Math.abs(sum / even - 1) < 0.2) return null;
  const own = near((sum * (alone - deal)) / 100 - fixed);
  const through = near((sum * (fund - e)) / 100);
  if (own < 5000) return null;
  const need = (own / sum) * 100 + e;
  const pool = own < through;
  const gap = Math.abs(own - through);
  const point = near(even / 100) * 100;
  return {
    prompt: {
      text: `${who} has ${inr(sum)} for shares and can run the portfolio alone or buy units of a fund with shares of the same kind.\n\n- **Alone:** the shares are expected to bring ${d1(alone)}% a year. Data, advice and accounts cost ${inr(fixed)} a year, whatever the sum. Buying and selling costs ${d1(deal)}% of the sum a year.\n- **Through the fund:** the portfolio of the fund is expected to bring ${d1(fund)}% a year before expenses. The expense ratio is ${d1(e)}%. There is no load.\n\n(a) What does ${who} earn in one year in each way, after all costs?\n(b) What would the fund have to earn before expenses to be just as good as the own portfolio?\n(c) From which sum on is it better to work alone?\n(d) Advise ${who}, and name two points that the figures leave out.`,
    },
    conventions: ['Reckon all rates on the sum at the start of the year. Leave tax out.', BP, 'In (c) an answer to the nearest ₹ 100 will do.'],
    checkpoints: [
      amount('own', 'Yearly income alone, after all costs', own, 'Take off both kinds of cost: the part in per cent and the fixed sum.'),
      amount('through', 'Yearly income through the fund, after expenses', through, 'The fund has one cost, and it is a part of the sum.'),
      rateCheck('need', 'Return the fund needs before expenses', need, 'Bring the own income to a rate and add what the fund costs.', (o) => points(((o.own ?? 0) / sum) * 100 + e)),
      amount('even', 'Sum at which both ways are equal', point, 'The fixed cost has to be paid out of the better rate.', undefined, 0.004),
      amount('gap', 'Yearly advantage of the better way', gap, 'Compare the two incomes.', (o) => Math.abs((o.own ?? 0) - (o.through ?? 0)), 0.008),
    ],
    answer: [
      {
        text: '**(a) One year**',
        tables: [{
          head: ['Step (₹)', 'Alone', 'Through the fund'],
          rows: [
            ['Shares bring', num(near((sum * alone) / 100)), num(near((sum * fund) / 100))],
            ['Less costs in per cent', num(near((sum * deal) / 100)), num(near((sum * e) / 100))],
            ['Less fixed costs', num(fixed), '—'],
            ['**Left**', `**${num(own)}**`, `**${num(through)}**`],
          ],
        }],
      },
      { text: `**(b) What the fund needs**\nAlone, ${inr(own)} on ${inr(sum)} are ${toDecimals((own / sum) * 100, 3)}%. The fund spends ${d1(e)}% first. So it needs ${toDecimals((own / sum) * 100, 3)}% + ${d1(e)}% = ${inPoints(need)}. It is expected to earn ${d1(fund)}%, which is ${fund > need ? 'more' : 'less'}.` },
      { text: `**(c) The sum at which both are equal**\nBefore the fixed cost, working alone brings ${d1(alone)} − ${d1(deal)} = ${d1(alone - deal)}%, and the fund ${d1(fund)} − ${d1(e)} = ${d1(fund - e)}%. The difference of ${d1(edge)}% has to pay for ${inr(fixed)}: ${num(fixed)} ÷ ${d1(edge)}% = **${inr(point)}**. Above this sum it is better to work alone.` },
      {
        text: [
          pool
            ? `**(d) ${who} should use the fund.** It brings ${inr(gap)} more a year. With ${inr(sum)} the fixed costs weigh too much. They would be spread thin enough only from ${inr(point)} on.`
            : `**(d) ${who} can work alone.** This brings ${inr(gap)} more a year, since the sum lies well above ${inr(point)} and the fixed costs hardly weigh.`,
          'Not in the figures:',
          `- **Risk.** A fund holds many shares. ${pool ? 'A small own portfolio would hold few' : 'An own portfolio often holds few'}, so it can swing more for the same expected return.`,
          '- **Time and skill.** The own work has not been priced. A mistake in one year can cost more than all fees.',
          `- **How sure the two rates are.** They are guesses. If the own shares bring one point less, the income alone falls by ${inr(near(sum / 100))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Alone: ${inr(own)} after both kinds of cost`),
      step(1, `Through the fund: ${inr(through)}`),
      step(1, `Return needed by the fund: ${toDecimals(need, 2)}%`),
      step(1, 'The fixed cost set against the difference of the two net rates'),
      step(1, `Equal at a sum of ${inr(point)}`),
      step(1, `Clear advice (${pool ? 'fund' : 'alone'}) with the gap of ${inr(gap)}`),
      step(1, 'Two points outside the figures, such as risk and own time'),
    ],
    watch: ['A fixed cost weighs heavily on a small sum and hardly on a large one.', 'Add the expense ratio to the rate that is wanted. Do not take it off.'],
  };
}

function verify(s: DeskSheet): boolean {
  const [sum, alone, fixed, deal, fund, e] = [/has ₹ ([\d,]+) for shares/, /shares are expected to bring ([\d.]+)%/, /accounts cost ₹ ([\d,]+) a year/, /selling costs ([\d.]+)%/, /fund is expected to bring ([\d.]+)%/, /expense ratio is ([\d.]+)%/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const own = near(sum * (alone / 100) - sum * (deal / 100) - fixed);
  const through = near(sum * (fund / 100) - sum * (e / 100));
  // At the equal sum both incomes agree.
  const even = fixed / ((alone - deal - fund + e) / 100);
  const good = Math.abs(even * (alone - deal) - fixed * 100 - even * (fund - e)) < 1;
  return good && (s.answer[3]?.text ?? '').includes(through > own ? 'should use the fund.**' : 'can work alone.**')
    && agrees(s, { own, through, need: points((own * 100) / sum + e), even: near(even / 100) * 100, gap: Math.abs(own - through) });
}

export const aloneUnit = unitsFor('V25')(3, 'Alone or through a fund?', 'Fixed costs against an expense ratio, the return the fund needs, the sum at which both ways are equal, and advice', { build: patient(build, 400), verify });
