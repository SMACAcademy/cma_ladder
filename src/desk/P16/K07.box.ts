/** K07.d2: the box score before and after a change, and two uses of the time set free, of which only one fits. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, answerText, patient, plain } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Anindita Bags', many: 'school bags', one: 'school bag', part: 'straps', chain: 'a chain of bookshops', change: 'Threads and needles now hang at each table, and a change of colour takes minutes' },
  { firm: 'Bhargavi Stoves', many: 'camping stoves', one: 'camping stove', part: 'burners', chain: 'a dealer for hikers', change: 'Tools now lie ready at the press, and a set-up takes minutes' },
  { firm: 'Chitralekha Frames', many: 'picture frames', one: 'picture frame', part: 'hooks', chain: 'a group of hotels', change: 'Saw blades are now changed with one lever, and wood lies next to the saw' },
  { firm: 'Dakshayani Clocks', many: 'wall clocks', one: 'wall clock', part: 'dials', chain: 'a chain of offices', change: 'Parts now come in sets, one for each clock, and nobody has to look for them' },
  { firm: 'Ekavira Scales', many: 'kitchen scales', one: 'kitchen scale', part: 'trays', chain: 'a maker of kitchens', change: 'Tests are now made at each table, and nothing is carried to a test room' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const people = rng.int(8, 20);
  const all = people * 40;
  const each = rng.pick([12, 15, 20, 24, 30]);
  const units = rng.step(400, 1_600, 20);
  const work = (units * each) / 60;
  const lost0 = Math.round((all * rng.pick([0.25, 0.3, 0.35, 0.4])) / 4) * 4;
  const lost1 = Math.round((lost0 * rng.pick([0.3, 0.4, 0.5])) / 2) * 2;
  const [free0, free1] = [all - work - lost0, all - work - lost1];
  const price = rng.step(300, 900, 20);
  const material = Math.round((price * rng.pick([0.4, 0.45, 0.5])) / 10) * 10;
  const other = Math.round((units * (price - material) * rng.pick([0.75, 0.8, 0.85, 0.9])) / 1_000) * 1_000;
  const profit = units * (price - material) - other;
  // Offer P: more units at a lower price. Offer Q: a part made in the stream and no longer bought.
  const more = rng.step(100, 600, 20);
  const low = Math.round((material + (price - material) * rng.pick([0.4, 0.5, 0.6, 0.7])) / 10) * 10;
  const hoursP = (more * each) / 60;
  const gainP = more * (low - material);
  const perHour = rng.pick([10, 12, 15, 20]);
  const need = units * rng.pick([1, 2]);
  const [buy, make] = [rng.step(24, 80, 2), rng.step(6, 30, 2)];
  const lease = rng.step(2, 14, 1) * 1_000;
  const hoursQ = need / perHour;
  const gainQ = need * (buy - make) - lease;
  const average = Math.round((material * units + other) / units);
  if (!clean(work, hoursP, hoursQ, free0, free1) || free0 < 0.02 * all || free0 > 0.2 * all) return null;
  if (hoursP > free1 || hoursQ > free1 || hoursP + hoursQ <= free1 || Math.max(hoursP, hoursQ) <= free0) return null;
  if (more > 0.6 * units || need * buy > 0.7 * units * material || profit < 10_000 || low >= average || buy - make < 8 || gainP <= 0 || gainQ <= 0 || Math.abs(gainP - gainQ) < 0.12 * Math.max(gainP, gainQ)) return null;
  const sales = gainP > gainQ;
  const [gain, hours] = sales ? [gainP, hoursP] : [gainQ, hoursQ];
  const share = (x: number) => `${(Math.round((1000 * x) / all) / 10).toLocaleString('en-IN')}%`;
  return {
    prompt: {
      text: `In the value stream “${c.many}” of ${c.firm}, ${people} people work 40 hours a week each. The stream sends ${num(units)} ${c.many} a week to customers. Each takes ${each} minutes of work, sells for ${inr(price)} and needs material for ${inr(material)}. All other costs of the stream are ${inr(other)} a week, and all of them are fixed.\n\nUntil now, ${num(lost0)} hours a week went into set-ups, searching and rework. ${c.change}. Only ${num(lost1)} hours a week are still lost. The change cost next to nothing, and nobody is dismissed.\n\nTwo offers are on the table for the next year. Each can be taken only as a whole, and overtime is not possible:\n\n- **Offer P:** ${c.chain} would buy ${num(more)} more ${c.many} a week at ${inr(low)} each. Other customers would not notice.\n- **Offer Q:** the stream makes the ${num(need)} ${c.part} that it needs in a week itself and no longer buys them at ${inr(buy)} each. An hour of work gives ${perHour} ${c.part}. Their material costs ${inr(make)} each, and a machine would be leased for ${inr(lease)} a week.\n\n(a) Show the capacity part of the box score in hours, before and after the change.\n(b) What profit does the stream earn in a week, before and after the change?\n(c) What would each offer add in a week? Can both be taken?\n(d) Advise the manager of the stream, who says: “${inr(low)} does not even cover our average cost.”`,
    },
    conventions: [`The bought price of the ${c.part} is part of the material of ${inr(material)}. ${c.many.charAt(0).toUpperCase()}${c.many.slice(1)} for offer P would use bought ${c.part}.`, 'The hours that are lost do not depend on the output. Ignore tax.'],
    checkpoints: [
      plain('free0', 'Free hours a week before the change', free0, 'All hours less productive hours less lost hours.'),
      plain('free1', 'Free hours a week after the change', free1, 'The hours that are no longer lost become free.', (own) => (own.free0 ?? 0) + lost0 - lost1),
      amount('profit', 'Profit of the stream in a week before the change', profit, 'Sales less material less all other costs of the stream.'),
      amount('gainP', 'Offer P: gain in a week', gainP, 'Pay and all other fixed costs do not change.'),
      amount('gainQ', 'Offer Q: gain in a week', gainQ, 'Price no longer paid, less material, less the lease.'),
      amount('after', 'Profit of the stream with the better offer', profit + gain, 'Add the larger gain to the profit of the week.', (own) => (own.profit ?? 0) + Math.max(own.gainP ?? 0, own.gainQ ?? 0)),
    ],
    answer: [
      { text: '**(a) Capacity**', tables: [{ caption: 'Hours a week', head: ['Time', 'Before', 'After', 'Share after'], rows: [['Productive', num(work), num(work), share(work)], ['Used without value', num(lost0), num(lost1), share(lost1)], ['Free', num(free0), num(free1), share(free1)], ['All', num(all), num(all), '100%']] }] },
      { text: `All hours: ${people} × 40 = ${num(all)}. Productive: ${num(units)} × ${each} ÷ 60 = ${num(work)}.` },
      { text: `**(b) Profit of the stream**\n${num(units)} × (${inr(price)} − ${inr(material)}) − ${inr(other)} = **${inr(profit)}** a week, before **and** after the change. The same units are sold and the same people are paid. The gain so far is room for ${num(lost0 - lost1)} more hours of work.` },
      { text: `**(c) The two offers**\n**P:** ${num(more)} × (${inr(low)} − ${inr(material)}) = **${inr(gainP)}**. Hours: ${num(more)} × ${each} ÷ 60 = ${num(hoursP)}.\n**Q:** ${num(need)} × (${inr(buy)} − ${inr(make)}) − ${inr(lease)} = **${inr(gainQ)}**. Hours: ${num(need)} ÷ ${perHour} = ${num(hoursQ)}.\nBoth together need ${num(hoursP + hoursQ)} hours, but only ${num(free1)} are free. So only one of them fits.` },
      {
        text: [
          '**(d) Advice**',
          `**Take offer ${sales ? 'P' : 'Q'}.** It adds ${inr(gain)} a week, ${inr(Math.abs(gainP - gainQ))} more than the other one. Profit rises to ${inr(profit + gain)} a week.`,
          `**On the average cost:** it is ${inr(average)} for a ${c.one}, but ${inr(average - material)} of it is pay and other fixed cost that does not change. What offer P adds is ${inr(material)} of material for each ${c.one}, so ${inr(low)} leaves ${inr(low - material)}. ${sales ? 'The remark is no reason to refuse.' : 'So the remark is no reason against offer P. Offer Q is simply better.'}`,
          sales
            ? `**What to watch:** the low price must stay an exception for this one buyer. If all customers asked for it, the stream would lose ${num(units)} × ${inr(price - low)} a week. During the year, the firm should look for customers who pay the usual price.`
            : `**What to watch:** the ${c.part} must be as good as the bought ones, and the supplier may be needed again one day. The machine is only leased, so the firm can go back after the year.`,
          `**What remains free:** ${num(free1 - hours)} ${free1 - hours === 1 ? 'hour' : 'hours'} a week. They can go into training and the next improvement.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Free hours: ${num(free0)} before and ${num(free1)} after the change`),
      step(1, `Profit of ${inr(profit)} a week, the same before and after`),
      step(1, `Offer P: ${inr(gainP)} a week with ${num(hoursP)} hours`),
      step(1, `Offer Q: ${inr(gainQ)} a week with ${num(hoursQ)} hours`),
      step(1, 'Both do not fit into the free hours'),
      step(1, `Advice for offer ${sales ? 'P' : 'Q'}, with a profit of ${inr(profit + gain)}`),
      step(1, 'Answer on the average cost, and what must be watched'),
    ],
    watch: [
      'Free hours are not a saving as long as the same people are paid.',
      'Do not charge pay to either offer. It is the same in each case.',
      `The average cost of a ${c.one} contains costs that no offer changes.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const all = g(/, (\d+) people work/) * 40;
  const [units, each] = [g(/sends ([\d,]+)/), g(/takes (\d+) minutes/)];
  const [price, material, other] = [g(/sells for ₹ ([\d,]+)/), g(/needs material for ₹ ([\d,]+)/), g(/stream are ₹ ([\d,]+)/)];
  const [was, is] = [g(/now, ([\d,]+) hours a week went/), g(/Only ([\d,]+) hours/)];
  const [more, low, need, buy, rate, make, lease] = [g(/buy ([\d,]+) more/), g(/a week at ₹ ([\d,]+) each/), g(/makes the ([\d,]+)/), g(/buys them at ₹ ([\d,]+)/), g(/work gives (\d+)/), g(/material costs ₹ ([\d,]+)/), g(/leased for ₹ ([\d,]+)/)];
  const work = units / (60 / each);
  const profit = units * price - (units * material + other);
  // Each offer as a full statement of the stream, less the profit without it.
  const p = units * price + more * low - ((units + more) * material + other) - profit;
  const q = units * price - (units * material - need * buy + need * make + lease + other) - profit;
  const free1 = all - work - is;
  const [hp, hq] = [(more * each) / 60, need / rate];
  return hp <= free1 && hq <= free1 && hp + hq > free1
    && answerText(s).includes(`**Take offer ${p > q ? 'P' : 'Q'}.**`)
    && agrees(s, { free0: all - work - was, free1, profit, gainP: p, gainQ: q, after: profit + Math.max(p, q) });
}

export const boxUnit = unitsFor('K07')(2, 'Room that was won', 'The box score before and after a change, two offers for the free hours, and the average cost as an argument', { build: patient(build, 3000), verify });
