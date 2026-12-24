/** A53.d3: the trial balance of an independent branch taken into the head office's books by the full method. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickOffice, pickTown } from '@/generators/A/A52.shared';
import { simple } from './A55.kit';
import { grab, journal, money, statement } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const D = { stock: 'Stock on 1 April 2026', bought: 'Purchases', goods: 'Goods received from head office', pay: 'Salaries', rent: 'Rent', other: 'Sundry expenses', furniture: 'Furniture', debtors: 'Debtors', bank: 'Bank' } as const;
const C = { sales: 'Sales', discount: 'Discount received', creditors: 'Creditors', office: 'Head Office' } as const;
const E = '31 March 2027';

function build(rng: Rng): DeskSheet | null {
  const d = {
    stock: rng.step(24_000, 60_000, 500), bought: rng.step(60_000, 1_40_000, 500), goods: rng.step(90_000, 1_80_000, 500), pay: rng.step(24_000, 48_000, 500), rent: rng.step(11_000, 22_000, 1100), other: rng.step(4000, 12_000, 500),
    furniture: rng.step(20_000, 48_000, 1000), debtors: rng.step(30_000, 80_000, 500), bank: rng.step(8000, 36_000, 500),
  };
  const [discount, creditors] = [rng.step(600, 2800, 100), rng.step(18_000, 50_000, 500)];
  const close = rng.step(26_000, 64_000, 500);
  const [road, cheque, vans] = [rng.step(6000, 24_000, 500), rng.step(6000, 28_000, 500), rng.step(4000, 14_000, 500)];
  const due = d.rent / 11;
  const wear = d.furniture / 10;
  const net = rng.step(20_000, 60_000, 500);
  const expenses = d.pay + d.rent + due + d.other + wear + vans;
  const gross = net + expenses - discount;
  const sales = gross + d.stock + d.bought + d.goods - close;
  const debit = Object.values(d).reduce((s, x) => s + x, 0);
  const office = debit - sales - discount - creditors;
  const agreed = office + vans;
  const inOffice = agreed + road + cheque;
  const assets = close + d.furniture - wear + d.debtors + d.bank;
  const debts = creditors + due;
  if (!clean(office, gross, due, wear, assets) || office < 30_000 || road === cheque || agreed + net !== assets - debts) return null;
  const [who, town] = [pickOffice(rng), pickTown(rng)];
  const T = `${town} Branch`;
  const trading = d.stock + d.bought + d.goods;

  return {
    prompt: {
      text: `The ${town} branch of ${who} keeps its own books. Its trial balance of 31 March 2027 is given below. On that day its Branch Account in the head office’s books had a debit balance of ${inr(inOffice)}, after a debit of ${inr(vans)} for depreciation of the branch’s delivery vans. The branch had not recorded this depreciation. Goods of ${inr(road)} sent to the branch and a cheque of ${inr(cheque)} sent by it were in transit. The closing stock of the branch is ${inr(close)}. The rent paid is for 11 months.\n\nTake the branch into the head office’s books by the **full method**. Show the Branch Trading Account, the Branch Profit and Loss Account, and the ${town} Branch Account. Give the entries for the transit items and for the assets and liabilities. Check the result by the short method.`,
      tables: [
        {
          caption: `Trial balance of the ${town} branch, 31 March 2027`,
          head: ['Account', 'Dr. ₹', 'Cr. ₹'],
          rows: [
            ...(Object.keys(D) as (keyof typeof D)[]).map((k) => [D[k], num(d[k]), '—']),
            [C.sales, '—', num(sales)], [C.discount, '—', num(discount)], [C.creditors, '—', num(creditors)], [C.office, '—', num(office)],
            ['Total', num(debit), num(debit)],
          ],
        },
      ],
    },
    conventions: ['Furniture stands in the branch’s books and is depreciated at 10% a year. The vans stand in the head office’s books.', 'Transit items are adjusted in the head office’s books.'],
    checkpoints: [
      money('gross', 'Gross profit of the branch', gross, 'Two kinds of goods came in: from outsiders and from the head office.'),
      money('net', 'Net profit of the branch', net, 'Three items are not in the trial balance: rent due and two sums of depreciation.', (own) => (own.gross ?? 0) + discount - expenses),
      money('agreed', 'Branch Account after the transit items', agreed, 'It must agree with the Head Office Account once the branch has recorded the vans.'),
      money('worth', 'Net assets of the branch', assets - debts, 'By the short method they equal the Branch Account with the net profit added.', (own) => (own.agreed ?? 0) + (own.net ?? 0)),
    ],
    answer: [
      {
        text: '**1. Transit items**',
        tables: [journal(`Journal of ${who}`, [
          { on: E, dr: [['Goods in Transit', road]], cr: [[T, road]], being: 'goods sent and not yet received by the branch' },
          { on: E, dr: [['Cash in Transit', cheque]], cr: [[T, cheque]], being: 'cheque sent by the branch and not yet received' },
        ])],
      },
      {
        text: `**2. Result of the branch**\nRent due: ${num(d.rent)} ÷ 11 = ${inr(due)}. Depreciation: furniture ${inr(wear)}, vans ${inr(vans)}.`,
        tables: [
          simple(`${town} Branch Trading Account, year ended 31 March 2027`, [['To Opening Stock', d.stock], ['To Purchases', d.bought], ['To Goods from Head Office', d.goods], ['To Gross profit c/d', gross]], [['By Sales', sales], ['By Closing Stock', close]]),
          simple(`${town} Branch Profit and Loss Account, year ended 31 March 2027`, [['To Salaries', d.pay], ['To Rent, with rent due', d.rent + due], ['To Sundry expenses', d.other], ['To Depreciation, furniture', wear], ['To Depreciation, vans', vans], ['To General Profit and Loss A/c, net profit', net]], [['By Gross profit b/d', gross], ['By Discount received', discount]]),
        ],
      },
      {
        text: '**3. Assets and liabilities**',
        tables: [journal(`Journal of ${who}, continued`, [
          { on: E, dr: [['Branch Stock', close], ['Branch Furniture', d.furniture - wear], ['Branch Debtors', d.debtors], ['Branch Bank', d.bank]], cr: [[T, assets]], being: 'assets of the branch taken in' },
          { on: E, dr: [[T, debts]], cr: [['Branch Creditors', creditors], ['Branch Rent Due', due]], being: 'liabilities of the branch taken in' },
        ])],
      },
      {
        text: '**4. Branch Account, full method**',
        tables: [
          simple(`${town} Branch Account`, [['To Balance b/d', inOffice], ['To Branch Trading A/c, sales and closing stock', sales + close], ['To Branch Profit and Loss A/c, discount', discount], ['To Branch liabilities', debts]], [['By Goods in Transit A/c', road], ['By Cash in Transit A/c', cheque], ['By Branch Trading A/c, stock, purchases and goods', trading], ['By Branch Profit and Loss A/c, expenses', expenses], ['By Branch assets', assets]]),
          statement('5. Check by the short method', [['Balance before the transit items', inOffice], ['Goods and cash in transit', -(road + cheque)], ['Balance after the transit items', agreed], ['Net profit', net], ['**Net assets of the branch**', assets - debts]]),
        ],
      },
      { text: `Net assets: assets ${num(assets)} less liabilities ${num(debts)} = ${inr(assets - debts)}. The Branch Account closes without a balance under the full method.` },
    ],
    guide: [
      step(1, 'Goods and cash in transit debited, and the Branch Account credited'),
      step(1, `Branch Trading Account with a gross profit of ${inr(gross)}`),
      step(1, `Rent due of ${inr(due)} and both sums of depreciation charged`),
      step(1, `Net profit of ${inr(net)} taken to the General Profit and Loss Account`),
      step(1, `Assets of ${inr(assets)} debited, with furniture less depreciation`),
      step(1, `Liabilities of ${inr(debts)} credited, with the rent due`),
      step(1, 'Branch Account closed without a balance, and checked by the short method'),
    ],
    watch: [
      'The vans are not an asset in the trial balance, but the branch bears their depreciation.',
      'Closing stock comes in twice: once with the sales, and once with the assets.',
      'If the Branch Account does not close, look first at the transit items.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const d = (k: keyof typeof D) => figure(s, D[k], 1);
  const c = (k: keyof typeof C) => figure(s, C[k], 2);
  const [vans, road, cheque, close] = [grab(s, /debit of ₹ ([\d,]+)/), grab(s, /Goods of ₹ ([\d,]+)/), grab(s, /cheque of ₹ ([\d,]+)/), grab(s, /branch is ₹ ([\d,]+)/)];
  const gross = c('sales') + close - d('stock') - d('bought') - d('goods');
  const net = gross + c('discount') - d('pay') - (d('rent') * 12) / 11 - d('other') - d('furniture') * 0.1 - vans;
  const worth = close + d('furniture') * 0.9 + d('debtors') + d('bank') - c('creditors') - d('rent') / 11;
  const agreed = grab(s, /debit balance of ₹ ([\d,]+)/) - road - cheque;
  return agrees(s, { gross, net, agreed, worth }) && Math.abs(worth - net - c('office') - vans) < 1;
}

export const incorporateUnit = unitsFor('A53')(3, 'A branch trial balance incorporated', 'Branch final accounts and the Branch Account, by the full method', { build, verify });
