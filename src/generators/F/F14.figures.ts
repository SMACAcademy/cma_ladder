/**
 * F14 figure templates: the lines of a cash flow statement under AS 3 by both methods, with tax, interest and dividends
 * in their places, and free cash flow. Each `check` reads the print and works the figure by another road.
 */
import { addedInYear, paidInYear, purchasesOf, receivedInYear } from '@/engine/finance/statements';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, money, percents, pickCompany, rupees, sum, twoMarks, val, valOr0, whole } from './F10.shared';

const AS3 = 'The statement follows AS 3 for a company that is not a financial enterprise.';

// ---------------------------------------------------------------- c1: cash and cash equivalents

const equivalents = figureTemplate({
  id: 'F14.cash-and-equivalents-held',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [hand, bank, bills, long, shares, debtors] = [t * rng.int(4, 20), t * rng.int(40, 160), t * rng.int(30, 120), t * rng.int(50, 200), t * rng.int(25, 110), t * rng.int(60, 180)];
    const answer = hand + bank + bills;
    if (new Set([hand, bank, bills, long, shares, debtors]).size < 6) return null;
    return {
      text: `These are among the assets of ${pickCompany(rng)} on 31 March 2027. What figure of cash and cash equivalents closes its cash flow statement?`,
      tables: [money([['Cash in hand', hand], ['Current account with a bank', bank], ['Treasury bills bought on 1 March 2027, due on 20 May 2027', bills], ['Bank deposit made on 1 January 2027 for one year', long], ['Listed equity shares, held to sell soon', shares], ['Trade debtors, due in April 2027', debtors]], ['Asset', 'Amount'])],
      conventions: ['AS 3 applies. The treasury bills are held to meet short-term payments.'],
      hints: ['Two tests: about three months or less from purchase, and hardly any risk of a change in value.'],
      working: [
        { title: 'Cash', text: `${rupees(hand)} + ${rupees(bank)} = ${rupees(hand + bank)}` },
        { title: 'Cash equivalents', text: `Treasury bills due within three months of purchase: ${rupees(bills)}` },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: 'The one-year deposit is too long, the shares can change in value, and debtors are not cash.',
      answer,
      errors: [
        err(answer + long, 'Counted the one-year deposit.', 'It was made for more than three months, so it is an investment.', true),
        err(answer + shares, 'Counted the shares.', 'Their value can change, however quickly they can be sold.'),
        err(hand + bank, 'Left out the treasury bills.', 'They fall due within three months of purchase and carry hardly any risk.'),
        err(answer + debtors, 'Counted the debtors.', 'They are not cash until they pay.'),
        err(answer - hand, 'Left out the cash in hand.', 'Cash is cash in hand and money in the bank that can be drawn on demand.'),
      ],
    };
  },
  check: (q) => val(q, 'Cash in hand') + val(q, 'Current account with a bank') + val(q, 'Treasury bills bought on 1 March 2027, due on 20 May 2027'),
});

// ---------------------------------------------------------------- c2: tax and interest, and the type of enterprise

