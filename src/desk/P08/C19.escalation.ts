/** C19.d4: a contract with an escalation clause: the rise in price, the Contract Account and the profit taken. */
import { escalation } from '@/engine/costing/contract';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { AT_COST, FRACTION, SHARE_RULE, YEAR_END, contractAccount, midway, pickBuilder, pickWork, takenFrom, takenPoint, unitOf } from './C19.shared';
import { agrees, figure, inr, step, type Entry } from './kit';

const near = (x: number) => 1000 * Math.round(x / 1000);

function build(rng: Rng): DeskSheet | null {
  const c = midway(rng);
  const [free, part] = [rng.pick([5, 10]), rng.pick([25, 40, 50, 60])];
  const [riseM, riseW] = rng.shuffle([15, 20, 25, 30]).slice(0, 2) as [number, number];
  const base = c.certified * 0.8;
  const oldM = 10_000 * Math.round((base * (0.36 + 0.06 * rng.next())) / 10_000);
  const oldW = 10_000 * Math.round((base * (0.24 + 0.05 * rng.next())) / 10_000);
  const [m, w] = [(oldM * (100 + riseM)) / 100, (oldW * (100 + riseW)) / 100];
  const [upM, upW] = [escalation(m, riseM, free, part), escalation(w, riseW, free, part)];
  const up = upM + upW;
  const plant = near(base * (0.04 + 0.03 * rng.next()));
  const cost = c.cost + up;
  const other = cost - m - w - plant;
  if (other < 15_000 || oldM === oldW) return null;
  const [firm, work] = [pickBuilder(rng), pickWork(rng)];

  const costs: Entry[] = [['To Materials used', m], ['To Wages', w], ['To Other direct expenses and overheads', other], ['To Depreciation of plant', plant]];
  const checkpoints: Checkpoint[] = [
    { id: 'oldM', label: 'Materials used, at the prices of the contract date', unit: 'rupees', value: oldM, tolerance: 1, look: `The amount spent is ${100 + riseM}% of the old cost, so divide by ${100 + riseM} and multiply by 100.` },
    { id: 'oldW', label: 'Wages, at the rates of the contract date', unit: 'rupees', value: oldW, tolerance: 1, look: `The amount spent is ${100 + riseW}% of the old cost, so divide by ${100 + riseW} and multiply by 100.` },
    {
      id: 'up', label: 'Rise in the contract price under the clause', unit: 'rupees', value: up, tolerance: 1,
      look: `For each cost, take the amount spent less ${100 + free}% of the old cost, then ${part}% of that.`,
      fromOwn: (own) => ((m - ((own.oldM ?? 0) * (100 + free)) / 100 + w - ((own.oldW ?? 0) * (100 + free)) / 100) * part) / 100,
    },
    { id: 'cost', label: 'Cost of work to date', unit: 'rupees', value: cost, tolerance: 1, look: 'Charge materials and wages at what was really spent, and add the other two costs.' },
    {
      id: 'notional', label: 'Notional profit', unit: 'rupees', value: c.notional, tolerance: 1,
      look: 'Add the rise in price and the uncertified work to the work certified before you take off the cost.',
      fromOwn: (own) => c.certified + c.uncertified + (own.up ?? 0) - (own.cost ?? 0),
    },
    takenPoint(c, (own) => takenFrom(own.notional ?? 0, c.certified, c.price, c.cash)),
  ];
  return {
    prompt: {
      text: `${firm} began a contract for ${work} on 1 April 2025. One clause of it reads: “If material prices or wage rates rise by more than ${free}%, the contract price shall go up by ${part}% of the rise in cost beyond ${free}%, taken for each separately.” Since that date material prices have risen by ${riseM}% and wage rates by ${riseW}%. All the materials and wages below were paid for at the new rates.\n\nFor the year ended ${YEAR_END}:\n(a) work out the rise in the contract price under the clause, and\n(b) prepare the Contract Account, with the profit taken to the Costing Profit and Loss Account.`,
      tables: [
        {
          head: ['Particulars', 'Amount'],
          rows: [
            ['Contract price, before any rise', inr(c.price)],
            ['Materials used', inr(m)],
            ['Wages', inr(w)],
            ['Other direct expenses and overheads', inr(other)],
            ['Depreciation of plant', inr(plant)],
            ['Work certified, before any rise', inr(c.certified)],
            ['Cost of work not yet certified', inr(c.uncertified)],
            ['Cash received', inr(c.cash)],
          ],
        },
      ],
    },
    conventions: [
      'The whole rise in price for the year is credited to the Contract Account beside the work certified.',
      AT_COST,
      SHARE_RULE,
      'For the share of profit, use the contract price and the work certified before any rise.',
    ],
    checkpoints,
    answer: [
      {
        text: '**(a) Rise in the contract price**',
        tables: [
          {
            head: ['Particulars', 'Materials', 'Wages'],
            rows: [
              ['Spent, at the new rates', inr(m), inr(w)],
              [`At the old rates (× 100 ÷ ${100 + riseM} and ${100 + riseW})`, inr(oldM), inr(oldW)],
              [`Old cost with the first ${free}% added`, inr((oldM * (100 + free)) / 100), inr((oldW * (100 + free)) / 100)],
              [`Rise beyond ${free}%`, inr(m - (oldM * (100 + free)) / 100), inr(w - (oldW * (100 + free)) / 100)],
              [`${part}% of it`, inr(upM), inr(upW)],
            ],
          },
        ],
      },
      { text: `The contract price goes up by ${inr(upM)} + ${inr(upW)} = ${inr(up)}.` },
      contractAccount(costs, [], c, [['By Contract Escalation', up]]),
      {
        text: [
          '**Working notes**',
          `1. Notional profit: ${inr(c.certified)} + ${inr(up)} + ${inr(c.uncertified)} − ${inr(cost)} = ${inr(c.notional)}.`,
          `2. Profit taken: ${inr(c.certified)} ÷ ${inr(c.price)} = ${c.done}%, so ${FRACTION[c.thirds]} is taken: ${inr(c.notional)} × ${c.thirds}/3 × ${inr(c.cash)} ÷ ${inr(c.certified)} = ${inr(c.taken)}.`,
          `3. Profit held back: ${inr(c.reserve)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Materials and wages brought back to the old rates, ${inr(oldM)} and ${inr(oldW)}`),
      step(1, `First ${free}% of each rise left out`),
      step(1, `Rise in the contract price of ${inr(up)}, being ${part}% of the excess`),
      step(1, `Contract Account debited with actual costs, ${inr(cost)} in all`),
      step(1, 'Work certified, the rise in price and uncertified work credited'),
      step(0.5, `Notional profit of ${inr(c.notional)}`),
      step(1, `Profit taken: ${FRACTION[c.thirds]} × cash share = ${inr(c.taken)}`),
      step(0.5, `Profit held back of ${inr(c.reserve)}`),
    ],
    watch: [
      'The percentages of rise are on the **old** cost. The amounts in the question already include the rise.',
      `The contractor bears the first ${free}% of each rise. Take it out before you apply the ${part}%.`,
      'The contract is charged with what was really spent. The clause changes the price, not the cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => Number(re.exec(s.prompt.text)?.[1]);
  const f = (label: string) => figure(s, label);
  const [free, part] = [g(/rise by more than (\d+)%/), g(/go up by (\d+)%/)];
  const [riseM, riseW] = [g(/material prices have risen by (\d+)%/), g(/wage rates by (\d+)%/)];
  const [oldM, oldW] = [f('Materials used') / (1 + riseM / 100), f('Wages') / (1 + riseW / 100)];
  const up = (part / 100) * ((oldM * (riseM - free)) / 100 + (oldW * (riseW - free)) / 100);
  const cost = f('Materials used') + f('Wages') + f('Other direct expenses and overheads') + f('Depreciation of plant');
  const [price, certified] = [f('Contract price, before any rise'), f('Work certified, before any rise')];
  const notional = certified + up + f('Cost of work not yet certified') - cost;
  const share = certified * 2 < price ? 1 / 3 : 2 / 3;
  return certified * 4 >= price && agrees(s, { oldM, oldW, up, cost, notional, taken: (notional * share * f('Cash received')) / certified });
}

export const escalationUnit = unitOf(4, 'Contract with an escalation clause', 'The rise in price under the clause, a Contract Account and the profit taken', { build, verify });
