/** C14.d1: from works cost to the profit as per cost accounts, with depreciation, know-how, a campaign and interest. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const L = {
  works: 'Material, pay and other works cost', plant: 'Cost of the plant', residual: 'Residual value of the plant', fee: 'Fee for technical know-how, paid once', water: 'Treating waste water', fine: 'Fine for a leak', admin: 'Administrative overheads (general management)',
  campaign: 'Campaign for the new product', freight: 'Freight outward', interest: 'Interest on bank loans', relief: 'Interest subsidy received', sales: 'Sales, net of discounts and tax', dividend: 'Dividend received',
} as const;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const units = rng.step(8000, 20_000, 1000);
  const life = rng.pick([8, 10]);
  const idle = rng.int(2, 5);
  const expected = rng.step(1_00_000, 2_00_000, 10_000);
  const years = rng.pick([2, 3, 4]);
  const month = rng.step(4000, 12_000, 500);
  const feeRate = rng.int(3, 8);
  const v = {
    works: k(8_00_000, 16_00_000, 5000), residual: k(40_000, 1_50_000, 5000), plant: 0, fee: feeRate * expected, water: k(18_000, 60_000), fine: k(5000, 20_000), admin: k(50_000, 1_20_000, 5000),
    campaign: years * k(40_000, 1_00_000, 5000), freight: k(20_000, 60_000), interest: k(40_000, 90_000), relief: k(6000, 20_000), dividend: k(8000, 30_000),
  };
  v.plant = month * 12 * life + v.residual;
  const depreciation = month * (12 - idle);
  const knowhow = feeRate * units;
  const production = v.works + depreciation + knowhow + v.water;
  const selling = v.campaign / years + v.freight;
  const net = v.interest - v.relief;
  const total = production + v.admin + selling + net;
  const sales = Math.round((total * rng.int(110, 128)) / 1_00_000) * 1000;
  const profit = sales - total;
  if (!clean(depreciation, knowhow, production, selling, net, profit)) return null;
  const all = { ...v, sales };
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'depreciation', label: 'Depreciation charged to the output', unit: 'rupees', value: depreciation, tolerance: 0, look: 'Cost less residual value, over the life. Then leave out the months of the strike.' },
    { id: 'knowhow', label: 'Know-how fee charged to the output', unit: 'rupees', value: knowhow, tolerance: 0, look: 'Spread the fee over the units expected, and not over the years.' },
    { id: 'production', label: 'Cost of production', unit: 'rupees', value: production, tolerance: 0, look: 'Waste water belongs here. What about the fine?', fromOwn: (o) => v.works + (o.depreciation ?? 0) + (o.knowhow ?? 0) + v.water },
    { id: 'selling', label: 'Selling and distribution overheads', unit: 'rupees', value: selling, tolerance: 0, look: 'Only a part of the campaign belongs to this year.' },
    { id: 'total', label: 'Cost of sales', unit: 'rupees', value: total, tolerance: 0, look: 'Three heads follow the cost of production, and interest is taken net.', fromOwn: (o) => (o.production ?? 0) + v.admin + (o.selling ?? 0) + net },
    { id: 'profit', label: 'Profit as per cost accounts', unit: 'rupees', value: profit, tolerance: 0, look: 'Which receipt does not come from operations?', fromOwn: (o) => sales - (o.total ?? 0) },
  ];

  return {
    prompt: {
      text: `${firm} made and sold ${num(units)} units of a new product in the year ended 31 March 2026. The plant has a life of ${life} years. It was bought when the year began, and it stood idle for ${idle} months because of a strike. The know-how is expected to serve ${num(expected)} units. The campaign will help sales for ${years} years, this being the first.\n\n(a) From the amounts below, prepare a statement of the cost of production, the cost of sales and the profit as per cost accounts, as the Cost Accounting Standards ask. (5 marks)\n(b) State which three items or parts of items you left out, and why. (2 marks)`,
      tables: [{ head: ['Item', '₹'], rows: (Object.keys(L) as (keyof typeof L)[]).map((x) => [L[x], num(all[x])]) }],
    },
    conventions: ['The straight-line method of depreciation is used.', 'The know-how serves each unit equally.', 'The works cost already follows the standards. It includes the administration of the factory, but no depreciation.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of cost and profit**',
        tables: [
          {
            caption: `${num(units)} units`,
            head: ['Particulars', 'Working', '₹'],
            rows: [
              ['Material, pay and other works cost', 'As given', num(v.works)],
              ['Depreciation', `(${num(v.plant)} − ${num(v.residual)}) ÷ ${life} × ${12 - idle} ÷ 12`, num(depreciation)],
              ['Technical know-how', `${num(v.fee)} × ${num(units)} ÷ ${num(expected)}`, num(knowhow)],
              ['Pollution control', 'Waste water, without the fine', num(v.water)],
              ['**Cost of production**', '', `**${num(production)}**`],
              ['Administrative overheads', 'As given', num(v.admin)],
              ['Selling and distribution overheads', `${num(v.campaign)} ÷ ${years} + ${num(v.freight)}`, num(selling)],
              ['Interest and financing charges', `${num(v.interest)} − ${num(v.relief)}`, num(net)],
              ['**Cost of sales**', '', `**${num(total)}**`],
              ['Profit as per cost accounts', `${num(sales)} − ${num(total)}`, num(profit)],
              ['**Sales, net of discounts and tax**', '', `**${num(sales)}**`],
            ],
          },
        ],
      },
      {
        text: `**(b) Left out, and why**\n1. **Depreciation of ${idle} months, ${inr(month * idle)}.** An idle plant serves no output, so this part is an abnormal cost.\n2. **The fine of ${inr(v.fine)}.** Fines and penalties are not a part of any cost. It is disclosed.\n3. **The dividend of ${inr(v.dividend)}.** It is other income and does not come from operations.\nAll three appear when the costing profit is reconciled with the profit in the books.`,
      },
    ],
    guide: [
      step(1, `Depreciation for the months in use: ${inr(depreciation)}`),
      step(1, `Know-how fee spread over the expected units: ${inr(knowhow)}`),
      step(0.5, `Waste water of ${inr(v.water)} included in production`),
      step(0.5, `Cost of production of ${inr(production)}`),
      step(1, `Campaign spread, selling and distribution overheads of ${inr(selling)}`),
      step(0.5, `Interest net of the subsidy, ${inr(net)}, as a separate item, and cost of sales of ${inr(total)}`),
      step(0.5, `Profit as per cost accounts of ${inr(profit)}`),
      step(1, 'Part (b): depreciation of the idle months, with the reason'),
      step(0.5, 'Part (b): the fine, with the reason'),
      step(0.5, 'Part (b): the dividend, with the reason'),
    ],
    watch: [
      'Show interest by itself. It is an item of cost of sales and not an overhead.',
      'Follow the output for the know-how and the years for the campaign. The question says which benefit lasts how long.',
      'Write the working beside each line, so that one slip does not cost the marks of the next line.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (x: keyof typeof L) => figure(s, L[x]);
  const n = (re: RegExp) => Number(re.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const [units, life, idle, expected, years] = [n(/sold ([\d,]+) units/), n(/life of (\d+) years/), n(/idle for (\d+) months/), n(/serve ([\d,]+) units/), n(/sales for (\d+) years/)];
  const depreciation = Math.round(((f('plant') - f('residual')) * (12 - idle)) / (12 * life));
  const knowhow = Math.round((f('fee') / expected) * units);
  // The profit found from the other end: sales less each cost in turn.
  const production = f('works') + f('water') + depreciation + knowhow;
  const selling = f('freight') + f('campaign') / years;
  const profit = f('sales') - f('works') - f('water') - depreciation - knowhow - f('admin') - f('freight') - f('campaign') / years - f('interest') + f('relief');
  return agrees(s, { depreciation, knowhow, production, selling, total: f('sales') - profit, profit });
}

export const statementUnit = unitsFor('C14')(1, 'From cost of production to costing profit', 'A statement with depreciation, know-how, a campaign and interest', { build, verify });
