/** C20.d4: ledger accounts of a joint process with a by-product, and the cost of a unit of each joint product. */
import type { Rng } from '@/generators/rng';
import { pickPlant, pickProcess, units } from '@/generators/C/C20.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, unitOf } from './C20.shared';
import { account, agrees, clean, figure, inr, num, pickMonth, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, p, month] = [pickPlant(rng), pickProcess(rng), pickMonth(rng)];
  const [A, B] = p.joint;
  const u = units(p.unit, 2);
  const q = [100 * rng.int(20, 60), 100 * rng.int(20, 60)] as const;
  const at = [2 * rng.int(20, 50), 2 * rng.int(8, 19)] as const;
  const value = [q[0] * at[0], q[1] * at[1]] as const;
  const pct = rng.pick([50, 60, 65, 70, 75, 80]);
  const toShare = (add(value) * pct) / 100;
  const [byQ, byPrice, byPack] = [100 * rng.int(5, 15), rng.int(8, 20), rng.int(1, 4)];
  const nrvBy = byQ * (byPrice - byPack);
  const spent = toShare + nrvBy;
  const [wages, oh] = [1000 * Math.round((spent * 0.2) / 1000), 1000 * Math.round((spent * 0.15) / 1000)];
  const material = spent - wages - oh;
  const [shareA, shareB] = [(value[0] * pct) / 100, (value[1] * pct) / 100];
  const unitA = Math.round(shareA / q[0]) + rng.int(8, 20);
  const laterA = unitA * q[0] - shareA;
  const [laterMat, laterWages] = [500 * Math.round((laterA * 0.6) / 500), laterA - 500 * Math.round((laterA * 0.6) / 500)];
  if (!clean(toShare, shareA, shareB, material, laterMat, laterWages) || q[0] === q[1] || nrvBy > toShare * 0.15) return null;

  const checkpoints: Checkpoint[] = [
    { id: 'nrvBy', label: `Net realisable value of ${p.by}`, unit: 'rupees', value: nrvBy, tolerance: 1, look: 'Quantity × (selling price − packing).' },
    { id: 'toShare', label: 'Joint cost left for the two joint products', unit: 'rupees', value: toShare, tolerance: 1, look: 'Total cost of the process less the by-product’s net realisable value.', fromOwn: (own) => spent - (own.nrvBy ?? 0) },
    { id: 'shareA', label: `Joint cost of ${A}`, unit: 'rupees', value: shareA, tolerance: 1, look: 'Share on sales value at split-off, which is output × price at split-off.', fromOwn: (own) => ((own.toShare ?? 0) * value[0]) / add(value) },
    { id: 'shareB', label: `Joint cost of ${B}`, unit: 'rupees', value: shareB, tolerance: 1, look: 'The rest of the joint cost.', fromOwn: (own) => (own.toShare ?? 0) - (own.shareA ?? 0) },
    { id: 'costA', label: `Total cost of finished ${A}`, unit: 'rupees', value: unitA * q[0], tolerance: 1, look: 'Its joint cost and the further material and wages.', fromOwn: (own) => (own.shareA ?? 0) + laterA },
    { id: 'unitA', label: `Cost of one ${p.unit} of finished ${A}`, unit: 'rupees', value: unitA, tolerance: 0.05, look: 'Total cost ÷ output.', fromOwn: (own) => (own.costA ?? 0) / q[0] },
  ];
  return {
    prompt: {
      text: `In ${month} ${firm} spent the amounts below on ${p.work}. The process gave ${num(q[0])} ${u} of ${A}, ${num(q[1])} ${u} of ${B} and ${num(byQ)} ${u} of a by-product, ${p.by}. The by-product is sold at ${inr(byPrice)} a ${p.unit} after packing at ${inr(byPack)} a ${p.unit}, and its net realisable value is credited to the process. The rest of the joint cost is shared on sales value at split-off. ${B} is sold at once. ${A} is refined without any loss in quantity.\n\n(a) Show how the joint cost is shared.\n(b) Prepare the Joint Process Account, the ${p.by} Account and the ${A} Account.\n(c) Find the cost of one ${p.unit} of finished ${A}.`,
      tables: [
        { caption: 'Joint process', head: ['Particulars', 'Amount'], rows: [['Material', inr(material)], ['Direct wages', inr(wages)], ['Works overheads', inr(oh)]] },
        { caption: 'After split-off', head: ['Particulars', 'Figure'], rows: [[`Price of ${A} at split-off, a ${p.unit}`, inr(at[0])], [`Price of ${B} at split-off, a ${p.unit}`, inr(at[1])], [`Material to refine ${A}`, inr(laterMat)], [`Wages to refine ${A}`, inr(laterWages)]] },
      ],
    },
    conventions: ['There was no opening or closing work in progress.', `All the ${p.by} was sold in the month.`],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Sharing the joint cost**',
          `1. Net realisable value of ${p.by}: ${num(byQ)} × (${inr(byPrice)} − ${inr(byPack)}) = ${inr(nrvBy)}.`,
          `2. Cost of the process: ${num(material)} + ${num(wages)} + ${num(oh)} = ${inr(spent)}. Left to share: ${inr(spent)} − ${inr(nrvBy)} = ${inr(toShare)}.`,
          `3. Sales value at split-off: ${A} ${num(q[0])} × ${inr(at[0])} = ${inr(value[0])}; ${B} ${num(q[1])} × ${inr(at[1])} = ${inr(value[1])}.`,
          `4. ${A} bears ${num(toShare)} × ${num(value[0])} ÷ ${num(add(value))} = ${inr(shareA)}, and ${B} the other ${inr(shareB)}.`,
        ].join('\n'),
      },
      {
        text: '**(b) Ledger accounts**',
        tables: [
          account('Joint Process Account', ['₹'], [['To Material', material], ['To Direct wages', wages], ['To Works overheads', oh]], [[`By ${p.by} Account`, nrvBy], [`By ${A} Account`, shareA], [`By ${B} Account`, shareB]]),
          account(`${p.by} Account`, ['₹'], [['To Joint Process Account', nrvBy], ['To Packing', byQ * byPack]], [['By Sales', byQ * byPrice]]),
          account(`${A} Account`, ['₹'], [['To Joint Process Account', shareA], ['To Material', laterMat], ['To Wages', laterWages]], [[`By Finished Goods (${num(q[0])} ${u})`, unitA * q[0]]]),
        ],
      },
      { text: `**(c)** Cost of one ${p.unit} of finished ${A}: ${inr(unitA * q[0])} ÷ ${num(q[0])} = **${inr(unitA)}**.` },
    ],
    guide: [
      step(1, `Net realisable value of the by-product after packing, ${inr(nrvBy)}`),
      step(1, `Joint cost of ${inr(toShare)} left for the joint products`),
      step(1, 'Sales value at split-off found from output and price'),
      step(1, `Shares of ${inr(shareA)} and ${inr(shareB)}`),
      step(1, 'Joint Process Account, credited with the by-product and both joint products'),
      step(0.5, 'By-product account, closed with no profit left in it'),
      step(1, `Account of ${A} with its joint cost and refining cost`),
      step(0.5, `Cost of ${inr(unitA)} a ${p.unit}`),
    ],
    watch: [
      'Credit the by-product after its packing cost, not at its full selling price.',
      `The base for sharing is value **at split-off**. The refining cost of ${A} comes later and has no part in it.`,
      'The refining cost belongs to one product. It must not enter the Joint Process Account.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const get = (re: RegExp) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const [qA = NaN, qB = NaN, qW = NaN] = [...t.matchAll(/([\d,]+) (?:kg|litres) of/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
  const [spentRows, laterRows] = (s.prompt.tables ?? []).map((x) => x.rows.map((r) => figure(s, r[0] ?? '')));
  const [pA, pB, m, w] = laterRows as [number, number, number, number];
  const nrvBy = qW * get(/sold at ₹ ([\d,]+)/) - qW * get(/packing at ₹ ([\d,]+)/);
  const toShare = add(spentRows as number[]) - nrvBy;
  const shareB = (toShare * qB * pB) / (qA * pA + qB * pB);
  const costA = toShare - shareB + m + w;
  return agrees(s, { nrvBy, toShare, shareA: toShare - shareB, shareB, costA, unitA: costA / qA });
}

export const accountsUnit = unitOf(4, 'Joint process with a by-product: ledger accounts', 'Sharing the joint cost on sales value, three accounts and the cost of a unit', { build, verify });
