/** A57.d2 and A57.d4: the seller's ledger when no rate is given, and the asset accrual method set against the credit purchase method. */
import { hireSchedule, interestByOutstanding } from '@/engine/accounting/hirePurchase';
import type { Rng } from '@/generators/rng';
import { pickPlan } from '@/generators/A/A57.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { inText } from './A60.kit';
import { ENDS, YEARS, accountName, extract, pickBuyer, pickGoods, pickSeller, the, yearly } from './A57.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A57');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- d2: the seller's books

function buildSeller(rng: Rng): DeskSheet | null {
  const pay = [rng.step(60_000, 1_20_000, 10_000), rng.step(50_000, 1_00_000, 10_000), rng.step(40_000, 80_000, 10_000)] as [number, number, number];
  const outstanding = pay.map((_, i) => sum(pay.slice(i))) as [number, number, number];
  const share = rng.int(7, 12);
  const total = (sum(outstanding) * share) / 100;
  const [i1, i2, i3] = interestByOutstanding(total, pay) as [number, number, number];
  const down = rng.step(30_000, 90_000, 10_000);
  const cash = down + sum(pay) - total;
  const cost = 1000 * Math.round((cash * (0.68 + 0.14 * rng.next())) / 1000);
  const c1 = cash - down + i1 - pay[0];
  const c2 = c1 + i2 - pay[1];
  if (!clean(total, i1, i2, i3, c1, c2) || new Set(pay).size < 3) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'total', label: 'Total interest', unit: 'rupees', value: total, tolerance: 1, look: 'Everything received under the agreement, less the cash price.' },
    { id: 'first', label: 'Interest earned in 2023-24', unit: 'rupees', value: i1, tolerance: 1, look: 'Add up what is outstanding before each instalment. That sum is the base of the ratio.', fromOwn: (own) => ((own.total ?? 0) * outstanding[0]) / sum(outstanding) },
    { id: 'second', label: 'Interest earned in 2024-25', unit: 'rupees', value: i2, tolerance: 1, look: 'By then the first instalment is no longer outstanding.', fromOwn: (own) => ((own.total ?? 0) * outstanding[1]) / sum(outstanding) },
    { id: 'balance', label: `Balance of the buyer’s account on ${ENDS[1]}`, unit: 'rupees', value: c2, tolerance: 1, look: 'Cash price and two years of interest, less three receipts.', fromOwn: (own) => cash - down + (own.first ?? 0) + (own.second ?? 0) - pay[0] - pay[1] },
    { id: 'profit', label: 'Credit to Profit and Loss for 2023-24, goods and interest', unit: 'rupees', value: cash - cost + i1, tolerance: 1, look: 'The profit on the goods belongs wholly to the year of sale.', fromOwn: (own) => cash - cost + (own.first ?? 0) },
  ];

  return {
    prompt: {
      text: `On 1 April 2023 ${seller} sold ${goods} to ${buyer} on hire purchase. It had cost ${inr(cost)}, and its cash price was ${inr(cash)}. ${inr(down)} was received on delivery, and then ${inr(pay[0])}, ${inr(pay[1])} and ${inr(pay[2])} on 31 March 2024, 2025 and 2026. The agreement does not state a rate of interest.\n\nIn the books of ${seller}, work out the interest of each year and prepare the account of ${buyer} and the Interest Account for the three years. State what the deal adds to profit for the year ended 31 March 2024.`,
    },
    conventions: ['Total interest is shared in the ratio of the hire purchase price outstanding before each instalment.', 'The seller records the sale at cash price on delivery, and interest at the end of each year.'],
    checkpoints,
    answer: [
      {
        text: `**Interest.** Hire purchase price: ${[down, ...pay].map(num).join(' + ')} = ${inr(down + sum(pay))}. Total interest: ${num(down + sum(pay))} − ${num(cash)} = ${inr(total)}.`,
        tables: [extract('Interest shared by the price outstanding', [[ENDS[0], outstanding[0], i1], [ENDS[1], outstanding[1], i2], [ENDS[2], outstanding[2], i3], ['**Total**', sum(outstanding), total]], ['Outstanding before the instalment ₹', 'Interest ₹'])],
      },
      {
        text: `**Ledger of ${seller}**`,
        tables: [
          yearly(`${buyer} Account`, YEARS, [['To Balance b/d, 1 April', null, c1, c2], ['To Hire Purchase Sales A/c, 1 April', cash, null, null], ['To Interest A/c, 31 March', i1, i2, i3]], [['By Bank A/c, 1 April', down, null, null], ['By Bank A/c, 31 March', ...pay], ['By Balance c/d, 31 March', c1, c2, null]]),
          yearly('Interest Account', YEARS, [['To Profit and Loss A/c, 31 March', i1, i2, i3]], [[`By ${buyer} A/c, 31 March`, i1, i2, i3]]),
        ],
      },
      {
        text: '**Profit for 2023-24**',
        tables: [extract('Added to profit, year ended 31 March 2024', [['Hire purchase sale, at cash price', cash], ['Less: Cost', -cost], ['Profit on the goods', cash - cost], ['Add: Interest earned in the year', i1], ['**Total**', cash - cost + i1]])],
      },
    ],
    guide: [
      step(1, `Total interest of ${inr(total)}`),
      step(1, `Price outstanding before each instalment, adding to ${inr(sum(outstanding))}`),
      step(1, `Interest of ${inr(i1)}, ${inr(i2)} and ${inr(i3)}`),
      step(1, `Buyer’s account opened with the cash price of ${inr(cash)} and the receipt on delivery`),
      step(1, `Interest debited and instalments credited: balance of ${inr(c2)} on ${ENDS[1]}`),
      step(0.5, 'Buyer’s account closed with nil after the last instalment'),
      step(0.5, 'Interest Account closed each year to Profit and Loss'),
      step(1, `Profit of ${inr(cash - cost)} on the goods and one year of interest`),
    ],
    watch: [
      'The ratio is that of what is outstanding, not of the instalments.',
      'The sum received on delivery bears no interest and does not enter the ratio.',
      'Do not credit all the interest in the year of sale.',
    ],
  };
}

