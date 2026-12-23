/** A28 calculations: the profit of a joint venture, its division, and the settlement under each way of keeping books. */
import type { CommonError, EntryLine } from '@/content/types';
import { divide, settle } from '@/engine/accounting/jointVenture';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PRACTICE, line, rupees as Rs } from '../shared/accountsBody';
import { asMcq } from '../shared/mcqTwin';
import { err } from '../shared/objective';
import { crRow, drRow, inText, pickCast, rowOf, topicKit, total, type Posed } from './A25.shared';
import { solvers, ventured } from './A28.check';

const { calc, typed, entry, format } = topicKit('A28', solvers);

const share = (n: number, pct: number) => (n * pct) / 100;

/** Two co-venturers and a ratio in which the first never has the same part as the second. */
function pair(rng: Rng) {
  const { A, B } = pickCast(rng);
  const [a, b] = rng.pick([[3, 2], [2, 3], [2, 1], [1, 2], [3, 1], [5, 3], [3, 5]] as const);
  return { A, B, a, b, parts: a + b, ratio: [`Profit ratio, ${A} : ${B}`, `${a} : ${b}`] as [string, string] };
}
type Pair = ReturnType<typeof pair>;

/** A profit that divides into whole thousands. */
const goodProfit = (rng: Rng, v: Pair, min = 12000, max = 60000) => v.parts * 1000 * rng.int(Math.ceil(min / (v.parts * 1000)), Math.floor(max / (v.parts * 1000)));

const part = (n: number, k: number, v: Pair) => `${Rs(n)} × ${k}/${v.parts} = ${Rs((n * k) / v.parts)}`;

// ---------------------------------------------------------------- c4: profit and its share

const ventureProfit = calc('venture-profit', 'c4', 'easy', (rng): Posed => {
  const { A, B } = pickCast(rng);
  const profit = rng.step(12000, 45000, 1000);
  const taken = rng.step(4000, 15000, 500);
  const expenses = rng.step(3000, 14000, 500);
  const sales = rng.step(90000, 240000, 5000);
  const goods = sales + taken - expenses - profit;
  return {
    text: `${A} and ${B} bought goods in a joint venture and sold most of them. ${A} took over the rest at an agreed value. What is the profit of the venture?`,
    rows: [['Goods bought', Rs(goods)], ['Expenses', Rs(expenses)], ['Sales', Rs(sales)], [`Goods taken over by ${A}`, Rs(taken)]],
    conventions: ['No goods are left with the venture.'],
    hints: ['Goods taken over are like a sale to one of the co-venturers.'],
    working: [['Brought in', `${Rs(sales)} + ${Rs(taken)} = ${Rs(sales + taken)}`], ['Spent', `${Rs(goods)} + ${Rs(expenses)} = ${Rs(goods + expenses)}`], ['Profit', `${Rs(sales + taken)} − ${Rs(goods + expenses)} = ${Rs(profit)}`]],
    explanation: `The goods taken over count as income of the venture, just as sales do. The profit is ${Rs(profit)}.`,
    answer: profit,
    errors: [
      err(profit - taken, 'Left out the goods taken over.', 'The co-venturer who keeps them owes the venture their agreed value.', true),
      err(profit + expenses, 'Left out the expenses.', 'They are a cost of the venture.'),
      err(profit - expenses, 'Deducted the expenses twice.', 'They were paid once.'),
      err(profit + taken, 'Counted the goods taken over twice.', 'They bring in their agreed value once.'),
    ],
  };
});

const shareOfProfit = calc('share-of-profit', 'c4', 'easy', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v);
  const expenses = rng.step(3000, 12000, 1000);
  const goods = rng.step(60000, 200000, 5000);
  const first = rng.bool();
  const [who, k, other] = first ? [v.A, v.a, v.b] : [v.B, v.b, v.a];
  const answer = (profit * k) / v.parts;
  return {
    text: `${v.A} and ${v.B} complete a joint venture. What is the share of ${who} in the profit?`,
    rows: [['Goods bought', Rs(goods)], ['Expenses', Rs(expenses)], ['Sales', Rs(goods + expenses + profit)], v.ratio],
    conventions: ['All the goods were sold.'],
    hints: ['Find the whole profit first.', 'Add the parts of the ratio.'],
    working: [['Profit', `${Rs(goods + expenses + profit)} − ${Rs(goods)} − ${Rs(expenses)} = ${Rs(profit)}`], [`Share of ${who}`, part(profit, k, v)]],
    explanation: `The profit is ${Rs(profit)}, and ${who} has ${k} of its ${v.parts} parts: ${Rs(answer)}.`,
    answer,
    errors: [
      err((profit * other) / v.parts, 'Gave the share of the other co-venturer.', 'Match each part of the ratio with the right name.', true),
      err(profit / 2, 'Divided the profit equally.', 'An equal division is used only when no ratio is agreed.'),
      err(((profit + expenses) * k) / v.parts, 'Left out the expenses.', 'Expenses come off before the profit is divided.'),
      err(profit, 'Gave the whole profit.', 'Only a part of it belongs to each co-venturer.'),
    ],
  };
});

