/**
 * A77 figure templates: a company's cash flow statement from two balance sheets and notes. Reserves, adjustments, working capital under the heads of
 * Schedule III, plant and investments, shares and debentures, the direct method. Each `check` works the figure again from the printed question.
 */
import { cameIn, companyCashFlow, wentOut } from '@/engine/accounting/companyCashFlow';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, rupees as r } from '../C/costing.shared';
import { after, line, listTemplate, pickCompany, twoMarks } from './A73.shared';
import { rise, twoYears } from './A77.shared';


// ---------------------------------------------------------------- c1: from the reserves to the profit

const profitFromReserves = twoMarks(
  figureTemplate({
    id: 'A77.profit-after-tax-from-two-reserves',
    conceptId: 'c1',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const profit = rng.step(8_00_000, 16_00_000, 40_000);
      const bonus = rng.step(1_00_000, 3_00_000, 50_000);
      const transfer = bonus + rng.step(50_000, 1_50_000, 25_000);
      const interim = rng.step(1_20_000, 3_00_000, 20_000);
      const final = rng.step(1_50_000, 3_60_000, 30_000);
      const [g0, s0] = [rng.step(5_00_000, 9_00_000, 50_000), rng.step(4_00_000, 9_00_000, 50_000)];
      const s1 = s0 + profit - transfer - interim - final;
      const g1 = g0 + transfer - bonus;
      const answer = profit;
      if (s1 <= 50_000) return null;
      return {
        text: `These balances are from two balance sheets of ${pickCompany(rng)}. In 2026-27 it issued bonus shares of ${r(bonus)} out of General Reserve. It paid the final dividend of 2025-26, ${r(final)}, and an interim dividend of ${r(interim)}. What was its profit after tax for 2026-27?`,
        tables: twoYears([['General Reserve', g0, g1], ['Surplus', s0, s1]]),
        hints: ['Find the transfer to General Reserve first. The bonus issue hides a part of it.'],
        working: [
          { title: 'Transfer to General Reserve', text: `${r(g1)} − ${r(g0)} + ${r(bonus)} = ${r(transfer)}` },
          { title: 'Rise in Surplus', text: `${r(s1)} − ${r(s0)} = ${s1 >= s0 ? r(s1 - s0) : `a fall of ${r(s0 - s1)}`}` },
          { title: 'Profit after tax', text: `${s1 >= s0 ? r(s1 - s0) : `− ${r(s0 - s1)}`} + ${r(transfer)} + ${r(final)} + ${r(interim)} = ${r(answer)}` },
        ],
        explanation: 'Everything that left Surplus during the year is added back to the change in it: the transfer and both dividends paid.',
        answer,
        errors: [
          err(answer - bonus, 'Took the rise in General Reserve as the transfer.', 'The bonus issue took a part of the reserve away, so the transfer was larger than the rise.', true),
          err(answer - final, 'Left out the final dividend of last year.', 'It was declared and paid this year, so it came out of Surplus this year.'),
          err(answer + bonus, 'Added the bonus issue once more.', 'The bonus shares came out of General Reserve and not out of Surplus.'),
          err(answer - transfer, 'Left out the transfer to General Reserve.', 'It was made out of the profit of the year.'),
          err(answer + interim, 'Added the interim dividend twice.', 'It left Surplus once.'),
        ],
      };
    },
    check: (q) => rise(q, 'Surplus') + rise(q, 'General Reserve') + after(q, 'bonus shares of') + after(q, '2025-26,') + after(q, 'interim dividend of'),
  }),
);

const dividendPaid = twoMarks(
  figureTemplate({
    id: 'A77.dividend-paid-in-cash',
    conceptId: 'c5',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const final = rng.step(4_00_000, 9_00_000, 50_000);
      const interim = rng.step(2_00_000, 3_60_000, 20_000);
      const [u0, u1] = [rng.step(10_000, 40_000, 5000), rng.step(10_000, 60_000, 5000)];
      const proposed = final + rng.step(1_00_000, 2_00_000, 50_000);
      const answer = wentOut({ open: u0, close: u1, in: [final, interim] });
      if (u0 === u1) return null;
      return {
        text: `In 2026-27 the shareholders of ${pickCompany(rng)} declared the final dividend of 2025-26, ${r(final)}. The board also declared an interim dividend of ${r(interim)}. For 2026-27 it has proposed a final dividend of ${r(proposed)}. Unpaid dividend is shown below. How much dividend was paid in cash during 2026-27?`,
        tables: twoYears([['Unpaid dividend, under other current liabilities', u0, u1]]),
        hints: ['Which dividends became payable during the year? Then allow for what was unpaid at each end.'],
        working: [
          { title: 'Became payable in the year', text: `${r(final)} + ${r(interim)} = ${r(final + interim)}` },
          { title: 'Paid', text: `${r(u0)} + ${r(final + interim)} − ${r(u1)} = ${r(answer)}` },
        ],
        explanation: 'The dividend proposed for 2026-27 becomes payable only when the shareholders declare it in the next year. The notes give it, and no cash has moved.',
        answer,
        errors: [
          err(answer - final + proposed, 'Took the dividend proposed for this year.', 'It has not been declared yet. The final dividend of last year was paid this year.', true),
          err(final + interim, 'Ignored the unpaid dividend.', 'Cash paid is what became payable, corrected for the unpaid sums at both ends.'),
          err(final + interim - u0 + u1, 'Turned the two unpaid balances round.', 'What was unpaid at the start was paid this year, and what is unpaid at the end was not.'),
          err(answer - interim, 'Left out the interim dividend.', 'It was declared and paid during the year.'),
          err(answer - final, 'Left out the final dividend.', 'The dividend of last year was paid this year.'),
        ],
      };
    },
    check: (q) => after(q, '2025-26,') + after(q, 'interim dividend of') - rise(q, 'Unpaid dividend, under other current liabilities'),
  }),
);

// ---------------------------------------------------------------- c2: adjustments

