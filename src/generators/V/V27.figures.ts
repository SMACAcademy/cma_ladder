/** V27 figure templates: creation units, premium and discount, tracking, cash handed on by trusts, their net asset value, debt and holdings. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { TRUSTS } from '@/content/V/V27.rules';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { PERCENT, RUPEES, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { CRORE, NOW, PAISE, crore, g, keyed, listOf, patiently, pickEtf, pickInvit, pickReit, rowsOf, tidy, two, twoMarks, units, whole } from './V27.shared';

const near = (x: number) => Math.round(tidy(x));
const p2 = (x: number) => toDecimals(x, 2);
/** Too near to a half for a safe rounding to two places. */
const edgy = (x: number) => { const v = Math.abs(x) * 100; return Math.abs(v - Math.floor(v) - 0.5) < 0.04; };

// ---------------------------------------------------------------- c2: price against NAV

const gap = figureTemplate({
  id: 'V27.premium-or-discount-to-nav',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const nav = rng.step(40, 400, 5);
    const up = rng.bool();
    const x = rng.int(4, 40) / 10;
    const price = tidy(nav * (1 + (up ? x : -x) / 100));
    if (!whole(price * 20)) return null;
    const d = Math.abs(price - nav);
    const word = up ? 'premium' : 'discount';
    const old = tidy(nav * (1 + rng.pick([-3, -2, -1.6, -1.2, 1.2, 1.6, 2, 3]) / 100));
    const stale = (100 * Math.abs(price - old)) / old;
    if (edgy((100 * d) / price) || edgy(stale) || stale < 0.2 || !whole(old * 20)) return null;
    return {
      text: `The units of the ${pickEtf(rng)} trade at ₹ ${two(price)} on the stock exchange. At the same moment, the NAV of a unit is ₹ ${two(nav)}. Yesterday evening it was ₹ ${two(old)}. At which ${word} to the NAV does the unit trade now?`,
      conventions: [`The ${word} is a percentage of the NAV.`],
      hints: ['Which of the two figures is the measure of worth?'],
      working: [
        { title: 'Difference', text: up ? `${two(price)} - ${two(nav)} = ₹ ${two(d)}` : `${two(nav)} - ${two(price)} = ₹ ${two(d)}` },
        { title: 'Per cent of the NAV', text: `${two(d)} ÷ ${two(nav)} = ${p2(x)}%` },
      ],
      explanation: `${p2(x)}%. ${up ? 'The buyer pays more than the securities behind the unit are worth.' : 'The seller gets less than the securities behind the unit are worth.'} Large dealers can create and redeem units, so such a gap seldom stays wide for long.`,
      answer: x,
      errors: keyed(rng, [
        err(stale, 'Compared with the NAV of yesterday.', 'Price and NAV have to be of the same moment.'),
        err((100 * d) / price, 'Divided by the price.', 'The NAV is the measure, so it stands below the line.'),
        err(x / 10, 'Lost a zero in turning the result into a percentage.', 'Multiply the quotient by 100.'),
        err(d, 'Took the difference in rupees for a percentage.', 'Divide it by the NAV.'),
        err(2 * x, 'Counted the gap once up and once down.', 'There is one gap between price and NAV.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [price = NaN, nav = NaN] = listOf(q.prompt.text);
    return Math.abs(price / nav - 1) * 100;
  },
});

const dealer = figureTemplate({
  id: 'V27.gain-of-a-dealer-who-closes-the-gap',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const lot = rng.pick([20_000, 25_000, 40_000, 50_000]);
    const nav = rng.step(60, 240, 5);
    const up = rng.bool();
    const d = rng.pick([1, 1.5, 2, 2.5, 3]);
    const price = up ? nav + d : nav - d;
    const lots = rng.int(2, 6);
    const fixed = rng.step(4000, 12_000, 1000);
    const rate = rng.pick([0.1, 0.2]);
    const n = lot * lots;
    const trade = (n * price * rate) / 100;
    const answer = n * d - trade - fixed * lots;
    if (!whole(answer, trade) || answer < 0.2 * n * d) return null;
    const steps = up ? ['hands the basket of shares to the fund and receives new units', 'sells the units on the exchange'] : ['buys the units on the exchange', 'hands them to the fund and receives the basket of shares'];
    return {
      text: `The units of the ${pickEtf(rng)} have a NAV of ₹ ${two(nav)}. On the exchange they trade at ₹ ${two(price)}. A large dealer may create and redeem units in lots of ${g(lot)}, called creation units. The fund charges the dealer ${rupees(fixed)} for each lot. Buying or selling units on the exchange costs ${toDecimals(rate, 1)}% of their price. The dealer uses the gap for ${lots} lots. How much does the dealer gain after costs?`,
      conventions: ['The basket of shares is worth the NAV, and dealing in it costs nothing extra. Prices stay as they are during the deal.'],
      hints: ['On which side is the unit cheap: at the fund or on the exchange?'],
      working: [
        { title: 'Deal', text: `The dealer ${steps[0]}, then ${steps[1]}` },
        { title: 'Gap', text: `${g(n)} units × ₹ ${two(d)} = ${rupees(near(n * d))}` },
        { title: 'Costs', text: `${g(n)} × ₹ ${two(price)} × ${toDecimals(rate, 1)}% + ${lots} × ${rupees(fixed)} = ${rupees(near(trade))} + ${rupees(fixed * lots)}` },
        { title: 'Gain', text: rupees(near(answer)) },
      ],
      explanation: `${rupees(near(answer))}. ${up ? 'The new units add to the supply and press the price down to the NAV.' : 'The purchases lift the price towards the NAV, and the redeemed units leave the market.'} Such deals keep the price of an ETF near its NAV.`,
      answer: near(answer),
      errors: keyed(rng, [
        err(n * d, 'Left out all costs.', 'The charge of the fund and the cost of dealing have to be paid.'),
        err(n * d - fixed * lots, 'Left out the cost of dealing on the exchange.', `${toDecimals(rate, 1)}% of the price are due on each unit.`),
        err(n * d - trade - fixed, 'Took the charge of the fund only once.', 'It is due for each lot.'),
        err(lot * d - trade / lots - fixed, 'Worked for one lot only.', `The dealer uses the gap for ${lots} lots.`),
        err(n * d - trade * 2 - fixed * lots, 'Took the cost of the exchange twice.', 'The units cross the exchange only once. The other side is a deal with the fund.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [nav = NaN, price = NaN, fixed = NaN] = listOf(q.prompt.text);
    const n = grab(q, /lots of ([\d,]+), called/);
    const lots = grab(q, /gap for (\d+) lots/);
    return near(lots * (n * Math.abs(price - nav) - fixed - (n * price * (percents(q)[0] as number)) / 100));
  },
});

// ---------------------------------------------------------------- c1: a creation unit

const cashPart = figureTemplate({
  id: 'V27.cash-beside-the-basket-of-shares',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const lot = rng.pick([10_000, 20_000, 25_000, 50_000]);
    const nav = rng.int(480, 2600) / 10;
    const names = rng.shuffle(['Arka Cables', 'Bodhi Paints', 'Chitra Tyres', 'Dhruva Pharma', 'Ekta Cement', 'Falgu Foods', 'Garima Motors']).slice(0, 4);
    const worth = lot * nav;
    const cash = near((worth * rng.int(8, 40)) / 1000);
    const weights = [0.4, 0.27, 0.2, 0.13];
    const rows = names.map((name, i) => { const price = rng.step(100, 1500, 25); return { name, price, n: near(((worth - cash) * (weights[i] as number)) / price) }; });
    const basket = rows.reduce((t, r) => t + r.n * r.price, 0);
    const answer = worth - basket;
    const old = tidy(nav + rng.pick([-1.2, -0.8, -0.5, 0.5, 0.8, 1.2]) * nav / 100);
    const market = tidy(nav + rng.pick([-0.9, -0.6, -0.3, 0.3, 0.6, 0.9]) * nav / 100);
    if (!whole(worth, old * 20, market * 20) || old === market || answer < 0.006 * worth || answer > 0.05 * worth) return null;
    const last = rows[3]!;
    return {
      text: `A dealer wants to create one creation unit of the ${pickEtf(rng)}: ${units(lot)} at the present NAV of ₹ ${two(nav)}. Yesterday’s NAV was ₹ ${two(old)}, and on the exchange a unit costs ₹ ${two(market)}. For this the dealer hands over the basket of shares in the table. What the basket falls short of the worth of the units is paid in cash. How much cash is due?`,
      tables: [table(['Share', 'Number', 'Price'], rows.map((r) => [r.name, g(r.n), `₹ ${g(r.price)}`]))],
      conventions: ['The fund charges nothing for the deal.'],
      hints: ['What are all the new units worth?'],
      working: [
        { title: 'Worth of the units', text: `${g(lot)} × ₹ ${two(nav)} = ${rupees(near(worth))}` },
        { title: 'Worth of the basket', text: `${rows.map((r) => rupees(r.n * r.price)).join(' + ')} = ${rupees(basket)}` },
        { title: 'Cash', text: rupees(near(answer)) },
      ],
      explanation: `${rupees(near(answer))}. The cash stands for dividends that the fund has received, for its small stock of cash and for fractions of shares. With it, the old holders neither gain nor lose when new units are made.`,
      answer: near(answer),
      errors: keyed(rng, [
        err(answer + last.n * last.price, `Left ${last.name} out of the basket.`, 'All four shares are handed over.'),
        err(lot * old - basket, 'Used the NAV of yesterday.', 'The deal is made at the present NAV, and the shares have their present prices.'),
        err(lot * market - basket, 'Used the price on the exchange.', 'The fund deals at the NAV. The price on the exchange is for deals between investors.'),
        err(worth * 0.05, 'Took a flat 5% of the worth.', 'The sum follows from the basket of the day.'),
      ]),
    };
  }, 80),
  check: (q) => near(grab(q, /unit of the [^:]+: ([\d,]+) units/) * grab(q, /present NAV of ₹ ([\d,.]+\d)/) - rowsOf(q).reduce((t, r) => t + Number((r[1] ?? '').replace(/,/g, '')) * (listOf(r[2] ?? '')[0] as number), 0)),
});

// ---------------------------------------------------------------- c3: tracking

const lag = figureTemplate({
  id: 'V27.tracking-difference-of-a-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const i0 = rng.step(12_000, 30_000, 500);
    const ri = rng.int(60, 190) / 10;
    const down = rng.bool(0.25);
    const index = down ? -ri / 2 : ri;
    const i1 = tidy(i0 * (1 + index / 100));
    const n0 = rng.step(100, 320, 10);
    const n1 = tidy(near(n0 * (1 + (index - rng.int(15, 95) / 100) / 100) * 100) / 100);
    const fund = (100 * (n1 - n0)) / n0;
    const answer = index - fund;
    const cost = rng.int(5, 60) / 100;
    const late = 100 * ((i1 - i0) / i1 - (n1 - n0) / n1);
    if (!whole(i1) || !whole(fund * 100) || answer < 0.15 || answer > 1.2 || Math.abs(cost - answer) < 0.04 || edgy(late)) return null;
    const word = (x: number) => `${x < 0 ? '−' : ''}${p2(Math.abs(x))}%`;
    return {
      text: `The table shows an ETF and the index that it follows, over one year. The index counts dividends as reinvested, and the ETF pays nothing out. Its expense ratio is ${p2(cost)}%. By how many percentage points did the ETF stay behind its index?`,
      tables: [table(['Date', 'Index', 'NAV of the ETF'], [['31 March 2026', g(i0), `₹ ${two(n0)}`], ['31 March 2027', g(i1), `₹ ${two(n1)}`]])],
      conventions: ['The tracking difference of the year is the return of the index less the return of the ETF.'],
      hints: ['Points and rupees cannot be compared. What can?'],
      working: [
        { title: 'Index', text: `(${g(i1)} - ${g(i0)}) ÷ ${g(i0)} = ${word(index)}` },
        { title: 'ETF', text: `(${two(n1)} - ${two(n0)}) ÷ ${two(n0)} = ${word(fund)}` },
        { title: 'Difference', text: `${p2(answer)} percentage points` },
      ],
      explanation: `${p2(answer)}%. This is what the holder pays for having the index: expenses of the fund, costs of dealing, and cash that waited. It says how far the ETF is behind over the year. The tracking error says how unevenly it follows.`,
      answer,
      errors: keyed(rng, [
        err(cost, 'Took the expense ratio for the whole gap.', 'Expenses are one cause. Costs of dealing and idle cash come in too, and lending of securities may bring something back.'),
        err(Math.abs((100 * answer) / Math.abs(index)) , 'Took the gap as a part of the return of the index.', 'The gap is a difference of two returns, in percentage points.'),
        err(Math.abs(fund), 'Took the return of the ETF.', 'Compare it with the return of the index.'),
        err((answer * n0) / 100, 'Worked the gap out in rupees a unit.', 'Percentages are asked for.'),
        err(late, 'Divided the gains by the figures at the end.', 'A return is measured on what was there at the start.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [a = [], b = []] = rowsOf(q).map((r) => r.slice(1).map((c) => Number(c.replace(/[^\d.]/g, ''))));
    return 100 * ((b[0] as number) / (a[0] as number) - (b[1] as number) / (a[1] as number));
  },
});

const QUARTERS = ['April to June', 'July to September', 'October to December', 'January to March'] as const;
const unevenness = figureTemplate({
  id: 'V27.tracking-error-from-four-quarters',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const index = QUARTERS.map(() => rng.int(-60, 90) / 10);
    const d = QUARTERS.map(() => rng.int(-2, 9) / 10);
    const mean = d.reduce((t, x) => t + x, 0) / 4;
    const squares = d.reduce((t, x) => t + (x - mean) ** 2, 0);
    const sd = Math.sqrt(squares / 4);
    const answer = 2 * sd;
    if (sd < 0.15 || Math.abs(mean) < 0.1 || !whole(mean * 20) || edgy(answer) || index.some((x) => x === 0)) return null;
    const show = (x: number) => `${x < 0 ? '−' : ''}${toDecimals(Math.abs(x), 1)}%`;
    return {
      text: 'The table shows the returns of an index and of the ETF that follows it, in the four quarters of a year. Find the tracking error for the year.',
      tables: [table(['Quarter', 'Index', 'ETF'], QUARTERS.map((q, i) => [q, show(index[i] as number), show(tidy((index[i] as number) - (d[i] as number)))]))],
      conventions: ['The tracking error is the standard deviation of the quarterly differences between index and ETF. For the variance, divide the sum of the squared deviations by 4, the number of quarters, and not by 3. For a year, multiply the standard deviation by the square root of 4. Funds do the same with daily returns.'],
      hints: ['Write down the four differences first. By how much does each one stray from their average?'],
      working: [
        { title: 'Differences', text: `${d.map(show).join(', ')}. Average ${mean < 0 ? '−' : ''}${p2(Math.abs(mean))}%` },
        { title: 'Standard deviation', text: `√(${toDecimals(squares, 4)} ÷ 4) = ${toDecimals(sd, 3)}%` },
        { title: 'For a year', text: `${toDecimals(sd, 3)}% × 2 = ${p2(answer)}%` },
      ],
      explanation: `${p2(answer)}%. An ETF that is behind by the same small step in each quarter has no tracking error at all, only a tracking difference. Uneven gaps come from idle cash, from late changes of the portfolio and from dividends.`,
      answer,
      errors: keyed(rng, [
        err(sd, 'Forgot to turn the quarterly figure into a yearly one.', 'Multiply by the square root of the number of quarters.'),
        err(Math.abs(mean), 'Took the average of the four differences.', 'The average is the steady part of the gap. The error measures how far the gaps stray from it.'),
        err(4 * sd, 'Multiplied by the number of quarters.', 'A standard deviation grows with the square root of time.'),
        err(Math.abs(4 * mean), 'Added up the differences.', 'This is about the tracking difference. The error measures how much the gaps vary.'),
        err(2 * Math.sqrt(d.reduce((t, x) => t + x * x, 0) / 4), 'Did not take off the average difference.', 'A steady gap is no error of tracking. Only the deviations from the average count.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const d = rowsOf(q).map((r) => { const [a = 0, b = 0] = r.slice(1).map((c) => (c.startsWith('−') ? -1 : 1) * Number(c.replace(/[^\d.]/g, ''))); return a - b; });
    // Mean of the squares less the square of the mean, times four quarters.
    const [m, s] = [d.reduce((t, x) => t + x, 0) / 4, d.reduce((t, x) => t + x * x, 0) / 4];
    return Math.sqrt(4 * (s - m * m));
  },
});

// ---------------------------------------------------------------- c6: cash handed on

const yieldNow = figureTemplate({
  id: 'V27.yield-on-the-distributions',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const reit = rng.bool();
    const price = rng.step(200, 480, 10);
    const issue = rng.pick([250, 275, 300]);
    const qs = [0, 1, 2, 3].map(() => rng.int(40, 80) / 10);
    const all = qs.reduce((t, x) => t + x, 0);
    const y = (100 * all) / price;
    if (Math.abs(price - issue) < 30 || y < 5 || y > 13 || edgy(y) || new Set(qs).size < 3) return null;
    return {
      text: `In the last four quarters, ${reit ? pickReit(rng) : pickInvit(rng)} paid its unit holders ${qs.map((x) => `₹ ${p2(x)}`).join(', ')} a unit. The units were first sold at ₹ ${issue}. Today they trade at ₹ ${price}. What is the yield for somebody who buys today, if the payments go on as before?`,
      conventions: ['The yield is the sum of the payments of a year in per cent of the price paid.'],
      hints: ['What does this buyer pay?'],
      working: [
        { title: 'Payments of the year', text: `${qs.map(p2).join(' + ')} = ₹ ${p2(all)}` },
        { title: 'Yield', text: `${p2(all)} ÷ ${price} = ${p2(y)}%` },
      ],
      explanation: `${p2(y)}%. It is not an interest rate. The payments depend on rents, tolls or fees, and a part of them may be a return of the buyer’s own capital.`,
      answer: y,
      errors: keyed(rng, [
        err((100 * all) / issue, 'Used the first price of the unit.', 'Whoever buys today pays the price of today.'),
        err((100 * all) / 4 / price, 'Took the average payment of a quarter.', 'A yearly yield needs all four payments.'),
        err((400 * (qs[3] as number)) / price, 'Multiplied the last payment by four.', 'All four payments are known. Add them up.'),
        err((100 * (all - (qs[0] as number))) / price, 'Left the first payment out.', 'The year has four quarters.'),
        err((100 * all) / (price - all), 'Took the payments off the price first.', 'The buyer pays the full price.'),
      ]),
    };
  }, 100),
  check: (q) => {
    const xs = listOf(q.prompt.text);
    return (100 * xs.slice(0, 4).reduce((t, x) => t + x, 0)) / (xs[5] as number);
  },
});

const chain = figureTemplate({
  id: 'V27.least-payment-through-two-layers',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const reit = rng.bool();
    const n = rng.pick([20, 25, 30, 40, 50]);
    const a = rng.step(200, 600, 10);
    const b = rng.step(100, 400, 10);
    const cost = rng.step(10, 60, 2);
    const k = TRUSTS.handOn / 100;
    const inTrust = k * (a + b) - cost;
    const least = k * inTrust;
    const answer = least / n;
    if (edgy(answer) || !whole(inTrust * 10) || answer > 60) return null;
    const c1 = (x: number) => crore(tidy(x));
    return {
      text: `${reit ? pickReit(rng) : pickInvit(rng)} owns two companies that hold its ${reit ? 'office buildings' : 'roads'} (special purpose vehicles, SPVs) in full. In the year their net distributable cash flows are ${crore(a)} and ${crore(b)}. Each company hands on the least part that the rules ask for. The trust has expenses of its own of ${crore(cost)} and no other income. It also hands on only the least part. How much does a holder get for each unit, if there are ${n} crore units?`,
      conventions: [NOW, `An SPV and the trust each have to distribute at least ${TRUSTS.handOn}% of their net distributable cash flows. For the trust these are here: receipts from the SPVs less its own expenses.`],
      hints: ['The money passes two gates.'],
      working: [
        { title: 'From the SPVs', text: `(${g(a)} + ${g(b)}) × ${TRUSTS.handOn}% = ${c1(k * (a + b))}` },
        { title: 'Cash flow of the trust', text: `${two(k * (a + b))} - ${cost} = ${c1(inTrust)}` },
        { title: 'To the unit holders', text: `${two(inTrust)} × ${TRUSTS.handOn}% = ${c1(least)}, ÷ ${n} crore = ₹ ${p2(answer)}` },
      ],
      explanation: `₹ ${p2(answer)}. Most trusts hand on more than the least part. The rule makes such a unit a source of income: a company may keep its whole profit, but a trust of this kind may not.`,
      answer,
      errors: keyed(rng, [
        err((a + b - cost) * k / n, `Applied the ${TRUSTS.handOn}% only once.`, 'SPV and trust may each keep a part.'),
        err((k * k * (a + b)) / n, 'Forgot the expenses of the trust.', 'They are paid before the trust distributes.'),
        err(inTrust / n, 'Let the trust hand on everything.', 'The least part is asked for in both layers.'),
        err((k * k * (a + b) - cost) / n, 'Took the expenses off at the very end.', 'They lower the cash flow of the trust, of which 90% are handed on.'),
        err((k * (k * a - cost)) / n, 'Left the second company out.', 'Both companies hand cash on.'),
      ]),
    };
  }, 100),
  check: (q) => {
    const [a = NaN, b = NaN, cost = NaN] = listOf(q.prompt.text);
    return ((a + b) * 0.81 - 0.9 * cost) / grab(q, /are (\d+) crore units/);
  },
});

const year = figureTemplate({
  id: 'V27.return-of-a-year-from-a-trust',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const n = rng.step(200, 2000, 100);
    const p0 = rng.step(240, 420, 10);
    const change = rng.pick([-24, -18, -15, -12, 8, 12, 15, 20, 26]);
    const p1 = p0 + change;
    const pay = rng.int(180, 320) / 10;
    const y = (100 * (pay + change)) / p0;
    if (pay + change < 0.015 * p0 || edgy(y)) return null;
    return {
      text: `An investor bought ${units(n)} of ${rng.bool() ? pickReit(rng) : pickInvit(rng)} for ${rupees(n * p0)}. Within the year the trust paid out ₹ ${p2(pay)} a unit. At the end of the year all units are sold at ₹ ${p1}. What is the return of the year?`,
      conventions: ['Leave aside brokerage, tax, and any gain from putting the payments to work during the year.'],
      hints: ['Two things make up the return. One of them can be negative.'],
      working: [
        { title: 'Price paid', text: `${rupees(n * p0)} ÷ ${g(n)} = ₹ ${p0} a unit` },
        { title: 'Payments and change of price', text: `${p2(pay)} ${change < 0 ? '-' : '+'} ${Math.abs(change)} = ₹ ${p2(pay + change)}` },
        { title: 'Return', text: `${p2(pay + change)} ÷ ${p0} = ${p2(y)}%` },
      ],
      explanation: `${p2(y)}%. ${change < 0 ? 'The fall of the price has eaten a part of the payments. A high yield alone does not make a good investment.' : 'Payments and the rise of the price both count.'}`,
      answer: y,
      errors: keyed(rng, [
        err((100 * pay) / p0, 'Counted only the payments.', 'The price of the unit has changed as well.'),
        err((100 * (pay + Math.abs(change) * (change < 0 ? 1 : -1))) / p0, 'Took the change of the price with the wrong sign.', change < 0 ? 'The price has fallen, so the change is a loss.' : 'The price has risen, so the change is a gain.'),
        err((100 * (pay + change)) / p1, 'Divided by the price at the end.', 'The return is measured on the money put in.'),
        err((100 * Math.abs(change)) / p0, 'Counted only the change of the price.', 'The payments belong to the return.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [paid = NaN, pay = NaN, end = NaN] = listOf(q.prompt.text);
    const n = grab(q, /bought ([\d,]+) units/);
    return ((n * (pay + end)) / paid - 1) * 100;
  },
});

// ---------------------------------------------------------------- c7: NAV, debt and price

const navOf = figureTemplate({
  id: 'V27.net-asset-value-of-a-trust-unit',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const [property, cost] = [rng.step(6000, 20_000, 100), 0];
    const book = near((property * rng.pick([0.6, 0.65, 0.7])) / 10) * 10;
    const cash = rng.step(100, 600, 20);
    const debt = rng.step(1200, 5000, 100);
    const other = rng.step(60, 400, 20);
    const n = rng.pick([20, 25, 30, 40, 50]);
    const net = property + cash - debt - other - cost;
    const answer = net / n;
    if (debt > 0.45 * property || answer < 100 || answer > 480 || edgy(answer)) return null;
    return {
      text: `From the papers of ${pickReit(rng)} on 31 March 2027. What is the net asset value of a unit?`,
      tables: [table(['Particulars', 'Amount'], [['Buildings, at cost less depreciation', crore(book)], ['Buildings, as valued by the independent valuer', crore(property)], ['Cash and liquid funds', crore(cash)], ['Loans and bonds issued', crore(debt)], ['Deposits of tenants and other debts', crore(other)], ['Units', `${n} crore`]])],
      conventions: ['The NAV is worked out with the values of the valuer.'],
      hints: ['What does the trust own, and what does it owe?'],
      working: [
        { title: 'Net assets', text: `${g(property)} + ${g(cash)} - ${g(debt)} - ${g(other)} = ${crore(net)}` },
        { title: 'For a unit', text: `${g(net)} ÷ ${n} = ₹ ${two(answer)}` },
      ],
      explanation: `₹ ${two(answer)}. The value rests on an estimate that is made once a year in full and looked through every half-year. The price on the exchange moves every minute, so the two differ most of the time.`,
      answer,
      errors: keyed(rng, [
        err((book + cash - debt - other) / n, 'Used the buildings at cost less depreciation.', 'The NAV rests on the value of the valuer.'),
        err((property + cash) / n, 'Forgot the debts.', 'What the trust owes does not belong to the holders.'),
        err((property + cash - debt) / n, 'Left out deposits of tenants and other debts.', 'They have to be paid back as well.'),
        err((property - debt - other) / n, 'Left out the cash.', 'Cash is an asset too.'),
        err((property + cash + debt - other) / n, 'Added the loans.', 'A loan is a debt. The building bought with it is already in the value.'),
      ]),
    };
  }, 60),
  check: (q) => (val(q, 'Buildings, as valued by the independent valuer') + val(q, 'Cash and liquid funds') - val(q, 'Loans and bonds issued') - val(q, 'Deposits of tenants and other debts')) / val(q, 'Units'),
});

const room = figureTemplate({
  id: 'V27.largest-purchase-paid-by-debt',
  conceptId: 'c7',
  difficulty: 'complex',
  format: CRORE,
  build: patiently((rng) => {
    const reit = rng.bool();
    const cap = (reit ? TRUSTS.reitDebt : 49) / 100;
    const buy = rng.step(200, 2600, 100);
    const total = rng.step(4000, 16_000, 100);
    const net = cap * total - buy;
    const cash = rng.step(50, 400, 10);
    const assets = total - buy;
    const now = net / assets;
    if (!whole(net) || now < 0.27 || now > 0.46 || net + cash > 0.6 * assets) return null;
    const name = reit ? pickReit(rng) : pickInvit(rng);
    return {
      text: `The assets of ${name} are worth ${crore(assets)} without its cash. It has borrowed ${crore(net + cash)} and holds ${crore(cash)} in cash. It wants to buy another ${reit ? 'office park' : 'power line'} and to pay for it by new loans alone. Net borrowings are to stay within ${tidy(cap * 100)}% of the value of the assets after the purchase. What is the highest price that it can pay?`,
      conventions: [NOW, 'Net borrowings are loans less cash. Cash is left out of the value of the assets. The new asset is worth its price.'],
      hints: ['The purchase raises both the debt and the assets.', 'Call the price P and write down the limit after the purchase.'],
      working: [
        { title: 'Net borrowings now', text: `${g(net + cash)} - ${g(cash)} = ${crore(net)}` },
        { title: 'After the purchase', text: `${g(net)} + P = ${tidy(cap)} × (${g(assets)} + P)` },
        { title: 'Price', text: `P = (${whole(cap * assets) ? g(cap * assets) : two(cap * assets)} - ${g(net)}) ÷ ${tidy(1 - cap)} = ${crore(buy)}` },
      ],
      explanation: `${crore(buy)}. The trust then owes ${crore(net + buy)} on assets of ${crore(total)}, which is ${tidy(cap * 100)}%. Above ${TRUSTS.ratingFrom}%, any further loan also needs a credit rating and the approval of the unit holders. ${reit ? 'A REIT may never go beyond 49%.' : 'An InvIT may go up to 70%, but beyond 49% only with the best rating and a record of steady payments.'}`,
      answer: buy,
      errors: keyed(rng, [
        err(cap * assets - net, 'Took the limit on the assets of today.', 'The new asset adds to the assets, so there is more room.'),
        err(cap * assets - net - cash, 'Left the cash out of account.', 'The limit is for borrowings net of cash.'),
        err(cap * assets, 'Forgot the loans that are there already.', 'They use up a part of the limit.'),
        err((cap * assets - net) / cap, `Divided by ${tidy(cap * 100)}%.`, 'Each rupee of new debt uses the limit up by one rupee and widens it by a part only.'),
        err((cap * assets - net - cash) / (1 - cap), 'Counted the loans without taking off the cash.', 'The limit is for borrowings net of cash.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [assets = NaN, debt = NaN, cash = NaN] = listOf(q.prompt.text);
    const cap = (percents(q)[0] as number) / 100;
    return near((cap * assets - debt + cash) / (1 - cap));
  },
});

const implied = figureTemplate({
  id: 'V27.what-the-price-says-about-the-buildings',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const value = rng.step(6000, 18_000, 200);
    const debt = near((value * rng.pick([0.2, 0.25, 0.3, 0.35])) / 50) * 50;
    const n = rng.pick([20, 25, 30, 40]);
    const nav = (value - debt) / n;
    const price = near(nav * rng.pick([0.76, 0.8, 0.84, 0.88, 0.92]));
    const market = price * n + debt;
    const answer = (100 * (value - market)) / value;
    const discount = (100 * (nav - price)) / nav;
    if (!whole(nav * 100) || price < 120 || price > 450 || edgy(answer) || edgy(discount)) return null;
    return {
      text: `${pickReit(rng)} owns office buildings that the valuer puts at ${crore(value)}. It has net debts of ${crore(debt)} and ${n} crore units. A unit trades at ₹ ${price}. Whoever buys all units at this price and takes over the debts gets the buildings. By how much, in per cent, does this price for the buildings lie below the value of the valuer?`,
      conventions: ['The trust has nothing else of worth.'],
      hints: ['What do the buildings cost such a buyer in all?'],
      working: [
        { title: 'Price of all units', text: `${n} crore × ₹ ${price} = ${crore(price * n)}` },
        { title: 'Price of the buildings', text: `${g(price * n)} + ${g(debt)} = ${crore(market)}` },
        { title: 'Below the value', text: `(${g(value)} - ${g(market)}) ÷ ${g(value)} = ${p2(answer)}%` },
      ],
      explanation: `${p2(answer)}%. For the unit alone the discount is ${p2(discount)}%, as the NAV is ₹ ${two(nav)}. Debt makes the difference: the whole gap falls on the smaller part that belongs to the unit holders.`,
      answer,
      errors: keyed(rng, [
        err(discount, 'Compared the unit with its NAV.', 'This is the discount on the part of the holders. The question is about the buildings with their debts.'),
        err((100 * (value - price * n)) / value, 'Forgot that the buyer takes over the debts.', 'The debts are a part of the price of the buildings.'),
        err((100 * (value - market)) / market, 'Divided by the price instead of the value.', 'The value of the valuer is the measure here.'),
        err((100 * debt) / value, 'Took the part of the debt.', 'It says how the buildings are financed, and not what they cost.'),
        err((discount * debt) / value, 'Weighted the discount of the unit with the part of the debt.', 'The discount falls on the part that belongs to the holders, not on the debts.'),
        err((100 * (value - market)) / (value + debt), 'Added the debts to the value of the buildings.', 'The debts are paid out of the same buildings. They do not add to their value.'),
        err((100 * (value - price * n + debt)) / value, 'Took the debts off the price of the units.', 'The buyer has to pay the units and to take over the debts.'),
        err((100 * (nav - price)) / price, 'Divided the gap of one unit by its price.', 'The question is about the buildings, measured by the value of the valuer.'),
      ]),
    };
  }, 100),
  check: (q) => {
    const [value = NaN, debt = NaN, price = NaN] = listOf(q.prompt.text);
    return 100 * (1 - (grab(q, /and (\d+) crore units/) * price + debt) / value);
  },
});

// ---------------------------------------------------------------- c4: what a trust may hold

const building = figureTemplate({
  id: 'V27.how-much-may-be-under-construction',
  conceptId: 'c4',
  difficulty: 'complex',
  format: CRORE,
  build: patiently((rng) => {
    const other = (100 - TRUSTS.completed) / 100;
    const buy = rng.step(200, 2400, 50);
    const total = rng.step(5000, 18_000, 100);
    const have = tidy(other * total - buy);
    const site = near(have * rng.pick([0.4, 0.5, 0.6]) / 10) * 10;
    const paper = have - site;
    const done = total - buy - have;
    if (!whole(have) || have < 200 || paper < 60 || done <= 0) return null;
    const today = done + have;
    return {
      text: `${pickReit(rng)} owns completed and let buildings worth ${crore(done)}, a building under construction worth ${crore(site)}, and Government securities worth ${crore(paper)}. It wants to put more money into buildings under construction and raises it by selling new units. Up to which sum may it do so?`,
      conventions: [NOW, `At least ${TRUSTS.completed}% of the value of the assets of a REIT must lie in completed properties that earn rent or income.`],
      hints: ['Which of the present assets count within the other 20%?', 'The new building makes the whole larger.'],
      working: [
        { title: 'Outside the 80% today', text: `${g(site)} + ${g(paper)} = ${crore(have)}` },
        { title: 'Largest total', text: `${crore(done)} ÷ ${TRUSTS.completed}% = ${crore(total)}` },
        { title: 'Room', text: `${g(total)} - ${g(today)} = ${crore(buy)}` },
      ],
      explanation: `${crore(buy)}. The let buildings must make up at least four-fifths of the whole. The rule keeps a REIT what it is meant to be: a source of rent, and not a builder with an open end.`,
      answer: buy,
      errors: keyed(rng, [
        err(other * today - have, 'Took the 20% on the assets of today.', 'New money makes the whole larger, so there is a little more room.'),
        err(tidy(total - today + paper), 'Forgot the Government securities.', 'They are no completed properties, so they use up a part of the 20%.'),
        err(other * today, 'Forgot what lies outside the 80% already.', 'The building site and the securities count.'),
        err(other * done, 'Took a fifth of the let buildings.', 'The rule asks for four-fifths of the whole.'),
        err(have + buy, 'Took all that may lie outside the 80%.', 'A part of it is there already.'),
      ]),
    };
  }, 100),
  check: (q) => {
    const [done = NaN, site = NaN, paper = NaN] = listOf(q.prompt.text);
    return near(done / 0.8 - done - site - paper);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [gap, yieldNow, cashPart, lag, chain, year, navOf, dealer, unevenness, room, implied, building].map(twoMarks);
