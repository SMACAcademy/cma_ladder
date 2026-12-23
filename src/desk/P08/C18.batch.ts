/** C18.d2: the economic batch quantity, against the batch size in use. */
import { batchPlan, economicBatch } from '@/engine/costing/batch';
import type { Rng } from '@/generators/rng';
import { EVEN, pickPart, pickWorkshop } from '@/generators/C/C18.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { unitOf } from './C18.shared';
import { agrees, clean, figure, inr, num, printed, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, part] = [pickWorkshop(rng), pickPart(rng)];
  // Set-ups a year at the best size, and how many times too big the present batch is. At twice the best
  // size the set-up cost alone changes by exactly the saving, which would hide a slip.
  const [runs, times] = rng.pick([[8, 4], [10, 2.5], [12, 3], [12, 4], [15, 3], [16, 4], [20, 2.5], [20, 4]] as const);
  const best = 100 * rng.int(10, 40);
  const [store, interest] = [rng.int(1, 6), rng.pick([8, 10, 12, 15])];
  const unit = 20 * rng.int(2, 10);
  const carry = store + (unit * interest) / 100;
  const setUp = (carry * best) / (2 * runs);
  const [hours, wage] = [rng.int(2, 5), rng.step(80, 160, 10)];
  const trial = setUp - hours * wage;
  const now = best * times;
  const demand = runs * best;
  if (!clean(carry, setUp, trial, demand / now) || trial < 50 || economicBatch(demand, setUp, carry) !== best) return null;
  const [a, b] = [batchPlan(demand, setUp, carry, now), batchPlan(demand, setUp, carry, best)];
  const saving = a.total - b.total;
  if (!clean(a.setUp, a.carrying, b.setUp, b.carrying, saving)) return null;

  const at = (size: number, one: number, hold: number) => (demand / size) * one + (size / 2) * hold;
  const checkpoints: Checkpoint[] = [
    { id: 'setUp', label: 'Cost of one set-up', unit: 'rupees', value: setUp, tolerance: 1, look: 'Fitter’s hours × wage rate, plus the trial pieces.' },
    { id: 'carry', label: 'Carrying cost of one unit for a year', unit: 'rupees', value: carry, tolerance: 0.05, look: 'Storage and insurance, plus interest on the cost of a unit.' },
    { id: 'best', label: 'Economic batch quantity', unit: 'units', value: best, tolerance: 1, look: 'The square root of 2 × yearly demand × set-up cost ÷ carrying cost of a unit.', fromOwn: (own) => Math.sqrt((2 * demand * (own.setUp ?? 0)) / (own.carry ?? 1)) },
    { id: 'costNow', label: 'Set-up and carrying cost of a year, present batches', unit: 'rupees', value: a.total, tolerance: 1, look: 'Number of batches × set-up cost, plus half a batch × carrying cost.', fromOwn: (own) => at(now, own.setUp ?? 0, own.carry ?? 0) },
    { id: 'costBest', label: 'Set-up and carrying cost of a year, economic batches', unit: 'rupees', value: b.total, tolerance: 1, look: 'The same two costs at the economic batch. They should be equal to each other.', fromOwn: (own) => at(own.best ?? 1, own.setUp ?? 0, own.carry ?? 0) },
    { id: 'saving', label: 'Saving in a year', unit: 'rupees', value: saving, tolerance: 1, look: 'The difference between the two totals.', fromOwn: (own) => (own.costNow ?? 0) - (own.costBest ?? 0) },
  ];
  return {
    prompt: {
      text: `${firm} supplies ${part} to a single buyer at a steady rate through the year. The works manager makes them in batches of ${num(now)}, “to keep the machine from standing idle for set-ups”. The details are given below.\n\n(a) Find the economic batch quantity.\n(b) Prepare a statement that compares the yearly cost of set-ups and of carrying stock at the present batch size and at the economic one, and show the saving.\n(c) In two or three sentences, answer the works manager.`,
      tables: [
        {
          head: ['Particulars', 'Figure'],
          rows: [
            ['Yearly demand', `${num(demand)} units`],
            ['Fitter’s time for one set-up', `${hours} hours at ${inr(wage)} an hour`],
            ['Trial pieces scrapped at each set-up', inr(trial)],
            ['Cost of making one unit', inr(unit)],
            ['Storage and insurance of one unit for a year', inr(store)],
            ['Interest on money tied up in stock', `${interest}% a year on the cost of a unit`],
          ],
        },
      ],
    },
    conventions: [EVEN],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Economic batch quantity**',
          `1. Cost of one set-up: ${hours} × ${inr(wage)} + ${inr(trial)} = ${inr(setUp)}.`,
          `2. Carrying cost of a unit for a year: ${inr(store)} + ${interest}% of ${inr(unit)} = ${inr(carry)}.`,
          `3. Economic batch: √(2 × ${num(demand)} × ${num(setUp)} ÷ ${num(carry)}) = √${num(best * best)} = **${num(best)} units**.`,
        ].join('\n'),
      },
      {
        text: '**(b) Yearly cost at the two batch sizes**',
        tables: [
          {
            head: ['Particulars', 'Present', 'Economic'],
            rows: [
              ['Batch size, units', num(now), num(best)],
              ['Batches in a year', num(a.batches), num(b.batches)],
              ['Average stock, units', num(now / 2), num(best / 2)],
              [`Set-up cost at ${inr(setUp)} a batch ₹`, num(a.setUp), num(b.setUp)],
              [`Carrying cost at ${inr(carry)} a unit ₹`, num(a.carrying), num(b.carrying)],
              ['**Total ₹**', `**${num(a.total)}**`, `**${num(b.total)}**`],
              ['Saving in a year ₹', '', num(saving)],
            ],
          },
        ],
      },
      {
        text: `**(c)** Big batches do save set-ups: ${num(a.batches)} a year in place of ${num(b.batches)}, or ${inr(b.setUp - a.setUp)}. But they put ${num(now / 2)} units on the shelf on average, and carrying them costs ${inr(a.carrying - b.carrying)} more. The firm loses ${inr(saving)} a year on the exchange, unless the machine hours spent on extra set-ups are needed for other paying work.`,
      },
    ],
    guide: [
      step(0.5, `Cost of one set-up, ${inr(setUp)}, with the trial pieces included`),
      step(1, `Carrying cost of ${inr(carry)} a unit, with interest on the cost of a unit`),
      step(0.5, 'Formula stated, with demand and carrying cost both for a year'),
      step(1, `Economic batch of ${num(best)} units`),
      step(1, `Set-up cost at both sizes, ${inr(a.setUp)} and ${inr(b.setUp)}`),
      step(1, `Carrying cost at both sizes on half a batch, ${inr(a.carrying)} and ${inr(b.carrying)}`),
      step(1, `Totals compared and a saving of ${inr(saving)}`),
      step(1, 'Part (c): fewer set-ups are paid for with more stock, and the total is what counts'),
    ],
    watch: [
      'Average stock is half a batch. Using the full batch doubles the carrying cost.',
      'Interest is a percentage of the cost of a unit. Turn it into rupees and add storage and insurance.',
      'At the economic batch the two yearly costs are equal. Use this as a check before you go on.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [hours = NaN, wage = NaN] = printed(s, 'Fitter’s time for one set-up');
  const demand = figure(s, 'Yearly demand');
  const setUp = hours * wage + figure(s, 'Trial pieces scrapped at each set-up');
  const carry = figure(s, 'Storage and insurance of one unit for a year') + (figure(s, 'Cost of making one unit') * figure(s, 'Interest on money tied up in stock')) / 100;
  const now = Number((/batches of ([\d,]+),/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const best = Math.round(Math.sqrt((2 * demand * setUp) / carry));
  const costNow = (demand * setUp) / now + (now * carry) / 2;
  // At the best size the two costs are equal, so the total is twice either of them.
  const costBest = best * carry;
  return agrees(s, { setUp, carry, best, costNow, costBest, saving: costNow - costBest });
}

export const batchUnit = unitOf(2, 'Economic batch quantity against the present batch size', 'The economic batch, a statement of yearly cost, and a reply to the works manager', { build, verify });
