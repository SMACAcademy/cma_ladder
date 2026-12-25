/** V26 templates: following an index (c4), costs and turnover (c5), valuing securities (c6), the manager and the holder (c7). */
import { breakEvenAssets, expectedLag, fairValue, turnover, yearlyTrackingError } from '@/engine/investment/schemes';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import { PAISE, PERCENT, amounts, at, dec, err, figures, grab, inRow, keyed, p2, paise, percents, pickFund, readSigned, rupees, twoMarks, unitsText, type OptionFormat } from './V25.shared';

const lakh = (x: number): string => unitsText(x, 2);
const POINTS: OptionFormat = { dp: 2, text: (n) => `${dec(n)} points`, roundingNote: 'Percentage points in the options are rounded to two decimal places.' };
const CRORE: OptionFormat = { dp: 0, text: (n) => `₹ ${Math.round(n).toLocaleString('en-IN')} crore`, roundingNote: 'Amounts are rounded to the nearest crore.' };
const LAKHS: OptionFormat = { dp: 2, text: (n) => `₹ ${lakh(n)} lakh`, roundingNote: 'Amounts are rounded to two decimal places.' };
const TIMES: OptionFormat = { dp: 2, text: (n) => `${dec(n)} times`, roundingNote: 'Ratios are rounded to two decimal places.' };

// ---------------------------------------------------------------- c4

const monthly = figures({
  id: 'V26.yearly-tracking-error-from-short-periods',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [word, per] = rng.pick([['monthly', 12], ['weekly', 52], ['daily', 250]] as const);
    const target = rng.int(20, 190) / 100;
    const dp = per === 12 ? 2 : 3;
    const s = roundTo(target / Math.sqrt(per), dp);
    const m = roundTo(rng.pick([0.02, 0.03, 0.04, 0.05]) * (12 / per), 3);
    const answer = yearlyTrackingError([s, -s], per, false);
    if (s <= 0) return null;
    return {
      text: `Over three years the ${word} returns of an index fund lay ${dec(m, 3)}% below those of its index on average. The standard deviation of these ${word} differences was ${dec(s, dp)}%. What is the tracking error for one year?`,
      conventions: [`A year has ${per} ${per === 12 ? 'months' : per === 52 ? 'weeks' : 'trading days'}. Take the differences as independent of each other.`],
      hints: ['Variances add up over time, not standard deviations.'],
      working: [{ title: 'Tracking error', text: `${dec(s, dp)}% × √${per} = ${p2(answer)}` }],
      explanation: 'The average lag is the tracking difference. The tracking error tells how much the lag jumps about, whatever its average is.',
      answer,
      errors: keyed(rng, [
        err(s * per, `Multiplied by ${per}.`, 'This is right for the average lag. A standard deviation grows with the square root of time.'),
        err(m * per, 'Gave the average lag for one year.', 'This is the tracking difference, not the tracking error.'),
        err((s + m) * Math.sqrt(per), 'Added the average lag.', 'A constant lag does not make the differences scatter.'),
        err(s, 'Left the figure as it was.', `It holds for one ${per === 12 ? 'month' : per === 52 ? 'week' : 'day'}.`),
      ], 2),
    };
  },
  check(q) {
    const s = grab(q, /differences was ([\d.]+)%/);
    const n = Number(/year has (\d+)/.exec(q.conventions[0] ?? '')?.[1]);
    return Math.sqrt(s * s * n);
  },
});

