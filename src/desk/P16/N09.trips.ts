/** N09.d1: two events of chance and one profit. Ten trips, their average against the expected profit, and the share of losses. */
import { expectedValue } from '@/engine/operations/simulation';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEPENDENT, SHARING, add, at, bothRuns, chanceTable, drawEvent, drawUntil, grab, longRun, numbersTable, plainCheck, rangesOf, rupeeCheck, signed, steps } from './N09.kit';

const FIRMS = [
  { firm: 'Kinnari Tours', trip: 'weekend trip to the hills', guests: 'guests', fee: 'fare', per: 'Rooms and meals per guest', fixed: 'the bus, the driver and the guide', idea: 'a fixed room rate agreed with the hotel' },
  { firm: 'Jaltarang River Cruises', trip: 'dinner cruise', guests: 'guests', fee: 'ticket', per: 'Food and drink per guest', fixed: 'the boat, the crew and the band', idea: 'a fixed price per plate agreed with the caterer' },
  { firm: 'Vanraj Camps', trip: 'forest camp', guests: 'campers', fee: 'fee', per: 'Tent and food per camper', fixed: 'the permits, the truck and the guards', idea: 'a fixed tent hire agreed for the season' },
  { firm: 'Nupur Dance School', trip: 'one-day course', guests: 'learners', fee: 'fee', per: 'Costume and lunch per learner', fixed: 'the hall, the teachers and the music', idea: 'a fixed costume hire agreed for the year' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(FIRMS);
  const head = drawEvent(rng, `Number of ${k.guests}`, steps(rng.step(15, 30, 5), 5, 4), 10, k.guests);
  const cost = drawEvent(rng, `${k.per} (₹)`, steps(rng.step(600, 1200, 100), rng.pick([50, 100, 150]), 3), 10, 'cost');
  if (!head || !cost) return null;
  const fee = at(cost.values, 2) + rng.step(300, 900, 50);
  const mid = (at(head.values, 1) * (fee - at(cost.values, 1)));
  const fixed = Math.round((mid * rng.int(70, 100)) / 100 / 500) * 500;
  const rows = head.run.map((g, i) => ({ g, c: at(cost.run, i), profit: g * (fee - at(cost.run, i)) - fixed }));
  const [G, C] = [expectedValue(head.values, head.chances), expectedValue(cost.values, cost.chances)];
  const [total, lost] = [add(rows.map((r) => r.profit)), rows.filter((r) => r.profit < 0).length];
  const expected = Math.round((G * (fee - C) - fixed) * 1e6) / 1e6;
  const average = total / 10;
  const gap = Math.abs(expected - average);
  // Chance of a loss from all pairs, for the closing remark.
  const risk = add(head.values.flatMap((g, i) => cost.values.map((c, j) => (g * (fee - c) - fixed < 0 ? (at(head.chances, i) * at(cost.chances, j)) / 100 : 0))));
  if (lost < 2 || lost > 5 || average < 500 || expected < 500 || !Number.isInteger(expected) || gap < 150 || !Number.isInteger(average) || Math.min(...rows.map((r) => Math.abs(r.profit))) < 100) return null;
  const dp = (x: number) => (Math.round(x * 100) / 100).toLocaleString('en-IN');
  return {
    prompt: {
      text: `${k.firm} is planning a new ${k.trip}. The ${k.fee} is ${inr(fee)} per person. Fixed costs of ${inr(fixed)} arise each time, for ${k.fixed}. Two things depend on chance: the number of ${k.guests}, and what they cost per head. The first two tables show the chances. The third gives the random numbers.\n\n(a) Share out the random numbers 00 to 99 for both events.\n(b) Simulate ten times, and find the profit or loss each time.\n(c) Find the average profit of the ten and the share that ends in a loss.\n(d) Find the expected profit from the chances. By how much does the average differ from it, and why?\n(e) The owner says: “The expected profit is all I need. Leave the simulation.” What do you answer? Name one step that would lower the risk.`,
      tables: [chanceTable(head), chanceTable(cost), numbersTable('No.', [head, cost])],
    },
    conventions: [SHARING, INDEPENDENT],
    checkpoints: [
      rupeeCheck('total', 'Profit of all ten together', total, 'Take the losses off. Fixed costs come up ten times.'),
      rupeeCheck('average', 'Average profit', average, 'The total divided by ten.', (own) => (own.total ?? 0) / 10),
      plainCheck('lost', 'Share that ends in a loss, in per cent', lost * 10, 'Each of the ten counts for 10%.'),
      rupeeCheck('expected', 'Expected profit', expected, `Expected number of ${k.guests} times the expected margin, less fixed costs.`),
      rupeeCheck('gap', 'Difference between average and expected profit', gap, 'Give it without a sign.', (own) => Math.abs((own.expected ?? 0) - (own.average ?? 0))),
    ],
    answer: [
      { text: '**(a) Random numbers**\nEach event has its own ranges. They must not be mixed up.', tables: [rangesOf(head), rangesOf(cost)] },
      {
        text: `**(b) Ten simulated cases**\nProfit = ${k.guests} × (${inr(fee)} − cost per head) − ${inr(fixed)}`,
        tables: [{ head: ['No.', k.guests.charAt(0).toUpperCase() + k.guests.slice(1), 'Cost per head (₹)', 'Margin (₹)', 'Profit (₹)'], rows: [...rows.map((r, i) => [String(i + 1), String(r.g), num(r.c), num(r.g * (fee - r.c)), r.profit < 0 ? `(${num(-r.profit)})` : num(r.profit)]), ['**Total**', String(add(head.run)), '—', num(add(rows.map((r) => r.profit + fixed))), `**${num(total)}**`]] }],
      },
      { text: `**(c) Reading the run**\nAverage profit: ${inr(total)} ÷ 10 = **${inr(average)}**\nLosses: ${lost} of 10, or **${lost * 10}%**` },
      { text: `**(d) Expected profit**\nExpected number: ${dp(G)} ${k.guests}. Expected cost per head: ₹ ${dp(C)}.\n${dp(G)} × (${num(fee)} − ${dp(C)}) − ${num(fixed)} = **${inr(expected)}**\nThe average of the run is ${average > expected ? 'higher' : 'lower'} by **${inr(gap)}**. This is luck. Ten draws do not hit the chances exactly. With hundreds of draws, the average would come near to ${inr(expected)}. The two expected values may be multiplied because the events do not depend on each other.` },
      { text: `**(e) Answer to the owner**\nThe expected profit is right, but it tells only half. The run shows a loss in ${lost} of 10 cases, and the chances give ${dp(risk)}% in the long run. The worst case of the run is a ${signed(Math.min(...rows.map((r) => r.profit)), inr)}. The owner must be able to pay for such cases, perhaps several in a row.\nThe risk falls with ${k.idea}, or with a smallest number of ${k.guests} below which the ${k.trip} is called off. Either change can be tested on the same random numbers.` },
    ],
    guide: [
      step(1, 'Ranges for both events, from 00 to 99 without a gap'),
      step(1, 'Each random number looked up in the table of its own event'),
      step(1, 'Profit or loss each time, with the fixed costs taken off'),
      step(0.5, `Average profit of ${inr(average)}`),
      step(0.5, `Share of losses: ${lost * 10}%`),
      step(1, `Expected profit of ${inr(expected)}`),
      step(0.5, 'The difference explained by the small number of draws'),
      step(1, 'Answer to the owner: the average hides the losses'),
      step(0.5, 'One sensible step that lowers the risk'),
    ],
    watch: [
      'Do not multiply the average number of the run by its average margin. Work out each case first.',
      'Fixed costs arise even if few people come.',
      'Ten draws prove little. Do not call the average of the run the true profit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [heads, costs] = bothRuns(s);
  const [fee, fixed] = [grab(s, /is ₹ ([\d,]+) per person/), grab(s, /Fixed costs of ₹ ([\d,]+)/)];
  let [total, lost] = [0, 0];
  heads.forEach((g, i) => { const p = g * fee - g * at(costs, i) - fixed; total += p; if (p < 0) lost += 1; });
  const expected = Math.round(longRun(s, 0) * fee - longRun(s, 0) * longRun(s, 1) - fixed);
  return agrees(s, { total, average: total / 10, lost: lost * 10, expected, gap: Math.abs(expected - total / 10) });
}
export const tripsUnit = unitsFor('N09')(1, 'Two chances and one profit', 'Ten simulated cases, their average against the expected profit, and the share of losses', { build: drawUntil(build), verify });