const shareAfterCommission = calc('share-after-commission', 'c4', 'medium', (rng): Posed => {
  const v = pair(rng);
  const pct = rng.pick([2, 4, 5, 6]);
  const sales = rng.step(100000, 250000, 10000);
  const fee = share(sales, pct);
  const profit = goodProfit(rng, v, 16000, 48000);
  const expenses = rng.step(3000, 12000, 1000);
  const goods = sales - fee - expenses - profit;
  const answer = (profit * v.b) / v.parts;
  return {
    text: `${v.A} and ${v.B} run a joint venture. ${v.A} does the selling and is allowed a commission before the profit is divided. What is the share of ${v.B} in the profit?`,
    rows: [['Goods bought', Rs(goods)], ['Expenses', Rs(expenses)], ['Sales', Rs(sales)], [`Commission to ${v.A}`, `${pct}% of sales`], v.ratio],
    conventions: ['All the goods were sold.'],
    hints: ['For the venture, the commission is a cost like any other.'],
    working: [
      ['Commission', `${Rs(sales)} × ${pct}% = ${Rs(fee)}`],
      ['Profit', `${Rs(sales)} − ${Rs(goods)} − ${Rs(expenses)} − ${Rs(fee)} = ${Rs(profit)}`],
      [`Share of ${v.B}`, part(profit, v.b, v)],
    ],
    explanation: `The commission of ${Rs(fee)} is a cost of the venture. ${v.B} has ${v.b} of the ${v.parts} parts of what is left: ${Rs(answer)}.`,
    answer,
    errors: [
      err(((profit + fee) * v.b) / v.parts, 'Left out the commission.', 'It is allowed before the profit is divided, so both co-venturers bear it.', true),
      err((profit * v.a) / v.parts, `Gave the share of ${v.A}.`, 'Match each part of the ratio with the right name.'),
      err(((profit + fee) * v.b) / v.parts - fee, `Took the whole commission out of the share of ${v.B}.`, 'It is a cost of the venture, not of one co-venturer.'),
      err(((profit + expenses) * v.b) / v.parts, 'Left out the expenses.', 'They come off before the profit is divided.'),
      err(profit / 2, 'Divided the profit equally.', 'A ratio has been agreed.'),
    ],
  };
});

const goodsBurnt = calc('goods-burnt', 'c4', 'complex', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v, 16000, 48000);
  const lost = v.parts * rng.int(2, 4) * 1000;
  const claim = lost - v.parts * 1000;
  const expenses = rng.step(4000, 12000, 1000);
  const goods = rng.step(90000, 200000, 5000);
  const sales = goods + expenses + profit - claim;
  const answer = (profit * v.b) / v.parts;
  return {
    text: `${v.A} and ${v.B} bought goods for a joint venture. Some were burnt before sale, and the insurer paid part of their cost. What is the share of ${v.B} in the profit?`,
    rows: [['Goods bought', Rs(goods)], ['Expenses', Rs(expenses)], ['Cost of the goods burnt', Rs(lost)], ['Insurance claim received', Rs(claim)], ['Sales of the other goods', Rs(sales)], v.ratio],
    conventions: ['Goods bought include the goods burnt.'],
    hints: ['Is the cost of the burnt goods already among the costs?'],
    working: [
      ['Brought in', `${Rs(sales)} + ${Rs(claim)} = ${Rs(sales + claim)}`],
      ['Profit', `${Rs(sales + claim)} − ${Rs(goods)} − ${Rs(expenses)} = ${Rs(profit)}`],
      [`Share of ${v.B}`, part(profit, v.b, v)],
    ],
    explanation: `The cost of the burnt goods is inside the ${Rs(goods)} already, so it is not deducted again. The claim is income of the venture. The share is ${Rs(answer)}.`,
    answer,
    errors: [
      err(((profit - lost) * v.b) / v.parts, 'Deducted the burnt goods a second time.', 'Their cost is already in the goods bought.', true),
      err(((profit - claim) * v.b) / v.parts, 'Left out the insurance claim.', 'The claim is money the venture received.'),
      err((profit * v.a) / v.parts, `Gave the share of ${v.A}.`, 'Match each part of the ratio with the right name.'),
      err(((profit + lost) * v.b) / v.parts, 'Took the burnt goods out of the cost.', 'The goods were bought, so the venture bears their cost although they brought no sale.'),
      err(profit / 2, 'Divided the profit equally.', 'A ratio has been agreed.'),
    ],
  };
});

// ---------------------------------------------------------------- c3: a separate set of books

