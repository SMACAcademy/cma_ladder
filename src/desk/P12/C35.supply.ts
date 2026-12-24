/** C35.d1 and C35.d2: one busy operation that could be sent out, and two suppliers with a price step and faulty parts. */
import type { Rng } from '@/generators/rng';
import { grab, rupeeCheck, statement, unitCheck } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker, read } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C35');

// ---------------------------------------------------------------- d1

function buildPolish(rng: Rng): DeskSheet | null {
  const spoiled = rng.pick([10, 20]);
  const k = 100 / spoiled - 1;
  const [h, sent] = [rng.int(2, 4), rng.step(400, 1200, 100)];
  const lost = (sent * spoiled) / 100;
  const short = sent - lost;
  const inside = rng.step(1200, 3000, 100);
  // Pressed part and carriage together divide evenly among the good parts.
  const each = rng.int(Math.ceil(100 / k), Math.floor(190 / k));
  const carriage = rng.int(3, 9);
  const press = 10 * rng.int(2, 5);
  const m = k * each - carriage - press;
  const polish = 10 * rng.int(3, 6);
  const own = m + press + polish;
  const charge = polish + rng.int(2, 18);
  const good = (k + 1) * each;
  const out = good + charge;
  const price = out + rng.pick([-9, -7, -5, 6, 8, 11, 14, 17]);
  const share = 5 * rng.int(4, 9);
  const top = price - good;
  const best = Math.min(out, price);
  if (price <= own + 4 || m < 30 || top < 10) return null;
  const extra = short * (best - own);
  const send = out < price;
  const firm = pickMaker(rng);

  return {
    prompt: {
      text: `${firm} makes brass taps in two operations, pressing and polishing. Orders for next month come to ${num(inside + short)} taps. There are enough presses, but only ${num(inside * h)} polishing hours, and a tap needs ${h}. The cost of a tap made inside is shown below.\n\nThe taps that cannot be polished inside can be had in two ways:\n1. **Buy finished taps** from a dealer at ${inr(price)} each.\n2. **Press them inside and send them to a polishing shop.** The shop charges ${inr(charge)} for each **good** tap that it returns. Of the taps sent, ${spoiled}% are spoiled in the work and are worth nothing. Carriage is ${inr(carriage)} for each tap **sent**.\n\n(a) How many taps cannot be polished inside, and how many pressed taps must be sent out to get that many good ones?\n(b) What does a good tap cost in each of the two ways?\n(c) Which way should the firm choose, and what does it add to the cost of the month, compared with doing all the work inside?\n(d) What is the highest charge for a good tap at which the polishing shop would be as cheap as the dealer?\n(e) How should the firm look after its material at the polishing shop? Give two steps.`,
      tables: [{
        head: ['Cost of a tap made inside', 'Amount'],
        rows: [['Brass', inr(m)], ['Pressing, variable', inr(press)], ['Polishing, variable', inr(polish)], ['Fixed overhead, shared', inr(share)], ['Total', inr(own + share)]],
      }],
    },
    conventions: ['Fixed overhead does not change next month.', 'All good taps are sold.'],
    checkpoints: [
      unitCheck('short', 'Taps that cannot be polished inside', short, 'Orders less the taps that the polishing hours can do.'),
      unitCheck('sent', 'Pressed taps to be sent out', sent, 'The good taps are only a part of those sent.', (o) => ((o.short ?? 0) * 100) / (100 - spoiled)),
      rupeeCheck('out', 'Cost of a good tap from the polishing shop', out, 'Good taps carry the cost of those that are spoiled. The charge is paid on good taps only.', undefined, 0.05),
      rupeeCheck('extra', 'Rise in the cost of the month', extra, 'Compare the cheaper way with the variable cost of a tap made inside.', (o) => (o.short ?? 0) * (Math.min(o.out ?? 0, price) - own)),
      rupeeCheck('top', 'Highest charge for a good tap', top, 'Price of the dealer less everything but the charge.', (o) => price - ((o.out ?? 0) - charge), 0.05),
    ],
    answer: [
      { text: `**(a) Number of taps**\nPolished inside: ${num(inside * h)} ÷ ${h} = ${num(inside)}. Not polished inside: ${num(inside + short)} − ${num(inside)} = ${num(short)}.\nTo be sent out: ${num(short)} ÷ ${100 - spoiled}% = ${num(sent)}, of which ${num(lost)} are spoiled.` },
      {
        text: '**(b) Cost of a good tap**\nThe dealer’s tap costs its price.',
        tables: [statement('Taps polished outside (₹)', ['Amount'], [
          [`Brass and pressing, ${num(sent)} × ${inr(m + press)}`, sent * (m + press)],
          [`Carriage, ${num(sent)} × ${inr(carriage)}`, sent * carriage],
          [`Charge, ${num(short)} × ${inr(charge)}`, short * charge],
          [`**Cost of ${num(short)} good taps**`, short * out],
        ])],
      },
      { text: `Cost of one: ${inr(short * out)} ÷ ${num(short)} = ${inr(out)}, against ${inr(price)} from the dealer.` },
      { text: `**(c) Choice**\n${send ? `Send the taps to the polishing shop. It saves ${inr(price - out)} a tap against the dealer.` : `Buy finished taps from the dealer. That saves ${inr(out - price)} a tap, since the spoiled taps make the polishing shop dear.`} The variable cost of a tap made inside is ${inr(m)} + ${inr(press)} + ${inr(polish)} = ${inr(own)}. The cost of the month rises by ${num(short)} × (${inr(best)} − ${inr(own)}) = ${inr(extra)}. The shared overhead is the same in every plan.` },
      { text: `**(d) Highest charge**\nBrass, pressing and carriage come to ${inr(m + press + carriage)} for a tap sent, or ${inr(m + press + carriage)} ÷ ${100 - spoiled}% = ${inr(good)} for a good one. Highest charge: ${inr(price)} − ${inr(good)} = ${inr(top)}. ${send ? 'The shop asks less than this.' : 'The shop asks more than this.'}` },
      {
        text: [
          '**(e) Material at the polishing shop**',
          '1. Keep a record of taps sent, returned, spoiled and still lying at the shop, and count them there from time to time.',
          `2. Agree on a limit for spoiled taps, such as the ${spoiled}% expected here. The shop should pay for losses above it. The metal should also be insured while it is there.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Taps not polished inside: ${num(short)}`),
      step(1, `Taps to be sent: ${num(sent)}, from the share of good taps`),
      step(1, 'Brass, pressing and carriage charged on all taps sent'),
      step(1, `Cost of a good tap from the shop: ${inr(out)}`),
      step(1, `Choice stated, and a rise in cost of ${inr(extra)}`),
      step(0.5, 'Reason: shared overhead left out'),
      step(1, `Highest charge: ${inr(top)}`),
      step(0.5, 'First step to look after the material, such as a record and a count'),
      step(0.5, 'Second step, such as a limit on spoiled taps or insurance'),
    ],
    watch: [
      'Carriage is paid on taps **sent**, and the charge on **good** taps.',
      `Divide by the share of good taps. Adding ${spoiled}% does not give the same answer.`,
      'For (c), start from the variable cost, not from the total of the table.',
    ],
  };
}

function verifyPolish(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const cell = (r: number) => read(s.prompt.tables?.[0]?.rows[r]?.[1]);
  const [price, charge, carriage, bad] = [g(/a dealer at ₹ ([\d,]+)/), g(/shop charges ₹ ([\d,]+)/), g(/Carriage is ₹ ([\d,]+)/), g(/taps sent, (\d+)%/) / 100];
  const short = g(/come to ([\d,]+) taps/) - g(/only ([\d,]+) polishing hours/) / g(/a tap needs (\d)\./);
  const sent = Math.round(short / (1 - bad));
  const before = (sent * (cell(0) + cell(1) + carriage)) / short;
  const cheaper = Math.min(price, before + charge);
  return agrees(s, { short, sent, out: before + charge, extra: short * cheaper - short * (cell(0) + cell(1) + cell(2)), top: price - before });
}

// ---------------------------------------------------------------- d2

function buildSuppliers(rng: Rng): DeskSheet | null {
  const [units, q, t] = [rng.step(8000, 20_000, 2000), rng.pick([4, 5]), rng.int(1, 3)];
  const first = units / q;
  const drop = q * t;
  const repair = rng.pick([200, 300, 400]);
  const [fa, fb] = [rng.int(1, 2), rng.int(4, 6)];
  const [ca, cb] = [(fa * repair) / 100, (fb * repair) / 100];
  const low = rng.int(70, 150);
  // Supplier A costs `gap` more for each part than supplier B over the whole year.
  const gap = rng.int(2, 6);
  const priceA = low + cb + t + gap - ca;
  if (priceA <= low + drop + 1) return null;
  const variable = low - rng.int(10, 25);
  const making = low + cb + t + rng.pick([2, 3, 4, 7, 8, 9]) - variable;
  const hire = units * making;
  const share = rng.int(12, 30);
  const [yearA, yearB, make] = [units * (priceA + ca), units * (low + cb + t), units * variable + hire];
  const topA = priceA - gap;
  const second = units / 5;
  const saved = low + cb - priceA - ca;
  const safety = -second * saved;
  const daily = 1000 * rng.int(4, 12);
  const days = safety / daily;
  if (!clean(first, second, safety) || make === yearA || days < 1.2) return null;
  const firm = pickMaker(rng);
  const daysText = String(Math.round(days * 10) / 10);

  return {
    prompt: {
      text: `${firm} needs ${num(units)} valves a year. It can buy them from one of two suppliers, or make them.\n\n**Supplier A** asks ${inr(priceA)} a valve. **Supplier B** asks ${inr(low + drop)} for each of the first ${num(first)} valves in a year and ${inr(low)} for each one after that.\n\nPast records show that ${fa}% of A’s valves and ${fb}% of B’s valves turn out to be faulty. A fault is found only after the valve is fitted, and putting it right costs ${inr(repair)} in all.\n\nTo make valves, the firm would hire a special machine with an operator for ${inr(hire)} a year. The variable cost would be ${inr(variable)} a valve, and there would be no faulty ones. The cost office would also charge each valve with ${inr(share)} of the present factory rent.\n\n(a) Work out the cost of a year for each supplier and for making. Which is the cheapest?\n(b) To what price must A come down to cost the same as the cheapest way?\n(c) The works manager fears that B may fail to deliver. Suppose the firm buys ${num(second)} valves from A and the rest from B. What does this second source cost in a year?\n(d) If valves run out, the firm loses ${inr(daily)} a day. How many days of stoppage must the second source prevent in a year to be worth its cost?\n(e) Name two things to look into before a supplier is chosen, other than price and faults.`,
    },
    conventions: ['The factory rent does not change.', 'Each supplier has the same share of faulty valves at any quantity.', 'Round the days to one decimal.'],
    checkpoints: [
      rupeeCheck('yearA', 'Cost of a year with supplier A', yearA, 'Price of all valves, and the cost of putting faulty ones right.'),
      rupeeCheck('yearB', 'Cost of a year with supplier B', yearB, 'Two prices, and more faulty valves.'),
      rupeeCheck('make', 'Cost of a year if the valves are made', make, 'Only cost that making would bring. Is the rent part of it?'),
      rupeeCheck('gap', 'Extra cost of a valve from A, against the cheapest way', gap, 'Spread the difference in the cost of a year over all the valves.', (o) => ((o.yearA ?? 0) - (o.yearB ?? 0)) / units, 0.05),
      rupeeCheck('topA', 'Price at which A costs the same as the cheapest way', topA, 'Take that difference off the price that A asks now.', (o) => priceA - (o.gap ?? 0), 0.05),
      rupeeCheck('safety', 'Yearly cost of the second source', safety, 'Which of B’s two prices is saved on the valves now bought from A?'),
    ],
    answer: [
      {
        text: '**(a) Cost of a year**',
        tables: [statement('Cost of a year (₹)', ['Supplier A', 'Supplier B', 'Make'], [
          ['Price or variable cost', units * priceA, first * (low + drop) + (units - first) * low, units * variable],
          ['Putting faulty valves right', units * ca, units * cb, null],
          ['Machine and operator', null, null, hire],
          ['**Total**', yearA, yearB, make],
        ])],
      },
      { text: `Price paid to B: ${num(first)} × ${inr(low + drop)} + ${num(units - first)} × ${inr(low)} = ${inr(first * (low + drop) + (units - first) * low)}.\nFaulty valves: ${num((units * fa) / 100)} from A and ${num((units * fb) / 100)} from B, at ${inr(repair)} each.\n**Supplier B** is the cheapest. The next best way, ${make < yearA ? 'making the valves' : 'buying from supplier A'}, costs ${inr(Math.min(make, yearA) - yearB)} more. The factory rent is left out, as it is paid in any case.` },
      { text: `**(b) Price for A**\nA costs ${inr(yearA)} − ${inr(yearB)} = ${inr(yearA - yearB)} more, or ${inr(gap)} a valve. Its price must fall to ${inr(priceA)} − ${inr(gap)} = ${inr(topA)}.` },
      { text: `**(c) A second source**\nEach valve moved from B to A saves B’s **lower** price, because B would still supply more than ${num(first)}. From A a valve costs ${inr(priceA)} + ${inr(ca)} = ${inr(priceA + ca)} with faults, and from B ${inr(low)} + ${inr(cb)} = ${inr(low + cb)}. Extra cost: ${num(second)} × ${inr(-saved)} = ${inr(safety)} a year.` },
      { text: `**(d) Days of stoppage**\n${inr(safety)} ÷ ${inr(daily)} = ${daysText} days. If the second source is likely to prevent more days of stoppage than this in a year, it is worth its cost.` },
      {
        text: [
          '**(e) Other points**',
          '1. Whether the supplier can keep up the quantity and the dates: its plant, its other buyers and its money.',
          '2. How long the price will hold, and on what terms the firm must pay. A low price for the first year may not last.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Supplier A: ${inr(yearA)}, with faulty valves counted`),
      step(1, `Supplier B: ${inr(yearB)}, with both prices used`),
      step(1, `Making: ${inr(make)}, with the rent left out`),
      step(0.5, 'Supplier B named as the cheapest'),
      step(1, `Price for A: ${inr(topA)}`),
      step(1, `Second source: ${inr(safety)} a year, from B’s lower price`),
      step(0.5, `About ${daysText} days of stoppage`),
      step(0.5, 'First point, such as quantity and dates'),
      step(0.5, 'Second point, such as how long the price will hold'),
    ],
    watch: [
      'B’s higher price is paid on the first valves of the year only.',
      'A faulty valve costs what it takes to put it right. Its price has been counted already.',
      'In (c), the valves given up by B are the last ones, not the first ones.',
    ],
  };
}

function verifySuppliers(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [units, priceA, dear, first, cheap] = [g(/needs ([\d,]+) valves/), g(/A\*\* asks ₹ ([\d,]+)/), g(/B\*\* asks ₹ ([\d,]+)/), g(/of the first ([\d,]+) valves/), g(/year and ₹ ([\d,]+) for each one/)];
  const repair = g(/right costs ₹ ([\d,]+)/);
  const [fa, fb] = [g(/show that (\d)% of A/) / 100, g(/and (\d)% of B/) / 100];
  const costA = (n: number, price = priceA) => n * price + n * fa * repair;
  const costB = (n: number) => Math.min(n, first) * dear + Math.max(0, n - first) * cheap + n * fb * repair;
  const make = g(/an operator for ₹ ([\d,]+)/) + units * g(/variable cost would be ₹ ([\d,]+)/);
  const best = Math.min(costA(units), costB(units), make);
  const some = g(/buys ([\d,]+) valves from A/);
  return best === Math.round(costB(units)) && agrees(s, { yearA: costA(units), yearB: costB(units), make, gap: (costA(units) - best) / units, topA: best / units - fa * repair, safety: costA(some) + costB(units - some) - costB(units) });
}

export const polishUnit = unitOf(1, 'One busy operation: buy the part or send it out', 'Taps to send out, the cost of a good one, the cheaper way, the highest charge, and care of material', { build: buildPolish, verify: verifyPolish });
export const suppliersUnit = unitOf(2, 'Two suppliers, a price step and faulty parts', 'Cost of a year for each supplier and for making, a price to match, and what a second source costs', { build: buildSuppliers, verify: verifySuppliers });