const addedBack = listTemplate({
  id: 'A77.net-adjustment-to-profit',
  conceptId: 'c2',
  difficulty: 'medium',
  ask: (who) => `${who} makes tyres. The indirect method starts from its profit before tax. What net amount is added for the items below, before any change in working capital?`,
  head: 'Item, as found in the accounts and their notes',
  show: 8,
  pool: [
    line('Depreciation and amortisation', [6_00_000, 12_00_000, 40_000], 1, 'Left out depreciation.', 'It lowered the profit without any payment.', { always: true }),
    line('Interest on debentures', [2_10_000, 5_00_000, 30_000], 1, 'Left out the interest.', 'It is taken out of operating activities and shown under financing.', { always: true }),
    line('Profit on sale of investments', [80_000, 2_60_000, 20_000], -1, 'Left the profit on investments in place.', 'The full price is shown under investing, so the profit comes off here.', { always: true, key: true }),
    line('Interest earned on bank deposits', [60_000, 1_90_000, 11_000], -1, 'Left the interest earned in place.', 'For a manufacturer it is an investing receipt.', { key: true }),
    line('Premium paid on redeeming debentures, charged to profit', [40_000, 1_40_000, 13_000], 1, 'Left out the premium on redemption.', 'It is a part of the financing payment, so it must not reduce operating cash.', { key: true }),
    line('Loss on a machine scrapped for nothing', [50_000, 2_10_000, 17_000], 1, 'Left out the loss on the scrapped machine.', 'It lowered the profit, and no cash was paid.', { key: true }),
    line('Salaries paid', [9_00_000, 16_00_000, 70_000], 0, 'Added back salaries.', 'They are a cash cost of the main business, so nothing is adjusted.'),
    line('Transfer to General Reserve', [1_00_000, 3_00_000, 50_000], 0, 'Added back the transfer to General Reserve.', 'The start is profit before tax, which has not felt the transfer.', { key: true }),
    line('Provision for tax of the year', [3_40_000, 7_00_000, 45_000], 0, 'Added back the provision for tax.', 'Profit before tax has not felt it. Tax paid is deducted later.'),
  ],
  result: 'Net amount added',
  hints: ['For each line ask two questions. Did it change the profit before tax? Did operating cash change by the same sum?'],
  explanation: 'Items that lowered profit without using operating cash are added. Incomes of other groups are taken off.',
});

const grossDebtors = twoMarks(
  figureTemplate({
    id: 'A77.receivables-with-a-provision',
    conceptId: 'c2',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const [d0, d1] = [rng.step(8_00_000, 14_00_000, 40_000), rng.step(9_00_000, 18_00_000, 50_000)];
      const [p0, p1] = [rng.step(20_000, 60_000, 5000), rng.step(30_000, 1_10_000, 5000)];
      const before0 = rng.step(20_00_000, 36_00_000, 1_00_000);
      const provision = p1 - p0;
      const change = d1 - d0;
      if (provision < 10_000 || change < 60_000 || change === provision) return null;
      const answer = before0 + provision - change;
      return {
        text: `The operating profit of ${pickCompany(rng)} before these two matters is ${r(before0)}. It has been worked out from a profit that bears the rise in the provision for doubtful debts, and nothing has been adjusted for this rise. No debts were written off. The balances are below. After adjusting for the provision and for trade receivables, what is the cash generated?`,
        tables: twoYears([['Trade receivables, gross', d0, d1], ['Provision for doubtful debts', p0, p1]]),
        hints: ['Adding back the provision and taking receivables gross is one way. Taking receivables net is the other. Do not mix them.'],
        working: [
          { title: 'Provision', text: `Rise of ${r(p1)} − ${r(p0)} = ${r(provision)}, added as a charge without cash` },
          { title: 'Receivables, gross', text: `Rise of ${r(d1)} − ${r(d0)} = ${r(change)}, deducted` },
          { title: 'Cash generated', text: `${r(before0)} + ${r(provision)} − ${r(change)} = ${r(answer)}` },
          { title: 'The other way', text: `Net receivables rise from ${r(d0 - p0)} to ${r(d1 - p1)}: ${r(before0)} − ${r(change - provision)} = ${r(answer)}` },
        ],
        explanation: 'Both ways lead to one figure. If the provision is added back and receivables are also taken net, it is counted twice.',
        answer,
        errors: [
          err(answer + provision, 'Added back the provision and used net receivables as well.', 'The provision is then counted twice.', true),
          err(answer - provision, 'Left out the provision and used gross receivables.', 'The rise in the provision lowered the profit without any payment.'),
          err(answer - 2 * provision, 'Deducted the rise in the provision.', 'It is a charge without cash, so it is added.'),
          err(before0 + provision + change, 'Added the rise in receivables.', 'Customers owe more, so less cash has come in.'),
          err(before0 + provision, 'Left out the change in receivables.', 'Sales that are not yet paid for have brought no cash.'),
        ],
      };
    },
    check: (q) => after(q, 'two matters is') + rise(q, 'Provision for doubtful debts') - rise(q, 'Trade receivables, gross'),
  }),
);

// ---------------------------------------------------------------- c3: working capital under the heads of Schedule III

