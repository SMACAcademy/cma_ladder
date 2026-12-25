/** V10.d1: a plan that loses money by itself, a right to grow and a promise to buy that has its price. */
import type { Rng } from '@/generators/rng';
import { neutralChance, stepBack, toGrow, toLeave } from '@/engine/investment/realOptions';
import { MOVES, pickPlant } from '@/generators/V/V10.shared';
import type { DeskSheet } from '../types';
import { LAKH, amount, grab, money, near, patient, percentCheck, plain } from './V10.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const SOFT = [
  'The promise is only as good as the firm that gives it. Can the maker still pay in a year in which such plants are worth little?',
  'The two worths of next year are estimates. The board should see how the advice changes if the bad case is worse.',
  'The price for growing must be fixed in a contract. Otherwise builders will ask for more just when business is good.',
  'A decision date should be set now. Without it, people tend to keep a poor plant going.',
] as const;

function build(rng: Rng): DeskSheet | null {
  const s = pickPlant(rng);
  const m = rng.pick(MOVES);
  const q = neutralChance(m);
  const growth = 1 + m.ratePct / 100;
  const v = rng.step(60, 200, 10) * LAKH;
  const [good, bad] = [near(v * m.up), near(v * m.down)];
  const outlay = v + rng.int(3, 15) * LAKH;
  const share = rng.pick([20, 25, 30, 40, 50]);
  const cost = rng.int(10, 90) * LAKH;
  const price = rng.int(40, 190) * LAKH;
  const fee = rng.step(1, 12, 0.5) * LAKH;
  const [more, gain] = [near((share * good) / 100) - cost, price - bad];
  const grow = near(near((q * more)) / growth);
  const sell = near(near((1 - q) * gain) / growth);
  const lossNow = outlay - v;
  const pays = sell > fee;
  const plan = grow + (pays ? sell - fee : 0) - lossNow;
  if (!Number.isInteger(Math.round(q * 1e6) / 1e4) || more < 4 * LAKH || (share * bad) / 100 - cost > -2 * LAKH || gain < 4 * LAKH || price > v || pays !== rng.pick([true, false])) return null;
  if (Math.abs(sell - fee) < 0.5 * LAKH || plan < LAKH || !clean(grow, sell, plan, lossNow)) return null;
  const needs = grow - lossNow < 0;
  const pct = plain(q * 100);
  return {
    prompt: {
      text: `${s.firm} plans ${s.plan}. The outlay is ${inr(outlay)}, and the later cash flows are worth ${inr(v)} today. In a year their worth will be ${inr(good)} if things go well and ${inr(bad)} if not. The risk-free rate is ${m.ratePct}% a year.\n\nTwo rights go with the plan. Both can be used only at the end of year 1:\n- The firm may ${s.grow} for ${inr(cost)}, a price fixed today. This raises the worth of the plant at that time by ${share}%. This right is free.\n- The maker of the machines offers to promise that it will buy the whole plant for ${inr(price)} if the firm then wants to sell. For this promise the firm would have to pay ${inr(fee)} today.\n\n(a) What is the plan worth if nothing can be changed later?\n(b) Find the risk-neutral chance of the good case.\n(c) What will the firm do in each case at the end of year 1, and what does each right bring then?\n(d) What is each right worth today? Should the firm pay for the promise?\n(e) Find the expanded NPV of the best version of the plan, and advise the firm.`,
    },
    conventions: ['Use risk-neutral chances with the risk-free rate, compounded yearly. The plant pays out no cash during the year.', 'The firm can use only one right at a time. Round to whole rupees at each step.'],
    checkpoints: [
      amount('loss', 'Loss that the plan shows without any right', lossNow, 'Outlay less the worth of the cash flows today.'),
      percentCheck('chance', 'Risk-neutral chance of the good case', Number(pct), 'Let today’s worth grow at the risk-free rate. Then: its distance from the bad case ÷ distance between both cases.'),
      amount('grow', 'Worth today of the right to grow', grow, 'Its gain in the good case, weighed with the chance and brought back one year.', (own) => near(near(((own.chance ?? 0) / 100) * more) / growth)),
      amount('sell', 'Worth today of the promise to buy, before its price', sell, 'Its gain in the bad case, with the chance of the bad case.', (own) => near(near((1 - (own.chance ?? 0) / 100) * gain) / growth)),
      amount('plan', 'Expanded NPV of the best version', plan, 'Static NPV plus the rights worth having. A promise that costs more than it is worth is left alone.', (own) => (own.grow ?? 0) + Math.max(0, (own.sell ?? 0) - fee) - (own.loss ?? 0)),
    ],
    answer: [
      { text: `**(a) Static NPV**\n${inr(v)} − ${inr(outlay)} = **${money(-lossNow)}**. By itself the plan would be refused.` },
      { text: `**(b) Risk-neutral chance**\nWorth in a year at the risk-free rate: ${inr(v)} × ${plain(growth)} = ${inr(near(v * growth))}.\n(${inr(near(v * growth))} − ${inr(bad)}) ÷ (${inr(good)} − ${inr(bad)}) = **${pct}%**. The bad case has ${plain(100 - q * 100)}%.` },
      {
        text: '**(c) End of year 1**',
        tables: [{ head: ['Way', 'Good case (₹)', 'Bad case (₹)'], rows: [
          ['Go on as before', inr(good).slice(2), inr(bad).slice(2)],
          ['Grow', inr(good + more).slice(2), inr(bad + near((share * bad) / 100) - cost).slice(2)],
          ['Sell', inr(price).slice(2), inr(price).slice(2)],
          ['**Best way**', '**Grow**', '**Sell**'],
          ['Gain over going on', inr(more).slice(2), inr(gain).slice(2)],
        ] }],
      },
      { text: `**(d) Worth of the rights today**\nRight to grow: ${pct}% × ${inr(more)} = ${inr(near(q * more))}; ÷ ${plain(growth)} = **${inr(grow)}**.\nPromise to buy: ${plain(100 - q * 100)}% × ${inr(gain)} = ${inr(near((1 - q) * gain))}; ÷ ${plain(growth)} = **${inr(sell)}**.\nThe promise costs ${inr(fee)}. ${pays ? `It adds ${inr(sell - fee)}, so the firm should pay for it.` : `This is ${inr(fee - sell)} more than it is worth, so the firm should not pay for it.`}` },
      { text: `**(e) Expanded NPV and advice**\n${money(-lossNow)} + ${inr(grow)}${pays ? ` + ${inr(sell)} − ${inr(fee)}` : ''} = **${inr(plan)}**.\n**${pays ? 'Go ahead and pay for the promise.' : 'Go ahead without the promise.'}** ${needs ? 'The right to grow alone would not cover the loss. The promise tips the scale.' : `The right to grow alone already covers the loss.${pays ? ' The promise makes the plan better still.' : ''}`} The two rights may be added here, since they are used in different cases.\n${rng.pick(SOFT)}` },
    ],
    guide: [
      step(0.5, `Static NPV of ${money(-lossNow)}`),
      step(1, `Risk-neutral chance of ${pct}%`),
      step(1, 'Good case: grow. Bad case: sell. No right is used at a loss'),
      step(1, `Gains of ${inr(more)} and ${inr(gain)}`),
      step(1, `Right to grow worth ${inr(grow)} today`),
      step(1, `Promise worth ${inr(sell)} today, compared with its price`),
      step(1, `Expanded NPV of ${inr(plan)} with clear advice`),
      step(0.5, 'A remark on what the figures rest on'),
    ],
    watch: [
      'The gain from selling is the price less the worth of the plant that is given away.',
      'A right that would bring a loss is left alone. Write nil, not a minus figure.',
      'Risk-neutral chances go with the risk-free rate. The bad case has one minus the chance of the good case.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [outlay, v, good, bad] = [g(/outlay is ₹ ([\d,]+)/), g(/are worth ₹ ([\d,]+) today/), g(/will be ₹ ([\d,]+) if/), g(/well and ₹ ([\d,]+) if not/)];
  const [cost, share, price, fee, rate] = [g(/ for ₹ ([\d,]+), a price/), g(/by (\d+)%\. This right/), g(/plant for ₹ ([\d,]+) if/), g(/pay ₹ ([\d,]+) today/), g(/rate is (\d+)%/)];
  const m = { up: good / v, down: bad / v, ratePct: rate };
  const [grow, sell] = [toGrow(share / 100, cost), toLeave(price)].map((pay) => stepBack(Math.max(0, pay(good)), Math.max(0, pay(bad)), m)) as [number, number];
  const w = Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
  // Both rights together, valued in one go: they are used in different cases.
  const whole = stepBack(Math.max(good, good * (1 + share / 100) - cost, price), Math.max(bad, bad * (1 + share / 100) - cost, price), m) - v;
  const pays = sell > fee;
  return Math.abs((w.grow ?? NaN) - grow) < 1.5 && Math.abs((w.sell ?? NaN) - sell) < 1.5 && Math.abs(whole - grow - sell) < 1e-3 &&
    (s.answer[4]?.text ?? '').includes(pays ? 'Go ahead and pay for the promise.' : 'Go ahead without the promise.') &&
    agrees(s, { loss: outlay - v, chance: Math.round(neutralChance(m) * 1e6) / 1e4, grow: w.grow ?? NaN, sell: w.sell ?? NaN, plan: (w.grow ?? NaN) + (pays ? (w.sell ?? NaN) - fee : 0) - (outlay - v) });
}

export const rightsUnit = unitsFor('V10')(1, 'A loss that buys two rights', 'Static NPV, risk-neutral chance, worth of a right to grow and of a promise to buy, expanded NPV and advice', { build: patient(build, 400), verify });
