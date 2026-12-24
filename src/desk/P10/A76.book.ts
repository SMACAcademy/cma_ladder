/** A76.d1: one cash book turned into a cash flow statement twice: with the overdraft as a borrowing under AS 3, and as a part of cash under Ind AS 7. */
import { companyCashFlow } from '@/engine/accounting/companyCashFlow';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const bank0 = k(20, 45);
  const [customers, plantSold, bondIncome, loan, shares] = [k(620, 820), k(12, 30), k(3, 9), k(40, 80), k(30, 60)];
  const [suppliers, staff, others] = [k(300, 380), k(110, 150), k(40, 70)];
  const [tax, gainTax] = [k(28, 46), k(2, 6)];
  const [plant, bonds, bills] = [k(90, 140), k(15, 35), k(10, 25)];
  const [repaid, interest, capitalised, dividend] = [k(25, 50), k(12, 24), k(3, 7), k(14, 28)];
  const od0 = k(5, 15);
  const drawn = k(3, 9);
  const od1 = od0 + drawn;
  const x = companyCashFlow({
    profitBeforeTax: customers - suppliers - staff - others, adjustments: [], workingCapital: [], taxPaid: tax - gainTax,
    investing: [-plant, plantSold, -gainTax, -bonds, bondIncome],
    financing: [loan, shares, -repaid, -(interest + capitalised), -dividend, drawn],
    opening: bank0,
  });
  const bank1 = x.closing - bills;
  const ind = { financing: x.financing - drawn, opening: bank0 - od0, closing: x.closing - od1 };
  if (bank1 < 80_000 || bank1 > 6_00_000 || x.operating < 5_00_000 || ind.financing < 50_000 || ind.closing <= 0 || ind.opening <= 0 || Math.abs(x.net) < 30_000) return null;
  const who = pickCompany(rng);
  const receipts = [
    ['Balance with bank on 1 April 2026', bank0], ['Received from customers', customers], ['Old plant sold', plantSold], ['Interest on bonds held as an investment', bondIncome], ['Term loan taken', loan], ['Equity shares issued, with premium', shares], ['Drawn on the overdraft with another bank, net', drawn],
  ] as const;
  const payments = [
    ['Paid to suppliers of goods', suppliers], ['Paid to employees', staff], ['Paid for other expenses', others], ['Income tax', tax], ['New plant', plant], ['Bonds bought, due in 2033', bonds], ['Treasury bills bought, due in 60 days', bills],
    ['Term loan repaid', repaid], ['Interest on loans', interest + capitalised], ['Dividend', dividend], ['Balance with bank on 31 March 2027', bank1],
  ] as const;
  const dir = (n: number) => (n < 0 ? 'used in' : 'from');
  return {
    prompt: {
      text: `This is a summary of the cash book of ${who}, a maker of tyres, for 2026-27. The treasury bills are still held on 31 March 2027. The overdraft with another bank was ${inr(od0)} on 1 April 2026 and ${inr(od1)} on 31 March 2027. It is repayable on demand and is a regular part of how the company manages cash.\n\nPrepare its cash flow statement by the direct method in two columns: (i) under AS 3, with the overdraft as a borrowing, and (ii) under Ind AS 7. Explain in one line each how you treated the tax, the interest, the treasury bills and the overdraft.`,
      tables: [given(receipts, ['Receipts', '₹']), given(payments, ['Payments', '₹'])],
    },
    conventions: [`Of the income tax, ${inr(gainTax)} is identified in the assessment as tax on the gain from the plant sold.`, `Of the interest on loans, ${inr(capitalised)} was added to the cost of the new plant.`, 'The company is not a financial enterprise. Assume that nothing but the overdraft is treated differently in the two columns.'],
    checkpoints: [
      money('operating', 'Net cash from operating activities', x.operating, 'Customers, less suppliers, employees, other expenses, and the tax that belongs to trading.'),
      money('investing', 'Net cash used in investing activities', -x.investing, 'Plant and bonds bought and the tax on the plant sold, less two receipts. The treasury bills are not here.'),
      money('financing', 'Net cash from financing activities under AS 3', x.financing, 'Loan, shares and overdraft, less the repayment, all the interest paid, and the dividend.'),
      money('as3', 'Closing cash and cash equivalents under AS 3', x.closing, 'Opening bank balance plus the three groups. Compare with the closing bank balance and the bills.', (o) => bank0 + (o.operating ?? 0) - (o.investing ?? 0) + (o.financing ?? 0)),
      money('ind', 'Closing cash and cash equivalents under Ind AS 7', ind.closing, 'Here the overdraft is a part of cash at both ends.', (o) => (o.as3 ?? 0) - od1),
    ],
    answer: [
      {
        text: '**1. The statement**',
        tables: [
          statement(`Cash Flow Statement of ${who} for the year ended 31 March 2027`, [
            ['Received from customers', customers, customers], ['Paid to suppliers', -suppliers, -suppliers], ['Paid to employees', -staff, -staff], ['Paid for other expenses', -others, -others], [`Income tax paid: ${num(tax)} − ${num(gainTax)}`, -(tax - gainTax), -(tax - gainTax)],
            ['**A. Operating activities**', x.operating, x.operating],
            ['Plant bought', -plant, -plant], ['Plant sold', plantSold, plantSold], ['Tax on the gain from the plant sold', -gainTax, -gainTax], ['Bonds bought', -bonds, -bonds], ['Interest received', bondIncome, bondIncome],
            ['**B. Investing activities**', x.investing, x.investing],
            ['Equity shares issued', shares, shares], ['Term loan taken', loan, loan], ['Term loan repaid', -repaid, -repaid], ['Rise in overdraft', drawn, '–'], ['Interest paid', -(interest + capitalised), -(interest + capitalised)], ['Dividend paid', -dividend, -dividend],
            ['**C. Financing activities**', x.financing, ind.financing],
            [`**Net ${x.net < 0 ? 'change' : 'rise'} in cash (A + B + C)**`, x.net, x.net - drawn],
            ['Cash and cash equivalents on 1 April 2026', bank0, ind.opening],
            ['**Cash and cash equivalents on 31 March 2027**', x.closing, ind.closing],
          ], ['AS 3 (₹)', 'Ind AS 7 (₹)']),
        ],
      },
      {
        text: '**2. What the closing figures consist of**',
        tables: [
          statement('Parts of cash and cash equivalents on 31 March 2027', [['Balance with bank', bank1, bank1], ['Treasury bills due within three months of purchase', bills, bills], ['Less: Overdraft', '–', -od1], ['**Total**', x.closing, ind.closing]], ['AS 3 (₹)', 'Ind AS 7 (₹)']),
        ],
      },
      {
        text: [
          '**3. Treatment**',
          `- **Tax:** ${inr(gainTax)} is identified with the sale of plant, so it goes with it. The rest is operating. The total of ${inr(tax)} is disclosed.`,
          `- **Interest:** all ${inr(interest + capitalised)} paid is financing, the capitalised part included.`,
          '- **Treasury bills:** cash equivalents. Buying them is no flow, and they are a part of the closing balance.',
          `- **Overdraft:** a borrowing in the first column. Under Ind AS 7 it is deducted from cash at both ends: ${num(bank0)} − ${num(od0)} = ${num(ind.opening)}, and ${num(x.closing)} − ${num(od1)} = ${num(ind.closing)}.`,
          `- Net cash ${dir(x.financing)} financing activities is ${inr(Math.abs(x.financing))} under AS 3 and ${inr(Math.abs(ind.financing))} under Ind AS 7.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Operating group of ${inr(x.operating)} by the direct method`),
      step(1, `Tax split, with ${inr(gainTax)} under investing`),
      step(1, `Investing group, with ${inr(-x.investing)} used`),
      step(1, `All interest of ${inr(interest + capitalised)} under financing`),
      step(0.5, 'Shares, loans and dividend under financing'),
      step(0.5, 'Treasury bills kept out of the three groups and included in closing cash'),
      step(1, `First column closed at ${inr(x.closing)}, with the rise in the overdraft under financing`),
      step(1, `Second column closed at ${inr(ind.closing)}, with the overdraft inside cash at both ends`),
    ],
    watch: [
      'Under Ind AS 7 the opening balance changes too. Deducting the overdraft only at the end leaves a gap.',
      'Bonds due in 2033 are an investment. Treasury bills due in 60 days are a cash equivalent.',
      'The interest added to the cost of the plant is not a part of the payment for plant in this statement.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const gainTax = grab(s, /income tax, ₹ ([\d,]+)/);
  const [od0, od1] = [grab(s, /another bank was ₹ ([\d,]+)/), grab(s, /and ₹ ([\d,]+) on 31 March/)];
  const drawn = f('Drawn on the overdraft with another bank, net');
  const [inn, out] = (s.prompt.tables ?? []).map((t) => t.rows.reduce((a, r) => a + Number((r[1] ?? '').replace(/,/g, '')), 0));
  if (inn !== out || od1 - od0 !== drawn) return false;
  const operating = f('Received from customers') - f('Paid to suppliers of goods') - f('Paid to employees') - f('Paid for other expenses') - f('Income tax') + gainTax;
  const investing = f('New plant') + f('Bonds bought, due in 2033') + gainTax - f('Old plant sold') - f('Interest on bonds held as an investment');
  const as3 = f('Balance with bank on 31 March 2027') + f('Treasury bills bought, due in 60 days');
  // Financing is what the other two groups leave to be explained.
  const financing = as3 - f('Balance with bank on 1 April 2026') - operating + investing;
  return agrees(s, { operating, investing, financing, as3, ind: as3 - od1 });
}

export const bookUnit = unitsFor('A76')(1, 'One cash book, two standards', 'A direct-method statement under AS 3 and Ind AS 7, with an overdraft, tax and interest to be placed', { build, verify });
