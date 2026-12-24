/** A53.d6: a non-integral branch abroad: trial balance in rupees, final accounts, and the translation reserve in its Balance Sheet. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickOffice } from '@/generators/A/A52.shared';
import { simple } from './A55.kit';
import { grab, money, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const D = { furniture: 'Shop furniture, less depreciation', wear: 'Depreciation of furniture', stock: 'Stock on 1 April 2026', bought: 'Purchases', pay: 'Salaries', other: 'Rent, interest and other expenses', sentHome: 'Remittances to head office', debtors: 'Debtors', bank: 'Bank' } as const;
const C = { sales: 'Sales', creditors: 'Creditors', loan: 'Loan from a local bank', office: 'Head Office Account' } as const;
const RESERVE = 'Foreign currency translation reserve';
const per = (x: number): string => `₹ ${toDecimals(x, 2)}`;

function build(rng: Rng): DeskSheet | null {
  const up = rng.bool(0.6) ? 1 : -1;
  const first = rng.step(82, 88, 0.5);
  const avg = first + up * rng.step(1, 2.5, 0.5);
  const close = avg + up * rng.step(1, 2.5, 0.5);
  const cost = rng.step(20_000, 40_000, 5000);
  const wear = cost / 10;
  const furniture = cost - wear;
  const [stock, left, rest] = [rng.step(12_000, 24_000, 1000), rng.step(12_000, 26_000, 1000), rng.step(4000, 12_000, 1000)];
  const [pay, other, debtors, bank, creditors, loan] = [rng.step(10_000, 18_000, 1000), rng.step(5000, 11_000, 1000), rng.step(8000, 18_000, 1000), rng.step(5000, 14_000, 1000), rng.step(6000, 14_000, 1000), rng.step(10_000, 20_000, 1000)];
  const bought = rng.step(70_000, 1_10_000, 2000);
  const sales = 1000 * Math.round(((stock + bought - left) * (1.4 + 0.25 * rng.next())) / 1000);
  // What the head office paid for: furniture, stock, and the other assets less debts that came with the shop.
  const office = cost + stock + rest;
  const sentHome = sales + creditors + loan + office - (furniture + wear + stock + bought + pay + other + debtors + bank);
  const officeR = office * first;
  const homeR = 1000 * Math.round((sentHome * (avg + rng.pick([-1, -0.5, 0.5, 1]))) / 1000);
  const debit = (furniture + debtors + bank) * close + (wear + bought + pay + other) * avg + stock * first + homeR;
  const credit = sales * avg + (creditors + loan) * close + officeR;
  const reserve = debit - credit;
  const gross = sales * avg + left * close - stock * first - bought * avg;
  const costs = (pay + other + wear) * avg;
  const net = gross - costs;
  const balance = officeR + net - homeR;
  const sheet = (furniture + left + debtors + bank) * close;
  if (!clean(officeR, homeR, debit, credit, gross, net, sheet) || sentHome < 5000 || sentHome > 50_000 || Math.abs(reserve) < 10_000 || net < 1_50_000 || stock === left || balance < 5_00_000) return null;
  if (Math.abs(balance + reserve + (creditors + loan) * close - sheet) > 1e-6) return null;
  const who = pickOffice(rng);
  const place = rng.pick(['Boston', 'Chicago', 'Houston', 'Seattle'] as const);
  const isGain = reserve > 0;
  const side = isGain ? 'credit' : 'debit';
  const dr = (l: string, x: number, at: string, y: number): [string, string, string, number, null] => [l, num(x), at, y, null];
  const cr = (l: string, x: number, at: string, y: number): [string, string, string, null, number] => [l, num(x), at, null, y];
  const total = Math.max(debit, credit);
  const all = sales + creditors + loan + office;
  const [F, A, Z] = [first, avg, close].map((x) => toDecimals(x, 2)) as [string, string, string];

  return {
    prompt: {
      text: [
        `On 1 April 2026 ${who} bought a running shop in ${place} and made it a branch. The branch buys, borrows and sells in its own country. It is a **non-integral** foreign operation under AS 11. Its trial balance in US dollars is given below.`,
        `In the head office’s books, before the profit of the year is entered, the Branch Account has a debit of ${inr(officeR)} for the shop bought and a credit of ${inr(homeR)} for remittances. Nothing is in transit.`,
        `A dollar was worth ${per(first)} on 1 April 2026, ${per(avg)} on the average of the year, and ${per(close)} on 31 March 2027. The closing stock is US$ ${num(left)}.`,
        'Bring the trial balance to rupees. Then prepare the Branch Trading Account and Profit and Loss Account for the year, and the Balance Sheet of the branch on 31 March 2027.',
      ].join('\n\n'),
      tables: [
        {
          caption: 'Trial balance of the branch on 31 March 2027 (US$)',
          head: ['Account', 'Debit', 'Credit'],
          rows: [
            ...([[D.furniture, furniture], [D.wear, wear], [D.stock, stock], [D.bought, bought], [D.pay, pay], [D.other, other], [D.sentHome, sentHome], [D.debtors, debtors], [D.bank, bank]] as const).map(([l, x]) => [l, num(x), '—']),
            ...([[C.sales, sales], [C.creditors, creditors], [C.loan, loan], [C.office, office]] as const).map(([l, x]) => [l, '—', num(x)]),
            ['Total', num(all), num(all)],
          ],
        },
      ],
    },
    conventions: ['The opening stock came with the shop, so it takes the rate of 1 April 2026.', 'Sales, purchases and expenses arose evenly through the year. Depreciation is translated like the other expenses.', 'The credit on the Head Office Account is the price of the shop, which was equal to its net assets.'],
    checkpoints: [
      money('reserve', `${RESERVE}, a ${side} balance`, Math.abs(reserve), 'It makes the two sides of the rupee trial balance agree.'),
      money('gross', 'Gross profit of the branch', gross, 'The two stocks take different rates. Purchases and sales take the average.'),
      money('net', 'Net profit of the branch', net, 'Depreciation is an expense like the others. Leave the exchange difference out.', (own) => (own.gross ?? 0) - costs),
      money('balance', 'Balance of the Head Office Account, with the profit', balance, 'Start from the rupee amounts in the head office’s books, and add the profit.', (own) => officeR - homeR + (own.net ?? 0)),
      money('sheet', 'Total of the Balance Sheet of the branch', sheet, 'Every asset, furniture and stock too, takes the closing rate.'),
    ],
    answer: [
      {
        text: '**1. Trial balance in rupees**\nHead Office Account and remittances: at the amounts in the head office’s books.',
        tables: [
          statement('Trial balance of the branch on 31 March 2027', [
            dr(D.furniture, furniture, Z, furniture * close), dr(D.wear, wear, A, wear * avg), dr(D.stock, stock, F, stock * first), dr(D.bought, bought, A, bought * avg), dr(D.pay, pay, A, pay * avg), dr(D.other, other, A, other * avg), dr(D.sentHome, sentHome, 'Books', homeR), dr(D.debtors, debtors, Z, debtors * close), dr(D.bank, bank, Z, bank * close),
            cr(C.sales, sales, A, sales * avg), cr(C.creditors, creditors, Z, creditors * close), cr(C.loan, loan, Z, loan * close), cr(C.office, office, 'Books', officeR),
            [`${RESERVE}, balancing figure`, '', '', isGain ? null : -reserve, isGain ? reserve : null],
            ['**Total**', '', '', total, total],
          ], ['US$', 'Rate ₹', 'Debit ₹', 'Credit ₹'], 'Account'),
        ],
      },
      {
        text: `**2. Final accounts of the branch**\nClosing stock: ${num(left)} × ${per(close)} = ${inr(left * close)}.`,
        tables: [
          simple(`${place} Branch Trading Account, year ended 31 March 2027`, [['To Opening Stock', stock * first], ['To Purchases', bought * avg], ['To Gross profit c/d', gross]], [['By Sales', sales * avg], ['By Closing Stock', left * close]]),
          simple(`${place} Branch Profit and Loss Account, year ended 31 March 2027`, [['To Salaries', pay * avg], ['To Rent, interest and other expenses', other * avg], ['To Depreciation', wear * avg], ['To Head Office Account, net profit', net]], [['By Gross profit b/d', gross]]),
        ],
      },
      {
        text: `**3. Balance Sheet of the branch**\nHead Office Account: ${num(officeR)} + ${num(net)} − ${num(homeR)} = ${inr(balance)}. The Branch Account in the head office’s books shows the same balance after the profit is entered.`,
        tables: [
          statement(`Balance Sheet of the ${place} branch on 31 March 2027`, [
            ['Head Office Account', balance], [`${RESERVE}, ${side} balance`, reserve], [C.loan, loan * close], [C.creditors, creditors * close], ['**Total of liabilities**', sheet],
            [D.furniture, furniture * close], ['Stock', left * close], [D.debtors, debtors * close], [D.bank, bank * close], ['**Total of assets**', sheet],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Every asset and liability at the closing rate of ${per(close)}, furniture and loan too`),
      step(1, `Income, expenses and depreciation at ${per(avg)}, and opening stock at ${per(first)}`),
      step(1, 'Head Office Account and remittances at the amounts in the head office’s books'),
      step(1, `Difference of ${inr(Math.abs(reserve))} taken to the ${RESERVE.toLowerCase()}`),
      step(1, `Gross profit of ${inr(gross)}, with the closing stock at the closing rate`),
      step(1, `Net profit of ${inr(net)}, with no exchange difference in it`),
      step(1, `Balance Sheet with a total of ${inr(sheet)}, the reserve shown on its own`),
    ],
    watch: [
      'Do not take the difference to Profit and Loss. It stays in the reserve until the branch is sold or closed.',
      'Do not keep the furniture at the rate of the day on which it was bought. That is the rule for an integral branch.',
      'Do not translate the Head Office Account or the remittances. Their rupee amounts stand in the other ledger.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const d = (k: keyof typeof D) => figure(s, D[k], 1);
  const c = (k: keyof typeof C) => figure(s, C[k], 2);
  const g = (re: RegExp) => grab(s, re);
  const [first, avg, close] = [g(/worth ₹ ([\d.]+) on 1 April/), g(/₹ ([\d.]+) on the average/), g(/₹ ([\d.]+) on 31 March/)];
  const [paid, home, left] = [g(/debit of ₹ ([\d,]+) for the shop/), g(/credit of ₹ ([\d,]+) for remittances/), g(/closing stock is US\$ ([\d,]+)/)];
  const gross = (c('sales') - d('bought')) * avg - d('stock') * first + left * close;
  const net = gross - (d('pay') + d('other') + d('wear')) * avg;
  const sheet = (d('furniture') + left + d('debtors') + d('bank')) * close;
  // The reserve from the growth of the net assets that no profit or remittance explains.
  const balance = paid + net - home;
  const reserve = sheet - (c('creditors') + c('loan')) * close - balance;
  const opening = Math.abs(c('office') * first - paid) < 1e-6;
  return opening && agrees(s, { reserve: Math.abs(reserve), gross, net, balance, sheet }) && s.checkpoints[0]?.label.endsWith(reserve > 0 ? 'credit balance' : 'debit balance') === true;
}

export const nonIntegralUnit = unitsFor('A53')(6, 'A non-integral branch abroad', 'Trial balance in rupees, final accounts, and the translation reserve in the Balance Sheet', { build, verify });