const working = twoMarks(
  figureTemplate({
    id: 'A77.cash-from-working-capital',
    conceptId: 'c3',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const x = (lo: number, hi: number, st: number) => rng.step(lo, hi, st);
      const base = { stock: x(8_00_000, 14_00_000, 50_000), debtors: x(6_00_000, 12_00_000, 50_000), payables: x(5_00_000, 9_00_000, 50_000), prepaid: x(40_000, 90_000, 10_000), interest: x(30_000, 80_000, 10_000), maturities: x(3_00_000, 6_00_000, 50_000), dividend: x(10_000, 30_000, 5000) };
      const d = { stock: -x(60_000, 2_20_000, 20_000), debtors: -x(50_000, 1_90_000, 30_000), payables: x(40_000, 1_60_000, 15_000), prepaid: -x(10_000, 30_000, 10_000), interest: x(10_000, 40_000, 5000), maturities: x(1_00_000, 2_50_000, 25_000), dividend: x(5000, 20_000, 5000) };
      const falls = -d.stock - d.debtors + d.payables - d.prepaid;
      if (falls < 60_000) return null;
      const line2 = (l: string, k: keyof typeof base) => [l, base[k], base[k] + d[k]] as const;
      return {
        text: `${pickCompany(rng)} has these current items in two balance sheets. What net amount do changes in working capital add to operating cash in 2026-27?`,
        tables: twoYears([
          line2('Inventories', 'stock'), line2('Trade receivables', 'debtors'), line2('Prepaid expenses', 'prepaid'), line2('Trade payables', 'payables'),
          line2('Current maturities of a term loan', 'maturities'), line2('Interest accrued on borrowings', 'interest'), line2('Unpaid dividend', 'dividend'),
        ]),
        hints: ['Not every current liability belongs to operations. Which three of these belong to financing?'],
        working: [
          { title: 'Falls in current assets', text: `Inventories ${r(-d.stock)}, trade receivables ${r(-d.debtors)}, prepaid expenses ${r(-d.prepaid)}` },
          { title: 'Rise in a current liability', text: `Trade payables ${r(d.payables)}` },
          { title: 'Net amount added', text: `${r(-d.stock)} + ${r(-d.debtors)} + ${r(-d.prepaid)} + ${r(d.payables)} = ${r(falls)}` },
        ],
        explanation: 'The loan, its interest and the dividend are dealt with under financing. The heading “current liabilities” in the Balance Sheet does not decide the matter.',
        answer: falls,
        errors: [
          err(falls + d.maturities, 'Took current maturities as working capital.', 'They are a part of a loan. Their change comes from borrowing and repaying.', true),
          err(falls + d.interest, 'Took interest accrued as working capital.', 'It is used to find the interest paid, which is a financing payment for this company.'),
          err(falls + d.dividend + d.interest + d.maturities, 'Took all current liabilities.', 'Only those that arise from operations are working capital here.'),
          err(falls - 2 * d.payables, 'Deducted the rise in trade payables.', 'Suppliers were paid later, so more cash stayed in the company.'),
          err(falls + d.prepaid, 'Left out prepaid expenses.', 'Less was paid in advance, so the fall sets cash free.'),
          err(falls + 2 * d.debtors, 'Deducted the fall in trade receivables.', 'Customers paid more than the sales of the year.'),
        ],
      };
    },
    check: (q) => rise(q, 'Trade payables') - rise(q, 'Inventories') - rise(q, 'Trade receivables') - rise(q, 'Prepaid expenses'),
  }),
);

const generated = twoMarks(
  figureTemplate({
    id: 'A77.operating-cash-after-tax',
    conceptId: 'c3',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const profit = rng.step(14_00_000, 30_00_000, 1_00_000);
      const [i0, i1] = [rng.step(5_00_000, 9_00_000, 50_000), rng.step(5_00_000, 11_00_000, 50_000)];
      const [m0, m1] = [rng.step(80_000, 2_00_000, 20_000), rng.step(1_00_000, 3_40_000, 30_000)];
      const [t0, t1] = [rng.step(1_00_000, 2_40_000, 20_000), rng.step(60_000, 2_60_000, 20_000)];
      const charge = rng.step(4_00_000, 8_00_000, 40_000);
      const tax = wentOut({ open: t0, close: t1, in: [charge] });
      const x = companyCashFlow({ profitBeforeTax: profit, adjustments: [], workingCapital: [i0 - i1], taxPaid: tax, investing: [], financing: [], opening: 0 });
      if (i0 === i1 || m1 <= m0 || t0 === t1 || m1 - m0 === Math.abs(i1 - i0)) return null;
      return {
        text: `Operating profit of ${pickCompany(rng)} before working capital changes is ${r(profit)}. The statement of profit and loss has a current tax charge of ${r(charge)}. From the balances below, what is the net cash from operating activities?`,
        tables: twoYears([['Inventories', i0, i1], ['Payable to the supplier of a machine', m0, m1], ['Short-term provision for tax, less advance tax', t0, t1]]),
        hints: ['Is the supplier of a machine a part of operations?', 'Work out the tax paid from the three tax figures.'],
        working: [
          { title: 'Working capital', text: `Inventories: ${i1 > i0 ? 'a rise' : 'a fall'} of ${r(Math.abs(i1 - i0))}, ${i1 > i0 ? 'deducted' : 'added'}` },
          { title: 'Tax paid', text: `${r(t0)} + ${r(charge)} − ${r(t1)} = ${r(tax)}` },
          { title: 'Net cash', text: `${r(profit)} ${i1 > i0 ? '−' : '+'} ${r(Math.abs(i1 - i0))} − ${r(tax)} = ${r(x.operating)}` },
        ],
        explanation: 'What is owed for a machine is used under investing, to find the cash paid for plant. It is no part of working capital here.',
        answer: x.operating,
        errors: [
          err(x.operating + m1 - m0, 'Took the supplier of the machine as a trade payable.', 'The rise belongs to investing: a part of the plant bought has not been paid for.', true),
          err(x.operating + tax - charge, 'Deducted the tax charge.', 'The statement shows tax paid, which allows for the provision at both ends.'),
          err(x.operating + 2 * (i1 - i0), 'Took the change in inventories the wrong way.', 'More stock uses cash, and less stock sets it free.'),
          err(x.operating + tax, 'Left out the tax.', 'Tax paid is an operating payment, unless it belongs to a deal of another group.'),
          err(x.operating + 2 * (t0 - t1), 'Turned the two tax balances round.', 'The provision at the start was paid this year.'),
        ],
      };
    },
    check: (q) => after(q, 'changes is') - rise(q, 'Inventories') - (after(q, 'tax charge of') - rise(q, 'Short-term provision for tax, less advance tax')),
  }),
);

