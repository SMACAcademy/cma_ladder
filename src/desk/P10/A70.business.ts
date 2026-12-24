/** A70.d2: a business paid for with a cheque and debentures, and a bank loan with debentures as collateral security. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, money, note, pickCompany } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const SELLERS = ['Ashwin & Sons', 'Meenakshi Brothers', 'Rukmini & Co.', 'Tarun Associates'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const seller = rng.pick(SELLERS);
  const k = 10_000;
  const [plant, building, stock, debtors, creditors] = [k * rng.int(20, 45), k * rng.int(25, 60), k * rng.int(8, 20), k * rng.int(6, 16), k * rng.int(5, 18)];
  const net = plant + building + stock + debtors - creditors;
  const p = rng.pick([-10, -4, 5, 20, 25]);
  const n = rng.step(5000, 12_000, 100);
  const inDebentures = n * (100 + p);
  const cheque = k * rng.int(5, 25);
  const price = inDebentures + cheque;
  const gap = price - net;
  const pledged = 50_000 * rng.int(8, 20);
  const loan = (pledged * rng.pick([75, 80])) / 100;
  const r = rng.pick([9, 10, 11, 12]);
  if (!clean(loan) || Math.abs(gap) < 15_000 || Math.abs(gap) > 1_50_000 || price % 1000 !== 0) return null;
  const name = `${r}% Debentures`;
  const diff = n * Math.abs(p);
  const goodwill = gap > 0;
  return {
    prompt: {
      text: `${who} took over the business of ${seller} at the values shown, for a price of ${inr(price)}. It paid ${inr(cheque)} by cheque. The rest was settled in ${name} of ₹ 100 each at ${p < 0 ? 'a discount' : 'a premium'} of ${Math.abs(p)}%, redeemable at par. In the same month it borrowed ${inr(loan)} from a bank and gave the bank ${name} of ${inr(pledged)} as collateral security. The company records such debentures in its books.\n\nGive the journal entries of ${who}, and prepare its note on long-term borrowings as it stands after these events.`,
      tables: [given([['Building', building], ['Plant', plant], ['Stock', stock], ['Debtors', debtors], ['Creditors', creditors]], ['Taken over', '₹'])],
    },
    conventions: ['The company had no other borrowings. No part of these is due within twelve months.'],
    checkpoints: [
      money('gap', 'Difference between the price and the net assets', Math.abs(gap), 'Assets less creditors, against what the seller gets.'),
      { id: 'n', label: 'Debentures issued to the seller (number)', unit: 'plain', value: n, tolerance: 0.4, look: 'The sum left after the cheque, divided by what one debenture settles.' },
      money('diff', p < 0 ? 'Discount on issue of debentures' : 'Securities premium', diff, 'For each debenture, the issue price against ₹ 100.', (o) => (o.n ?? 0) * Math.abs(p)),
      money('debt', 'Total of long-term borrowings', n * 100 + loan, 'Count only what the company has to pay back.', (o) => (o.n ?? 0) * 100 + loan),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. Net assets: ${inr(building)} + ${inr(plant)} + ${inr(stock)} + ${inr(debtors)} − ${inr(creditors)} = ${inr(net)}.`,
          `2. ${goodwill ? 'Goodwill' : 'Capital Reserve'}: the price of ${inr(price)} is ${goodwill ? 'above' : 'below'} this by ${inr(Math.abs(gap))}.`,
          `3. Debentures: (${inr(price)} − ${inr(cheque)}) ÷ ${inr(100 + p)} = ${num(n)}, with a face value of ${inr(n * 100)}.`,
          `4. ${p < 0 ? 'Discount' : 'Premium'}: ${num(n)} × ${inr(Math.abs(p))} = ${inr(diff)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            {
              dr: [['Building', building], ['Plant', plant], ['Stock', stock], ['Debtors', debtors], ['Goodwill', Math.max(0, gap)]],
              cr: [['Creditors', creditors], ['Capital Reserve', Math.max(0, -gap)], [seller, price]],
              being: 'assets and creditors of the business taken over',
            },
            {
              dr: [[seller, price], ['Discount on Issue of Debentures', p < 0 ? diff : 0]],
              cr: [['Bank', cheque], [name, n * 100], ['Securities Premium', p > 0 ? diff : 0]],
              being: `price settled by a cheque and ${num(n)} debentures at ${inr(100 + p)}`,
            },
            { dr: [['Bank', loan]], cr: [['Bank Loan', loan]], being: 'loan received from the bank' },
            { dr: [['Debenture Suspense', pledged]], cr: [[name, pledged]], being: 'debentures given to the bank as collateral security' },
          ]),
        ],
      },
      {
        text: '**Note to the Balance Sheet**',
        tables: [
          note(1, 'Long-term borrowings', [
            [`${name}: ${num(n)} of ₹ 100 each`, n * 100],
            [`${name} given to the bank as collateral security`, pledged],
            ['Less: Debenture Suspense', -pledged],
            ['Bank loan, secured by these debentures', loan],
            ['**Total**', n * 100 + loan],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Net assets of ${inr(net)} compared with the price: ${goodwill ? 'Goodwill' : 'Capital Reserve'} of ${inr(Math.abs(gap))}`),
      step(1, 'Entry for the business taken over, with the creditors'),
      step(1, `Number of debentures found from the issue price: ${num(n)}`),
      step(1, `Entry for the settlement, with a ${p < 0 ? 'discount' : 'premium'} of ${inr(diff)}`),
      step(0.5, 'Entry for the bank loan'),
      step(1, 'Entry for the collateral security through Debenture Suspense'),
      step(1, `Note with the suspense deducted, and borrowings of ${inr(n * 100 + loan)}`),
      step(0.5, 'Loan shown as secured by debentures'),
    ],
    watch: [
      'Divide by the issue price, not by the face value.',
      'The debentures given to the bank are not a second debt. The loan is the debt.',
      `The ${p < 0 ? 'discount is a cost of the debentures and never a part of goodwill' : 'premium goes to Securities Premium and does not lower the price of the business'}.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (label: string) => Number((s.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1] ?? 'NaN').replace(/,/g, ''));
  const [price, cheque, p, loan] = [/price of ₹ ([\d,]+)/, /paid ₹ ([\d,]+)/, /(?:discount|premium) of (\d+)%/, /borrowed ₹ ([\d,]+)/].map((re) => grab(s, re)) as [number, number, number, number];
  const at = s.prompt.text.includes('at a discount') ? 100 - p : 100 + p;
  const n = (price - cheque) / at;
  const net = cell('Building') + cell('Plant') + cell('Stock') + cell('Debtors') - cell('Creditors');
  return agrees(s, { gap: Math.abs(price - net), n, diff: Math.abs(price - cheque - n * 100), debt: n * 100 + loan });
}

export const businessUnit = unitsFor('A70')(2, 'A business paid for in debentures, and collateral', 'Journal entries and the note on borrowings', { build, verify });
