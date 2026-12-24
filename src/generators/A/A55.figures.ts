/**
 * A55 figure templates: the rate of gross profit, the memorandum trading account and what goes into it, stock valued
 * away from cost, slow-moving goods, changed prices, salvage, the average clause and a second fire.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { claimWithAverage, estimatedStock, rateAfterPriceChange } from '@/engine/accounting/insuranceClaim';
import type { CommonError, McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { AVERAGE, VALUE_AT_COST, exactRate, pct, pickFire, pickTrader, signedErrors, twoMarks, whole } from './A55.shared';

const RATES = [20, 25, 30, 40] as const;
/** A rate with two decimals, so that the right option looks no neater than the wrong ones. */
const anyRate = (rng: Rng) => rng.int(1851, 3849) / 100;
const noteRate = (q: McqQuestion, re: RegExp) => Number(re.exec(q.conventions.join(' '))?.[1]);

// ---------------------------------------------------------------- c2: the rate of gross profit

const lastYearRate = figureTemplate({
  id: 'A55.rate-from-last-year',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const sales = rng.step(4_00_000, 12_00_000, 20_000);
    const r = anyRate(rng);
    const cost = Math.round((sales * (100 - r)) / 100);
    const [open, close] = [rng.step(40_000, 1_40_000, 2000), rng.step(40_000, 1_40_000, 2000)];
    const [freight, office] = [rng.step(6000, 24_000, 1000), rng.step(30_000, 80_000, 5000)];
    const bought = cost - open + close - freight;
    if (Math.abs(open - close) < 14_000) return null;
    const gross = sales - cost;
    return {
      text: `The stock of ${pickTrader(rng)} was burnt on ${pickFire(rng)}. The figures below are for the year ended 31 March 2026. What rate of gross profit on sales should be used to estimate the stock?`,
      tables: [money([['Opening stock', open], ['Purchases', bought], ['Carriage inwards', freight], ['Office salaries', office], ['Sales', sales], ['Closing stock', close]])],
      conventions: [VALUE_AT_COST],
      hints: ['Draw up last year’s Trading Account first.', 'Which of these costs belong in the Profit and Loss Account?'],
      working: [
        { title: 'Cost of goods sold', text: `${rupees(open)} + ${rupees(bought)} + ${rupees(freight)} − ${rupees(close)} = ${rupees(cost)}` },
        { title: 'Gross profit', text: `${rupees(sales)} − ${rupees(cost)} = ${rupees(gross)}` },
        { title: 'Rate on sales', text: `${rupees(gross)} ÷ ${rupees(sales)} = ${pct(r)}` },
      ],
      explanation: `Gross profit is ${rupees(gross)}, which is ${pct(r)} of sales. Office salaries come after gross profit.`,
      answer: r,
      errors: [
        err((gross / cost) * 100, 'Took the profit as a percentage of cost.', 'The question asks for the rate on sales.', true),
        err(((gross + freight) / sales) * 100, 'Left out carriage inwards.', 'Carriage inwards is part of the cost of goods.'),
        err(((gross - office) / sales) * 100, 'Charged office salaries as well.', 'They belong in the Profit and Loss Account.'),
        err(((sales - (close + bought + freight - open)) / sales) * 100, 'Exchanged opening and closing stock.', 'Opening stock is added and closing stock deducted.'),
        err(((sales - bought - freight) / sales) * 100, 'Left out both stocks.', 'Cost of goods sold is purchases adjusted for stock.'),
      ],
    };
  },
  check: (q) => {
    const cost = val(q, 'Opening stock') + val(q, 'Purchases') + val(q, 'Carriage inwards') - val(q, 'Closing stock');
    return ((val(q, 'Sales') - cost) / val(q, 'Sales')) * 100;
  },
});

