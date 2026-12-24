/** F08 templates with figures: treasury bills, call money, repo, certificates of deposit, bills of exchange and Government bonds, always with the day count stated. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickCompany, readNumber, rupees, twoMarks } from './F03.shared';

const CR = 10_000_000;
const LAKH = 100_000;
const YEAR = 'Use the actual number of days and a year of 365 days.';
const NEAREST = 'Round to the nearest rupee.';
/** Value today of a sum due in some days, at a simple yearly yield. */
const today = (sum: number, y: number, days: number, year = 365): number => sum / (1 + (y * days) / (100 * year));

const billYield = figureTemplate({
  id: 'F08.yield-of-a-treasury-bill',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const days = rng.pick([91, 91, 182]);
    const price = Number(toDecimals(today(100, rng.int(48, 78) / 10, days), 2));
    const gain = Number(toDecimals(100 - price, 2));
    const answer = (gain / price) * (365 / days) * 100;
    return {
      text: `A treasury bill of ${days} days is sold at ₹ ${toDecimals(price, 2)} for each ₹ 100 of face value. What is its yield a year?`,
      conventions: [`${YEAR} The yield is a simple yearly rate on the price paid.`],
      hints: ['What does the buyer gain, on which sum, and in how many days?'],
      working: [
        { title: 'Gain', text: `₹ 100 − ₹ ${toDecimals(price, 2)} = ₹ ${toDecimals(gain, 2)}` },
        { title: 'Yield', text: `${toDecimals(gain, 2)} ÷ ${toDecimals(price, 2)} × 365 ÷ ${days} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The buyer pays ₹ ${toDecimals(price, 2)} and not ₹ 100, so the gain is set against the price: ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(gain * (365 / days), 'Set the gain against the face value.', 'This is the discount rate. The buyer has laid out only the price.', true),
        ...(rng.int(1, 2) > 1 ? [err(((100 / price) ** (365 / days) - 1) * 100, 'Compounded the gain over the year.', 'The question asks for a simple yearly rate.')] : []),
        err((gain / price) * 100, 'Left the gain for the days as it is.', `It was earned in ${days} days and not in a year.`),
        err((gain / price) * (360 / days) * 100, 'Used a year of 360 days.', 'Treasury bills in India are counted with 365 days.'),
      ],
    };
  },
  check: (q) => {
    const price = grab(q, /sold at ₹ ([\d.]+)/);
    return ((100 - price) / price) * (36_500 / grab(q, /bill of (\d+) days/));
  },
});

const overWeekend = figureTemplate({
  id: 'F08.interest-on-call-money',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [size, rate] = [rng.int(4, 60) * 5, rng.int(200, 290) / 40];
    const days = rng.pick([1, 3, 4]);
    const span = { 1: 'on Tuesday and pays it back on Wednesday', 3: 'on Friday and pays it back on Monday', 4: 'on Friday. As Monday is a holiday, it pays back on Tuesday' }[days as 1 | 3 | 4];
    const at = (d: number, y = 365) => Math.round((size * CR * rate * d) / (100 * y));
    const answer = at(days);
    return {
      text: `A bank borrows ₹ ${size} crore in the call money market ${span}. The rate is ${rate}% a year. How much interest does it pay?`,
      conventions: [`${YEAR} ${NEAREST}`],
      hints: ['For how many nights does the bank have the money?'],
      working: [
        { title: 'Days', text: `${days}` },
        { title: 'Interest', text: `${rupees(size * CR)} × ${rate}% × ${days} ÷ 365 = ${rupees(answer)}` },
      ],
      explanation: `Interest runs for each day until the money is back, ${days === 1 ? 'here a single one' : 'weekend and holiday included'}: ${rupees(answer)}.`,
      answer,
      errors: [
        err(at(days === 1 ? 2 : 1), days === 1 ? 'Counted both the first and the last day.' : 'Counted one day, as call money runs overnight.', days === 1 ? 'From Tuesday to Wednesday is one day.' : 'It runs until the next working day, and interest is due for all days between.', true),
        err(at(days, 360), 'Used a year of 360 days.', 'The Indian money market counts 365 days.'),
        err(at(days + 1), 'Counted a day too many.', 'The day of repayment is not counted.'),
        err(at(30), 'Took the interest of a month.', 'The money is lent for days, not for a month.'),
        err(at(days, 300), 'Used only the working days of the year.', 'All days of the year count.'),
      ],
    };
  },
  check: (q) => {
    const days = q.prompt.text.includes('holiday') ? 4 : q.prompt.text.includes('Monday') ? 3 : 1;
    return Math.round((((grab(q, /borrows ₹ ([\d,]+) crore/) * CR) / 100) * (percents(q)[0] as number) * days) / 365);
  },
});

const coupon = figureTemplate({
  id: 'F08.half-yearly-coupon-of-a-government-bond',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const face = rng.int(2, 60) * 50_000;
    const rate = rng.int(600, 790) / 100;
    const price = rng.int(90, 109);
    const pay = (r: number, base = face) => (base * r) / 100;
    const answer = pay(rate) / 2;
    if (price === 100 || !Number.isInteger(answer)) return null;
    return {
      text: `Meera holds Government of India bonds with a face value of ${rupees(face)} and a coupon of ${toDecimals(rate, 2)}% a year, paid every half-year. They were bought at ₹ ${price} for each ₹ 100. How much interest comes in on the next coupon date?`,
      hints: ['On which sum is the coupon worked out, and for how long?'],
      working: [
        { title: 'A year', text: `${rupees(face)} × ${toDecimals(rate, 2)}% = ${rupees(pay(rate))}` },
        { title: 'Half a year', text: `${rupees(pay(rate))} ÷ 2 = ${rupees(answer)}` },
      ],
      explanation: `The coupon is worked out on the face value, whatever was paid for the bond: ${rupees(answer)} each half-year.`,
      answer,
      errors: [
        err(pay(rate), 'Gave the interest of a whole year.', 'It is paid in two halves.', true),
        err(Math.round((answer * price) / 100), 'Worked on the price paid.', 'The coupon is a share of the face value.'),
        err(Math.round(answer / 2), 'Took a quarter of a year.', 'Coupons are paid twice a year.'),
        err(Math.round((answer * 100) / price), 'Divided by the price.', 'This would lead to a yield and not to the interest.'),
      ],
    };
  },
  check: (q) => (grab(q, /face value of ₹ ([\d,]+\d)/) * (percents(q)[0] as number)) / 200,
});

const billPrice = figureTemplate({
  id: 'F08.price-of-a-treasury-bill',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const days = rng.pick([182, 364]);
    const face = rng.int(2, 60) * 10 * LAKH;
    const y = rng.int(100, 160) / 20;
    const answer = Math.round(today(face, y, days));
    const share = (y * days) / 36_500;
    return {
      text: `${pickCompany(rng)} bids for treasury bills of ${days} days with a face value of ${rupees(face)}. It wants a yield of ${y}% a year. What is the most that it can pay for them?`,
      conventions: [`${YEAR} The yield is a simple yearly rate on the price paid. ${NEAREST}`],
      hints: ['The price and the yield on it for the days must add up to the face value.'],
      working: [
        { title: 'Growth in the time', text: `1 + ${y}% × ${days} ÷ 365 = ${toDecimals(1 + share, 6)}` },
        { title: 'Price', text: `${rupees(face)} ÷ ${toDecimals(1 + share, 6)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the gain up to the face value is just ${y}% a year on the money laid out. A higher price would mean a lower yield.`,
      answer,
      errors: [
        err(Math.round(face * (1 - share)), 'Took the yield off the face value.', 'The yield is earned on the price, so divide.', true),
        err(Math.round(face * (1 + share)), 'Added the yield to the face value.', 'The bill pays its face value at the end and costs less today.'),
        err(Math.round(today(face, y, days, days === 364 ? 182 : 730)), days === 364 ? 'Counted two years of interest.' : 'Counted half the interest.', `The bill runs for ${days} days of 365.`),
        err(Math.round(days === 364 ? face / (1 + share / 2) : today(face, y, 365)), days === 364 ? 'Took half a year of interest.' : 'Took the interest of a full year.', `The money is laid out for ${days} days.`),
      ],
    };
  },
  check: (q) => Math.round(today(grab(q, /face value of ₹ ([\d,]+\d)/), percents(q)[0] as number, grab(q, /bills of (\d+) days/))),
});

const repoRate = figureTemplate({
  id: 'F08.repo-rate-from-the-two-prices',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const cash = rng.int(10, 98) * CR + rng.int(1, 9) * 10 * LAKH;
    const [days, r] = [rng.int(2, 14), rng.int(96, 140) / 20];
    const bond = rng.int(60, 82) / 10;
    const back = cash + Math.round((cash * r * days) / 36_500);
    const answer = ((back - cash) / cash) * (365 / days) * 100;
    if (Math.abs(bond - r) < 0.2) return null;
    return {
      text: `A bank sells Government bonds for ${rupees(cash)} and agrees to buy them back after ${days} days for ${rupees(back)}. The bonds carry a coupon of ${toDecimals(bond, 1)}%. What is the **repo rate**?`,
      conventions: [YEAR],
      hints: ['What does the bank pay for the use of the money?'],
      working: [
        { title: 'Interest', text: `${rupees(back)} − ${rupees(cash)} = ${rupees(back - cash)}` },
        { title: 'Rate', text: `${rupees(back - cash)} ÷ ${rupees(cash)} × 365 ÷ ${days} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `Sale and purchase together are a loan against security. Its price is the difference between the two sums: ${toDecimals(answer, 2)}% a year.`,
      answer,
      errors: [
        err(bond, 'Took the coupon of the bonds.', 'The coupon goes to the owner of the bonds. The repo has a rate of its own.', true),
        err(((back - cash) / cash) * (365 / (days + 1)) * 100, 'Counted a day too many.', `The money is lent for ${days} days.`),
        err(((back - cash) / cash) * (365 / (days - 1)) * 100, 'Counted a day too few.', `The money is lent for ${days} days.`),
        err(((back - cash) / cash) * (360 / days) * 100, 'Used a year of 360 days.', 'The question asks for 365 days.'),
      ],
    };
  },
  check: (q) => {
    const [cash, back] = amounts(q) as [number, number];
    return (back / cash - 1) * (36_500 / grab(q, /after (\d+) days/));
  },
});

const cdSale = figureTemplate({
  id: 'F08.price-of-a-certificate-sold-early',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const face = rng.int(2, 60) * 5 * LAKH;
    const [r, y] = [rng.int(120, 160) / 20, rng.int(110, 170) / 20];
    const days = rng.pick([180, 270, 300, 365]);
    const gone = rng.int(4, 14) * 10;
    const left = days - gone;
    if (Math.abs(r - y) < 0.25 || left === gone) return null;
    const end = Math.round(face * (1 + (r * days) / 36_500));
    const answer = Math.round(today(end, y, left));
    return {
      text: `A bank has issued a certificate of deposit of ${rupees(face)} for ${days} days. It pays interest of ${r}% a year, all at the end. After ${gone} days its holder needs the money and sells it to a fund that wants a yield of ${y}% a year. What does the fund pay?`,
      conventions: [`${YEAR} Interest is simple. Round each sum to the nearest rupee.`],
      hints: ['What will the fund get on the last day?', 'For how long does the fund have to wait?'],
      working: [
        { title: 'Sum at the end', text: `${rupees(face)} × (1 + ${r}% × ${days} ÷ 365) = ${rupees(end)}` },
        { title: 'Price', text: `${rupees(end)} ÷ (1 + ${y}% × ${left} ÷ 365) = ${rupees(answer)}` },
      ],
      explanation: `The fund gets ${rupees(end)} after ${left} days, and at ${y}% a year this is worth ${rupees(answer)} today.`,
      answer,
      errors: [
        err(Math.round(face * (1 + (r * gone) / 36_500)), 'Paid the seller the interest earned so far.', `The fund wants ${y}% and not ${r}% for the days that are left.`, true),
        err(Math.round(today(end, y, days)), 'Discounted for the whole term.', `${gone} days are over.`),
        err(Math.round(today(face, y, left)), 'Left out the interest.', 'The certificate pays its face value and the interest at the end.'),
        err(Math.round(today(end, y, gone)), 'Discounted for the days that are over.', `The fund has to wait ${left} days.`),
      ],
    };
  },
  check: (q) => {
    const [r, y] = percents(q) as [number, number];
    const [days, gone] = [grab(q, /for (\d+) days/), grab(q, /After (\d+) days/)];
    const face = grab(q, /deposit of ₹ ([\d,]+\d)/);
    return Math.round(today(Math.round(face * (1 + (r * days) / 36_500)), y, days - gone));
  },
});

const discounting = figureTemplate({
  id: 'F08.cash-for-a-trade-bill',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const bill = rng.int(4, 90) * 25_000;
    const days = rng.int(5, 17) * 10;
    const kept = rng.int(1, 4) * 10;
    const rate = rng.int(17, 26) / 2;
    const left = days - kept;
    const off = (d: number, base = bill) => Math.round((base * rate * d) / 36_500);
    const answer = bill - off(left);
    if (left === kept) return null;
    return {
      text: `${pickCompany(rng)} sells goods on credit and draws a bill of ${rupees(bill)} on the buyer, payable after ${days} days. It keeps the bill for ${kept} days and then discounts it with its bank at ${rate}% a year. How much does the bank pay out?`,
      conventions: [`${YEAR} The bank works out the discount on the face value of the bill. The number of days given includes any days of grace. ${NEAREST}`],
      hints: ['For how many days does the bank have to wait for its money?'],
      working: [
        { title: 'Days left', text: `${days} − ${kept} = ${left}` },
        { title: 'Discount', text: `${rupees(bill)} × ${rate}% × ${left} ÷ 365 = ${rupees(off(left))}` },
        { title: 'Paid out', text: `${rupees(bill)} − ${rupees(off(left))} = ${rupees(answer)}` },
      ],
      explanation: `The bank takes its interest beforehand, for the ${left} days until the buyer pays. The seller gets ${rupees(answer)}.`,
      answer,
      errors: [
        err(bill - off(days), 'Took the discount for the whole term.', `The bank waits only ${left} days.`, true),
        err(bill - off(365), 'Took the discount of a whole year.', `The bank waits for ${left} days.`),
        err(off(left), 'Gave the discount.', 'This is what the bank keeps.'),
        err(bill + off(left), 'Added the discount.', 'The seller gives up a part of the bill to get money sooner.'),
        err(bill - off(kept), `Took the discount for the ${kept} days that are over.`, 'The bank has not lent anything in this time.'),
        err(Math.round(today(bill, rate, left)), 'Discounted by division.', 'By the rule given here the discount is worked out on the face value.'),
      ],
    };
  },
  check: (q) => {
    const bill = amounts(q)[0] as number;
    const left = grab(q, /payable after (\d+) days/) - grab(q, /bill for (\d+) days/);
    return bill - Math.round((bill * (percents(q)[0] as number) * left) / 36_500);
  },
});

