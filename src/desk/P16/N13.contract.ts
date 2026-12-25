/** N13.d1, a whole question: the rate from two records, the hours and the least price of the next order, and three ways to answer a customer in a hurry. */
import type { Rng } from '@/generators/rng';
import { dec } from '@/generators/K/K22.shared';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, percentCheck, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';
import { BUILT, MODEL, clean, factor, factorTable, f3, hoursFor, isClean, months, readHours, word } from './N13.kit';

const RATES = [75, 80, 85, 90] as const;
const log = (x: number) => Math.round(Math.log10(x) * 10_000) / 10_000;
const say = (x: number, dp = 4) => `${x < 0 ? '−' : ''}${dec(Math.abs(x), dp)}`;

function build(rng: Rng): DeskSheet | null {
  const [one, many] = rng.pick(BUILT);
  const rate = rng.pick(RATES);
  const first = rng.step(1000, 4000, 500);
  const made = rng.pick([3, 5, 6, 7]);
  const order = rng.int(5, 9);
  const fresh = rng.int(2, 3);
  const old = order - fresh;
  const T = (n: number) => hoursFor(first, n, rate);
  if (!isClean(T(made) / made, T(made), T(made + order), T(made + old), T(fresh))) return null;
  const f = factor(made, rate);
  const b = log(f) / log(made);
  if (Math.abs(100 * 10 ** (b * 0.301) - rate) > 0.25) return null;

  const [alone, oldPart, newPart] = [T(made + order) - T(made), T(made + old) - T(made), T(fresh)];
  const both = oldPart + newPart;
  const capacity = rng.step(400, 2400, 100);
  const due = rng.int(3, 8);
  const late = Math.ceil(alone / capacity) - due;
  if (late < 1 || late > 4 || Math.max(oldPart, newPart) > due * capacity) return null;

  const material = rng.step(150_000, 900_000, 10_000);
  const hour = rng.step(180, 400, 20);
  const frame = rng.step(50_000, 300_000, 10_000);
  const least = material + (alone * hour + frame) / order;
  if (!Number.isInteger(least)) return null;
  const price = Math.round((least * rng.pick([1.04, 1.08, 1.12, 1.16, 1.22, 1.3])) / 1000) * 1000;
  const set = rng.step(40_000, 300_000, 10_000);
  const penalty = Math.round((((both - alone) * hour + set) / late) * rng.pick([0.4, 0.6, 0.75, 1.3, 1.6, 2]) / 10_000) * 10_000;
  if (penalty < 40_000) return null;
  const base = order * (price - material) - frame;
  const [slow, split] = [base - alone * hour - late * penalty, base - both * hour - set];
  const best = Math.max(0, slow, split);
  if (Math.min(Math.abs(slow), Math.abs(split), Math.abs(slow - split)) < 20_000 || Math.max(Math.abs(slow), Math.abs(split)) > 6_000_000) return null;
  if (best === 0 && rng.bool(0.35)) return null;
  const way = best === 0 ? 'none' : best === slow ? 'slow' : 'split';
  const firm = pickFirm(rng);
  const amount = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  const equalPenalty = Math.floor((both * hour + set - alone * hour) / late);

  return {
    prompt: {
      text: `${firm} has built ${made} ${many} with one team. The first one took ${num(first)} hours. All ${made} together took ${num(T(made))} hours. Now a customer wants **${order} more** and offers ${inr(price)} for each. All of them must be ready in ${due} months.\n\nThe team can work ${num(capacity)} hours a month. There are three answers to the customer:\n- **Way 1:** The present team builds all ${order}. For each month of delay, even if it has only begun, a penalty of ${inr(penalty)} is due.\n- **Way 2:** The present team builds ${old}, and at the same time a second team builds ${fresh}. The second team is new to this work. It learns by itself and just as fast, and it also works up to ${num(capacity)} hours a month. It needs a second set of tools for ${inr(set)}.\n- **Way 3:** The firm declines.\n\nThe manager says: “Our cost sheets show ${num(T(made) / made)} hours for each. We should reckon with this figure for the new order.”\n\n(a) Which learning rate do the records show, to the nearest whole per cent?\n(b) Work out the hours that the present team needs for the ${order}, and the least price for each at which way 1 would cover its cost if there were no penalty. Answer the manager.\n(c) Work out what way 1 and way 2 bring in, after all cost of the order.\n(d) Advise the firm, and name one thing that it should settle before it signs.`,
      tables: [
        {
          head: ['Cost of the new order', 'Amount'],
          rows: [
            [`Material for each ${one}`, inr(material)],
            ['Wages and variable overhead of an hour', inr(hour)],
            ['Lifting frame, needed for this order in ways 1 and 2', inr(frame)],
          ],
        },
        factorTable([made, fresh, made + old, made + order], RATES),
      ],
    },
    conventions: [
      MODEL,
      `Average time = first time × x to the power b, and b = log of the rate ÷ log of 2. Logs: log ${f3(f)} = ${say(log(f))}; log ${made} = ${say(log(made))}; log 2 = 0.3010; log 0.75 = −0.1249; log 0.80 = −0.0969; log 0.85 = −0.0706; log 0.90 = −0.0458.`,
      'Take all hours from the table of factors, in the column of the rate that you find. Hours are paid only when they are worked, and other work of the firm is not touched. There is no overtime, the second team can be had only for the number named, and the price is fixed.',
    ],
    checkpoints: [
      percentCheck('rate', 'Learning rate', rate, 'Average as a part of the first time. Its log, divided by the log of the units, gives b.'),
      plainCheck('hours', `Hours of the present team for all ${order}`, alone, 'Total up to the last new one, less the total made before.'),
      rupeeCheck('least', `Way 1: least price for each ${one} without a penalty`, least, 'Material, the hours of the order and the frame, for one.', (own) => material + ((own.hours ?? 0) * hour + frame) / order),
      rupeeCheck('slow', `Way 1: ${word(slow)}`, Math.abs(slow), 'Months are the hours divided by the hours of a month, rounded up. Then count the late ones.', (own) => (order * (price - (own.least ?? 0)) - late * penalty) * Math.sign(slow)),
      plainCheck('both', 'Hours of both teams in way 2', both, 'The present team goes on, and the second one begins at number 1.'),
      rupeeCheck('split', `Way 2: ${word(split)}`, Math.abs(split), 'No penalty here, but more hours and a second set of tools.', (own) => (base - (own.both ?? 0) * hour - set) * Math.sign(split)),
    ],
    answer: [
      {
        text: [
          '**(a) The learning rate**',
          `Average of ${made}: ${num(T(made))} ÷ ${made} = ${num(T(made) / made)} hours. As a part of the first time: ÷ ${num(first)} = ${f3(f)}.`,
          `b = log ${f3(f)} ÷ log ${made} = ${say(log(f))} ÷ ${say(log(made))} = ${say(b, 3)}.`,
          `Log of the rate = ${say(b, 3)} × 0.3010 = ${say(b * 0.301)}. Of the logs given, that of ${say(rate / 100, 2)} is by far the nearest, so the rate is **${rate}%**.`,
        ].join('\n'),
      },
      {
        text: [
          `**(b) Hours and least price**`,
          `First ${made + order}: ${num(first)} × ${f3(factor(made + order, rate))} × ${made + order} = ${num(T(made + order))} hours. Less the ${num(T(made))} hours worked already: **${num(alone)} hours**.`,
          `Hours: ${num(alone)} × ${inr(hour)} = ${inr(alone * hour)}. With the frame, ${inr(alone * hour + frame)}, or ${inr((alone * hour + frame) / order)} for each of the ${order}. With material: **${inr(least)}**.`,
          `**To the manager:** ${num(T(made) / made)} hours is the average of the first ${made}, slow ones included. The next ${order} take ${num(Math.round(alone / order))} hours each on average. The old figure would add ${num(Math.round((order * T(made)) / made - alone))} hours to the order that nobody will work.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) What the two ways bring**',
          `**Way 1:** ${num(alone)} ÷ ${num(capacity)} gives ${months(Math.ceil(alone / capacity))} when rounded up, ${late} more than the ${due} allowed. Penalty: ${late} × ${inr(penalty)} = ${inr(late * penalty)}.`,
          `**Way 2:** Present team, numbers ${made + 1} to ${made + old}: ${num(T(made + old))} − ${num(T(made))} = ${num(oldPart)} hours. New team, numbers 1 to ${fresh}: ${num(first)} × ${f3(factor(fresh, rate))} × ${fresh} = ${num(newPart)} hours. Together **${num(both)} hours**. Each team can work ${num(due * capacity)} hours in ${due} months, so all are ready in time.`,
        ].join('\n'),
        tables: [
          {
            caption: 'Result of the order (₹)',
            head: ['Particulars', 'Way 1', 'Way 2'],
            rows: [
              [`Price, ${order} × ${num(price)}`, num(order * price), num(order * price)],
              [`Material, ${order} × ${num(material)}`, `(${num(order * material)})`, `(${num(order * material)})`],
              [`Hours × ${hour}`, `(${num(alone * hour)})`, `(${num(both * hour)})`],
              ['Frame', `(${num(frame)})`, `(${num(frame)})`],
              ['Penalty', `(${num(late * penalty)})`, '—'],
              ['Second set of tools', '—', `(${num(set)})`],
              ['**Surplus or (loss)**', `**${amount(slow)}**`, `**${amount(split)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**(d) Advice**',
          way === 'slow'
            ? `**Take way 1: the present team builds all.** It brings ${inr(slow)}. Way 2 ${split > 0 ? `brings only ${inr(split)}` : `ends in a loss of ${inr(-split)}`}. The second team needs ${num(both - alone)} hours more, as it goes through the slow start once again. With its tools this costs more than the penalty of ${inr(late * penalty)}.`
            : way === 'split'
              ? `**Take way 2: two teams.** It brings ${inr(split)}. Way 1 ${slow > 0 ? `brings only ${inr(slow)}` : `ends in a loss of ${inr(-slow)}`}. The second team needs ${num(both - alone)} hours more, as it goes through the slow start once again. Even with its tools this costs less than the penalty of ${inr(late * penalty)}.`
              : `**Take way 3: decline, as the offer stands.** Way 1 loses ${inr(-slow)}, and way 2 loses ${inr(-split)}. The price of ${inr(price)} lies above the least price of ${inr(least)}, but it does not pay for the hurry as well.`,
          way === 'slow'
            ? 'The customer should be told of the late delivery before the contract is signed. A delay that comes as a surprise may cost later orders.'
            : way === 'split'
              ? `With everything else as it is, way 1 would be as good only if the penalty were ${inr(equalPenalty)} a month or less.`
              : `First ask for more time. Without a penalty way 1 would bring ${inr(slow + late * penalty)}.`,
          way === 'none'
            ? '**To settle before a later contract:** who pays for hours worked if the customer stops early. The first of the new ones take more hours than the last ones.'
            : '**To settle before signing:** who pays for hours worked if the customer stops early. The first of the new ones take more hours than the last ones, and one price for all does not show this.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Average as a part of the first time: ${f3(f)}`),
      step(1, `Index ${say(b, 3)} and learning rate ${rate}%`),
      step(1, `Present team needs ${num(alone)} hours for the ${order}`),
      step(0.5, `Least price ${inr(least)}`),
      step(0.5, 'Answer to the manager: the average holds the slow first ones'),
      step(0.5, `Way 1 is ${months(late)} late: penalty ${inr(late * penalty)}`),
      step(0.5, `Way 1: ${word(slow)} of ${inr(Math.abs(slow))}`),
      step(1, `Way 2: ${num(both)} hours, the second team from number 1 on`),
      step(0.5, `Way 2: ${word(split)} of ${inr(Math.abs(split))}, and in time`),
      step(0.5, `Advice: ${way === 'slow' ? 'way 1' : way === 'split' ? 'way 2' : 'decline'}, with the reason in figures`),
      step(0.5, 'One thing to settle, such as an early end of the order'),
    ],
    watch: [
      'The rate belongs to a doubling. The fall from 1 to several units holds more than one doubling.',
      'The present team goes on along the curve. The second one begins at number 1.',
      'A month that has only begun counts as a full month of delay.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const first = grab(s, /first one took ([\d,]+) hours/);
  const made = grab(s, /has built (\d+) /);
  const total = grab(s, /together took ([\d,]+) hours/);
  const order = grab(s, /wants \*\*(\d+) more/);
  const price = grab(s, /offers ₹ ([\d,]+)/);
  const due = grab(s, /ready in (\d+) months/);
  const capacity = grab(s, /can work ([\d,]+) hours a month/);
  const penalty = grab(s, /penalty of ₹ ([\d,]+)/);
  const [old, fresh] = [grab(s, /team builds (\d+), and at/), grab(s, /second team builds (\d+)\./)];
  const set = grab(s, /set of tools for ₹ ([\d,]+)/);
  const [material, hour, frame] = [0, 1, 2].map((r) => at(s, 0, r, 1)) as [number, number, number];
  // The rate whose curve comes closest to the hours on record.
  const miss = (r: number) => Math.abs(first * made ** (1 + Math.log2(r / 100)) - total);
  const rate = Array.from({ length: 48 }, (_, i) => 52 + i).sort((a, b) => miss(a) - miss(b))[0] as number;
  const col = (s.prompt.tables?.[1]?.head ?? []).indexOf(`${rate}%`);
  if (col < 1 || order !== old + fresh) return false;
  const H = readHours(s, 1, col, first);
  const alone = H(made + order) - total;
  const [a, b] = [H(made + old) - total, H(fresh)];
  let late = 0;
  while ((due + late) * capacity < alone) late += 1;
  if (a > due * capacity || b > due * capacity || late === 0) return false;
  const out = order * material + frame;
  const slow = order * price - out - alone * hour - late * penalty;
  const split = order * price - out - (a + b) * hour - set;
  const best = Math.max(0, slow, split);
  const said = /\*\*Take way (\d)/.exec(allText(s))?.[1];
  if (said !== (best === 0 ? '3' : best === slow ? '1' : '2')) return false;
  return agrees(s, { rate, hours: clean(alone), least: (out + alone * hour) / order, slow: Math.abs(slow), both: clean(a + b), split: Math.abs(split) });
}

export const contractUnit = unitsFor('N13')(1, 'A customer in a hurry', 'The learning rate from two records with logs, hours and least price of a further order, a late delivery against a second team, and advice', { build: patient(build, 4000), verify });
