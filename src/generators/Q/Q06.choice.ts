/**
 * Q06 cash-or-instalments choice (c3): the present value of an instalment plan, worked with the
 * discount factor printed in the question, set against the cash price. The verify discounts the
 * instalments one year at a time.
 */
import type { McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import { discount } from '@/engine/finance/annuity';
import { roundTo } from '@/engine/math/money';
import type { Template } from '../api';
import { pvBySteps } from './Q06.math';
import {
  FACTOR_GIVEN,
  ORDINARY,
  YEARLY,
  answerText,
  err,
  f4,
  mcqMeta,
  person,
  power,
  powerValue,
  r4,
  readNumber,
  roundSafe,
  rupees,
  textMcq,
  withRetries,
  yearRate,
  years,
  type McqBody,
} from './Q06.shared';
/**
 * Deals the options again, up to ten times, while the answer is the only option with its verdict
 * (the words before the colon), so a decision question cannot be answered by spotting the odd
 * verdict out. Null, so the seed is redrawn, when no deal avoids it.
 */
function sharedVerdict(deal: () => McqBody | null): McqBody | null {
  const head = (text: string) => text.split(':')[0];
  for (let k = 0; k < 10; k++) {
    const body = deal();
    if (body === null) return null;
    const answer = head(body.options.find((o) => o.id === body.answer)?.text ?? '');
    if (body.options.filter((o) => head(o.text) === answer).length > 1) return body;
  }
  return null;
}

// ---------------------------------------------------------------- c3: cash down or instalments

export const cashOrInstalmentsTemplate: Template<McqQuestion> = {
  ...mcqMeta('cash-or-instalments', 'c3', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const who = person(rng);
    const r = rng.pick([8, 9, 10, 12]);
    const i = r / 100;
    const n = rng.int(3, 7);
    const price = rng.step(500000, 5000000, 10000);
    const down = roundTo(price * rng.pick([0.1, 0.2, 0.25, 0.3]), -4);
    const D = r4(discount(r, n));
    const af = (1 - D) / i;
    const w = rng.pick([0.9, 0.93, 0.95, 1.05, 1.07, 1.1]);
    const inst = roundTo(((price - down) * w) / af, -2);
    const pvPlan = roundSafe(down + inst * af, 0);
    if (pvPlan === null || pvPlan === price) return null;
    const label = (cheaperCash: boolean, gap: number) => `${cheaperCash ? 'Pay cash' : 'Pay by instalments'}: cheaper by ${rupees(Math.abs(gap))}`;
    const pick = (planValue: number) => label(planValue > price, planValue - price);
    const asDue = down + inst * af * (1 + i);
    const noDown = inst * af;
    const plain = down + n * inst;
    const correct = pick(pvPlan);
    // On some seeds the true gap is not repeated with the choice reversed, so it cannot be spotted by its twin.
    const reversed = rng.bool();
    const slips = [
      err(pick(plain), 'Compared the plain total of the payments with the cash price.', 'Instalments paid later are worth less today, so they are compared at their present value.', reversed ? undefined : true),
      err(pick(asDue), 'Treated the instalments as paid at the start of each year.', 'The instalments fall at the end of each year.'),
      err(pick(noDown), 'Left out the down payment.', 'The down payment is part of the cost of the instalment plan.'),
    ];
    // No slip may land on the true gap, or on no gap at all.
    const gapOf = (text: string) => readNumber(text.slice(text.lastIndexOf('cheaper by ')));
    if (slips.some((e) => [0, Math.abs(pvPlan - price)].includes(gapOf(e.value)))) return null;
    const errors = [
      ...(reversed ? [err(label(!(pvPlan > price), pvPlan - price), 'Chose the dearer option.', 'The cheaper option is the one with the lower present value.', true)] : []),
      ...slips,
    ];
    const item = rng.pick(['a flat', 'a shop', 'a delivery van', 'a plot of land', 'a tractor']);
    return sharedVerdict(() => textMcq(rng, {
      prompt: rich(
        `${who} can buy ${item} for ${rupees(price)} in cash, or pay ${rupees(down)} now and ${rupees(inst)} at the end of each year for ${years(n)}. Money is worth ${yearRate(r)}. Which is cheaper, and by how much in today’s money? Take ${power(r, -n)} = ${f4(D)}.`,
      ),
      conventions: [ORDINARY, YEARLY, FACTOR_GIVEN, 'Compare the two choices by their present values, rounded to the nearest rupee.'],
      hints: ['Value the instalment plan today: down payment + instalment × [1 − (1 + i)^−n] ÷ i.', 'Compare that with the cash price.'],
      working: [
        { title: 'Instalments today', text: `${rupees(inst)} × (1 − ${f4(D)}) ÷ ${String(roundTo(i, 6))} = ${rupees(inst * af)} (to the nearest rupee)` },
        { title: 'Plan today', text: `${rupees(down)} + ${rupees(inst)} × (1 − ${f4(D)}) ÷ ${String(roundTo(i, 6))} = ${rupees(pvPlan)} (to the nearest rupee)` },
        { title: 'Compare', text: `${rupees(pvPlan)} against ${rupees(price)}: a difference of ${rupees(Math.abs(pvPlan - price))}` },
      ],
      explanation: `In today’s money the instalment plan costs ${rupees(pvPlan)} against ${rupees(price)} in cash, so ${pvPlan > price ? 'paying cash' : 'the instalment plan'} is cheaper by ${rupees(Math.abs(pvPlan - price))}.`,
      correct,
      errors,
    }));
  }),
  verify(q) {
    const t = q.prompt.text;
    const [price, down, inst] = [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const n = Number(/for (\d+) years/.exec(t)?.[1]);
    const r = Number(/([\d.]+)% a year/.exec(t)?.[1]);
    if (price === undefined || down === undefined || inst === undefined) return false;
    const D = powerValue(t, r, -n);
    const plan = roundTo(down + (inst * (1 - D)) / (r / 100), 0);
    const exact = down + pvBySteps(inst, r, n);
    const text = answerText(q);
    const gap = readNumber(text.slice(text.lastIndexOf('cheaper by ')));
    return Math.abs(plan - exact) <= inst * 0.0007 + 1 && text.startsWith(plan > price ? 'Pay cash' : 'Pay by instalments') && gap === Math.abs(plan - price);
  },
};