const held = figureTemplate({
  id: 'F08.return-on-a-bill-sold-early',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const [days, y] = [rng.pick([182, 364]), rng.int(110, 150) / 20];
    const gone = rng.pick([60, 73, 91, 120, 146]);
    const now = y + rng.pick([-1, -0.75, -0.5, 0.5, 0.75, 1]);
    const left = days - gone;
    const [p0, p1] = [today(100, y, days), today(100, now, left)].map((x) => Number(toDecimals(x, 4))) as [number, number];
    const answer = ((p1 - p0) / p0) * (365 / gone) * 100;
    if (left === gone || answer < 1) return null;
    return {
      text: `A fund buys a treasury bill of ${days} days at ₹ ${toDecimals(p0, 4)} for each ₹ 100, a yield of ${y}% a year. After ${gone} days it needs cash and sells the bill. Buyers now want a yield of ${now}% a year. What return a year has the fund earned?`,
      conventions: [`${YEAR} All rates are simple. Work out the price of the sale to four decimal places.`],
      hints: ['Find the price at which the bill is sold.', 'Then set the gain against the price paid, for the days held.'],
      working: [
        { title: 'Price of the sale', text: `100 ÷ (1 + ${now}% × ${left} ÷ 365) = ₹ ${toDecimals(p1, 4)}` },
        { title: 'Return', text: `(${toDecimals(p1, 4)} − ${toDecimals(p0, 4)}) ÷ ${toDecimals(p0, 4)} × 365 ÷ ${gone} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${now > y ? 'Yields have gone up, so the bill fetched less and the fund earned less' : 'Yields have gone down, so the bill fetched more and the fund earned more'} than ${y}%: ${toDecimals(answer, 2)}% a year. The first yield is sure only for those who hold to the end.`,
      answer,
      errors: [
        err(y, 'Gave the yield of the day of purchase.', 'It is earned only if the bill is held to the end.', true),
        err(now, 'Gave the yield of the day of sale.', 'This is what the new buyer will earn.'),
        err((y + now) / 2, 'Took the average of the two yields.', 'The return follows from the two prices.'),
        err(((p1 - p0) / p0) * (365 / days) * 100, 'Spread the gain over the whole term.', `The fund held the bill for ${gone} days.`),
        err(2 * y - now, 'Moved the first yield by the change of the market rate.', `The change works over the ${left} days that are left, so the effect is not one to one.`),
      ],
    };
  },
  check: (q) => {
    const [days, gone] = [grab(q, /bill of (\d+) days/), grab(q, /After (\d+) days/)];
    const p0 = grab(q, /at ₹ ([\d.]+) for/);
    const p1 = Number(toDecimals(100 / (1 + ((percents(q)[1] as number) * (days - gone)) / 36_500), 4));
    return (p1 / p0 - 1) * (36_500 / gone);
  },
});

const NAMES = ['Bank P', 'Bank Q', 'Fund R', 'Fund S', 'Insurer T'];
const auction = figureTemplate({
  id: 'F08.bills-allotted-at-the-cut-off',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const base = rng.int(520, 640) / 100;
    const steps = [0, 2, 4, 4, 6];
    const asked = NAMES.map(() => rng.int(4, 30) * 100);
    const [a, b, c, d] = asked as [number, number, number, number, number];
    const part = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]);
    const offer = a + b + (c + d) * part;
    const answer = c * part;
    if (c === d || !Number.isInteger(answer) || !Number.isInteger(offer) || answer * 2 === offer - a - b) return null;
    const order = rng.shuffle([0, 1, 2, 3, 4]);
    const bid = (i: number) => toDecimals(base + (steps[i] as number) / 100, 2);
    return {
      text: `The Reserve Bank offers treasury bills of ₹ ${count(offer)} crore by auction. Bidders state the yield that they want. How much, in ₹ crore, is allotted to **Fund R**?`,
      tables: [table(['Bidder', 'Yield asked', 'Amount (₹ crore)'], order.map((i) => [NAMES[i] as string, `${bid(i)}%`, count(asked[i] as number)]))],
      conventions: ['The lowest yields are served first, until the whole amount is placed. Bidders at the last yield accepted, the cut-off, share what is left in proportion to their bids.'],
      hints: ['Sort the bids by yield. At which yield does the amount run out?'],
      working: [
        { title: 'Served in full', text: `${count(a)} at ${bid(0)}% and ${count(b)} at ${bid(1)}%: ${count(a + b)}` },
        { title: 'Left for the cut-off', text: `${count(offer)} − ${count(a + b)} = ${count(offer - a - b)}` },
        { title: 'Share of Fund R', text: `${count(offer - a - b)} × ${count(c)} ÷ (${count(c)} + ${count(d)}) = ${count(answer)}` },
      ],
      explanation: `The cut-off yield is ${bid(2)}%. Fund R and Fund S both asked for it and get ${Math.round(part * 100)}% of their bids. A low yield is the best price for the Government, so it comes first.`,
      answer,
      errors: [
        err(c, 'Allotted the whole bid.', 'At the cut-off there is less left than was asked for.', true),
        err((offer - a - b) / 2, 'Shared what is left in equal halves.', 'It is shared in proportion to the bids.'),
        err(offer - a - b, 'Gave everything that is left to Fund R.', 'Fund S asked for the same yield.'),
        err(Math.round((offer * c) / asked.reduce((x, z) => x + z, 0)), 'Shared the whole issue among all bidders.', 'Bidders with lower yields are served first and in full.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ who: r[0], y: readNumber(r[1]?.replace('%', '')), n: readNumber(r[2]) })).sort((x, z) => x.y - z.y);
    let left = grab(q, /bills of ₹ ([\d,]+) crore/);
    const own = rows.find((r) => r.who === 'Fund R') as (typeof rows)[number];
    for (const r of rows) if (r.y < own.y) left -= r.n;
    return Math.min(own.n, (left * own.n) / rows.filter((r) => r.y === own.y).reduce((t, r) => t + r.n, 0));
  },
});

const haircut = figureTemplate({
  id: 'F08.sum-paid-back-in-a-repo',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const face = rng.int(2, 40) * CR;
    const price = rng.int(188, 212) / 2;
    const [cut, days, r] = [rng.pick([2, 3, 4, 5]), rng.int(2, 28), rng.int(100, 140) / 20];
    const worth = (face * price) / 100;
    const cash = (worth * (100 - cut)) / 100;
    const back = (sum: number, y = 365) => Math.round(sum * (1 + (r * days) / (100 * y)));
    if (price === 100 || !Number.isInteger(cash)) return null;
    const answer = back(cash);
    return {
      text: `${pickCompany(rng)}, a listed company, borrows by a repo for ${days} days. It gives bonds with a face value of ${rupees(face)}, which stand at ₹ ${price} for each ₹ 100. The lender keeps a haircut of ${cut}% of their market value. The repo rate is ${r}% a year. How much does the company pay back at the end?`,
      conventions: [`${YEAR} The market price includes any interest that has built up. ${NEAREST}`],
      hints: ['How much money does the lender give against these bonds?', 'Then add the interest for the days.'],
      working: [
        { title: 'Market value', text: `${rupees(face)} × ${price} ÷ 100 = ${rupees(worth)}` },
        { title: 'Money lent', text: `${rupees(worth)} × ${100 - cut}% = ${rupees(cash)}` },
        { title: 'Paid back', text: `${rupees(cash)} × (1 + ${r}% × ${days} ÷ 365) = ${rupees(answer)}` },
      ],
      explanation: `The haircut protects the lender if the bonds fall in price. Interest runs on the money lent alone, so ${rupees(answer)} are paid back.`,
      answer,
      errors: [
        err(back(worth), 'Left out the haircut.', `Only ${100 - cut}% of the market value is lent.`, true),
        err(back((face * (100 - cut)) / 100), 'Took the haircut off the face value.', 'It is taken off the market value.'),
        err(cash, 'Left out the interest.', `The money is used for ${days} days.`),
        err(back(cash * (1 - cut / 100)), 'Took the haircut off twice.', 'It is taken once, when the money is lent.'),
        err(worth, 'Gave the market value of the bonds.', 'The company pays back what was lent, with interest.'),
      ],
    };
  },
  check: (q) => {
    const worth = (grab(q, /face value of ₹ ([\d,]+\d)/) * grab(q, /stand at ₹ ([\d.]+) for/)) / 100;
    const [cut, r] = percents(q) as [number, number];
    return Math.round(worth * (1 - cut / 100) * (1 + (r * grab(q, /for (\d+) days/)) / 36_500));
  },
});

