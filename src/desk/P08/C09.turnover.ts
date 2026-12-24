/** C09.d4: labour turnover by three methods, and the profit forgone through it. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C09');

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const average = rng.step(400, 1600, 100);
  const flux = rng.int(6, 14);
  const [left, joined] = (() => {
    const both = (2 * flux * average) / 100;
    const gone = Math.round((both * (0.3 + 0.15 * rng.next())) / 2) * 2;
    return [gone, both - gone];
  })();
  const replaced = Math.round(left * (0.5 + 0.4 * rng.next()));
  const growth = joined - left;
  if (growth % 2 !== 0 || growth <= 0 || replaced >= left) return null;
  const [opening, closing] = [average - growth / 2, average + growth / 2];

  const perHour = rng.step(150, 450, 25);
  const productive = Math.round((average * rng.int(1800, 2300)) / 20_000) * 20_000;
  const training = rng.step(10_000, 40_000, 2000);
  const lost = rng.step(20_000, 60_000, 2000);
  const pv = rng.pick([16, 20, 24, 30]);
  const [settle, hire, teach] = [rng.step(80_000, 300_000, 10_000), rng.step(40_000, 160_000, 5000), rng.step(60_000, 200_000, 5000)];
  const spent = settle + hire + teach;
  const [sales, margin] = [productive * perHour, (lost * perHour * pv) / 100];
  if (!clean(sales, margin) || new Set([settle, hire, teach]).size < 3) return null;
  const pct = (x: number) => `${toDecimals((100 * x) / average, 2)}%`;

  return {
    prompt: {
      text: `The manager of ${firm} is worried about the number of workers who leave.\n\n(a) Work out the labour turnover rate by the separation, the replacement and the flux method.\n(b) Work out the profit forgone last year because of labour turnover.\n\nThe vacant posts were filled late, and the hours lost in this way could have been used to make goods that would have been sold.`,
      tables: [
        {
          head: ['Workers', 'Number'],
          rows: [['At the start of the year', num(opening)], ['Left during the year', num(left)], ['Joined in vacant places', num(replaced)], ['Joined in new posts', num(joined - replaced)]],
        },
        {
          head: ['Particulars of the year', 'Details'],
          rows: [
            ['Sales', inr(sales)],
            ['Contribution as a share of sales', `${pv}%`],
            ['Hours paid, training included', num(productive + training)],
            ['Hours of training without output', num(training)],
            ['Hours lost through late filling, not paid', num(lost)],
            ['Settlement paid to those who left', inr(settle)],
            ['Cost of hiring', inr(hire)],
            ['Cost of training', inr(teach)],
          ],
        },
      ],
    },
    conventions: ['Flux rate = half of the workers who left and joined ÷ average number × 100.', 'Fixed costs would not have changed. Only the late filling is taken as lost output.'],
    checkpoints: [
      { id: 'average', label: 'Average number of workers', unit: 'plain', value: average, tolerance: 0, look: 'Find the closing number first: opening − left + all who joined.' },
      { id: 'flux', label: 'Turnover rate by the flux method (%)', unit: 'percent', value: flux, tolerance: 0.04, look: 'Add those who left and all who joined, and take half.', fromOwn: (own) => (50 * (left + joined)) / (own.average ?? NaN) },
      { id: 'hour', label: 'Sales of one productive hour', unit: 'rupees', value: perHour, tolerance: 0, look: 'Divide the sales by the hours paid less the hours of training.' },
      { id: 'margin', label: 'Contribution lost', unit: 'rupees', value: margin, tolerance: 1, look: 'Lost hours × sales of an hour × share of contribution.', fromOwn: (own) => (lost * (own.hour ?? 0) * pv) / 100 },
      { id: 'forgone', label: 'Profit forgone', unit: 'rupees', value: margin + spent, tolerance: 1, look: 'Add settlement, hiring and training to the contribution lost.', fromOwn: (own) => (own.margin ?? 0) + spent },
    ],
    answer: [
      {
        text: `**(a) Labour turnover rates**\nClosing number = ${num(opening)} − ${num(left)} + ${num(joined)} = ${num(closing)}. Average = (${num(opening)} + ${num(closing)}) ÷ 2 = ${num(average)}.`,
        tables: [
          {
            head: ['Method', 'Working', 'Rate'],
            rows: [
              ['Separation: workers who left', `${num(left)} ÷ ${num(average)} × 100`, pct(left)],
              ['Replacement: vacant places filled', `${num(replaced)} ÷ ${num(average)} × 100`, pct(replaced)],
              ['Flux: half of left and joined', `½ × (${num(left)} + ${num(joined)}) ÷ ${num(average)} × 100`, `${flux}%`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes for (b)**',
          `1. Productive hours = ${num(productive + training)} − ${num(training)} = ${num(productive)}.`,
          `2. Sales of one productive hour = ${inr(sales)} ÷ ${num(productive)} = ${inr(perHour)}.`,
          `3. Sales lost = ${num(lost)} × ${inr(perHour)} = ${inr(lost * perHour)}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Statement of profit forgone**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              ['Settlement', num(settle)],
              ['Hiring', num(hire)],
              ['Training', num(teach)],
              ['**Costs caused by the departures**', `**${num(spent)}**`],
              [`Contribution lost: ${pv}% of ${inr(lost * perHour)}`, num(margin)],
              ['**Profit forgone**', `**${num(margin + spent)}**`],
            ],
          },
        ],
      },
    ],
    guide: [
      step(1, `Closing number of ${num(closing)} and average of ${num(average)} workers`),
      step(0.5, `Separation rate of ${pct(left)}`),
      step(0.5, `Replacement rate of ${pct(replaced)}, without new posts`),
      step(1, `Flux rate of ${flux}%, with the formula stated`),
      step(1, `Productive hours of ${num(productive)}, without training`),
      step(1, `Sales of ${inr(perHour)} an hour and sales lost of ${inr(lost * perHour)}`),
      step(1, `Contribution lost of ${inr(margin)}, not the sales lost`),
      step(1, `Costs of ${inr(spent)} added, and profit forgone of ${inr(margin + spent)}`),
    ],
    watch: [
      'Workers hired for new posts are no replacements. Leave them out of the replacement rate.',
      'Lost sales are not lost profit. Take the **contribution**, because the variable cost was not spent.',
      'Write down your formula for the flux rate. It is not the same in all books.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (label: string) => figure(s, label);
  const [left, vacant, fresh] = [f('Left during the year'), f('Joined in vacant places'), f('Joined in new posts')];
  // The average lies half of the net growth above the opening number.
  const average = f('At the start of the year') + (vacant + fresh - left) / 2;
  const hours = f('Hours paid, training included') - f('Hours of training without output');
  const margin = (f('Sales') * f('Hours lost through late filling, not paid') * f('Contribution as a share of sales')) / (100 * hours);
  return agrees(s, {
    average,
    flux: ((left + vacant + fresh) * 50) / average,
    hour: f('Sales') / hours,
    margin,
    forgone: margin + f('Settlement paid to those who left') + f('Cost of hiring') + f('Cost of training'),
  });
}

export const turnoverUnit = unitOf(4, 'Labour turnover and the profit forgone', 'Three turnover rates and a statement of profit forgone', { build, verify });
