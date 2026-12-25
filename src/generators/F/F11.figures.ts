/**
 * F11 figure templates: working from ratios back to the figures of a trading account and a balance sheet.
 * Each `check` puts the answer back into the ratio, or takes another road to it.
 */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, grab, money, percents, pickCompany, rupees, twoMarks, val, whole } from './F10.shared';

const r2 = (n: number) => String(Math.round(n * 100) / 100);

// ---------------------------------------------------------------- c2: sales, cost and gross profit

const salesFromProfit = figureTemplate({
  id: 'F11.sales-from-gross-profit',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [onCost, pct] = [rng.bool(), rng.pick([20, 25, 30, 40])];
    const profit = 12_000 * rng.int(10, 60);
    const [base, other] = [(profit * 100) / pct, (profit * (100 + pct)) / pct];
    const sales = onCost ? other : base;
    if (!whole(base, other)) return null;
    return {
      text: `The gross profit of ${pickCompany(rng)} is ${rupees(profit)}. This is ${pct}% of ${onCost ? 'the cost of goods sold' : 'sales'}. What are its sales?`,
      hints: ['Give the base of the percentage the value 100.'],
      working: onCost
        ? [{ title: 'Cost of goods sold', text: `${rupees(profit)} ÷ ${pct}% = ${rupees(base)}` }, { title: 'Sales', text: `${rupees(base)} + ${rupees(profit)} = ${rupees(sales)}` }]
        : [{ title: 'Sales', text: `Sales are 100 when the profit is ${pct}. ${rupees(profit)} ÷ ${pct}% = ${rupees(sales)}` }],
      explanation: onCost ? `Cost is 100, profit ${pct} and sales ${100 + pct}.` : `Sales are 100, profit ${pct} and cost ${100 - pct}.`,
      answer: sales,
      errors: [
        onCost ? err(base, 'Took the profit as a percentage of sales.', 'It is given on cost, so this figure is the cost. The profit has still to be added.', true) : err(other, 'Took the profit as a percentage of cost.', 'It is given on sales, so dividing gives the sales at once.', true),
        err(base - profit, onCost ? 'Took the profit off the cost.' : 'Gave the cost of goods sold.', onCost ? 'Sales are cost plus profit.' : 'The question asks for sales.'),
        err((profit * (100 + pct)) / 100, `Added ${pct}% to the profit.`, 'The percentage is of a larger figure, of which the profit is one part.'),
        err((profit * 100) / (100 - pct), `Divided by ${100 - pct}%.`, `That treats the profit as the cost. The profit is the ${pct} part.`),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, pct = NaN] = [amounts(q)[0], percents(q)[0]];
    return /cost of goods sold/.test(q.prompt.text) ? profit * (1 + 100 / pct) : profit / (pct / 100);
  },
});

const costFromSales = figureTemplate({
  id: 'F11.cost-from-sales-and-markup',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const markup = rng.pick([20, 25, 50, 60]);
    const cost = 60_000 * rng.int(5, 40);
    const sales = cost + (cost * markup) / 100;
    const credit = rng.pick([75, 80, 90]);
    if (!whole(sales, (sales * credit) / 100)) return null;
    return {
      text: `${pickCompany(rng)} sold goods worth ${rupees((sales * credit) / 100)} on credit, which was ${credit}% of its sales. It adds ${markup}% to cost to fix its prices. What was its cost of goods sold?`,
      hints: ['Find all the sales first. If cost is 100, what is the price?'],
      working: [
        { title: 'Sales', text: `${rupees((sales * credit) / 100)} ÷ ${credit}% = ${rupees(sales)}` },
        { title: 'Cost', text: `${rupees(sales)} × 100 ÷ ${100 + markup} = ${rupees(cost)}` },
      ],
      explanation: `Sales of ${rupees(sales)} are cost plus ${markup}% of cost.`,
      answer: cost,
      errors: [
        err((sales * (100 - markup)) / 100, `Took ${markup}% off the sales.`, 'The percentage is on cost, so it is a smaller part of sales.', true),
        err((sales * credit) / (100 + markup), 'Used the credit sales as all the sales.', `They are only ${credit}% of the total.`),
        err((sales * markup) / (100 + markup), 'Gave the gross profit.', 'Take it off sales to get the cost.'),
        err(sales, 'Gave the sales.', 'Sales still hold the profit.'),
        err((sales * credit * (100 - markup)) / 10_000, 'Took the percentage off the credit sales.', 'Find all the sales first, and remember that the percentage is on cost.'),
      ],
    };
  },
  check: (q) => {
    const [credit = NaN, markup = NaN] = percents(q);
    return (((amounts(q)[0] ?? NaN) / credit) * 100) / (1 + markup / 100);
  },
});

