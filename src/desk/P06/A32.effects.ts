/** A32.d3: the trial balance agrees, but the accounts are wrong: effect of five errors on profit and on the balance sheet. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, line, listed, money, pickPeople, pickTrader, signed, statement } from './A29.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [customer, owner] = pickPeople(rng, 2) as [string, string];
  const wages = rng.step(4000, 12_000, 500);
  const dep = rng.step(6000, 16_000, 500);
  const receipt = rng.step(5000, 15_000, 500);
  const goods = rng.step(7000, 20_000, 500);
  const taken = rng.step(2000, 6000, 500);
  const gross = rng.step(2_40_000, 3_60_000, 5000);
  const net = gross - rng.step(80_000, 1_30_000, 5000);
  const assets = rng.step(5_00_000, 8_00_000, 10_000);
  if (new Set([wages, dep, receipt, goods, taken]).size < 5) return null;
  const grossNow = gross - wages - receipt - goods + taken;
  const netNow = net - wages - receipt - goods + taken - dep;
  const assetsNow = assets - dep - receipt;
  const liabilities = wages + goods;
  const capitalMove = netNow - net - taken;
  if (!clean(grossNow, netNow, assetsNow) || capitalMove + liabilities !== assetsNow - assets) return null;
  const firm = pickTrader(rng);
  const lines: [string, number, number, number, number, number][] = [
    ['(a) Wages unpaid', -wages, -wages, 0, wages, -wages],
    ['(b) Depreciation', 0, -dep, -dep, 0, -dep],
    [`(c) Receipt from ${customer}`, -receipt, -receipt, -receipt, 0, -receipt],
    ['(d) Goods not entered', -goods, -goods, 0, goods, -goods],
    ['(e) Goods taken by the owner', taken, taken, 0, 0, 0],
  ];
  return {
    prompt: {
      text: `The trial balance of ${firm}, owned by ${owner}, agreed on 31 March 2026. The draft accounts show a gross profit of ${inr(gross)}, a net profit of ${inr(net)} and a balance sheet total of ${inr(assets)}. The mistakes below are then found.\n\nShow in a table the correction that each mistake needs in gross profit, net profit, assets, liabilities and capital. Find the correct gross profit, net profit and balance sheet total.`,
      tables: [
        listed(['Mistake', 'What was found'], [
          ['(a)', `Factory wages of ${inr(wages)} for March were neither paid nor recorded.`],
          ['(b)', `Depreciation of ${inr(dep)} on machinery was left out.`],
          ['(c)', `${inr(receipt)} received from ${customer}, a customer, was credited to Sales.`],
          ['(d)', `Goods of ${inr(goods)} bought on credit in March were counted in closing stock, but the invoice was not entered.`],
          ['(e)', `Goods costing ${inr(taken)} taken home by ${owner} were not recorded.`],
        ]),
      ],
    },
    conventions: ['Factory wages are charged to the Trading Account. Capital is the capital on 31 March 2026, after profit and drawings.'],
    checkpoints: [
      money('gross', 'Correct gross profit', grossNow, 'Mistake (b) does not reach the Trading Account.'),
      money('net', 'Correct net profit', netNow, 'All the changes in gross profit, and the depreciation.', (o) => net + (o.gross ?? 0) - gross - dep),
      money('assets', 'Correct balance sheet total', assetsNow, 'Machinery and debtors are too high.'),
      money('liabilities', 'Rise in the liabilities', liabilities, 'Two debts are missing.'),
      money('capital', 'Fall in the closing capital', -capitalMove, 'The fall in net profit, and the drawings.', (o) => net - (o.net ?? 0) + taken),
    ],
    answer: [
      {
        text: '**1. Corrections needed**',
        tables: [
          statement('Effect of putting the mistakes right (₹)', [...lines.map(([l, ...xs]) => [l, ...xs.map((x) => (x === 0 ? '—' : signed(x).replace('₹ ', '')))] as [string, ...string[]]), ['**Total**', ...[0, 1, 2, 3, 4].map((i) => signed(lines.reduce((a, l) => a + (l[i + 1] as number), 0)).replace('₹ ', ''))]], ['Gross profit', 'Net profit', 'Assets', 'Liabilities', 'Capital'], 'Mistake'),
        ],
      },
      {
        text: '**2. Correct figures**',
        tables: [
          statement('Corrected amounts', [['Draft', gross, net, assets], ['Correction', signed(grossNow - gross).replace('₹ ', ''), signed(netNow - net).replace('₹ ', ''), signed(assetsNow - assets).replace('₹ ', '')], ['**Correct**', grossNow, netNow, assetsNow]], ['Gross profit', 'Net profit', 'Balance sheet total'], 'Figure'),
        ],
      },
      {
        text: [
          '**3. Reasons**',
          '- (a) An expense and a debt are missing.',
          '- (b) The expense is missing, and the machinery stands too high.',
          `- (c) Sales is credited in place of ${customer}, so profit and debtors are too high.`,
          '- (d) The stock includes the goods, but their cost and the supplier are missing.',
          '- (e) Purchases falls and profit rises, but drawings rise by the same amount, so the capital does not change.',
          '',
          `**Check.** The assets fall by ${inr(assets - assetsNow)}. On the other side the liabilities rise by ${inr(liabilities)} and the capital falls by ${inr(-capitalMove)}: also a fall of ${inr(assets - assetsNow)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, '(a) Profit down and liabilities up'),
      step(1, '(b) Net profit and assets down, gross profit unchanged'),
      step(1, '(c) Profit and debtors down'),
      step(1, '(d) Profit down and creditors up, stock unchanged'),
      step(1, '(e) Profit and drawings up, capital unchanged'),
      step(0.5, `Correct gross profit of ${inr(grossNow)}`),
      step(0.5, `Correct net profit of ${inr(netNow)}`),
      step(1, `Correct balance sheet total of ${inr(assetsNow)}, agreeing on both sides`),
    ],
    watch: [
      'A trial balance that agrees tells nothing about these mistakes. Each of them has equal debits and credits, or none at all.',
      'In (d) the closing stock is right. Do not reduce it.',
      'Test the table: the change in assets must equal the changes in liabilities and capital together.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, b, c, d, e] = ['(a)', '(b)', '(c)', '(d)', '(e)'].map((k) => line(s, k)[0] as number) as [number, number, number, number, number];
  const gross = grab(s, /gross profit of ₹ ([\d,]+)/) + e - (a + c + d);
  const net = grab(s, /net profit of ₹ ([\d,]+)/) + e - (a + b + c + d);
  return agrees(s, { gross, net, assets: grab(s, /sheet total of ₹ ([\d,]+)/) - (b + c), liabilities: a + d, capital: a + b + c + d });
}

export const effectsUnit = unitsFor('A32')(3, 'Mistakes that the trial balance does not show', 'Table of effects, with corrected profits and balance sheet total', { build, verify });
