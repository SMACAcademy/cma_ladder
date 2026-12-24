/** A29.d1: one account for a whole factory project: sort the payments, find the cost of each asset and the charge of the year. */
import type { Rng } from '@/generators/rng';
import { table } from '@/content/rich';
import type { DeskSheet } from '../types';
import { firstDay, grab, line, listed, money, statement } from './A29.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const FIRMS = ['Amudha Industries Ltd', 'Gomti Tools Ltd', 'Kalindi Mills Ltd', 'Mandovi Foods Ltd', 'Pranav Castings Ltd'] as const;

function build(rng: Rng): DeskSheet | null {
  const months = rng.pick([3, 4, 6, 8, 9]);
  const [land, duty] = [rng.step(15_00_000, 30_00_000, 1_00_000), rng.step(90_000, 2_00_000, 5000)];
  const [works, fee, huts, back] = [rng.step(20_00_000, 40_00_000, 50_000), rng.step(60_000, 1_40_000, 5000), rng.step(50_000, 1_00_000, 5000), rng.step(10_000, 30_000, 5000)];
  const [price, fixing, test, samples] = [rng.step(12_00_000, 24_00_000, 50_000), rng.step(40_000, 90_000, 5000), rng.step(20_000, 45_000, 5000), rng.step(5000, 15_000, 5000)];
  const [moving, course, campaign, stock] = [rng.step(40_000, 90_000, 5000), rng.step(25_000, 60_000, 5000), rng.step(1_00_000, 2_50_000, 10_000), rng.step(1_50_000, 3_00_000, 10_000)];
  const rate = rng.pick([10, 15]);
  const [plot, building, machines] = [land + duty, works + fee + huts - back, price + fixing + test - samples];
  const expenses = moving + course + campaign;
  const [wear, use] = [(building * 5 * months) / 1200, (machines * rate * months) / 1200];
  const charge = expenses + wear + use;
  const kept = plot + building + machines - wear - use;
  const total = plot + building + machines + expenses + stock;
  if (!clean(wear, use) || !Number.isInteger(wear) || !Number.isInteger(use) || new Set([building, machines, expenses, charge, kept]).size < 5) return null;
  const firm = rng.pick(FIRMS);
  const rows: [string, number][] = [
    ['Price of the land', land], ['Stamp duty on the land', duty], ['Contractor for the building', works], ['Fee of the architect', fee], ['Huts for storing cement on the site', huts], ['Machinery', price], ['Freight and installation of the machinery', fixing],
    ['Material used in the test run', test], ['Moving old machines from the first factory', moving], ['Course for the workers', course], ['Opening campaign in newspapers', campaign], ['Raw material, all still in store', stock],
  ];
  return {
    prompt: {
      text: `${firm} built a second factory in the year to 31 March 2026. Building and machinery were ready for use on ${firstDay(months, 2025)}. The accountant debited every payment to one Factory Project Account. Two receipts were credited to it: ${inr(back)} for the huts, which were sold after the work, and ${inr(samples)} for samples made in the test run.\n\nDivide the balance of the account among land, building, machinery, stock and expenses. Give the reason for each treatment that could be doubted. Find the amount charged to profit for the year, and the carrying amount of the three assets on 31 March 2026.`,
      tables: [listed(['Payment', 'Amount'], rows.map(([l, x]) => [l, inr(x)]))],
    },
    conventions: [`The company follows AS 10 and AS 26. Straight-line depreciation by months: building 5% a year, machinery ${rate}% a year, both on cost without residual value.`],
    checkpoints: [
      money('building', 'Cost of the building', building, 'What did the site need, and what came back?'),
      money('machines', 'Cost of the machinery', machines, 'A test run belongs to making a machine ready.'),
      money('expenses', 'Payments charged as expenses at once', expenses, 'Three payments left no asset that the company controls.'),
      money('charge', 'Total charge to the profit of the year', charge, 'Add the depreciation of two assets for the months of use.', (o) => (o.expenses ?? 0) + ((o.building ?? 0) * 5 * months) / 1200 + ((o.machines ?? 0) * rate * months) / 1200),
      money('kept', 'Carrying amount of the three assets on 31 March 2026', kept, 'Land is not depreciated here.', (o) => plot + (o.building ?? 0) * (1 - (5 * months) / 1200) + (o.machines ?? 0) * (1 - (rate * months) / 1200)),
    ],
    answer: [
      {
        text: '**1. Division of the Factory Project Account**',
        tables: [
          table(['Item', 'Land ₹', 'Building ₹', 'Machinery ₹', 'Expense ₹'], [
            ['Price of the land', num(land), '', '', ''],
            ['Stamp duty', num(duty), '', '', ''],
            ['Contractor', '', num(works), '', ''],
            ['Architect', '', num(fee), '', ''],
            [`Huts (${num(huts)} − ${num(back)})`, '', num(huts - back), '', ''],
            ['Machinery', '', '', num(price), ''],
            ['Freight and installation', '', '', num(fixing), ''],
            [`Test run (${num(test)} − ${num(samples)})`, '', '', num(test - samples), ''],
            ['Moving old machines', '', '', '', num(moving)],
            ['Course for the workers', '', '', '', num(course)],
            ['Opening campaign', '', '', '', num(campaign)],
            ['**Total**', `**${num(plot)}**`, `**${num(building)}**`, `**${num(machines)}**`, `**${num(expenses)}**`],
          ]),
        ],
      },
      { text: `The raw material of ${inr(stock)} is stock. Check: ${num(plot)} + ${num(building)} + ${num(machines)} + ${num(expenses)} + ${num(stock)} = ${inr(total)}, the balance of the project account.` },
      {
        text: [
          '**2. Reasons**',
          '- **Stamp duty** has to be paid to get the land. It belongs to the cost of the land.',
          '- **Huts** were needed to put up the building. What they brought on sale is deducted.',
          '- **Test run:** AS 10 counts testing as part of the cost, after deducting what the samples brought.',
          '- **Moving old machines** gives no new asset. AS 10 leaves out the cost of relocating operations.',
          '- **Course and campaign:** the company controls no asset that comes from them. AS 10 and AS 26 make them expenses, although they may help for years.',
        ].join('\n'),
      },
      {
        text: '**3. Charge of the year and carrying amount**',
        tables: [
          statement('Charge to profit', [['Expenses at once', expenses], [`Depreciation of the building: ${num(building)} × 5% × ${months}/12`, wear], [`Depreciation of the machinery: ${num(machines)} × ${rate}% × ${months}/12`, use], ['**Total charge**', charge]]),
          statement('Assets on 31 March 2026', [['Land', plot], ['Building', building - wear], ['Machinery', machines - use], ['**Carrying amount**', kept]]),
        ],
      },
    ],
    guide: [
      step(1, `Land at ${inr(plot)}, with the stamp duty`),
      step(1, `Building at ${inr(building)}, with the fee and the net cost of the huts`),
      step(1, `Machinery at ${inr(machines)}, with the net cost of the test run`),
      step(1, `Expenses of ${inr(expenses)}, and raw material shown as stock`),
      step(1, 'Reasons for the doubtful items that name the asset, or say why there is none'),
      step(1, `Depreciation of ${inr(wear)} and ${inr(use)} for ${months} months`),
      step(1, `Charge of ${inr(charge)} and carrying amount of ${inr(kept)}`),
    ],
    watch: ['Do not judge by the size of a payment or by how long it may help. Look for an asset that the company controls.', 'Deduct both receipts where they belong. They are not other income.', 'Raw material in store is neither a fixed asset nor an expense of this year.', 'Depreciation begins when the asset is ready for use, and not with the first payment.'],
  };
}