const bankBalance = calc('joint-bank-balance', 'c3', 'easy', (rng): Posed => {
  const { A, B } = pickCast(rng);
  const x = rng.step(40000, 90000, 5000);
  const y = rng.step(20000, 60000, 5000) + 2000;
  const expenses = rng.step(4000, 14000, 1000);
  const goods = x + y - expenses - rng.step(1000, 9000, 1000);
  const sales = Math.round((goods * rng.pick([1.2, 1.3, 1.4])) / 1000) * 1000;
  const answer = x + y + sales - goods - expenses;
  return {
    text: `${A} and ${B} open a Joint Bank Account for a joint venture. What is its balance before the co-venturers are paid?`,
    rows: [[`Paid in by ${A}`, Rs(x)], [`Paid in by ${B}`, Rs(y)], ['Goods bought from the Joint Bank Account', Rs(goods)], ['Expenses paid from the Joint Bank Account', Rs(expenses)], ['Sales banked', Rs(sales)]],
    conventions: ['Nothing else passed through the account.'],
    hints: ['Add all the money that came in and take off all that went out.'],
    working: [['In', `${Rs(x)} + ${Rs(y)} + ${Rs(sales)} = ${Rs(x + y + sales)}`], ['Out', `${Rs(goods)} + ${Rs(expenses)} = ${Rs(goods + expenses)}`], ['Balance', Rs(answer)]],
    explanation: `The balance is ${Rs(answer)}: the money put in by both and the profit of ${Rs(sales - goods - expenses)}. It is just enough to pay both co-venturers.`,
    answer,
    errors: [
      err(answer - y, `Left out the money paid in by ${B}.`, 'Both co-venturers put money into the joint account.', true),
      err(answer + expenses, 'Left out the expenses.', 'They were paid from this account.'),
      err(answer - expenses, 'Deducted the expenses twice.', 'They were paid once.'),
      err(answer + goods, 'Left out the goods bought.', 'They were paid for from this account.'),
      err(sales, 'Took the sales for the balance.', 'The account also has the money put in, less what was spent.'),
      err(answer - x, `Left out the money paid in by ${A}.`, 'Both co-venturers put money into the joint account.'),
    ],
  };
});

const dueToVenturer = calc('due-to-venturer', 'c7', 'medium', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v);
  const cash = rng.step(30000, 90000, 5000);
  const goods = rng.step(12000, 30000, 1000);
  const taken = rng.step(3000, 11000, 500);
  const mine = (profit * v.a) / v.parts;
  const answer = cash + goods + mine - taken;
  return {
    text: `${v.A} and ${v.B} keep a separate set of books for their joint venture. How much is paid to ${v.A} from the Joint Bank Account when the venture ends?`,
    rows: [[`Paid into the Joint Bank Account by ${v.A}`, Rs(cash)], [`Goods supplied by ${v.A} from own stock`, Rs(goods)], [`Goods taken over by ${v.A}`, Rs(taken)], ['Profit of the venture', Rs(profit)], v.ratio],
    conventions: ['The profit is after all the items in the table.'],
    hints: [`What has ${v.A} put in, earned and taken out?`],
    working: [[`Share of ${v.A}`, part(profit, v.a, v)], ['Amount due', `${Rs(cash)} + ${Rs(goods)} + ${Rs(mine)} − ${Rs(taken)} = ${Rs(answer)}`]],
    explanation: `${v.A} is credited with cash, goods and a share of the profit, and debited with the goods taken over. The balance is ${Rs(answer)}.`,
    answer,
    errors: [
      err(answer + 2 * taken, 'Added the goods taken over.', 'They were received by the co-venturer, so they reduce what is due.', true),
      err(answer - mine, 'Left out the share of the profit.', 'It belongs to the co-venturer and is paid at the end.'),
      err(answer - goods, 'Left out the goods supplied.', 'Goods given to the venture count like money put in.'),
      err(answer - mine + (profit * v.b) / v.parts, 'Used the share of the other co-venturer.', 'Match each part of the ratio with the right name.'),
      err(answer + taken, 'Left out the goods taken over.', 'Their agreed value reduces what is due.'),
    ],
  };
});

const contractShares = calc('contract-with-shares', 'c3', 'complex', (rng): Posed => {
  const { A, B } = pickCast(rng);
  const face = rng.step(40000, 100000, 10000);
  const value = share(face, rng.pick([80, 85, 90, 75]));
  const cash = rng.step(150000, 300000, 10000);
  const profit = rng.step(30000, 60000, 1000);
  const wages = rng.step(50000, 90000, 2000);
  const materials = cash + value - wages - profit;
  return {
    text: `${A} and ${B} built a hall for a company as a joint venture. The company paid partly in cash and partly in its own shares. ${B} took over the shares. What is the profit of the venture?`,
    rows: [['Contract price received in cash', Rs(cash)], ['Shares received, at face value', Rs(face)], [`Agreed value at which ${B} took over the shares`, Rs(value)], ['Materials', Rs(materials)], ['Wages and other expenses', Rs(wages)]],
    conventions: ['No materials are left.', 'The shares were received at their face value.'],
    hints: ['What did the shares finally bring to the venture?'],
    working: [['Brought in', `${Rs(cash)} + ${Rs(value)} = ${Rs(cash + value)}`], ['Spent', `${Rs(materials)} + ${Rs(wages)} = ${Rs(materials + wages)}`], ['Profit', Rs(profit)]],
    explanation: `The shares brought only ${Rs(value)}, so the ${Rs(face - value)} below face value is a loss of the venture. The profit is ${Rs(profit)}.`,
    answer: profit,
    errors: [
      err(profit + face - value, 'Counted the shares at face value.', 'The venture gets only the agreed value, and the difference is its loss.', true),
      err(profit - (face - value), 'Deducted the loss on the shares twice.', 'Using the agreed value already takes the loss into account.'),
      err(profit + face, 'Counted the shares at both values.', 'The same shares bring money once.'),
      err(profit + value, 'Counted the shares twice.', 'Their agreed value comes in once.'),
    ],
  };
});

// ---------------------------------------------------------------- c5 to c7: no separate books

