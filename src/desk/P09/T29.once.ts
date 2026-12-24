/** T29.d2: parts bought with a new machine: an insurance spare, the number of capital spares, their total cost, and the price for one more. */
import { chanceOfAtLeast, costOfSpares, sparesWithMachine } from '@/engine/operations/spares';
import type { Rng } from '@/generators/rng';
import { at, wholeNumber } from '@/generators/T/T28.shared';
import { LIVES, lifeTable } from '@/generators/T/T29.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, step, unitsFor } from './kit';
import { grab, rowsOf, rupeeCheck, plainCheck } from './T16.kit';

const MACHINES = [
  { firm: 'Lohit Metals', machine: 'press', one: 'main shaft', part: 'gear', parts: 'gears' },
  { firm: 'Aksharam Papers', machine: 'paper machine', one: 'control unit', part: 'roller', parts: 'rollers' },
  { firm: 'Shila Cement', machine: 'mill', one: 'main shaft', part: 'liner', parts: 'liners' },
  { firm: 'Tarini Port', machine: 'crane', one: 'slewing ring', part: 'motor', parts: 'motors' },
  { firm: 'Vidyut Mills', machine: 'turbine', one: 'rotor', part: 'valve', parts: 'valves' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(MACHINES);
  const risk = rng.int(2, 6);
  const without = rng.step(8_000_000, 30_000_000, 1_000_000);
  const withIt = rng.step(1_000_000, 4_000_000, 500_000);
  const saved = ((without - withIt) * risk) / 100;
  const dear = 10_000 * Math.round((saved * (rng.bool() ? 0.5 + 0.3 * rng.next() : 1.2 + 0.4 * rng.next())) / 10_000);
  const p = rng.pick(LIVES);
  const chances = p.map((v) => v / 100);
  const loss = rng.step(400_000, 2_000_000, 100_000);
  const want = rng.int(1, 3);
  const tail = (n: number) => p.slice(n).reduce((a, b) => a + b, 0);
  const price = 1000 * Math.round((loss * (tail(want + 1) + (tail(want) - tail(want + 1)) * (0.25 + 0.5 * rng.next()))) / 100_000);
  const n = sparesWithMachine(chances, price, loss);
  if (n !== want || price < 10_000) return null;
  const totals = [0, 1, 2, 3, 4].map((k) => Math.round(costOfSpares(chances, k, price, loss)));
  if (![...totals, saved].every(wholeNumber)) return null;
  const buy = saved >= dear;
  const next = (loss * tail(n + 1)) / 100;
  const missing = p.map((v, k) => ({ v, d: k - n })).filter((c) => c.d > 0);
  return {
    prompt: {
      text: `${x.firm} orders a new ${x.machine}. Two kinds of spare parts can be bought with it.\n\n**${x.one.charAt(0).toUpperCase()}${x.one.slice(1)}.** It breaks in the life of the ${x.machine} with a chance of ${risk}%. This would cost ${inr(without)} without a spare, and ${inr(withIt)} with a spare at hand. The spare costs ${inr(dear)}.\n\n**${x.parts.charAt(0).toUpperCase()}${x.parts.slice(1)}.** A spare ${x.part} costs ${inr(price)}. Later, ${x.parts} are no longer made, and each one that is needed but missing costs ${inr(loss)}. The table shows how many will be needed.\n\n(a) Should the spare ${x.one} be bought?\n(b) How many spare ${x.parts} should be bought? Judge them one after the other.\n(c) Show the total cost to be expected for the ${x.parts} with this number, and with none.\n(d) At which price would one more ${x.part} be worth buying?\n(e) Which kind of spare is each of the two parts?`,
      tables: [lifeTable(x.parts, p)],
    },
    conventions: ['Spares that are never used are worth nothing in the end.', `At most one failure of the ${x.one} is counted.`, 'Interest and storage are left out.'],
    checkpoints: [
      rupeeCheck('shaft', `What the spare ${x.one} saves on average`, Math.round(saved), 'Chance × the difference that the spare makes.', undefined, 0),
      plainCheck('number', `Number of ${x.parts} to buy`, n, 'Go on as long as chance of use × loss is not below the price.'),
      rupeeCheck('last', `What ${x.part} number ${n} saves on average`, Math.round((loss * tail(n)) / 100), `It is used if at least ${n} ${n === 1 ? 'is' : 'are'} needed.`, undefined, 0),
      rupeeCheck('total', 'Total expected cost with this number', at(totals, n), 'The price of all that are bought, and the loss for the missing ones, each with its chance.', (o) => costOfSpares(chances, Math.max(0, Math.min(4, Math.round(o.number ?? 0))), price, loss), 1),
      rupeeCheck('none', 'Total expected cost with none', at(totals, 0), 'Nothing is bought. Each one needed is missing.', undefined, 1),
      rupeeCheck('next', 'Highest price for one more', Math.round(next), 'What would the next one save on average?', (o) => loss * chanceOfAtLeast(chances, Math.round(o.number ?? 0) + 1), 1),
    ],
    answer: [
      { text: `**(a) The ${x.one}**\nThe spare saves ${inr(without)} − ${inr(withIt)} = ${inr(without - withIt)} if the part breaks. On average this is ${risk}% × ${inr(without - withIt)} = **${inr(saved)}**.\nIt costs ${inr(dear)}. So it should ${buy ? '**be bought**' : '**not be bought**'} on these figures.` },
      {
        text: `**(b) The ${x.parts}, one after the other**`,
        tables: [{
          head: [x.part.charAt(0).toUpperCase() + x.part.slice(1), 'Used if', 'Chance', `Saves on average (₹)`, 'Worth its price?'],
          rows: [1, 2, 3, 4].map((k) => [String(k), k === 4 ? '4 are needed' : `at least ${k} ${k === 1 ? 'is' : 'are'} needed`, `${tail(k)}%`, inr((loss * tail(k)) / 100), k <= n ? 'Yes' : 'No']),
        }],
      },
      { text: `The price is ${inr(price)}. So **${n} ${n === 1 ? x.part : x.parts}** should be bought.` },
      { text: `**(c) Total cost**\nWith ${n}: ${n} × ${inr(price)} + (${missing.map((c) => `${c.d} × ${c.v}%`).join(' + ')}) × ${inr(loss)} = ${inr(n * price)} + ${inr(at(totals, n) - n * price)} = **${inr(at(totals, n))}**.\nWith none: (${p.map((v, k) => `${k} × ${v}%`).slice(1).join(' + ')}) × ${inr(loss)} = **${inr(at(totals, 0))}**.\nBuying ${n} is cheaper by ${inr(at(totals, 0) - at(totals, n))}.` },
      { text: `**(d) One more**\nNumber ${n + 1} is used with a chance of ${tail(n + 1)}% and saves ${tail(n + 1)}% × ${inr(loss)} = **${inr(next)}**. At this price or less, it would be worth buying.` },
      { text: `**(e) Kinds of spares**\nThe ${x.one} is an **insurance spare**: it will most likely never be needed, but its lack would be a disaster. The ${x.parts} are **capital spares**: a few are bought once with the ${x.machine}, as they are hard to get later and some are likely to be needed.` },
    ],
    guide: [
      step(1, `Average saving by the ${x.one} of ${inr(saved)}`),
      step(0.5, `Decision: ${buy ? 'buy it' : 'do not buy it'}`),
      step(1, 'Chances of use added up from the bottom of the table'),
      step(1, `${n} ${n === 1 ? x.part : x.parts} to be bought`),
      step(1, `Total cost of ${inr(at(totals, n))} with this number`),
      step(1, `Total cost of ${inr(at(totals, 0))} with none`),
      step(1, `Highest price of ${inr(next)} for one more`),
      step(0.5, 'Insurance spare and capital spares named'),
    ],
    watch: [
      `Even with a spare, a failure costs something. Only the difference is saved.`,
      `Number 2 is used if two or more are needed, not only if exactly two are.`,
      'A small chance is no reason to do without a spare, and a large loss alone is no reason to buy one. Multiply the two.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = rowsOf(s).map((r) => (parseFloat(String(s.prompt.tables?.[0]?.rows.find((v) => v[0] === r.id)?.[1])) || 0) / 100);
  const [price, loss] = [grab(s, /A spare \w+ costs ₹ ([\d,]+)/), grab(s, /but missing costs ₹ ([\d,]+)/)];
  const cost = p.map((_, k) => Math.round(k * price + loss * p.reduce((a, v, need) => a + v * Math.max(0, need - k), 0)));
  const n = cost.indexOf(Math.min(...cost));
  const saved = (grab(s, /chance of (\d+)%/) / 100) * (grab(s, /cost ₹ ([\d,]+) without/) - grab(s, /and ₹ ([\d,]+) with a spare/));
  const buy = saved >= grab(s, /The spare costs ₹ ([\d,]+)/);
  // What one more saves is the fall of the loss for missing parts.
  const gain = (k: number) => (cost[k - 1] as number) - (cost[k] as number) + price;
  return (s.answer[0]?.text.includes(buy ? '**be bought**' : '**not be bought**') ?? false)
    && agrees(s, { shaft: Math.round(saved), number: n, last: gain(n), total: cost[n] as number, none: cost[0] as number, next: gain(n + 1) });
}

export const onceUnit = unitsFor('T29')(2, 'Spares bought with a new machine', 'An insurance spare against its price, the number of capital spares, their total cost, and the price for one more', { build, verify });