const profitFromCover = figureTemplate({
  id: 'F11.profit-after-tax-from-margin-and-cover',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [margin, cover, tax] = [rng.pick([10, 12, 15, 18, 20]), rng.pick([4, 5, 6, 8]), rng.pick([25, 30])];
    const interest = 10_000 * rng.int(4, 20);
    const operating = interest * cover;
    const sales = (operating * 100) / margin;
    const before = operating - interest;
    const after = (before * (100 - tax)) / 100;
    if (!whole(sales, after) || sales % 1000 !== 0) return null;
    return {
      text: `Sales of ${pickCompany(rng)} are ${rupees(sales)}. Profit before interest and tax is ${margin}% of sales and covers the interest ${cover} times. Tax is ${tax}% of profit. What is the profit after tax?`,
      hints: ['How large is the interest?'],
      working: [
        { title: 'Before interest and tax', text: `${margin}% of ${rupees(sales)} = ${rupees(operating)}` },
        { title: 'Interest', text: `${rupees(operating)} ÷ ${cover} = ${rupees(interest)}` },
        { title: 'After tax', text: `${100 - tax}% of (${rupees(operating)} − ${rupees(interest)}) = ${rupees(after)}` },
      ],
      explanation: 'Interest comes off first. Tax is then worked out on what is left.',
      answer: after,
      errors: [
        err((operating * (100 - tax)) / 100, 'Left out the interest.', 'Interest is paid before tax is worked out.', true),
        err((operating * (100 - tax)) / 100 - interest, 'Took off the tax before the interest.', 'Interest reduces the profit that is taxed.'),
        err(before, 'Gave the profit before tax.', 'The tax has still to come off.'),
        err((before * tax) / 100, 'Gave the tax.', 'The question asks for what is left after it.'),
        err((operating * (100 - tax)) / 100 / cover, 'Divided the taxed profit by the cover.', 'The cover finds the interest, which is then deducted.'),
      ],
    };
  },
  check: (q) => {
    const [margin = NaN, tax = NaN] = percents(q);
    const c = grab(q, /interest (\d) times/);
    return ((amounts(q)[0] ?? NaN) * margin * (c - 1) * (100 - tax)) / (c * 10_000);
  },
});

// ---------------------------------------------------------------- c3: stock, debtors and creditors from their speeds