const rolled = figureTemplate({
  id: 'F08.yearly-return-from-certificates-in-a-row',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const days = 73;
    const r = rng.int(120, 200) / 20;
    const times = 365 / days;
    const each = (r * days) / 365;
    const answer = ((1 + each / 100) ** times - 1) * 100;
    return {
      text: `A trust buys a certificate of deposit of ${days} days at ${r}% a year, simple interest. Each time one falls due, the trust puts principal and interest into a new one of the same kind at the same rate. How much does it earn in a year of 365 days, as a percentage of the first sum?`,
      conventions: [YEAR],
      hints: ['How much is earned in each period, and how many periods are in the year?'],
      working: [
        { title: 'Each time', text: `${r}% × ${days} ÷ 365 = ${toDecimals(each, 3)}%` },
        { title: 'In the year', text: `(1 + ${toDecimals(each / 100, 5)}) ^ ${times} − 1 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The interest of each period earns interest in the next, so the year brings ${toDecimals(answer, 2)}% and not ${r}%. It is not certain, as the rate for the next certificate may be lower.`,
      answer,
      errors: [
        err(r, 'Left out the interest on interest.', 'What has been earned is placed again each time.', true),
        err(((1 + r / 1200) ** 12 - 1) * 100, 'Compounded each month.', `Interest is added after every ${days} days.`),
        err(((1 + r / 200) ** 2 - 1) * 100, 'Compounded each half-year.', `Interest is added after every ${days} days.`),
        err(((1 + each / 100) ** (times + 1) - 1) * 100, 'Counted one period too many.', `${days} days fit ${times} times into the year.`),
        err(each, 'Gave the interest of one period.', `There are ${times} periods in the year.`),
      ],
    };
  },
  check: (q) => {
    const [days, r] = [grab(q, /deposit of (\d+) days/), percents(q)[0] as number];
    let sum = 1;
    for (let d = 0; d < 365; d += days) sum *= 1 + (r * days) / 36_500;
    return (sum - 1) * 100;
  },
});

const GRADES = ['A1', 'A2', 'A3', 'A4'];
const VERDICT = {
  term: 'No, the term is not allowed',
  unit: 'No, the amount per paper is not allowed',
  grade: 'No, the rating is too low',
  fine: 'Yes, it keeps all three rules',
} as const;
/** Rules of December 2026: seven days to one year, units of ₹ 5 lakh, at least A3. */
function verdict(days: number, lakh: number, grade: string): string {
  if (days < 7 || days > 365) return VERDICT.term;
  if (lakh < 5 || lakh % 5 !== 0) return VERDICT.unit;
  return grade === 'A4' ? VERDICT.grade : VERDICT.fine;
}
const paperRules = computedTextTemplate({
  id: 'F08.may-this-paper-be-issued',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const kind = rng.pick(['term', 'unit', 'grade', 'fine', 'fine'] as const);
    const days = kind === 'term' ? rng.pick([3, 4, 5, 6, 390, 400, 450, 540]) : rng.pick([7, 15, 30, 45, 60, 90, 120, 180, 270, 364]);
    const lakh = kind === 'unit' ? rng.pick([1, 2, 3, 4, 6, 8, 12]) : rng.pick([5, 10, 15, 20, 25, 50]);
    const grade = kind === 'grade' ? 'A4' : rng.pick(GRADES.slice(0, 3));
    const size = rng.int(2, 15) * 30;
    const correct = verdict(days, lakh, grade);
    const says = {
      [VERDICT.term]: ['Doubted the term.', `${days} days lie between seven days and one year.`],
      [VERDICT.unit]: ['Doubted the amount of each paper.', lakh === 5 ? '₹ 5 lakh is the smallest amount allowed.' : `₹ ${lakh} lakh is a multiple of ₹ 5 lakh.`],
      [VERDICT.grade]: ['Doubted the rating.', `A3 is the lowest grade allowed, and ${grade} is not below it.`],
      [VERDICT.fine]: ['Missed the rule that is broken.', { term: `${days} days do not lie between seven days and one year.`, unit: `₹ ${lakh} lakh is not a multiple of ₹ 5 lakh.`, grade: `${grade} is below A3.`, fine: '' }[kind]],
    } as Record<string, [string, string]>;
    const wrong = Object.values(VERDICT).filter((v) => v !== correct);
    const key = correct === VERDICT.fine ? VERDICT.grade : VERDICT.fine;
    return {
      text: `${pickCompany(rng)} plans to issue commercial paper of ₹ ${size} crore in all. Each paper is for ₹ ${lakh} lakh and runs for ${days} days. The rating for short-term debt is ${grade}. It is to be sold at a discount and without an underwriter. May it be issued?`,
      conventions: ['Rules of the Reserve Bank in force in December 2026: commercial paper runs from seven days to one year, each paper is for ₹ 5 lakh or a multiple of it, and the rating for short-term debt must be A3 or better.'],
      hints: ['Three limits: the term, the amount of each paper, and the lowest rating.'],
      working: [
        { title: 'Term', text: `${days} days; allowed: 7 days to one year` },
        { title: 'Amount', text: `₹ ${lakh} lakh; allowed: ₹ 5 lakh and multiples of it` },
        { title: 'Rating', text: `${grade}; allowed: A3 or better` },
      ],
      explanation: `${correct === VERDICT.fine ? 'All three limits are kept.' : `One limit is not kept: ${{ term: 'the term', unit: 'the amount of each paper', grade: 'the rating', fine: '' }[kind]}.`} Commercial paper runs from seven days to one year, comes in units of ₹ 5 lakh and needs a rating of at least A3.`,
      correct,
      errors: wrong.map((v) => err(v, (says[v] as [string, string])[0], (says[v] as [string, string])[1], v === key ? true : undefined)),
    };
  },
  check: (q) => verdict(grab(q, /runs for (\d+) days/), grab(q, /for ₹ (\d+) lakh/), /debt is (A\d)/.exec(q.prompt.text)?.[1] ?? ''),
});

export const figureTemplates: Template[] = [billYield, overWeekend, coupon, billPrice, repoRate, cdSale, discounting, held, auction, haircut, rolled, paperRules].map((t) => twoMarks(t as Template));