const lag = figures({
  id: 'V26.lag-that-costs-and-cash-do-not-explain',
  conceptId: 'c4',
  difficulty: 'complex',
  format: POINTS,
  build(rng) {
    const index = rng.int(100, 190) / 10;
    const cost = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
    const cash = rng.pick([1, 1.5, 2, 2.5, 3, 4]);
    const rate = rng.pick([5, 5.5, 6, 6.5]);
    const known = expectedLag(index, cost, cash, rate);
    const rest = rng.int(8, 45) / 100;
    const fund = roundTo(index - known - rest, 2);
    const answer = index - fund - known;
    return {
      text: `An index fund earned ${dec(fund)}% in a year in which its total return index made ${dec(index)}%. Its expense ratio is ${dec(cost)}%. On average ${dec(cash, 1)}% of its money lay in cash and earned ${dec(rate, 1)}%. How many percentage points of the lag are left that neither expenses nor cash explain?`,
      conventions: ['The rest of the money followed the index. Take all parts as simple sums.'],
      hints: ['What does cash cost: the whole return of the index, or only a part of it?', 'Lag = expenses + cash part × (index − rate on cash) + the rest.'],
      working: [
        { title: 'Lag', text: `${dec(index)} − ${dec(fund)} = ${dec(index - fund)} points` },
        { title: 'Cash', text: `${dec(cash, 1)}% × (${dec(index)} − ${dec(rate, 1)}) = ${dec((cash / 100) * (index - rate), 3)} points` },
        { title: 'Left', text: `${dec(index - fund)} − ${dec(cost)} − ${dec((cash / 100) * (index - rate), 3)} = ${dec(answer)} points` },
      ],
      explanation: 'What is left comes from dealing costs, from purchases on the wrong day, or from weights that differ from the index. The trustees should ask about it.',
      answer,
      errors: keyed(rng, [
        err(index - fund - cost - (cash / 100) * index, 'Let the cash earn nothing.', `It earned ${dec(rate, 1)}%, so it cost only the gap to the index.`),
        err(index - fund - cost, 'Left the cash out.', 'In a year of high returns even a little cash costs something.'),
        err(index - fund - (cash / 100) * (index - rate), 'Left the expenses out.', 'They are taken from the assets every day.'),
        err(index - fund, 'Gave the whole lag.', 'Expenses and cash explain a part of it.'),
        err(index - fund - cost - (cash / 100) * rate, 'Took off what the cash earned.', 'What it cost is the gap between the index and this rate.'),
      ], 2),
    };
  },
  check(q) {
    const [fund, index, cost, cash, rate] = percents(q) as [number, number, number, number, number];
    // Return the fund should have had, less the one it had.
    return ((100 - cash) * index + cash * rate) / 100 - cost - fund;
  },
});

// ---------------------------------------------------------------- c5

