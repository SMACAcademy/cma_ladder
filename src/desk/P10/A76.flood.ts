/** A76.d3: the form of AS 3 with extraordinary items: operating group from the profit before tax and extraordinary items, claims after a flood, a deal without cash. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const t = 5000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const profit = k(260, 420);
  const [dep, interest, dividendIn] = [k(60, 100), k(20, 40), k(4, 14)];
  const wc = k(10, 50) * (rng.bool() ? 1 : -1);
  const tax = k(60, 100);
  const refund = k(3, 10);
  const [stock, shed] = [k(20, 60), k(50, 110)];
  const cleaning = k(3, 9);
  const [plant, building, taken, repaid] = [k(100, 200), k(80, 160), k(50, 90), k(20, 45)];
  const loan = taken - repaid;
  const [dividend, bank0] = [k(20, 45), k(30, 80)];
  const before = profit + dep + interest - dividendIn;
  const generated = before + wc;
  const ordinary = generated - tax + refund;
  const operating = ordinary + stock - cleaning;
  const investing = plant - shed - dividendIn;
  const financing = interest + dividend - loan;
  const bank1 = bank0 + operating - investing - financing;
  if (investing < 50_000 || financing < 30_000 || new Set([stock, shed, cleaning, refund, dividendIn]).size < 5) return null;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} makes paper and follows AS 3. A rare flood in August 2026 destroyed stock and a shed. The company treats the event as extraordinary, and keeps it out of the profit in the list. During the year it also took over a building for ${inr(building)} and issued debentures to the seller for the whole price.\n\nFrom the list, prepare its cash flow statement for 2026-27 by the indirect method. State below it what AS 3 asks for about the building.`,
      tables: [
        given([
          ['Net profit before tax and extraordinary items', profit], ['Depreciation, charged to this profit', dep], ['Interest on a term loan, charged to this profit and paid', interest], ['Dividend received on shares held, included in this profit', dividendIn],
          [`Net ${wc > 0 ? 'fall' : 'rise'} in working capital, without the stock lost`, Math.abs(wc)], ['Income tax paid', tax], ['Refund of income tax of an earlier year, on trading profit', refund],
          ['Insurance received for the stock lost', stock], ['Insurance received for the shed lost', shed], ['Paid for clearing the factory after the flood', cleaning],
          ['Plant bought for cash', plant], ['Term loan taken', taken], ['Another term loan repaid', repaid], ['Dividend paid', dividend], ['Bank balance on 1 April 2026', bank0], ['Bank balance on 31 March 2027', bank1],
        ], ['Item', '₹']),
      ],
    },
    conventions: ['The company is not a financial enterprise. It has no cash equivalents.'],
    checkpoints: [
      money('before', 'Operating profit before working capital changes', before, 'Clear the profit of depreciation and of two items that belong to other groups.'),
      money('ordinary', 'Cash from operating activities before extraordinary items', ordinary, 'Working capital, then the tax paid and the refund.', (o) => (o.before ?? 0) + wc - tax + refund),
      money('operating', 'Net cash from operating activities', operating, 'Two flows of the flood belong here: one receipt and one payment.', (o) => (o.ordinary ?? 0) + stock - cleaning),
      money('investing', 'Net cash used in investing activities', investing, 'The claim for the shed is a receipt here. The building is not here at all.'),
      money('financing', 'Net cash used in financing activities', financing, 'Loan repaid, interest and dividend paid, less the new loan.'),
    ],
    answer: [
      {
        text: '**1. The statement**',
        tables: [
          statement(`Cash Flow Statement of ${who} for the year ended 31 March 2027`, [
            ['Net profit before tax and extraordinary items', profit, null], ['Add: Depreciation', dep, null], ['Add: Interest', interest, null], ['Less: Dividend received', -dividendIn, null],
            ['**Operating profit before working capital changes**', before, null], [`${wc > 0 ? 'Add: Fall' : 'Less: Rise'} in working capital`, wc, null], ['**Cash generated from operations**', generated, null], ['Less: Income tax paid', -tax, null], ['Add: Refund of income tax', refund, null],
            ['**Cash flow before extraordinary items**', ordinary, null], ['Extraordinary: insurance for stock lost', stock, null], ['Extraordinary: clearing the factory', -cleaning, null],
            ['**A. Net cash from operating activities**', null, operating],
            ['Plant bought', -plant, null], ['Dividend received', dividendIn, null], ['Extraordinary: insurance for the shed lost', shed, null],
            ['**B. Net cash used in investing activities**', null, -investing],
            ['Term loan taken', taken, null], ['Term loan repaid', -repaid, null], ['Interest paid', -interest, null], ['Dividend paid', -dividend, null],
            ['**C. Net cash used in financing activities**', null, -financing],
            ['**Net change in cash (A + B + C)**', null, bank1 - bank0], ['Bank balance on 1 April 2026', null, bank0], ['**Bank balance on 31 March 2027**', null, bank1],
          ], ['₹', '₹']),
        ],
      },
      {
        text: [
          '**2. Notes**',
          `- **Building:** taken over for ${inr(building)} against debentures. No cash moved, so it is left out of the statement. AS 3 asks that such a deal be described elsewhere in the financial statements, with all that a reader needs to know.`,
          `- **Extraordinary flows:** three in all, ${num(stock)} and ${num(cleaning)} under operating and ${num(shed)} under investing. Each is disclosed separately in its own group.`,
          '- **Under Ind AS 7** the same sums would stand in the same groups, but no item could be called extraordinary.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Depreciation, interest and dividend received treated correctly, giving ${inr(before)}`),
      step(0.5, 'Working capital with the right sign'),
      step(1, `Tax paid and refund both under operating, giving ${inr(ordinary)} before extraordinary items`),
      step(1, `Claim for stock and the cost of clearing as extraordinary items, giving ${inr(operating)}`),
      step(1, `Claim for the shed of ${inr(shed)} as an extraordinary item under investing`),
      step(0.5, `Investing group closed at ${inr(investing)} used`),
      step(1, `Interest, dividend and both loans under financing, ${inr(financing)} used`),
      step(0.5, `Closing balance of ${inr(bank1)} agreed`),
      step(0.5, 'Building left out of the statement and described'),
    ],
    watch: [
      'There is no fourth group for extraordinary items. Each flow goes to the group of the asset or cost to which it belongs.',
      'The dividend received is taken off the profit and shown again under investing. The interest is added back and shown again under financing.',
      'The building raises assets and debentures in the Balance Sheet. A reader who sees only the statement would miss it, so the note is needed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const label = (s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => /in working capital/.test(r[0] ?? ''))?.[0] ?? '';
  const wc = f(label) * (label.startsWith('Net fall') ? 1 : -1);
  const before = f('Net profit before tax and extraordinary items') + f('Depreciation, charged to this profit') + f('Interest on a term loan, charged to this profit and paid') - f('Dividend received on shares held, included in this profit');
  const ordinary = before + wc - f('Income tax paid') + f('Refund of income tax of an earlier year, on trading profit');
  const operating = ordinary + f('Insurance received for the stock lost') - f('Paid for clearing the factory after the flood');
  const investing = f('Plant bought for cash') - f('Insurance received for the shed lost') - f('Dividend received on shares held, included in this profit');
  // Financing from the change in the bank balance.
  const financing = operating - investing - f('Bank balance on 31 March 2027') + f('Bank balance on 1 April 2026');
  return grab(s, /building for ₹ ([\d,]+)/) > 0 && agrees(s, { before, ordinary, operating, investing, financing });
}

export const floodUnit = unitsFor('A76')(3, 'Extraordinary items in the statement', 'The form of AS 3 with flood claims, a tax refund and a building taken over for debentures', { build, verify });
