/** C18.d3: three jobs through a month: their cost, the Work in Progress account, and the invoices. */
import type { Rng } from '@/generators/rng';
import { pickWorkshop } from '@/generators/C/C18.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { unitOf } from './C18.shared';
import { account, agrees, clean, figure, inr, num, pickMonth, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, month] = [pickWorkshop(rng), pickMonth(rng)];
  const first = rng.int(210, 890);
  const [a, b, c] = [first, first + 1, first + 2];
  const oh = rng.pick([50, 60, 75, 80]);
  const [admin, profit] = [10, rng.pick([10, 20, 25])];
  const old = [200 * rng.int(20, 60), 200 * rng.int(20, 60)] as const;
  const mat = [200 * rng.int(15, 50), 200 * rng.int(20, 60), 200 * rng.int(30, 80)] as const;
  const wages = [200 * rng.int(15, 50), 200 * rng.int(15, 50), 200 * rng.int(10, 40)] as const;
  const [back, moved] = [200 * rng.int(2, 6), 200 * rng.int(4, 12)];
  const ohs = wages.map((w) => (w * oh) / 100) as [number, number, number];
  const costA = old[0] + mat[0] - back + wages[0] + ohs[0];
  const costB = old[1] + mat[1] - moved + wages[1] + ohs[1];
  const wip = mat[2] + moved + wages[2] + ohs[2];
  const factor = ((100 + admin) * (100 + profit)) / 10_000;
  const [invA, invB] = [costA, costB].map((x) => Math.round(x * factor * 100) / 100) as [number, number];
  if (!clean(...ohs, costA, costB, wip, invA, invB) || mat[0] <= back + 1000 || mat[1] <= moved + 1000 || costA === costB) return null;
  const sum = (xs: readonly number[]) => xs.reduce((t, x) => t + x, 0);

  const checkpoints: Checkpoint[] = [
    { id: 'costA', label: `Works cost of Job ${a}`, unit: 'rupees', value: costA, tolerance: 1, look: 'Cost brought forward, material less the return, wages, and overheads on the wages of the month only.' },
    { id: 'costB', label: `Works cost of Job ${b}`, unit: 'rupees', value: costB, tolerance: 1, look: 'Take off the material that was moved to the third job.' },
    { id: 'wip', label: 'Closing work in progress', unit: 'rupees', value: wip, tolerance: 1, look: `Only Job ${c} is still open. It bears the material moved to it.` },
    { id: 'invA', label: `Invoice price of Job ${a}`, unit: 'rupees', value: invA, tolerance: 1, look: `Add ${admin}% of works cost, and then ${profit}% of the total.`, fromOwn: (own) => (own.costA ?? 0) * factor },
    { id: 'invB', label: `Invoice price of Job ${b}`, unit: 'rupees', value: invB, tolerance: 1, look: `Add ${admin}% of works cost, and then ${profit}% of the total.`, fromOwn: (own) => (own.costB ?? 0) * factor },
  ];
  const line = (label: string, xs: readonly number[], minus = false) => [label, ...xs.map((x) => (x === 0 ? '—' : minus ? `(${num(x)})` : num(x)))];
  return {
    prompt: {
      text: `${firm} uses job costing. The records of ${month} for its three jobs are given below. Works overheads are charged at ${oh}% of direct wages. During the month, material of ${inr(back)} was returned from Job ${a} to the store, and material of ${inr(moved)} issued for Job ${b} was moved to Job ${c}. Jobs ${a} and ${b} were finished in the month. The firm adds ${admin}% of works cost for office and selling overheads, and invoices the customer at total cost plus ${profit}% of it.\n\n(a) Prepare a statement of the works cost of the three jobs.\n(b) Prepare the Work in Progress Control Account.\n(c) Work out the invoice price of the finished jobs.`,
      tables: [
        {
          head: ['Particulars', `Job ${a}`, `Job ${b}`, `Job ${c}`],
          rows: [
            ['Cost brought forward', inr(old[0]), inr(old[1]), 'Nil'],
            ['Material issued in the month', ...mat.map(inr)],
            ['Direct wages of the month', ...wages.map(inr)],
          ],
        },
      ],
    },
    conventions: ['The cost brought forward includes works overheads.', 'The material issued is stated before the return and the transfer.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of works cost**',
        tables: [
          {
            head: ['Particulars ₹', `Job ${a}`, `Job ${b}`, `Job ${c}`],
            rows: [
              line('Brought forward', [old[0], old[1], 0]),
              line('Material issued', mat),
              line('Returned to the store', [back, 0, 0], true),
              ['Moved between jobs', '—', `(${num(moved)})`, num(moved)],
              line('Direct wages', wages),
              line(`Works overheads, ${oh}% of wages`, ohs),
              ['**Works cost**', `**${num(costA)}**`, `**${num(costB)}**`, `**${num(wip)}**`],
              ['Position at the month end', 'Finished', 'Finished', 'In progress'],
            ],
          },
        ],
      },
      {
        text: '**(b) Ledger**',
        tables: [
          account('Work in Progress Control Account', ['₹'], [
            ['To Balance b/d', sum(old)],
            ['To Stores (material issued)', sum(mat)],
            ['To Wages', sum(wages)],
            ['To Works overheads', sum(ohs)],
          ], [
            ['By Stores (material returned)', back],
            [`By Finished Goods: Job ${a}`, costA],
            [`By Finished Goods: Job ${b}`, costB],
            [`By Balance c/d: Job ${c}`, wip],
          ]),
        ],
      },
      {
        text: '**(c) Invoice price**',
        tables: [
          {
            head: ['Particulars ₹', `Job ${a}`, `Job ${b}`],
            rows: [
              ['Works cost', num(costA), num(costB)],
              [`Office and selling overheads, ${admin}%`, ...[costA, costB].map((x) => money2((x * admin) / 100))],
              ['**Total cost**', ...[costA, costB].map((x) => `**${money2((x * (100 + admin)) / 100)}**`)],
              [`Profit, ${profit}% of total cost`, money2(invA - (costA * (100 + admin)) / 100), money2(invB - (costB * (100 + admin)) / 100)],
              ['**Invoice price**', `**${num(invA)}**`, `**${num(invB)}**`],
            ],
          },
        ],
      },
    ],
    guide: [
      step(1, `Return taken off Job ${a} and transfer taken off Job ${b} and added to Job ${c}`),
      step(1, `Overheads at ${oh}% on the wages of the month, not on the cost brought forward`),
      step(1, `Works cost of the finished jobs, ${inr(costA)} and ${inr(costB)}`),
      step(1, 'Debit side of the account: balance, material, wages and overheads'),
      step(1, `Credit side: the return, the finished jobs and closing work in progress of ${inr(wip)}`),
      step(0.5, 'Account balanced, with no entry for the transfer between jobs'),
      step(1, `Office and selling overheads added, then the profit on total cost`),
      step(0.5, `Invoice prices of ${inr(invA)} and ${inr(invB)}`),
    ],
    watch: [
      'A transfer between two open jobs changes their cost sheets but not the control account. The material never left work in progress.',
      'The cost brought forward already holds overheads. Charge them on the wages of the month only.',
      'The closing balance of the account must equal the cost sheet of the job that is still open.',
    ],
  };
}

/** Money of a statement: paise are shown only where there are any. */
const money2 = (x: number): string => {
  const y = Math.round(x * 100) / 100;
  return Number.isInteger(y) ? num(y) : y.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const get = (re: RegExp) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
  const rate = get(/charged at (\d+)% of direct/) / 100;
  const month = (col: number) => figure(s, 'Material issued in the month', col) + figure(s, 'Direct wages of the month', col) * (1 + rate);
  const [back, moved] = [get(/material of ₹ ([\d,]+) was returned/), get(/material of ₹ ([\d,]+) issued/)];
  const costA = figure(s, 'Cost brought forward', 1) + month(1) - back;
  const costB = figure(s, 'Cost brought forward', 2) + month(2) - moved;
  const invoice = (x: number) => Math.round(x * (1 + get(/adds (\d+)% of works/) / 100) * (1 + get(/cost plus (\d+)%/) / 100) * 100) / 100;
  return agrees(s, { costA, costB, wip: month(3) + moved, invA: invoice(costA), invB: invoice(costB) });
}

export const jobsAccountUnit = unitOf(3, 'Three jobs, work in progress and invoices', 'Works cost of each job, the Work in Progress Control Account and the invoice prices', { build, verify });
