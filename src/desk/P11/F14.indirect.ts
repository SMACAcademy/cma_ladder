/** F14.d1: a cash flow statement by the indirect method from two balance sheets and notes, with plant partly paid for in shares. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, figure, given, inr, num, pickFirm, rupeeCheck, statement, step, unitsFor, grab, type Row } from './F10.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const either = (a: number, b: number) => k(a, b) * (rng.bool() ? 1 : -1);
  const open = { capital: k(80, 120), surplus: k(20, 45), debentures: k(40, 60), creditors: k(18, 32), tax: k(8, 14), plant: k(110, 150), investments: k(5, 15), stock: k(25, 40), debtors: k(20, 35) };
  const bank0 = open.capital + open.surplus + open.debentures + open.creditors + open.tax - open.plant - open.investments - open.stock - open.debtors;
  const [rise, dividend, charge] = [k(12, 28), k(6, 12), k(10, 18)];
  const [depreciation, book, forShares, forCash] = [k(12, 20), k(3, 7), k(5, 15), k(18, 40)];
  const gain = rng.bool();
  const diff = rng.pick([5000, 10_000, 15_000]);
  const price = gain ? book + diff : book - diff;
  const [issued, redeemed, bought] = [k(2, 10), k(8, 20), k(2, 8)];
  const [dStock, dDebtors, dCreditors, dTax] = [either(2, 9), either(2, 8), either(2, 8), either(1, 4)];
  const interest = open.debentures / 10;
  const profit = rise + dividend + charge;
  const before = profit + depreciation + interest + (gain ? -diff : diff);
  const taxPaid = charge - dTax;
  const generated = before - dStock - dDebtors + dCreditors;
  const operating = generated - taxPaid;
  const investing = forCash + bought - price;
  const financing = redeemed + interest + dividend - issued;
  const net = operating - investing - financing;
  const bank1 = bank0 + net;
  if (bank0 < 50_000 || bank0 > 300_000 || bank1 < 40_000 || Math.abs(net) < 10_000 || financing <= 50_000 || operating <= 0) return null;
  const plant1 = open.plant + forCash + forShares - depreciation - book;
  const lines = [
    ['Share capital', open.capital + forShares + issued, open.capital], ['Surplus in profit and loss', open.surplus + rise, open.surplus], ['10% Debentures', open.debentures - redeemed, open.debentures], ['Creditors', open.creditors + dCreditors, open.creditors], ['Provision for tax', open.tax + dTax, open.tax],
  ] as const;
  const assets = [['Plant, at book value', plant1, open.plant], ['Long-term investments', open.investments + bought, open.investments], ['Stock', open.stock + dStock, open.stock], ['Debtors', open.debtors + dDebtors, open.debtors], ['Bank', bank1, bank0]] as const;
  const total = (rows: readonly (readonly [string, number, number])[], c: 1 | 2) => rows.reduce((s, r) => s + r[c], 0);
  const signed = (n: number) => (n < 0 ? -n : n);
  const wcLine = (name: string, change: number, frees: boolean): Row => [`${frees ? 'Add' : 'Less'}: ${change > 0 ? 'Rise' : 'Fall'} in ${name}`, frees ? signed(change) : -signed(change)];

  return {
    prompt: {
      text: `Prepare the cash flow statement of ${firm} for the year ended 31 March 2027 by the indirect method, from its balance sheets and these notes:\n1. Depreciation of ${inr(depreciation)} was charged on plant.\n2. Plant with a book value of ${inr(book)} was sold for ${inr(price)}.\n3. Plant worth ${inr(forShares)} was taken over, and equity shares at face value were given in payment.\n4. Debentures were redeemed at face value on 31 March 2027, after the interest of the year had been paid.\n5. A dividend of ${inr(dividend)} was declared and paid during the year.\n6. The provision for tax made this year was ${inr(charge)}.`,
      tables: [given('Balance sheets', ['31 March 2027', '31 March 2026'], [...lines, ['**Total**', total(lines, 1), total(lines, 2)], ...assets, ['**Total**', total(assets, 1), total(assets, 2)]])],
    },
    conventions: ['Follow AS 3. The company makes and sells goods and is not a financial enterprise.', 'There are no cash equivalents. Investments were bought for cash, and all other shares were issued for cash at face value.'],
    checkpoints: [
      rupeeCheck('profit', 'Net profit before tax', profit, 'Add to the rise in the surplus what was taken out of the profit: the dividend and the tax.'),
      rupeeCheck('before', 'Operating profit before working capital changes', before, `Clear the profit of depreciation, interest and the ${gain ? 'profit' : 'loss'} on plant.`, (o) => (o.profit ?? 0) + before - profit),
      rupeeCheck('operating', 'Net cash from operating activities', operating, 'After the working capital changes, take off the tax that was paid, not the provision made.', (o) => (o.before ?? 0) + operating - before),
      rupeeCheck('plant', 'Plant bought for cash', forCash, 'Work out all the plant that came in, and take off the part paid for in shares.'),
      rupeeCheck('investing', 'Net cash used in investing activities', investing, 'Plant and investments bought, less the price of the plant sold.', (o) => (o.plant ?? 0) + bought - price),
      rupeeCheck('financing', 'Net cash used in financing activities', financing, 'Debentures, interest and dividend paid, less the shares issued for cash.'),
    ],
    answer: [
      { text: `**Working notes**\n1. Net profit before tax = rise in surplus ${num(rise)} + dividend ${num(dividend)} + provision for tax ${num(charge)} = ${inr(profit)}.\n2. ${gain ? 'Profit' : 'Loss'} on plant sold = ${gain ? `${num(price)} − ${num(book)}` : `${num(book)} − ${num(price)}`} = ${inr(diff)}.\n3. Tax paid = ${num(open.tax)} + ${num(charge)} − ${num(open.tax + dTax)} = ${inr(taxPaid)}.\n4. Interest = 10% of ${num(open.debentures)} = ${inr(interest)}.\n5. Plant that came in = ${num(plant1)} + ${num(depreciation)} + ${num(book)} − ${num(open.plant)} = ${inr(forCash + forShares)}. Paid in shares ${num(forShares)}, so cash of ${inr(forCash)}.\n6. Shares issued for cash = ${num(lines[0][1])} − ${num(open.capital)} − ${num(forShares)} = ${inr(issued)}.` },
      { text: '**The statement**', tables: [statement('Cash Flow Statement for the year ended 31 March 2027', ['₹', '₹'], [
        ['Net profit before tax', profit, null], ['Add: Depreciation', depreciation, null], ['Add: Interest on debentures', interest, null], [gain ? 'Less: Profit on sale of plant' : 'Add: Loss on sale of plant', gain ? -diff : diff, null],
        ['**Operating profit before working capital changes**', before, null],
        [...wcLine('stock', dStock, dStock < 0), null] as unknown as Row, [...wcLine('debtors', dDebtors, dDebtors < 0), null] as unknown as Row, [...wcLine('creditors', dCreditors, dCreditors > 0), null] as unknown as Row,
        ['**Cash generated from operations**', generated, null], ['Less: Tax paid', -taxPaid, null], ['**A. Net cash from operating activities**', null, operating],
        ['Plant bought for cash', -forCash, null], ['Investments bought', -bought, null], ['Plant sold', price, null], ['**B. Net cash used in investing activities**', null, -investing],
        ['Shares issued for cash', issued, null], ['Debentures redeemed', -redeemed, null], ['Interest paid', -interest, null], ['Dividend paid', -dividend, null], ['**C. Net cash used in financing activities**', null, -financing],
        [`**Net ${net > 0 ? 'rise' : 'fall'} in cash (A + B + C)**`, null, net], ['Bank on 31 March 2026', null, bank0], ['**Bank on 31 March 2027**', null, bank1],
      ])] },
      { text: `**Note.** Plant worth ${inr(forShares)} was taken over for equity shares. No cash moved, so it is not in the statement and is described below it. The closing balance agrees with the balance sheet.` },
    ],
    guide: [
      step(1, `Net profit before tax of ${inr(profit)}`),
      step(1, `Depreciation, interest and the ${gain ? 'profit' : 'loss'} on plant treated correctly, giving ${inr(before)}`),
      step(1, 'All three working capital changes with the right sign'),
      step(0.5, `Tax paid of ${inr(taxPaid)}, from the provision`),
      step(1, `Plant bought for cash of ${inr(forCash)}, without the part paid in shares`),
      step(0.5, `Investing group with the full sale price of ${inr(price)}`),
      step(1, `Financing group with interest and dividend, ${inr(financing)} used in all`),
      step(0.5, `Closing bank balance of ${inr(bank1)} agreed with the balance sheet`),
      step(0.5, 'Note on the plant taken over for shares'),
    ],
    watch: [
      'Interest is added back to the profit and then shown as paid under financing. Leaving out either step upsets the total.',
      'The tax paid comes from the provision account. It is not the provision made this year.',
      'The rise in share capital includes the shares given for plant. Only the rest brought in cash.',
      'Show the whole sale price of the plant under investing, and not only the gain or loss.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const now = (l: string) => figure(s, l, 1);
  const was = (l: string) => figure(s, l, 2);
  const up = (l: string) => now(l) - was(l);
  const [dep, book, price, shares, div, charge] = [g(/Depreciation of ₹ ([\d,]+)/), g(/book value of ₹ ([\d,]+)/), g(/sold for ₹ ([\d,]+)/), g(/Plant worth ₹ ([\d,]+)/), g(/dividend of ₹ ([\d,]+)/), g(/this year was ₹ ([\d,]+)/)];
  const profit = up('Surplus in profit and loss') + div + charge;
  const interest = was('10% Debentures') / 10;
  const before = profit + dep + interest + book - price;
  const operating = before - up('Stock') - up('Debtors') + up('Creditors') - (charge - up('Provision for tax'));
  const plant = up('Plant, at book value') + dep + book - shares;
  const investing = plant + up('Long-term investments') - price;
  const financing = interest + div - up('10% Debentures') - (up('Share capital') - shares);
  return operating - investing - financing === up('Bank') && agrees(s, { profit, before, operating, plant, investing, financing });
}

export const indirectUnit = unitsFor('F14')(1, 'The whole statement, indirect method', 'A cash flow statement from two balance sheets and notes, agreed with the closing bank balance', { build, verify });