const taxPaid = figureTemplate({
  id: 'F14.tax-paid-in-the-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [open, charge, gap] = [5000 * rng.int(8, 40), 5000 * rng.int(20, 90), 5000 * rng.int(2, 12) * (rng.bool() ? 1 : -1)];
    const close = open + gap;
    const paid = paidInYear(open, charge, close);
    if (close < 20_000 || open === charge) return null;
    return {
      text: `The balance sheets of ${pickCompany(rng)} show a provision for tax of ${rupees(open)} last year and ${rupees(close)} this year. The profit and loss account of this year was charged with tax of ${rupees(charge)}. How much tax was paid in the year?`,
      hints: ['Think of the provision as an account. What came in, and what is left?'],
      working: [{ title: 'Tax paid', text: `${rupees(open)} + ${rupees(charge)} − ${rupees(close)} = ${rupees(paid)}` }],
      explanation: `This goes into operating activities as cash paid. The charge of ${rupees(charge)} is not what was paid.`,
      answer: paid,
      errors: [
        err(close + charge - open, 'Exchanged the opening and closing provisions.', 'What was owed at the start is added. What is still owed at the end is taken off.', true),
        err(charge, 'Took the charge as the payment.', 'The provision changed, so the two differ.'),
        err(open, 'Took last year’s provision as the payment.', 'That holds only if nothing of this year’s tax was paid and nothing of last year’s is left.'),
        err(open + charge, 'Forgot the tax still owed.', 'The closing provision has not been paid.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, close = NaN, charge = NaN] = amounts(q);
    return charge - (close - open);
  },
});

const financeCompany = figureTemplate({
  id: 'F14.operating-cash-of-a-finance-company',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const lender = rng.bool();
    const [received, paid, wages, tax, dividendIn, dividendOut] = [t * rng.int(90, 200), t * rng.int(30, 80), t * rng.int(12, 30), t * rng.int(6, 20), t * rng.int(4, 11), t * rng.int(12, 28)];
    const base = received - wages - tax;
    const answer = lender ? base - paid + dividendIn : base;
    const labels = lender ? ['Interest received on loans to customers', 'Interest paid to depositors'] : ['Cash received from customers, less paid to suppliers', 'Interest paid on debentures'];
    if (new Set([wages, tax, dividendIn, dividendOut]).size < 4) return null;
    return {
      text: `${pickCompany(rng)} is ${lender ? 'a finance company. Lending money is its main business' : 'a maker of furniture'}. From its cash book, what is the net cash from operating activities?`,
      tables: [money([[labels[0] as string, received], [labels[1] as string, paid], ['Wages and office costs paid', wages], ['Tax paid', tax], ['Dividend received on shares held', dividendIn], ['Dividend paid to its own shareholders', dividendOut]], ['For the year', 'Amount'])],
      conventions: ['AS 3 applies. The tax cannot be linked to investing or financing.'],
      hints: ['Is interest part of the main business here?'],
      working: lender
        ? [{ title: 'Operating receipts', text: `${rupees(received)} + ${rupees(dividendIn)} = ${rupees(received + dividendIn)}` }, { title: 'Operating payments', text: `${rupees(paid)} + ${rupees(wages)} + ${rupees(tax)} = ${rupees(paid + wages + tax)}` }, { title: 'Net cash', text: rupees(answer) }]
        : [{ title: 'Operating items', text: `${rupees(received)} − ${rupees(wages)} − ${rupees(tax)} = ${rupees(answer)}` }, { title: 'Other groups', text: 'Interest and dividend paid are financing. Dividend received is investing.' }],
      explanation: lender ? 'For a financial enterprise, interest paid and interest and dividends received are operating items. The dividend paid to its own shareholders is still financing.' : 'For other enterprises, interest paid is financing and dividends received are investing.',
      answer,
      errors: lender
        ? [
            err(base, 'Used the places for a company that is not a financial enterprise.', 'Here interest paid to depositors and dividends received belong to the main business.', true),
            err(answer - dividendOut, 'Took the dividend paid as an operating item.', 'Dividends paid are financing for every enterprise under AS 3.'),
            err(base - paid, 'Left out the dividend received.', 'For a financial enterprise it is an operating receipt.'),
            err(answer + tax, 'Left out the tax.', 'Tax that cannot be linked to another group is operating.'),
          ]
        : [
            err(base - paid + dividendIn, 'Used the places for a financial enterprise.', 'Here interest paid is a cost of financing, and dividends received are a return on investments.', true),
            err(base - paid, 'Took the interest paid as an operating item.', 'It is a cost of borrowing, so it is financing.'),
            err(base + dividendIn, 'Took the dividend received as an operating item.', 'It is a return on an investment.'),
            err(answer + tax, 'Left out the tax.', 'Tax that cannot be linked to another group is operating.'),
          ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const x = rows.map((r) => val(q, r[0] as string)) as [number, number, number, number, number, number];
    return x[0] - x[2] - x[3] + (/finance company/.test(q.prompt.text) ? x[4] - x[1] : 0);
  },
});

// ---------------------------------------------------------------- c3: the indirect method

const profitBeforeTax = figureTemplate({
  id: 'F14.profit-before-tax-rebuilt',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 5000;
    const [open, rise, reserve, dividend, tax] = [t * rng.int(20, 60), t * rng.int(6, 40), t * rng.int(4, 20), t * rng.int(8, 30), t * rng.int(12, 45)];
    const answer = rise + reserve + dividend + tax;
    if (new Set([rise, reserve, dividend, tax]).size < 4) return null;
    return {
      text: `Only balance sheets and a few notes of ${pickCompany(rng)} are at hand. What was its net profit before tax for the year, from which the indirect method starts?`,
      tables: [money([['Surplus in profit and loss, last year', open], ['Surplus in profit and loss, this year', open + rise], ['Moved to general reserve in the year', reserve], ['Interim dividend declared and paid', dividend], ['Provision for tax made in the year', tax]], ['Item', 'Amount'])],
      hints: ['The surplus is what was left after these items. Go back up.'],
      working: [
        { title: 'Rise in surplus', text: `${rupees(open + rise)} − ${rupees(open)} = ${rupees(rise)}` },
        { title: 'Profit before tax', text: `${rupees(rise)} + ${rupees(reserve)} + ${rupees(dividend)} + ${rupees(tax)} = ${rupees(answer)}` },
      ],
      explanation: 'Each of these sums was taken out of the profit before the surplus was carried to the balance sheet.',
      answer,
      errors: [
        err(answer - tax, 'Gave the profit after tax.', 'The question asks for profit before tax.', true),
        err(answer - reserve, 'Left out the transfer to general reserve.', 'It is a part of the profit put aside, and has to be added back.'),
        err(answer + open, 'Started from the closing surplus.', 'Only the rise was earned in the year.'),
        err(answer - dividend, 'Left out the dividend.', 'It was paid out of the profit of the year.'),
        err(rise, 'Gave the rise in the surplus.', 'Tax, the dividend and the transfer were taken off before it.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return v('Surplus in profit and loss, this year') - v('Surplus in profit and loss, last year') + v('Moved to general reserve in the year') + v('Interim dividend declared and paid') + v('Provision for tax made in the year');
  },
});

const indirect = figureTemplate({
  id: 'F14.operating-cash-indirect',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [profit, depreciation, interest, tax] = [t * rng.int(300, 700), t * rng.int(60, 140), t * rng.int(20, 58), t * rng.int(70, 150)];
    const gain = t * rng.int(8, 30);
    const [stockUp, debtorsDown, creditorsUp] = [t * rng.int(20, 90) * (rng.bool() ? 1 : -1), t * rng.int(12, 60) * (rng.bool() ? 1 : -1), t * rng.int(12, 60) * (rng.bool() ? 1 : -1)];
    const operating = profit + depreciation + interest - gain;
    const answer = operating - stockUp + debtorsDown + creditorsUp - tax;
    const label = (name: string, up: boolean) => `${up ? 'Rise' : 'Fall'} in ${name}`;
    const effect = -stockUp + debtorsDown + creditorsUp;
    if (effect === 0 || Math.abs(effect) < 6000) return null;
    return {
      text: `What is the net cash from operating activities of ${pickCompany(rng)}?`,
      tables: [money([['Net profit before tax', profit], ['Depreciation charged', depreciation], ['Interest on debentures charged and paid', interest], ['Profit on sale of a machine, included above', gain], [label('stock', stockUp > 0), Math.abs(stockUp)], [label('debtors', debtorsDown < 0), Math.abs(debtorsDown)], [label('creditors', creditorsUp > 0), Math.abs(creditorsUp)], ['Tax paid', tax]], ['For the year', 'Amount'])],
      conventions: [AS3],
      hints: ['First clear the profit of everything that is not operating cash.', 'Does a rise in this item tie up money or set it free?'],
      working: [
        { title: 'Before working capital changes', text: `${rupees(profit)} + ${rupees(depreciation)} + ${rupees(interest)} − ${rupees(gain)} = ${rupees(operating)}` },
        { title: 'Working capital', text: `Stock ${stockUp > 0 ? '−' : '+'}${rupees(Math.abs(stockUp))}, debtors ${debtorsDown > 0 ? '+' : '−'}${rupees(Math.abs(debtorsDown))}, creditors ${creditorsUp > 0 ? '+' : '−'}${rupees(Math.abs(creditorsUp))}` },
        { title: 'After tax', text: `${rupees(operating + effect)} − ${rupees(tax)} = ${rupees(answer)}` },
      ],
      explanation: 'Interest is added back since it will be shown as financing. The profit on the machine is taken off since the whole price is shown as investing.',
      answer,
      errors: [
        err(answer - 2 * effect, 'Turned the working capital changes round.', 'More stock or debtors ties up cash. More creditors sets it free.', true),
        err(answer - interest, 'Did not add back the interest.', 'AS 3 puts it under financing here, so it must not lower the operating cash.'),
        err(answer + 2 * gain, 'Added the profit on the machine.', 'It is already in the profit and belongs to investing, so take it off.'),
        err(answer + gain, 'Left the profit on the machine in.', 'The full sale price is shown under investing.'),
        err(answer + tax, 'Left out the tax paid.', 'The profit was before tax, so the tax paid has to come off.'),
      ],
    };
  },
  check: (q) => {
    const two = (n: string, sign: number) => sign * (valOr0(q, `Rise in ${n}`) - valOr0(q, `Fall in ${n}`));
    return val(q, 'Net profit before tax') + val(q, 'Depreciation charged') + val(q, 'Interest on debentures charged and paid') - val(q, 'Profit on sale of a machine, included above') - val(q, 'Tax paid') + two('stock', -1) + two('debtors', -1) + two('creditors', 1);
  },
});

// ---------------------------------------------------------------- c4: the direct method

const fromCustomers = figureTemplate({
  id: 'F14.cash-from-customers',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [credit, cash, open, bad] = [t * rng.int(600, 1500), t * rng.int(80, 300), t * rng.int(90, 200), t * rng.int(8, 25)];
    const close = open + t * rng.int(15, 60) * (rng.bool() ? 1 : -1);
    const answer = cash + receivedInYear(open, credit, close, bad);
    if (close < 30_000) return null;
    return {
      text: `By the direct method, how much cash did ${pickCompany(rng)} receive from customers in the year?`,
      tables: [money([['Cash sales', cash], ['Credit sales', credit], ['Debtors at the start', open], ['Debtors at the end', close], ['Bad debts written off in the year', bad]], ['Item', 'Amount'])],
      hints: ['A debt that is written off lowers debtors, but brings no cash.'],
      working: [
        { title: 'From debtors', text: `${rupees(open)} + ${rupees(credit)} − ${rupees(bad)} − ${rupees(close)} = ${rupees(answer - cash)}` },
        { title: 'With cash sales', text: `${rupees(answer - cash)} + ${rupees(cash)} = ${rupees(answer)}` },
      ],
      explanation: 'Everything owed at the start or sold on credit was either paid, written off, or is still owed.',
      answer,
      errors: [
        err(answer + bad, 'Took the bad debts as received.', 'Debtors fell by this sum without any money coming in.', true),
        err(answer + 2 * (close - open), 'Exchanged opening and closing debtors.', 'Add what was owed at the start and take off what is still owed at the end.'),
        err(answer - cash, 'Left out the cash sales.', 'They are cash from customers as well.'),
        err(cash + credit, 'Gave the sales of the year.', 'Debtors changed, and some debts were written off.'),
        err(answer + 2 * bad, 'Added the bad debts.', 'They never came in, so they are taken off.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return v('Cash sales') + v('Credit sales') - v('Bad debts written off in the year') - (v('Debtors at the end') - v('Debtors at the start'));
  },
});

const toSuppliers = figureTemplate({
  id: 'F14.cash-paid-to-suppliers',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const signed = () => t * rng.int(10, 60) * (rng.bool() ? 1 : -1);
    const [cost, stock, creditors, dStock, dOwed] = [t * rng.int(500, 1200), t * rng.int(90, 200), t * rng.int(80, 180), signed(), signed()];
    const purchases = purchasesOf(cost, stock, stock + dStock);
    const answer = paidInYear(creditors, purchases, creditors + dOwed);
    if (dStock === dOwed || dStock === -dOwed) return null;
    return {
      text: `By the direct method, how much cash did ${pickCompany(rng)} pay to its suppliers of goods in the year?`,
      tables: [money([['Cost of goods sold', cost], ['Stock at the start', stock], ['Stock at the end', stock + dStock], ['Creditors for goods at the start', creditors], ['Creditors for goods at the end', creditors + dOwed]], ['Item', 'Amount'])],
      conventions: ['Cost of goods sold holds only goods bought. No discount was received.'],
      hints: ['Two steps: goods bought, then goods paid for.'],
      working: [
        { title: 'Purchases', text: `${rupees(cost)} + ${rupees(stock + dStock)} − ${rupees(stock)} = ${rupees(purchases)}` },
        { title: 'Paid', text: `${rupees(purchases)} + ${rupees(creditors)} − ${rupees(creditors + dOwed)} = ${rupees(answer)}` },
      ],
      explanation: `Stock ${dStock > 0 ? 'rose, so more was bought than sold' : 'fell, so less was bought than sold'}. Creditors ${dOwed > 0 ? 'rose, so part of it is not yet paid' : 'fell, so some old bills were paid as well'}.`,
      answer,
      errors: [
        err(answer + 2 * dOwed, 'Exchanged opening and closing creditors.', 'Add what was owed at the start, and take off what is still owed.', true),
        err(answer - 2 * dStock, 'Exchanged opening and closing stock.', 'Purchases are cost of goods sold plus closing stock less opening stock.'),
        err(purchases, 'Gave the purchases.', 'What was bought and what was paid for differ by the change in creditors.'),
        err(answer - dStock, 'Used cost of goods sold for purchases.', 'The change in stock was bought, or came out of store.'),
        err(cost, 'Gave the cost of goods sold.', 'Stock and creditors both changed.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return v('Cost of goods sold') + (v('Stock at the end') - v('Stock at the start')) - (v('Creditors for goods at the end') - v('Creditors for goods at the start'));
  },
});

// ---------------------------------------------------------------- c5: investing

const saleProceeds = figureTemplate({
  id: 'F14.price-got-for-a-machine',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const cost = 10_000 * rng.int(12, 60);
    const written = 10_000 * rng.int(4, Math.floor(cost / 10_000) - 4);
    const book = cost - written;
    const diff = 1000 * rng.int(6, Math.min(30, Math.floor(book / 2000)));
    const gain = rng.bool();
    const answer = gain ? book + diff : book - diff;
    if (book === written) return null;
    return {
      text: `${pickCompany(rng)} sold for cash a machine that had cost ${rupees(cost)}. Depreciation of ${rupees(written)} had been written off on it up to the date of sale. The profit and loss account shows a ${gain ? 'profit' : 'loss'} of ${rupees(diff)} on the sale. What sum does the cash flow statement show for it under investing activities?`,
      hints: ['Book value first.'],
      working: [
        { title: 'Book value', text: `${rupees(cost)} − ${rupees(written)} = ${rupees(book)}` },
        { title: 'Price', text: `${rupees(book)} ${gain ? '+' : '−'} ${rupees(diff)} = ${rupees(answer)}` },
      ],
      explanation: `The whole price is an investing inflow. The ${gain ? 'profit is taken off' : 'loss is added back'} in operating activities so that it is not counted twice.`,
      answer,
      errors: [
        err(gain ? book - diff : book + diff, `Treated the ${gain ? 'profit as a loss' : 'loss as a profit'}.`, `A ${gain ? 'profit means a price above' : 'loss means a price below'} book value.`, true),
        err(book, 'Gave the book value.', 'The machine was not sold at its book value.'),
        err(gain ? cost + diff : cost - diff, 'Worked from the cost.', 'The depreciation to date has to come off first.'),
        err(gain ? written + diff : written - diff, 'Worked from the depreciation.', 'Book value is cost less depreciation.'),
        err(diff, `Gave the ${gain ? 'profit' : 'loss'}.`, 'That is only the gap between the price and the book value.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, written = NaN, diff = NaN] = amounts(q);
    return cost - written + (/shows a profit/.test(q.prompt.text) ? diff : -diff);
  },
});

const plantBought = figureTemplate({
  id: 'F14.plant-bought-for-cash',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const [open, depreciation, sold, cashPart, shares] = [t * rng.int(60, 140), t * rng.int(8, 20), t * rng.int(3, 12), t * rng.int(15, 60), t * rng.int(10, 30)];
    const close = open + cashPart + shares - depreciation - sold;
    if (addedInYear(open, depreciation + sold, close) !== cashPart + shares || new Set([depreciation, sold, shares]).size < 3) return null;
    return {
      text: `From these notes of ${pickCompany(rng)}, how much cash went out for plant in the year?`,
      tables: [money([['Plant at book value, start of the year', open], ['Plant at book value, end of the year', close], ['Depreciation charged in the year', depreciation], ['Book value of plant sold', sold], ['Plant taken over in exchange for its own equity shares', shares]], ['Item', 'Amount'])],
      hints: ['Find all the plant that came in. Was all of it paid for in cash?'],
      working: [
        { title: 'Plant added', text: `${rupees(close)} + ${rupees(depreciation)} + ${rupees(sold)} − ${rupees(open)} = ${rupees(cashPart + shares)}` },
        { title: 'Paid in cash', text: `${rupees(cashPart + shares)} − ${rupees(shares)} = ${rupees(cashPart)}` },
      ],
      explanation: 'Plant taken over for shares moves no cash. It stays out of the statement and is described elsewhere in the accounts.',
      answer: cashPart,
      errors: [
        err(cashPart + shares, 'Counted the plant taken over for shares.', 'No cash was paid for it.', true),
        err(cashPart - depreciation, 'Did not add back the depreciation.', 'It lowered the book value without any plant leaving.'),
        err(cashPart - sold, 'Did not add back the plant sold.', 'It left at its book value during the year.'),
        err(cashPart + 2 * shares, 'Added the shares issued.', 'They paid for part of the plant in place of cash.'),
        err(Math.abs(close - open), 'Took the change in book value.', 'Depreciation, the sale and the deal in shares all moved the balance.'),
      ],
    };
  },
  check: (q) => {
    const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string)) as [number, number, number, number, number];
    return x[1] - (x[0] - x[2] - x[3]) - x[4];
  },
});

const netInvesting = figureTemplate({
  id: 'F14.net-investing-outflow',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [land, shares, interest, dividend, sale, own] = [t * rng.int(300, 700), t * rng.int(60, 150), t * rng.int(8, 30), t * rng.int(5, 28), t * rng.int(40, 110), t * rng.int(30, 90)];
    const answer = land + shares - interest - dividend - sale;
    if (interest === dividend || new Set([shares, sale, own]).size < 3) return null;
    return {
      text: `These are entries of the cash book of ${pickCompany(rng)}. What is the net cash **used** in investing activities?`,
      tables: [money([['Paid for land', land], ['Paid for shares of another company, held for the long term', shares], ['Received for an old vehicle', sale], ['Interest received on bonds held', interest], ['Dividend received on shares held', dividend], ['Dividend paid to its own shareholders', own]], ['Entry', 'Amount'])],
      conventions: [AS3],
      hints: ['Which of these are a return on what the company has invested?'],
      working: [
        { title: 'Paid out', text: `${rupees(land)} + ${rupees(shares)} = ${rupees(land + shares)}` },
        { title: 'Came in', text: `${rupees(sale)} + ${rupees(interest)} + ${rupees(dividend)} = ${rupees(sale + interest + dividend)}` },
        { title: 'Net cash used', text: rupees(answer) },
      ],
      explanation: 'Interest and dividends received are a return on investments. The dividend paid is financing.',
      answer,
      errors: [
        err(answer + interest + dividend, 'Left out the interest and dividend received.', 'They are investing receipts for a company that is not a financial enterprise.', true),
        err(answer + own, 'Took the dividend paid as investing.', 'It goes to those who finance the company, so it is financing.'),
        err(answer + 2 * sale, 'Added the price of the vehicle to the payments.', 'It came in.'),
        err(land + shares, 'Gave the payments only.', 'The question asks for the net figure.'),
        err(answer - shares, 'Left out the shares bought.', 'They are a long-term investment.'),
      ],
    };
  },
  check: (q) => {
    const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => (/^Paid for/.test(r[0] as string) ? 1 : /^(Received|Interest received|Dividend received)/.test(r[0] as string) ? -1 : 0) * val(q, r[0] as string));
    return sum(x);
  },
});

// ---------------------------------------------------------------- c6: financing

const interestPaid = figureTemplate({
  id: 'F14.interest-paid-with-dues',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [rate, debt] = [rng.pick([8, 9, 10, 12]), 100_000 * rng.int(6, 30)];
    const charge = (debt * rate) / 100;
    const [open, close] = [1000 * rng.int(4, 20), 1000 * rng.int(4, 20)];
    const paid = paidInYear(open, charge, close);
    if (Math.abs(open - close) < 2000) return null;
    return {
      text: `${pickCompany(rng)} had ${rate}% debentures of ${rupees(debt)} all through the year. Interest due but not yet paid was ${rupees(open)} at the start and ${rupees(close)} at the end. What is shown as interest paid under financing activities?`,
      conventions: [AS3],
      hints: ['What was charged, and what of it is still owed?'],
      working: [
        { title: 'Interest of the year', text: `${rate}% of ${rupees(debt)} = ${rupees(charge)}` },
        { title: 'Paid', text: `${rupees(open)} + ${rupees(charge)} − ${rupees(close)} = ${rupees(paid)}` },
      ],
      explanation: 'The statement shows cash. In operating activities the full charge is added back to profit, and here only the payment is shown.',
      answer: paid,
      errors: [
        err(charge + close - open, 'Exchanged the opening and closing dues.', 'What was owed at the start is paid in the year. What is owed at the end is not.', true),
        err(charge, 'Gave the interest of the year.', 'The sum still owed changed, so the payment differs.'),
        err(charge + open, 'Forgot the interest still owed.', 'It has not been paid.'),
        err(charge - close, 'Forgot the interest owed at the start.', 'It was paid in this year.'),
      ],
    };
  },
  check: (q) => {
    const [debt = NaN, open = NaN, close = NaN] = amounts(q);
    return (debt / 100) * (percents(q)[0] ?? NaN) - (close - open);
  },
});

const netFinancing = figureTemplate({
  id: 'F14.net-financing-inflow',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const [bonus, issue] = [t * rng.int(10, 30), t * rng.int(50, 120)];
    const premiumPct = rng.pick([10, 20, 25]);
    const premium = (issue * premiumPct) / 100;
    const [redeemed, interest, dividend] = [t * rng.int(10, 30), t * rng.int(2, 8), t * rng.int(3, 12)];
    const redeemPremium = redeemed / 20;
    const answer = issue + premium - redeemed - redeemPremium - interest - dividend;
    const open = t * rng.int(100, 200);
    if (answer < 100_000 || interest === dividend || !whole(premium, redeemPremium)) return null;
    return {
      text: `Equity share capital of ${pickCompany(rng)} rose from ${rupees(open)} to ${rupees(open + bonus + issue)} in the year. Bonus shares of ${rupees(bonus)} were issued out of reserves, and the rest was issued for cash at a premium of ${premiumPct}%. Debentures of ${rupees(redeemed)} were redeemed at a premium of 5%. Interest of ${rupees(interest)} and dividends of ${rupees(dividend)} were paid. What is the net cash from financing activities?`,
      conventions: [AS3],
      hints: ['Which shares brought in money?'],
      working: [
        { title: 'Shares for cash', text: `(${rupees(bonus + issue)} − ${rupees(bonus)}) + ${premiumPct}% = ${rupees(issue + premium)}` },
        { title: 'Debentures redeemed', text: `${rupees(redeemed)} + 5% = ${rupees(redeemed + redeemPremium)}` },
        { title: 'Net cash', text: `${rupees(issue + premium)} − ${rupees(redeemed + redeemPremium)} − ${rupees(interest)} − ${rupees(dividend)} = ${rupees(answer)}` },
      ],
      explanation: 'Bonus shares move no cash. Premiums do, so they are counted on both the issue and the redemption.',
      answer,
      errors: [
        err(answer + bonus, 'Counted the bonus shares as cash.', 'They only turn reserves into capital.', true),
        err(answer - premium, 'Left out the premium on the shares.', 'It was received in cash.'),
        err(answer + interest, 'Left out the interest.', 'For a company that is not a financial enterprise, interest paid is financing.'),
        err(answer + redeemPremium, 'Left out the premium on redemption.', 'It was paid in cash.'),
        err(answer + dividend + interest, 'Left out interest and dividends.', 'Both are paid to those who finance the company.'),
      ],
    };
  },
  check: (q) => {
    const [open = NaN, close = NaN, bonus = NaN, redeemed = NaN, interest = NaN, dividend = NaN] = amounts(q);
    const [p = NaN, r = NaN] = percents(q);
    return ((close - open - bonus) * (100 + p)) / 100 - (redeemed * (100 + r)) / 100 - interest - dividend;
  },
});

// ---------------------------------------------------------------- c7: analysis

const freeCash = figureTemplate({
  id: 'F14.free-cash-flow',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [operating, plant, sale, shares, dividend] = [t * rng.int(400, 900), t * rng.int(120, 320), t * rng.int(15, 60), t * rng.int(70, 200), t * rng.int(40, 100)];
    const answer = operating - plant + sale;
    if (new Set([sale, shares, dividend]).size < 3) return null;
    return {
      text: `What is the free cash flow of ${pickCompany(rng)} for the year?`,
      tables: [money([['Net cash from operating activities, after tax', operating], ['Paid for plant and buildings', plant], ['Received for old plant sold', sale], ['Received from an issue of shares', shares], ['Dividend paid', dividend]], ['From the cash flow statement', 'Amount'])],
      conventions: ['Free cash flow is net operating cash less net spending on fixed assets.'],
      hints: ['What must the company spend to keep its plant going?'],
      working: [
        { title: 'Net spending on fixed assets', text: `${rupees(plant)} − ${rupees(sale)} = ${rupees(plant - sale)}` },
        { title: 'Free cash flow', text: `${rupees(operating)} − ${rupees(plant - sale)} = ${rupees(answer)}` },
      ],
      explanation: 'This cash is free to pay dividends, repay loans or grow. How it is used comes after it.',
      answer,
      errors: [
        err(answer - dividend, 'Took off the dividend.', 'The dividend is one use of free cash flow, not a part of working it out.', true),
        err(operating - plant - sale, 'Took off the sale of old plant.', 'It brought cash in, so it lowers the net spending.'),
        err(answer + shares, 'Added the money from the shares.', 'That was raised from outside. The business did not earn it.'),
        err(operating - plant, 'Left out the sale of old plant.', 'The question defines spending as net.'),
        err(operating, 'Gave the operating cash.', 'Spending on fixed assets has to come off.'),
      ],
    };
  },
  check: (q) => val(q, 'Net cash from operating activities, after tax') - (val(q, 'Paid for plant and buildings') - val(q, 'Received for old plant sold')),
});

const freeToEquity = figureTemplate({
  id: 'F14.free-cash-flow-to-equity',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = 1000;
    const [operating, plant, raised, repaid, interest, dividend] = [t * rng.int(500, 900), t * rng.int(150, 350), t * rng.int(100, 250), t * rng.int(40, 95), t * rng.int(30, 90), t * rng.int(30, 90)];
    const answer = operating - interest - plant + raised - repaid;
    if (new Set([repaid, interest, dividend]).size < 3 || answer < 100_000) return null;
    return {
      text: `Lenders of ${pickCompany(rng)} come first. How much free cash flow was left for its equity shareholders this year?`,
      tables: [money([['Net cash from operating activities, after tax', operating], ['Paid for plant', plant], ['New long-term loans raised', raised], ['Long-term loans repaid', repaid], ['Interest paid, shown under financing', interest], ['Dividend paid', dividend]], ['From the cash flow statement', 'Amount'])],
      conventions: ['Free cash flow to equity is operating cash after interest, less spending on fixed assets, plus net borrowing.', 'There are no preference shares.'],
      hints: ['AS 3 keeps the interest out of operating cash. Who has to be paid before the shareholders?'],
      working: [
        { title: 'After interest', text: `${rupees(operating)} − ${rupees(interest)} = ${rupees(operating - interest)}` },
        { title: 'After plant', text: `${rupees(operating - interest)} − ${rupees(plant)} = ${rupees(operating - interest - plant)}` },
        { title: 'With net borrowing', text: `+ (${rupees(raised)} − ${rupees(repaid)}) = ${rupees(answer)}` },
      ],
      explanation: 'This is what could have been paid to shareholders without touching the cash balance. The dividend is compared with it, not taken off.',
      answer,
      errors: [
        err(answer + interest, 'Did not take off the interest.', 'It is paid to lenders, and here it was not yet taken off the operating cash.', true),
        err(answer - dividend, 'Took off the dividend.', 'The figure shows what was there before any dividend.'),
        err(answer - raised + repaid, 'Left out the borrowing.', 'Net borrowing adds to what the shareholders could be paid.'),
        err(answer - raised, 'Left out the new loans.', 'Net borrowing is new loans less repayments.'),
        err(answer + repaid, 'Left out the repayment.', 'It uses cash before the shareholders get any.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return v('Net cash from operating activities, after tax') - v('Paid for plant') + v('New long-term loans raised') - v('Long-term loans repaid') - v('Interest paid, shown under financing');
  },
});

export const figureTemplates: Template[] = [equivalents, taxPaid, financeCompany, profitBeforeTax, indirect, fromCustomers, toSuppliers, saleProceeds, plantBought, netInvesting, interestPaid, netFinancing, freeCash, freeToEquity].map((t) => twoMarks(t));