const profitFromMarkUp = figureTemplate({
  id: 'A55.gross-profit-from-a-mark-up',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = rng.pick([20, 25, 50, 60]);
    const cost = (100 + m) * rng.step(1000, 4000, 20);
    const sales = (cost * (100 + m)) / 100;
    const answer = sales - cost;
    if (!whole(sales, answer) || sales % 100 !== 0) return null;
    return {
      text: `${pickTrader(rng)} prices all goods at cost plus ${m}%. From 1 April to the fire on ${pickFire(rng)} sales were ${rupees(sales)}. What gross profit goes into the Memorandum Trading Account?`,
      hints: ['The percentage is on cost, but the figure you have is sales.'],
      working: [
        { title: 'Rate on sales', text: `${m} ÷ ${100 + m} of sales` },
        { title: 'Gross profit', text: `${rupees(sales)} × ${m} ÷ ${100 + m} = ${rupees(answer)}` },
      ],
      explanation: `Goods that cost ₹ 100 sell at ₹ ${100 + m}, so ₹ ${m} of every ₹ ${100 + m} of sales is profit.`,
      answer,
      errors: [
        err((sales * m) / 100, 'Applied the mark-up on cost straight to sales.', `${m}% is a percentage of cost. Of sales it is less.`, true),
        err((cost * m) / (100 + m), 'Applied the rate on sales to the cost of the goods sold.', 'Use one base throughout: the rate on sales goes with sales.'),
        err((sales * m) / (100 - m), 'Turned a rate on sales into a mark-up, the wrong way round.', 'The rate given is already on cost.'),
        err(cost, 'Gave the cost of the goods sold.', 'Gross profit is the other part of the sales.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN] = percents(q);
    const [sales = NaN] = amounts(q);
    return sales - sales / (1 + m / 100);
  },
});

// ---------------------------------------------------------------- c3: the memorandum trading account

const stockAtFire = figureTemplate({
  id: 'A55.stock-on-the-date-of-fire',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const sales = (100 + r) * rng.step(1500, 5000, 100);
    const cost = (sales * (100 - r)) / 100;
    const answer = rng.step(60_000, 2_40_000, 1000);
    const [open, freight] = [rng.step(50_000, 1_60_000, 1000), rng.step(4000, 15_000, 500)];
    const bought = answer + cost - open - freight;
    if (bought < 80_000) return null;
    return {
      text: `A fire broke out at ${pickTrader(rng)} on ${pickFire(rng)}. The figures are from 1 April to that day. The usual gross profit is ${r}% of sales. What was the stock on the date of the fire?`,
      tables: [money([['Stock on 1 April', open], ['Purchases', bought], ['Carriage inwards', freight], ['Sales', sales]])],
      conventions: [VALUE_AT_COST],
      hints: ['Closing stock is the balancing figure of a Memorandum Trading Account.'],
      working: [
        { title: 'Gross profit', text: `${r}% of ${rupees(sales)} = ${rupees(sales - cost)}` },
        { title: 'Debit side', text: `${rupees(open)} + ${rupees(bought)} + ${rupees(freight)} + ${rupees(sales - cost)} = ${rupees(answer + sales)}` },
        { title: 'Stock', text: `${rupees(answer + sales)} − ${rupees(sales)} = ${rupees(answer)}` },
      ],
      explanation: `Goods costing ${rupees(cost)} were sold. What is left of the goods at cost is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + cost - sales, 'Deducted sales without bringing in the gross profit.', 'Sales are at selling price. Stock is at cost.', true),
        err(answer + cost - sales / (1 + r / 100), 'Took the rate as a mark-up on cost.', `It is ${r}% of sales.`),
        err(answer - freight, 'Left out carriage inwards.', 'It is part of the cost of the goods.'),
        err(answer + cost - (sales * r) / 100, 'Deducted the gross profit and not the cost of sales.', 'The gross profit is only the part of sales that is not cost.'),
        err(answer + freight, 'Counted carriage inwards twice.', 'It is added once, beside purchases.'),
        err(answer + sales - cost, 'Added the gross profit to the stock.', 'The balancing figure is already at cost.'),
      ],
    };
  },
  check: (q) => estimatedStock(val(q, 'Stock on 1 April'), val(q, 'Purchases') + val(q, 'Carriage inwards'), val(q, 'Sales'), percents(q)[0] ?? NaN),
});

const partAtADiscount = figureTemplate({
  id: 'A55.cost-of-sales-with-a-cut-price',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = rng.pick([25, 50, 60]);
    const d = rng.pick([20, 25, 40, 50]);
    const [normalCost, cutCost] = [rng.step(1_20_000, 4_00_000, 4000), rng.step(12_000, 48_000, 2000)];
    const normal = (normalCost * (100 + m)) / 100;
    const cut = (cutCost * (100 + m) * (100 - d)) / 10_000;
    const total = normal + cut;
    const answer = normalCost + cutCost;
    if (!whole(normal, cut) || cut % 100 !== 0) return null;
    const usual = cut / (1 - d / 100);
    return {
      text: `${pickTrader(rng)} sells at cost plus ${m}%. Sales from 1 April to the date of a fire were ${rupees(total)}. They include ${rupees(cut)} received for goods sold in a clearance at ${d}% below the usual selling price. What did all the goods sold cost?`,
      hints: ['Take the clearance goods back to their usual selling price first.'],
      working: [
        { title: 'Usual price of the clearance goods', text: `${rupees(cut)} × 100 ÷ ${100 - d} = ${rupees(usual)}` },
        { title: 'All sales at the usual price', text: `${rupees(normal)} + ${rupees(usual)} = ${rupees(normal + usual)}` },
        { title: 'Cost', text: `${rupees(normal + usual)} × 100 ÷ ${100 + m} = ${rupees(answer)}` },
      ],
      explanation: `The cut price reduced the profit on the clearance goods and not their cost, which was ${rupees(cutCost)}.`,
      answer,
      errors: [
        err((total * 100) / (100 + m), 'Took the usual rate of profit on all the sales.', 'The clearance goods earned less than the usual profit.', true),
        err(normalCost + (cut * (100 + d)) / (100 + m), `Added ${d}% to the clearance price to get the usual price.`, `The clearance price is ${100 - d}% of the usual price, so divide by ${100 - d}%.`),
        err(normalCost + usual, 'Took the usual selling price of the clearance goods as their cost.', 'The mark-up has still to be taken out.'),
        err(normalCost, 'Left out the clearance goods.', 'They were sold too, so their cost has left the stock.'),
        err(normalCost + cut, 'Took the clearance price as cost.', 'The price was cut from the selling price, not to cost.'),
        err(total - (total * m) / 100, 'Took the mark-up off as a percentage of sales.', `${m}% is on cost.`),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, d = NaN] = percents(q);
    const [total = NaN, cut = NaN] = amounts(q);
    return (total - cut + cut / (1 - d / 100)) / (1 + m / 100);
  },
});

// ---------------------------------------------------------------- c4: purchases and sales put right

interface Fix {
  label: string;
  sign: 1 | -1;
  mistake: string;
  why: string;
}

const BUYING: Fix[] = [
  { label: 'Goods entered as bought, still on a lorry on the day of the fire', sign: -1, mistake: 'Left goods in transit in purchases.', why: 'They were not in the godown, so they were not burnt.' },
  { label: 'Machine for the shop, entered in the Purchases Account', sign: -1, mistake: 'Left the machine in purchases.', why: 'A machine is a fixed asset and not stock.' },
  { label: 'Goods taken by the owner, at cost, not entered', sign: -1, mistake: 'Did not take out the goods used by the owner.', why: 'They left the stock without a sale.' },
  { label: 'Goods given away as samples, at cost, not entered', sign: -1, mistake: 'Did not take out the samples.', why: 'They left the stock without a sale.' },
  { label: 'Goods returned to suppliers, not entered', sign: -1, mistake: 'Did not take out the goods sent back.', why: 'They had left the godown before the fire.' },
  { label: 'Goods received in the godown, invoice not entered', sign: 1, mistake: 'Left out goods received but not entered.', why: 'They were in the godown, whatever the books say.' },
];

const purchasesToUse = figureTemplate({
  id: 'A55.purchases-put-right',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const ledger = rng.step(3_00_000, 8_00_000, 5000);
    const more = BUYING[5] as Fix;
    const fixes = rng.shuffle([more, ...rng.shuffle(BUYING.slice(0, 5)).slice(0, 2)]);
    const amts = fixes.map(() => rng.step(8000, 40_000, 1000));
    if (new Set(amts).size < 3) return null;
    const answer = ledger + fixes.reduce((s, f, i) => s + f.sign * (amts[i] as number), 0);
    const added = amts[fixes.indexOf(more)] as number;
    const main = fixes.findIndex((f) => f.sign === -1);
    return {
      text: `The books of ${pickTrader(rng)} show the purchases below from 1 April to the fire on ${pickFire(rng)}. What figure of purchases goes into the Memorandum Trading Account?`,
      tables: [money([['Purchases in the ledger', ledger], ...fixes.map((f, i) => [f.label, amts[i] as number] as const)])],
      conventions: ['Goods that left the stock without being sold are deducted from purchases at cost.'],
      hints: ['Ask of each line: was this stock, and was it in the godown?'],
      working: [
        { title: 'Purchases', text: `${rupees(ledger)} ${fixes.map((f, i) => `${f.sign > 0 ? '+' : '−'} ${rupees(amts[i] as number)}`).join(' ')} = ${rupees(answer)}` },
        ...fixes.map((f) => ({ title: f.label, text: `${f.sign > 0 ? 'Add' : 'Deduct'}. ${f.why}` })),
      ],
      explanation: 'The account must show the goods that could have been in the godown: received, meant for sale, and not given away or sent back.',
      answer,
      errors: [
        ...fixes.map((f, i): CommonError<number> => err(answer - f.sign * (amts[i] as number), f.mistake, f.why, i === main ? true : undefined)),
        err(answer - 2 * added, 'Deducted the goods received but not entered.', 'They were in the godown, so they are added.'),
        err(ledger, 'Used the ledger figure as it stands.', 'It has not been put right for what really came and went.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((s, r) => s + (/^(Purchases in the ledger|Goods received)/.test(r[0] as string) ? 1 : -1) * val(q, r[0] as string), 0);
  },
});

const SELLING: Fix[] = [
  { label: 'Goods sent on approval and entered as sales, no reply yet', sign: -1, mistake: 'Left goods on approval in sales.', why: 'There is no sale until the customer accepts the goods.' },
  { label: 'Old delivery van sold, entered as sales', sign: -1, mistake: 'Left the sale of the van in sales.', why: 'A van is not stock, so it brings no gross profit.' },
  { label: 'Goods sent back by customers, not entered', sign: -1, mistake: 'Did not take out the goods sent back.', why: 'Those sales were undone.' },
  { label: 'Invoiced, but still in the godown at the seller’s risk', sign: -1, mistake: 'Left goods not yet delivered in sales.', why: 'They were still in the godown and could be burnt.' },
  { label: 'Cash sales kept by a dishonest cashier, not entered', sign: 1, mistake: 'Left out the cash sales that were not entered.', why: 'The goods had gone, though the money never reached the books.' },
];

const salesToUse = figureTemplate({
  id: 'A55.sales-put-right',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const ledger = rng.step(4_00_000, 9_00_000, 5000);
    const more = SELLING[4] as Fix;
    const fixes = rng.shuffle([more, ...rng.shuffle(SELLING.slice(0, 4)).slice(0, 2)]);
    const amts = fixes.map(() => rng.step(9000, 45_000, 1000));
    if (new Set(amts).size < 3) return null;
    const answer = ledger + fixes.reduce((s, f, i) => s + f.sign * (amts[i] as number), 0);
    const added = amts[fixes.indexOf(more)] as number;
    const main = fixes.findIndex((f) => f.sign === -1);
    return {
      text: `${pickTrader(rng)} lost its stock by fire on ${pickFire(rng)}. To what figure of sales should the usual rate of gross profit be applied in the Memorandum Trading Account?`,
      tables: [money([['Sales in the ledger from 1 April', ledger], ...fixes.map((f, i) => [f.label, amts[i] as number] as const)], ['Particulars', 'Selling price'])],
      hints: ['Which goods had really been sold and gone by the date of the fire?'],
      working: [
        { title: 'Sales', text: `${rupees(ledger)} ${fixes.map((f, i) => `${f.sign > 0 ? '+' : '−'} ${rupees(amts[i] as number)}`).join(' ')} = ${rupees(answer)}` },
        ...fixes.map((f) => ({ title: f.label, text: `${f.sign > 0 ? 'Add' : 'Deduct'}. ${f.why}` })),
      ],
      explanation: 'Only finished sales of goods count, and all of them count, entered or not.',
      answer,
      errors: [
        ...fixes.map((f, i): CommonError<number> => err(answer - f.sign * (amts[i] as number), f.mistake, f.why, i === main ? true : undefined)),
        err(answer - 2 * added, 'Deducted the sales that were not entered.', 'They are missing from the ledger, so they are added.'),
        err(ledger, 'Used the ledger figure as it stands.', 'It has not been put right for what was really sold.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((s, r) => s + (/^(Sales in the ledger|Cash sales)/.test(r[0] as string) ? 1 : -1) * val(q, r[0] as string), 0);
  },
});

const approvalStock = figureTemplate({
  id: 'A55.stock-with-goods-on-approval',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = rng.pick([20, 25, 40]);
    const sales = rng.step(3_00_000, 7_00_000, 10_000);
    const back = rng.step(10_000, 30_000, 1000);
    const away = rng.step(12_000, 40_000, 1000);
    const c = (x: number) => (x * (100 - r)) / 100;
    const answer = rng.step(70_000, 2_20_000, 1000);
    const open = rng.step(50_000, 1_60_000, 1000);
    const bought = answer + c(sales - back) - open;
    if (!whole(c(back), c(away)) || back === away || bought < 80_000) return null;
    return {
      text: `${pickTrader(rng)} enters goods sent on approval as sales at once. A fire on ${pickFire(rng)} burnt the goods in the godown. Of the goods sent on approval, some priced at ${rupees(back)} had come back to the godown before the fire, with no entry made. Others priced at ${rupees(away)} were still with customers, who had not decided. What did the goods in the godown at the time of the fire cost?`,
      tables: [money([['Stock on 1 April', open], ['Purchases to the date of the fire', bought], ['Sales in the ledger to the date of the fire', sales]])],
      conventions: [`The usual gross profit is ${r}% of sales. Prices of goods on approval are selling prices.`],
      hints: ['Two questions for each lot: was it sold, and was it in the godown?'],
      working: [
        { title: 'Finished sales', text: `${rupees(sales)} − ${rupees(back)} − ${rupees(away)} = ${rupees(sales - back - away)}, which cost ${rupees(c(sales - back - away))}` },
        { title: 'Stock owned', text: `${rupees(open)} + ${rupees(bought)} − ${rupees(c(sales - back - away))} = ${rupees(answer + c(away))}` },
        { title: 'Less with customers', text: `${rupees(away)} × ${100 - r}% = ${rupees(c(away))}` },
        { title: 'In the godown', text: `${rupees(answer + c(away))} − ${rupees(c(away))} = ${rupees(answer)}` },
      ],
      explanation: 'Neither lot had been sold. But the goods still with customers belong to the trader without being in the godown, so they were not burnt.',
      answer,
      errors: [
        err(answer + c(away), 'Counted the goods still with customers as burnt.', 'They were owned by the trader, but they were not in the godown.', true),
        err(answer - c(back), 'Missed the goods that had come back.', 'They were in the godown, though the books show them as sold.'),
        err(answer + back - c(back), 'Took the goods that had come back at selling price.', 'Stock is at cost.'),
        err(answer + c(away) - away, 'Deducted the goods with customers at selling price.', 'Take the profit out first.'),
        err(answer - c(back) - c(away), 'Deducted both lots at cost.', 'The first lot was back in the godown.'),
        err(answer + away, 'Added the goods with customers at selling price.', 'They were not in the godown at all.'),
      ],
    };
  },
  check: (q) => {
    const [back = NaN] = amounts(q);
    const r = noteRate(q, /profit is (\d+)% of sales/);
    return estimatedStock(val(q, 'Stock on 1 April'), val(q, 'Purchases to the date of the fire'), val(q, 'Sales in the ledger to the date of the fire') - back, r);
  },
});

/** One thing left out of the account, and what it does to the estimate: above zero is too high. */
const SLIPS: { text: (a: string) => string; effect: (a: number, r: number) => number; atCost: boolean; why: string }[] = [
  { text: (a) => `Goods costing ${a} were entered as purchases but were still on the way on the day of the fire. Nobody took them out`, effect: (a) => a, atCost: true, why: 'They were not in the godown, so the estimate includes goods that were not there.' },
  { text: (a) => `The owner took goods costing ${a} for home use, and nobody entered it`, effect: (a) => a, atCost: true, why: 'The goods had gone, but the account still counts them.' },
  { text: (a) => `Goods costing ${a} had reached the godown, but the invoice was not entered and nobody added it`, effect: (a) => -a, atCost: true, why: 'The goods were in the godown, but the account does not count them.' },
  { text: (a) => `An old weighing machine was sold for ${a}, and the sum was left in sales`, effect: (a, r) => -(a * (100 - r)) / 100, atCost: false, why: 'The account takes out the cost of goods that were never sold.' },
  { text: (a) => `A cashier kept ${a} from cash sales, and those sales were never entered`, effect: (a, r) => (a * (100 - r)) / 100, atCost: false, why: 'The goods had been sold, but the account still counts their cost as stock.' },
  { text: (a) => `Customers had sent back goods sold to them for ${a}. The goods were in the godown, but no entry was made`, effect: (a, r) => -(a * (100 - r)) / 100, atCost: false, why: 'The goods were back in stock, but the account treats them as sold.' },
];
const direction = (n: number) => `${n > 0 ? 'Too high' : 'Too low'} by ${rupees(Math.abs(n))}`;

const slipInAccount = computedTextTemplate({
  id: 'A55.effect-of-a-missed-item',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const s = rng.pick(SLIPS);
    const r = rng.pick([20, 25, 40]);
    const a = rng.step(10_000, 60_000, 1000);
    const e = s.effect(a, r);
    const way = Math.sign(e);
    const errors = signedErrors(rng, e, [
      s.atCost ? err((way * a * (100 - r)) / 100, 'Took gross profit out of a figure that is already at cost.', 'The amount given is a cost.', true) : err(way * a, 'Used the selling price.', 'Only the cost of goods sold comes out of stock.', true),
      s.atCost ? err((way * a * 100) / (100 - r), 'Raised a cost to selling price.', 'Stock is estimated at cost.') : err((way * a * r) / 100, 'Used the gross profit and not the cost.', 'The profit has no place in the value of stock.'),
      err(s.atCost ? (way * a * r) / 100 : (way * a) / (1 + r / 100), s.atCost ? 'Counted only the gross profit on the goods.' : 'Took the rate as a mark-up on cost.', s.atCost ? 'The whole cost of the goods is wrongly counted.' : 'It is a percentage of sales.'),
    ], direction, { mistake: 'Turned the direction round.', why: s.why });
    if (errors === null) return null;
    return {
      text: `A Memorandum Trading Account was drawn up for a fire at ${pickTrader(rng)}. One point was missed. ${s.text(rupees(a))}. How far out is the estimated stock?`,
      conventions: [`Gross profit is ${r}% of sales. All else in the account is right.`],
      hints: ['Were the goods really in the godown? Does the account count them?', 'Is the amount given a cost or a selling price?'],
      working: [{ title: 'Direction', text: s.why }, { title: 'Amount', text: s.atCost ? `The goods are given at cost: ${rupees(a)}` : `Cost taken out for a sale of ${rupees(a)}: ${rupees(a)} × ${100 - r}% = ${rupees(Math.abs(e))}` }],
      explanation: `${s.why} The estimate is ${direction(e).toLowerCase()}.`,
      correct: direction(e),
      errors,
    };
  },
  check: (q) => {
    const [a = NaN] = amounts(q);
    const s = SLIPS.find((x) => q.prompt.text.includes(x.text(rupees(a))));
    return s ? direction(s.effect(a, noteRate(q, /profit is (\d+)% of sales/))) : '';
  },
});

// ---------------------------------------------------------------- c5: stock valued away from cost

const backToCost = figureTemplate({
  id: 'A55.stock-taken-back-to-cost',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const above = rng.bool();
    const p = rng.pick([10, 20, 25]);
    const cost = rng.step(60_000, 3_00_000, 2000);
    const shown = (cost * (above ? 100 + p : 100 - p)) / 100;
    if (!whole(shown) || shown % 50 !== 0) return null;
    const word = above ? 'above' : 'below';
    return {
      text: `At the end of last year the closing stock of ${pickTrader(rng)} was shown at ${rupees(shown)}, which is ${p}% ${word} cost. At what figure does it open the Memorandum Trading Account for this year?`,
      conventions: ['The account is drawn up at cost.'],
      hints: [`The figure shown is ${above ? 100 + p : 100 - p}% of cost.`],
      working: [{ title: 'Cost', text: `${rupees(shown)} × 100 ÷ ${above ? 100 + p : 100 - p} = ${rupees(cost)}` }],
      explanation: `${p}% of the cost, and not of the figure shown, was ${above ? 'added' : 'taken off'}. So divide by ${above ? 100 + p : 100 - p}%.`,
      answer: cost,
      errors: [
        err((shown * (above ? 100 - p : 100 + p)) / 100, `Took ${p}% of the figure shown.`, `The ${p}% was worked on cost, so divide and do not multiply.`, true),
        err(shown, 'Used the figure shown.', `It is ${p}% ${word} cost.`),
        err((shown * 100) / (above ? 100 - p : 100 + p), 'Corrected in the wrong direction.', `The figure shown is ${word} cost, so cost is ${above ? 'less' : 'more'}.`),
        err((shown * (above ? 100 + p : 100 - p)) / 100, `${above ? 'Raised' : 'Cut'} the figure a second time.`, `It is already ${p}% ${word} cost.`),
        err(above ? (shown * (100 - 2 * p)) / 100 : (shown * (100 + 2 * p)) / 100, `Corrected by ${p}% twice.`, 'One correction, worked on cost, is enough.'),
      ],
    };
  },
  check: (q) => {
    const [p = NaN] = percents(q);
    return (amounts(q)[0] as number) / (1 + (q.prompt.text.includes('above cost') ? p : -p) / 100);
  },
});

const rateWithValuation = figureTemplate({
  id: 'A55.rate-when-stock-is-not-at-cost',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const r = anyRate(rng);
    const sales = rng.step(5_00_000, 12_00_000, 20_000);
    const cost = Math.round((sales * (100 - r)) / 100);
    // Per cent of cost at which each stock is shown.
    const [first, last] = [100 + rng.pick([-25, -20, -10, 10, 20, 25]), 100 + rng.pick([-25, -20, -10, 10, 20, 25])];
    const [open, close] = [rng.step(80_000, 2_00_000, 4000), rng.step(80_000, 2_40_000, 4000)];
    const bought = cost - open + close;
    const [openShown, closeShown] = [(open * first) / 100, (close * last) / 100];
    if (!whole(openShown, closeShown) || bought < 1_00_000 || first === last) return null;
    const rate = (o: number, c: number) => ((sales - (o + bought - c)) / sales) * 100;
    const away = (x: number) => `${Math.abs(x - 100)}% ${x > 100 ? 'above' : 'below'} cost`;
    return {
      text: `${pickTrader(rng)} valued stock at ${away(first)} up to 31 March 2025. The stock of 31 March 2026 was valued at ${away(last)}. From the figures of the year ended 31 March 2026, what is the true rate of gross profit on sales?`,
      tables: [money([['Stock on 1 April 2025, as valued', openShown], ['Purchases', bought], ['Sales', sales], ['Stock on 31 March 2026, as valued', closeShown]])],
      hints: ['Bring both stocks to cost before you find the gross profit.'],
      working: [
        { title: 'Opening stock at cost', text: `${rupees(openShown)} × 100 ÷ ${first} = ${rupees(open)}` },
        { title: 'Closing stock at cost', text: `${rupees(closeShown)} × 100 ÷ ${last} = ${rupees(close)}` },
        { title: 'Gross profit', text: `${rupees(sales)} − (${rupees(open)} + ${rupees(bought)} − ${rupees(close)}) = ${rupees(sales - cost)}, which is ${pct(r)} of sales` },
      ],
      explanation: `The usual rate compares selling price with cost, so both stocks have to stand at cost. The rate is ${pct(r)}.`,
      answer: r,
      errors: [
        err(rate(openShown, closeShown), 'Used both stocks as valued.', 'The rate must rest on cost, or the estimate of stock will be wrong.', true),
        err(rate(open, closeShown), 'Corrected the opening stock only.', `The closing stock was ${away(last)}.`),
        err(rate(openShown, close), 'Corrected the closing stock only.', `The opening stock was ${away(first)}.`),
        err(((sales - cost) / cost) * 100, 'Gave the profit as a percentage of cost.', 'The question asks for the rate on sales.'),
        err(rate((openShown * (200 - first)) / 100, (closeShown * (200 - last)) / 100), 'Corrected by a percentage of the figures shown.', 'Each percentage was worked on cost, so divide.'),
        err(rate((openShown * first) / 100, (closeShown * last) / 100), 'Moved both stocks further away from cost.', 'Each stock has to come back to cost.'),
      ],
    };
  },
  check: (q) => {
    const at = [...q.prompt.text.matchAll(/(\d+)% (above|below) cost/g)].map((m) => 1 + (m[2] === 'above' ? 1 : -1) * (Number(m[1]) / 100));
    const open = val(q, 'Stock on 1 April 2025, as valued') / (at[0] ?? NaN);
    const close = val(q, 'Stock on 31 March 2026, as valued') / (at[1] ?? NaN);
    return ((val(q, 'Sales') - open - val(q, 'Purchases') + close) / val(q, 'Sales')) * 100;
  },
});

// ---------------------------------------------------------------- c6: slow-moving goods

const normalStock = figureTemplate({
  id: 'A55.stock-figure-with-slow-goods',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(12_000, 40_000, 2000);
    const down = (cost * rng.pick([40, 50, 60, 75])) / 100;
    const book = rng.step(1_00_000, 2_60_000, 2000);
    const forRate = rng.bool();
    const answer = forRate ? book + cost - down : book - down;
    if (!whole(down) || Math.abs(cost - 2 * down) < 1000) return null;
    return {
      text: `The books of ${pickTrader(rng)} show closing stock of ${rupees(book)} on 31 March 2026. It includes slow-moving goods that were bought in that year for ${rupees(cost)} and written down to ${rupees(down)}. A fire took place in the next year. ${forRate ? 'What closing stock should be used to find the usual rate of gross profit of the year ended 31 March 2026, with the slow goods treated at cost like all others?' : 'What opening stock of normal goods goes into the Memorandum Trading Account, if slow goods are kept apart?'}`,
      hints: [forRate ? 'The write-down is a loss that should not lower the usual rate.' : 'At what figure are the slow goods inside the total?'],
      working: [{ title: forRate ? 'Write-down put back' : 'Slow goods taken out', text: forRate ? `${rupees(book)} + (${rupees(cost)} − ${rupees(down)}) = ${rupees(answer)}` : `${rupees(book)} − ${rupees(down)} = ${rupees(answer)}` }],
      explanation: forRate ? `The write-down of ${rupees(cost - down)} is an unusual loss. With it put back, the goods stand at cost on both sides and leave the usual profit untouched.` : `The slow goods are in the total at ${rupees(down)}, so that is what comes out.`,
      answer,
      errors: forRate
        ? [
            err(book, 'Used the figure in the books.', 'The write-down would then lower the usual rate.', true),
            err(book + cost, 'Added the cost without taking out the reduced value.', `${rupees(down)} is already in the total.`),
            err(book - down, 'Took the slow goods out of closing stock only.', 'Their cost is still in purchases, so they must stay in at cost.'),
            err(book - (cost - down), 'Deducted the write-down.', 'It has already been deducted once in the books.'),
          ]
        : [
            err(book - cost, 'Took the slow goods out at their first cost.', `They are in the total at ${rupees(down)} only.`, true),
            err(book, 'Left the slow goods in.', 'They do not earn the usual rate of profit.'),
            err(book + cost - down, 'Put the write-down back and left the goods in.', 'That helps to find last year’s rate, not this year’s normal stock.'),
            err(book - (cost - down), 'Took out only the write-down.', 'The goods themselves have to come out.'),
          ],
    };
  },
  check: (q) => {
    const [book = NaN, cost = NaN, down = NaN] = amounts(q);
    return q.prompt.text.includes('usual rate') ? book - down + cost : book - down;
  },
});

const rateWithSlow = figureTemplate({
  id: 'A55.usual-rate-without-slow-goods',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const r = anyRate(rng);
    const normalSales = rng.step(4_00_000, 9_00_000, 10_000);
    const slowCost = rng.step(30_000, 80_000, 5000);
    const slowSales = (slowCost * rng.pick([40, 50, 60, 70])) / 100;
    const [open, close] = [rng.step(50_000, 1_50_000, 5000), rng.step(50_000, 1_50_000, 5000)];
    const normalCost = Math.round((normalSales * (100 - r)) / 100);
    const bought = normalCost + slowCost - open + close;
    const sales = normalSales + slowSales;
    const cost = normalCost + slowCost;
    if (!whole(slowSales)) return null;
    return {
      text: `In the year ended 31 March 2026 ${pickTrader(rng)} bought a lot of goods for ${rupees(slowCost)} that went out of fashion. The whole lot was cleared in the same year for ${rupees(slowSales)}. Purchases and sales below include it. What is the usual rate of gross profit on sales, to be used for a fire in the next year?`,
      tables: [money([['Opening stock', open], ['Purchases', bought], ['Sales', sales], ['Closing stock', close]])],
      conventions: [VALUE_AT_COST],
      hints: ['Take the lot out of two figures, not one.'],
      working: [
        { title: 'Usual sales', text: `${rupees(sales)} − ${rupees(slowSales)} = ${rupees(normalSales)}` },
        { title: 'Cost of usual sales', text: `${rupees(open)} + ${rupees(bought)} − ${rupees(slowCost)} − ${rupees(close)} = ${rupees(normalCost)}` },
        { title: 'Rate', text: `${rupees(normalSales - normalCost)} ÷ ${rupees(normalSales)} = ${pct(r)}` },
      ],
      explanation: `The lot lost ${rupees(slowCost - slowSales)}. That loss says nothing about the profit on normal goods.`,
      answer: r,
      errors: [
        err(((sales - cost) / sales) * 100, 'Left the lot in purchases and sales.', 'It did not earn the usual profit, so it pulls the rate down.', true),
        err(((sales - normalCost) / sales) * 100, 'Took the lot out of purchases only.', 'The sale of the lot has to come out of sales too.'),
        err(((normalSales - cost) / normalSales) * 100, 'Took the lot out of sales only.', 'Its cost has to come out of purchases too.'),
        err(((normalSales - normalCost) / normalCost) * 100, 'Gave the profit as a percentage of cost.', 'The question asks for the rate on sales.'),
        err(((normalSales - normalCost) / sales) * 100, 'Divided the usual profit by all the sales.', 'Usual profit goes with usual sales.'),
      ],
    };
  },
  check: (q) => {
    const [slowCost = NaN, slowSales = NaN] = amounts(q);
    const sales = val(q, 'Sales') - slowSales;
    return ((sales - (val(q, 'Opening stock') + val(q, 'Purchases') - slowCost - val(q, 'Closing stock'))) / sales) * 100;
  },
});

const stockWithSlow = figureTemplate({
  id: 'A55.stock-at-fire-with-slow-goods',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = rng.pick([20, 25, 40]);
    const cost = rng.step(16_000, 48_000, 4000);
    const down = (cost * rng.pick([50, 60, 75])) / 100;
    const got = (cost / 2) * rng.pick([0.6, 0.7, 0.8, 0.9]);
    const left = (cost / 2) * rng.pick([0.4, 0.5, 0.65]);
    const normalSales = rng.step(2_00_000, 5_00_000, 10_000);
    const normal = rng.step(70_000, 2_00_000, 1000);
    const normalOpen = rng.step(60_000, 1_60_000, 1000);
    const bought = normal + (normalSales * (100 - r)) / 100 - normalOpen;
    const [open, sales] = [normalOpen + down, normalSales + got];
    const answer = normal + left;
    if (!whole(down, got, left) || bought < 60_000 || left === got) return null;
    const allNormal = estimatedStock(open, bought, sales, r);
    return {
      text: `Stock on 1 April 2026 at ${pickTrader(rng)} included slow-moving goods that had cost ${rupees(cost)} and stood in the books at ${rupees(down)}. Half of them were sold in May for ${rupees(got)}. The other half could have been sold for ${rupees(left)} when a fire broke out on ${pickFire(rng)}. What was the total stock on the date of the fire?`,
      tables: [money([['Stock on 1 April 2026', open], ['Purchases to the date of the fire', bought], ['Sales to the date of the fire', sales]])],
      conventions: [`Normal goods earn ${r}% of sales. Slow goods still in hand are valued at what they could have been sold for.`],
      hints: ['Keep two columns: normal goods and slow goods.'],
      working: [
        { title: 'Normal opening stock', text: `${rupees(open)} − ${rupees(down)} = ${rupees(normalOpen)}` },
        { title: 'Cost of normal sales', text: `(${rupees(sales)} − ${rupees(got)}) × ${100 - r}% = ${rupees((normalSales * (100 - r)) / 100)}` },
        { title: 'Normal stock', text: `${rupees(normalOpen)} + ${rupees(bought)} − ${rupees((normalSales * (100 - r)) / 100)} = ${rupees(normal)}` },
        { title: 'Total stock', text: `${rupees(normal)} + ${rupees(left)} = ${rupees(answer)}` },
      ],
      explanation: 'The usual rate fits normal goods only. The slow goods are followed on their own and added at the end.',
      answer,
      errors: [
        err(allNormal, 'Applied the usual rate to all the sales.', 'Slow goods do not earn the usual profit.', true),
        err(normal, 'Left out the slow goods still in hand.', 'They were burnt too, at the value they still had.'),
        err(normal + cost / 2, 'Valued the slow goods in hand at first cost.', `They could have fetched only ${rupees(left)}.`),
        err(normal + down + left, 'Left the slow goods in the opening stock.', 'They are then counted twice.'),
        err(normal - (got * (100 - r)) / 100 + left, 'Left the sale of slow goods in normal sales.', 'Take it out before applying the usual rate.'),
        err(normal - cost + down + left, 'Took the slow goods out of opening stock at first cost.', `They stood in the books at ${rupees(down)}.`),
      ],
    };
  },
  check: (q) => {
    const [, down = NaN, got = NaN, left = NaN] = amounts(q);
    const r = noteRate(q, /earn (\d+)% of sales/);
    return estimatedStock(val(q, 'Stock on 1 April 2026') - down, val(q, 'Purchases to the date of the fire'), val(q, 'Sales to the date of the fire') - got, r) + left;
  },
});

// ---------------------------------------------------------------- c7: changed prices

const PRICE_MOVES = [
  { r: 20, a: 20, b: 0 }, { r: 25, a: 25, b: 0 }, { r: 40, a: 20, b: 0 }, { r: 30, a: 40, b: 0 },
  { r: 25, a: 20, b: 10 }, { r: 20, a: 25, b: 10 }, { r: 30, a: 25, b: 20 }, { r: 40, a: 20, b: 25 },
  { r: 20, a: 10, b: 21 }, { r: 25, a: 5, b: 12 }, { r: 40, a: 10, b: 21 }, { r: 30, a: 5, b: 20 },
  { r: 25, a: 10, b: 21 }, { r: 40, a: 25, b: 10 }, { r: 20, a: 5, b: 0 }, { r: 25, a: 0, b: 10 },
  { r: 40, a: 0, b: 15 }, { r: 30, a: 0, b: 10 }, { r: 20, a: 0, b: 5 },
] as const;

const newRate = figureTemplate({
  id: 'A55.rate-after-prices-change',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const { r, a, b } = rng.pick(PRICE_MOVES);
    const answer = rateAfterPriceChange(r, a, b);
    const cost = ((100 - r) * (100 + b)) / 100;
    const moves = [a > 0 ? `selling prices rose by ${a}%` : 'selling prices did not change', b > 0 ? `the cost of goods rose by ${b}%` : 'the cost of goods did not change'];
    return {
      text: `${pickTrader(rng)} earned a gross profit of ${r}% of sales last year. From 1 April 2026 ${moves[0]} and ${moves[1]}. What rate of gross profit on sales should be used for a fire on ${pickFire(rng)}?`,
      hints: ['Start from goods that sold for ₹ 100 last year.'],
      working: [
        { title: 'Last year', text: `Sold at ₹ 100, cost ₹ ${100 - r}` },
        { title: 'This year', text: `Sold at ₹ ${100 + a}, cost ₹ ${100 - r} × ${100 + b}% = ₹ ${Number(toDecimals(cost, 2))}` },
        { title: 'Rate', text: `(${100 + a} − ${Number(toDecimals(cost, 2))}) ÷ ${100 + a} = ${pct(answer)}` },
      ],
      explanation: `The same goods now sell for ₹ ${100 + a} and cost ₹ ${Number(toDecimals(cost, 2))}. The profit is ${pct(answer)} of the new price.`,
      ...(exactRate(answer) ? {} : { conventions: ['Rates in the options are rounded to two decimal places.'] }),
      answer,
      errors: [
        err(r, 'Kept last year’s rate.', 'When prices or cost move by different percentages, the rate changes.', true),
        err(100 + a - cost, 'Divided the new profit by last year’s price.', `The profit is a part of the new price of ₹ ${100 + a}.`),
        err(r + a - b, 'Added and deducted the percentages.', 'They are percentages of different figures.'),
        err(rateAfterPriceChange(r, b, a), 'Exchanged the two changes.', 'One applies to the selling price and the other to cost.'),
        err(((100 + a - cost) / cost) * 100, 'Gave the profit as a percentage of cost.', 'The question asks for the rate on sales.'),
        err((r * (100 + a - b)) / 100, 'Raised the old rate by the net change.', 'The rate does not move in step with prices.'),
      ],
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const up = (re: RegExp) => Number(re.exec(t)?.[1] ?? 0);
    const r = percents(q)[0] as number;
    const price = 100 + up(/selling prices rose by (\d+)%/);
    return ((price - ((100 - r) * (100 + up(/cost of goods rose by (\d+)%/))) / 100) / price) * 100;
  },
});

const stockAtNewPrices = figureTemplate({
  id: 'A55.stock-at-this-years-cost',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { r, a, b } = rng.pick([{ r: 20, a: 10, b: 20 }, { r: 25, a: 20, b: 10 }, { r: 40, a: 20, b: 25 }, { r: 25, a: 20, b: 15 }, { r: 40, a: 25, b: 10 }, { r: 20, a: 25, b: 10 }, { r: 25, a: 10, b: 20 }] as const);
    const units = rng.step(1500, 5000, 50);
    const sales = units * (100 + a);
    const cost = (units * (100 - r) * (100 + b)) / 100;
    const openOld = rng.step(60_000, 1_60_000, 2000);
    const open = (openOld * (100 + b)) / 100;
    const answer = rng.step(70_000, 2_40_000, 1000);
    const bought = answer + cost - open;
    if (!whole(cost, open, bought) || bought < 60_000) return null;
    const oldCost = (sales * (100 - r)) / 100;
    return {
      text: `Last year ${pickTrader(rng)} earned ${r}% gross profit on sales. From 1 April 2026 the cost of goods rose by ${b}% and selling prices were raised by ${a}%. A fire followed on ${pickFire(rng)}. Valued at this year’s cost, what was the stock on that day?`,
      tables: [money([['Stock on 1 April 2026, at last year’s cost', openOld], ['Purchases to the date of the fire', bought], ['Sales to the date of the fire', sales]])],
      conventions: ['All goods in the account, the opening stock among them, are taken at this year’s cost.'],
      hints: ['Two things have to be brought up to date: the opening stock and the rate of gross profit.'],
      working: [
        { title: 'Opening stock', text: `${rupees(openOld)} × ${100 + b}% = ${rupees(open)}` },
        { title: 'Cost of sales', text: `What sold at ₹ 100 for a cost of ₹ ${100 - r} now sells at ₹ ${100 + a} for a cost of ₹ ${Number(toDecimals(((100 - r) * (100 + b)) / 100, 2))}. So the cost is ${rupees(cost)}` },
        { title: 'Stock', text: `${rupees(open)} + ${rupees(bought)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: 'With cost and selling price both changed, last year’s rate and last year’s value of stock no longer fit.',
      answer,
      errors: [
        err(open + bought - oldCost, 'Kept last year’s rate of gross profit.', 'Cost and selling price rose by different percentages.', true),
        err(openOld + bought - cost, 'Left the opening stock at last year’s cost.', 'The account is to be drawn up at this year’s cost.'),
        err(openOld + bought - oldCost, 'Changed neither the rate nor the opening stock.', 'Both rest on last year’s prices.'),
        err(open + bought - (sales * (100 - r) * (100 + b)) / 10_000, 'Raised the cost of sales but forgot the rise in selling prices.', 'Take the sales back to last year’s prices first.'),
        err(open + bought - (sales * (100 - r)) / (100 + a), 'Took the sales back to last year’s prices and stopped there.', 'The cost of those goods has risen as well.'),
        err((openOld * (100 + a)) / 100 + bought - cost, 'Raised the opening stock by the rise in selling prices.', 'Stock follows cost.'),
      ],
    };
  },
  check: (q) => {
    const [r = NaN, b = NaN, a = NaN] = percents(q);
    const atOld = val(q, 'Sales to the date of the fire') / (1 + a / 100);
    return (val(q, 'Stock on 1 April 2026, at last year’s cost') - atOld * (1 - r / 100)) * (1 + b / 100) + val(q, 'Purchases to the date of the fire');
  },
});

// ---------------------------------------------------------------- c8: salvage, policy and average

const PARTS = [[3, 5], [2, 3], [3, 4], [4, 5], [5, 8], [7, 10], [9, 10], [5, 6]] as const;

const claimEasy = figureTemplate({
  id: 'A55.claim-under-the-policy',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const enough = rng.next() < 0.3;
    const [p, w] = rng.pick(PARTS);
    const value = w * rng.step(20_000, 50_000, 1000);
    const insured = enough ? value + rng.step(20_000, 80_000, 5000) : (value * p) / w;
    const saved = w * rng.step(2000, 8000, 500);
    const loss = value - saved;
    const answer = claimWithAverage(loss, value, insured);
    if (!whole(value, insured, answer) || value > 4_50_000 || saved > 0.4 * value) return null;
    return {
      text: `Stock worth ${rupees(value)} was in the godown of ${pickTrader(rng)} when it caught fire on ${pickFire(rng)}. Goods worth ${rupees(saved)} were saved undamaged. The stock was insured for ${rupees(insured)}. How much can be claimed?`,
      conventions: [AVERAGE],
      hints: ['First ask whether the stock was fully insured.'],
      working: [
        { title: 'Loss', text: `${rupees(value)} − ${rupees(saved)} = ${rupees(loss)}` },
        enough ? { title: 'Average', text: 'The sum insured is above the value of the stock, so the clause does not cut the claim' } : { title: 'Claim', text: `${rupees(loss)} × ${rupees(insured)} ÷ ${rupees(value)} = ${rupees(answer)}` },
      ],
      explanation: enough ? `The stock was fully insured, so the whole loss of ${rupees(loss)} can be claimed and no more.` : 'Too little was insured, so the trader bears a share of the loss.',
      answer,
      errors: enough
        ? [
            err(insured, 'Claimed the sum insured.', 'It is the upper limit. A claim cannot be more than the loss.', true),
            err(value, 'Forgot the goods saved.', 'Nothing was lost on them.'),
            err((loss * value) / insured, 'Applied average the wrong way round.', 'The clause works only when too little is insured.'),
            err(insured - saved, 'Deducted the goods saved from the policy.', 'Deduct them from the stock.'),
          ]
        : [
            err(loss, 'Claimed the whole loss.', 'The stock was not fully insured, so the average clause applies.', true),
            err(insured, 'Claimed the sum insured.', 'Average cuts the loss in the ratio of the sum insured to the value.'),
            err(insured - saved, 'Deducted the goods saved from the policy.', 'Find the loss first, then apply average to it.'),
            err(answer - saved, 'Deducted the goods saved a second time.', 'They were taken out when the loss was found.'),
          ],
    };
  },
  check: (q) => {
    const [value = NaN, saved = NaN, insured = NaN] = amounts(q);
    return (value - saved) * Math.min(1, insured / value);
  },
});

const damagedSalvage = figureTemplate({
  id: 'A55.claim-with-damaged-goods-saved',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, w] = rng.pick(PARTS);
    const value = w * rng.step(20_000, 50_000, 1000);
    const insured = (value * p) / w;
    const [sound, damaged] = [rng.step(10_000, 40_000, 1000), rng.step(12_000, 48_000, 2000)];
    const worth = (damaged * rng.pick([25, 30, 40, 50])) / 100;
    const loss = value - sound - worth;
    const answer = (loss * insured) / value;
    if (!whole(insured, worth, answer) || value > 4_50_000 || loss < 0.5 * value) return null;
    return {
      text: `A Memorandum Trading Account puts the stock of ${pickTrader(rng)} at ${rupees(value)} on the date of a fire. Goods costing ${rupees(sound)} were saved unharmed. Others costing ${rupees(damaged)} were pulled out damaged and are worth only ${rupees(worth)}. The rest was burnt. The policy is for ${rupees(insured)}. How much can be claimed?`,
      conventions: [AVERAGE],
      hints: ['What are the goods saved worth now?', 'Is the stock fully insured?'],
      working: [
        { title: 'Salvage', text: `${rupees(sound)} + ${rupees(worth)} = ${rupees(sound + worth)}` },
        { title: 'Loss', text: `${rupees(value)} − ${rupees(sound + worth)} = ${rupees(loss)}` },
        { title: 'Claim', text: `${rupees(loss)} × ${rupees(insured)} ÷ ${rupees(value)} = ${rupees(answer)}` },
      ],
      explanation: `Damage of ${rupees(damaged - worth)} to the goods pulled out is part of the loss. Average then cuts the loss.`,
      answer,
      errors: [
        err(((value - sound - damaged) * insured) / value, 'Took the damaged goods as saved at full cost.', `They are worth only ${rupees(worth)} now.`, true),
        err(loss, 'Left out the average clause.', 'The policy is for less than the stock.'),
        err(((value - sound) * insured) / value, 'Gave no value to the damaged goods.', 'What they are still worth is not lost.'),
        err(insured - sound - worth, 'Deducted the salvage from the policy.', 'Deduct it from the stock, then apply average.'),
        err(((value - sound - (damaged - worth)) * insured) / value, 'Deducted the damage as if it were salvage.', 'The damage is part of the loss.'),
      ],
    };
  },
  check: (q) => {
    const [value = NaN, sound = NaN, , worth = NaN, insured = NaN] = amounts(q);
    return ((value - sound - worth) * insured) / value;
  },
});

