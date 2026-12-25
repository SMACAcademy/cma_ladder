/** A53.d5: the trial balance of an integral branch abroad in rupees, its final accounts, and the Branch Account proved. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickOffice } from '@/generators/A/A52.shared';
import { simple } from './A55.kit';
import { grab, money, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const D = { furniture: 'Shop furniture', stock: 'Stock on 1 April 2026', goods: 'Goods from head office', sentHome: 'Remittances to head office', pay: 'Salaries', rent: 'Rent and other expenses', debtors: 'Debtors', bank: 'Bank' } as const;
const C = { sales: 'Sales', unpaid: 'Expenses unpaid', office: 'Head Office Account' } as const;
const per = (x: number): string => `₹ ${toDecimals(x, 2)}`;

function build(rng: Rng): DeskSheet | null {
  const up = rng.bool(0.6) ? 1 : -1;
  const old = rng.step(68, 76, 1);
  const first = rng.step(82, 88, 0.5);
  const avg = first + up * rng.step(1, 2.5, 0.5);
  const last = avg + up * rng.step(0.5, 1.5, 0.5);
  const close = last + up * rng.step(0.5, 1.5, 0.5);
  const [furniture, stock, rest, goods] = [rng.step(10_000, 24_000, 2000), rng.step(6000, 14_000, 1000), rng.step(5000, 12_000, 1000), rng.step(36_000, 56_000, 2000)];
  const [pay, rent, debtors, unpaid, left, bank] = [rng.step(5000, 9000, 1000), rng.step(3000, 7000, 1000), rng.step(6000, 14_000, 1000), rng.step(1000, 3000, 500), rng.step(6000, 14_000, 1000), rng.step(4000, 12_000, 1000)];
  const sales = 1000 * Math.round((goods * (1.35 + 0.25 * rng.next())) / 1000);
  const sentHome = sales + unpaid + rest - pay - rent - debtors - bank;
  const [goodsR, homeR] = [1000 * Math.round((goods * (avg + rng.pick([-1, -0.5, 0.5, 1]))) / 1000), 1000 * Math.round((sentHome * (avg + rng.pick([-0.5, 0.5]))) / 1000)];
  const office = furniture + stock + rest;
  const officeR = furniture * old + (stock + rest) * first;
  const debit = furniture * old + stock * first + goodsR + homeR + (pay + rent) * avg + (debtors + bank) * close;
  const credit = sales * avg + unpaid * close + officeR + goodsR;
  const diff = debit - credit;
  const wear = (furniture * old) / 10;
  const gross = sales * avg + left * last - stock * first - goodsR;
  const net = gross - (pay + rent) * avg - wear + diff;
  const after = officeR + goodsR - homeR;
  const worth = furniture * old - wear + left * last + (debtors + bank - unpaid) * close;
  if (!clean(debit, credit, gross, net, wear, worth, goodsR, homeR) || sentHome < 20_000 || sales > 90_000 || Math.abs(diff) < 4000 || net < 60_000 || stock === left) return null;
  if (Math.abs(after + net - worth) > 1e-6) return null;
  const who = pickOffice(rng);
  const place = rng.pick(['Singapore', 'Dubai', 'Doha', 'Muscat'] as const);
  const isGain = diff > 0;
  const dr = (l: string, x: number, at: string, y: number): [string, string, string, number, null] => [l, num(x), at, y, null];
  const cr = (l: string, x: number, at: string, y: number): [string, string, string, null, number] => [l, num(x), at, null, y];
  const total = debit + (isGain ? 0 : -diff);
  const all = Object.values({ furniture, stock, goods, sentHome, pay, rent, debtors, bank }).reduce((a, b) => a + b, 0);
  const goodsAll = office + goods;

  return {
    prompt: {
      text: [
        `${who} has a branch in ${place} that only sells goods sent by the head office. It is an **integral** foreign operation under AS 11. Its trial balance in US dollars is given below.`,
        `In the head office’s books, on 31 March 2027, the opening balance of the Branch Account is ${inr(officeR)}, goods sent to the branch are ${inr(goodsR)} and remittances from the branch are ${inr(homeR)}. Nothing is in transit.`,
        `A dollar was worth ${per(old)} when the furniture was bought, ${per(first)} when the opening stock was bought, ${per(last)} when the closing stock was bought, ${per(avg)} on the average of the year, and ${per(close)} on 31 March 2027. The closing stock is US$ ${num(left)}.`,
        'Bring the trial balance to rupees. Then prepare the Branch Trading Account and Profit and Loss Account for the year, and the Branch Account in the head office’s books by the short method. Prove its closing balance.',
      ].join('\n\n'),
      tables: [
        {
          caption: 'Trial balance of the branch on 31 March 2027 (US$)',
          head: ['Account', 'Debit', 'Credit'],
          rows: [
            [D.furniture, num(furniture), '—'], [D.stock, num(stock), '—'], [D.goods, num(goods), '—'], [D.sentHome, num(sentHome), '—'], [D.pay, num(pay), '—'], [D.rent, num(rent), '—'], [D.debtors, num(debtors), '—'], [D.bank, num(bank), '—'],
            [C.sales, '—', num(sales)], [C.unpaid, '—', num(unpaid)], [C.office, '—', num(goodsAll)], ['Total', num(all), num(all)],
          ],
        },
      ],
    },
    conventions: [`The credit of US$ ${num(goodsAll)} on the Head Office Account is made up of the opening balance of US$ ${num(office)} and the goods received.`, 'The furniture is shown after the depreciation of earlier years. This year 10% of that amount is charged.', 'Sales and expenses arose evenly through the year. Stock is carried at cost.'],
    checkpoints: [
      money('diff', `Exchange difference, a ${isGain ? 'gain' : 'loss'}`, Math.abs(diff), 'It makes the two sides of the rupee trial balance agree.'),
      money('gross', 'Gross profit of the branch', gross, 'Each stock takes the rate of its own purchase. The goods sent are already in rupees.'),
      money('net', 'Net profit of the branch', net, 'Depreciation follows the furniture. The exchange difference belongs here too.', (own) => (own.gross ?? 0) - (pay + rent) * avg - wear + (isGain ? 1 : -1) * (own.diff ?? 0)),
      money('worth', 'Closing balance of the Branch Account', worth, 'Opening balance, goods, remittances and profit.', (own) => after + (own.net ?? 0)),
    ],
    answer: [
      {
        text: '**1. Trial balance in rupees**\nHead Office Account: opening balance and goods at the amounts in the head office’s books.',
        tables: [
          statement('Trial balance of the branch on 31 March 2027', [
            dr(D.furniture, furniture, toDecimals(old, 2), furniture * old), dr(D.stock, stock, toDecimals(first, 2), stock * first), dr(D.goods, goods, 'Books', goodsR), dr(D.sentHome, sentHome, 'Books', homeR), dr(D.pay, pay, toDecimals(avg, 2), pay * avg), dr(D.rent, rent, toDecimals(avg, 2), rent * avg), dr(D.debtors, debtors, toDecimals(close, 2), debtors * close), dr(D.bank, bank, toDecimals(close, 2), bank * close),
            cr(C.sales, sales, toDecimals(avg, 2), sales * avg), cr(C.unpaid, unpaid, toDecimals(close, 2), unpaid * close), cr(`${C.office}, opening balance`, office, 'Books', officeR), cr(`${C.office}, goods`, goods, 'Books', goodsR),
            [`Exchange difference, ${isGain ? 'gain' : 'loss'}`, '', '', isGain ? null : -diff, isGain ? diff : null],
            ['**Total**', '', '', total, total],
          ], ['US$', 'Rate ₹', 'Debit ₹', 'Credit ₹'], 'Account'),
        ],
      },
      {
        text: `**2. Final accounts of the branch**\nClosing stock: ${num(left)} × ${per(last)} = ${inr(left * last)}. Depreciation: 10% of ${inr(furniture * old)} = ${inr(wear)}.`,
        tables: [
          simple(`${place} Branch Trading Account, year ended 31 March 2027`, [['To Opening Stock', stock * first], ['To Goods from Head Office', goodsR], ['To Gross profit c/d', gross]], [['By Sales', sales * avg], ['By Closing Stock', left * last]]),
          simple(`${place} Branch Profit and Loss Account, year ended 31 March 2027`, [['To Salaries', pay * avg], ['To Rent and other expenses', rent * avg], ['To Depreciation', wear], ['To Exchange difference', isGain ? 0 : -diff], ['To General Profit and Loss A/c, net profit', net]], [['By Gross profit b/d', gross], ['By Exchange difference', isGain ? diff : 0]]),
        ],
      },
      {
        text: '**3. Books of the head office**',
        tables: [
          simple(`${place} Branch Account`, [['To Balance b/d', officeR], ['To Goods Sent to Branch A/c', goodsR], ['To General Profit and Loss A/c, net profit', net]], [['By Bank A/c, remittances', homeR], ['By Balance c/d', worth]]),
          statement('Proof: net assets of the branch on 31 March 2027', [['Shop furniture, less depreciation', furniture * old - wear], ['Stock', left * last], ['Debtors', debtors * close], ['Bank', bank * close], ['Expenses unpaid', -unpaid * close], ['**Net assets**', worth]]),
        ],
      },
    ],
    guide: [
      step(1, `Furniture at ${per(old)} and opening stock at ${per(first)}`),
      step(1, 'Goods, remittances and the Head Office Account at the amounts in the head office’s books'),
      step(1, 'Income and expenses at the average rate, and money items at the closing rate'),
      step(1, `Exchange ${isGain ? 'gain' : 'loss'} of ${inr(Math.abs(diff))} found, and taken to Profit and Loss`),
      step(1, `Gross profit of ${inr(gross)}, with the closing stock at ${per(last)}`),
      step(1, `Depreciation of ${inr(wear)} and net profit of ${inr(net)}`),
      step(1, `Branch Account closed at ${inr(worth)}, and proved from the net assets`),
    ],
    watch: [
      'Never translate the Head Office Account: its rupee amount stands in the other ledger.',
      'Only money items take the closing rate in an integral branch. Furniture and stock at cost do not.',
      'For a non-integral branch the furniture and stock would take the closing rate, and the difference would go to a translation reserve.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const d = (k: keyof typeof D) => figure(s, D[k], 1);
  const c = (k: keyof typeof C) => figure(s, C[k], 2);
  const g = (re: RegExp) => grab(s, re);
  const [old, first, last, avg, close] = [g(/worth ₹ ([\d.]+)/), g(/bought, ₹ ([\d.]+) when the opening/), g(/bought, ₹ ([\d.]+) when the closing/), g(/bought, ₹ ([\d.]+) on the average/), g(/and ₹ ([\d.]+) on 31 March/)];
  const [open, goods, home, left] = [g(/Branch Account is ₹ ([\d,]+)/), g(/to the branch are ₹ ([\d,]+)/), g(/from the branch are ₹ ([\d,]+)/), g(/closing stock is US\$ ([\d,]+)/)];
  const costs = (d('pay') + d('rent')) * avg;
  const gross = c('sales') * avg - d('stock') * first - goods + left * last;
  // Net profit from the growth of net assets, and the exchange difference from what is left.
  const worth = d('furniture') * old * 0.9 + left * last + (d('debtors') + d('bank') - c('unpaid')) * close;
  const net = worth - open - goods + home;
  const diff = net - gross + costs + d('furniture') * old * 0.1;
  return agrees(s, { diff: Math.abs(diff), gross, net, worth }) && s.checkpoints[0]?.label.endsWith(diff > 0 ? 'gain' : 'loss') === true;
}

export const foreignUnit = unitsFor('A53')(5, 'An integral branch abroad', 'Trial balance in rupees, branch final accounts, and the Branch Account proved', { build, verify });