const ownStockGain = calc('own-stock-gain', 'c5', 'complex', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v, 16000, 48000);
  const margin = v.parts * 1000 * rng.int(1, 3);
  const agreed = rng.step(60000, 150000, 5000);
  const expenses = rng.step(3000, 12000, 1000);
  const mine = (profit * v.a) / v.parts;
  const answer = mine + margin;
  return {
    text: `${v.A} supplies goods from own stock to a joint venture with ${v.B}. What is the total gain of ${v.A}, from supplying the goods and from the venture together?`,
    rows: [[`Goods supplied by ${v.A}, at the agreed value`, Rs(agreed)], [`Cost of those goods to ${v.A}`, Rs(agreed - margin)], ['Expenses', Rs(expenses)], ['Sales', Rs(agreed + expenses + profit)], v.ratio],
    conventions: ['All the goods were sold.', 'The venture is charged with the agreed value.'],
    hints: [`${v.A} gains twice: once as supplier and once as co-venturer.`],
    working: [
      ['Gain as supplier', `${Rs(agreed)} − ${Rs(agreed - margin)} = ${Rs(margin)}`],
      ['Profit of the venture', `${Rs(agreed + expenses + profit)} − ${Rs(agreed)} − ${Rs(expenses)} = ${Rs(profit)}`],
      ['Total gain', `${Rs(margin)} + ${Rs(mine)} = ${Rs(answer)}`],
    ],
    explanation: `The ${Rs(margin)} above cost belongs to ${v.A} alone. The profit of the venture is then divided, and ${v.A} gets ${Rs(mine)}.`,
    answer,
    errors: [
      err(((profit + margin) * v.a) / v.parts, 'Charged the venture with the cost of the goods.', 'The venture pays the agreed value, so the gain above cost is not shared.', true),
      err(mine, 'Left out the gain on supplying the goods.', `${v.A} gave goods worth less than the credit received for them.`),
      err((profit * v.b) / v.parts + margin, 'Used the share of the other co-venturer.', 'Match each part of the ratio with the right name.'),
      err(((profit + margin) * v.a) / v.parts + margin, 'Counted the gain on the goods twice.', 'It belongs to the supplier once and is not part of the venture’s profit.'),
      err(profit + margin, 'Gave the gain of both co-venturers.', 'The profit of the venture is divided.'),
    ],
  };
});

/** One buys and the other sells; the seller holds the money at the end. */
function deal(rng: Rng) {
  const v = pair(rng);
  const profit = goodProfit(rng, v);
  const goods = rng.step(60000, 180000, 5000);
  const ea = rng.step(2000, 9000, 1000);
  const eb = rng.step(2000, 9000, 1000) + 500;
  return { v, profit, goods, ea, eb, sales: goods + ea + eb + profit };
}

const memorandumProfit = typed('memorandum-profit', 'c6', 'medium', 2, (rng): Posed => {
  const x = deal(rng);
  const { A, B } = x.v;
  const early = rng.step(10000, 40000, 5000);
  return {
    text: `${A} and ${B} each record only their own dealings for a joint venture. What profit does the Memorandum Joint Venture Account show?`,
    rows: [[`Goods bought by ${A}`, Rs(x.goods)], [`Expenses paid by ${A}`, Rs(x.ea)], [`Expenses paid by ${B}`, Rs(x.eb)], [`Sales made by ${A}`, Rs(early)], [`Sales made by ${B}`, Rs(x.sales - early)]],
    conventions: ['All the goods were sold.'],
    hints: ['The Memorandum Account brings the dealings of both together.'],
    working: [['Sales of both', `${Rs(early)} + ${Rs(x.sales - early)} = ${Rs(x.sales)}`], ['Costs of both', `${Rs(x.goods)} + ${Rs(x.ea)} + ${Rs(x.eb)} = ${Rs(x.sales - x.profit)}`], ['Profit', Rs(x.profit)]],
    explanation: `The profit needs the sales and the costs of both co-venturers: ${Rs(x.sales)} − ${Rs(x.sales - x.profit)} = ${Rs(x.profit)}.`,
    answer: x.profit,
    errors: [
      err(x.profit + x.eb, `Left out the expenses of ${B}.`, 'The Memorandum Account has the costs of both co-venturers.', true),
      err(x.profit + x.ea, `Left out the expenses of ${A}.`, 'The Memorandum Account has the costs of both co-venturers.'),
      err(x.profit + x.ea + x.eb, 'Left out all the expenses.', 'Expenses are a cost of the venture, whoever paid them.'),
      err(x.profit - x.eb, `Deducted the expenses of ${B} twice.`, 'Each expense counts once.'),
      err(x.profit - x.ea, `Deducted the expenses of ${A} twice.`, 'Each expense counts once.'),
    ],
  };
});

