/** A54.d1 and A54.d2: final accounts in columns with shared expenses, and two departments with transfers at selling price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { simple } from './A55.kit';
import { yearly } from './A57.kit';
import { gains, grid, list, losses, pickOffice, pickPair, pickThree, rupeeHeads, shareOut, total } from './A54.kit';
import { given, grab, money } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A54');

// ---------------------------------------------------------------- d1: three departments, shared and general items

const D = { open: 'Stock on 1 April 2026 (₹)', bought: 'Purchases (₹)', wages: 'Wages (₹)', sales: 'Sales (₹)', close: 'Stock on 31 March 2027 (₹)', area: 'Floor area (sq m)', workers: 'Number of workers' } as const;
const E = { carriage: 'Carriage inwards', rent: 'Rent of the building', adverts: 'Advertising', canteen: 'Staff canteen', discount: 'Discount received', interest: 'Interest on a loan taken for the business', pay: 'Remuneration of the managing director', dividend: 'Dividend received' } as const;
type N3 = [number, number, number];

function buildColumns(rng: Rng): DeskSheet | null {
  const names = pickThree(rng);
  const three = (f: (i: number) => number): N3 => [f(0), f(1), f(2)];
  const sellW = rng.shuffle([rng.int(3, 4), rng.int(4, 6), rng.int(6, 8)]) as N3;
  const sales = three((i) => sellW[i]! * 60_000);
  const buyW = three((i) => Math.round((sales[i]! * (0.56 + 0.12 * rng.next())) / 24_000));
  const bought = three((i) => buyW[i]! * 24_000);
  const [open, close, wages] = [three(() => rng.step(20_000, 50_000, 1000)), three(() => rng.step(20_000, 56_000, 1000)), three(() => rng.step(10_000, 28_000, 1000))];
  const area = rng.shuffle([rng.int(1, 2), rng.int(2, 4), rng.int(3, 5)]) as N3;
  const workers = rng.shuffle([rng.int(2, 3), rng.int(3, 5), rng.int(4, 6)]) as N3;
  const [carriage, rent, adverts, canteen, discount] = [total(buyW) * rng.step(200, 600, 50), total(area) * rng.step(4000, 9000, 500), total(sellW) * rng.step(1000, 2400, 100), total(workers) * rng.step(800, 2000, 100), total(buyW) * rng.step(150, 450, 50)];
  const [carriageBy, rentBy, advertsBy, canteenBy, discountBy] = [shareOut(carriage, buyW), shareOut(rent, area), shareOut(adverts, sellW), shareOut(canteen, workers), shareOut(discount, buyW)] as [N3, N3, N3, N3, N3];
  const gross = three((i) => sales[i]! + close[i]! - open[i]! - bought[i]! - wages[i]! - carriageBy[i]!);
  const net = three((i) => gross[i]! + discountBy[i]! - rentBy[i]! - advertsBy[i]! - canteenBy[i]!);
  const [interest, pay, dividend] = [rng.step(5000, 16_000, 500), rng.step(20_000, 40_000, 1000), rng.step(2000, 9000, 500)];
  const business = total(net) + dividend - interest - pay;
  if (gross.some((g, i) => g < sales[i]! * 0.1) || net[0] < 6000 || net[2] < 6000 || Math.abs(net[1]) < 2000 || business < 12_000) return null;
  if (new Set(area).size < 2 || new Set(open).size < 3 || new Set(close).size < 3 || !clean(...gross, ...net.map(Math.abs))) return null;
  const heads = rupeeHeads(names);
  const [office, lossAt] = [pickOffice(rng), net[1] < 0];
  const result = (x: number) => (x < 0 ? `loss ${num(-x)}` : num(x));
  const drop = (x: readonly number[]) => x.map((v) => (v === 0 ? null : v));

  return {
    prompt: {
      text: `${office} has three departments: ${names[0]}, ${names[1]} and ${names[2]}. Figures of the departments for the year ended 31 March 2027 are given in the first table, and items for the business as a whole in the second.\n\nPrepare the **Departmental Trading and Profit and Loss Account** in columns. Share each common item on the basis that suits it best. Then prepare the **General Profit and Loss Account**.`,
      tables: [
        grid(names, [[D.open, open], [D.bought, bought], [D.wages, wages], [D.sales, sales], [D.close, close], [D.area, area.map((x) => x * 80)], [D.workers, workers]]),
        given([[E.carriage, carriage], [E.rent, rent], [E.adverts, adverts], [E.canteen, canteen], [E.discount, discount], [E.interest, interest], [E.pay, pay], [E.dividend, dividend]]),
      ],
    },
    conventions: ['Items for which no department is the cause go to the General Profit and Loss Account.', 'Carriage inwards is a cost of the goods bought, and belongs in the Trading Account.', 'The departments do not supply one another.'],
    checkpoints: [
      money('gross', `Gross profit of ${names[0]}`, gross[0], 'Carriage inwards is shared by purchases.'),
      money('net', `Net profit of ${names[0]}`, net[0], 'Rent goes by area, advertising by sales, the canteen by workers, and discount received by purchases.', (own) => (own.gross ?? 0) + discountBy[0] - rentBy[0] - advertsBy[0] - canteenBy[0]),
      money('third', `Net profit of ${names[2]}`, net[2], 'Use the same four bases for this department.'),
      money('business', 'Net profit of the business', business, 'Bring the three results together. Then add or deduct the items that were not shared.', (own) => (own.net ?? 0) + net[1] + (own.third ?? 0) + dividend - interest - pay),
    ],
    answer: [
      {
        text: [
          '**Working notes: common items shared**',
          `- Carriage inwards, by purchases: ${list(carriageBy)}`,
          `- Rent, by floor area (${area.join(' : ')}): ${list(rentBy)}`,
          `- Advertising, by sales: ${list(advertsBy)}`,
          `- Staff canteen, by workers (${workers.join(' : ')}): ${list(canteenBy)}`,
          `- Discount received, by purchases: ${list(discountBy)}`,
        ].join('\n'),
      },
      {
        text: `**Books of ${office}**`,
        tables: [
          yearly('Departmental Trading Account, year ended 31 March 2027', heads, [['To Opening Stock', ...open], ['To Purchases', ...bought], ['To Wages', ...wages], ['To Carriage inwards', ...carriageBy], ['To Gross profit c/d', ...gross]], [['By Sales', ...sales], ['By Closing Stock', ...close]]),
          yearly('Departmental Profit and Loss Account, year ended 31 March 2027', heads, [['To Rent', ...rentBy], ['To Advertising', ...advertsBy], ['To Staff canteen', ...canteenBy], ['To Net profit', ...drop(gains(net))]], [['By Gross profit b/d', ...gross], ['By Discount received', ...discountBy], ['By Net loss', ...drop(losses(net))]]),
          simple('General Profit and Loss Account, year ended 31 March 2027', [[`To Net loss, ${names[1]}`, Math.max(0, -net[1])], ['To Interest on loan', interest], ['To Managing director’s remuneration', pay], ['To Net profit', business]], [[`By Net profit, ${names[0]}`, net[0]], [`By Net profit, ${names[1]}`, Math.max(0, net[1])], [`By Net profit, ${names[2]}`, net[2]], ['By Dividend received', dividend]]),
        ],
      },
    ],
    guide: [
      step(1, 'Stocks, purchases, wages and sales entered in the right columns'),
      step(0.5, `Carriage inwards of ${inr(carriage)} shared by purchases, in the Trading Account`),
      step(0.5, `Gross profits: ${gross.map(num).join('; ')}`),
      step(1, 'Rent shared by floor area, and the canteen by the number of workers'),
      step(1, 'Advertising shared by sales, and discount received by purchases'),
      step(1, `Departmental results: ${net.map(result).join('; ')}`),
      step(1, 'Loan interest, managing director’s remuneration and dividend kept out of the departments'),
      step(1, `Net profit of the business of ${inr(business)}`),
    ],
    watch: [
      'Discount received is a gain. It is credited, and it is shared by purchases.',
      lossAt ? `${names[1]} makes a loss. Carry it to the debit side of the General Profit and Loss Account.` : 'If a department makes a loss, carry it to the debit side of the General Profit and Loss Account.',
      'Do not share the loan interest or the managing director’s remuneration. There is no fair basis for them.',
      'Check that the shares of each common item add up to its total before you go on.',
    ],
  };
}

function verifyColumns(s: DeskSheet): boolean {
  const row = (l: string): N3 => [1, 2, 3].map((c) => figure(s, l, c)) as N3;
  const [open, bought, wages, sales, close, area, workers] = Object.values(D).map(row) as [N3, N3, N3, N3, N3, N3, N3];
  const e = (k: keyof typeof E) => figure(s, E[k]);
  const part = (x: number, w: N3, i: number) => (x / (w[0] + w[1] + w[2])) * w[i]!;
  const gross = (i: number) => sales[i]! - (open[i]! + bought[i]! + wages[i]! + part(e('carriage'), bought, i) - close[i]!);
  const net = (i: number) => gross(i) - part(e('rent'), area, i) - part(e('adverts'), sales, i) - part(e('canteen'), workers, i) + part(e('discount'), bought, i);
  // The business as one: no sharing at all.
  const all = total(sales) + total(close) - total(open) - total(bought) - total(wages) - e('carriage') - e('rent') - e('adverts') - e('canteen') + e('discount') - e('interest') - e('pay') + e('dividend');
  return agrees(s, { gross: gross(0), net: net(0), third: net(2), business: all });
}

export const columnsUnit = unitOf(1, 'Final accounts of three departments', 'Sharing common items on sensible bases, and the General Profit and Loss Account', { build: buildColumns, verify: verifyColumns });

// ---------------------------------------------------------------- d2: transfers at selling price

const X = { open: 'Stock on 1 April 2026', bought: 'Purchases from outsiders', wages: 'Wages', sent: 'Goods passed on to the other department', sales: 'Sales to customers', close: 'Stock on 31 March 2027', costs: 'Selling expenses' } as const;

function buildTransfers(rng: Rng): DeskSheet | null {
  const [from, to] = pickPair(rng);
  const m = rng.pick([20, 25, 30, 40]);
  const last = rng.pick([15, 20, 25, 30]);
  const part = rng.pick([60, 70, 75, 80]);
  const [salesA, sent] = [rng.step(2_00_000, 4_00_000, 10_000), rng.step(80_000, 1_60_000, 10_000)];
  const grossA = ((salesA + sent) * m) / 100;
  const [openA, closeA, wagesA] = [rng.step(24_000, 60_000, 1000), rng.step(24_000, 60_000, 1000), rng.step(10_000, 26_000, 1000)];
  const boughtA = salesA + sent + closeA - openA - wagesA - grossA;
  const [openB, closeB] = [rng.step(24_000, 60_000, 1000), rng.step(30_000, 70_000, 1000)];
  const held0 = 1000 * Math.round((openB * (0.5 + 0.3 * rng.next())) / 1000);
  const held1 = (closeB * part) / 100;
  const [boughtB, wagesB] = [rng.step(16_000, 44_000, 1000), rng.step(30_000, 70_000, 1000)];
  const used = openB + boughtB + wagesB + sent - closeB;
  const salesB = 1000 * Math.round((used * (1.2 + 0.25 * rng.next())) / 1000);
  const grossB = salesB - used;
  const [costsA, costsB] = [rng.step(12_000, 30_000, 500), rng.step(12_000, 30_000, 500)];
  const office = rng.step(16_000, 36_000, 1000);
  const [r0, r1] = [(held0 * last) / 100, (held1 * m) / 100];
  const [netA, netB] = [grossA - costsA, grossB - costsB];
  const business = netA + netB + r0 - r1 - office;
  if (!clean(grossA, r0, r1, held1) || last === m || netB < 5000 || netA < 5000 || business < 15_000 || boughtA < 60_000 || Math.abs(r1 - r0) < 1000 || openA === closeA || openB === closeB) return null;
  const heads = rupeeHeads([from, to]);
  const firm = pickOffice(rng);

  return {
    prompt: {
      text: `The ${from} department of ${firm} sells to customers and supplies the ${to} department **at its normal selling price**. Figures for the year ended 31 March 2027 are given below. Office expenses of ${inr(office)} are not shared.\n\nThe stock of ${to} on 31 March 2027 consists of ${part}% ${from} goods, at the transfer price, and ${100 - part}% other costs. Its stock on 1 April 2026 included ${from} goods at a transfer price of ${inr(held0)}. In the year before, ${from} had earned a gross profit of ${last}% on its selling price.\n\nPrepare the Departmental Trading and Profit and Loss Account and the General Profit and Loss Account.`,
      tables: [grid(heads, [[X.open, [openA, openB]], [X.bought, [boughtA, boughtB]], [X.wages, [wagesA, wagesB]], [X.sent, [sent, 0]], [X.sales, [salesA, salesB]], [X.close, [closeA, closeB]], [X.costs, [costsA, costsB]]])],
    },
    conventions: ['Reserves for unrealised profit are entered in the General Profit and Loss Account.', `The rate of gross profit that ${from} earned in a year is used for goods priced in that year. The opening stock was priced in the year before.`],
    checkpoints: [
      money('gross', `Gross profit of ${from}`, grossA, 'Credit the goods passed on, as if they had been sold.'),
      money('reserve', 'Reserve needed on the closing stock', r1, `Find the margin of ${from} on its sales and transfers together. Apply it to the ${from} goods in the stock.`, (own) => ((own.gross ?? 0) * held1) / (salesA + sent)),
      money('second', `Net profit of ${to}`, netB, 'The goods received are a cost at the transfer price.'),
      money('business', 'Net profit of the business', business, 'The opening reserve comes back as a credit. The closing one is charged.', (own) => (own.gross ?? 0) - costsA + (own.second ?? 0) + r0 - (own.reserve ?? 0) - office),
    ],
    answer: [
      {
        text: `**Books of ${firm}**`,
        tables: [
          yearly('Departmental Trading and Profit and Loss Account, year ended 31 March 2027: gross profit', heads, [['To Opening Stock', openA, openB], ['To Purchases', boughtA, boughtB], ['To Wages', wagesA, wagesB], [`To Transfer from ${from}`, null, sent], ['To Gross profit c/d', grossA, grossB]], [['By Sales', salesA, salesB], [`By Transfer to ${to}`, sent, null], ['By Closing Stock', closeA, closeB]]),
          yearly('Departmental Trading and Profit and Loss Account, year ended 31 March 2027: net profit', heads, [['To Selling expenses', costsA, costsB], ['To Net profit', netA, netB]], [['By Gross profit b/d', grossA, grossB]]),
        ],
      },
      {
        text: [
          '**Unrealised profit**',
          `Margin of ${from} in this year: ${num(grossA)} ÷ (${num(salesA)} + ${num(sent)}) = ${m}%.`,
          `Closing stock of ${to}: ${num(closeB)} × ${part}% = ${inr(held1)} of ${from} goods. Reserve: ${m}% = ${inr(r1)}.`,
          `Opening stock of ${to}: ${num(held0)} × ${last}% = ${inr(r0)}.`,
        ].join('\n'),
        tables: [simple('General Profit and Loss Account, year ended 31 March 2027', [['To Office expenses', office], ['To Stock Reserve A/c, on closing stock', r1], ['To Net profit', business]], [[`By Net profit, ${from}`, netA], [`By Net profit, ${to}`, netB], ['By Stock Reserve A/c, on opening stock', r0]])],
      },
    ],
    guide: [
      step(1, 'Stocks, purchases, wages and sales entered in the right columns'),
      step(1, `Transfer of ${inr(sent)} credited to ${from} and debited to ${to}`),
      step(0.5, `Gross profits of ${inr(grossA)} and ${inr(grossB)}`),
      step(1, `Net profits of ${inr(netA)} and ${inr(netB)}`),
      step(1, `Margin of ${m}% found on sales and transfers together`),
      step(1, `Closing reserve of ${inr(r1)}, on ${from} goods only`),
      step(1, `Opening reserve of ${inr(r0)}, at last year’s margin, credited`),
      step(0.5, `Net profit of the business of ${inr(business)}, after office expenses`),
    ],
    watch: [
      `Do not divide the gross profit by the sales to customers alone. ${from} earned it on the transfers too.`,
      `Use the margin of ${from}, which set the price, and not that of ${to}.`,
      `Take the reserve only on the ${from} goods in the stock. The rest was paid to outsiders.`,
      'The two reserves stand on opposite sides of the General Profit and Loss Account.',
    ],
  };
}

function verifyTransfers(s: DeskSheet): boolean {
  const v = (k: keyof typeof X, c: number) => figure(s, X[k], c);
  const gross = v('sales', 1) + v('sent', 1) - (v('open', 1) + v('bought', 1) + v('wages', 1) - v('close', 1));
  const held = (v('close', 2) * grab(s, /consists of (\d+)%/)) / 100;
  const reserve = held * (gross / (v('sales', 1) + v('sent', 1)));
  const opening = (grab(s, /transfer price of ₹ ([\d,]+)/) * grab(s, /gross profit of (\d+)%/)) / 100;
  const second = v('sales', 2) - (v('open', 2) + v('bought', 2) + v('wages', 2) + v('sent', 1) - v('close', 2)) - v('costs', 2);
  // The business as one, with stocks at cost to the business: transfers drop out.
  const both = (k: keyof typeof X) => v(k, 1) + v(k, 2);
  const business = both('sales') - both('bought') - both('wages') - both('costs') - (both('open') - opening) + (both('close') - reserve) - grab(s, /Office expenses of ₹ ([\d,]+)/);
  return agrees(s, { gross, reserve, second, business });
}

export const transfersUnit = unitOf(2, 'Transfers at selling price', 'Two departments, with unrealised profit in opening and closing stock', { build: buildTransfers, verify: verifyTransfers });
