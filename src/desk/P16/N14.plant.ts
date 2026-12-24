/** N14.d1: a whole question. A curved cost with two level points, a plant that is too small for the top, and a second line for rent. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, num, step, unitsFor } from './kit';
import { drawUntil, expr, fig, fnOf, grab, pickBulk, plainCheck, result, peak } from './N14.kit';

const TH = '₹ thousand';

function build(rng: Rng): DeskSheet | null {
  const f = pickBulk(rng);
  const want = rng.pick(['extend', 'fill', 'stop'] as const);
  const [r1, B] = [rng.int(1, 4), rng.int(1, 4) * 2];
  const r2 = rng.int(3 * r1 + 2, 3 * r1 + 10);
  if ((r1 + r2) % 2 !== 0 || r2 < 8 || r2 > 18) return null;
  const A = 10 * rng.int(20, 60);
  const half = (3 * (r1 + r2)) / 2;
  const c = A + 3 * r1 * r2;
  /** Profit before fixed cost, and the cost that belongs to it. */
  const G = (x: number) => -(x ** 3) + half * x * x - 3 * r1 * r2 * x;
  const top = G(r2);
  const F = 10 * Math.round((top * rng.int(35, 85)) / 1000);
  const cap = rng.int(r1 + 1, r2 - 2);
  const small = G(cap);
  // The rent may lie above or below what the second line brings.
  const least = Math.max(0, small);
  const rent = 10 * Math.round((want === 'extend' ? (top - least) * rng.int(30, 80) : (top - least) * rng.int(108, 125)) / 1000);
  const wide = top - rent;
  const plans = { extend: wide, fill: small, stop: 0 };
  const gap = plans[want] - Math.max(...(['extend', 'fill', 'stop'] as const).filter((k) => k !== want).map((k) => plans[k]));
  const price = A - B * r2;
  const lin = half + B;
  // Marginal cost must stay above nil at every output.
  if (gap < 15 || F < 40 || rent < 20 || price < 40 || c - (lin * lin) / 3 < 10 || small === 0 || small - F === 0 || wide - F === 0 || (want === 'stop' && small > -15)) return null;
  const P = (x: number) => G(x) - F;
  const MR = A - 2 * B * r2;
  if (MR < 10) return null;
  const more = cap + rng.int(r2 - cap + 1, r2 - cap + 4);
  const say = (n: number) => result(n, (x) => `₹ ${num(x)} thousand`);
  const advice = {
    extend: `**Advice:** rent the second line and make ${r2} tonnes a day. This leaves ${say(wide - F)} a day. ${small > 0 ? `With the present plant it would be ${say(small - F)}` : `Standing still means a loss of the fixed cost of ₹ ${num(F)} thousand, and the present plant would do even worse`}. Although the plant could then make ${more} tonnes, the firm should stop at ${r2}: beyond that, a further tonne costs more than it brings.`,
    fill: `**Advice:** do not rent the second line. Fill the present plant with ${cap} tonnes a day. ${small - F < 0 ? `This is still ${say(small - F)}, but it is better than the loss of ₹ ${num(F)} thousand at a standstill` : `This leaves ${say(small - F)}`}. The second line would add ₹ ${num(top - small)} thousand a day before its rent of ₹ ${num(rent)} thousand. The offer becomes of interest at a rent below ₹ ${num(top - small)} thousand.`,
    stop: `**Advice:** make nothing for the time being. At ${cap} tonnes, sales value does not even cover the variable cost, so the firm would lose more than its fixed cost of ₹ ${num(F)} thousand. The second line does bring ₹ ${num(top)} thousand before fixed cost and rent, but the rent of ₹ ${num(rent)} thousand takes all of it. Below a rent of ₹ ${num(top)} thousand a day the firm should take the line and start.`,
  }[want];
  return {
    prompt: {
      text: `${f.firm} makes ${f.goods}. For an output of x tonnes a day, its accountant has fitted these functions, in thousands of rupees:\n- Price of a tonne: **p = ${expr([A, ''], [-B, 'x'])}**\n- Total cost of a day: **C = ${expr([1, 'x³'], [-lin, 'x²'], [c, 'x'], [F, ''])}**\n\n(a) Write down the profit of a day as a function of x. At which outputs is its slope nil? Test each of them with the second derivative.\n(b) Suppose that the plant is large enough. Find the best output, the price and the profit of a day, and show that marginal revenue equals marginal cost there.\n(c) In fact, the plant can make at most ${cap} tonnes a day. What is the result of a day at this output? Compare it with standing still.\n(d) A second line could be rented for ₹ ${num(rent)} thousand a day. The two lines together could make up to ${more} tonnes a day. What should the firm do: rent the line, work with the present plant, or stand still? Give your reasons, and say what the answer depends on.`,
    },
    conventions: [`The fixed cost of ₹ ${num(F)} thousand a day goes on even at a standstill. The rent is due only if the line is taken, and then for each day.`, 'All that is made is sold. The firm wants the highest profit or the lowest loss.', 'The functions were fitted to outputs from nil to 25 tonnes, and the second line works at the same cost as the first, apart from its rent.'],
    checkpoints: [
      plainCheck('low', 'Output with the lowest profit near it, in tonnes', r1, 'Set the slope of profit to nil. One of the two outputs has a positive second derivative.'),
      plainCheck('best', 'Best output of a plant that is large enough, in tonnes', r2, 'Here the second derivative is negative.'),
      plainCheck('price', 'Price of a tonne at this output, in ₹ thousand', price, 'Put the best output into the function p.', (own) => A - B * (own.best ?? 0)),
      plainCheck('profit', 'Profit of a day at this output, without the rent, in ₹ thousand', top - F, 'Sales value less total cost.', (own) => (own.best ?? 0) * (own.price ?? 0) - ((own.best ?? 0) ** 3 - lin * (own.best ?? 0) ** 2 + c * (own.best ?? 0) + F)),
      plainCheck('small', `Result of a day at ${cap} tonnes, in ₹ thousand without a sign`, Math.abs(small - F), 'Put the limit into the profit function. The result may be a loss.'),
      plainCheck('wide', 'Result of a day with the second line, after its rent, in ₹ thousand without a sign', Math.abs(wide - F), 'The rent is a fixed sum, so it does not move the best output.', (own) => Math.abs((own.profit ?? 0) - rent)),
    ],
    answer: [
      { text: `**(a) Profit and its level points**\nP = px − C = ${expr([A, 'x'], [-B, 'x²'])} − (${expr([1, 'x³'], [-lin, 'x²'], [c, 'x'], [F, ''])})\n= ${expr([-1, 'x³'], [half, 'x²'], [-3 * r1 * r2, 'x'], [-F, ''])}\ndP/dx = ${expr([-3, 'x²'], [2 * half, 'x'], [-3 * r1 * r2, ''])} = −3(x² − ${r1 + r2}x + ${r1 * r2}) = −3(x − ${r1})(x − ${r2})\nThe slope is nil at **x = ${r1}** and at **x = ${r2}**.\nd²P/dx² = ${expr([-6, 'x'], [2 * half, ''])}. At ${r1} it is +${3 * (r2 - r1)}: a low point. At ${r2} it is −${3 * (r2 - r1)}: a top.` },
      { text: `**(b) A plant that is large enough**\nBest output: **${r2} tonnes**. Price: ${fig(A)} − ${B} × ${r2} = **₹ ${num(price)} thousand**\nSales value: ${r2} × ${num(price)} = ₹ ${num(r2 * price)} thousand. Total cost: ₹ ${num(r2 * price - top + F)} thousand.\nProfit: **₹ ${num(top - F)} thousand** a day. At nil output the firm loses ₹ ${num(F)} thousand, so the top is better than this end of the range.\nMR = ${expr([A, ''], [-2 * B, 'x'])} = ${num(MR)}\nMC = ${expr([3, 'x²'], [-2 * lin, 'x'], [c, ''])} = ${num(3 * r2 * r2 - 2 * lin * r2 + c)}\nBoth are equal. After this output MC rises, while MR falls.` },
      { text: `**(c) The present plant**\n${r2} tonnes are out of reach. From ${r1} to ${cap} tonnes profit rises, so ${cap} is the best output above ${r1}. Below ${r1} profit falls, so nothing there beats a standstill.\nP(${cap}): ${say(P(cap))}. Standing still: a loss of ₹ ${num(F)} thousand. So ${small > 0 ? `the firm should rather work: it is better off by ₹ ${num(small)} thousand` : `standing still is better, by ₹ ${num(-small)} thousand`} a day.` },
      {
        text: `**(d) The second line**\nThe rent is a fixed sum and has no slope. With the line, the best output is ${r2} tonnes again, and it lies within the ${more} tonnes that are possible. Result: ₹ ${num(top - F)} thousand − ₹ ${num(rent)} thousand = ${say(wide - F)}.`,
        tables: [{ caption: `Result of a day in ${TH}`, head: ['Plan', 'Tonnes', 'Before fixed cost and rent', 'Fixed cost and rent', 'Result'], rows: [['Stand still', '0', '0', num(F), `**−${num(F)}**`], ['Present plant', String(cap), fig(small), num(F), `**${fig(small - F)}**`], ['With the second line', String(r2), num(top), num(F + rent), `**${fig(wide - F)}**`]] }],
      },
      { text: `${advice}\n**What it depends on.** The two functions are fitted, so the accountant should check cost and price again after some weeks at the new output. The rent decides: at present the gap between the best plan and the next one is ₹ ${num(gap)} thousand a day.` },
    ],
    guide: [
      step(1, `Profit function, with its slope nil at ${r1} and ${r2}`),
      step(1, `Second test: ${r1} is a low point, ${r2} a top`),
      step(1, `Best output of ${r2} tonnes at a price of ₹ ${num(price)} thousand`),
      step(1, `Profit of ₹ ${num(top - F)} thousand a day, and MR = MC = ${num(MR)}`),
      step(1, `${small - F < 0 ? 'Loss' : 'Profit'} of ₹ ${num(Math.abs(small - F))} thousand at ${cap} tonnes, compared with the loss at a standstill`),
      step(1, `${wide - F < 0 ? 'Loss' : 'Profit'} of ₹ ${num(Math.abs(wide - F))} thousand with the second line, at ${r2} tonnes and not at ${more}`),
      step(1, 'Advice that picks the best of the three plans, with a word on the fitted functions'),
    ],
    watch: [
      'A nil slope is not yet a top. Show the second test for both outputs.',
      'The fixed cost is lost at a standstill as well. Compare with that loss and not with nil.',
      `Do not fill the larger plant. Its limit of ${more} tonnes lies beyond the top.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [p, C] = [fnOf(s, 'p'), fnOf(s, 'C')];
  const P = (x: number) => x * p(x) - C(x);
  const [cap, rent, more] = [grab(s, /at most (\d+) tonnes/), grab(s, /rented for ₹ ([\d,]+) thousand/), grab(s, /up to (\d+) tonnes/)];
  const best = Math.round(peak(P, 0, more));
  const low = Math.round(peak((x) => -P(x), 0, best));
  return agrees(s, { low, best, price: p(best), profit: P(best), small: Math.abs(P(cap)), wide: Math.abs(P(best) - rent) });
}
export const plantUnit = wholeQuestion(unitsFor('N14')(1, 'The best output, and a plant that is too small', 'Two level points and the second test, best price and profit, the limit of the plant, and a second line for rent', { build: drawUntil(build, 4000), verify }));