// ---------------------------------------------------------------- c4: plant and investments

const depreciation = twoMarks(
  figureTemplate({
    id: 'A77.depreciation-of-the-year',
    conceptId: 'c4',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const open = rng.step(10_00_000, 20_00_000, 50_000);
      const charge = rng.step(4_00_000, 8_00_000, 30_000);
      const cost = rng.step(4_00_000, 8_00_000, 40_000);
      const dep = cost * rng.pick([0.4, 0.5, 0.75]);
      const close = open + charge - dep;
      if (dep === charge || cost === charge) return null;
      return {
        text: `Accumulated depreciation of ${pickCompany(rng)} appears below. During 2026-27 a machine that had cost ${r(cost)}, with accumulated depreciation of ${r(dep)}, was sold. How much depreciation was charged to profit in 2026-27?`,
        tables: twoYears([['Accumulated depreciation', open, close]]),
        hints: ['Picture the account. What was taken out of it when the machine was sold?'],
        working: [{ title: 'Charge of the year', text: `${r(close)} + ${r(dep)} − ${r(open)} = ${r(charge)}` }],
        explanation: 'The depreciation of the machine sold has left the account, so the charge is larger than the rise in the balance.',
        answer: charge,
        errors: [
          err(Math.abs(close - open), 'Took the change in the balance.', 'The sale took out the depreciation of the machine, which hides a part of the charge.', true),
          err(charge + cost - dep, 'Added back the cost of the machine.', 'Only its depreciation was in this account. The cost is in the account of the plant.'),
          err(charge + dep, 'Counted the depreciation of the machine twice.', 'It is added back once.'),
          err(Math.abs(charge - 2 * dep), 'Deducted the depreciation of the machine.', 'It left the account, so it is added back to find the charge.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => rise(q, 'Accumulated depreciation') + after(q, 'accumulated depreciation of'),
  }),
);

const plantBought = twoMarks(
  figureTemplate({
    id: 'A77.plant-bought-with-one-scrapped',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const open = rng.step(40_00_000, 70_00_000, 1_00_000);
      const sold = rng.step(4_00_000, 8_00_000, 40_000);
      const scrapped = rng.step(2_00_000, 5_00_000, 30_000);
      const bought = rng.step(15_00_000, 28_00_000, 1_00_000);
      const close = open + bought - sold - scrapped;
      const [m0, m1] = [rng.step(50_000, 1_50_000, 10_000), rng.step(1_00_000, 3_00_000, 20_000)];
      const price = rng.step(1_00_000, 3_00_000, 25_000);
      const answer = bought + m0 - m1;
      if (m0 === m1 || new Set([sold, scrapped, price, Math.abs(m1 - m0)]).size < 4) return null;
      return {
        text: `${pickCompany(rng)} keeps plant at cost and its depreciation in a separate account. In 2026-27 a machine that had cost ${r(sold)} was sold for ${r(price)}, and another that had cost ${r(scrapped)} was scrapped for nothing. From the balances below, how much was paid in cash for new plant?`,
        tables: twoYears([['Plant, at cost', open, close], ['Payable to suppliers of plant', m0, m1]]),
        hints: ['Two machines left the account at cost. Find what was bought, and then what was paid.'],
        working: [
          { title: 'Plant bought', text: `${r(close)} + ${r(sold)} + ${r(scrapped)} − ${r(open)} = ${r(cameIn({ open, close, out: [sold, scrapped] }))}` },
          { title: 'Paid in cash', text: `${r(m0)} + ${r(bought)} − ${r(m1)} = ${r(answer)}` },
        ],
        explanation: 'A scrapped machine brings no cash, but its cost has left the account all the same. The price of the machine sold is a separate receipt.',
        answer,
        errors: [
          err(answer - scrapped, 'Left out the machine that was scrapped.', 'Its cost was taken out of the account, so more was bought than the rise shows.', true),
          err(bought, 'Took the plant bought as the plant paid for.', 'A part of the price was still owed at each end of the year.'),
          err(answer - price, 'Deducted the price of the machine sold.', 'AS 3 shows the purchase and the sale separately.'),
          err(bought - m0 + m1, 'Turned the two payables round.', 'What was owed at the start was paid this year.'),
          err(answer - sold - scrapped, 'Took only the rise in the account.', 'The cost of the machines that left must be added back.'),
        ],
      };
    },
    check: (q) => rise(q, 'Plant, at cost') + after(q, 'cost') + grab(q, /another that had cost ₹ ([\d,]+)/) - rise(q, 'Payable to suppliers of plant'),
  }),
);

const investments = twoMarks(
  figureTemplate({
    id: 'A77.investments-sold-gain-to-capital-reserve',
    conceptId: 'c4',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const cost = rng.step(1_50_000, 4_00_000, 50_000);
      const gain = (cost * rng.pick([10, 20, 30])) / 100;
      const bought = rng.step(60_000, 2_40_000, 30_000);
      const open = cost + rng.step(3_00_000, 7_00_000, 50_000);
      const close = open + bought - cost;
      const c0 = rng.step(50_000, 2_00_000, 25_000);
      if (bought === cost || close === open) return null;
      return {
        text: `${pickCompany(rng)} sold some long-term investments during 2026-27 and credited the profit to Capital Reserve. It also bought new investments for ${r(bought)}. From the balances below, for how much were the investments sold?`,
        tables: twoYears([['Long-term investments, at cost', open, close], ['Capital Reserve', c0, c0 + gain]]),
        conventions: ['Follow the entries that the company made. AS 13 itself asks for such a profit to go through the statement of profit and loss.'],
        hints: ['Cost of what was sold from one account, and the profit from the other.'],
        working: [
          { title: 'Cost of investments sold', text: `${r(open)} + ${r(bought)} − ${r(close)} = ${r(cost)}` },
          { title: 'Profit', text: `${r(c0 + gain)} − ${r(c0)} = ${r(gain)}` },
          { title: 'Price', text: `${r(cost)} + ${r(gain)} = ${r(cost + gain)}` },
        ],
        explanation: `The profit went straight to a reserve, so nothing is taken off in operating activities. In accounts that follow AS 13, the gain of ${r(gain)} is in the profit of the year and is taken off there. The price under investing is the same in both cases.`,
        answer: cost + gain,
        errors: [
          err(cost, 'Gave the cost of the investments sold.', 'The rise in Capital Reserve is the profit on them, and it came in as cash too.', true),
          err(cost - gain, 'Deducted the profit.', 'They were sold above cost.'),
          err(cost + 2 * gain, 'Added the profit twice.', 'Cost plus profit is the price.'),
          err(Math.abs(open - close) + gain, 'Ignored the new investments.', 'Purchases of the year hide a part of what was sold.'),
          err(cost + c0 + gain, 'Added the whole of Capital Reserve.', 'Only the rise of the year comes from this sale.'),
        ],
      };
    },
    check: (q) => rise(q, 'Capital Reserve') - rise(q, 'Long-term investments, at cost') + after(q, 'investments for'),
  }),
);

const netInvesting = twoMarks(
  figureTemplate({
    id: 'A77.investing-when-a-business-is-bought',
    conceptId: 'c4',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const open = rng.step(30_00_000, 60_00_000, 1_00_000);
      const taken = rng.step(4_00_000, 9_00_000, 50_000);
      const stock = rng.step(1_00_000, 3_00_000, 25_000);
      const cash = rng.step(8_00_000, 16_00_000, 40_000);
      const dep = rng.step(3_00_000, 6_00_000, 30_000);
      const book = rng.step(1_00_000, 3_00_000, 20_000);
      const loss = rng.step(20_000, 60_000, 10_000);
      const price = book - loss;
      const close = open + taken + cash - dep - book;
      const answer = cash - price;
      return {
        text: `During 2026-27 ${pickCompany(rng)} took over a business with plant of ${r(taken)} and inventories of ${r(stock)}, and issued its own shares for the whole price. It sold a machine with a book value of ${r(book)} at a loss of ${r(loss)}. Depreciation for the year was ${r(dep)}. Plant is shown below at its net carrying amount. What is the net cash **used** in investing activities?`,
        tables: twoYears([['Plant, net of depreciation', open, close]]),
        hints: ['Find what was added to the plant. Which part of it cost no cash?'],
        working: [
          { title: 'Plant added', text: `${r(close)} + ${r(dep)} + ${r(book)} − ${r(open)} = ${r(taken + cash)}` },
          { title: 'Bought for cash', text: `${r(taken + cash)} − ${r(taken)} = ${r(cash)}` },
          { title: 'Machine sold', text: `${r(book)} − ${r(loss)} = ${r(price)}` },
          { title: 'Net cash used', text: `${r(cash)} − ${r(price)} = ${r(answer)}` },
        ],
        explanation: 'Assets taken over against shares are left out of the cash flow statement. The inventories taken over also have to be left out of the change in working capital.',
        answer,
        errors: [
          err(answer + taken, 'Took the plant of the business as bought for cash.', 'It was paid for in shares, so no cash moved.', true),
          err(cash - book, 'Took the book value as the price of the machine.', 'It was sold at a loss, so the price is lower.'),
          err(cash, 'Left out the sale of the machine.', 'Its price is an investing receipt.'),
          err(answer - 2 * loss, 'Added the loss to the book value.', 'A loss means that the price was below the book value.'),
          err(answer - dep, 'Left out the depreciation.', 'It lowered the balance, so it is added back to find what was bought.'),
        ],
      };
    },
    check: (q) => rise(q, 'Plant, net of depreciation') + after(q, 'the year was') + after(q, 'book value of') - after(q, 'plant of') - (after(q, 'book value of') - after(q, 'loss of')),
  }),
);

