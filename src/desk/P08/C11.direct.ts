/** C11.d4: a statement of direct expenses for two products under CAS 10, with reasons for what is left out. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, printed, step, unitsFor } from './kit';

const PAIRS: [string, string][] = [['Pumps', 'Valves'], ['Kettles', 'Toasters'], ['Helmets', 'Gloves'], ['Tents', 'Awnings'], ['Lanterns', 'Torches']];

const FIRMS = ['Betwa Makers', 'Manas Industries', 'Pennar Works', 'Sindhu Goods', 'Kosi Enterprises'] as const;

const LABEL = {
  units: 'Units made in the year',
  royalty: 'Royalty for each unit made',
  fee: 'One-time fee for the design',
  life: 'Units the design is expected to serve',
  hire: 'Hire of special equipment',
  grant: 'Grant received towards the hire',
  jobs: 'Processing by an outside workshop',
  extra: 'Extra processing charge caused by a fire',
  damages: 'Damages paid to a customer',
  interest: 'Interest on money borrowed for the design fee',
} as const;

function build(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const units = [rng.step(8000, 24_000, 1000), rng.step(6000, 18_000, 1000)] as const;
  const royalty = [rng.int(4, 9), rng.int(10, 16)] as const;
  const life = [units[0] * rng.int(4, 6), units[1] * rng.int(3, 5) + 1000 * rng.int(1, 5)] as const;
  const rate = [rng.int(2, 7), rng.int(3, 9)] as const;
  const fee = [life[0] * rate[0], life[1] * rate[1]] as const;
  const spread = [units[0] * rate[0], units[1] * rate[1]] as const;
  const hire = rng.step(60_000, 1_40_000, 5000);
  const grant = rng.step(10_000, 25_000, 1000);
  const jobs = rng.step(50_000, 1_20_000, 1000);
  const extra = rng.step(4000, 15_000, 1000);
  const [damages, interest] = [rng.step(5000, 20_000, 1000), [rng.step(6000, 18_000, 500), rng.step(5000, 16_000, 500)] as const];
  const royal = [units[0] * royalty[0], units[1] * royalty[1]] as const;
  const end = [royal[0] + spread[0] + hire - grant, royal[1] + spread[1] + jobs] as const;
  if (!clean(...fee, ...spread, ...end)) return null;
  const firm = rng.pick(FIRMS);

  const checkpoints: Checkpoint[] = [
    { id: 'ra', label: `${a}: royalty`, unit: 'rupees', value: royal[0], tolerance: 0, look: 'Units made × royalty for each unit.' },
    { id: 'sa', label: `${a}: design fee of the year`, unit: 'rupees', value: spread[0], tolerance: 0, look: 'Fee ÷ all the units the design will serve, × the units made this year.' },
    { id: 'sb', label: `${b}: design fee of the year`, unit: 'rupees', value: spread[1], tolerance: 0, look: 'Fee ÷ all the units the design will serve, × the units made this year.' },
    { id: 'a', label: `${a}: direct expenses`, unit: 'rupees', value: end[0], tolerance: 0, look: 'Royalty, design fee of the year, and the hire less the grant.', fromOwn: (o) => (o.ra ?? 0) + (o.sa ?? 0) + hire - grant },
    { id: 'b', label: `${b}: direct expenses`, unit: 'rupees', value: end[1], tolerance: 0, look: 'Royalty, design fee of the year and the outside workshop. The extra charge caused by the fire is abnormal.', fromOwn: (o) => royal[1] + (o.sb ?? 0) + jobs },
  ];

  return {
    prompt: {
      text: `${firm} makes ${a.toLowerCase()} and ${b.toLowerCase()}. The figures below are for the year ended 31 March 2027.\n\n(a) Prepare a statement of the direct expenses of each product, as CAS 10 requires. (5 marks)\n(b) Say why the items you left out are not direct expenses. (2 marks)`,
      tables: [
        {
          head: ['Particulars', a, b],
          rows: [
            [LABEL.units, num(units[0]), num(units[1])],
            [LABEL.royalty, inr(royalty[0]), inr(royalty[1])],
            [LABEL.fee, inr(fee[0]), inr(fee[1])],
            [LABEL.life, num(life[0]), num(life[1])],
            [LABEL.hire, inr(hire), '—'],
            [LABEL.grant, inr(grant), '—'],
            [LABEL.jobs, '—', inr(jobs)],
            [LABEL.extra, '—', inr(extra)],
            [LABEL.damages, inr(damages), '—'],
            [LABEL.interest, inr(interest[0]), inr(interest[1])],
          ],
        },
      ],
    },
    conventions: [
      'Every amount is material and can be traced to the product under which it is shown.',
      'The design fees were paid at the start of the year. No unit was made with the designs before.',
      `The extra charge is not included in ${LABEL.jobs.toLowerCase()}.`,
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of direct expenses for the year ended 31 March 2027**',
        tables: [
          {
            head: ['Particulars', `${a} ₹`, `${b} ₹`],
            rows: [
              ['Royalty on units made (note 1)', num(royal[0]), num(royal[1])],
              ['Design fee spread over output (note 2)', num(spread[0]), num(spread[1])],
              ['Hire of special equipment, net of grant (note 3)', num(hire - grant), '—'],
              ['Processing by an outside workshop', '—', num(jobs)],
              ['**Direct expenses**', `**${num(end[0])}**`, `**${num(end[1])}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Royalty: ${num(units[0])} × ${inr(royalty[0])} = ${inr(royal[0])}; ${num(units[1])} × ${inr(royalty[1])} = ${inr(royal[1])}.`,
          `2. Design fee: ${inr(fee[0])} ÷ ${num(life[0])} = ${inr(rate[0])} a unit × ${num(units[0])} = ${inr(spread[0])}; ${inr(fee[1])} ÷ ${num(life[1])} = ${inr(rate[1])} a unit × ${num(units[1])} = ${inr(spread[1])}.`,
          `3. Hire: ${inr(hire)} − ${inr(grant)} = ${inr(hire - grant)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Items left out**',
          `1. **Extra processing charge, ${inr(extra)}.** A fire is not a normal event. An abnormal cost that can be measured is kept out, so that the product shows its usual cost.`,
          `2. **Damages, ${inr(damages)}.** They come from a failure towards a customer, not from making the product. Penalties and damages are never part of direct expenses.`,
          `3. **Interest, ${inr(interest[0])} and ${inr(interest[1])}.** It is a cost of finance. What a design costs does not depend on whether the money was borrowed.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Royalty on the units made: ${inr(royal[0])} and ${inr(royal[1])}`),
      step(1, `Design fee of ${a.toLowerCase()} spread over the output it serves, ${inr(spread[0])}`),
      step(1, `Design fee of ${b.toLowerCase()} spread in the same way, ${inr(spread[1])}`),
      step(0.5, `Grant deducted from the hire, leaving ${inr(hire - grant)}`),
      step(0.5, `Outside processing charged to ${b.toLowerCase()} alone`),
      step(1, `Totals of ${inr(end[0])} and ${inr(end[1])}, in statement form`),
      step(1, 'Part (b): the extra charge is abnormal'),
      step(0.5, 'Part (b): damages do not arise from making the product'),
      step(0.5, 'Part (b): interest is a finance cost'),
    ],
    watch: [
      'Divide a one-time fee by **all** the units it will serve, then charge only the units of this year.',
      'A grant is deducted from the expense it helps. It is not shown as income in the cost statement.',
      'Name the items you leave out. A figure that silently disappears earns nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [ua = NaN, ub = NaN] = [figure(s, LABEL.units), figure(s, LABEL.units, 2)];
  const part = (c: number, units: number) => (units / figure(s, LABEL.life, c)) * figure(s, LABEL.fee, c);
  const whole = (x: number) => Math.round(x * 1e6) / 1e6;
  const [sa, sb] = [whole(part(1, ua)), whole(part(2, ub))];
  const [ra, rb] = [ua * figure(s, LABEL.royalty), ub * figure(s, LABEL.royalty, 2)];
  const [grant = NaN] = printed(s, LABEL.grant);
  return agrees(s, { ra, sa, sb, a: sa + ra - grant + figure(s, LABEL.hire), b: sb + rb + figure(s, LABEL.jobs, 2) });
}

export const directExpensesUnit = unitsFor('C11')(4, 'Direct expenses of two products under CAS 10', 'A statement of direct expenses and reasons for the items left out', { build, verify });
