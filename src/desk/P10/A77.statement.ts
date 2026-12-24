/**
 * A77.d1: a whole cash flow statement by the indirect method, from two balance sheets and notes: preference shares redeemed at a premium,
 * debentures converted, a bonus issue, plant sold, investments sold, goodwill amortised, cash credit. Equity capital and General
 * Reserve make the first Balance Sheet balance; closing cash comes from the flows, and the second Balance Sheet is then checked.
 */
import { companyCashFlow } from '@/engine/accounting/companyCashFlow';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, money, pickCompany, statement, working } from './company.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

type Two = readonly [label: string, before: number, now: number];
const total = (xs: readonly Two[], c: 1 | 2) => xs.reduce((a, x) => a + x[c], 0);

function build(rng: Rng): DeskSheet | null {
  const t = 10_000;
  const k = (a: number, b: number) => t * rng.int(a, b);
  const either = (a: number, b: number) => k(a, b) * (rng.bool() ? 1 : -1);
  // Capital
  const bonus = k(10, 25);
  const issue = 1_00_000 * rng.int(3, 5);
  const redeemed = issue + 1_00_000 * rng.int(1, 3);
  const pref0 = redeemed + 1_00_000 * rng.int(0, 4);
  const pct = rng.pick([20, 25, 30]);
  const issuePremium = (issue * pct) / 100;
  const redemptionPremium = redeemed / 10;
  const premium0 = k(8, 20);
  const debentures0 = 1_00_000 * rng.int(8, 14);
  const converted = 1_00_000 * rng.int(2, 4);
  const crr = redeemed - issue;
  const transfer = k(8, 20);
  const surplus0 = k(30, 55);
  // Profit
  const interest = debentures0 / 10;
  const dividend = k(15, 30);
  const tax = k(25, 45);
  const profit = tax + dividend + transfer + crr + k(5, 25);
  const afterTax = profit - tax;
  const surplus1 = surplus0 + afterTax - dividend - transfer - crr;
  // Plant and investments
  const [cost0, dep0] = [k(300, 400), k(60, 90)];
  const soldCost = k(12, 24);
  const soldDep = t * Math.round((soldCost * rng.pick([0.5, 0.6])) / t);
  const book = soldCost - soldDep;
  const loss = 5000 * rng.int(1, 5);
  const bought = k(50, 85);
  const depreciation = k(22, 36);
  const goodwill0 = k(12, 24);
  const amortised = k(3, 6);
  const invest0 = k(20, 35);
  const investSold = k(6, 15);
  const gain = 5000 * rng.int(2, 7);
  // Working capital and dues
  const o = { stock: k(50, 80), debtors: k(45, 75), payables: k(35, 60), interest: 5000 * rng.int(4, 8), unpaid: 5000 * rng.int(1, 4), tax: k(6, 14), credit: k(10, 25) };
  const d = { stock: either(4, 14), debtors: either(3, 12), payables: either(3, 11), interest: 5000 * rng.pick([-3, -2, 2, 3]), unpaid: 5000 * rng.pick([1, 2, 3]), tax: either(1, 4), credit: either(2, 8) };
  if (new Set([d.stock, d.debtors, d.payables].map(Math.abs)).size < 3) return null;

  const cash0 = 5000 * rng.int(20, 60);
  const rest = cost0 - dep0 + goodwill0 + invest0 + o.stock + o.debtors + cash0 - (pref0 + premium0 + surplus0 + debentures0 + o.credit + o.payables + o.interest + o.unpaid + o.tax);
  const equity0 = 1_00_000 * Math.floor((rest - 3_00_000) / 1_00_000);
  const general0 = rest - equity0;
  const paid = { tax: tax - d.tax, interest: interest - d.interest, dividend: dividend - d.unpaid };
  const x = companyCashFlow({
    profitBeforeTax: profit,
    adjustments: [depreciation, amortised, loss, -gain, interest],
    workingCapital: [-d.stock, -d.debtors, d.payables],
    taxPaid: paid.tax,
    investing: [-bought, book - loss, investSold + gain],
    financing: [issue + issuePremium, -(redeemed + redemptionPremium), d.credit, -paid.interest, -paid.dividend],
    opening: cash0,
  });
  const premium1 = premium0 + issuePremium - redemptionPremium;
  if (equity0 < 10_00_000 || general0 <= bonus || x.closing < 60_000 || x.closing > 8_00_000 || Math.abs(x.net) < 20_000 || x.operating <= 0 || x.financing >= -40_000 || x.investing >= -40_000 || premium1 <= 0 || paid.interest <= 0) return null;

  const claims: Two[] = [
    ['Equity share capital', equity0, equity0 + bonus + converted + issue], ['9% Preference share capital', pref0, pref0 - redeemed], ['Securities Premium', premium0, premium1], ['Capital Redemption Reserve', 0, crr],
    ['General Reserve', general0, general0 + transfer - bonus], ['Surplus', surplus0, surplus1], ['10% Debentures', debentures0, debentures0 - converted], ['Cash credit from a bank', o.credit, o.credit + d.credit],
    ['Trade payables', o.payables, o.payables + d.payables], ['Interest accrued on debentures', o.interest, o.interest + d.interest], ['Unpaid dividend', o.unpaid, o.unpaid + d.unpaid], ['Provision for tax, less advance tax', o.tax, o.tax + d.tax],
  ];
  const assets: Two[] = [
    ['Plant, at cost', cost0, cost0 + bought - soldCost], ['Less: Accumulated depreciation', -dep0, -(dep0 + depreciation - soldDep)], ['Goodwill', goodwill0, goodwill0 - amortised], ['Long-term investments', invest0, invest0 - investSold],
    ['Inventories', o.stock, o.stock + d.stock], ['Trade receivables', o.debtors, o.debtors + d.debtors], ['Cash and bank', cash0, x.closing],
  ];
  if (total(claims, 1) !== total(assets, 1) || total(claims, 2) !== total(assets, 2)) throw new Error('A77.d1: a balance sheet does not balance');
  const who = pickCompany(rng);
  const shown = (xs: readonly Two[]) => xs.map(([l, a, b]) => [l, ...[a, b].map((y) => (y === 0 ? 'Nil' : y < 0 ? `(${num(-y)})` : num(y)))]);
  const wc = (name: string, by: number, effect: number): [string, number, null] => [`${effect > 0 ? 'Add' : 'Less'}: ${by > 0 ? 'Rise' : 'Fall'} in ${name}`, effect, null];
  const change = (y: number) => `${y > 0 ? '+' : '−'} ${num(Math.abs(y))}`;
  return {
    prompt: {
      text: [
        `Prepare the cash flow statement of ${who} for the year ended 31 March 2027 under AS 3 by the indirect method, with workings. Its two balance sheets are given below, and these are the notes:`,
        `1. A dividend of ${inr(dividend)} was declared during the year on all shares together. The current tax charge was ${inr(tax)}.`,
        `2. Bonus shares of ${inr(bonus)} were issued to equity shareholders out of General Reserve.`,
        `3. Preference shares of ${inr(redeemed)} were redeemed at a premium of 10%, met from Securities Premium. For this purpose equity shares of ${inr(issue)} were issued for cash at a premium of ${pct}%. The rest of the face value was covered by a transfer from Surplus to Capital Redemption Reserve.`,
        `4. Debentures of ${inr(converted)} were converted into equity shares of the same face value on 31 March 2027.`,
        `5. A machine that had cost ${inr(soldCost)}, with accumulated depreciation of ${inr(soldDep)}, was sold at a loss of ${inr(loss)}.`,
        `6. Investments that had cost ${inr(investSold)} were sold at a profit of ${inr(gain)}. No investments were bought.`,
      ].join('\n'),
      tables: [
        { caption: `Balance sheets of ${who}, equity and liabilities`, head: ['Particulars', '31 March 2026 (₹)', '31 March 2027 (₹)'], rows: [...shown(claims), ['**Total**', `**${num(total(claims, 1))}**`, `**${num(total(claims, 2))}**`]] },
        { caption: `Balance sheets of ${who}, assets`, head: ['Particulars', '31 March 2026 (₹)', '31 March 2027 (₹)'], rows: [...shown(assets), ['**Total**', `**${num(total(assets, 1))}**`, `**${num(total(assets, 2))}**`]] },
      ],
    },
    conventions: ['The company is a manufacturer. Show interest and dividends as AS 3 asks of a company that is not a financial enterprise.', 'Treat the change in cash credit as a financing flow.', 'The profit or loss on the machine and on the investments, and the goodwill amortised, went through the statement of profit and loss.', 'Plant was bought for cash.'],
    checkpoints: [
      money('profit', 'Net profit before tax', profit, 'Start from the change in Surplus, and add everything that was taken out of the profit: two transfers, the dividend and the tax.'),
      money('before', 'Operating profit before working capital changes', x.operatingProfit, 'Add depreciation, goodwill amortised, the loss and the interest. Take off the profit on investments.', (own) => (own.profit ?? 0) + x.operatingProfit - profit),
      money('operating', 'Net cash from operating activities', x.operating, 'Only inventories, trade receivables and trade payables are working capital here. Then deduct the tax paid.', (own) => (own.before ?? 0) + x.operating - x.operatingProfit),
      money('plant', 'Plant bought', bought, 'Work with cost: closing balance, plus the cost of the machine sold, less the opening balance.'),
      money('investing', 'Net cash used in investing activities', -x.investing, 'Plant bought, less what the machine and the investments brought in.', (own) => (own.plant ?? 0) - (book - loss) - (investSold + gain)),
      money('financing', 'Net cash used in financing activities', -x.financing, 'Redemption with its premium, interest and dividend paid, and the change in cash credit, less the new shares with their premium.'),
    ],
    answer: [
      {
        text: [
          '**Workings**',
          `1. **Profit before tax.** Transfer to General Reserve: ${num(general0 + transfer - bonus)} − ${num(general0)} + ${num(bonus)} = ${num(transfer)}. Transfer to Capital Redemption Reserve: ${num(redeemed)} − ${num(issue)} = ${num(crr)}.`,
        ].join('\n'),
        tables: [
          working('Profit before tax', ['Step', '₹'], [
            ['Surplus on 31 March 2027', surplus1], ['Less: Surplus on 31 March 2026', `(${num(surplus0)})`], ['Add: Transfer to General Reserve', transfer], ['Add: Transfer to Capital Redemption Reserve', crr], ['Add: Dividend', dividend], ['Add: Current tax', tax], ['**Net profit before tax**', profit],
          ]),
        ],
      },
      {
        text: [
          `2. **Depreciation.** ${num(dep0 + depreciation - soldDep)} + ${num(soldDep)} − ${num(dep0)} = ${inr(depreciation)}.`,
          `3. **Plant bought.** ${num(cost0 + bought - soldCost)} + ${num(soldCost)} − ${num(cost0)} = ${inr(bought)}.`,
          `4. **Machine sold.** Book value ${num(soldCost)} − ${num(soldDep)} = ${num(book)}. Price: ${num(book)} − ${num(loss)} = ${inr(book - loss)}.`,
          `5. **Investments sold.** ${num(investSold)} + ${num(gain)} = ${inr(investSold + gain)}.`,
          `6. **Tax paid.** ${num(o.tax)} + ${num(tax)} − ${num(o.tax + d.tax)} = ${inr(paid.tax)}.`,
          `7. **Interest.** 10% of ${num(debentures0)} = ${inr(interest)} charged. Paid: ${num(o.interest)} + ${num(interest)} − ${num(o.interest + d.interest)} = ${inr(paid.interest)}.`,
          `8. **Dividend paid.** ${num(o.unpaid)} + ${num(dividend)} − ${num(o.unpaid + d.unpaid)} = ${inr(paid.dividend)}.`,
          `9. **Equity shares.** The rise of ${num(bonus + converted + issue)} is made up of bonus shares ${num(bonus)}, conversion ${num(converted)} and shares for cash ${num(issue)}. Cash received: ${num(issue)} + ${num(issuePremium)} = ${inr(issue + issuePremium)}.`,
          `10. **Preference shares.** ${num(redeemed)} + 10% = ${inr(redeemed + redemptionPremium)}. Securities Premium: ${num(premium0)} + ${num(issuePremium)} − ${num(redemptionPremium)} = ${num(premium1)}, as in the Balance Sheet.`,
        ].join('\n'),
      },
      {
        text: '**The statement**',
        tables: [
          statement(`Cash Flow Statement of ${who} for the year ended 31 March 2027`, [
            ['Net profit before tax', profit, null], ['Add: Depreciation', depreciation, null], ['Add: Goodwill amortised', amortised, null], ['Add: Loss on sale of a machine', loss, null], ['Less: Profit on sale of investments', -gain, null], ['Add: Interest on debentures', interest, null],
            ['**Operating profit before working capital changes**', x.operatingProfit, null],
            wc('inventories', d.stock, -d.stock), wc('trade receivables', d.debtors, -d.debtors), wc('trade payables', d.payables, d.payables),
            ['**Cash generated from operations**', x.generated, null], ['Less: Tax paid', -paid.tax, null],
            ['**A. Net cash from operating activities**', null, x.operating],
            ['Plant bought', -bought, null], ['Machine sold', book - loss, null], ['Investments sold', investSold + gain, null],
            ['**B. Net cash used in investing activities**', null, x.investing],
            ['Equity shares issued, with premium', issue + issuePremium, null], ['Preference shares redeemed, with premium', -(redeemed + redemptionPremium), null], [`${d.credit > 0 ? 'Rise' : 'Fall'} in cash credit`, d.credit, null], ['Interest paid', -paid.interest, null], ['Dividend paid', -paid.dividend, null],
            ['**C. Net cash used in financing activities**', null, x.financing],
            [`**Net ${x.net > 0 ? 'rise' : 'fall'} in cash (A + B + C)**`, null, x.net], ['Cash and bank on 1 April 2026', null, cash0], ['**Cash and bank on 31 March 2027**', null, x.closing],
          ], ['₹', '₹']),
        ],
      },
      {
        text: `**Deals without cash**, described below the statement:\n- Bonus shares of ${inr(bonus)} issued out of General Reserve\n- Debentures of ${inr(converted)} converted into equity shares\n\n**Check.** ${num(cash0)} ${change(x.net)} = ${inr(x.closing)}, which is the cash and bank balance in the second Balance Sheet.`,
      },
    ],
    guide: [
      step(1, `Net profit before tax of ${inr(profit)}, with both transfers added back`),
      step(1, `Depreciation, goodwill, loss, profit and interest treated correctly, giving ${inr(x.operatingProfit)}`),
      step(0.5, 'Three working capital changes with the right sign, and nothing else among them'),
      step(0.5, `Tax paid of ${inr(paid.tax)}, and net operating cash of ${inr(x.operating)}`),
      step(0.5, `Plant bought for ${inr(bought)}, from the account at cost`),
      step(1, `Machine at ${inr(book - loss)} and investments at ${inr(investSold + gain)} under investing`),
      step(1, `Shares for cash at ${inr(issue + issuePremium)}, without the bonus shares and the conversion`),
      step(0.5, `Redemption at ${inr(redeemed + redemptionPremium)}, with the premium`),
      step(0.5, `Interest paid ${inr(paid.interest)} and dividend paid ${inr(paid.dividend)}, from the unpaid balances`),
      step(0.5, 'The two deals without cash described below the statement'),
    ],
    watch: [
      'General Reserve moved for two reasons. The bonus issue hides a part of the transfer from profit.',
      'The premium on redemption was met from Securities Premium. The profit has not felt it, so nothing is added back.',
      'Interest accrued, unpaid dividend and cash credit are current liabilities, but they are not working capital in this statement.',
      `If the statement does not end at the balance of the second Balance Sheet, look for the line. Do not put in a balancing figure.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const up = (l: string) => figure(s, l, 2) - figure(s, l, 1);
  const was = (l: string) => figure(s, l, 1);
  const [dividend, tax, bonus] = [g(/dividend of ₹ ([\d,]+)/), g(/tax charge was ₹ ([\d,]+)/), g(/Bonus shares of ₹ ([\d,]+)/)];
  const [redeemed, issue, pct, converted] = [g(/Preference shares of ₹ ([\d,]+)/), g(/equity shares of ₹ ([\d,]+)/), g(/at a premium of (\d+)%\. The rest/), g(/Debentures of ₹ ([\d,]+)/)];
  const [cost, dep, loss, investments, gain] = [g(/had cost ₹ ([\d,]+), with/), g(/accumulated depreciation of ₹ ([\d,]+)/), g(/loss of ₹ ([\d,]+)/), g(/Investments that had cost ₹ ([\d,]+)/), g(/profit of ₹ ([\d,]+)/)];
  if (up('Equity share capital') !== bonus + issue + converted) return false;
  const profit = up('Surplus') + up('General Reserve') + bonus + (redeemed - issue) + dividend + tax;
  const interest = was('10% Debentures') / 10;
  // Depreciation from the printed rows, whose figures stand in brackets.
  const row = (s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === 'Less: Accumulated depreciation') ?? [];
  const [d0, d1] = [row[1], row[2]].map((c) => Number((c ?? '').replace(/[(),]/g, ''))) as [number, number];
  const before = profit + (d1 - d0 + dep) - up('Goodwill') + loss - gain + interest;
  const operating = before - up('Inventories') - up('Trade receivables') + up('Trade payables') - (tax - up('Provision for tax, less advance tax'));
  const plant = up('Plant, at cost') + cost;
  const investing = plant - (cost - dep - loss) - (investments + gain);
  const financing = redeemed * 1.1 - issue * (1 + pct / 100) - up('Cash credit from a bank') + (interest - up('Interest accrued on debentures')) + (dividend - up('Unpaid dividend'));
  return Math.abs(operating - investing - financing - up('Cash and bank')) < 0.01 && agrees(s, { profit, before, operating, plant, investing, financing: Math.round(financing) });
}

export const statementUnit = wholeQuestion(unitsFor('A77')(1, 'A company’s cash flow statement', 'The whole statement from two balance sheets and six notes, indirect method', { build, verify }));