// ---------------------------------------------------------------- c5: shares and debentures

const sharesIssued = twoMarks(
  figureTemplate({
    id: 'A77.cash-from-an-issue-of-shares',
    conceptId: 'c5',
    difficulty: 'complex',
    format: RUPEES,
    build(rng) {
      const cash = rng.step(4_00_000, 9_00_000, 50_000);
      const pct = rng.pick([20, 30, 40, 50]);
      const premium = (cash * pct) / 100;
      const bonus = rng.step(2_00_000, 5_00_000, 50_000);
      const converted = rng.step(1_00_000, 3_00_000, 50_000);
      const open = rng.step(20_00_000, 40_00_000, 1_00_000);
      const s0 = bonus + rng.step(1_00_000, 4_00_000, 25_000);
      const costs = rng.step(10_000, 40_000, 5000);
      const s1 = s0 - bonus + premium - costs;
      const close = open + bonus + converted + cash;
      const answer = cash + premium;
      return {
        text: `During 2026-27 ${pickCompany(rng)} issued bonus shares of ${r(bonus)} out of Securities Premium, converted debentures of ${r(converted)} into equity shares of equal face value, and issued shares for cash at a premium. Expenses of that issue, ${r(costs)}, were paid and written off against Securities Premium. How much did the subscribers pay for the shares issued for cash?`,
        tables: twoYears([['Equity share capital', open, close], ['Securities Premium', s0, s1]]),
        hints: ['Take out of the rise in share capital what brought no cash. Then rebuild the premium.'],
        working: [
          { title: 'Face value issued for cash', text: `${r(close)} − ${r(open)} − ${r(bonus)} − ${r(converted)} = ${r(cash)}` },
          { title: 'Premium received', text: `${r(s1)} − ${r(s0)} + ${r(bonus)} + ${r(costs)} = ${r(premium)}` },
          { title: 'Paid by the subscribers', text: `${r(cash)} + ${r(premium)} = ${r(answer)}` },
        ],
        explanation: 'A bonus issue and a conversion raise share capital without cash. The expenses are a separate financing payment.',
        answer,
        errors: [
          err(answer + converted, 'Took the converted debentures as cash.', 'The holders gave up their debentures. They paid nothing.', true),
          err(answer - costs, 'Overlooked the expenses in Securities Premium.', 'They were taken out of the premium, so they are added back to find what came in.'),
          err(cash, 'Left out the premium.', 'Subscribers paid the premium as well as the face value.'),
          err(answer + bonus, 'Took the bonus shares as cash.', 'They were issued out of a reserve.'),
          err(cash + Math.max(s1 - s0, 0), 'Took the change in Securities Premium as the premium received.', 'The bonus issue and the expenses have reduced this account.'),
        ],
      };
    },
    check: (q) => rise(q, 'Equity share capital') + rise(q, 'Securities Premium') - after(q, 'debentures of') + after(q, 'issue,'),
  }),
);