const settlement = typed('settlement', 'c7', 'medium', 3, (rng): Posed => {
  const x = deal(rng);
  const { v } = x;
  const r = settle([{ paid: x.goods + x.ea, received: 0 }, { paid: x.eb, received: x.sales }], [v.a, v.b]);
  const [mine = 0, theirs = 0] = r.shares;
  const answer = r.balances[0] ?? 0;
  return {
    text: `In a joint venture ${v.A} buys the goods and ${v.B} sells them all and keeps the money until the end. How much must ${v.B} send to ${v.A} to settle?`,
    rows: [[`Goods bought by ${v.A}`, Rs(x.goods)], [`Expenses paid by ${v.A}`, Rs(x.ea)], [`Expenses paid by ${v.B}`, Rs(x.eb)], [`Sales made by ${v.B}`, Rs(x.sales)], v.ratio],
    conventions: ['Nothing has been sent before the settlement.'],
    hints: [`Of the sale money, what may ${v.B} keep?`],
    working: [
      ['Profit', `${Rs(x.sales)} − ${Rs(x.goods)} − ${Rs(x.ea)} − ${Rs(x.eb)} = ${Rs(r.profit)}`],
      [`Share of ${v.B}`, part(r.profit, v.b, v)],
      ['To send', `${Rs(x.sales)} − ${Rs(x.eb)} − ${Rs(theirs)} = ${Rs(answer)}`],
    ],
    explanation: `${v.B} keeps back the expenses paid and a share of the profit. ${v.A} gets back ${Rs(x.goods + x.ea)} spent and ${Rs(mine)} of profit: ${Rs(answer)}.`,
    answer,
    errors: [
      err(answer + theirs, `Forgot the share of ${v.B} in the profit.`, 'That share stays with the one who holds the money.', true),
      err(answer - mine, `Paid back only what ${v.A} had spent.`, `${v.A} has a share of the profit as well.`),
      err(answer + x.eb, `Forgot the expenses paid by ${v.B}.`, 'They are taken back from the sale money.'),
      err(answer - mine + theirs, 'Used the ratio the wrong way round.', 'Match each part of the ratio with the right name.'),
      err(answer - x.ea, `Forgot the expenses paid by ${v.A}.`, 'They were paid for the venture and are given back.'),
    ],
  };
});

const settlementFull = calc('settlement-in-full', 'c7', 'complex', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v, 16000, 48000);
  const sales = rng.step(120000, 260000, 20000);
  const pct = rng.pick([2, 3, 4, 5]);
  const fee = share(sales, pct);
  const kept = rng.step(4000, 12000, 1000);
  const ea = rng.step(2000, 8000, 1000);
  const eb = rng.step(2000, 8000, 1000) + 500;
  const goods = sales + kept - fee - ea - eb - profit;
  const r = settle([{ paid: goods + ea, received: 0, takenOver: kept }, { paid: eb, received: sales, earned: fee }], [v.a, v.b]);
  const [mine = 0, theirs = 0] = r.shares;
  const answer = r.balances[0] ?? 0;
  return {
    text: `In a joint venture ${v.A} buys the goods and takes over the few left unsold. ${v.B} sells the others and holds the money. How much must ${v.B} send to ${v.A} to settle?`,
    rows: [[`Goods bought by ${v.A}`, Rs(goods)], [`Expenses paid by ${v.A}`, Rs(ea)], [`Goods taken over by ${v.A}`, Rs(kept)], [`Expenses paid by ${v.B}`, Rs(eb)], [`Sales made by ${v.B}`, Rs(sales)], [`Commission to ${v.B}`, `${pct}% of sales`], v.ratio],
    conventions: ['The commission is a cost of the venture.', 'Nothing has been sent before the settlement.'],
    hints: ['Find the profit of the whole venture first.', `Then list what ${v.B} may keep out of the sale money.`],
    working: [
      ['Commission', `${Rs(sales)} × ${pct}% = ${Rs(fee)}`],
      ['Profit', `${Rs(sales)} + ${Rs(kept)} − ${Rs(goods)} − ${Rs(ea)} − ${Rs(eb)} − ${Rs(fee)} = ${Rs(r.profit)}`],
      [`Share of ${v.B}`, part(r.profit, v.b, v)],
      ['To send', `${Rs(sales)} − ${Rs(eb)} − ${Rs(fee)} − ${Rs(theirs)} = ${Rs(answer)}`],
    ],
    explanation: `${v.B} keeps the expenses, the commission and a share of the profit, and sends the other ${Rs(answer)}.`,
    answer,
    errors: [
      err(answer + fee, `Forgot the commission of ${v.B}.`, 'It is due from the venture, so it is kept out of the sale money.', true),
      err(answer + kept, 'Paid for the goods taken over as well.', `${v.A} has already had those goods, which lowers what is due.`),
      err(answer - mine, `Left out the share of ${v.A} in the profit.`, 'It is due together with the money spent.'),
      err(answer - mine + theirs, 'Used the ratio the wrong way round.', 'Match each part of the ratio with the right name.'),
      err(answer - kept, 'Took off the goods taken over twice.', 'They lower the amount due once.'),
    ],
  };
});

