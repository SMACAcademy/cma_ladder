/** A31.d4: an analytical petty cash book on the imprest system, its postings and the cheque for a new float. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, line, listed, money, pickPeople, pickTrader } from './A29.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const COLUMNS = ['Travelling', 'Postage', 'Stationery', 'Repairs', 'Ledger accounts'] as const;
type Column = (typeof COLUMNS)[number];
/** Words of the voucher, and the column where they belong. */
const VOUCHERS: readonly (readonly [string, Column, number, number])[] = [
  ['Bus fares of the messenger', 'Travelling', 80, 300],
  ['Taxi to a customer', 'Travelling', 200, 600],
  ['Stamps', 'Postage', 100, 400],
  ['Courier for samples', 'Postage', 150, 500],
  ['Pens and files', 'Stationery', 100, 450],
  ['Printer paper', 'Stationery', 250, 700],
  ['Mending an office chair', 'Repairs', 200, 700],
  ['New lock for the store door', 'Repairs', 150, 500],
];

function build(rng: Rng): DeskSheet | null {
  const [supplier, owner] = pickPeople(rng, 2) as [string, string];
  const list = VOUCHERS.map(([text, col, lo, hi]) => ({ text, col, x: rng.step(lo, hi, 10) }));
  const [bill, gift] = [rng.step(400, 1200, 50), rng.step(200, 800, 50)];
  const vouchers = [...list, { text: `Small bill of ${supplier}, a supplier`, col: 'Ledger accounts' as Column, x: bill }, { text: `Private parcel of ${owner}, the owner`, col: 'Ledger accounts' as Column, x: gift }];
  const order = rng.shuffle(vouchers).map((v, k) => ({ ...v, day: `${2 + 3 * k} March` }));
  const of = (c: Column) => order.filter((v) => v.col === c).reduce((s, v) => s + v.x, 0);
  const total = order.reduce((s, v) => s + v.x, 0);
  const float = Math.ceil((total + 300) / 500) * 500;
  const left = float - total;
  const next = float + rng.pick([1000, 1500, 2000]);
  const sums = COLUMNS.map(of);
  if (new Set([...sums, left, next - left, total]).size < COLUMNS.length + 3) return null;
  const firm = pickTrader(rng);
  const [travel, post, stat, repair, ledger] = sums as [number, number, number, number, number];
  return {
    prompt: {
      text: `The petty cashier of ${firm} works on the imprest system. On 1 March 2026 there was a float of ${inr(float)}. The payments of March are listed below.\n\nEnter them in an analytical petty cash book with columns for travelling, postage, stationery, repairs and ledger accounts. Balance it on 31 March. State the postings to the ledger, and the cheque needed on 1 April if the float is raised to ${inr(next)}.`,
      tables: [listed(['Date', 'Payment'], order.map((v) => [v.day, `${v.text}, ${inr(v.x)}`] as const))],
    },
    conventions: ['Payments that belong to a person or to the owner go to the column for ledger accounts.'],
    checkpoints: [
      money('travel', 'Total of the travelling column', travel, 'Two payments belong here.'),
      money('ledger', 'Total of the column for ledger accounts', ledger, 'One is for a supplier and one is private.'),
      money('total', 'Total payments of March', total, 'All five columns together.', (o) => (o.travel ?? 0) + (o.ledger ?? 0) + post + stat + repair),
      money('left', 'Cash left on 31 March', left, 'The float less the payments.', (o) => float - (o.total ?? 0)),
      money('cheque', 'Cheque on 1 April', next - left, 'It must bring the box up to the new float.', (o) => next - (o.left ?? 0)),
    ],
    answer: [
      {
        text: `**1. Petty cash book of ${firm}, March 2026**\n\nReceived: float brought forward on 1 March, ${inr(float)}.`,
        tables: [
          {
            caption: 'Payments (₹)',
            head: ['Date and particulars', 'Total', ...COLUMNS],
            rows: [
              ...order.map((v) => [`${v.day} By ${v.text.charAt(0).toLowerCase()}${v.text.slice(1)}`, num(v.x), ...COLUMNS.map((c) => (c === v.col ? num(v.x) : ''))]),
              ['**Total payments**', `**${num(total)}**`, ...sums.map((x) => `**${num(x)}**`)],
              ['31 March By Balance c/d', num(left), ...COLUMNS.map(() => '')],
              ['**Total, equal to the float**', `**${num(float)}**`, ...COLUMNS.map(() => '')],
            ],
          },
        ],
      },
      {
        text: [
          '**2. Postings**',
          `- Debit Travelling ${inr(travel)}, Postage ${inr(post)}, Stationery ${inr(stat)} and Repairs ${inr(repair)}, each with the total of its column.`,
          `- Debit ${supplier} with ${inr(bill)} and Drawings with ${inr(gift)}, one by one from the column for ledger accounts.`,
          `- Credit Petty Cash with ${inr(total)}.`,
          '',
          `**3. Cheque on 1 April:** ${inr(next)} − ${inr(left)} = ${inr(next - left)}. It refunds the payments of ${inr(total)} and adds the rise of ${inr(next - float)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Form of the book: one total column and five analysis columns'),
      step(1, 'Each payment entered twice across, in the total and in its own column'),
      step(1, `Columns added, with travelling at ${inr(travel)}`),
      step(1, `Total payments of ${inr(total)}, equal to the five columns together`),
      step(1, `Balance of ${inr(left)} carried down`),
      step(1, `Postings, with ${supplier} and Drawings debited by name`),
      step(1, `Cheque of ${inr(next - left)} on 1 April`),
    ],
    watch: [
      'Compare the total column with the five columns before you balance the book.',
      `A payment to ${supplier} is no expense. It reduces a debt.`,
      'The private payment is refunded too. Only the account debited is different.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const amount = (re: RegExp) => rows.filter((r) => re.test(r[1] ?? '')).reduce((a, r) => a + (line(s, r[0] ?? '')[0] ?? NaN), 0);
  const total = amount(/./);
  const left = grab(s, /a float of ₹ ([\d,]+)/) - total;
  return rows.length === 10 && agrees(s, { travel: amount(/Bus|Taxi/), ledger: amount(/a supplier|the owner/), total, left, cheque: grab(s, /raised to ₹ ([\d,]+)/) - left });
}

export const pettyUnit = unitsFor('A31')(4, 'Analytical petty cash book', 'Petty cash book on the imprest system, postings and the next cheque', { build, verify });