const redeemed = twoMarks(
  figureTemplate({
    id: 'A77.debentures-redeemed-and-issued',
    conceptId: 'c5',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const open = rng.step(20_00_000, 40_00_000, 1_00_000);
      const out = rng.step(6_00_000, 12_00_000, 1_00_000);
      const pct = rng.pick([5, 8, 10]);
      const fresh = rng.step(2_00_000, 5_00_000, 50_000);
      const premium = (out * pct) / 100;
      const close = open + fresh - out;
      const answer = out + premium;
      return {
        text: `During 2026-27 ${pickCompany(rng)} issued debentures of ${r(fresh)} at par to the seller of a building in payment of the price, and redeemed old debentures at a premium of ${pct}%. The premium was charged to profit. How much cash was paid for the redemption?`,
        tables: twoYears([['Debentures', open, close]]),
        hints: ['Two things changed the balance. Find the face value of what was redeemed first.'],
        working: [
          { title: 'Face value redeemed', text: `${r(open)} + ${r(fresh)} − ${r(close)} = ${r(out)}` },
          { title: 'Paid', text: `${r(out)} + ${pct}% = ${r(answer)}` },
        ],
        explanation: 'The new debentures brought no cash, but they hide a part of the redemption. The premium is added back to profit, as the whole payment is shown under financing.',
        answer,
        errors: [
          err(Math.abs(open - close) * (1 + pct / 100), 'Ignored the new debentures.', 'They raised the balance, so more was redeemed than the fall shows.', true),
          err(out, 'Left out the premium.', 'The holders were paid the premium as well.'),
          err(out - premium, 'Deducted the premium.', 'A premium on redemption is paid on top of the face value.'),
          err(answer - fresh, 'Set the new debentures off against the payment.', 'They were given for a building and brought no cash.'),
          err(out + 2 * premium, 'Counted the premium twice.', 'It is paid once. Adding it back to profit is a matter of the operating group.'),
        ].filter((e) => e.value > 0 && Number.isInteger(e.value)),
      };
    },
    check: (q) => (after(q, 'debentures of') - rise(q, 'Debentures')) * (1 + grab(q, /premium of (\d+)%/) / 100),
  }),
);

const financing = listTemplate({
  id: 'A77.net-cash-used-in-financing',
  conceptId: 'c5',
  difficulty: 'medium',
  ask: (who) => `${who} is a manufacturer that follows AS 3. From these facts of 2026-27, what is its net cash **used** in financing activities?`,
  head: 'Fact',
  show: 8,
  pool: [
    line('Preference shares redeemed, face value', [6_00_000, 12_00_000, 50_000], 1, 'Left out the redemption.', 'It is paid to those who gave capital.', { always: true }),
    line('Premium paid on this redemption', [30_000, 90_000, 10_000], 1, 'Left out the premium.', 'It is a part of the price paid to the shareholders.', { always: true, key: true }),
    line('Term loan repaid', [3_00_000, 7_00_000, 40_000], 1, 'Left out the repayment.', 'A repayment of borrowings is a financing payment.', { always: true }),
    line('Received from a fresh issue of shares', [4_00_000, 9_00_000, 50_000], -1, 'Left out the money received on shares.', 'It is a financing receipt and lowers the net payment.', { always: true }),
    line('Interest paid on the term loan', [60_000, 1_80_000, 15_000], 1, 'Left out the interest.', 'For a manufacturer, interest paid is financing.', { key: true }),
    line('Transfer to Capital Redemption Reserve', [2_00_000, 4_40_000, 30_000], 0, 'Added the transfer to the reserve.', 'It is an entry between two reserves, and no cash moves.', { key: true }),
    line('Bonus shares issued', [1_50_000, 4_00_000, 25_000], 0, 'Took off the bonus shares.', 'They brought no cash.', { wrongly: -1, key: true }),
    line('Interest received on bonds held', [40_000, 1_30_000, 11_000], 0, 'Took off the interest received.', 'For a manufacturer it is an investing receipt.', { wrongly: -1 }),
  ],
  result: 'Net cash used in financing activities',
  hints: ['Take payments to lenders and shareholders, less what they brought in. Two of the facts moved no cash.'],
  explanation: 'Transfers between reserves and bonus issues change the Balance Sheet without any cash.',
});

// ---------------------------------------------------------------- c6: direct method and the closing check