function verifySeller(s: DeskSheet): boolean {
  const [cost, cash, down, x, y, z] = inText(s) as [number, number, number, number, number, number];
  const total = down + x + y + z - cash;
  const base = x + 2 * y + 3 * z;
  const [first, second] = [(total * (x + y + z)) / base, (total * (y + z)) / base];
  // What is left is the last instalment without its interest.
  return agrees(s, { total, first, second, balance: z - (total * z) / base, profit: cash + first - cost });
}

export const sellerUnit = unitOf(2, 'Seller’s ledger when no rate is given', 'Interest shared out, the buyer’s account and the Interest Account', { build: buildSeller, verify: verifySeller });

// ---------------------------------------------------------------- d4: asset accrual method

function buildAccrual(rng: Rng): DeskSheet | null {
  const p = pickPlan(rng, 3);
  const d = rng.pick([10, 12, 15]);
  const wear = (p.cash * d) / 100;
  const [x, y, z] = p.pay as [number, number, number];
  const [a, b, c] = p.lines as [(typeof p.lines)[0], (typeof p.lines)[0], (typeof p.lines)[0]];
  const s1 = p.down + a.principal - wear;
  const s2 = s1 + b.principal - wear;
  const s3 = s2 + c.principal - wear;
  if (!clean(wear, s1, s2, s3) || s1 < 20_000) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];
  const name = accountName(goods);

  const checkpoints: Checkpoint[] = [
    { id: 'first', label: 'Cash price in the first instalment', unit: 'rupees', value: a.principal, tolerance: 1, look: 'Take out one year of interest on the cash price owed after delivery.' },
    { id: 'second', label: 'Cash price in the second instalment', unit: 'rupees', value: b.principal, tolerance: 1, look: 'The debt has fallen by the cash price in the first instalment.', fromOwn: (own) => y - ((p.cash - p.down - (own.first ?? 0)) * p.rate) / 100 },
    { id: 'accrual', label: `${name} on ${ENDS[1]}, asset accrual method`, unit: 'rupees', value: s2, tolerance: 1, look: 'Cash price paid so far, less two years of depreciation on the full cash price.', fromOwn: (own) => p.down + (own.first ?? 0) + (own.second ?? 0) - 2 * wear },
    { id: 'debt', label: `Debt on ${ENDS[1]}, credit purchase method`, unit: 'rupees', value: b.close, tolerance: 1, look: 'Cash price that has not been paid yet.', fromOwn: (own) => p.cash - p.down - (own.first ?? 0) - (own.second ?? 0) },
  ];

  return {
    prompt: {
      text: `On 1 April 2023 ${buyer} took ${goods} with a cash price of ${inr(p.cash)} on hire purchase from ${seller}. ${inr(p.down)} was paid on delivery, and ${inr(x)}, ${inr(y)} and ${inr(z)} on 31 March 2024, 2025 and 2026. Interest is ${p.rate}% a year.\n\n(a) Prepare the ${name} Account and the account of ${seller} for the three years under the asset accrual method.\n(b) Show how ${the(goods)} and the debt would stand in the Balance Sheet on ${ENDS[1]} under the asset accrual method and under the credit purchase method.`,
    },
    conventions: ['Interest is worked at the end of each year on the cash price still owed.', `Depreciation is ${d}% a year of the full cash price, by the straight-line method, under both methods.`],
    checkpoints,
    answer: [
      { text: `**Working notes.** Depreciation: ${num(p.cash)} × ${d}% = ${inr(wear)} a year.`, tables: [extract('Interest and cash price in each instalment', p.lines.map((l, i) => [ENDS[i] ?? '', l.open, l.interest, l.instalment, l.principal]), ['Owed before ₹', `Interest at ${p.rate}% ₹`, 'Instalment ₹', 'Cash price paid ₹'])] },
      {
        text: '**(a) Asset accrual method**',
        tables: [
          yearly(`${name} Account`, YEARS, [['To Balance b/d, 1 April', null, s1, s2], [`To ${seller} A/c, 1 April`, p.down, null, null], [`To ${seller} A/c, 31 March`, a.principal, b.principal, c.principal]], [['By Depreciation A/c, 31 March', wear, wear, wear], ['By Balance c/d, 31 March', s1, s2, s3]]),
          yearly(`${seller} Account`, YEARS, [['To Bank A/c, 1 April', p.down, null, null], ['To Bank A/c, 31 March', x, y, z]], [[`By ${name} A/c, 1 April`, p.down, null, null], [`By ${name} A/c, 31 March`, a.principal, b.principal, c.principal], ['By Interest A/c, 31 March', a.interest, b.interest, c.interest]]),
        ],
      },
      {
        text: `**(b)** The unpaid cash price of ${inr(b.close)} is an asset and a debt under one method, and is left out of both under the other. Interest and depreciation are the same.`,
        tables: [extract(`Balance Sheet on ${ENDS[1]} (extract)`, [[`${name}: cash price recorded`, p.cash - b.close, p.cash], ['Less: Depreciation for two years', -2 * wear, -2 * wear], [`**${name}**`, s2, p.cash - 2 * wear], [`**Owed to ${seller}**`, 0, b.close]], ['Asset accrual ₹', 'Credit purchase ₹'])],
      },
    ],
    guide: [
      step(1, `Interest of ${inr(a.interest)}, ${inr(b.interest)} and ${inr(c.interest)}`),
      step(1, `Cash price in the instalments: ${inr(a.principal)}, ${inr(b.principal)} and ${inr(c.principal)}`),
      step(1, `${name} Account debited with the down payment and with the cash price in each instalment`),
      step(1, `Depreciation of ${inr(wear)} each year on the full cash price`),
      step(1, 'Seller’s account with no balance at the end of any year'),
      step(1, `Asset accrual: ${name} at ${inr(s2)}, and no debt`),
      step(1, `Credit purchase: ${name} at ${inr(p.cash - 2 * wear)}, and a debt of ${inr(b.close)}`),
    ],
    watch: [
      'Do not debit the asset with the whole instalment. The interest in it is an expense.',
      'The whole asset is in use, so depreciation is not cut to the part that has been paid for.',
      'Under the asset accrual method the seller’s account shows no balance, though more is to be paid.',
    ],
  };
}

function verifyAccrual(s: DeskSheet): boolean {
  const [cash, down, x, y, z] = inText(s) as [number, number, number, number, number];
  const r = Number(/Interest is (\d+)% a year/.exec(s.prompt.text)?.[1]);
  const d = Number(/Depreciation is (\d+)%/.exec(s.conventions[1] ?? '')?.[1]) / 100;
  const lines = hireSchedule(cash - down, r, [x, y, z]);
  const [first, second] = lines.map((l) => l.principal) as [number, number];
  if (Math.abs(lines[2]?.close ?? 1) > 1e-6) return false;
  return agrees(s, { first, second, accrual: cash - (lines[1]?.close ?? 0) - 2 * d * cash, debt: lines[1]?.close ?? 0 });
}

export const accrualUnit = unitOf(4, 'Asset accrual method against credit purchase', 'Two accounts for three years, and the Balance Sheet under both methods', { build: buildAccrual, verify: verifyAccrual });