const ownBalance = calc('own-account-balance', 'c6', 'complex', (rng): Posed => {
  const v = pair(rng);
  const profit = goodProfit(rng, v);
  const goods = rng.step(70000, 180000, 5000);
  const ea = rng.step(2000, 9000, 1000);
  const mine = (profit * v.a) / v.parts;
  const sold = rng.step(15000, 45000, 5000);
  const answer = goods + ea + mine - sold;
  return {
    text: `${v.A} records only ${v.A}’s own dealings, in an account called “Joint Venture with ${v.B}”. What balance does it show as due from ${v.B} at the end?`,
    rows: [[`Goods bought by ${v.A}`, Rs(goods)], [`Expenses paid by ${v.A}`, Rs(ea)], [`Sales made by ${v.A}`, Rs(sold)], ['Profit shown by the Memorandum Joint Venture Account', Rs(profit)], v.ratio],
    conventions: ['The profit is that of the whole venture.', 'The co-venturers have sent each other nothing so far.'],
    hints: [`Debit what ${v.A} spent and earned; credit what ${v.A} received.`],
    working: [[`Share of ${v.A}`, part(profit, v.a, v)], ['Debits', `${Rs(goods)} + ${Rs(ea)} + ${Rs(mine)} = ${Rs(goods + ea + mine)}`], ['Balance', `${Rs(goods + ea + mine)} − ${Rs(sold)} = ${Rs(answer)}`]],
    explanation: `The account has debits of ${Rs(goods + ea + mine)} and a credit of ${Rs(sold)}, so ${v.B} owes ${Rs(answer)}.`,
    answer,
    errors: [
      err(answer - mine + profit, 'Took in the whole profit.', `Only the share of ${v.A} is entered in this account.`, true),
      err(answer - mine, 'Left out the share of the profit.', 'The share is debited here and credited to the Profit and Loss Account.'),
      err(answer - 2 * mine, 'Credited the share of the profit.', 'A profit due to this co-venturer is debited, because the other one has to pay it.'),
      err(answer + sold, 'Left out the sales.', 'Money already received lowers what is due.'),
      err(answer - mine + (profit * v.b) / v.parts, 'Used the share of the other co-venturer.', 'Match each part of the ratio with the right name.'),
    ],
  };
});

// ---------------------------------------------------------------- entries

const [JV, JOINT_BANK, BANK] = ['Joint Venture A/c', 'Joint Bank A/c', 'Bank A/c'];
const two = (dr: string, cr: string, n: number): EntryLine[] => [line(dr, 'dr', n), line(cr, 'cr', n)];

const entryBuy = entry('entry-goods-from-joint-bank', 'c3', 'easy', 2, (rng) => {
  const { A, B } = pickCast(rng);
  const n = rng.step(30000, 200000, 5000);
  return {
    text: `${A} and ${B} keep a separate set of books for their joint venture. Goods for the venture are bought for ${Rs(n)}, paid from the Joint Bank Account. Pass the entry.`,
    conventions: ['Amounts are in whole rupees.'],
    hints: ['Which account collects the costs of the venture?'],
    working: [['Entry', `${JV} Dr ${Rs(n)}; ${JOINT_BANK} Cr ${Rs(n)}`]],
    explanation: 'All costs of the venture are debited to Joint Venture Account. The money left the Joint Bank Account.',
    answer: two(JV, JOINT_BANK, n),
    narration: 'Being goods bought for the joint venture.',
    distractors: ['Purchases A/c', `${A} A/c`, `${B} A/c`],
    errors: [
      err(two('Purchases A/c', JOINT_BANK, n), 'Debited Purchases Account.', 'In the books of a venture the goods are debited to Joint Venture Account.', true),
      err(two(JV, `${A} A/c`, n), 'Credited a co-venturer.', 'A co-venturer is credited only for payments out of that person’s own money.'),
      err(two(JOINT_BANK, JV, n), 'Reversed the entry.', 'Money went out, so the Joint Bank Account is credited.'),
    ],
  };
}, (q) => two(JV, JOINT_BANK, inText(q, /for ₹ ([\d,]+)/)));

const TAKEN = /venture ends, (\w+) takes over the unsold goods at an agreed value of ₹ ([\d,]+)/;
const entryTaken = entry('entry-goods-taken-over', 'c3', 'medium', 2, (rng) => {
  const { A, B } = pickCast(rng);
  const n = rng.step(4000, 30000, 500);
  return {
    text: `${A} and ${B} keep a separate set of books. When the venture ends, ${B} takes over the unsold goods at an agreed value of ${Rs(n)}. Pass the entry.`,
    conventions: ['Amounts are in whole rupees.'],
    hints: ['Who received the goods?', 'Did any money move?'],
    working: [['Entry', `${B} A/c Dr ${Rs(n)}; ${JV} Cr ${Rs(n)}`]],
    explanation: `${B} received goods of the venture and is debited. For the venture it is like a sale, so ${JV} is credited.`,
    answer: two(`${B} A/c`, JV, n),
    narration: 'Being unsold goods taken over by a co-venturer.',
    distractors: [JOINT_BANK, `${A} A/c`, 'Sales A/c'],
    errors: [
      err(two(JOINT_BANK, JV, n), 'Took it for a cash sale.', 'No money was banked; the value is set against what is due to the co-venturer.', true),
      err(two(JV, `${B} A/c`, n), 'Reversed the entry.', 'The co-venturer who receives goods is debited.'),
      err(two(`${A} A/c`, JV, n), 'Debited the wrong co-venturer.', `The goods went to ${B}.`),
    ],
  };
}, (q) => {
  const m = TAKEN.exec(q.prompt.text);
  return two(`${m?.[1] ?? ''} A/c`, JV, Number((m?.[2] ?? '').replace(/,/g, '')));
});