const employees = twoMarks(
  figureTemplate({
    id: 'A77.cash-paid-to-employees',
    conceptId: 'c6',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const cost = rng.step(18_00_000, 36_00_000, 1_00_000);
      const [o0, o1] = [rng.step(80_000, 2_00_000, 10_000), rng.step(60_000, 2_40_000, 15_000)];
      const [a0, a1] = [rng.step(20_000, 80_000, 5000), rng.step(20_000, 90_000, 10_000)];
      if (o0 === o1 || a0 === a1 || Math.abs(o0 - o1) === Math.abs(a0 - a1)) return null;
      const answer = cost + o0 - o1 + a1 - a0;
      return {
        text: `Employee benefits expense of ${pickCompany(rng)} for 2026-27 is ${r(cost)}. By the direct method, how much was paid to employees in cash during the year?`,
        tables: twoYears([['Salaries unpaid', o0, o1], ['Advances to employees against salaries', a0, a1]]),
        hints: ['What was unpaid at the start was paid this year. What about an advance given this year for the next?'],
        working: [
          { title: 'Unpaid salaries', text: `${r(cost)} + ${r(o0)} − ${r(o1)} = ${r(cost + o0 - o1)}` },
          { title: 'Advances', text: `${r(cost + o0 - o1)} − ${r(a0)} + ${r(a1)} = ${r(answer)}` },
        ],
        explanation: 'A higher unpaid balance keeps cash in the company, and a higher advance takes cash out before it becomes an expense.',
        answer,
        errors: [
          err(cost - o0 + o1 + a1 - a0, 'Turned the unpaid salaries round.', 'Those of last year were paid this year, and those of this year will be paid next year.', true),
          err(cost + o0 - o1 + a0 - a1, 'Turned the advances round.', 'The closing advance was paid this year, before it became an expense.'),
          err(cost + o0 - o1, 'Left out the advances.', 'An advance is cash paid to employees.'),
          err(cost, 'Took the expense as the payment.', 'The two differ by what is unpaid or paid ahead at each end.'),
          err(cost + a1 - a0, 'Left out the unpaid salaries.', 'They decide how much of the expense was paid in the year.'),
        ],
      };
    },
    check: (q) => after(q, '2026-27 is') - rise(q, 'Salaries unpaid') + rise(q, 'Advances to employees against salaries'),
  }),
);

const expensesPaid = twoMarks(
  figureTemplate({
    id: 'A77.other-expenses-paid',
    conceptId: 'c6',
    difficulty: 'medium',
    format: RUPEES,
    build(rng) {
      const total = rng.step(14_00_000, 26_00_000, 50_000);
      const loss = rng.step(40_000, 1_20_000, 10_000);
      const provision = rng.step(20_000, 60_000, 5000);
      const [p0, p1] = [rng.step(30_000, 90_000, 5000), rng.step(40_000, 1_50_000, 10_000)];
      const [e0, e1] = [rng.step(50_000, 1_40_000, 10_000), rng.step(40_000, 1_60_000, 15_000)];
      if (p0 === p1 || e0 === e1 || Math.abs(p1 - p0) === Math.abs(e1 - e0)) return null;
      const answer = total - loss - provision + (p1 - p0) - (e1 - e0);
      return {
        text: `Other expenses charged to profit by ${pickCompany(rng)} are ${r(total)}. They include a loss of ${r(loss)} on the sale of a machine and a rise of ${r(provision)} in the provision for doubtful debts. By the direct method, how much cash was paid for other expenses in the year?`,
        tables: twoYears([['Prepaid expenses', p0, p1], ['Unpaid expenses', e0, e1]]),
        hints: ['Take out the charges that are not payments. Then allow for prepaid and unpaid expenses.'],
        working: [
          { title: 'Expenses that need cash', text: `${r(total)} − ${r(loss)} − ${r(provision)} = ${r(total - loss - provision)}` },
          { title: 'Prepaid', text: `${r(p1)} − ${r(p0)}: ${p1 > p0 ? 'more was paid ahead, so add' : 'less was paid ahead, so deduct'} ${r(Math.abs(p1 - p0))}` },
          { title: 'Unpaid', text: `${r(e1)} − ${r(e0)}: ${e1 > e0 ? 'more is still owed, so deduct' : 'less is still owed, so add'} ${r(Math.abs(e1 - e0))}` },
          { title: 'Paid', text: r(answer) },
        ],
        explanation: 'The direct method shows gross payments, so charges without cash never enter it.',
        answer,
        errors: [
          err(answer + loss + provision, 'Left the charges without cash in the figure.', 'Neither the loss nor the provision was a payment.', true),
          err(answer - 2 * (p1 - p0), 'Turned the prepaid expenses round.', 'The closing prepaid sum was paid this year for the next.'),
          err(answer + 2 * (e1 - e0), 'Turned the unpaid expenses round.', 'The closing unpaid sum will be paid next year.'),
          err(total - loss - provision, 'Left out prepaid and unpaid expenses.', 'Payments differ from the expense by these balances.'),
          err(answer + provision, 'Left the provision in the figure.', 'A provision is a charge and not a payment.'),
        ],
      };
    },
    check: (q) => after(q, 'are') - after(q, 'loss of') - after(q, 'rise of') + rise(q, 'Prepaid expenses') - rise(q, 'Unpaid expenses'),
  }),
);

