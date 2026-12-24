/** F23.d3: the working capital of one shift and of two, side by side. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, grab, inr, months, monthsAt, num, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const each = rng.step(1000, 4000, 400);
  const [material, wages, variable, profit] = [rng.step(80, 180, 10), rng.step(40, 90, 10), rng.step(10, 30, 10), rng.step(30, 80, 10)];
  const fixed = rng.step(20, 60, 20);
  const [r, f, d, c] = [rng.pick([1, 2]), rng.pick([1, 2]), rng.pick([1, 2, 3]), rng.pick([1, 2])];
  const more = rng.pick([50, 60, 75]);
  const cost1 = material + wages + variable + fixed;
  const cost2 = cost1 - fixed / 2;
  const price = cost1 + profit;
  const raw = [each * r * material, (each * r * material * (100 + more)) / 100] as const;
  const unitWip = (cost: number) => material + (cost - material) / 2;
  const progress = [each * unitWip(cost1), each * unitWip(cost2)] as const;
  const finished = [each * f * cost1, 2 * each * f * cost2] as const;
  const debtors = [each * d * price, 2 * each * d * price] as const;
  const creditors = [each * c * material, 2 * each * c * material] as const;
  const wageDue = [each * wages, 2 * each * wages] as const;
  const overDue = [each * (variable + fixed), each * (2 * variable + fixed)] as const;
  const assets = [0, 1].map((i) => raw[i]! + progress[i]! + finished[i]! + debtors[i]!) as [number, number];
  const owed = [0, 1].map((i) => creditors[i]! + wageDue[i]! + overDue[i]!) as [number, number];
  const net = [assets[0] - owed[0], assets[1] - owed[1]] as const;
  const extra = net[1] - net[0];
  if (!clean(...raw, ...progress, ...finished, extra) || net[0] < 0.3 * assets[0] || extra >= net[0]) return null;

  return {
    prompt: {
      text: `${firm} makes and sells ${num(each)} units a month in one shift, all on credit. It has orders for twice as many and will start a second shift. A unit spends 1 month in production, and wages and overheads are paid 1 month in arrears.\n\n(a) Estimate the working capital needed for one shift.\n(b) Estimate it for two shifts.\n(c) How much more is needed? Name two reasons why the need does not double.`,
      tables: [
        { head: ['On one shift, per unit', 'Amount'], rows: [['Raw material', inr(material)], ['Wages', inr(wages)], ['Variable overheads', inr(variable)], ['Fixed overheads', inr(fixed)], ['Selling price', inr(price)]] },
        { head: ['Period', 'Time'], rows: [['Raw material in store', months(r)], ['Finished goods in store', months(f)], ['Credit to customers', months(d)], ['Credit from suppliers', months(c)]] },
      ],
    },
    conventions: [`On two shifts the stock of raw material rises by only ${more}%. The number of units in progress does not change, as one shift takes over from the other.`, 'All material goes in at the start of production. Wages and overheads are half complete in units in progress.', 'Total fixed overheads and all other costs per unit stay the same. Overheads include no depreciation. Debtors are taken at the selling price, and stocks at total cost.'],
    checkpoints: [
      rupeeCheck('net1', 'Working capital for one shift', net[0], 'Two stocks, work in progress and debtors, less creditors, wages and overheads.'),
      rupeeCheck('cost2', 'Total cost of a unit on two shifts', cost2, 'Fixed overheads are shared by twice the units.'),
      rupeeCheck('finished2', 'Finished goods on two shifts', finished[1], 'Twice the units, each at the new cost.', (x) => 2 * each * f * (x.cost2 ?? 0)),
      rupeeCheck('net2', 'Working capital for two shifts', net[1], 'Go line by line: some balances double and others do not.', (x) => net[1] - finished[1] - progress[1] + (x.finished2 ?? 0) + each * unitWip(x.cost2 ?? 0)),
      rupeeCheck('extra', 'Extra working capital for the second shift', extra, 'The two estimates side by side.', (x) => (x.net2 ?? 0) - (x.net1 ?? 0)),
    ],
    answer: [
      { text: `**Working notes**\n1. Total cost of a unit on one shift: ${inr(material)} + ${inr(wages)} + ${inr(variable)} + ${inr(fixed)} = ${inr(cost1)}.\n2. On two shifts the fixed overheads are ${inr(fixed / 2)} a unit, so the total cost is ${inr(cost2)}.\n3. A unit in progress: ${inr(material)} + 50% of ${inr(cost1 - material)} = ${inr(unitWip(cost1))} on one shift, and ${inr(material)} + 50% of ${inr(cost2 - material)} = ${inr(unitWip(cost2))} on two.` },
      {
        text: '**(a) and (b) Estimates**',
        tables: [
          statement('Working capital on one shift and on two (₹)', ['One shift', 'Two shifts'], [
            ['Raw material', ...raw], [`Work in progress, ${num(each)} units`, ...progress], ['Finished goods', ...finished], ['Debtors', ...debtors], ['**Current assets**', ...assets],
            ['Creditors', ...creditors], ['Wages outstanding', ...wageDue], ['Overheads outstanding', ...overDue], ['**Current liabilities**', ...owed], ['**Net working capital**', ...net],
          ]),
        ],
      },
      { text: `**(c) The second shift**\nExtra need: ${inr(net[1])} − ${inr(net[0])} = ${inr(extra)}, which is less than the ${inr(net[0])} of the first shift.\n1. **Work in progress does not grow.** The second shift carries on with the units of the first.\n2. **Fixed overheads are spread wider.** Each unit in stock costs ${inr(fixed / 2)} less.\n3. **Raw material rises by ${more}% only**, though its use doubles.` },
    ],
    guide: [
      step(1, `One shift: raw material of ${inr(raw[0])} and work in progress of ${inr(progress[0])}`),
      step(1, `One shift: finished goods at total cost and debtors at the selling price, ${inr(debtors[0])}`),
      step(1, `One shift: liabilities of ${inr(owed[0])} and a net need of ${inr(net[0])}`),
      step(1, `Cost of a unit on two shifts, ${inr(cost2)}, with fixed overheads halved`),
      step(1, `Two shifts: raw material up by ${more}%, and work in progress on the same number of units`),
      step(1, `Two shifts: outstanding fixed overheads not doubled, and a net need of ${inr(net[1])}`),
      step(1, `Extra need of ${inr(extra)}, with two sound reasons`),
    ],
    watch: [
      'Do not simply double the first estimate. That is the point of the question.',
      'Outstanding overheads have two parts: the variable part doubles and the fixed part does not.',
      'The degree of completion stays 50%. It is the cost per unit that has changed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const t = (l: string) => monthsAt(s, l);
  const m = grab(s, /sells ([\d,]+) units/);
  const more = Number(/by only (\d+)%/.exec(s.conventions[0] ?? '')?.[1]);
  const [a, w, v, x, p] = [f('Raw material'), f('Wages'), f('Variable overheads'), f('Fixed overheads') * m, f('Selling price')];
  const need = (shifts: 1 | 2) => {
    const units = m * shifts;
    const cost = a + w + v + x / units;
    const stock = m * t('Raw material in store') * a * (shifts === 2 ? 1 + more / 100 : 1);
    return stock + m * (a + (cost - a) / 2) + units * cost * t('Finished goods in store') + units * p * t('Credit to customers') - units * a * t('Credit from suppliers') - units * (w + v) - x;
  };
  const cost2 = a + w + v + x / (2 * m);
  return agrees(s, { net1: need(1), cost2, finished2: 2 * m * cost2 * t('Finished goods in store'), net2: need(2), extra: need(2) - need(1) });
}

export const twoShifts = unitsFor('F23')(3, 'One shift against two', 'Two estimates side by side, the extra need, and why it does not double', { build, verify });
