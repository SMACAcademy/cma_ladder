/** F06 templates with figures: bonds between two coupons, on conversion and at a deep discount; proceeds, bids, extra shares, rights, and money from abroad. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickCompany, readNumber, rupees, twoMarks, type OptionFormat } from './F03.shared';

const DATE = 'Rules in force in December 2026.';
const DOLLARS: OptionFormat = { dp: 2, text: (n) => `$ ${toDecimals(n, 2)}`, roundingNote: 'Figures in the options are rounded to the nearest cent.' };
const column = (q: { prompt: { tables?: { rows: string[][] }[] } }, c: number): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[c]));

const currentYield = figureTemplate({
  id: 'F06.current-yield-of-a-bond',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [coupon, price, years] = [rng.int(12, 24) / 2, rng.int(82, 118) * 10, rng.int(3, 9)];
    if (Math.abs(price - 1000) < 40) return null;
    const answer = (coupon * 1000) / price;
    return {
      text: `A debenture of face value ₹ 1,000 pays ${coupon}% interest once a year. It is quoted at ₹ ${count(price)} and will be repaid at face value after ${years} years. What is its **current yield**?`,
      conventions: ['Current yield looks at one year’s interest and today’s price only.'],
      hints: ['Interest is paid on the face value. The buyer pays the price.'],
      working: [
        { title: 'Interest a year', text: `₹ 1,000 × ${coupon}% = ₹ ${coupon * 10}` },
        { title: 'Current yield', text: `₹ ${coupon * 10} ÷ ₹ ${count(price)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `At a price ${price < 1000 ? 'below' : 'above'} face value the current yield is ${price < 1000 ? 'above' : 'below'} the coupon: ${toDecimals(answer, 2)}%. The ${price < 1000 ? 'gain' : 'loss'} on repayment is not in it.`,
      answer,
      errors: [
        err(coupon, 'Gave the coupon rate.', 'The coupon is a share of the face value. The buyer pays the market price.', true),
        err((coupon * price) / 1000, 'Multiplied where division is needed.', 'The interest is divided by the price.'),
        err(((coupon * 10 + (1000 - price) / years) / price) * 100, 'Added a share of the gain or loss on repayment.', 'This comes near the yield to maturity. The current yield leaves repayment out.'),
        err(((coupon * 10) / ((1000 + price) / 2)) * 100, 'Used the average of price and face value.', 'The buyer pays today’s price and not an average.'),
      ],
    };
  },
  check: (q) => ((percents(q)[0] as number) * 1000) / grab(q, /quoted at ₹ ([\d,]+\d)/),
});

const GROUPS = {
  retail: { name: 'retail individual investors, as the least that they must be offered', share: 35, line: '35%' },
  other: { name: 'non-institutional investors, as the least that they must be offered', share: 15, line: '15%' },
  anchor: { name: 'anchor investors, at the most', share: 30, line: '30%' },
} as const;
const split = figureTemplate({
  id: 'F06.shares-for-each-group-of-bidders',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const offer = rng.int(5, 90) * 200_000;
    const key = rng.pick(['retail', 'other', 'anchor'] as const);
    const g = GROUPS[key];
    const part = (x: number) => Math.round((offer * x) / 100);
    const answer = part(g.share);
    const wrong = {
      retail: [[15, 'Took the share of non-institutional investors.', 'Retail investors come first in line, with 35%.'], [50, 'Took the share of institutional buyers.', '50% is the most for institutional buyers.'], [25, 'Used an older or a guessed share.', 'The rule names 35% for this kind of issue.'], [10, 'Used the share for companies without a profit record.', 'This company meets the usual conditions.']],
      other: [[35, 'Took the share of retail investors.', 'Non-institutional investors get at least 15%.'], [50, 'Took the share of institutional buyers.', '50% is the most for institutional buyers.'], [5, 'Took one third of the right share.', 'The split by size of the bid comes only within the 15%.'], [10, 'Took two thirds of the right share.', 'The split by size of the bid comes only within the 15%.']],
      anchor: [[50, 'Gave the whole part of institutional buyers.', 'Only up to 60% of this part may go to anchor investors.'], [60, 'Took 60% of the whole offer.', 'The 60% is taken of the part for institutional buyers.'], [20, 'Gave what is left for other institutional buyers.', 'Anchor investors may get up to 60% of the part, and not 40%.'], [35, 'Took the share of retail investors.', 'Anchor investors are institutional buyers.']],
    }[key] as [number, string, string][];
    return {
      text: `${pickCompany(rng)} has a steady record of profits and offers ${count(offer)} shares to the public by book building. Nothing is set aside for employees. How many shares are for ${g.name}?`,
      conventions: [`${DATE} In this kind of issue on the main board: at least 35% for retail individual investors, at least 15% for non-institutional investors and at most 50% for qualified institutional buyers. Up to 60% of the part for institutional buyers may go to anchor investors.`],
      hints: ['Find the group in the rule, and then see of what its share is taken.'],
      working: [{ title: 'Share', text: key === 'anchor' ? '60% of 50% = 30%' : g.line }, { title: 'Shares', text: `${count(offer)} × ${g.line} = ${count(answer)}` }],
      explanation: `The split keeps room for small investors, while large institutions help to find the price. The answer is ${count(answer)} shares.`,
      answer,
      errors: wrong.map(([x, m, w], i) => err(part(x), m, w, i === 0 ? true : undefined)),
    };
  },
  check: (q) => (grab(q, /offers ([\d,]+) shares/) * (q.prompt.text.includes('for retail') ? 35 : q.prompt.text.includes('for non-') ? 15 : 30)) / 100,
});

const received = figureTemplate({
  id: 'F06.what-the-company-gets-from-an-issue',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [fresh, old] = [rng.int(4, 40) * 100_000, rng.int(4, 40) * 100_000];
    const price = rng.int(12, 80) * 10;
    const costs = rng.int(8, 60) * 100_000;
    const answer = fresh * price - costs;
    if (fresh === old) return null;
    return {
      text: `In its initial public offering ${pickCompany(rng)} sells ${count(fresh)} new shares. In the same offer its founders sell ${count(old)} of their own shares. The price is ₹ ${price} for all, with a face value of ₹ 10. The company bears issue costs of ${rupees(costs)}. How much money does the **company** have from the issue after these costs?`,
      hints: ['To whom does the price of an old share go?'],
      working: [
        { title: 'New shares', text: `${count(fresh)} × ₹ ${price} = ${rupees(fresh * price)}` },
        { title: 'After costs', text: `${rupees(fresh * price)} − ${rupees(costs)} = ${rupees(answer)}` },
      ],
      explanation: `Only new shares bring money to the company: ${rupees(answer)}. The price of the old shares goes to the founders.`,
      answer,
      errors: [
        err((fresh + old) * price - costs, 'Counted the founders’ shares as well.', 'An offer for sale puts money into the pockets of the sellers.', true),
        err(fresh * price, 'Left out the costs.', 'The company bears them.'),
        err(old * price - costs, 'Took the founders’ shares in place of the new ones.', 'The new shares are those that the company issues.'),
        err(Math.max(1, fresh * (price - 10) - costs), 'Counted the premium alone.', 'The face value is paid to the company too.'),
        err(Math.max(1, fresh * price - 2 * costs), 'Took the costs off twice.', 'They arise once.'),
      ],
    };
  },
  check: (q) => {
    const [price, , costs] = amounts(q) as [number, number, number];
    return grab(q, /sells ([\d,]+) new/) * price - costs;
  },
});

const accrued = figureTemplate({
  id: 'F06.price-with-interest-since-the-last-coupon',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const state = rng.pick([true, false]);
    const face = rng.int(2, 40) * 500_000;
    const coupon = rng.int(26, 40) / 4;
    const quote = rng.int(188, 212) / 2;
    const [months, days] = [rng.int(1, 5), rng.int(3, 28)];
    const gone = state ? 30 * months + days : rng.int(20, 170);
    const base = state ? 360 : 365;
    const clean = (face * quote) / 100;
    const due = (d: number, b: number) => Math.round((face * coupon * d) / (100 * b));
    const answer = clean + due(gone, base);
    if (!Number.isInteger(clean) || quote === 100) return null;
    return {
      text: `A fund buys ${state ? 'Government bonds' : 'bonds of a company'} with a face value of ${rupees(face)}. The coupon is ${coupon}% a year, paid every half-year. The price is quoted at ₹ ${quote} for each ₹ 100 of face value, without the interest that has built up. The last coupon was paid ${state ? `${months} month${months > 1 ? 's' : ''} and ${days} days ago` : `${gone} days ago`}. What does the fund pay?`,
      conventions: [state ? 'Count each month as 30 days and the year as 360 days. Round to the nearest rupee.' : 'Count the actual days and take the year as 365 days. Round to the nearest rupee.'],
      hints: ['The seller has earned the interest up to the day of the sale. Who gets the next coupon?'],
      working: [
        { title: 'Quoted price', text: `${rupees(face)} × ${quote} ÷ 100 = ${rupees(clean)}` },
        { title: 'Interest built up', text: `${rupees(face)} × ${coupon}% × ${gone} ÷ ${base} = ${rupees(due(gone, base))}` },
        { title: 'To pay', text: rupees(answer) },
      ],
      explanation: `The buyer gets the whole next coupon, and so pays the seller for the days that have passed: ${rupees(answer)} in all.`,
      answer,
      errors: [
        err(clean, 'Left out the interest that has built up.', 'The seller has held the bonds for a part of the half-year.', true),
        err(clean - due(gone, base), 'Took the interest off.', 'The buyer pays it to the seller on top of the price.'),
        err(clean + due(gone, state ? 365 : 360), `Used a year of ${state ? 365 : 360} days.`, `The question asks for ${base} days.`),
        err(clean + Math.round((face * coupon) / 200), 'Added the whole coupon of the half-year.', 'The seller has earned only a part of it.'),
        err(clean + due(gone * 2, base), 'Doubled the interest, as the coupon is half-yearly.', `${coupon}% is already the rate for a year.`),
      ],
    };
  },
  check: (q) => {
    const face = grab(q, /face value of ₹ ([\d,]+\d)/);
    const m = /paid (?:(\d+) months? and )?(\d+) days ago/.exec(q.prompt.text);
    const thirty = m?.[1] !== undefined;
    const d = Number(m?.[1] ?? 0) * 30 + Number(m?.[2]);
    return (face * grab(q, /quoted at ₹ ([\d.]+)/)) / 100 + Math.round((face * (percents(q)[0] as number) * d) / (thirty ? 36_000 : 36_500));
  },
});

const conversion = figureTemplate({
  id: 'F06.extra-price-paid-through-a-convertible',
  conceptId: 'c2',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const shares = rng.pick([4, 5, 8, 10, 20]);
    const price = rng.int(8, 40) * 5;
    const worth = shares * price;
    const quote = Math.round((worth * rng.int(105, 135)) / 1000) * 10;
    const answer = (quote / worth - 1) * 100;
    if (worth < 400 || worth > 2400 || answer < 3 || quote === 1000) return null;
    return {
      text: `A debenture of ₹ 1,000 can be exchanged for ${shares} shares of the company. It is quoted at ₹ ${count(quote)}, and the share at ₹ ${price}. By what percentage is a share dearer if it is bought through the debenture?`,
      hints: ['What does one share cost by the way of the debenture?'],
      working: [
        { title: 'Shares behind one debenture', text: `${shares} × ₹ ${price} = ₹ ${count(worth)}` },
        { title: 'Extra', text: `(₹ ${count(quote)} − ₹ ${count(worth)}) ÷ ₹ ${count(worth)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `This extra is called the conversion premium: ${toDecimals(answer, 2)}%. Buyers pay it because the debenture also brings interest and repayment if the share does badly.`,
      answer,
      errors: [
        err(((quote - worth) / quote) * 100, 'Took the percentage of the price of the debenture.', 'The price of the shares is the base.', true),
        err(Math.abs(quote / 1000 - 1) * 100, 'Compared the quote with the face value.', 'The shares behind the debenture are what counts.'),
        err(((quote - worth) / 1000) * 100, 'Took the percentage of the face value.', 'The price of the shares is the base.'),
        err((quote / worth) * 100, 'Gave the whole ratio.', 'The question asks for the extra over 100%.'),
        err(Math.abs(1000 / worth - 1) * 100, 'Used the face value of the debenture as its price.', `It costs ₹ ${count(quote)} in the market.`),
      ],
    };
  },
  check: (q) => (grab(q, /quoted at ₹ ([\d,]+\d)/) / (grab(q, /for (\d+) shares/) * grab(q, /the share at ₹ (\d+)/)) - 1) * 100,
});

const rights = figureTemplate({
  id: 'F06.price-after-a-rights-issue',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.int(2, 9);
    const offer = rng.int(8, 60) * 5;
    const after = offer + rng.int(3, 30) * 5;
    const before = after + (after - offer) / n;
    if (!Number.isInteger(before) || before > 2 * offer) return null;
    return {
      text: `The shares of ${pickCompany(rng)} stand at ₹ ${before}. The company offers its holders one new share at ₹ ${offer} for every ${n} shares held. All of them take up the offer. What should a share be worth after the issue?`,
      conventions: ['The new money is worth in the business just what was paid in. Nothing else changes the price.'],
      hints: [`Take a holder of ${n} shares. What does this holder own after the issue?`],
      working: [
        { title: 'Old shares', text: `${n} × ₹ ${before} = ₹ ${count(n * before)}` },
        { title: 'With the new share', text: `₹ ${count(n * before)} + ₹ ${offer} = ₹ ${count(n * before + offer)}` },
        { title: 'For each', text: `₹ ${count(n * before + offer)} ÷ ${n + 1} = ₹ ${after}` },
      ],
      explanation: `The price settles between the old price and the offer price, at ₹ ${after}. A holder who takes up the offer neither gains nor loses by the fall.`,
      answer: after,
      errors: [
        err((before + offer) / 2, 'Took the plain average of the two prices.', `There are ${n} old shares for each new one, so weigh the prices.`, true),
        err((before + n * offer) / (n + 1), 'Exchanged the weights.', `The old price counts ${n} times.`),
        err(before - offer, 'Gave the difference between the prices.', 'The share does not lose the whole offer price.'),
        err(Math.round((n * before) / (n + 1)), 'Left out the money for the new share.', 'The company receives the offer price, which adds to its value.'),
        err(before, 'Left the price unchanged.', 'New shares below the market price lower the value of each share.'),
      ],
    };
  },
  check: (q) => {
    const [before, offer] = amounts(q) as [number, number];
    const n = grab(q, /every (\d+) shares/);
    return (n * before + offer) / (n + 1);
  },
});

const receipt = figureTemplate({
  id: 'F06.fair-price-of-a-depository-receipt',
  conceptId: 'c7',
  difficulty: 'medium',
  format: DOLLARS,
  build(rng) {
    const [k, price, rate] = [rng.pick([2, 3, 4, 5]), rng.int(30, 240) * 10, rng.int(850, 980) / 10];
    const answer = (k * price) / rate;
    return {
      text: `Each global depository receipt of ${pickCompany(rng)} stands for ${k} equity shares. The share is quoted at ₹ ${count(price)} in Mumbai, and a dollar costs ₹ ${rate}. At which price would the receipt give no reason to buy in one market and sell in the other?`,
      conventions: ['Ignore costs and taxes. The exchange rate is made up for this question.'],
      hints: ['What are the shares behind one receipt worth in dollars?'],
      working: [
        { title: 'Shares behind a receipt', text: `${k} × ₹ ${count(price)} = ₹ ${count(k * price)}` },
        { title: 'In dollars', text: `₹ ${count(k * price)} ÷ ₹ ${rate} = $ ${toDecimals(answer, 2)}` },
      ],
      explanation: `A receipt is worth what lies behind it: $ ${toDecimals(answer, 2)}. If it were cheaper, traders would buy receipts and sell shares until the gap closed.`,
      answer,
      errors: [
        err(price / rate, 'Took one share for each receipt.', `Each receipt stands for ${k} shares.`, true),
        err(price / (k * rate), 'Divided by the number of shares.', `A receipt holds ${k} shares, so it is worth more than one.`),
        err(((k + 1) * price) / rate, 'Counted one share too many.', `Each receipt stands for ${k} shares.`),
        err((k * price) / 100, 'Read the exchange rate as ₹ 100.', `A dollar costs ₹ ${rate}.`),
      ],
    };
  },
  check: (q) => {
    const [price, rate] = [grab(q, /quoted at ₹ ([\d,]+\d)/), grab(q, /costs ₹ ([\d.]+\d)/)];
    return (grab(q, /for (\d+) equity/) * price) / rate;
  },
});

const cutOff = figureTemplate({
  id: 'F06.price-found-by-book-building',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const floor = rng.int(10, 50) * 10;
    const stepUp = Math.max(5, Math.round((floor * 0.04) / 5) * 5);
    const prices = [4, 3, 2, 1, 0].map((i) => floor + i * stepUp);
    if ((prices[0] as number) > 1.2 * floor || (prices[0] as number) < 1.05 * floor) return null;
    const bids = prices.map(() => rng.int(4, 40));
    const at = rng.int(1, 3);
    const upTo = (i: number) => bids.slice(0, i + 1).reduce((a, b) => a + b, 0);
    const offer = upTo(at - 1) + rng.int(1, bids[at] as number);
    const most = bids.indexOf(Math.max(...bids));
    const answer = prices[at] as number;
    const mean = Math.round(prices.reduce((s, p, i) => s + p * (bids[i] as number), 0) / upTo(4));
    return {
      text: `${pickCompany(rng)} offers ${offer} lakh shares by book building. Each bidder has named the highest price that the bidder will pay. At which price can the whole issue be sold at the highest price for the company?`,
      tables: [table(['Price (₹)', 'Shares bid for at just this price (lakh)'], prices.map((p, i) => [String(p), String(bids[i])]))],
      conventions: ['All successful bidders pay the same price. The company takes the highest price at which demand covers the whole issue.'],
      hints: ['Who names a high price would also buy at a lower one. So add up the bids from the top, step by step.'],
      working: [
        { title: 'Demand from the top', text: prices.map((p, i) => `₹ ${p}: ${upTo(i)}`).slice(0, at + 1).join('; ') + ' (lakh)' },
        { title: 'Test', text: `At ₹ ${prices[at - 1]} only ${upTo(at - 1)} lakh are wanted, at ₹ ${answer} it is ${upTo(at)} lakh, against ${offer} lakh on offer` },
      ],
      explanation: `Those who bid more will also buy at a lower price. At ₹ ${answer} the demand first covers the issue. This is the cut-off price.`,
      answer,
      errors: [
        err(prices[most] as number, 'Took the price with the most bids.', 'Bids at higher prices count at the lower ones as well.', true),
        err(prices[0] as number, 'Took the top of the band.', `At ₹ ${prices[0]} only ${bids[0]} lakh shares are wanted.`),
        err(prices[4] as number, 'Took the floor of the band.', 'The whole issue can be sold at a higher price.'),
        err(prices[at - 1] as number, 'Stopped one step too early.', `At this price only ${upTo(at - 1)} lakh shares are wanted.`),
        err(prices[at + 1] as number, 'Went one step too low.', `At ₹ ${answer} the issue is covered already.`),
        err(mean, 'Took the average of all bids.', 'The price is set where demand covers the issue.'),
      ],
    };
  },
  check: (q) => {
    const [p, b] = [column(q, 0), column(q, 1)];
    let left = grab(q, /offers (\d+) lakh/);
    for (const [i, x] of b.entries()) {
      left -= x;
      if (left <= 0) return p[i] as number;
    }
    return NaN;
  },
});

const shoe = figureTemplate({
  id: 'F06.shares-issued-after-a-green-shoe',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const base = rng.int(4, 60) * 100_000;
    const rate = rng.pick([10, 12, 15]);
    const over = (base * rate) / 100;
    const bought = Math.round((over * rng.int(1, 9)) / 10 / 1000) * 1000;
    const price = rng.int(10, 60) * 10;
    const paid = price - rng.int(1, 5) * 2;
    const answer = base + over - bought;
    if (bought === 0 || bought >= over || 2 * bought === over) return null;
    return {
      text: `${pickCompany(rng)} offers ${count(base)} new shares at ₹ ${price}. The stabilising agent borrows ${rate}% more from the promoters, and these are allotted to the bidders too. In the thirty days after listing the price dips, and the agent buys ${count(bought)} shares in the market at an average of ₹ ${paid}. How many new shares does the company issue in the end?`,
      conventions: ['Shares bought in the market go back to the promoters. The company issues new shares for what is still missing.'],
      hints: ['The promoters must get back all that they lent. From where do the shares come?'],
      working: [
        { title: 'Borrowed', text: `${count(base)} × ${rate}% = ${count(over)}` },
        { title: 'Still missing', text: `${count(over)} − ${count(bought)} = ${count(over - bought)}` },
        { title: 'Issued', text: `${count(base)} + ${count(over - bought)} = ${count(answer)}` },
      ],
      explanation: `Purchases in the market support the price and make fewer new shares necessary. The company issues ${count(answer)} shares.`,
      answer,
      errors: [
        err(base + over, 'Left out the purchases in the market.', 'Shares bought by the agent are returned, so they need not be issued.', true),
        err(base + bought, 'Issued as many shares as the agent bought.', 'New shares are needed for the part that was not bought.'),
        err(base, 'Left out the extra shares altogether.', `The agent has bought only ${count(bought)} of the ${count(over)} borrowed shares.`),
        err(base - bought, 'Took the purchases off the shares on offer.', 'All shares on offer are issued in any case.'),
        err(base + over + bought, 'Added the purchases.', 'They lower the number of new shares.'),
      ],
    };
  },
  check: (q) => grab(q, /offers ([\d,]+) new/) * (1 + (percents(q)[0] as number) / 100) - grab(q, /buys ([\d,]+) shares/),
});

const early = figureTemplate({
  id: 'F06.deep-discount-bond-sold-early',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([12, 15, 20]);
    const held = rng.int(3, n - 4);
    const left = n - held;
    const [first, now] = [rng.int(7, 10), rng.int(6, 12)];
    if (left === held || first === now) return null;
    const f = (r: number, t: number) => Number(toDecimals(1.0 / (1 + r / 100) ** t, 3));
    const face = 100_000;
    const paid = face * f(first, n);
    const price = face * f(now, left);
    const line = Math.round(paid + ((face - paid) * held) / n);
    return {
      text: `Sofia bought a deep discount bond at ${rupees(paid)}. It pays no interest and brings ${rupees(face)} at the end of ${n} years. The price was set to yield ${first}% a year. After ${held} years Sofia wants to sell it, and buyers now ask for ${now}% a year. What should it fetch?`,
      tables: [table(['Present value of ₹ 1', `After ${held} years`, `After ${left} years`, `After ${n} years`], [first, now].map((r) => [`At ${r}%`, ...[held, left, n].map((t) => toDecimals(f(r, t), 3))]))],
      conventions: ['Use the factors given. Compound yearly, and ignore tax.'],
      hints: ['How long does the buyer have to wait, and which return does the buyer want?'],
      working: [
        { title: 'Time left', text: `${n} − ${held} = ${left} years` },
        { title: 'Price', text: `${rupees(face)} × ${toDecimals(f(now, left), 3)} = ${rupees(price)}` },
      ],
      explanation: `A buyer looks forward only: ${left} years at ${now}% make the bond worth ${rupees(price)}. ${now > first ? 'The rise in the wanted return has lowered the price.' : 'The fall in the wanted return has raised the price.'}`,
      answer: Math.round(price),
      errors: [
        err(Math.round(face * f(first, left)), 'Kept to the return of the first day.', `Buyers now ask for ${now}%.`, true),
        err(Math.round(face * f(now, held)), 'Discounted for the years that have passed.', `The buyer has to wait ${left} years.`),
        err(Math.round(face * f(now, n)), 'Discounted for the whole life of the bond.', `${held} years are over.`),
        err(line, 'Spread the gain evenly over the years.', 'The value grows by a rate on a rising sum, and not by a fixed sum.'),
      ],
    };
  },
  check: (q) => {
    const left = grab(q, /end of (\d+) years/) - grab(q, /After (\d+) years Sofia/);
    const now = percents(q)[1];
    const head = q.prompt.tables?.[0]?.head.indexOf(`After ${left} years`) ?? -1;
    return Math.round(100_000 * Number(q.prompt.tables?.[0]?.rows.find((r) => r[0] === `At ${now}%`)?.[head]));
  },
});

const dollarLoan = figureTemplate({
  id: 'F06.cost-of-a-dollar-bond-in-rupees',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const s0 = rng.int(84, 95);
    const s1 = s0 + rng.pick([-3, -2, -1, 2, 4, 6]);
    const weaker = s1 > s0;
    const rate = rng.int(8, 16) / 2;
    const million = rng.int(5, 60);
    const answer = ((1 + rate / 100) * (s1 / s0) - 1) * 100;
    const fall = ((s1 - s0) / s0) * 100;
    return {
      text: `${pickCompany(rng)} sells bonds of $ ${million} million abroad for one year at ${rate}%, when a dollar costs ₹ ${s0}. Interest and principal are paid in dollars at the end, when a dollar costs ₹ ${s1}. What has the money cost the company in rupees, as a rate for the year?`,
      conventions: ['Ignore issue costs and tax. The exchange rates are made up for this question.'],
      hints: ['Follow one dollar: how many rupees came in, and how many go out?'],
      working: [
        { title: 'In', text: `One dollar brings ₹ ${s0}` },
        { title: 'Out', text: `$ ${toDecimals(1 + rate / 100, 3)} × ₹ ${s1} = ₹ ${toDecimals((1 + rate / 100) * s1, 3)}` },
        { title: 'Cost', text: `₹ ${toDecimals((1 + rate / 100) * s1, 3)} ÷ ₹ ${s0} − 1 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The ${weaker ? 'weaker' : 'stronger'} rupee makes both interest and principal ${weaker ? 'dearer' : 'cheaper'}: ${toDecimals(answer, 2)}% in place of ${rate}%. With a rupee bond sold abroad, the investors would have ${weaker ? 'borne this loss' : 'had this gain'}.`,
      answer,
      errors: [
        err(rate, 'Left the exchange rate out.', 'The company earns rupees and must buy dollars at the new rate.', true),
        err(rate + fall, 'Added the two rates.', 'The interest too is paid at the new rate, so the two multiply.'),
        err((rate / 100) * (s1 / s0) * 100, 'Turned only the interest into rupees at the new rate.', 'The principal is repaid at the new rate as well.'),
        err(Math.abs(fall), 'Counted the change of the exchange rate alone.', `Interest of ${rate}% is due besides.`),
        err(((1 + rate / 100) * (s0 / s1) - 1) * 100, 'Turned the exchange rates round.', 'The debt is paid back at the rate at the end of the year.'),
      ],
    };
  },
  check: (q) => {
    const [s0, s1] = amounts(q) as [number, number];
    return ((1 + (percents(q)[0] as number) / 100) * (s1 / s0) - 1) * 100;
  },
});

export const figureTemplates: Template[] = [currentYield, split, received, accrued, conversion, rights, receipt, cutOff, shoe, early, dollarLoan].map((t) => twoMarks(t as Template));
