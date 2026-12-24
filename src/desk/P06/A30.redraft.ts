/** A30.d1: a trial balance that agrees and is wrong: redraft it, explain it, and read the profit from it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { money, pickTrader, statement } from './A29.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

type Line = readonly [string, number, 'Dr.' | 'Cr.', string];

function build(rng: Rng): DeskSheet | null {
  const [closing, drawn, owed] = [rng.step(24_000, 50_000, 1000), rng.step(8000, 18_000, 1000), rng.step(2000, 6000, 500)];
  const opening = 2 * (closing + drawn - owed);
  const [cost, debtors, plant, office, bank, interest, creditors] = [rng.step(3_00_000, 5_00_000, 5000), rng.step(50_000, 90_000, 1000), rng.step(80_000, 1_60_000, 5000), rng.step(30_000, 60_000, 1000), rng.step(12_000, 40_000, 500), rng.step(1500, 4500, 500), rng.step(30_000, 60_000, 1000)];
  const sales = cost + rng.step(90_000, 1_60_000, 5000);
  const right = cost + closing + debtors + plant + office + bank + drawn;
  const capital = right - creditors - sales - owed - interest;
  const draft = cost + opening + debtors + plant + office + bank + owed;
  if (capital < 60_000 || draft !== closing + drawn + creditors + sales + capital + interest) return null;
  const [gross, net] = [sales - cost, sales - cost + interest - office];
  const last = capital + net - drawn;
  if (net < 20_000 || new Set([right, gross, net, last, draft]).size < 5) return null;
  const firm = pickTrader(rng);
  const lines: Line[] = [
    ['Cost of Goods Sold', cost, 'Dr.', 'Expense'], ['Closing Stock', closing, 'Dr.', 'Asset; was in the wrong column'], ['Debtors', debtors, 'Dr.', 'Asset'], ['Cash at Bank', bank, 'Dr.', 'Asset'], ['Machinery', plant, 'Dr.', 'Asset'],
    ['Office Expenses', office, 'Dr.', 'Expense'], ['Drawings', drawn, 'Dr.', 'Reduces capital; was in the wrong column'], ['Rent Payable', owed, 'Cr.', 'Liability; was in the wrong column'], ['Interest Received', interest, 'Cr.', 'Income'],
    ['Creditors', creditors, 'Cr.', 'Liability'], ['Sales', sales, 'Cr.', 'Income'], ['Capital', capital, 'Cr.', 'Owner’s claim'],
  ];
  const wrong = new Set(['Closing Stock', 'Drawings', 'Rent Payable']);
  const printed = rng.shuffle([...lines.map(([l, x, s]) => [l, num(x), (s === 'Dr.') !== wrong.has(l)] as const), ['Opening Stock', num(opening), true] as const]);
  return {
    prompt: {
      text: `A trainee has drawn up the trial balance of ${firm} on 31 March 2026. The two columns agree. The firm keeps a Cost of Goods Sold Account, to which the opening stock was transferred.\n\nRedraft the trial balance, with a remark for each line. Explain why the draft agreed although it was wrong. Then find the gross profit, the net profit and the capital on 31 March 2026.`,
      tables: [{ head: ['Account', 'Dr. ₹', 'Cr. ₹'], rows: [...printed.map(([l, x, d]) => [l, d ? x : '—', d ? '—' : x]), ['**Total**', `**${num(draft)}**`, `**${num(draft)}**`]] }],
    },
    conventions: ['No adjustments are needed at the year end.'],
    checkpoints: [
      money('total', 'Total of the correct trial balance', right, 'Four lines need attention: one has no place here, and three are in the wrong column.'),
      money('gross', 'Gross profit', gross, 'The cost of the goods sold is already in one figure.'),
      money('net', 'Net profit', net, 'One income and one expense remain.', (o) => (o.gross ?? 0) + interest - office),
      money('capital', 'Capital on 31 March 2026', last, 'Profit raises it. What lowers it?', (o) => capital + (o.net ?? 0) - drawn),
    ],
    answer: [
      {
        text: '**1. Redrafted trial balance**',
        tables: [
          {
            caption: `Trial balance of ${firm} on 31 March 2026`,
            head: ['Account', 'Dr. ₹', 'Cr. ₹', 'Remark'],
            rows: [...lines.map(([l, x, s, why]) => [l, s === 'Dr.' ? num(x) : '', s === 'Cr.' ? num(x) : '', why]), ['**Total**', `**${num(right)}**`, `**${num(right)}**`, '']],
          },
        ],
      },
      {
        text: [
          '**2. Why the draft agreed**',
          `- Opening Stock of ${inr(opening)} is a part of Cost of Goods Sold. It made the debit column too long.`,
          `- Closing Stock and Drawings, together ${inr(closing + drawn)}, stood in the credit column. Each moves the difference by twice its amount.`,
          `- Rent Payable of ${inr(owed)} stood in the debit column.`,
          `- Together: ${inr(opening)} = 2 × (${inr(closing + drawn)} − ${inr(owed)}). The errors hide each other.`,
        ].join('\n'),
      },
      {
        text: '**3. Profit and capital**',
        tables: [
          statement('Results of the year', [
            ['Sales', sales], ['Less: cost of goods sold', -cost], ['**Gross profit**', gross], ['Add: interest received', interest], ['Less: office expenses', -office], ['**Net profit**', net],
            ['Add: capital in the trial balance', capital], ['Less: drawings', -drawn], ['**Capital on 31 March 2026**', last],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Opening Stock of ${inr(opening)} left out, with the reason`),
      step(1, `Closing Stock of ${inr(closing)} moved to the debit column as an asset`),
      step(1, `Drawings of ${inr(drawn)} and Rent Payable of ${inr(owed)} moved to their columns`),
      step(1, `Both columns redrafted with the total of ${inr(right)}`),
      step(1, 'Explanation that errors of equal effect cancel out'),
      step(1, `Gross profit of ${inr(gross)} and net profit of ${inr(net)}`),
      step(1, `Capital of ${inr(last)} on 31 March 2026`),
    ],
    watch: ['Do not stop when the columns agree. Ask what each line is.', 'With a Cost of Goods Sold Account, the closing stock does not go into the calculation of gross profit again.', 'Drawings reduce capital. They are not an expense.'],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const v = (l: string) => { const r = rows.find((x) => x[0] === l); return Number(((r?.[1] === '—' ? r[2] : r?.[1]) ?? 'NaN').replace(/,/g, '')); };
  const credits = v('Creditors') + v('Sales') + v('Capital') + v('Rent Payable') + v('Interest Received');
  const gross = v('Sales') - v('Cost of Goods Sold');
  const net = gross - v('Office Expenses') + v('Interest Received');
  const assets = v('Closing Stock') + v('Debtors') + v('Cash at Bank') + v('Machinery') - v('Creditors') - v('Rent Payable');
  return agrees(s, { total: credits, gross, net, capital: assets });
}

export const redraftUnit = unitsFor('A30')(1, 'A trial balance that agrees and is wrong', 'Redrafted trial balance with remarks, the reason, and the profit', { build, verify });