const PAYS = /(\w+) pays expenses of ₹ ([\d,]+)/;
const entryOther = entry('entry-paid-by-the-other', 'c5', 'medium', 2, (rng) => {
  const { A, B } = pickCast(rng);
  const n = rng.step(2000, 20000, 500);
  return {
    text: `${A} and ${B} are in a joint venture without separate books, and each records every dealing of the venture. ${B} pays expenses of ${Rs(n)} for it. Pass the entry in the books of **${A}**.`,
    conventions: ['Amounts are in whole rupees.'],
    hints: [`Did the money come from the bank account of ${A}?`],
    working: [['Entry', `${JV} Dr ${Rs(n)}; ${B} A/c Cr ${Rs(n)}`]],
    explanation: `It is a cost of the venture, so ${JV} is debited. ${B} paid it and is credited.`,
    answer: two(JV, `${B} A/c`, n),
    narration: 'Being expenses of the venture paid by the co-venturer.',
    distractors: [BANK, 'Expenses A/c', `${A} A/c`],
    errors: [
      err(two(JV, BANK, n), 'Credited the bank.', `The bank account of ${A} did not pay this expense.`, true),
      err(two(`${B} A/c`, JV, n), 'Reversed the entry.', 'A cost is debited to the Joint Venture Account, and the one who paid is credited.'),
      err(two('Expenses A/c', `${B} A/c`, n), 'Debited an expense account.', 'Costs of the venture are kept apart, in the Joint Venture Account.'),
    ],
  };
}, (q) => {
  const m = PAYS.exec(q.prompt.text);
  return two(JV, `${m?.[1] ?? ''} A/c`, Number((m?.[2] ?? '').replace(/,/g, '')));
});

const PL = 'Profit and Loss A/c';
const shareEntry = (B: string, mine: number, theirs: number): EntryLine[] => [line(JV, 'dr', mine + theirs), line(PL, 'cr', mine), line(`${B} A/c`, 'cr', theirs)];

const entryProfit = entry('entry-profit-divided', 'c5', 'medium', 3, (rng) => {
  const v = pair(rng);
  const profit = goodProfit(rng, v);
  const [mine = 0, theirs = 0] = divide(profit, [v.a, v.b]);
  return {
    text: `${v.A} keeps books that record every dealing of a joint venture with ${v.B}. Pass the entry in the books of **${v.A}** that divides the profit.`,
    rows: [['Profit of the venture', Rs(profit)], v.ratio],
    conventions: ['Amounts are in whole rupees.'],
    hints: [`The share of ${v.A} is a gain; the share of ${v.B} is owed.`],
    working: [[`Share of ${v.A}`, part(profit, v.a, v)], [`Share of ${v.B}`, part(profit, v.b, v)]],
    explanation: `${JV} is debited to close it. ${v.A} takes ${Rs(mine)} to the Profit and Loss Account and credits ${v.B} with ${Rs(theirs)}.`,
    answer: shareEntry(v.B, mine, theirs),
    narration: 'Being the profit of the joint venture divided.',
    distractors: [BANK, `${v.A} A/c`],
    errors: [
      err(shareEntry(v.B, theirs, mine), 'Used the ratio the wrong way round.', 'Match each part of the ratio with the right name.', true),
      err(two(JV, PL, profit), 'Took the whole profit.', `A part of it belongs to ${v.B}.`),
    ],
  };
}, (q) => {
  const v = ventured(q);
  const p = rowOf(q, 'Profit of the venture');
  return shareEntry(v.B, Math.round(p * v.a), Math.round(p * v.b));
});

// ---------------------------------------------------------------- accounts

const formError = (value: string, mistake: string, why: string): CommonError<string>[] => [{ value, mistake, why, key: true }];

const ventureRows = (A: string, B: string) => ({
  goods: 'To Joint Bank A/c (goods)',
  expenses: 'To Joint Bank A/c (expenses)',
  supplied: `To ${A} A/c (goods supplied)`,
  shareA: `To ${A} A/c (share of profit)`,
  shareB: `To ${B} A/c (share of profit)`,
  sales: 'By Joint Bank A/c (sales)',
  taken: `By ${B} A/c (goods taken over)`,
});

const formatVenture = format('format-joint-venture-account', 'c3', 'medium', 5, (rng) => {
  const v = pair(rng);
  const L = ventureRows(v.A, v.B);
  const profit = goodProfit(rng, v);
  const supplied = rng.step(10000, 40000, 5000);
  const taken = rng.step(3000, 12000, 1000);
  const expenses = rng.step(3000, 12000, 1000);
  const goods = rng.step(50000, 140000, 5000);
  const sales = goods + supplied + expenses + profit - taken;
  const [mine = 0, theirs = 0] = divide(profit, [v.a, v.b]);
  return {
    text: `${v.A} and ${v.B} keep a separate set of books for their joint venture. Prepare the Joint Venture Account.`,
    rows: [['Goods bought from the Joint Bank Account', Rs(goods)], [`Goods supplied by ${v.A} from own stock`, Rs(supplied)], ['Expenses paid from the Joint Bank Account', Rs(expenses)], ['Sales banked', Rs(sales)], [`Goods taken over by ${v.B}`, Rs(taken)], v.ratio],
    conventions: ['No goods are left with the venture.', 'Amounts are in whole rupees.', PRACTICE],
    hints: ['Costs go on the debit side; sales and goods taken over on the credit side.', 'The difference is the profit. Divide it.'],
    working: [['Profit', `${Rs(sales)} + ${Rs(taken)} − ${Rs(goods)} − ${Rs(supplied)} − ${Rs(expenses)} = ${Rs(profit)}`], ['Shares', `${v.A} ${Rs(mine)}; ${v.B} ${Rs(theirs)}`]],
    explanation: `The credit side comes to ${Rs(sales + taken)}. After all costs ${Rs(profit)} is left, which goes to the two co-venturers.`,
    title: 'Joint Venture Account',
    answer: [drRow(L.goods, goods), drRow(L.supplied, supplied), drRow(L.expenses, expenses), drRow(L.shareA, mine), drRow(L.shareB, theirs), crRow(L.sales, sales), crRow(L.taken, taken), total(sales + taken)],
    distractors: [`To ${v.B} A/c (goods taken over)`, `By ${v.A} A/c (goods supplied)`, 'To Profit and Loss A/c'],
    errors: formError(`To ${v.B} A/c (goods taken over)`, 'Debited the goods taken over.', 'They leave the venture like a sale, so the account is credited.'),
  };
}, (q) => {
  const v = ventured(q);
  const L = ventureRows(v.A, v.B);
  const [g, s, e, x, t] = [rowOf(q, 'Goods bought from the Joint Bank Account'), rowOf(q, `Goods supplied by ${v.A} from own stock`), rowOf(q, 'Expenses paid from the Joint Bank Account'), rowOf(q, 'Sales banked'), rowOf(q, `Goods taken over by ${v.B}`)];
  const p = x + t - g - s - e;
  return [drRow(L.goods, g), drRow(L.supplied, s), drRow(L.expenses, e), drRow(L.shareA, Math.round(p * v.a)), drRow(L.shareB, Math.round(p * v.b)), crRow(L.sales, x), crRow(L.taken, t), total(x + t)];
}, 2);