const closing = twoMarks(
  figureTemplate({
    id: 'A77.cash-at-the-end-of-the-year',
    conceptId: 'c6',
    difficulty: 'easy',
    format: RUPEES,
    build(rng) {
      const open = rng.step(1_50_000, 5_00_000, 10_000);
      const operating = rng.step(8_00_000, 16_00_000, 50_000);
      const investing = rng.step(6_00_000, 14_00_000, 40_000);
      const up = rng.bool();
      const financing = rng.step(1_00_000, 5_00_000, 30_000);
      const exchange = rng.step(8000, 30_000, 2000) * rng.pick([1, -1]);
      const x = companyCashFlow({ profitBeforeTax: operating, adjustments: [], workingCapital: [], taxPaid: 0, investing: [-investing], financing: [up ? financing : -financing], opening: open, exchange });
      if (x.closing < 60_000 || Math.abs(x.net) < 20_000) return null;
      return {
        text: `Cash and cash equivalents of ${pickCompany(rng)} were ${r(open)} on 1 April 2026. In 2026-27 operating activities brought in ${r(operating)}, investing activities used ${r(investing)}, and financing activities ${up ? 'brought in' : 'used'} ${r(financing)}. A new exchange rate ${exchange > 0 ? 'raised' : 'lowered'} the rupee value of its dollar account by ${r(Math.abs(exchange))}. What are its cash and cash equivalents on 31 March 2027?`,
        hints: ['Add up the three groups. Then deal with the exchange rate on a line of its own.'],
        working: [
          { title: 'Net change from the three groups', text: `${r(operating)} − ${r(investing)} ${up ? '+' : '−'} ${r(financing)} = ${x.net < 0 ? `a fall of ${r(-x.net)}` : r(x.net)}` },
          { title: 'Closing balance', text: `${r(open)} ${x.net < 0 ? '−' : '+'} ${r(Math.abs(x.net))} ${exchange > 0 ? '+' : '−'} ${r(Math.abs(exchange))} = ${r(x.closing)}` },
        ],
        explanation: 'The effect of the exchange rate is no cash flow, but without it the opening and the closing balance would not agree.',
        answer: x.closing,
        errors: [
          err(x.closing - exchange, 'Left out the effect of the exchange rate.', 'The dollar account is worth another sum in rupees, and the closing balance includes it.', true),
          err(x.closing - 2 * exchange, 'Took the exchange effect the wrong way.', exchange > 0 ? 'The rupee value rose.' : 'The rupee value fell.'),
          err(Math.abs(x.net), 'Left out the opening balance.', 'The three groups explain only the change.'),
          err(x.closing + (up ? -2 : 2) * financing, 'Took the financing figure with the wrong sign.', up ? 'Financing brought cash in.' : 'Financing used cash.'),
          err(x.closing - open + open * 2, 'Added the opening balance twice.', 'It is added once.'),
        ].filter((e) => e.value > 0),
      };
    },
    check: (q) => {
      const g = (re: RegExp) => grab(q, re);
      return after(q, 'were') + g(/operating activities brought in ₹ ([\d,]+)/) - after(q, 'investing activities used') + (/financing activities brought/.test(q.prompt.text) ? 1 : -1) * g(/financing activities (?:brought in|used) ₹ ([\d,]+)/) + (/rate raised/.test(q.prompt.text) ? 1 : -1) * after(q, 'account by');
    },
  }),
);

const gap = twoMarks(
  computedTextTemplate({
    id: 'A77.slip-that-explains-the-gap',
    conceptId: 'c6',
    difficulty: 'complex',
    build(rng) {
      const u = rng.step(20_000, 80_000, 5000);
      const over = rng.bool();
      // Each slip: how it reads, and by how much it makes the statement's closing cash too high (+) or too low (−).
      const slips = [
        { text: `A profit of ${r(u)} on the sale of a machine was added in place of being taken off`, by: 2 * u },
        { text: `A rise of ${r(2 * u)} in unpaid dividend was left out in working out the dividend paid`, by: -2 * u },
        { text: `A loss of ${r(u)} on the sale of investments was taken off in place of being added`, by: -2 * u },
        { text: `A fall of ${r(u)} in trade payables was added in place of being taken off`, by: 2 * u },
        { text: `Interest accrued of ${r(2 * u)}, not yet paid, was treated as paid`, by: -2 * u },
        { text: `Tax paid of ${r(2 * u)} was left out`, by: 2 * u },
      ];
      const right = rng.pick(slips.filter((s) => (over ? s.by === 2 * u : s.by === -2 * u)));
      const wrong = rng.pick(slips.filter((s) => (over ? s.by === -2 * u : s.by === 2 * u)));
      return {
        text: `A trainee at ${pickCompany(rng)} has prepared the cash flow statement for 2026-27. The closing cash in it is ${r(2 * u)} ${over ? 'more' : 'less'} than the bank balance in the Balance Sheet, which is right. Only one slip was made. Which one explains the gap?`,
        hints: ['For each slip ask two things: does it make the cash too high or too low, and by the sum itself or by double the sum?'],
        working: [
          { title: 'Needed', text: `A slip that makes cash ${r(2 * u)} too ${over ? 'high' : 'low'}` },
          { title: right.text, text: `Cash is too ${over ? 'high' : 'low'} by ${r(2 * u)}${right.text.includes(r(2 * u)) ? '' : `, as a sum put on the wrong side counts twice: 2 × ${r(u)}`}` },
        ],
        explanation: 'A line that is left out makes a gap of its own size. A line put on the wrong side makes a gap of twice its size.',
        correct: right.text,
        errors: [
          err(wrong.text, 'Found the size of the gap and not its direction.', `This slip makes the closing cash too ${over ? 'low' : 'high'}.`, true),
err(over ? `Depreciation of ${r(3 * u)} was added twice` : `Depreciation of ${r(3 * u)} was left out`, 'Looked at the direction only.', `The gap from this slip is ${r(3 * u)}.`),
          err(over ? `A receipt of ${r(u)} from the sale of a machine was entered twice` : `A receipt of ${r(u)} from the sale of a machine was left out`, 'Forgot that this slip counts once.', `It makes a gap of ${r(u)} only.`),
        ],
      };
    },
    check(q) {
      const [, amount, way] = /in it is ₹ ([\d,]+) (more|less) than/.exec(q.prompt.text) ?? [];
      const target = (way === 'more' ? 1 : -1) * Number((amount ?? '').replace(/,/g, ''));
      const effect = (t: string): number => {
        const [x = NaN] = [...t.matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
        if (/profit of|fall of/.test(t)) return 2 * x;
        if (/loss of/.test(t)) return -2 * x;
        if (/unpaid dividend|Interest accrued/.test(t)) return -x;
        if (/Tax paid/.test(t)) return x;
        return /twice/.test(t) ? x : -x;
      };
      return q.options.map((o) => o.text).filter((t) => effect(t) === target).join('/');
    },
  }),
);

export const figureTemplates: Template[] = [
  profitFromReserves, dividendPaid, addedBack, grossDebtors, working, generated, depreciation, plantBought, investments, netInvesting, sharesIssued, redeemed, financing, employees, expensesPaid, closing, gap,
];
