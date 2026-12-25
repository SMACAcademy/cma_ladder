/** F07 templates with figures: settlement day, netting, auction of missing shares, gains of an insider and the penalty, and what a rating is worth. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickCompany, readNumber, rupees, twoMarks } from './F03.shared';

const CR = 10_000_000;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const cell = (q: { prompt: { tables?: { rows: string[][] }[] } }, row: number, c: number): number => readNumber(q.prompt.tables?.[0]?.rows[row]?.[c]);

/** Working days after the trade until settlement: one, passing over the weekend and the holiday. */
function dueDay(trade: number, holiday: number): number {
  let d = trade;
  do d = (d + 1) % 7;
  while (d > 4 || d === holiday);
  return d;
}

const settlementDay = computedTextTemplate({
  id: 'F07.on-which-day-is-the-trade-settled',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const trade = rng.int(0, 4);
    const holiday = rng.pick([(trade + 1) % 7, (trade + 2) % 7, (trade + 3) % 7].filter((d) => d < 5));
    const due = dueDay(trade, holiday);
    const name = (d: number) => DAYS[d] as string;
    const next = (trade + 1) % 7;
    const passed = [1, 2, 3, 4].map((k) => (trade + k) % 7).slice(0, Math.max(0, [1, 2, 3, 4, 5].findIndex((k) => (trade + k) % 7 === due)));
    const second = dueDay(due, holiday);
    const wrong = [
      [trade, 'Settled on the day of the trade.', 'This is T+0, which is offered only as an option for some shares.'],
      [next, 'Counted a day on which the market is closed.', `${name(next)} is no working day here.`],
      [second, 'Counted two working days.', 'T+2 was the rule in earlier years. Now it is one working day.'],
      [holiday, 'Took the holiday for a working day.', 'Nothing is settled on a holiday.'],
      [(due + 2) % 7, 'Counted too many days.', 'One working day after the trade is enough.'],
    ] as const;
    const seen = new Set<number>([due]);
    const errors = wrong.filter(([d]) => !seen.has(d) && !!seen.add(d)).slice(0, 3);
    return {
      text: `Farah buys shares on an exchange on a ${name(trade)}. The market is closed on Saturday and Sunday, and this time the ${name(holiday)} after the trade is a holiday for the market and the banks. On which day do the shares and the money change hands in the usual cycle of December 2026?`,
      conventions: ['Shares on Indian exchanges are settled at T+1, one working day after the trade. Farah has not chosen the same-day cycle.'],
      hints: ['Go on day by day, and pass over the days on which nobody works.'],
      working: [
        { title: 'Days passed over', text: passed.length > 0 ? passed.map(name).join(', ') : 'None before the first working day' },
        { title: 'Settlement', text: `First working day after ${name(trade)}: ${name(due)}` },
      ],
      explanation: `T+1 counts working days only, so the trade is settled on ${name(due)}.`,
      correct: name(due),
      errors: errors.map(([d, m, w], i) => err(name(d), m, w, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const at = (re: RegExp) => DAYS.indexOf(re.exec(q.prompt.text)?.[1] as (typeof DAYS)[number]);
    return DAYS[dueDay(at(/exchange on a (\w+)\./), at(/the (\w+) after the trade is/))] as string;
  },
});

const oneShare = figureTemplate({
  id: 'F07.money-to-pay-after-netting',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const a = rng.int(20, 90) * 100;
    const b = Math.round((a * rng.int(15, 85)) / 10_000) * 100;
    const p = rng.int(25, 160) * 4;
    const s = p + rng.pick([-4, -3, -2, 2, 3, 4]);
    const answer = a * p - b * s;
    if (answer < 50_000) return null;
    return {
      text: `During one trading day a broker’s clients buy ${count(a)} shares of ${pickCompany(rng)} at ₹ ${p} and sell ${count(b)} of the same shares at ₹ ${s}. All trades of the day are settled together. How much money does the broker have to pay to the clearing corporation?`,
      conventions: ['Purchases and sales are set off against one another. Ignore charges.'],
      hints: ['What does the broker owe, and what is due to the broker?'],
      working: [
        { title: 'Purchases', text: `${count(a)} × ₹ ${p} = ${rupees(a * p)}` },
        { title: 'Sales', text: `${count(b)} × ₹ ${s} = ${rupees(b * s)}` },
        { title: 'To pay', text: `${rupees(a * p)} − ${rupees(b * s)} = ${rupees(answer)}` },
      ],
      explanation: `Only the difference moves: ${rupees(answer)}, against ${count(a - b)} shares. Without netting each trade would need its own payment.`,
      answer,
      errors: [
        err(a * p, 'Left out the sales.', 'What is due from the sales is set off.', true),
        err(a * p + b * s, 'Added purchases and sales.', 'The one is owed by the broker, the other to the broker.'),
        err((a - b) * p, 'Priced the net shares at the purchase price.', `The shares sold brought ₹ ${s} each.`),
        err(b * s, 'Gave the proceeds of the sales.', 'This sum is due to the broker.'),
      ],
    };
  },
  check: (q) => {
    const [p, s] = amounts(q) as [number, number];
    return grab(q, /buy ([\d,]+) shares/) * p - grab(q, /sell ([\d,]+) of/) * s;
  },
});

const auction = figureTemplate({
  id: 'F07.cost-of-shares-not-delivered',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sold = rng.int(4, 40) * 50;
    const has = rng.int(1, sold / 50 - 1) * 50;
    const price = rng.int(20, 200) * 5;
    const bid = price + rng.int(2, 12) * 5;
    const missing = sold - has;
    const answer = missing * (bid - price);
    if (missing === has || bid > 1.15 * price) return null;
    return {
      text: `Yusuf sells ${count(sold)} shares at ₹ ${price} but has only ${count(has)} of them in the demat account on the day of settlement. The clearing corporation buys the missing shares at an auction at ₹ ${bid} and delivers them to the buyer. What does Yusuf lose on the missing shares, compared with the price of the sale?`,
      conventions: ['Ignore brokerage and any further penalty.'],
      hints: ['For how many shares does the auction take place?', 'What had Yusuf been promised for each of them?'],
      working: [
        { title: 'Missing shares', text: `${count(sold)} − ${count(has)} = ${count(missing)}` },
        { title: 'Extra cost', text: `${count(missing)} × (₹ ${bid} − ₹ ${price}) = ${rupees(answer)}` },
      ],
      explanation: `The buyer gets the shares in any case. The one who failed to deliver bears the difference of ${rupees(answer)}.`,
      answer,
      errors: [
        err(sold * (bid - price), 'Took all the shares sold.', `${count(has)} shares were delivered as agreed.`, true),
        err(has * (bid - price), 'Took the shares that were delivered.', 'The auction is held for the missing ones.'),
        err(missing * bid, 'Gave the whole price of the auction.', `The sale price of ₹ ${price} is set off against it.`),
        err(missing * price, 'Gave the sale price of the missing shares.', 'The loss is the difference between the two prices.'),
      ],
    };
  },
  check: (q) => {
    const [price, bid] = amounts(q) as [number, number];
    return (grab(q, /sells ([\d,]+) shares/) - grab(q, /has only ([\d,]+) of/)) * (bid - price);
  },
});