const debtors = figureTemplate({
  id: 'F11.debtors-from-collection-period',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const months = rng.pick([1, 1.5, 2, 2.5, 3]);
    const cashPct = rng.pick([10, 20, 25, 40]);
    const sales = 120_000 * rng.int(8, 40);
    const credit = (sales * (100 - cashPct)) / 100;
    const answer = (credit * months) / 12;
    if (!whole(answer)) return null;
    return {
      text: `Yearly sales of ${pickCompany(rng)} are ${rupees(sales)}, spread evenly over the year. Cash sales are ${cashPct}% of this. Customers on credit take ${months === 1 ? '1 month' : `${months} months`} to pay. What do debtors owe at the end of the year?`,
      hints: ['Which sales leave a debt behind?'],
      working: [
        { title: 'Credit sales', text: `${100 - cashPct}% of ${rupees(sales)} = ${rupees(credit)}` },
        { title: 'Debtors', text: `${rupees(credit)} × ${months} ÷ 12 = ${rupees(answer)}` },
      ],
      explanation: `The credit sales of the last ${months === 1 ? 'month are' : `${months} months are`} still owed.`,
      answer,
      errors: [
        err((sales * months) / 12, 'Used all the sales.', 'Cash customers owe nothing.', true),
        err((sales * cashPct * months) / 1200, 'Used the cash sales.', 'Debtors come from credit sales.'),
        err(credit / 12, 'Took one month of credit sales.', `Customers take ${months} months.`),
        err(credit / (12 / months + 1), 'Added 1 to the turnover.', `The turnover is 12 ÷ ${months}, with nothing added.`),
        err(credit / months, 'Divided by the months.', 'Take the credit sales of one month and multiply by the period.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) / 12) * (1 - (percents(q)[0] ?? NaN) / 100) * grab(q, /take ([\d.]+) month/),
});

const closingStock = figureTemplate({
  id: 'F11.closing-stock-from-turnover',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const turns = rng.pick([4, 5, 6, 8]);
    const mean = 10_000 * rng.int(12, 50);
    const gap = 5000 * rng.int(4, Math.floor(mean / 20_000));
    const pct = rng.pick([20, 25, 40]);
    const [cost, sales] = [turns * mean, (turns * mean * 100) / (100 - pct)];
    const more = rng.bool();
    const close = more ? mean + gap : mean - gap;
    if (!whole(sales)) return null;
    return {
      text: `${pickCompany(rng)} has sales of ${rupees(sales)} and a gross profit of ${pct}% on sales. Its stock turnover on average stock is ${turns} times. Closing stock is ${rupees(2 * gap)} ${more ? 'more' : 'less'} than opening stock. What is the closing stock?`,
      conventions: ['Stock turnover is on cost of goods sold.'],
      hints: ['What do the two stocks add up to?'],
      working: [
        { title: 'Average stock', text: `${100 - pct}% of ${rupees(sales)} = ${rupees(cost)}, and ÷ ${turns} = ${rupees(mean)}` },
        { title: 'Closing stock', text: `${rupees(mean)} ${more ? '+' : '−'} half of ${rupees(2 * gap)} = ${rupees(close)}` },
      ],
      explanation: `Opening stock is ${rupees(more ? mean - gap : mean + gap)}. The two average ${rupees(mean)} and differ by ${rupees(2 * gap)}.`,
      answer: close,
      errors: [
        err(more ? mean + 2 * gap : mean - 2 * gap, 'Put the whole difference on the average.', 'The average lies halfway between the two stocks.', true),
        err(2 * mean - close, 'Gave the opening stock.', `Closing stock is the ${more ? 'larger' : 'smaller'} of the two.`),
        err(mean, 'Gave the average stock.', 'The two stocks lie on either side of it.'),
        err(sales / turns + (more ? gap : -gap), 'Used sales for the turnover.', 'The question takes the turnover on cost of goods sold.'),
        err((sales * pct) / 100 / turns + (more ? gap : -gap), 'Divided the gross profit by the turnover.', 'Divide the cost of goods sold by it.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, d = NaN] = amounts(q);
    const both = (2 * sales * (1 - (percents(q)[0] ?? NaN) / 100)) / grab(q, /is (\d+) times/);
    return (both + (/ more than/.test(q.prompt.text) ? d : -d)) / 2;
  },
});

const creditors = figureTemplate({
  id: 'F11.creditors-from-velocity',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const months = rng.pick([1.5, 2, 2.5, 3]);
    const monthly = 10_000 * rng.int(8, 30);
    const purchases = 12 * monthly;
    const bills = 5000 * rng.int(4, 14);
    const answer = months * monthly - bills;
    const rise = 10_000 * rng.int(5, 16);
    const pct = rng.pick([20, 25, 40]);
    const cost = purchases - rise;
    const sales = (cost * 100) / (100 - pct);
    if (!whole(sales) || answer < 60_000) return null;
    return {
      text: `Sales of ${pickCompany(rng)} are ${rupees(sales)}, with a gross profit of ${pct}% on sales. Stock at the end of the year is ${rupees(rise)} more than at the start. The company takes ${months} months to pay for its purchases, and has bills payable of ${rupees(bills)}. What does it owe to trade creditors?`,
      conventions: ['All purchases are on credit and spread evenly. The payment period covers creditors and bills payable together.'],
      hints: ['Creditors come from purchases, not from cost of goods sold.', 'What part of the sum owed is in bills?'],
      working: [
        { title: 'Cost of goods sold', text: `${100 - pct}% of ${rupees(sales)} = ${rupees(cost)}` },
        { title: 'Purchases', text: `${rupees(cost)} + ${rupees(rise)} = ${rupees(purchases)}` },
        { title: 'Owed in all', text: `${rupees(purchases)} × ${months} ÷ 12 = ${rupees(months * monthly)}` },
        { title: 'Trade creditors', text: `${rupees(months * monthly)} − ${rupees(bills)} = ${rupees(answer)}` },
      ],
      explanation: 'Stock grew, so more was bought than sold. Bills accepted are part of what is owed to suppliers.',
      answer,
      errors: [
        err((cost * months) / 12 - bills, 'Used cost of goods sold for purchases.', 'The rise in stock was bought as well.', true),
        err(months * monthly, 'Did not take off the bills payable.', 'The period covers both. The question asks for the creditors alone.'),
        err(((cost - rise) * months) / 12 - bills, 'Took the rise in stock off the cost.', 'When stock rises, purchases are more than the goods sold.'),
        err(months * monthly + bills, 'Added the bills payable.', 'They are already in the sum owed.'),
        err((sales * months) / 12 - bills, 'Used sales for purchases.', 'Sales hold the profit. Go down to cost, then add the rise in stock.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, rise = NaN, bills = NaN] = amounts(q);
    return ((sales * (1 - (percents(q)[0] ?? NaN) / 100) + rise) / 12) * grab(q, /takes ([\d.]+) months/) - bills;
  },
});

// ---------------------------------------------------------------- c4: working capital from two ratios

const currentAssets = figureTemplate({
  id: 'F11.current-assets-from-working-capital',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const ratio = rng.pick([1.5, 1.75, 2.25, 2.5, 3]);
    const owed = 20_000 * rng.int(8, 40);
    const wc = owed * (ratio - 1);
    const answer = owed * ratio;
    if (!whole(wc)) return null;
    return {
      text: `The working capital of ${pickCompany(rng)} is ${rupees(wc)} and its current ratio is ${ratio}:1. What are its current assets?`,
      conventions: ['Working capital is current assets less current liabilities.'],
      hints: ['If current liabilities are 1, what is working capital?'],
      working: [
        { title: 'Current liabilities', text: `${rupees(wc)} ÷ (${ratio} − 1) = ${rupees(owed)}` },
        { title: 'Current assets', text: `${rupees(owed)} × ${ratio} = ${rupees(answer)}` },
      ],
      explanation: `Current assets are ${ratio} parts, liabilities 1 part and working capital ${r2(ratio - 1)} parts.`,
      answer,
      errors: [
        err(wc * ratio, 'Multiplied working capital by the ratio.', 'The ratio is to current liabilities. Find those first.', true),
        err(owed, 'Gave the current liabilities.', 'The question asks for the assets.'),
        err(wc / ratio, 'Divided working capital by the ratio.', `Working capital is ${r2(ratio - 1)} parts, not ${ratio}.`),
        err((wc * ratio) / (ratio + 1), 'Shared the working capital between assets and liabilities.', 'It is the difference between them, not their sum.'),
        err(owed + answer, 'Added the liabilities to the assets.', 'Current assets are working capital plus current liabilities.'),
      ],
    };
  },
  check: (q) => {
    const t = grab(q, /([\d.]+):1/);
    return (amounts(q)[0] ?? NaN) / (1 - 1 / t);
  },
});

const stockFromRatios = figureTemplate({
  id: 'F11.stock-from-two-ratios',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [cr, qr] = rng.pick([[2, 1.2], [2.5, 1.5], [2.25, 1.25], [1.8, 1.1], [2.4, 1.4], [1.75, 0.9], [3, 1.6]] as const);
    const owed = 20_000 * rng.int(10, 45);
    const prepaid = 1000 * rng.int(6, 20);
    const answer = owed * (cr - qr) - prepaid;
    const wc = owed * (cr - 1);
    if (!whole(answer, wc) || answer < 50_000) return null;
    return {
      text: `${pickCompany(rng)} has working capital of ${rupees(wc)}, a current ratio of ${toDecimals(cr, 2)}:1 and a quick ratio of ${toDecimals(qr, 2)}:1. Its current assets include prepaid expenses of ${rupees(prepaid)}. What is the value of its stock?`,
      conventions: ['Quick assets leave out stock and prepaid expenses. There is no overdraft.'],
      hints: ['What lies between current assets and quick assets?'],
      working: [
        { title: 'Current liabilities', text: `${rupees(wc)} ÷ (${cr} − 1) = ${rupees(owed)}` },
        { title: 'Stock and prepaid expenses', text: `(${cr} − ${qr}) × ${rupees(owed)} = ${rupees(answer + prepaid)}` },
        { title: 'Stock', text: `${rupees(answer + prepaid)} − ${rupees(prepaid)} = ${rupees(answer)}` },
      ],
      explanation: 'The gap between the two ratios, times current liabilities, is everything that is current but not quick.',
      answer,
      errors: [
        err(answer + prepaid, 'Left the prepaid expenses in the stock.', 'They are also left out of quick assets, so the gap holds both.', true),
        err(wc * (cr - qr) - prepaid, 'Applied the gap to working capital.', 'Both ratios are measured on current liabilities.'),
        err(owed * qr, 'Gave the quick assets.', 'Stock is what quick assets leave out.'),
        err((wc / cr) * (cr - qr) - prepaid, 'Divided working capital by the current ratio.', `Working capital is ${r2(cr - 1)} ${cr === 2 ? 'part' : 'parts'} of current liabilities, not ${cr}.`),
        err(owed * cr - prepaid, 'Gave the current assets without prepaid expenses.', 'Quick assets have to come off as well.'),
      ],
    };
  },
  check: (q) => {
    const [cr = NaN, qr = NaN] = [...q.prompt.text.matchAll(/([\d.]+):1/g)].map((m) => Number(m[1]));
    const [wc = NaN, prepaid = NaN] = amounts(q);
    const owed = wc / (cr - 1);
    return owed * cr - owed * qr - prepaid;
  },
});

// ---------------------------------------------------------------- c5: long-term funds

const fixedAssets = figureTemplate({
  id: 'F11.fixed-assets-without-loans',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick([[3, 4], [2, 3], [5, 8], [3, 5], [4, 5], [7, 10]] as const);
    const part = 20_000 * rng.int(5, 30);
    const wc = (b - a) * part;
    const answer = a * part;
    return {
      text: `${pickCompany(rng)} has no long-term loans. Its fixed assets are ${a}/${b} of the shareholders’ funds, and its working capital is ${rupees(wc)}. What are its fixed assets?`,
      conventions: ['The company has no other long-term assets.'],
      hints: ['With no loans, what do the shareholders’ funds pay for?'],
      working: [
        { title: 'Share of working capital', text: `1 − ${a}/${b} = ${b - a}/${b} of the funds` },
        { title: 'Shareholders’ funds', text: `${rupees(wc)} × ${b} ÷ ${b - a} = ${rupees(b * part)}` },
        { title: 'Fixed assets', text: `${rupees(b * part)} × ${a} ÷ ${b} = ${rupees(answer)}` },
      ],
      explanation: 'Fixed assets and working capital together equal the shareholders’ funds when nobody else has lent for the long term.',
      answer,
      errors: [
        err((wc * a) / b, `Took ${a}/${b} of the working capital.`, 'The fraction is of the shareholders’ funds.', true),
        err(b * part, 'Gave the shareholders’ funds.', 'Part of them pays for working capital.'),
        err((wc * b) / a, `Divided the working capital by ${a}/${b}.`, `Working capital is the other part of the funds, ${b - a}/${b}.`),
        err(b * part + wc, 'Added working capital to the funds.', 'Working capital is already inside the funds.'),
        err(answer + b * part, 'Added the fixed assets to the funds.', 'The funds pay for the fixed assets. They are not added to them.'),
      ],
    };
  },
  check: (q) => {
    const [, a = NaN, b = NaN] = (/(\d+)\/(\d+) of/.exec(q.prompt.text) ?? []).map(Number);
    const funds = (amounts(q)[0] ?? NaN) / (1 - a / b);
    return Math.round(funds - (amounts(q)[0] ?? NaN));
  },
});

const capitalAndReserves = figureTemplate({
  id: 'F11.capital-from-reserves-ratio',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [ratio, part] = [rng.pick([0.2, 0.25, 0.4, 0.5, 0.6]), 100_000 * rng.int(5, 30)];
    const reserves = part * ratio;
    const funds = part + reserves;
    const margin = rng.pick([5, 8, 10, 12]);
    const roe = rng.pick([12, 15, 16, 20]);
    const profit = (funds * roe) / 100;
    const sales = (profit * 100) / margin;
    if (!whole(profit, sales) || sales % 100 !== 0) return null;
    return {
      text: `Sales of ${pickCompany(rng)} are ${rupees(sales)}. Net profit is ${margin}% of sales and ${roe}% of shareholders’ funds. Reserves are ${r2(ratio)} times the share capital. What is the share capital?`,
      conventions: ['Shareholders’ funds are share capital and reserves.'],
      hints: ['Net profit links sales with the funds.'],
      working: [
        { title: 'Net profit', text: `${margin}% of ${rupees(sales)} = ${rupees(profit)}` },
        { title: 'Shareholders’ funds', text: `${rupees(profit)} ÷ ${roe}% = ${rupees(funds)}` },
        { title: 'Share capital', text: `${rupees(funds)} ÷ ${r2(1 + ratio)} = ${rupees(part)}` },
      ],
      explanation: `For each ₹ 1 of capital there is ₹ ${toDecimals(ratio, 2)} of reserves, so the funds are ${r2(1 + ratio)} times the capital.`,
      answer: part,
      errors: [
        err(funds * (1 - ratio), `Took ${r2(ratio)} of the funds as reserves.`, 'The figure is a multiple of the share capital, not of the funds.', true),
        err(reserves, 'Gave the reserves.', 'The question asks for the share capital.'),
        err(funds, 'Gave the shareholders’ funds.', 'The reserves have to be split off.'),
        err((sales * roe) / 100 / (1 + ratio), `Took ${roe}% of sales.`, 'That percentage is the return on the funds.'),
        err(funds * ratio, 'Multiplied the funds by the reserves ratio.', 'Divide the funds by 1 plus the ratio.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, roe = NaN] = percents(q);
    const funds = ((amounts(q)[0] ?? NaN) * m) / roe;
    return funds / (1 + grab(q, /are ([\d.]+) times the share/));
  },
});

const longDebt = figureTemplate({
  id: 'F11.long-term-debt-inside-total-assets',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [de, cr] = [rng.pick([0.5, 0.6, 0.75, 0.8]), rng.pick([1.5, 2, 2.5])];
    const funds = 100_000 * rng.int(10, 40);
    const debt = funds * de;
    const owed = 20_000 * rng.int(15, 60);
    const current = owed * cr;
    const fixed = funds + debt + owed - current;
    if (!whole(debt, current) || fixed < 300_000) return null;
    return {
      text: `${pickCompany(rng)} has fixed assets of ${rupees(fixed)} and current assets of ${rupees(current)}. Its current ratio is ${cr}:1 and its debt-equity ratio is ${de}:1. What is its long-term debt?`,
      conventions: ['Debt means long-term debt, and equity means shareholders’ funds. There are no other assets.'],
      hints: ['What is left of total assets when current liabilities are paid for?'],
      working: [
        { title: 'Current liabilities', text: `${rupees(current)} ÷ ${cr} = ${rupees(owed)}` },
        { title: 'Long-term funds', text: `${rupees(fixed)} + ${rupees(current)} − ${rupees(owed)} = ${rupees(funds + debt)}` },
        { title: 'Long-term debt', text: `${rupees(funds + debt)} × ${de} ÷ ${r2(1 + de)} = ${rupees(debt)}` },
      ],
      explanation: `Of ${r2(1 + de)} parts of long-term funds, ${de} are debt and 1 is equity.`,
      answer: debt,
      errors: [
        err((funds + debt) * de, `Took ${de} of the long-term funds.`, 'The ratio is of debt to equity, not to both together.', true),
        err(((fixed + current) * de) / (1 + de), 'Split the total assets.', 'Current liabilities pay for part of them, so take those off first.'),
        err(funds, 'Gave the shareholders’ funds.', 'The question asks for the debt.'),
        err((fixed * de) / (1 + de), 'Split the fixed assets.', 'Long-term funds pay for working capital too.'),
        err(debt + owed, 'Added the current liabilities.', 'The question asks for long-term debt.'),
      ],
    };
  },
  check: (q) => {
    const [fixed = NaN, current = NaN] = amounts(q);
    const [cr = NaN, de = NaN] = [...q.prompt.text.matchAll(/([\d.]+):1/g)].map((m) => Number(m[1]));
    const all = fixed + current - current / cr;
    return all - all / (1 + de);
  },
});

const fundsFromMargins = figureTemplate({
  id: 'F11.funds-from-a-chain-of-ratios',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [gp, net, roe] = [rng.pick([20, 25, 30, 40]), rng.pick([5, 6, 8, 10]), rng.pick([12, 15, 16, 20])];
    const [turns, stock] = [rng.pick([5, 6, 8, 9]), 10_000 * rng.int(12, 60)];
    const cost = turns * stock;
    const sales = (cost * 100) / (100 - gp);
    const profit = (sales * net) / 100;
    const funds = (profit * 100) / roe;
    if (!whole(sales, profit, funds)) return null;
    return {
      text: `${pickCompany(rng)} kept the same stock of ${rupees(stock)} all year and turned it over ${turns} times. Gross profit is ${gp}% of sales and net profit is ${net}% of sales. The net profit gives a return of ${roe}% on shareholders’ funds. What are the shareholders’ funds?`,
      conventions: ['Stock turnover is on cost of goods sold.'],
      hints: ['Go from stock to cost, from cost to sales, and from sales to profit.'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(stock)} × ${turns} = ${rupees(cost)}` },
        { title: 'Sales', text: `${rupees(cost)} ÷ ${100 - gp}% = ${rupees(sales)}` },
        { title: 'Net profit', text: `${net}% of ${rupees(sales)} = ${rupees(profit)}` },
        { title: 'Shareholders’ funds', text: `${rupees(profit)} ÷ ${roe}% = ${rupees(funds)}` },
      ],
      explanation: 'Each ratio hands a figure to the next one. Only the first figure was given in rupees.',
      answer: funds,
      errors: [
        err((cost * net) / roe, 'Took cost of goods sold for sales.', 'Turnover gives the cost. The gross profit has still to be added.', true),
        err((cost * (100 + gp) * net) / 100 / roe, `Added ${gp}% to the cost.`, 'The gross profit is a percentage of sales, not of cost.'),
        err((sales * roe) / 100, `Took ${roe}% of sales.`, 'That percentage links net profit with the funds.'),
        err((sales * gp) / roe, 'Used the gross profit for the return.', 'The return is on net profit.'),
        err(profit, 'Gave the net profit.', `It is ${roe}% of the figure asked for.`),
      ],
    };
  },
  check: (q) => {
    const [gp = NaN, net = NaN, roe = NaN] = percents(q);
    return ((((amounts(q)[0] ?? NaN) * grab(q, /over (\d+) times/)) / (1 - gp / 100)) * net) / roe;
  },
});

// ---------------------------------------------------------------- c6: fixed assets and the balancing figure

const fromAssetTurnover = figureTemplate({
  id: 'F11.fixed-assets-from-their-turnover',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [turns, gp] = [rng.pick([2, 2.5, 3, 4, 5]), rng.pick([20, 25, 40])];
    const fixed = 100_000 * rng.int(4, 24);
    const cost = turns * fixed;
    const profit = (cost * gp) / (100 - gp);
    if (!whole(profit)) return null;
    return {
      text: `Gross profit of ${pickCompany(rng)} is ${rupees(profit)}, which is ${gp}% of sales. Its fixed assets turnover, on cost of goods sold, is ${turns} times. What are its fixed assets?`,
      hints: ['Find sales, then the cost of goods sold.'],
      working: [
        { title: 'Sales', text: `${rupees(profit)} ÷ ${gp}% = ${rupees(cost + profit)}` },
        { title: 'Cost of goods sold', text: `${rupees(cost + profit)} − ${rupees(profit)} = ${rupees(cost)}` },
        { title: 'Fixed assets', text: `${rupees(cost)} ÷ ${turns} = ${rupees(fixed)}` },
      ],
      explanation: `The cost of goods sold is ${turns} times the fixed assets.`,
      answer: fixed,
      errors: [
        err((cost + profit) / turns, 'Divided the sales.', 'This turnover is given on cost of goods sold.', true),
        err(cost * turns, 'Multiplied by the turnover.', 'The cost is already the larger figure. Divide it.'),
        err(profit / turns, 'Divided the gross profit.', 'The turnover links fixed assets with the cost of goods sold.'),
        err(cost, 'Gave the cost of goods sold.', `It is ${turns} times the fixed assets.`),
        err((((profit * 100) / gp) + profit) / turns, 'Added the profit to sales.', 'Cost is sales less gross profit.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * (100 / (percents(q)[0] ?? NaN) - 1)) / grab(q, /is ([\d.]+) times/),
});

const bankAsBalance = figureTemplate({
  id: 'F11.bank-as-the-missing-current-asset',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [cr, gp] = [rng.pick([1.5, 1.8, 2, 2.2, 2.5]), rng.pick([20, 25, 40])];
    const [turns, months] = [rng.pick([5, 6, 8]), rng.pick([1, 1.5, 2])];
    const sales = 240_000 * rng.int(5, 25);
    const cost = (sales * (100 - gp)) / 100;
    const [stock, owing] = [cost / turns, (sales * months) / 12];
    const owed = 10_000 * rng.int(15, 90);
    const bank = owed * cr - stock - owing;
    if (!whole(stock, owing, bank) || bank < 30_000 || bank > 0.35 * owed * cr) return null;
    return {
      text: `${pickCompany(rng)} has current liabilities of ${rupees(owed)} and a current ratio of ${cr}:1. Sales are ${rupees(sales)}, all on credit, with a gross profit of ${gp}% on sales. Stock turns over ${turns} times a year and debtors take ${months === 1 ? '1 month' : `${months} months`} to pay. What is its bank balance?`,
      conventions: ['Current assets are stock, debtors and bank only. Stock turnover is on cost of goods sold and closing stock.'],
      hints: ['Find all the current assets, then take off those that you can work out.'],
      working: [
        { title: 'Current assets', text: `${rupees(owed)} × ${cr} = ${rupees(owed * cr)}` },
        { title: 'Stock', text: `${100 - gp}% of ${rupees(sales)} ÷ ${turns} = ${rupees(stock)}` },
        { title: 'Debtors', text: `${rupees(sales)} × ${months} ÷ 12 = ${rupees(owing)}` },
        { title: 'Bank', text: `${rupees(owed * cr)} − ${rupees(stock)} − ${rupees(owing)} = ${rupees(bank)}` },
      ],
      explanation: 'No ratio gives the bank balance by itself. It is what is left when the other current assets are known.',
      answer: bank,
      errors: [
        err(owed * cr - sales / turns - owing, 'Worked out the stock on sales.', 'The turnover is on cost of goods sold.', true),
        err(owed * cr - (sales * 100) / (100 + gp) / turns - owing, 'Took the gross profit as a percentage of cost.', 'It is given on sales, so the cost is what is left of 100.'),
        err(owed * cr - stock, 'Forgot the debtors.', 'They are a current asset too.'),
        err(owed * (cr - 1) - stock - owing, 'Started from working capital.', 'Stock, debtors and bank make up all the current assets.'),
        err(owed * cr - stock - (cost * months) / 12, 'Worked out the debtors on cost.', 'Customers owe the selling price.'),
      ],
    };
  },
  check: (q) => {
    const [owed = NaN, sales = NaN] = amounts(q);
    const cost = sales - (sales * (percents(q)[0] ?? NaN)) / 100;
    return owed * grab(q, /([\d.]+):1/) - cost / grab(q, /over (\d) times/) - (sales * grab(q, /take ([\d.]+) month/)) / 12;
  },
});

const reservesAsBalance = figureTemplate({
  id: 'F11.reserves-as-the-balancing-figure',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = 10_000;
    const [fixed, stock, owing, bank] = [u * rng.int(80, 200), u * rng.int(20, 50), u * rng.int(15, 45), u * rng.int(3, 12)];
    const [capital, loan, creditors] = [u * rng.int(50, 110), u * rng.int(15, 50), u * rng.int(15, 45)];
    const written = u * rng.int(10, 40);
    const reserves = fixed - written + stock + owing + bank - capital - loan - creditors;
    if (reserves < 100_000 || reserves > 900_000) return null;
    return {
      text: `A clerk of ${pickCompany(rng)} has built up all the figures of the balance sheet from ratios, except the reserves. What are the reserves?`,
      tables: [money([['Fixed assets at cost', fixed], ['Depreciation to date', written], ['Stock', stock], ['Debtors', owing], ['Bank', bank], ['Share capital', capital], ['Long-term loan', loan], ['Creditors', creditors]], ['Item', 'Amount'])],
      hints: ['Both sides of a balance sheet are equal.'],
      working: [
        { title: 'Total assets', text: `(${rupees(fixed)} − ${rupees(written)}) + ${rupees(stock)} + ${rupees(owing)} + ${rupees(bank)} = ${rupees(fixed - written + stock + owing + bank)}` },
        { title: 'Other funds', text: `${rupees(capital)} + ${rupees(loan)} + ${rupees(creditors)} = ${rupees(capital + loan + creditors)}` },
        { title: 'Reserves', text: `The difference is ${rupees(reserves)}` },
      ],
      explanation: 'The reserves are what the assets hold beyond all the other claims.',
      answer: reserves,
      errors: [
        err(reserves + written, 'Took the fixed assets at cost.', 'The balance sheet carries them after depreciation.', true),
        err(reserves + creditors, 'Left out the creditors.', 'They are a claim on the assets as well.'),
        err(reserves + loan, 'Left out the loan.', 'It is a claim on the assets as well.'),
        err(Math.abs(reserves - 2 * bank), 'Took the bank balance as an overdraft.', 'It stands among the assets.'),
        err(reserves + capital, 'Gave the shareholders’ funds.', 'The share capital is part of them and is known.'),
      ],
    };
  },
  check: (q) => {
    const v = (l: string) => val(q, l);
    return v('Fixed assets at cost') - v('Depreciation to date') + v('Stock') + v('Debtors') + v('Bank') - v('Share capital') - v('Long-term loan') - v('Creditors');
  },
});

export const figureTemplates: Template[] = [salesFromProfit, costFromSales, profitFromCover, debtors, closingStock, creditors, currentAssets, stockFromRatios, fixedAssets, capitalAndReserves, longDebt, fundsFromMargins, fromAssetTurnover, bankAsBalance, reservesAsBalance].map((t) => twoMarks(t));