const ownShare = figureTemplate({
  id: 'A55.loss-the-trader-bears',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [p, w] = rng.pick(PARTS);
    const value = w * rng.step(20_000, 50_000, 1000);
    const insured = (value * p) / w;
    const saved = w * rng.step(2000, 9000, 500);
    const loss = value - saved;
    const claim = (loss * insured) / value;
    const answer = loss - claim;
    if (!whole(claim, answer) || value > 4_50_000 || saved > 0.4 * value) return null;
    return {
      text: `${pickTrader(rng)} had stock of ${rupees(value)} on ${pickFire(rng)}, insured for ${rupees(insured)}. After a fire that day, goods worth ${rupees(saved)} were still sound. The insurer pays what is due under the policy. How much of the loss falls on the trader?`,
      conventions: [AVERAGE],
      hints: ['Find the claim, and compare it with the loss.'],
      working: [
        { title: 'Loss', text: `${rupees(value)} − ${rupees(saved)} = ${rupees(loss)}` },
        { title: 'Claim', text: `${rupees(loss)} × ${rupees(insured)} ÷ ${rupees(value)} = ${rupees(claim)}` },
        { title: 'Borne by the trader', text: `${rupees(loss)} − ${rupees(claim)} = ${rupees(answer)}` },
      ],
      explanation: `The part not insured, ${rupees(value - insured)} out of ${rupees(value)}, is treated as the trader’s own risk, so the same part of the loss stays with the trader.`,
      answer,
      errors: [
        err(value - insured, 'Took the whole sum not insured.', 'That would be right only if all the stock were lost.', true),
        err(claim, 'Gave the amount of the claim.', 'The question asks for the rest of the loss.'),
        err(loss - insured > 0 ? loss - insured : NaN, 'Expected the insurer to pay the full sum insured.', 'Average cuts the claim below the sum insured.'),
        err(Math.max(value - insured - saved, 0), 'Deducted the goods saved from the sum not insured.', 'Find the loss and the claim, then compare them.'),
        err(answer + saved, 'Added the goods saved to the trader’s share.', 'Nothing was lost on them.'),
        err((saved * insured) / value, 'Applied average to the goods saved.', 'It is applied to the loss.'),
      ].filter((e) => Number.isFinite(e.value)),
    };
  },
  check: (q) => {
    const [value = NaN, insured = NaN, saved = NaN] = amounts(q);
    return (value - saved) * (1 - insured / value);
  },
});

