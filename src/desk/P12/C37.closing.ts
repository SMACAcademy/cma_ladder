/** C37.d3: work on or close through a slump, and an order that may turn the choice. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, unitCheck } from './C36.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const months = rng.pick([4, 5, 6, 8]);
  const variable = rng.step(80, 240, 10);
  const each = rng.step(20, 60, 10);
  const level = rng.step(1000, 3000, 100);
  const units = level + rng.pick([-1, 1]) * rng.step(100, 500, 100);
  const [pay, watch, open] = [rng.step(10_000, 60_000, 5000), rng.step(2000, 8000, 1000), rng.step(10_000, 60_000, 5000)];
  const perMonth = (pay + open) / months + watch;
  const goes = rng.step(20_000, 60_000, 5000);
  const fixed = goes + level * each + perMonth;
  const [loss, closed] = [months * (fixed - units * each), months * (goes + watch) + pay + open];
  const gap = Math.abs(loss - closed);
  const less = 10 * rng.int(1, each / 10 - 1);
  const order = rng.step(200, 1200, 100);
  const extra = order * months * (each - less);
  const packing = rng.step(5000, 20_000, 1000);
  const after = loss - extra + packing;
  if (!clean(perMonth) || units < 500 || loss < 20_000 || after < 10_000 || gap < 3000 || Math.abs(after - closed) < 3000 || extra <= packing || new Set([loss, closed, gap, after]).size < 4) return null;
  const stay = loss < closed;
  const stayAfter = after < closed;
  // The order is worth asking about if it turns a closure round, or makes a stay safer.
  if (!stay && !stayAfter && rng.next() < 0.7) return null;

  return {
    prompt: {
      text: `${firm} expects a slump of ${months} months. During it, sales would be ${num(units)} units a month at ${inr(variable + each)}, with a variable cost of ${inr(variable)}. The firm thinks of closing the works for these months. The costs are shown in the table.\n\n(a) What would the firm lose over the slump if it works on, and if it closes? Advise the firm.\n(b) At what level of monthly sales would the two choices cost the same?\n(c) A dealer offers to take ${num(order)} more units in each month of the slump at ${inr(variable + each - less)}, if the works stay open. The firm would have to buy a packing tool for ${inr(packing)}, of no use afterwards. How does this change the answer to (a)?\n(d) State two points beyond the figures that the firm should think of before it closes.`,
      tables: [
        {
          head: ['Particulars', 'Amount'],
          rows: [
            ['Fixed cost a month when the works are open', inr(fixed)],
            ['Part of it that goes on a month when they are closed', inr(goes)],
            ['Guard and care of machines, for each month closed', inr(watch)],
            ['Pay to workers on closing', inr(pay)],
            ['Cost of opening again', inr(open)],
          ],
        },
      ],
    },
    conventions: ['There is capacity for all the units shown.', 'The dealer’s price does not affect the other sales.', 'After the slump, trade is the same whichever choice is made.'],
    checkpoints: [
      rupeeCheck('loss', 'Loss over the slump if the works stay open', loss, 'Fixed cost less contribution, for all the months.'),
      rupeeCheck('closed', 'Cost over the slump if the works close', closed, 'What goes on each month, the guard, and what is paid once.'),
      rupeeCheck('gap', 'Difference between the two choices', gap, 'Compare the two losses.', (o) => Math.abs((o.loss ?? 0) - (o.closed ?? 0))),
      unitCheck('level', 'Monthly sales at which the two cost the same', level, 'Spread the one-time costs over the months. What does closing save in a month?', (o) => (months * fixed - (o.closed ?? 0)) / (months * each)),
      rupeeCheck('after', 'Loss over the slump if the works stay open and take the order', after, 'Take off the contribution of the order, and add the tool.', (o) => (o.loss ?? 0) - extra + packing),
    ],
    answer: [
      {
        text: '**(a) Work on or close**',
        tables: [
          statement(`Loss over ${months} months (₹)`, ['Work on', 'Close'], [
            ['Fixed cost', months * fixed, months * goes],
            ['Guard and care of machines', 0, months * watch],
            ['Pay to workers', 0, pay],
            ['Opening again', 0, open],
            [`Less: Contribution, ${months} × ${num(units)} × ${inr(each)}`, months * units * each, 0],
            ['**Loss**', loss, closed],
          ]),
        ],
      },
      { text: `On these figures the firm should **${stay ? 'work on' : 'close'}**. This is better by ${inr(gap)}.` },
      {
        text: `**(b) Level of equal cost**\nOne-time costs for a month: (${inr(pay)} + ${inr(open)}) ÷ ${months} = ${inr((pay + open) / months)}.\nSaved by closing in a month: ${inr(fixed)} − ${inr(goes)} − ${inr(watch)} − ${inr((pay + open) / months)} = ${inr(level * each)}.\n${inr(level * each)} ÷ ${inr(each)} = **${num(level)} units** a month. Below this it costs less to close.`,
      },
      {
        text: `**(c) The dealer’s order**\nContribution: ${months} × ${num(order)} × ${inr(each - less)} = ${inr(extra)}. Less the tool, ${inr(packing)}: a gain of ${inr(extra - packing)}.\nLoss if the works stay open: ${inr(loss)} − ${inr(extra - packing)} = **${inr(after)}**. Closing would cost ${inr(closed)}.\n${stay ? `The case for working on becomes stronger. It is now better than closing by ${inr(closed - after)}.` : stayAfter ? `The order turns the choice. The firm should now work on, and is ${inr(closed - after)} better off than if it closed.` : `The order helps, but closing is still cheaper by ${inr(after - closed)}.`}`,
      },
      {
        text: '**(d) Beyond the figures** (any two)\n1. Trained workers may take other jobs and not come back.\n2. Customers may turn to other suppliers and stay with them.\n3. Machines may rust or go out of date while they stand still.\n4. The slump may be shorter or longer than expected, which changes the result.',
      },
    ],
    guide: [
      step(1, `Loss if the works stay open, ${inr(loss)}`),
      step(1, `Cost of closing, ${inr(closed)}, with monthly and one-time items kept apart`),
      step(1, `Advice to ${stay ? 'work on' : 'close'}, better by ${inr(gap)}`),
      step(1, `Level of equal cost, ${num(level)} units a month`),
      step(1, `Gain of ${inr(extra - packing)} from the order, after the tool`),
      step(1, `New loss of ${inr(after)} compared with the cost of closing, and a clear answer`),
      step(1, 'Two points beyond the figures, each with its effect'),
    ],
    watch: [
      'A closed works still has costs. Do not compare the loss of working on with nil.',
      'The one-time costs are paid once, and not every month.',
      'The dealer’s price is judged against variable cost and the tool. Fixed cost is there already.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l, 1);
  const [months, units, price, variable] = [grab(s, /slump of (\d+) months/), grab(s, /would be ([\d,]+) units/), grab(s, /units a month at ₹ ([\d,]+)/), grab(s, /variable cost of ₹ ([\d,]+)/)];
  const closed = f('Pay to workers on closing') + f('Cost of opening again') + months * (f('Part of it that goes on a month when they are closed') + f('Guard and care of machines, for each month closed'));
  const open = (u: number) => months * (f('Fixed cost a month when the works are open') + u * variable - u * price);
  let level = 0;
  while (level < 20_000 && open(level) > closed) level += 10;
  const [order, offer, tool] = [grab(s, /take ([\d,]+) more units/), grab(s, /slump at ₹ ([\d,]+), if/), grab(s, /packing tool for ₹ ([\d,]+)/)];
  return agrees(s, { loss: open(units), closed, gap: Math.abs(open(units) - closed), level, after: open(units) - months * order * (offer - variable) + tool });
}

export const closingUnit = unitsFor('C37')(3, 'Work on or close through a slump', 'Loss of both choices, the level of equal cost, an extra order, and points beyond the figures', { build, verify });
