/** V03.d2: two machines with unlike lives, after tax. For work without end, and for work that stops early. */
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATES, amount, at, factorText, factorsOf, grab, near, patient, sum, tidy } from './V01.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Hiranya Mines', one: 'pump', work: 'keep a mine dry', stop: 'the ore runs out', ask: 'how sure the geologists are of the ore that is left' },
  { firm: 'Anandi Caterers', one: 'steam cooker', work: 'cook for a factory', stop: 'the contract with the factory ends', ask: 'how likely the factory is to renew the contract' },
  { firm: 'Vaishali Roads', one: 'stone crusher', work: 'make gravel for a highway', stop: 'the highway is finished', ask: 'whether another road will follow' },
  { firm: 'Neelkanth Ropeways', one: 'motor', work: 'drive a ropeway', stop: 'the permit for the ropeway expires', ask: 'whether the state will extend the permit' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick(RATES);
  const t = rng.pick([25, 30]);
  const [n1, n2] = rng.pick([[3, 5], [3, 6], [4, 6], [4, 8]] as const);
  const f = factorsOf(k, n2);
  const [a1, a2, end] = [tidy(sum(f.slice(0, n1))), tidy(sum(f)), at(f, n1 - 1)];
  const p1 = rng.step(2, 8, 1) * n1 * 1_00_000;
  const p2 = Math.round((p1 * rng.pick([1.3, 1.45, 1.6, 1.75, 1.9])) / (n2 * 20_000)) * n2 * 20_000;
  const r1 = Math.round((p1 * rng.pick([0.2, 0.25, 0.3])) / 20_000) * 20_000;
  const r2 = Math.round((r1 * rng.pick([0.8, 0.9, 1])) / 20_000) * 20_000;
  const net = (r: number) => tidy((r * (100 - t)) / 100);
  const shield = (p: number, n: number) => tidy(((p / n) * t) / 100);
  const year = (p: number, n: number, a: number, r: number) => near(p / a + net(r) - shield(p, n));
  const [e1, e2] = [year(p1, n1, a1, r1), year(p2, n2, a2, r2)];
  const book = tidy((p2 * (n2 - n1)) / n2);
  const sale = Math.round((book * rng.pick([0.4, 0.6, 0.8, 1.15])) / 20_000) * 20_000;
  const got = tidy(sale + ((book - sale) * t) / 100);
  const short1 = near(p1 + (net(r1) - shield(p1, n1)) * a1);
  const short2 = near(p2 + (net(r2) - shield(p2, n2)) * a1 - got * end);
  if (!clean(net(r1), net(r2), shield(p1, n1), shield(p2, n2), got, book) || Math.abs(e1 - e2) < 0.015 * e1 || Math.abs(short1 - short2) < 0.015 * short1 || sale === book) return null;
  const [long, stop] = [e1 < e2 ? 'A' : 'B', short1 < short2 ? 'A' : 'B'];
  return {
    prompt: {
      text: `${c.firm} needs a ${c.one} to ${c.work}. Two makes do the same work:\n- **Make A** costs ${inr(p1)}, lasts ${n1} years and costs ${inr(r1)} a year to run.\n- **Make B** costs ${inr(p2)}, lasts ${n2} years and costs ${inr(r2)} a year to run.\n\nRunning costs are before tax. For tax, each price is written off in equal amounts over the life of the make, and neither is worth anything at its end. Tax is ${t}% on profits, gains and losses. The cost of capital is ${k}%. The factors for years 1 to ${n2} are ${f.map((x) => factorText(x)).join(', ')}.\n\n(a) Find the equivalent annual cost of each make after tax. Which one is better if the work goes on without end?\n(b) Now suppose that ${c.stop} in exactly ${n1} years, and the firm then needs no ${c.one}. Make B could be sold for ${inr(sale)} at that time. What does each make cost over the ${n1} years, in money of today?\n(c) What does the firm have to know before it can choose, and what do you advise?`,
    },
    conventions: ['Flows of a year come at its end, and tax is paid at the same time. The firm has other profits.', 'Add the factors for the annuity factor. Work to the nearest rupee.'],
    checkpoints: [
      amount('ea', 'Equivalent annual cost of make A', e1, 'Price spread with the annuity factor, running cost after tax, less the tax saved by depreciation.', undefined, 0.0002),
      amount('eb', 'Equivalent annual cost of make B', e2, 'Price spread with the annuity factor, running cost after tax, less the tax saved by depreciation.', undefined, 0.0002),
      amount('got', `Cash from the sale of make B after ${n1} years`, got, 'Compare the price with what is still in the tax books.'),
      amount('sa', `Cost of make A over ${n1} years`, short1, 'Make A lasts exactly as long as the work.', (own) => near((own.ea ?? 0) * a1), 0.0005),
      amount('sb', `Cost of make B over ${n1} years`, short2, 'The full price today, the yearly costs of the years used, less the sale.', (own) => near(p2 + (net(r2) - shield(p2, n2)) * a1 - (own.got ?? 0) * end), 0.0003),
    ],
    answer: [
      {
        text: '**(a) Equivalent annual cost after tax**',
        tables: [{
          head: ['Line', 'Make A (₹)', 'Make B (₹)'],
          rows: [
            ['Annuity factor', factorText(a1), factorText(a2)],
            ['Price ÷ annuity factor', num(near(p1 / a1)), num(near(p2 / a2))],
            [`Add: Running cost × ${100 - t}%`, num(net(r1)), num(net(r2))],
            [`Less: Depreciation × ${t}%`, num(shield(p1, n1)), num(shield(p2, n2))],
            ['**Cost for each year**', `**${num(e1)}**`, `**${num(e2)}**`],
          ],
        }],
      },
      { text: `If the work goes on without end, **make ${long}** is better. It saves ${inr(Math.abs(e1 - e2))} a year.` },
      {
        text: `**(b) The work ends after ${n1} years**\nMake B then stands in the tax books at ${num(p2)} × ${n2 - n1} ÷ ${n2} = ${inr(book)}. It is sold for ${inr(sale)}. The ${sale < book ? 'loss saves' : 'gain costs'} tax of ${inr(tidy((Math.abs(book - sale) * t) / 100))}, so the firm keeps **${inr(got)}**.`,
        tables: [{
          head: ['Line', 'Make A (₹)', 'Make B (₹)'],
          rows: [
            ['Price', num(p1), num(p2)],
            [`Add: Running cost after tax × ${factorText(a1)}`, num(near(net(r1) * a1)), num(near(net(r2) * a1))],
            [`Less: Tax saved by depreciation × ${factorText(a1)}`, num(near(shield(p1, n1) * a1)), num(near(shield(p2, n2) * a1))],
            [`Less: Sale × ${factorText(end)}`, '0', num(near(got * end))],
            [`**Cost over ${n1} years**`, `**${num(short1)}**`, `**${num(short2)}**`],
          ],
        }],
      },
      { text: `Over these years, **make ${stop}** is cheaper by ${inr(Math.abs(short1 - short2))}.` },
      {
        text: [
          '**(c) What has to be known, and advice**',
          `The firm has to know whether the work goes on after year ${n1}, and with which prices.`,
          long === stop
            ? `**Buy make ${long}.** It is the better one in both cases, so the open question need not hold up the order.`
            : `**The two cases lead to different makes.** With work without end, make ${long} is right, with an early end make ${stop}. A wrong choice costs ${inr(Math.abs(e1 - e2))} a year in the first case, and ${inr(Math.abs(short1 - short2))} in all in the second. As this case speaks of an end in exactly ${n1} years, **buy make ${stop}**, unless there is good reason to expect more work.`,
          `The next step is to find out ${c.ask}. ${stop === 'B' || long === 'B' ? `For make B, the sale price of ${inr(sale)} should be checked with a dealer.` : 'Make A also leaves the firm free to choose again sooner.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Make A: ${inr(e1)} for each year, after tax`),
      step(1, `Make B: ${inr(e2)} for each year, after tax`),
      step(1, `Make ${long} for work without end`),
      step(1, `Sale of make B with its tax: ${inr(got)}`),
      step(1, `Cost over ${n1} years: ${inr(short1)} against ${inr(short2)}`),
      step(1, 'The future of the work named as the fact that decides'),
      step(1, 'Clear advice that fits both results, with one point to be checked'),
    ],
    watch: [
      'The annuity factor belongs to the life of each make, not to the same years for both.',
      `If the work ends early, the whole price of make B is paid all the same. Do not take ${n1} yearly costs from (a).`,
      'A sale below the value in the tax books saves tax.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = s.prompt.text;
  const nums = (x: RegExp) => (x.exec(p) ?? []).slice(1).map((y) => Number(y.replace(/,/g, '')));
  const [p1, n1, r1] = nums(/Make A\*\* costs ₹ ([\d,]+), lasts (\d) years and costs ₹ ([\d,]+)/) as [number, number, number];
  const [p2, n2, r2] = nums(/Make B\*\* costs ₹ ([\d,]+), lasts (\d) years and costs ₹ ([\d,]+)/) as [number, number, number];
  const [t, sale] = [grab(s, /Tax is (\d+)%/) / 100, grab(s, /sold for ₹ ([\d,]+) at that time/)];
  const f = (/for years 1 to \d are ([\d., ]+)\./.exec(p)?.[1] ?? '').split(', ').map(Number);
  const flow = (price: number, n: number, r: number) => r - (r + price / n) * t;
  const over = (n: number) => f.slice(0, n).reduce((x, y) => x + y, 0);
  const each = [near(p1 / over(n1) + flow(p1, n1, r1)), near(p2 / over(n2) + flow(p2, n2, r2))];
  const book = p2 - (p2 / n2) * n1;
  const got = roundTo(sale - (sale - book) * t, 2);
  const costs = [near(p1 + flow(p1, n1, r1) * over(n1)), near(p2 + flow(p2, n2, r2) * over(n1) - got * at(f, n1 - 1))];
  return (s.answer[1]?.text ?? '').includes(`**make ${at(each, 0) < at(each, 1) ? 'A' : 'B'}**`) && (s.answer[3]?.text ?? '').includes(`**make ${at(costs, 0) < at(costs, 1) ? 'A' : 'B'}**`)
    && agrees(s, { ea: at(each, 0), eb: at(each, 1), got, sa: at(costs, 0), sb: at(costs, 1) });
}

export const pumpsUnit = unitsFor('V03')(2, 'Two lives, and work that may stop early', 'Equivalent annual cost after tax, the cost over a fixed number of years with an early sale, and advice', { build: patient(build, 500), verify });
