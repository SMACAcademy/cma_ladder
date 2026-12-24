/** A57.d1 and A57.d3: the buyer's ledger with a cash price that is not stated, and the interest suspense method. */
import type { Rng } from '@/generators/rng';
import { pickEqualPlan, pickPlan } from '@/generators/A/A57.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { inText, journal } from './A60.kit';
import { ENDS, YEARS, accountName, extract, pickBuyer, pickGoods, pickSeller, the, yearly } from './A57.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A57');
const PAID = ['On delivery, 1 April 2023', 'Instalment on 31 March 2024', 'Instalment on 31 March 2025', 'Instalment on 31 March 2026'] as const;
const INTEREST_NOTE = 'Interest is worked at the end of each year on the cash price still owed.';

// ---------------------------------------------------------------- d1: credit purchase method

function buildLedger(rng: Rng): DeskSheet | null {
  const p = pickPlan(rng, 3, [8, 10, 12]);
  const d = rng.pick([10, 20]);
  const wear = [0, 1, 2].map((i) => (p.cash * d * (100 - d) ** i) / 100 ** (i + 1)) as [number, number, number];
  const left = [0, 1, 2].map((i) => (p.cash * (100 - d) ** (i + 1)) / 100 ** (i + 1)) as [number, number, number];
  if (!clean(...wear, ...left)) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];
  const [a, b, c] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
  const [x, y, z] = p.pay as [number, number, number];
  const name = accountName(goods);
  const r = p.rate;

  const checkpoints: Checkpoint[] = [
    { id: 'cash', label: 'Cash price', unit: 'rupees', value: p.cash, tolerance: 1, look: 'Begin with the instalment of 31 March 2026. Add the down payment at the end.' },
    { id: 'interest', label: 'Interest for 2024-25', unit: 'rupees', value: b.interest, tolerance: 1, look: 'Only the cash price in the first instalment has reduced the debt.', fromOwn: (own) => ((((own.cash ?? 0) - p.down) * (100 + r)) / 100 - x) * (r / 100) },
    { id: 'owed', label: `Owed to the seller on ${ENDS[1]}`, unit: 'rupees', value: b.close, tolerance: 1, look: 'Opening balance and interest, less the instalment.', fromOwn: (own) => (((((own.cash ?? 0) - p.down) * (100 + r)) / 100 - x) * (100 + r)) / 100 - y },
    { id: 'asset', label: `${name} on ${ENDS[1]}, after depreciation`, unit: 'rupees', value: left[1], tolerance: 1, look: 'Two years of depreciation, each on what is left.', fromOwn: (own) => ((own.cash ?? 0) * (100 - d) ** 2) / 10_000 },
  ];

  return {
    prompt: {
      text: `On 1 April 2023 ${buyer} took ${goods} on hire purchase from ${seller}. The payments are given below. Interest is ${r}% a year. The cash price is not stated. ${buyer} depreciates ${the(goods)} at ${d}% a year on the reducing balance and closes its books on 31 March.\n\nWork out the cash price. Then prepare the ${name} Account and the account of ${seller} for the three years, and show how they appear in the Balance Sheet on ${ENDS[1]}.`,
      tables: [{ head: ['Payment', '₹'], rows: [p.down, x, y, z].map((v, i) => [PAID[i] ?? '', num(v)]) }],
    },
    conventions: [INTEREST_NOTE, `${buyer} uses the credit purchase method: the full cash price is recorded on delivery, and interest as it falls due.`],
    checkpoints,
    answer: [
      {
        text: [
          '**Cash price**',
          `1. Owed before the last instalment: ${inr(z)} × 100 ÷ ${100 + r} = ${inr(c.open)}.`,
          `2. Owed before the second: (${num(y)} + ${num(c.open)}) × 100 ÷ ${100 + r} = ${inr(b.open)}.`,
          `3. Owed before the first: (${num(x)} + ${num(b.open)}) × 100 ÷ ${100 + r} = ${inr(a.open)}.`,
          `4. Cash price: ${num(a.open)} + ${num(p.down)} = ${inr(p.cash)}.`,
        ].join('\n'),
        tables: [extract('Interest in each instalment', p.lines.map((l, i) => [ENDS[i] ?? '', l.open, l.interest, l.instalment, l.principal]), ['Owed before ₹', `Interest at ${r}% ₹`, 'Instalment ₹', 'Cash price paid ₹'])],
      },
      {
        text: '**Ledger of the buyer**',
        tables: [
          yearly(`${name} Account`, YEARS, [['To Balance b/d, 1 April', null, left[0], left[1]], [`To ${seller} A/c, 1 April`, p.cash, null, null]], [['By Depreciation A/c, 31 March', ...wear], ['By Balance c/d, 31 March', ...left]]),
          yearly(`${seller} Account`, YEARS, [['To Bank A/c, 1 April', p.down, null, null], ['To Bank A/c, 31 March', x, y, z], ['To Balance c/d, 31 March', a.close, b.close, null]], [['By Balance b/d, 1 April', null, a.close, b.close], [`By ${name} A/c, 1 April`, p.cash, null, null], ['By Interest A/c, 31 March', a.interest, b.interest, c.interest]]),
        ],
      },
      {
        text: `**Balance Sheet.** ${the(goods).replace('the', 'The')} stands among the fixed assets, although ownership has not passed. The debt is a liability.`,
        tables: [extract(`Balance Sheet on ${ENDS[1]} (extract)`, [['**Liabilities**', b.close], [`Owed to ${seller} on hire purchase`, b.close], ['**Assets**', left[1]], [`${name}, at cash price`, p.cash], ['Less: Depreciation to date', -(wear[0] + wear[1])]])],
      },
    ],
    guide: [
      step(1, `Interest taken out of the last two instalments: ${inr(b.open)} owed on 1 April 2024`),
      step(1, `Cash price of ${inr(p.cash)}, with the down payment added`),
      step(1, `Interest of ${inr(a.interest)}, ${inr(b.interest)} and ${inr(c.interest)}`),
      step(1, `${name} Account opened with the cash price, with depreciation on the reducing balance`),
      step(0.5, `${name} at ${inr(left[1])} on ${ENDS[1]}`),
      step(1, 'Seller’s account with down payment, interest and instalments on the right sides'),
      step(0.5, 'Seller’s account closed with nil after the last instalment'),
      step(1, `Balance Sheet with the asset and the debt of ${inr(b.close)}`),
    ],
    watch: [
      `Divide by ${100 + r}%. Do not take ${r}% off the instalment.`,
      'Interest is not part of the cost of the asset, so depreciation runs on the cash price.',
      'The balance owed holds cash price only. Do not show the instalments still to come.',
    ],
  };
}

