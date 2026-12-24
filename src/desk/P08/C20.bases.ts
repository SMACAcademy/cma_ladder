/** C20.d3: one joint cost shared on three bases, and what the choice of basis does and does not change. */
import { toDecimals } from '@/engine/math/round';
import { apportion, constantMargin } from '@/engine/costing/joint';
import type { Rng } from '@/generators/rng';
import { NRV_IS, pickPlant, pickProcess, units } from '@/generators/C/C20.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, bold, line, profitText, unitOf } from './C20.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

/** The first share to the nearest rupee, and the second as the rest of the joint cost. */
const split = (joint: number, xs: readonly number[]): [number, number] => {
  const first = Math.round(xs[0] ?? 0);
  return [first, joint - first];
};

function build(rng: Rng): DeskSheet | null {
  const [firm, p] = [pickPlant(rng), pickProcess(rng)];
  const names = [p.joint[0], p.joint[1]] as const;
  const q = [100 * rng.int(10, 30), 100 * rng.int(31, 70)] as const;
  const price = [rng.int(80, 160), rng.int(25, 60)] as const;
  const sales = [q[0] * price[0], q[1] * price[1]] as const;
  const after = [500 * Math.round((sales[0] * (0.05 + 0.2 * rng.next())) / 500), 500 * Math.round((sales[1] * (0.1 + 0.2 * rng.next())) / 500)] as const;
  const rate = rng.pick([10, 15, 20, 25]);
  const turnover = add(sales);
  const joint = (turnover * (100 - rate)) / 100 - add(after);
  const nrv = [sales[0] - after[0], sales[1] - after[1]] as const;
  const byQ = split(joint, apportion(joint, q));
  const byN = split(joint, apportion(joint, nrv));
  const byM = split(joint, constantMargin(joint, [0, 1].map((i) => ({ sales: sales[i] as number, after: after[i] as number }))).shares);
  const total = add(nrv) - joint;
  if (!clean(joint, ...byQ, ...byN, ...byM, total) || Math.abs(byN[0] - byM[0]) < 500) return null;
  const profit = (share: readonly number[]) => nrv.map((x, i) => x - (share[i] as number)) as [number, number];
  // The question asks about the product with the lowest profit by quantity, which must be the second.
  if (profit(byQ)[1] > profit(byQ)[0] - 5000) return null;
  const pct = (share: readonly number[]) => profit(share).map((x, i) => `${x < 0 ? '−' : ''}${toDecimals((100 * Math.abs(x)) / (sales[i] as number), 1)}%`);

  const checkpoints: Checkpoint[] = [
    { id: 'total', label: 'Total profit of the two products', unit: 'rupees', value: total, tolerance: 1, look: 'Total sales less later costs and the joint cost. No basis of sharing is needed.' },
    { id: 'q', label: `Joint cost of ${names[0]} by quantity`, unit: 'rupees', value: byQ[0], tolerance: 1, look: 'Joint cost × its output ÷ total output.' },
    { id: 'nrv', label: 'Net realisable value of the two products', unit: 'rupees', value: add(nrv), tolerance: 1, look: 'Sales less cost after split-off, for both products.' },
    { id: 'n', label: `Joint cost of ${names[0]} by net realisable value`, unit: 'rupees', value: byN[0], tolerance: 1, look: 'Joint cost × its net realisable value ÷ the total.', fromOwn: (own) => (joint * nrv[0]) / (own.nrv ?? 1) },
    { id: 'm', label: `Joint cost of ${names[0]} by constant gross margin`, unit: 'rupees', value: byM[0], tolerance: 1, look: 'Total profit ÷ total sales gives the rate. Take that margin and the later cost off its sales.', fromOwn: (own) => sales[0] - ((own.total ?? 0) / turnover) * sales[0] - after[0] },
  ];
  const rows = (name: string, share: readonly [number, number]) => [
    line(`${name}: joint cost`, [...share, joint]),
    line('Profit or (loss)', [...profit(share), total]),
    ['Profit on sales', ...pct(share), `${toDecimals(rate, 1)}%`],
  ];
  return {
    prompt: {
      text: `${firm} gets ${names[0]} and ${names[1]} from ${p.work}, at a joint cost of ${inr(joint)}. Both are processed further and all the output is sold. The details are given below.\n\n(a) Share the joint cost (i) on quantity, (ii) on net realisable value and (iii) so that both products show the same gross margin on sales.\n(b) Show the profit of each product under the three bases.\n(c) The sales manager wants to stop making the product with the lowest profit in statement (i). Give your view.`,
      tables: [
        {
          head: ['Particulars', ...names],
          rows: [
            [`Output, ${units(p.unit, 2)}`, ...q.map(num)],
            [`Final selling price a ${p.unit}`, ...price.map(inr)],
            ['Cost after split-off', ...after.map(inr)],
          ],
        },
      ],
    },
    conventions: [NRV_IS, 'Gross margin is sales less joint cost and cost after split-off.', 'Each share is taken to the nearest rupee.'],
    checkpoints,
    answer: [
      {
        text: '**Figures common to all three bases**',
        tables: [
          {
            head: ['Particulars ₹', ...names, 'Total'],
            rows: [
              line('Sales', [...sales, turnover]),
              line('Less: cost after split-off', [...after, add(after)]),
              bold(line('Net realisable value', [...nrv, add(nrv)])),
              ['Less: joint cost', '', '', num(joint)],
              ['**Total profit**', '', '', `**${num(total)}**`],
            ],
          },
        ],
      },
      {
        text: '**(a) and (b) Joint cost and profit under the three bases**',
        tables: [{ head: ['Particulars ₹', ...names, 'Total'], rows: [...rows('(i) Quantity', byQ), ...rows('(ii) Net realisable value', byN), ...rows('(iii) Constant gross margin', byM)] }],
      },
      {
        text: [
          '**Workings**',
          `1. Quantity: ${num(joint)} × ${num(q[0])} ÷ ${num(add(q))} = ${num(byQ[0])} for ${names[0]}.`,
          `2. Net realisable value: ${num(joint)} × ${num(nrv[0])} ÷ ${num(add(nrv))} = ${num(byN[0])}.`,
          `3. Constant margin: ${num(total)} ÷ ${num(turnover)} = ${rate}%. ${names[0]}: ${num(sales[0])} − ${rate}% − ${num(after[0])} = ${num(byM[0])}.`,
          '',
          `**(c)** Statement (i) shows ${profitText(profit(byQ)[1])} on ${names[1]}, only because it bears as much cost a ${p.unit} as the dearer product. The two come out of one process, so ${names[1]} cannot be stopped alone, and the joint cost would not fall. After its own later cost ${names[1]} brings in ${inr(nrv[1])}. Without that money the firm would earn ${inr(nrv[1])} less. The total profit is ${inr(total)} whichever basis is used.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net realisable values and a total profit of ${inr(total)}`),
      step(1, `Joint cost by quantity, ${inr(byQ[0])} and ${inr(byQ[1])}`),
      step(1, `Joint cost by net realisable value, ${inr(byN[0])} and ${inr(byN[1])}`),
      step(0.5, `Overall gross margin of ${rate}%`),
      step(1, `Joint cost by constant gross margin, ${inr(byM[0])} and ${inr(byM[1])}`),
      step(1, 'Profit of each product under each basis, with the same total'),
      step(0.5, 'Part (c): joint products cannot be stopped one by one'),
      step(1, 'Part (c): the joint cost would remain, and the net realisable value would be lost'),
    ],
    watch: [
      'The total profit is the same in all three statements. If yours differ, an amount has been left out.',
      'In the constant margin method, take off the margin **and** the later cost. What is left is the joint cost.',
      'Do not judge a joint product by its profit after shared cost. Ask what it brings in after its own costs.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const joint = Number((/joint cost of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const row = (i: number) => [1, 2].map((c) => figure(s, rows[i]?.[0] ?? '', c)) as [number, number];
  const [q, price, later] = [row(0), row(1), row(2)];
  const [a, b] = [q[0] * price[0], q[1] * price[1]];
  const nrv = a + b - later[0] - later[1];
  const total = nrv - joint;
  // Multiply before dividing, so that an exact half rupee rounds up here as it does in the answer.
  return agrees(s, { total, q: Math.round((joint * q[0]) / (q[0] + q[1])), nrv, n: Math.round((joint * (a - later[0])) / nrv), m: Math.round(a - (a * total) / (a + b) - later[0]) });
}

export const basesUnit = unitOf(3, 'One joint cost shared on three bases', 'Joint cost and profit by quantity, net realisable value and constant margin, with advice', { build, verify });