const turns = figures({
  id: 'V26.portfolio-turnover-of-a-year',
  conceptId: 'c5',
  difficulty: 'easy',
  format: TIMES,
  build(rng) {
    const [open, close] = [rng.int(20, 90) * 10, rng.int(20, 90) * 10];
    const mean = (open + close) / 2;
    const [bought, sold] = [Math.round(mean * rng.int(30, 160) / 100), Math.round(mean * rng.int(30, 160) / 100)];
    if (Math.abs(bought - sold) < 0.12 * mean || Math.abs(open - close) < 0.1 * mean) return null;
    const answer = turnover(bought, sold, mean);
    const less = Math.min(bought, sold);
    return {
      text: `${pickFund(rng)} had average net assets of ₹ ${lakh(open)} crore in the first half of a year and of ₹ ${lakh(close)} crore in the second. In this year it bought shares for ₹ ${lakh(bought)} crore and sold shares for ₹ ${lakh(sold)} crore. What is its portfolio turnover ratio?`,
      conventions: ['Take the smaller of purchases and sales, on the average net assets of the year.'],
      hints: ['Why the smaller one? The rest was new money that had to be invested, or money paid to leavers.'],
      working: [
        { title: 'Average net assets', text: `(${lakh(open)} + ${lakh(close)}) ÷ 2 = ₹ ${lakh(mean)} crore` },
        { title: 'Turnover', text: `${lakh(less)} ÷ ${lakh(mean)} = ${dec(answer)} times` },
      ],
      explanation: `The average holding was kept for about ${dec(12 / answer, 0)} months. Much trading costs money that the expense ratio does not show in full.`,
      answer,
      errors: keyed(rng, [
        err(Math.max(bought, sold) / mean, 'Took the larger of the two sums.', 'It also holds deals that only invest new money or pay leavers.'),
        err((bought + sold) / 2 / mean, 'Took the average of purchases and sales.', 'By the rule given, the smaller sum counts.'),
        err((bought + sold) / mean, 'Added purchases and sales.', 'A share that is replaced by another would count twice.'),
        err(less / close, 'Took the assets of the second half only.', 'The question asks for the average of the year.'),
        err(less / open, 'Took the assets of the first half only.', 'The question asks for the average of the year.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b, c, d] = amounts(q) as [number, number, number, number];
    return (c + d - Math.abs(c - d)) / (a + b);
  },
});

const dearer = figures({
  id: 'V26.costs-of-trading-behind-the-return',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const gross = rng.int(120, 180) / 10;
    const e = rng.pick([0.8, 1, 1.2, 1.5, 1.8]);
    const t = rng.int(4, 24) / 10;
    const deal = rng.pick([0.2, 0.25, 0.3, 0.35, 0.4]);
    const answer = gross - e - 2 * t * deal;
    return {
      text: `The shares picked by ${pickFund(rng)} would have earned ${dec(gross, 1)}% this year without any costs. The expense ratio is ${dec(e, 1)}%. The whole portfolio was replaced ${dec(t, 1)} times. Each sale and each purchase costs ${dec(deal)}% of its amount, and this is not part of the expense ratio here. What is left for the holders?`,
      conventions: ['Reckon all rates on average net assets, as simple sums.'],
      hints: ['Whoever replaces a share deals twice.'],
      working: [
        { title: 'Costs of dealing', text: `2 × ${dec(t, 1)} × ${dec(deal)}% = ${p2(2 * t * deal)}` },
        { title: 'Left', text: `${dec(gross, 1)}% − ${dec(e, 1)}% − ${p2(2 * t * deal)} = ${p2(answer)}` },
      ],
      explanation: 'Two schemes with the same expense ratio can cost quite different sums. Turnover shows where to look.',
      answer,
      errors: keyed(rng, [
        err(gross - e - t * deal, 'Counted only one deal for each replacement.', 'The old share is sold and the new one is bought.'),
        err(gross - e, 'Left the costs of dealing out.', 'They lower the NAV, although the expense ratio does not show them here.'),
        err(gross - e - 2 * deal, 'Left the turnover out.', `The portfolio was replaced ${dec(t, 1)} times.`),
        err(gross - e - 4 * t * deal, 'Counted four deals for each replacement.', 'There is one sale and one purchase.'),
        err(gross - 2 * t * deal, 'Left the expense ratio out.', 'It is taken from the assets as well.'),
      ], 2),
    };
  },
  check(q) {
    const [gross, e, deal] = percents(q) as [number, number, number];
    return gross - (e + grab(q, /replaced ([\d.]+) times/) * (deal + deal));
  },
});

const equal = figures({
  id: 'V26.expense-ratio-that-makes-two-schemes-equal',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const years = rng.pick([3, 4, 5]);
    const g = rng.int(11, 16);
    const e = rng.pick([0.4, 0.5, 0.6, 0.8]);
    const more = rng.pick([0.5, 0.8, 1, 1.2, 1.5]);
    const sum = 100_000;
    const end = roundTo(sum * (1 + (g - e) / 100) ** years, 0);
    const net = ((end / sum) ** (1 / years) - 1) * 100;
    const answer = g + more - net;
    return {
      text: `Scheme A turned ${rupees(sum)} into ${rupees(end)} in ${years} years. The portfolio of scheme B is expected to earn ${dec(g + more, 1)}% a year before expenses. Which expense ratio may B have at most, so that a holder does as well as with A?`,
      conventions: ['A holder’s rate = rate of the portfolio − expense ratio. Rates are compound yearly rates.', 'The growth of A is after its expenses and will go on.'],
      hints: ['Which yearly rate did a holder of A get?'],
      working: [
        { title: 'Holder of A', text: `(${dec(end / sum, 5)})^(1/${years}) − 1 = ${p2(net)}` },
        { title: 'Room for expenses in B', text: `${dec(g + more, 1)}% − ${p2(net)} = ${p2(answer)}` },
      ],
      explanation: 'A dearer scheme may be the better one, but only if it earns its price. That it will do so is a guess, while the expenses are certain.',
      answer,
      errors: keyed(rng, [
        err(Math.abs(g + more - (end / sum - 1) * 100 / years), 'Divided the whole gain of A by the years.', 'Its yearly rate is compound and so lower than that.'),
        err(more, 'Took the expenses of A for nil.', 'The growth of A is the one after its expenses.'),
        err(answer + e, 'Allowed for the expenses of A once more.', 'Its growth is already the one after expenses.'),
        err(answer / years, 'Divided by the years.', 'The room of a year has been found already.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = amounts(q) as [number, number];
    return (percents(q)[0] as number) + 100 - 100 * Math.exp(Math.log(b / a) / grab(q, /in (\d) years/));
  },
});

// ---------------------------------------------------------------- c6

const untraded = figures({
  id: 'V26.fair-value-of-a-share-without-trades',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const shares = rng.int(4, 20) * 5;
    const capital = shares * 10;
    const reserves = rng.int(10, 90) * 10;
    const [reval, loss] = [rng.int(2, 9) * 10, rng.int(1, 6) * 10];
    const eps = rng.int(20, 120) / 10;
    const pe = rng.pick([12, 16, 18, 20, 24, 28]);
    const worth = (capital + reserves - reval - loss) / shares;
    if (reserves <= reval + 20 || eps > 0.45 * worth || eps < 0.06 * worth) return null;
    const answer = fairValue(worth, eps, pe);
    const earn = eps * pe * 0.25;
    return {
      text: `${pickFund(rng)} holds shares of a listed company for which there has been no trade on any exchange for six weeks. The table is taken from its latest balance sheet. Earnings per share are ${paise(eps)}, and shares of its industry trade at ${pe} times earnings. At which fair value do the shares enter the NAV?`,
      tables: [{ head: ['Item', '₹ lakh'], rows: [['Share capital, shares of ₹ 10', lakh(capital)], ['Reserves, all', lakh(reserves)], ['Revaluation reserve within them', String(reval)], ['Debit balance of profit and loss', String(loss)]] }],
      conventions: ['Rule for such shares: the average of net worth per share and of earnings valued at a quarter of the P/E of the industry, less 10%. A revaluation reserve is not part of net worth.'],
      hints: ['Find net worth for one share first. What must be left out of it?', 'Two values, their average, then 10% off.'],
      working: [
        { title: 'Net worth per share', text: `(${lakh(capital)} + ${lakh(reserves)} − ${reval} − ${loss}) ÷ ${shares} lakh shares = ${paise(worth)}` },
        { title: 'Value by earnings', text: `${dec(eps)} × ${pe} × 25% = ${paise(earn)}` },
        { title: 'Fair value', text: `(${dec(worth)} + ${dec(earn)}) ÷ 2 × 90% = ${paise(answer)}` },
      ],
      explanation: 'Nobody can sell such a share quickly. The low multiple and the 10% off keep the NAV on the careful side.',
      answer,
      errors: keyed(rng, [
        err(answer / 0.9, 'Left out the 10% off.', 'It allows for the trouble of selling a share that hardly trades.'),
        err(((worth + eps * pe) / 2) * 0.9, 'Took the full P/E of the industry.', 'The rule takes a quarter of it.'),
        err(((worth + reval / shares + earn) / 2) * 0.9, 'Left the revaluation reserve in the net worth.', 'It is a gain on paper and does not count.'),
        err(((worth + loss / shares + earn) / 2) * 0.9, 'Overlooked the debit balance.', 'Losses carried forward lower the net worth.'),
        err(worth * 0.9, 'Took the net worth only.', 'The rule averages it with the value by earnings.'),
        err((worth + earn) * 0.9, 'Forgot to halve the sum.', 'An average of two values is half of their sum.'),
      ], 3),
    };
  },
  check(q) {
    const capital = inRow(q, /^Share capital/);
    const net = capital + inRow(q, 'Reserves, all') - inRow(q, /^Revaluation/) - inRow(q, /^Debit/);
    return 0.45 * ((net / capital) * 10 + (amounts(q)[0] as number) * grab(q, /trade at (\d+) times/) * 0.25);
  },
});

const agencies = figures({
  id: 'V26.bond-by-the-prices-of-two-agencies',
  conceptId: 'c6',
  difficulty: 'easy',
  format: LAKHS,
  build(rng) {
    const face = rng.int(4, 30) * 50;
    const a = rng.int(9200, 10600) / 100;
    const second = roundTo(a + rng.pick([-1.2, -0.8, -0.6, 0.6, 0.8, 1.2]), 2);
    const cost = rng.pick([97.5, 98, 101, 102.5, 103]);
    const answer = (face * (a + second)) / 200;
    if (Math.abs((a + second) / 2 - cost) < 0.8 || Math.abs((a + second) / 2 - 100) < 0.8) return null;
    return {
      text: `${pickFund(rng)} holds bonds with a face value of ₹ ${lakh(face)} lakh, bought at ₹ ${dec(cost)} for each ₹ 100. One valuation agency puts them at ₹ ${dec(a)} today and the other at ₹ ${dec(second)}, both for each ₹ 100 and without interest due. At which sum do they enter the NAV, before the interest that is due?`,
      hints: ['Bonds are valued at the average of the prices given by the agencies.'],
      working: [
        { title: 'Average price', text: `(${dec(a)} + ${dec(second)}) ÷ 2 = ₹ ${dec((a + second) / 2, 3)}` },
        { title: 'Worth', text: `${lakh(face)} × ${dec((a + second) / 2, 3)} ÷ 100 = ₹ ${lakh(answer)} lakh` },
      ],
      explanation: 'Many bonds hardly trade. Prices from two agencies keep the manager from choosing a value that flatters the scheme.',
      answer,
      errors: keyed(rng, [
        err((face * cost) / 100, 'Took the cost.', 'What was paid once says nothing about the worth of today.'),
        err(face, 'Took the face value.', 'It is paid only at the end, and yields have moved.'),
        err((face * Math.max(a, second)) / 100, 'Took the higher of the two prices.', 'The average counts. The manager may not choose.'),
        err((face * Math.min(a, second)) / 100, 'Took the lower of the two prices.', 'Care is no reason to leave the rule: the average counts.'),
      ], 2),
    };
  },
  check(q) {
    const v = amounts(q);
    return ((v[0] as number) / 100) * (((v[3] as number) + (v[4] as number)) / 2);
  },
});

const mixed = figures({
  id: 'V26.three-shares-valued-by-their-trades',
  conceptId: 'c6',
  difficulty: 'complex',
  format: LAKHS,
  build(rng) {
    const n = [rng.int(4, 20), rng.int(4, 20), rng.int(4, 20)];
    const nse = rng.int(80, 400);
    const bse = nse + rng.pick([-6, -4, 4, 6]);
    const old = rng.int(60, 300);
    const days = rng.int(4, 24);
    const stale = rng.int(90, 260);
    const gone = rng.int(40, 90);
    const fair = roundTo(stale * rng.pick([0.4, 0.5, 0.55, 0.6]), 2);
    const answer = at(n, 0) * nse + at(n, 1) * old + at(n, 2) * fair;
    return {
      text: `Value three holdings of ${pickFund(rng)} for the NAV of today. The scheme has chosen exchange N as its principal exchange. For share Z a careful working by net worth and earnings gives a fair value of ${paise(fair)}, all deductions made.`,
      tables: [{
        head: ['Share', 'Number (lakh)', 'Last price on N (₹)', 'Last price on B (₹)', 'Day of the last trade'],
        rows: [['X', String(at(n, 0)), dec(nse), dec(bse), 'today, on both'], ['Y', String(at(n, 1)), dec(old), 'never traded there', `${days} days ago`], ['Z', String(at(n, 2)), dec(stale), 'never traded there', `${gone} days ago`]],
      }],
      conventions: ['A last price may be used for 30 calendar days. After that a share counts as not traded.'],
      hints: ['Ask for each share: is there a price, on which exchange, and how old is it?'],
      working: [
        { title: 'X', text: `price of the principal exchange: ${at(n, 0)} × ${dec(nse)} = ₹ ${lakh(at(n, 0) * nse)} lakh` },
        { title: 'Y', text: `last price, ${days} days old: ${at(n, 1)} × ${dec(old)} = ₹ ${lakh(at(n, 1) * old)} lakh` },
        { title: 'Z', text: `${gone} days without a trade, so the fair value: ${at(n, 2)} × ${dec(fair)} = ₹ ${lakh(at(n, 2) * fair)} lakh` },
        { title: 'Together', text: `₹ ${lakh(answer)} lakh` },
      ],
      explanation: 'A price is the best measure as long as it is fresh. Once it is too old, a value has to be worked out with care.',
      answer,
      errors: keyed(rng, [
        err(answer + at(n, 2) * (stale - fair), 'Used the last price of Z.', `It is ${gone} days old, and 30 days is the limit.`),
        err(at(n, 0) * nse + at(n, 2) * fair, 'Valued Y at nil.', `Its last price is only ${days} days old and may be used.`),
        err(answer + at(n, 0) * (bse - nse), 'Took the price of exchange B for X.', 'The scheme has chosen N as its principal exchange and has to stay with it.'),
        err(at(n, 0) * nse + at(n, 1) * old, 'Valued Z at nil.', 'It has a fair value, though nobody has traded it for a while.'),
        err(answer + (at(n, 0) * (bse - nse)) / 2 + at(n, 2) * (stale - fair), 'Averaged both exchanges for X and used the last price of Z.', 'One exchange is chosen, and an old price does not count.'),
      ], 2),
    };
  },
  check(q) {
    const r = (q.prompt.tables?.[0]?.rows ?? []).map((x) => x.map(readSigned));
    return at(r[0] ?? [], 1) * at(r[0] ?? [], 2) + at(r[1] ?? [], 1) * at(r[1] ?? [], 2) + at(r[2] ?? [], 1) * (amounts(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c7

const even = figures({
  id: 'V26.assets-at-which-the-manager-breaks-even',
  conceptId: 'c7',
  difficulty: 'medium',
  format: CRORE,
  build(rng) {
    const fee = rng.pick([0.6, 0.75, 0.8, 0.9, 1]);
    const own = rng.pick([0.1, 0.15, 0.2, 0.25]);
    const fixed = rng.int(8, 60) / 4;
    const want = rng.int(4, 24) / 4;
    const answer = breakEvenAssets(fixed + want, fee, own);
    if (want / fixed > 0.7) return null;
    return {
      text: `An asset management company earns a fee of ${dec(fee)}% of the average net assets of a scheme. Work that grows with the assets costs it ${dec(own)}% of them. Staff, research and offices for the scheme cost ₹ ${dec(fixed)} crore a year, whatever its size. From which average net assets on does the scheme leave the company a profit of ₹ ${dec(want)} crore?`,
      hints: ['How much of each ₹ 100 of net assets is left for fixed costs and profit?'],
      working: [
        { title: 'Left from the fee', text: `${dec(fee)}% − ${dec(own)}% = ${dec(fee - own)}% of net assets` },
        { title: 'Net assets', text: `(${dec(fixed)} + ${dec(want)}) ÷ ${dec(fee - own)}% = ₹ ${Math.round(answer).toLocaleString('en-IN')} crore` },
      ],
      explanation: 'The company earns by size, and the holder earns by return. The two go together only as long as growth does not harm the return.',
      answer,
      errors: keyed(rng, [
        err(breakEvenAssets(fixed, fee, own), 'Left the profit out.', 'This only covers the costs.'),
        err(breakEvenAssets(fixed + want, fee), 'Left out the costs that grow with the assets.', `Of each ${dec(fee)}% the company keeps only ${dec(fee - own)}%.`),
        err(breakEvenAssets(fixed + want, fee + own), 'Added both rates.', 'One of them is earned and the other is spent.'),
        err(breakEvenAssets(fixed + want, fee, 2 * own), 'Took the growing costs off twice.', 'They are spent once.'),
        err(breakEvenAssets(fixed + 2 * want, fee, own), 'Counted the profit twice.', 'Fixed costs and profit are needed once each.'),
        err(breakEvenAssets(want, fee, own), 'Left the fixed costs out.', 'They have to be earned before there is a profit.'),
      ], 2),
    };
  },
  check(q) {
    const [fee, own] = percents(q) as [number, number];
    const [fixed, want] = amounts(q) as [number, number];
    return ((fixed + want) * 100) / (fee - own);
  },
});

const income = figures({
  id: 'V26.fee-after-a-fall-and-withdrawals',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const assets = rng.int(8, 60) * 50;
    const f = rng.pick([10, 12, 15, 20]);
    const out = rng.pick([5, 8, 10, 15]);
    const fee = rng.pick([0.7, 0.8, 0.9, 1]);
    const spend = roundTo(((assets * fee) / 100) * rng.pick([0.5, 0.6, 0.65, 0.7]), 2);
    const before = (assets * fee) / 100 - spend;
    const now = assets * (1 - f / 100) * (1 - out / 100);
    const after = (now * fee) / 100 - spend;
    const answer = (1 - after / before) * 100;
    if (after < 0.05 * before || Math.abs(roundTo((now * fee) / 100, 4) - (now * fee) / 100) > 1e-9) return null;
    return {
      text: `A scheme has net assets of ₹ ${lakh(assets)} crore. Its manager gets ${dec(fee, 1)}% of them a year and spends ₹ ${dec(spend)} crore a year, which cannot be cut. Prices fall by ${f}%, and then holders withdraw ${out}% of what is left. By how many per cent does the manager’s yearly profit on this scheme fall?`,
      conventions: ['Compare a full year before with a full year after the fall.'],
      hints: ['Find the profit before and after. The costs stay as they are.'],
      working: [
        { title: 'Before', text: `${lakh(assets)} × ${dec(fee, 1)}% − ${dec(spend)} = ₹ ${dec(before, 3)} crore` },
        { title: 'Net assets after', text: `${lakh(assets)} × ${dec(1 - f / 100)} × ${dec(1 - out / 100)} = ₹ ${lakh(now)} crore` },
        { title: 'After', text: `${lakh(now)} × ${dec(fee, 1)}% − ${dec(spend)} = ₹ ${dec(after, 3)} crore` },
        { title: 'Fall', text: `1 − ${dec(after, 3)} ÷ ${dec(before, 3)} = ${p2(answer)}` },
      ],
      explanation: `The holders have lost ${f}%, but the profit of the manager falls far more. This is why managers dread withdrawals and may be tempted to please holders in the short run.`,
      answer,
      errors: keyed(rng, [
        err((1 - now / assets) * 100, 'Gave the fall of net assets.', 'The costs do not fall with the assets, so the profit falls faster.'),
        err(((1 - ((assets * (1 - f / 100) * fee) / 100 - spend) / before) * 100), 'Left the withdrawals out.', 'They lower the net assets as well.'),
        err((1 - ((assets * (1 - (f + out) / 100) * fee) / 100 - spend) / before) * 100, 'Added the two rates.', 'The withdrawals are taken from what the fall has left.'),
        err(f + out, 'Added the two rates and took this for the fall of the profit.', 'The profit falls faster than the assets, as the costs stay.'),
      ], 2),
    };
  },
  check(q) {
    const [assets, spend] = amounts(q) as [number, number];
    const [fee, f, out] = percents(q) as [number, number, number];
    const lost = (assets * fee) / 100 - (((assets * (100 - f)) / 100) * (100 - out) * fee) / 10_000;
    return (lost / ((assets * fee) / 100 - spend)) * 100;
  },
});

export const costTemplates: Template[] = [monthly, lag, turns, dearer, equal, untraded, agencies, mixed, even, income].map((t) => twoMarks(t as Template));