const ROWS = { land: 'Price of the land', works: 'Contractor for the building', fee: 'Fee of the architect', huts: 'Huts for storing cement on the site', price: 'Machinery', fixing: 'Freight and installation of the machinery', test: 'Material used in the test run' } as const;

function verify(s: DeskSheet): boolean {
  const v = (l: string) => line(s, l)[0] as number;
  const back = grab(s, /: ₹ ([\d,]+) for the huts/);
  const samples = grab(s, /and ₹ ([\d,]+) for samples/);
  const months = [3, 4, 6, 8, 9].find((m) => s.prompt.text.includes(`on ${firstDay(m, 2025)}`)) as number;
  const rate = Number(/machinery (\d+)% a year/.exec(s.conventions.join(' '))?.[1]);
  const building = v(ROWS.works) + v(ROWS.fee) + v(ROWS.huts) - back;
  const machines = v(ROWS.price) + v(ROWS.fixing) + v(ROWS.test) - samples;
  const all = (s.prompt.tables?.[0]?.rows ?? []).reduce((a, r) => a + v(r[0] ?? ''), 0) - back - samples;
  const expenses = v('Moving old machines from the first factory') + v('Course for the workers') + v('Opening campaign in newspapers');
  const charge = expenses + (((building * 5) / 100 + (machines * rate) / 100) / 12) * months;
  // What was paid, less the stock and the charge, is what stands in the books.
  const kept = all - v('Raw material, all still in store') - charge;
  return agrees(s, { building, machines, expenses, charge, kept });
}

export const projectUnit = unitsFor('A29')(1, 'One account for a whole factory', 'Cost of land, building and machinery, reasons, and the charge of the year', { build, verify });