const secondFire = figureTemplate({
  id: 'A55.claim-for-a-second-fire',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [p, w] = rng.pick([[3, 5], [3, 4], [4, 5], [2, 3], [9, 10]] as const);
    const v1 = w * rng.step(30_000, 60_000, 2000);
    const insured = (v1 * p) / w;
    const s1 = w * rng.step(6000, 24_000, 1000);
    const c1 = ((v1 - s1) * insured) / v1;
    const rest = insured - c1;
    const [p2, w2] = rng.pick(PARTS);
    const v2 = (rest * w2) / p2;
    const s2 = w2 * rng.step(1000, 5000, 200);
    const answer = ((v2 - s2) * rest) / v2;
    if (!whole(insured, c1, v2, answer) || v2 % 500 !== 0 || v2 >= v1 || s1 > 0.6 * v1 || s2 > 0.4 * v2) return null;
    const loss2 = v2 - s2;
    return {
      text: `${pickTrader(rng)} took out a policy of ${rupees(insured)} on its stock on 1 April 2026. There were two fires in the year. After the first claim was paid, no premium was paid to restore the sum insured. What can be claimed for the second fire?`,
      tables: [{ head: ['Fire', 'Stock on that day', 'Goods saved'], rows: [['First', rupees(v1), rupees(s1)], ['Second', rupees(v2), rupees(s2)]] }],
      conventions: [AVERAGE, 'A claim paid lowers the sum insured by the same amount until it is restored.'],
      hints: ['Work out the first claim. What is left of the policy?'],
      working: [
        { title: 'First claim', text: `${rupees(v1 - s1)} × ${rupees(insured)} ÷ ${rupees(v1)} = ${rupees(c1)}` },
        { title: 'Policy left', text: `${rupees(insured)} − ${rupees(c1)} = ${rupees(rest)}` },
        { title: 'Second claim', text: `${rupees(loss2)} × ${rupees(rest)} ÷ ${rupees(v2)} = ${rupees(answer)}` },
      ],
      explanation: `Only ${rupees(rest)} of cover was left, against stock of ${rupees(v2)}. So average applies again.`,
      answer,
      errors: [
        err(claimWithAverage(loss2, v2, insured), 'Used the full sum insured again.', 'The first claim has used up a part of it.', true),
        err(rest, 'Claimed all that was left of the policy.', 'Average applies to the second loss as well.'),
        err(insured > v1 - s1 ? (loss2 * (insured - (v1 - s1))) / v2 : NaN, 'Lowered the policy by the first loss.', 'It falls by the claim paid, not by the loss.'),
        err(rest - s2, 'Deducted the goods saved from the policy left.', 'Deduct them from the stock, then apply average.'),
      ].filter((e) => Number.isFinite(e.value)),
    };
  },
  check: (q) => {
    const [insured = NaN] = amounts(q);
    const [v1, s1, v2, s2] = [val(q, 'First', 1), val(q, 'First', 2), val(q, 'Second', 1), val(q, 'Second', 2)];
    const rest = insured - (v1 - s1) * Math.min(1, insured / v1);
    return (v2 - s2) * Math.min(1, rest / v2);
  },
});

export const figureTemplates: Template[] = [
  lastYearRate, profitFromMarkUp, stockAtFire, backToCost, claimEasy,
  partAtADiscount, purchasesToUse, salesToUse, normalStock, newRate, damagedSalvage, ownShare,
  approvalStock, slipInAccount, rateWithValuation, rateWithSlow, stockWithSlow, stockAtNewPrices, secondFire,
].map(twoMarks);
