/** V03.d1: a whole question. The best cycle for a machine that is always needed, the old one with a repair due, and the price of a habit. */
import { cycleCost, cycleYearly, keepThenReplace, level } from '@/engine/investment/lives';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, byYear, dot, factorText, factorsOf, grab, near, patient, sum, yearColumn } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Champa Flowers', one: 'cold van', repair: 'a new cooling unit', soft: 'what a breakdown would cost on the days before a festival' },
  { firm: 'Jhelum Ferries', one: 'boat engine', repair: 'a new gearbox', soft: 'the safety of the passengers, which no yearly cost shows' },
  { firm: 'Ketaki Clinics', one: 'ambulance', repair: 'a new gearbox', soft: 'the danger of a breakdown with a patient on board' },
  { firm: 'Mandakini Linen', one: 'steam press', repair: 'a new boiler plate', soft: 'the days on which the press stands still during the repair' },
  { firm: 'Rukmini Sweets', one: 'milk boiler', repair: 'a new burner', soft: 'the gas that a newer model may save' },
] as const;
const WHEN = ['today', 'after 1 year', 'after 2 years'] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick([10, 12]);
  const f = factorsOf(k, 4);
  const price = rng.step(5, 20, 1) * 1_00_000;
  const part = (x: number) => Math.round((price * x) / 100 / 5_000) * 5_000;
  const run = [10, 15, 24, 36].map((x) => part(x + rng.int(-2, 2)));
  const sale = [66, 48, 35, 20].map((x) => part(x + rng.int(-3, 3)));
  const yearly = [1, 2, 3, 4].map((n) => near(cycleYearly(price, run, sale, f, n)));
  const cost = [1, 2, 3, 4].map((n) => near(cycleCost(price, run, sale, f, n)));
  const best = yearly.indexOf(Math.min(...yearly)) + 1;
  const habit = rng.pick([1, 2, 3, 4].filter((n) => n !== best && Math.abs(at(yearly, n - 1) - at(yearly, best - 1)) > 0.02 * at(yearly, best - 1)));
  if (best === 1 || best === 4 || habit === undefined) return null;
  const e = at(yearly, best - 1);
  const gap = at(yearly, habit - 1) - e;
  if ([1, 2, 3, 4].some((n) => n !== best && at(yearly, n - 1) - e < 0.008 * e)) return null;
  const s0 = part(rng.pick([14, 18, 22]));
  const old = [s0, part(rng.pick([9, 11, 13])), part(5)];
  const wear = [part(rng.pick([34, 40, 46, 52, 58])), part(rng.pick([18, 24, 30, 44]))];
  const plans = [0, 1, 2].map((n) => near(keepThenReplace(old, wear, e, f, n, 2)));
  const pick = plans.indexOf(Math.min(...plans));
  const second = [...plans].sort((x, y) => x - y);
  if (at(second, 1) - at(second, 0) < 0.03 * e || at(plans, 0) <= 0 || at(old, 0) <= at(old, 1) || at(old, 1) <= at(old, 2)) return null;
  const alone = near(s0 * (1 + k / 100) + at(wear, 0) - at(old, 1));
  if (Math.abs(alone - e) < 0.02 * e) return null;
  const endless = near((gap * 100) / k);
  const waits = pick === 0 ? 2 : pick;
  const [a2, f2] = [near(e * level(f, 2)), at(f, 1)];
  const line = (n: number) => near(sum(wear.slice(0, n).map((x, i) => x * at(f, i))));
  return {
    prompt: {
      text: `${c.firm} always needs one ${c.one}. A new one costs ${inr(price)}. The table shows its running cost and its sale price at each age. So far the firm has replaced it every ${habit === 1 ? 'year' : `${habit} years`}, out of habit. The cost of capital is ${k}%.\n\nThe ${c.one} in use today is older. It could be sold for ${inr(s0)} today, for ${inr(at(old, 1))} in one year, or for ${inr(at(old, 2))} in two. Next year it needs ${c.repair}. With this repair it would cost ${inr(at(wear, 0))} to run next year, and ${inr(at(wear, 1))} in the year after. In two years it has to go.\n\n(a) Find the equivalent annual cost of a new one for cycles of 1, 2, 3 and 4 years. How often should the firm replace?\n(b) Why does this cost first fall and then rise?\n(c) Compare three plans for the old one over the next two years: replace it today, after 1 year, or after 2 years.\n(d) What is it worth today, for ever, to give up the habit and go over to the best cycle?\n(e) Advise the firm on the old one and on its rule for the future.`,
      tables: [byYear([['Running cost (₹)', run], ['Sale price at the end (₹)', sale], [`Factor at ${k}%`, f.map((x) => factorText(x))]], 1, 'A new one, by age')],
    },
    conventions: ['Yearly costs come at the end of each year. Ignore tax.', 'For the annuity factor, add the factors of the table.', 'Work to the nearest rupee, and go on with rounded yearly costs.', 'For (c), charge a new one with its best equivalent annual cost at the end of each year.', 'For (d), treat the yearly saving as endless, with the first one in a year.'],
    checkpoints: [
      amount('best', `Equivalent annual cost for ${best} years`, e, 'Buy, run, sell. Bring all to today, then divide by the sum of the factors.', undefined, 0.0002),
      amount('habit', `Equivalent annual cost for ${habit} ${habit === 1 ? 'year' : 'years'}`, at(yearly, habit - 1), 'Buy, run, sell. Bring all to today, then divide by the sum of the factors.', undefined, 0.0002),
      amount('today', 'Cost over two years if the old one goes today', at(plans, 0), 'Two years of the new one, less the sale of today.', (own) => near(near((own.best ?? 0) * level(f, 2)) - s0), 0.0005),
      amount('wait', `Cost over two years if the old one goes ${WHEN[waits]}`, at(plans, waits), waits === 1 ? 'One year of the old one, one year of the new one, less the sale in between.' : 'Two years of the old one, less its last sale.', waits === 1 ? (own) => near(at(wear, 0) * at(f, 0) + (own.best ?? 0) * f2 - at(old, 1) * at(f, 0)) : undefined, 0.0005),
      amount('endless', 'Worth today of giving up the habit', endless, 'The saving of a year goes on without end.', (own) => near((((own.habit ?? 0) - (own.best ?? 0)) * 100) / k), 0.002),
    ],
    answer: [
      {
        text: '**(a) Equivalent annual cost**',
        tables: [{
          head: ['Line (₹)', '1 year', '2 years', '3 years', '4 years'],
          rows: [
            ['Price', ...[1, 2, 3, 4].map(() => num(price))],
            ['Add: Running costs today', ...[1, 2, 3, 4].map((n) => num(near(dot(run.slice(0, n), f))))],
            ['Less: Sale today', ...[1, 2, 3, 4].map((n) => num(near(at(sale, n - 1) * at(f, n - 1))))],
            ['Cost of the cycle', ...cost.map(num)],
            ['Sum of the factors', ...[1, 2, 3, 4].map((n) => factorText(level(f, n)))],
            ['**Cost for each year**', ...yearly.map((x) => `**${num(x)}**`)],
          ],
        }],
      },
      { text: `The lowest cost is **${inr(e)}** a year, with a new ${c.one} every **${best} years**.` },
      { text: `**(b) Why it falls and rises**\n- The loss in value is largest while the ${c.one} is new. A longer cycle spreads it over more years, so this part of the cost falls.\n- Running costs rise with age, so this part goes up.\n- At first the fall is stronger, later the rise. The best cycle lies where the two balance.` },
      {
        text: '**(c) The old one, in money of today over two years**',
        tables: [{
          head: ['Line (₹)', 'Today', 'After 1 year', 'After 2 years'],
          rows: [
            ['Running the old one', '0', num(line(1)), num(line(2))],
            ['Add: The new one', num(a2), num(near(e * f2)), '0'],
            ['Less: Sale of the old one', num(s0), num(near(at(old, 1) * at(f, 0))), num(near(at(old, 2) * f2))],
            ['**Cost**', ...plans.map((x) => `**${num(x)}**`)],
          ],
        }],
      },
      { text: `From year 3 on, all three plans use new machines and cost the same. The cheapest plan is to replace **${WHEN[pick]}**.\nThe next year alone would cost ${num(s0)} × ${factorText(1 + k / 100, 2)} + ${num(at(wear, 0))} − ${num(at(old, 1))} = ${inr(alone)}, against ${inr(e)} for a new one. ${pick === 2 && alone > e ? 'This test alone would send the old one away too early, since the repair also serves the second year.' : pick === 1 ? 'So the next year is still worth it, but the second one is not.' : pick === 2 ? 'So the next year is worth it, and the second one as well.' : 'It leads to the same answer here, as the second year does not make up for the repair.'}` },
      { text: `**(d) The price of the habit**\nSaving of a year: ${num(at(yearly, habit - 1))} − ${num(e)} = ${inr(gap)}. Without end: ${num(gap)} ÷ ${factorText(k / 100, 2)} = **${inr(endless)}**.` },
      {
        text: [
          '**(e) Advice**',
          `**The old one:** ${pick === 0 ? `replace it today and do without the repair. Waiting would cost at least ${inr(at(second, 1) - at(second, 0))} more.` : pick === 1 ? `have it repaired, run it for one more year, and replace it then. This saves ${inr(at(plans, 0) - at(plans, 1))} against a purchase today.` : `have it repaired and run it for both years. This saves ${inr(at(plans, 0) - at(plans, 2))} against a purchase today.`}`,
          `**The rule for the future:** replace every ${best} years and not every ${habit === 1 ? 'year' : `${habit} years`}. The saving of ${inr(gap)} a year is worth ${inr(endless)} today.`,
          `**What to watch:** the sums assume that prices and running costs stay as they are, so the table should be made again before each purchase. Not in the figures: ${c.soft}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Costs of all four cycles in money of today, sale prices discounted'),
      step(1, `Divided by the sums of the factors: lowest at ${best} years with ${inr(e)}`),
      step(1, 'Loss in value falls and running costs rise with a longer cycle'),
      step(1, 'Three plans over the same two years, with the sale price of today given up in two of them'),
      step(1, `Cheapest plan for the old one: replace ${WHEN[pick]}, at ${inr(at(plans, pick))}`),
      step(1, `Endless saving of ${inr(endless)} from a better cycle`),
      step(1, 'Clear advice on the old one and on the rule for the future, with one limit of the sums'),
    ],
    watch: [
      'The cycle with the lowest total cost is always a short one. Compare costs for each year.',
      'The old one is not free. By keeping it, the firm gives up its sale price of today.',
      'Compare all plans for the old one over the same years.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [r, z, f] = ['Running cost (₹)', 'Sale price at the end (₹)', s.prompt.tables?.[0]?.head[3] ?? ''].map((h) => yearColumn(s, h)) as [number[], number[], number[]];
  const [price, habit, k, s0, s1, s2, w1, w2] = [/new one costs ₹ ([\d,]+)/, /replaced it every (\d )?year/, /capital is (\d+)%/, /sold for ₹ ([\d,]+) today/, /for ₹ ([\d,]+) in one year/, /for ₹ ([\d,]+) in two/, /would cost ₹ ([\d,]+) to run/, /and ₹ ([\d,]+) in the year after/].map((x, i) => grab(s, x) || (i === 1 ? 1 : NaN)) as [number, number, number, number, number, number, number, number];
  const each = [1, 2, 3, 4].map((n) => {
    let [v, a] = [price, 0];
    for (let i = 0; i < n; i++) { v += (at(r, i) - (i === n - 1 ? at(z, i) : 0)) * at(f, i); a += at(f, i); }
    return near(v / a);
  });
  const e = Math.min(...each);
  const [f1, f2] = [at(f, 0), at(f, 1)];
  const plans = [near(e * f1 + e * f2 - s0), near((w1 - s1) * f1 + e * f2), near(w1 * f1 + (w2 - s2) * f2)];
  const pick = plans.indexOf(Math.min(...plans));
  const h = at(each, habit - 1);
  return (s.answer[4]?.text ?? '').includes(`replace **${WHEN[pick]}**`) && (s.answer[1]?.text ?? '').includes(`every **${each.indexOf(e) + 1} years**`)
    && agrees(s, { best: e, habit: h, today: at(plans, 0), wait: at(plans, pick === 0 ? 2 : pick), endless: near(((h - e) * 100) / k) });
}

export const fleetUnit = wholeQuestion(unitsFor('V03')(1, 'How often to replace, and what to do with the old one', 'Yearly cost of four cycles, plans for an old machine with a repair due, the price of a habit, and advice', { build: patient(build, 500), verify }));