const OWN = {
  goods: 'To Bank A/c (goods)',
  expenses: 'To Bank A/c (expenses)',
  profit: 'To Profit and Loss A/c (share of profit)',
  sales: 'By Bank A/c (sales)',
  balance: 'By Bank A/c (balance received)',
};

const formatOwn = format('format-own-dealings-account', 'c6', 'complex', 6, (rng) => {
  const x = deal(rng);
  const { v } = x;
  const early = rng.step(10000, 40000, 5000);
  const r = settle([{ paid: x.goods + x.ea, received: early }, { paid: x.eb, received: x.sales - early }], [v.a, v.b]);
  const mine = r.shares[0] ?? 0;
  const due = r.balances[0] ?? 0;
  const side = x.goods + x.ea + mine;
  return {
    text: `${v.A} and ${v.B} each record only their own dealings. Prepare the “Joint Venture with ${v.B}” Account in the books of ${v.A}. ${v.B} pays the balance due through the bank.`,
    rows: [[`Goods bought by ${v.A}`, Rs(x.goods)], [`Expenses paid by ${v.A}`, Rs(x.ea)], [`Expenses paid by ${v.B}`, Rs(x.eb)], [`Sales made by ${v.A}`, Rs(early)], [`Sales made by ${v.B}`, Rs(x.sales - early)], v.ratio],
    conventions: ['All dealings were through the bank.', 'All the goods were sold.', 'Amounts are in whole rupees.', PRACTICE],
    hints: ['Use the dealings of both to find the profit, but enter only one person’s dealings in the account.'],
    working: [
      ['Profit of the venture', `${Rs(x.sales)} − ${Rs(x.goods)} − ${Rs(x.ea)} − ${Rs(x.eb)} = ${Rs(r.profit)}`],
      [`Share of ${v.A}`, part(r.profit, v.a, v)],
      ['Balance', `${Rs(x.goods)} + ${Rs(x.ea)} + ${Rs(mine)} − ${Rs(early)} = ${Rs(due)}`],
    ],
    explanation: `The sales and expenses of ${v.B} are used to find the profit but are not entered here. ${v.B} pays ${Rs(due)}, which closes the account.`,
    title: 'Joint venture with the co-venturer',
    answer: [drRow(OWN.goods, x.goods), drRow(OWN.expenses, x.ea), drRow(OWN.profit, mine), crRow(OWN.sales, early), crRow(OWN.balance, due), total(side)],
    distractors: ['By Co-venturer’s A/c (sales)', 'To Co-venturer’s A/c (expenses)', 'By Profit and Loss A/c (share of profit)'],
    errors: formError('To Co-venturer’s A/c (expenses)', 'Entered the expenses of the other co-venturer.', 'This account has only the dealings of the one who keeps it.'),
  };
}, (q) => {
  const v = ventured(q);
  const [g, a, b, s, t] = [rowOf(q, `Goods bought by ${v.A}`), rowOf(q, `Expenses paid by ${v.A}`), rowOf(q, `Expenses paid by ${v.B}`), rowOf(q, `Sales made by ${v.A}`), rowOf(q, `Sales made by ${v.B}`)];
  const mine = Math.round((s + t - g - a - b) * v.a);
  return [drRow(OWN.goods, g), drRow(OWN.expenses, a), drRow(OWN.profit, mine), crRow(OWN.sales, s), crRow(OWN.balance, g + a + mine - s), total(g + a + mine)];
}, 2);

export const numericTemplates: Template[] = [
  ventureProfit, shareOfProfit, shareAfterCommission, goodsBurnt,
  bankBalance, dueToVenturer, contractShares,
  ownStockGain, memorandumProfit, asMcq(memorandumProfit), ownBalance,
  settlement, asMcq(settlement), settlementFull,
  entryBuy, entryTaken, entryOther, entryProfit, formatVenture, formatOwn,
] as Template[];