function verifyLedger(s: DeskSheet): boolean {
  const pay = PAID.map((l) => figure(s, l)) as [number, number, number, number];
  const [r, d] = [...s.prompt.text.matchAll(/(\d+)% a year/g)].map((m) => Number(m[1]) / 100) as [number, number];
  const k = 1 + r;
  const cash = Math.round(pay[0] + pay[1] / k + pay[2] / k ** 2 + pay[3] / k ** 3);
  const second = (cash - pay[0]) * k - pay[1];
  return agrees(s, { cash, interest: second * r, owed: second * k - pay[2], asset: cash * (1 - d) ** 2 });
}

export const ledgerUnit = unitOf(1, 'Buyer’s ledger when the cash price is not stated', 'Cash price worked back, two accounts for three years and a Balance Sheet extract', { build: buildLedger, verify: verifyLedger });

// ---------------------------------------------------------------- d3: interest suspense

function buildSuspense(rng: Rng): DeskSheet | null {
  const p = pickEqualPlan(rng, 3);
  const d = rng.pick([10, 15, 20]);
  const wear = (p.cash * d) / 100;
  const hire = p.cash + p.interest;
  const [a, b, c] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
  const x = p.pay[0] as number;
  if (!clean(wear, a.interest, b.interest, c.interest) || p.cash % 100 !== 0) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];
  const name = accountName(goods);
  const gross = hire - p.down - x;
  const later = p.interest - a.interest;

  const checkpoints: Checkpoint[] = [
    { id: 'total', label: 'Total interest in the agreement', unit: 'rupees', value: p.interest, tolerance: 1, look: 'All payments, less the cash price.' },
    { id: 'first', label: 'Interest for 2023-24', unit: 'rupees', value: a.interest, tolerance: 1, look: 'No interest runs on the sum paid on delivery.' },
    { id: 'suspense', label: 'Interest Suspense balance on 31 March 2024', unit: 'rupees', value: later, tolerance: 1, look: 'What was put into the account, less what was moved out.', fromOwn: (own) => (own.total ?? 0) - (own.first ?? 0) },
    { id: 'net', label: 'Net debt to the seller in the Balance Sheet', unit: 'rupees', value: a.close, tolerance: 1, look: 'Instalments still to come, less the balance of Interest Suspense.', fromOwn: (own) => gross - (own.suspense ?? 0) },
  ];

  return {
    prompt: {
      text: `On 1 April 2023 ${buyer} took ${goods} on hire purchase from ${seller}. The cash price is ${inr(p.cash)}. ${inr(p.down)} was paid on delivery, and ${inr(x)} is payable on 31 March of each of the next three years. Interest is ${p.rate}% a year. The books are closed on 31 March.\n\nUnder the interest suspense method:\n(a) give the journal entries of ${buyer} for the year ended 31 March 2024, with narrations,\n(b) prepare the Interest Suspense Account for the three years, and\n(c) show the deal in the Balance Sheet on 31 March 2024.`,
    },
    conventions: [INTEREST_NOTE, `Depreciation is ${d}% a year on the cash price.`],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Hire purchase price: ${num(p.down)} + 3 × ${num(x)} = ${inr(hire)}. Total interest: ${num(hire)} − ${num(p.cash)} = ${inr(p.interest)}.`,
          `2. Interest for 2023-24: (${num(p.cash)} − ${num(p.down)}) × ${p.rate}% = ${inr(a.interest)}. Cash price then owed: ${inr(a.close)}.`,
          `3. Interest for 2024-25: ${num(b.open)} × ${p.rate}% = ${inr(b.interest)}. For 2025-26: ${num(c.open)} × ${p.rate}% = ${inr(c.interest)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          journal('Journal, year ended 31 March 2024', [
            { on: '1 April 2023', dr: [[name, p.cash], ['Interest Suspense', p.interest]], cr: [[seller, hire]], being: `${goods.replace(/^an? /, '')} taken on hire purchase, with all the interest held in suspense` },
            { on: '1 April 2023', dr: [[seller, p.down]], cr: [['Bank', p.down]], being: 'sum paid on delivery' },
            { on: '31 March 2024', dr: [['Interest', a.interest]], cr: [['Interest Suspense', a.interest]], being: 'interest of the year taken out of suspense' },
            { on: '31 March 2024', dr: [[seller, x]], cr: [['Bank', x]], being: 'first instalment paid' },
            { on: '31 March 2024', dr: [['Depreciation', wear]], cr: [[name, wear]], being: `depreciation for the year at ${d}%` },
            { on: '31 March 2024', dr: [['Profit and Loss', a.interest + wear]], cr: [['Interest', a.interest], ['Depreciation', wear]], being: 'charges of the year transferred' },
          ]),
        ],
      },
      { text: '**(b)**', tables: [yearly('Interest Suspense Account', YEARS, [['To Balance b/d, 1 April', null, later, c.interest], [`To ${seller} A/c, 1 April`, p.interest, null, null]], [['By Interest A/c, 31 March', a.interest, b.interest, c.interest], ['By Balance c/d, 31 March', later, c.interest, null]])] },
      { text: '**(c)**', tables: [extract('Balance Sheet on 31 March 2024 (extract)', [[`Owed to ${seller}: two instalments`, gross], ['Less: Interest Suspense', -later], ['**Liability, net**', a.close], [`${name}, at cash price`, p.cash], ['Less: Depreciation', -wear], ['**Fixed asset**', p.cash - wear]])] },
    ],
    guide: [
      step(1, `Total interest of ${inr(p.interest)}`),
      step(1, 'Entry on delivery: asset at cash price, total interest to suspense, seller at hire purchase price'),
      step(1, 'Entries for the down payment and the first instalment'),
      step(1, `Interest of ${inr(a.interest)} moved out of suspense`),
      step(0.5, `Depreciation of ${inr(wear)} on the cash price`),
      step(0.5, 'Charges transferred to Profit and Loss, and narrations given'),
      step(1, 'Interest Suspense Account for three years, closed with nil'),
      step(1, `Balance Sheet with a net debt of ${inr(a.close)}`),
    ],
    watch: [
      'Interest Suspense is debited with all the interest. Interest is debited with one year of it.',
      'Do not depreciate the interest. The asset stands at cash price.',
      'Deduct the suspense balance from the debt. It is not an asset of its own.',
    ],
  };
}

function verifySuspense(s: DeskSheet): boolean {
  const [cash, down, x] = inText(s) as [number, number, number];
  const r = Number(/Interest is (\d+)% a year/.exec(s.prompt.text)?.[1]) / 100;
  const total = down + 3 * x - cash;
  const first = (cash - down) * r;
  return agrees(s, { total, first, suspense: total - first, net: 2 * x - (total - first) });
}

export const suspenseUnit = unitOf(3, 'Interest suspense method in the buyer’s books', 'Journal entries, the Interest Suspense Account and a Balance Sheet extract', { build: buildSuspense, verify: verifySuspense });