const avoided = figureTemplate({
  id: 'F07.loss-that-an-insider-avoided',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.int(4, 80) * 500;
    const sale = rng.int(20, 120) * 5;
    const after = sale - rng.int(4, 14) * 5;
    const cost = sale + rng.pick([-24, -20, -16, -12, -3, -2, 3, 5, 12, 16]) * 5;
    if (cost < 20) return null;
    if (after < 0.6 * sale || after <= 0 || Math.abs(sale - cost) === sale - after || cost === after) return null;
    const answer = n * (sale - after);
    return {
      text: `A finance officer holds ${count(n)} shares bought years ago at ₹ ${cost}. The officer learns that a large customer has gone bankrupt and sells all the shares at ₹ ${sale}. Two days later the company makes the news public, and the price settles at ₹ ${after}. Which sum measures what the officer gained from knowing the news early?`,
      conventions: ['The price after the news shows the value with full information. Ignore costs.'],
      hints: ['What would the shares have been worth without the early sale?'],
      working: [
        { title: 'Loss avoided per share', text: `₹ ${sale} − ₹ ${after} = ₹ ${sale - after}` },
        { title: 'In all', text: `${count(n)} × ₹ ${sale - after} = ${rupees(answer)}` },
      ],
      explanation: `A loss avoided counts like a profit: ${rupees(answer)}. Those who bought from the officer have borne it. What the shares had cost years ago does not matter here.`,
      answer,
      errors: [
        err(n * Math.abs(sale - cost), 'Compared the sale with the price paid years ago.', 'This change arose before the officer knew anything.', true),
        err(n * sale, 'Took the whole proceeds.', 'The shares would still have had a value after the news.'),
        err(n * Math.abs(cost - after), 'Compared the old cost with the price after the news.', 'The sale price has to be compared with the later price.'),
        err(n * after, 'Gave the value after the news.', 'This is what the officer would still have held.'),
      ],
    };
  },
  check: (q) => {
    const [, sale, after] = amounts(q) as [number, number, number];
    return grab(q, /holds ([\d,]+) shares/) * (sale - after);
  },
});

