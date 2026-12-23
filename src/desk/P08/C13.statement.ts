/** C13.d1: a statement of the cost of production by the standards, with doubtful items and output off the normal level. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const L = {
  bill: 'Raw material, as billed', tax: 'Tax in that bill, with a full credit', freight: 'Freight inward', demurrage: 'Demurrage on the material', wages: 'Direct wages and allowances', bonus: 'Bonus of the direct workers',
  fee: 'One-time design fee', variable: 'Variable production overheads', fixed: 'Fixed production overheads', works: 'Administration of the factory', general: 'General administration', interest: 'Interest on working capital', scrap: 'Sale of normal scrap',
} as const;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const normal = rng.step(5000, 12_000, 1000);
  const actual = (normal * rng.pick([70, 75, 80, 90])) / 100;
  const life = rng.step(50_000, 1_20_000, 10_000);
  const feeRate = rng.int(2, 6);
  const fixedRate = rng.int(12, 30);
  const worksRate = rng.int(2, 5);
  const v = {
    tax: k(20_000, 48_000), freight: k(6000, 16_000), demurrage: k(3000, 9000, 500), wages: k(1_20_000, 2_40_000, 5000), bonus: k(10_000, 24_000), fee: feeRate * life, variable: actual * rng.int(6, 14),
    fixed: fixedRate * normal, works: worksRate * normal, general: k(20_000, 60_000), interest: k(8000, 24_000), scrap: k(3000, 9000, 500),
  };
  const fee = feeRate * actual;
  const absorbed = (fixedRate + worksRate) * actual;
  const rest = v.wages + v.bonus + fee + v.variable + absorbed - v.scrap;
  // The bill is set so that a unit costs whole rupees.
  const unit = Math.ceil((rest + rng.step(1_80_000, 3_60_000, 5000)) / actual);
  const total = unit * actual;
  const material = total - rest;
  const bill = material + v.tax - v.freight;
  if (!clean(actual, fee, absorbed, material, bill) || bill % 100 !== 0) return null;
  const all = { ...v, bill };
  const employee = v.wages + v.bonus;
  const left = v.fixed + v.works - absorbed;
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'material', label: 'Material cost', unit: 'rupees', value: material, tolerance: 0, look: 'Price without the tax that comes back, with freight. Delay charges stay out.' },
    { id: 'fee', label: 'Design fee charged to this output', unit: 'rupees', value: fee, tolerance: 0, look: 'Spread the fee over the units expected from the design.' },
    { id: 'absorbed', label: 'Fixed production overheads absorbed, with the administration of the factory', unit: 'rupees', value: absorbed, tolerance: 0, look: 'Find the rate on normal capacity, then multiply by the units made.' },
    { id: 'total', label: 'Cost of production', unit: 'rupees', value: total, tolerance: 0, look: 'Two of the last heads do not belong to production, and scrap is deducted.', fromOwn: (o) => (o.material ?? 0) + (o.fee ?? 0) + (o.absorbed ?? 0) + employee + v.variable - v.scrap },
    { id: 'unit', label: 'Cost of production per unit', unit: 'rupees', value: unit, tolerance: 0, look: 'Divide by the units made.', fromOwn: (o) => (o.total ?? 0) / actual },
    { id: 'left', label: 'Fixed overheads not absorbed', unit: 'rupees', value: left, tolerance: 0, look: 'Incurred less absorbed.', fromOwn: (o) => v.fixed + v.works - (o.absorbed ?? 0) },
  ];

  return {
    prompt: {
      text: `${firm} made ${num(actual)} units of a new product in the year ended 31 March 2026. Its normal capacity is ${num(normal)} units. The design, paid for once, is expected to serve ${num(life)} units.\n\n(a) From the amounts below, prepare a statement of the cost of production, total and per unit, as the Cost Accounting Standards ask. (5 marks)\n(b) Find the fixed overheads that are not absorbed, and state how these and the demurrage are shown. (2 marks)`,
      tables: [{ head: ['Item', '₹'], rows: (Object.keys(L) as (keyof typeof L)[]).map((x) => [L[x], num(all[x])]) }],
    },
    conventions: ['There was no work in progress.', 'The design serves each unit equally.', 'The cost of the administration of the factory is fixed.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of the cost of production**',
        tables: [
          {
            caption: `${num(actual)} units`,
            head: ['Particulars', 'Working', '₹'],
            rows: [
              ['Material cost', `${num(bill)} − ${num(v.tax)} + ${num(v.freight)}`, num(material)],
              ['Employee cost', `${num(v.wages)} + ${num(v.bonus)}`, num(employee)],
              ['Direct expenses: design fee', `${num(v.fee)} × ${num(actual)} ÷ ${num(life)}`, num(fee)],
              ['Variable production overheads', 'On actual output', num(v.variable)],
              ['Fixed production overheads', `(${num(v.fixed)} + ${num(v.works)}) × ${num(actual)} ÷ ${num(normal)}`, num(absorbed)],
              ['Less: Sale of normal scrap', '', num(v.scrap)],
              ['**Cost of production**', '', `**${num(total)}**`],
              ['**Cost per unit**', `${num(total)} ÷ ${num(actual)}`, `**${num(unit)}**`],
            ],
          },
        ],
      },
      { text: '**Items left out**\n1. Tax with a credit: it comes back to the firm.\n2. Demurrage: a charge for delay is not a cost of the material.\n3. General administration: it does not relate to production.\n4. Interest: finance cost is kept apart from the cost of production.' },
      {
        text: `**(b) Overheads not absorbed, and disclosure**\nFixed overheads not absorbed: ${num(v.fixed + v.works)} − ${num(absorbed)} = **${inr(left)}**. They come from output below normal capacity. They are not charged to the units. They appear in the reconciliation statement and are disclosed.\nThe demurrage of ${inr(v.demurrage)} is left out of material cost and disclosed too, in the statement, in a footnote or in a schedule.`,
      },
    ],
    guide: [
      step(1, `Material cost of ${inr(material)}: tax credit deducted, freight added`),
      step(0.5, `Employee cost of ${inr(employee)}, with the bonus`),
      step(1, `Design fee spread over the expected units: ${inr(fee)}`),
      step(1, `Fixed overheads, with factory administration, on normal capacity: ${inr(absorbed)}`),
      step(0.5, 'General administration, interest and demurrage left out, with reasons'),
      step(1, `Scrap deducted, cost of production of ${inr(total)} and ${inr(unit)} per unit`),
      step(1, `Part (b): ${inr(left)} not absorbed`),
      step(1, 'Part (b): shown in the reconciliation statement and disclosed; demurrage left out and disclosed'),
    ],
    watch: [
      'Give a reason for each item left out. Half of the skill lies in saying why.',
      'Fixed overheads go by normal capacity. Variable overheads go by actual output.',
      'Administration of the factory is a production overhead. General administration is not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (x: keyof typeof L) => figure(s, L[x]);
  const n = (re: RegExp) => Number(re.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const [actual, normal, life] = [n(/made ([\d,]+) units/), n(/capacity is ([\d,]+) units/), n(/serve ([\d,]+) units/)];
  const material = f('bill') - f('tax') + f('freight');
  const [fee, absorbed] = [(f('fee') / life) * actual, ((f('fixed') + f('works')) / normal) * actual].map(Math.round) as [number, number];
  // Every amount of the list, less those that do not belong.
  const list = (Object.keys(L) as (keyof typeof L)[]).reduce((t, x) => t + f(x), 0);
  const total = list - 2 * f('tax') - f('demurrage') - (f('fee') - fee) - (f('fixed') + f('works') - absorbed) - f('general') - f('interest') - 2 * f('scrap');
  return agrees(s, { material, fee, absorbed, total, unit: total / actual, left: f('fixed') + f('works') - absorbed });
}

export const statementUnit = unitsFor('C13')(1, 'Cost of production as the standards ask', 'A statement with seven standards at work, and two disclosures', { build, verify });
