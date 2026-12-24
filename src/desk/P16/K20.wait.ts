/** K20.d3: buy land now, or pay for the right to buy it in a year when it is known whether the road comes. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { ONE_TWO, pickRate } from '@/generators/K/K20.shared';
import { prob } from '@/generators/K/K19.shared';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Annapurna Dhabas', plan: 'a rest house', news: 'the new highway passes the land', not: 'it takes another way', soft: 'Is the state sure to decide within the year? If not, the right runs out and has to be paid for again.' },
  { firm: 'Gharonda Homes', plan: 'forty flats', news: 'the metro gets a station nearby', not: 'the station is built elsewhere', soft: 'Can the firm sell the right to somebody else if it does not use it? Then it is worth more.' },
  { firm: 'Sheetal Stores', plan: 'a cold store', news: 'the port opens a second quay', not: 'the port stays as it is', soft: 'Other buyers may offer more next year. The price has to be fixed in the contract for the right.' },
  { firm: 'Yatra Lodges', plan: 'a lodge', news: 'the airport opens for flights', not: 'the airport stays closed', soft: 'What rivals do in the meantime counts too. The first lodge in the place may keep the guests.' },
  { firm: 'Kaushal Welding School', plan: 'a training hall', news: 'the shipyard is built', not: 'the shipyard is dropped', soft: 'The firm could use the year to look for teachers. This makes waiting a little better than the figures show.' },
] as const;
const signed = (x: number) => (x < 0 ? `minus ${inr(-x)}` : inr(x));

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const r = pickRate(rng);
  const f = ONE_TWO[r][0];
  const p = rng.pick([0.3, 0.4, 0.5, 0.6, 0.7]);
  const cost = rng.int(30, 60) * LAKH;
  const good = cost + rng.int(18, 50) * LAKH;
  const bad = cost - rng.int(8, 24) * LAKH;
  const more = rng.int(1, 5) * LAKH;
  const fee = rng.int(1, 5) * LAKH;
  const now = near(p * good + (1 - p) * bad - cost);
  const used = good - cost - more;
  const wait = near(p * used * f);
  const net = wait - fee;
  // Both are straight lines in the chance of the good news.
  const turn = (100 * (cost - bad - fee)) / (good - bad - used * f);
  if (used < 4 * LAKH || !clean(wait, net, used) || turn <= 5 || turn >= 95 || Math.abs(100 * p - turn) < 4) return null;
  const waits = net > now;
  if (waits !== rng.pick([true, false]) || Math.max(net, now) < LAKH || Math.abs(net - now) < 0.4 * LAKH || now === 0) return null;
  const t10 = near(10 * turn);
  return {
    prompt: {
      text: `${c.firm} wants to buy land and build ${c.plan}. Land and building cost ${inr(cost)} now. If ${c.news} (chance ${prob(p)}), the business is worth ${inr(good)} at the time of building. If ${c.not}, it is worth only ${inr(bad)}. The state will decide within a year.\n\nThe owner of the land makes a second offer. For ${inr(fee)} today, the firm gets the **right** to buy the land at the end of the year. Land and building would then cost ${inr(more)} more. The ${inr(fee)} is not paid back. The firm asks for ${r}% a year.\n\n(a) What is it worth to buy and build now?\n(b) What will the firm do at the end of the year in each case if it takes the right? What is this plan worth today, before and after the ${inr(fee)}?\n(c) From which chance of the good case on is buying now better than taking the right?\n(d) Advise the firm.`,
    },
    conventions: [`The factor for one year at ${r}% is ${toDecimals(f, 3)}. Worth and cost at the end of the year are both discounted. The business is worth the same at the time of building, now or in a year.`, 'The firm goes by expected value. It can also do nothing. Give the chance in (c) in per cent, rounded to one decimal place.'],
    checkpoints: [
      amount('used', 'Gain at the end of the year in the good case', used, 'Worth of the business less the higher cost.'),
      amount('wait', 'Worth today of the plan with the right, before paying for it', wait, 'In the bad case the firm does not buy. Weigh the good case and discount for one year.', (own) => p * (own.used ?? 0) * f),
      amount('net', 'Worth today of the plan with the right, after paying for it', net, 'The price of the right is paid today and in every case.', (own) => (own.wait ?? 0) - fee),
      amount('gap', 'Difference between the two plans', Math.abs(net - now), 'Compare with buying now. Mind the sign.', (own) => Math.abs((own.net ?? 0) - now)),
      { id: 'turn', label: 'Chance at which both plans are equal (tenths of a per cent)', unit: 'plain', value: t10, tolerance: t10 >= 200 ? 1 : 0, look: 'Write both plans with x for the chance of the good case and set them equal. Enter 42.5% as 425.' },
    ],
    answer: [
      { text: `**(a) Buy and build now**\n${prob(p)} × ${inr(good)} + ${prob(1 - p)} × ${inr(bad)} − ${inr(cost)} = **${signed(now)}**.` },
      { text: `**(b) Take the right**\nGood case: buy. ${inr(good)} − (${inr(cost)} + ${inr(more)}) = **${inr(used)}** at the end of the year.\nBad case: ${inr(bad)} is less than the cost, so the firm does not buy. Nil.\nToday, before the price of the right: ${prob(p)} × ${inr(used)} × ${toDecimals(f, 3)} = **${inr(wait)}**.\nAfter it: ${inr(wait)} − ${inr(fee)} = **${inr(net)}**.` },
      { text: `${waits ? 'Taking the right' : 'Buying now'} is better by ${inr(Math.abs(net - now))}.` },
      { text: `**(c) Turning point**\nLet x be the chance of the good case.\nNow: x × ${inr(good)} + (1 − x) × ${inr(bad)} − ${inr(cost)} = x × ${inr(good - bad)} − ${inr(cost - bad)}.\nRight: x × ${inr(used)} × ${toDecimals(f, 3)} − ${inr(fee)} = x × ${inr(near(used * f))} − ${inr(fee)}.\nEqual if x × ${inr(near(good - bad - used * f))} = ${inr(cost - bad - fee)}, so x = **${toDecimals(t10 / 10, 1)}%**, or ${t10} tenths of a per cent. Above it, buying now is better.` },
      {
        text: [
          '**(d) Advice**',
          waits
            ? `**Take the right.** It is worth ${inr(net)} after its price, and buying now ${signed(now)}. In the bad case the firm loses ${inr(fee)} and not ${inr(cost - bad)}.`
            : `**Buy now.** This is worth ${inr(now)}, the plan with the right ${inr(net)}. The good case is likely enough. The right costs ${inr(fee)}, and in the good case the firm also pays ${inr(more)} more and earns a year later.`,
          `The estimate of ${prob(100 * p)}% lies ${toDecimals(Math.abs(100 * p - t10 / 10), 1)} points ${waits ? 'below' : 'above'} the turning point. ${Math.abs(100 * p - turn) < 10 ? 'This is not much. The firm should look again at how the chance was found.' : 'So the advice stays the same if the estimate is a little wrong.'}`,
          waits ? '' : `A careful owner may still take the right. Buying now ends with a loss of ${inr(cost - bad)} in ${prob(100 * (1 - p))} of 100 cases. The right limits the loss to ${inr(fee)}.`,
          c.soft,
        ].filter((x) => x !== '').join('\n'),
      },
    ],
    guide: [
      step(1, `Buying now worth ${signed(now)}`),
      step(1, 'With the right: buy in the good case, leave it in the bad one'),
      step(1, `Plan with the right worth ${inr(wait)} before and ${inr(net)} after its price`),
      step(1, 'Both plans written with an unknown chance'),
      step(1, `Turning point of ${toDecimals(t10 / 10, 1)}%`),
      step(1, waits ? 'Clear advice to take the right' : 'Clear advice to buy now'),
      step(0.5, 'Estimate compared with the turning point'),
      step(0.5, 'Loss in the bad case, or a point outside the figures'),
    ],
    watch: [
      'A right is no duty. In the bad case the firm simply does not buy.',
      'The price of the right is paid today. It is neither weighed nor discounted.',
      'A plan with a positive worth can still be the weaker one. Compare it with waiting, not only with nil.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (r: RegExp) => grab(s, r);
  const [cost, good, bad, fee, more, p] = [g(/building cost ₹ ([\d,]+) now/), g(/is worth ₹ ([\d,]+) at the time/), g(/worth only ₹ ([\d,]+)/), g(/For ₹ ([\d,]+) today/), g(/then cost ₹ ([\d,]+) more/), g(/\(chance (0\.\d+)\)/)];
  const f = Number(/% is (0\.\d+)\./.exec(s.conventions?.[0] ?? '')?.[1]);
  const now = (x: number) => x * good + (1 - x) * bad - cost;
  const right = (x: number) => (x * Math.max(0, good - cost - more) + (1 - x) * Math.max(0, bad - cost - more)) * f - fee;
  // The crossing of two straight lines, from their values at 0 and 1.
  const [a, b] = [right(0) - now(0), now(1) - right(1)];
  const wait = near(right(p) + fee);
  return (s.answer[4]?.text ?? '').includes(wait - fee > now(p) ? '**Take the right.**' : '**Buy now.**') && agrees(s, { used: good - cost - more, wait, net: wait - fee, gap: Math.abs(wait - fee - near(now(p))), turn: near((1000 * a) / (a + b)) });
}

export const waitUnit = unitsFor('K20')(3, 'Buy the land, or the right to buy it?', 'Worth of starting now and of waiting with a right, the turning point between them, and advice', { build: patient(build, 600), verify });