const cheaper = figureTemplate({
  id: 'F07.yearly-saving-from-a-better-rating',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const size = rng.int(4, 60) * 25;
    const low = rng.int(150, 170) / 20;
    const high = low + rng.int(8, 40) / 20;
    const saving = (size * CR * (high - low)) / 100;
    const fee = Math.round((saving * rng.int(10, 85)) / 100 / 100_000) * 100_000;
    const answer = Math.round(saving - fee);
    if (answer <= 0 || fee <= 0 || Math.abs(answer - fee) < 0.05 * saving || Math.abs(saving - Math.round(saving)) > 1e-6 * saving) return null;
    return {
      text: `${pickCompany(rng)} wants to raise ₹ ${count(size)} crore by bonds. With the better rating, which a guarantee would bring, investors ask for ${toDecimals(low, 2)}% a year, and without it for ${toDecimals(high, 2)}%. The guarantee costs ${rupees(fee)} a year. How much does the company save a year by taking the guarantee?`,
      hints: ['What does the difference between the two rates mean in rupees?'],
      working: [
        { title: 'Interest saved', text: `₹ ${count(size)} crore × (${toDecimals(high, 2)}% − ${toDecimals(low, 2)}%) = ${rupees(Math.round(saving))}` },
        { title: 'After the fee', text: `${rupees(Math.round(saving))} − ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: `A better rating lowers the return that lenders ask for. After the cost of the guarantee, ${rupees(answer)} a year remain.`,
      answer,
      errors: [
        err(Math.round(saving), 'Left out the cost of the guarantee.', 'The better rate cannot be had without it.', true),
        err(fee, 'Gave the cost of the guarantee.', 'The question asks for what is left of the saving after this cost.'),
        err(Math.round(saving) + fee, 'Added the cost.', 'The fee lowers the saving.'),
        err(Math.round((size * CR * low) / 100), 'Gave the interest with the better rating.', 'The saving is the difference between the two.'),
        err(Math.round((size * CR * high) / 100) - fee, 'Took the fee off the interest without the rating.', 'The interest with the better rating has to be paid as well.'),
      ],
    };
  },
  check: (q) => {
    const [low, high] = percents(q) as [number, number];
    return Math.round((grab(q, /raise ₹ ([\d,]+) crore/) * CR * (high - low)) / 100 - grab(q, /costs ₹ ([\d,]+\d)/));
  },
});

const threeShares = figureTemplate({
  id: 'F07.shares-to-deliver-after-the-days-trades',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const names = ['Asha', 'Ben', 'Charu', 'Dev'];
    const rows = names.map(() => [rng.int(0, 30) * 50, rng.int(0, 30) * 50] as [number, number]);
    const net = rows.map(([b, s]) => s - b);
    const answer = net.reduce((x, y) => x + y, 0);
    const [bought, sold] = [0, 1].map((k) => rows.reduce((t, r) => t + (r[k] as number), 0)) as [number, number];
    const sellers = net.filter((x) => x > 0).reduce((x, y) => x + y, 0);
    if (answer < 100 || rows.some(([b, s]) => b === s) || net.filter((x) => x < 0).length === 0 || sellers === answer) return null;
    const largest = Math.max(...net);
    return {
      text: `Four clients of the same broker trade in one share on one day. The clearing corporation looks at each broker as a whole. How many shares does the broker have to deliver to it?`,
      tables: [table(['Client', 'Bought', 'Sold'], names.map((n, i) => [n, count((rows[i] as [number, number])[0]), count((rows[i] as [number, number])[1])]))],
      conventions: ['The trades of all clients of a broker in the same share are set off against one another.'],
      hints: ['What is bought by one client can meet what is sold by another.'],
      working: [
        { title: 'Sold', text: `${rows.map((r) => count(r[1])).join(' + ')} = ${count(sold)}` },
        { title: 'Bought', text: `${rows.map((r) => count(r[0])).join(' + ')} = ${count(bought)}` },
        { title: 'To deliver', text: `${count(sold)} − ${count(bought)} = ${count(answer)}` },
      ],
      explanation: `Of ${count(sold)} shares sold, only ${count(answer)} have to move to the clearing corporation. The rest passes between the broker’s own clients.`,
      answer,
      errors: [
        err(sold, 'Took all sales and left out the purchases.', 'The purchases of other clients are set off.', true),
        err(sellers, 'Added up only the clients who sold more than they bought.', 'Clients with more purchases take shares and lower the total.'),
        err(sold + bought, 'Added purchases and sales.', 'They go in opposite directions.'),
        err(Math.abs(answer - (net[3] as number)), 'Left out Dev, the last client in the table.', 'All four clients belong to the broker.'),
        err(largest, 'Took the largest single seller.', 'All clients of the broker count together.'),
        err(bought, 'Gave the purchases.', 'The broker delivers what was sold beyond the purchases.'),
      ],
    };
  },
  check: (q) => [0, 1, 2, 3].reduce((t, i) => t + cell(q, i, 2) - cell(q, i, 1), 0),
});

const penalty = figureTemplate({
  id: 'F07.highest-penalty-for-an-insider',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.int(2, 40) * 50_000;
    const buy = rng.int(20, 120) * 5;
    const sell = buy + rng.int(6, 60) * 5;
    if (sell > 1.5 * buy) return null;
    const profit = n * (sell - buy);
    const answer = Math.max(3 * profit, 25 * CR);
    if (profit < 2 * CR || Math.abs(3 * profit - 25 * CR) < 2 * CR || profit === 25 * CR) return null;
    const triple = 3 * profit > 25 * CR;
    return {
      text: `Before a merger is made public, a banker who works on it buys ${count(n)} shares of the target at ₹ ${buy}. After the news the banker sells them at ₹ ${sell}. What is the **highest** penalty in money that SEBI may impose for this under the section on insider trading?`,
      conventions: ['Law in force in December 2026: the penalty is at least ₹ 10 lakh. It may go up to ₹ 25 crore or three times the profit, whichever is higher. Orders to give back the profit are a separate matter.'],
      hints: ['Work out the profit first. Then compare two limits.'],
      working: [
        { title: 'Profit', text: `${count(n)} × (₹ ${sell} − ₹ ${buy}) = ${rupees(profit)}` },
        { title: 'Three times', text: `3 × ${rupees(profit)} = ${rupees(3 * profit)}` },
        { title: 'Higher limit', text: `${rupees(3 * profit)} against ${rupees(25 * CR)}: ${rupees(answer)}` },
      ],
      explanation: `${triple ? 'Three times the profit is above ₹ 25 crore, so it is the limit' : 'Three times the profit stays below ₹ 25 crore, so ₹ 25 crore is the limit'}: ${rupees(answer)}. The actual penalty depends on the case and may be far lower.`,
      answer,
      errors: [
        err(Math.min(3 * profit, 25 * CR), 'Took the lower of the two limits.', 'The section names the higher one.', true),
        err(profit, 'Gave the profit.', 'The limit is three times the profit or ₹ 25 crore.'),
        err(1_000_000, 'Gave the least penalty.', '₹ 10 lakh is the lowest sum and not the highest.'),
        err(3 * profit + 25 * CR, 'Added the two limits.', 'The higher one counts, and not both.'),
        err(4 * profit, 'Added the profit to three times the profit.', 'Giving back the profit is a separate matter.'),
      ],
    };
  },
  check: (q) => {
    const [buy, sell] = amounts(q) as [number, number];
    return Math.max(25 * CR, 3 * grab(q, /buys ([\d,]+) shares/) * (sell - buy));
  },
});

const fairYield = figureTemplate({
  id: 'F07.yield-that-makes-up-for-default',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const safe = rng.int(12, 16) / 2;
    const p = rng.int(1, 12);
    const back = rng.pick([20, 30, 40, 50, 60]);
    const answer = ((100 + safe - (p * back) / 100) / (100 - p) - 1) * 100;
    if (answer > 20) return null;
    const lost = (p * (100 - back)) / 100;
    return {
      text: `A Government security for one year yields ${safe}%. A rating suggests that ${p} of 100 companies like ${pickCompany(rng)} fail within a year. From one that fails, the holder of its bond gets back ${back}% of the sum invested, and no interest. Which yield must the one-year bond of this company promise, so that a buyer can **expect** just as much as from the Government security?`,
      conventions: ['The buyer looks at the average result only and asks for nothing extra for the uncertainty.'],
      hints: ['Take ₹ 100 in each of 100 such bonds. How much must come back in all?'],
      working: [
        { title: 'Needed on average', text: `₹ ${100 + safe} for each ₹ 100` },
        { title: 'From failures', text: `${p}% × ₹ ${back} = ₹ ${toDecimals((p * back) / 100, 2)}` },
        { title: 'Yield', text: `(₹ ${100 + safe} − ₹ ${toDecimals((p * back) / 100, 2)}) ÷ ${toDecimals((100 - p) / 100, 2)} = ₹ ${toDecimals(100 + answer, 2)}, or ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The ${100 - p}% of bonds that pay must make up for the rest: ${toDecimals(answer, 2)}%. A buyer who dislikes risk will ask for still more. This is why a lower rating means dearer money.`,
      answer,
      errors: [
        err(safe + lost, 'Added the expected loss to the safe yield.', `Only ${100 - p}% of the bonds pay, so they have to earn the missing sum among them.`, true),
        err(safe + p, 'Added the share of failures.', `${back}% of the money comes back from those that fail.`),
        err((safe / (100 - p)) * 100, 'Allowed for the lost interest alone.', 'A part of the sum invested is lost too.'),
        err(((100 + safe) / (100 - p) - 1) * 100, 'Counted nothing from the failures.', `They still give back ₹ ${back} for each ₹ 100.`),
        err(safe, 'Left out the failures.', 'Then the buyer would expect less than from the Government security.'),
      ],
    };
  },
  check: (q) => {
    const [safe, back] = percents(q) as [number, number];
    const p = grab(q, /that (\d+) of 100/) / 100;
    return ((1 + safe / 100 - (p * back) / 100) / (1 - p) - 1) * 100;
  },
});

export const figureTemplates: Template[] = [settlementDay, oneShare, auction, avoided, cheaper, threeShares, penalty, fairYield].map((t) => twoMarks(t as Template));
