/** R12 figure templates: the cost of foreign loans in rupees, limits, loan papers, convertible bonds and depository receipts. Money in millions of dollars and crores of rupees: a million dollars at ₹ 90 is ₹ 9 crore. */
import { table } from '@/content/rich';
import { BORROWING, INVESTMENT } from '@/content/R/R12.rules';
import { allInCost, averageLife, breakEvenRate, evenRepayment, newShareCost, receiptIssue } from '@/engine/markets/foreignFunds';
import { formatRupees as r } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import {
  CENTS, CRORE, DOLLARS, MILLIONS, PAISE, PERCENT, RECEIPTS, SHARES, WHOLE_MILLIONS, YEARS, clear, computedTextTemplate, dollarsOf, err, figureTemplate, grab, keyed, patiently, percents, pickFirm, rowsOf, rupeesOf, tidy, twoMarks, usd,
} from './R12.shared';

const two = (x: number) => toDecimals(x, 2);
const p1 = (x: number) => `${tidy(x)}%`;
const CRORES = 'One crore is ten million, so $ 1 million at ₹ 90 is ₹ 9 crore.';

// ---------------------------------------------------------------- c3: cost in rupees

const oneYear = figureTemplate({
  id: 'R12.cost-with-a-dearer-dollar',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const i = rng.pick([4.5, 5, 5.5, 6, 6.5, 7, 7.5]);
    const falls = rng.bool(0.35); // the dollar gets cheaper, so the rupee gains
    const d = falls ? -rng.pick([1, 1.5, 2, 2.5, 3]) : rng.pick([2, 2.5, 3, 3.5, 4, 5]);
    const answer = tidy(((1 + i / 100) * (1 + d / 100) - 1) * 100);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} borrows dollars for one year at ${p1(i)} to pay for ${f.plan}. Interest and loan are paid at the end of the year. By then the dollar is expected to cost ${p1(Math.abs(d))} ${falls ? 'fewer' : 'more'} rupees than today. What does the loan cost in rupees, in percent for the year?`,
      hints: ['Follow ₹ 100 of the loan. What grows it first, and what second?'],
      working: [{ title: 'Cost', text: `${toDecimals(1 + i / 100, 3)} × ${toDecimals(1 + d / 100, 3)} − 1 = ${two(answer)}%` }],
      explanation: `${two(answer)}%. The ${falls ? 'cheaper dollar lowers' : 'dearer dollar raises'} the loan and the interest alike, so the two rates are multiplied. The rate in the foreign contract is only a part of the cost.`,
      answer,
      errors: keyed(rng, [
        err(i + d, falls ? 'Took one rate from the other.' : 'Added the two rates.', 'The interest too has to be bought at the new rate.'),
        err(i, 'Left out the exchange rate.', 'The debt is in dollars, and the firm pays with rupees.'),
        err(i + (i * d) / 100, 'Changed only the interest.', 'The loan itself is paid back at the new rate as well.'),
        err(((1 + i / 100) * (1 + d / 100) ** 2 - 1) * 100, 'Counted the change of the dollar twice.', 'Loan and interest are both paid once, at the new rate.'),
        falls
          ? err(((1 + i / 100) * (1 - d / 100) - 1) * 100, 'Took the dollar for dearer.', 'The dollar costs fewer rupees, so the debt becomes lighter.')
          : err(i * d, 'Multiplied the two percentages.', 'Multiply 1 plus each rate, and take 1 off at the end.'),
      ], 5),
    };
  }, 30),
  check: (q) => { const [i = NaN, size = NaN] = percents(q); const d = q.prompt.text.includes('fewer rupees') ? -size : size; return i + d + (i * d) / 100; },
});

const payment = figureTemplate({
  id: 'R12.rupees-for-a-yearly-payment',
  conceptId: 'c3',
  difficulty: 'easy',
  format: CRORE,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const years = rng.pick([3, 4, 5]);
    const loan = years * rng.int(2, 9);
    const i = rng.pick([5, 6, 7, 8]);
    const start = rng.int(86, 92);
    const later = start + rng.int(2, 5);
    const pay = tidy(evenRepayment(loan, i, years)[1] as number);
    const answer = tidy((pay * later) / 10);
    const interest = tidy(((loan - loan / years) * i) / 100);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} has borrowed $ ${loan} million for ${f.plan} at ${i}% a year. It repays the loan in ${years} equal parts at the end of each year, with interest on what was owed during the year. A dollar cost ₹ ${start} when the loan was taken and costs ₹ ${later} at the end of the second year. How many rupees does the firm pay at the end of the second year?`,
      conventions: [CRORES],
      hints: ['How much of the loan was still owed during the second year?'],
      working: [
        { title: 'Part of the loan', text: `${loan} ÷ ${years} = $ ${tidy(loan / years)} million` },
        { title: 'Interest', text: `(${loan} − ${tidy(loan / years)}) × ${i}% = $ ${interest} million` },
        { title: 'In rupees', text: `(${tidy(loan / years)} + ${interest}) × ${later} ÷ 10 = ${CRORE.text(answer)}` },
      ],
      explanation: `${CRORE.text(answer)}. Each payment is bought at the rate of its own day. The rate on the day of the loan tells only how many rupees came in.`,
      answer,
      errors: keyed(rng, [
        err((pay * start) / 10, 'Used the rate on the day of the loan.', 'The dollars are bought when they are paid.'),
        err(((loan / years + (loan * i) / 100) * later) / 10, 'Took interest on the whole loan.', 'One part has been repaid at the end of the first year.'),
        err(((loan / years) * later) / 10, 'Left out the interest.', 'It is due together with the part of the loan.'),
        err((interest * later) / 10, 'Paid the interest only.', 'A part of the loan is due as well.'),
        err((((2 * loan) / years + interest) * later) / 10, 'Repaid two parts of the loan.', 'The first part was paid a year ago.'),
      ], 5),
    };
  }, 30),
  check: (q) => {
    const [loan = NaN] = dollarsOf(q);
    const n = grab(q, /in (\d+) equal parts/);
    const later = rupeesOf(q).at(-1) as number;
    return (((loan * (100 + (n - 1) * (percents(q)[0] as number))) / n / 100) * later) / 10;
  },
});

const withFee = figureTemplate({
  id: 'R12.all-in-cost-with-a-fee',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const i = rng.pick([4.5, 5, 5.5, 6, 6.5]);
    const fee = rng.pick([0.5, 1, 1.5, 2]);
    const s = rng.int(84, 94);
    const t = tidy(s + rng.pick([1, 1.5, 2, 2.5, 3, 3.5]));
    const cost = (100 + i) * t / ((100 - fee) * s);
    const answer = tidy((cost - 1) * 100);
    if (!clear(answer)) return null;
    return {
      text: `A bank abroad offers ${f.name} a dollar loan for one year at ${p1(i)}, payable at the end. It keeps a fee of ${p1(fee)} of the loan at the start. A dollar costs ₹ ${s} today and is expected to cost ₹ ${two(t)} in a year. What is the all-in cost of the money in rupees, in percent for the year?`,
      hints: ['Compare what comes in per $ 100 with what goes out, both in rupees.'],
      working: [
        { title: 'Received for $ 100', text: `${tidy(100 - fee)} × ${s} = ${r(tidy((100 - fee) * s), { paise: true })}` },
        { title: 'Paid after a year', text: `${tidy(100 + i)} × ${two(t)} = ${r(tidy((100 + i) * t), { paise: true })}` },
        { title: 'Cost', text: `${two((100 + i) * t)} ÷ ${two((100 - fee) * s)} − 1 = ${two(answer)}%` },
      ],
      explanation: `${two(answer)}%. Interest, fee and exchange rate together make the all-in cost. Only this figure can be set beside the rate of a loan in rupees.`,
      answer,
      errors: keyed(rng, [
        err(((100 + i) * t / (100 * s) - 1) * 100, 'Left out the fee.', `The firm gets the use of $ ${tidy(100 - fee)} only, and pays for 100.`),
        err(((100 + i) / (100 - fee) - 1) * 100, 'Left out the change of the exchange rate.', 'This is the cost in dollars.'),
        err(i + fee, 'Added interest and fee.', 'The exchange rate moves as well, and the fee makes the sum received smaller.'),
        err((((100 + i + fee) * t) / ((100 - fee) * s) - 1) * 100, 'Counted the fee twice.', 'It is held back at the start and is not paid again at the end.'),
        err((((100 + i) * t * t) / ((100 - fee) * s * s) - 1) * 100, 'Counted the dearer dollar twice.', 'The rate rises once, from today to the end of the year.'),
      ], 5),
    };
  }, 40),
  check: (q) => {
    const [i = NaN, fee = NaN] = percents(q);
    const [s = NaN, t = NaN] = rupeesOf(q);
    return ((1 + i / 100) * (t / s)) / (1 - fee / 100) * 100 - 100;
  },
});

const breakEven = figureTemplate({
  id: 'R12.dollar-at-which-both-loans-cost-the-same',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const home = rng.pick([8.5, 9, 9.5, 10, 10.5, 11]);
    const abroad = rng.pick([5, 5.5, 6, 6.5]);
    const s = rng.int(84, 96);
    const answer = breakEvenRate(s, home, abroad);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} can borrow for one year in rupees at ${p1(home)} or in dollars at ${p1(abroad)}. A dollar costs ₹ ${s} today. Interest is paid with the loan at the end. At which rate of the dollar in a year do both loans cost the same?`,
      conventions: ['There are no fees, and the dollar loan is not hedged.'],
      hints: ['How many rupees does each loan ask for in a year if ₹ 100 worth is borrowed?'],
      working: [{ title: 'Rate', text: `${s} × ${tidy(1 + home / 100)} ÷ ${tidy(1 + abroad / 100)} = ${r(answer, { paise: true })}` }],
      explanation: `${r(answer, { paise: true })}. If the dollar ends below this, the dollar loan was cheaper. If it ends above, the rupee loan was. The gap in interest is no gift: it is what the firm gets for bearing this risk.`,
      answer,
      errors: keyed(rng, [
        err(breakEvenRate(s, abroad, home), 'Exchanged the two interest rates.', 'The dollar may become dearer, because its interest is lower.'),
        err(s * (1 + home / 100), 'Used the rupee rate alone.', 'The dollar loan carries interest as well, and this uses up a part of the gap.'),
        err(s * (1 + (home - abroad) / 100), 'Added the gap in interest to the rate.', `The dollar interest is paid at the new rate too, so divide by ${tidy(1 + abroad / 100)}.`),
        err(s * (1 + home / 100) * (1 + abroad / 100), 'Multiplied by both rates.', 'The interest on the dollar loan is a cost of that loan, so it leaves less room for the dollar to rise.'),
        err(s, 'Took the rate of today.', 'Then the dollar loan would cost less, as its interest is lower.'),
      ], 5),
    };
  }, 30),
  check: (q) => {
    const [home = NaN, abroad = NaN] = percents(q);
    return ((rupeesOf(q)[0] as number) * (1 + home / 100)) / (1 + abroad / 100);
  },
});

const twoYears = figureTemplate({
  id: 'R12.all-in-cost-over-two-years',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const i = rng.pick([5, 6, 7]);
    const fee = rng.pick([1, 1.5, 2]);
    const s = rng.int(84, 92);
    const a = s + rng.pick([1, 2, 3]);
    const b = a + rng.pick([1, 2, 3]);
    const cost = (x: number, y: readonly number[], z: readonly number[]) => allInCost({ received: x, paid: y, rates: z }) ?? 0;
    const paid = [i, 100 + i];
    const answer = cost(100 - fee, paid, [s, a, b]);
    if (!clear(answer) || !clear(answer, 1)) return null;
    const inn = tidy((100 - fee) * s);
    const [x, y] = [i * a, (100 + i) * b];
    const trial = Math.floor(answer);
    const npv = (k: number) => x / (1 + k / 100) + y / (1 + k / 100) ** 2;
    return {
      text: `${f.name} takes a dollar loan for two years to buy ${f.plan}. Interest of ${i}% is paid at the end of each year and the loan at the end of the second. An arrangement fee of ${p1(fee)} is held back at the start. A dollar costs ₹ ${s} today, and is expected to cost ₹ ${a} after one year and ₹ ${b} after two. What is the all-in cost in rupees, in percent a year?`,
      hints: ['Write down for $ 100 what comes in and what goes out in rupees. Which rate makes both sides equal today?'],
      working: [
        { title: 'Received', text: `${tidy(100 - fee)} × ${s} = ${r(inn)}` },
        { title: 'Paid', text: `First year ${i} × ${a} = ${r(x)}, second year ${100 + i} × ${b} = ${r(y)}` },
        { title: `At ${trial}% and ${trial + 1}%`, text: `Present values of the payments: ${r(npv(trial), { paise: true })} and ${r(npv(trial + 1), { paise: true })}` },
        { title: 'Between them', text: `The payments are worth ${r(inn)} at ${two(answer)}%` },
      ],
      explanation: `${two(answer)}% a year. It is the internal rate of return of the loan, seen from the borrower in rupees. The straight line between two trial rates gives the same to the second decimal, or very nearly.`,
      answer,
      errors: keyed(rng, [
        err(cost(100, paid, [s, a, b]), 'Left out the fee.', `Only $ ${tidy(100 - fee)} of each 100 can be used.`),
        err(cost(100 - fee, paid, [s, s, s]), 'Left the dollar where it is.', 'The later payments are made with dearer dollars.'),
        err(cost(100 - fee, [i, 100 + i], [s, a, a]), 'Used the rate of the first year for the repayment.', 'The loan is repaid after two years, at the rate of that day.'),
        err(i + fee + ((b - s) / s) * 100, 'Added interest, fee and the whole rise of the dollar.', 'Fee and rise are spread over two years.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [i = NaN, fee = NaN] = percents(q);
    const [s = NaN, a = NaN, b = NaN] = rupeesOf(q);
    // Solve the quadratic for one year's discount factor.
    const [A, B, C] = [(100 + i) * b, i * a, -(100 - fee) * s];
    return ((2 * A) / (-B + Math.sqrt(B * B - 4 * A * C)) - 1) * 100;
  },
});

const taxBorne = figureTemplate({
  id: 'R12.lender-wants-a-net-rate',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const net = rng.pick([4.5, 5.4, 6.3, 7.2, 4.75, 5.7]);
    const tax = rng.pick([5, 10]);
    const g = rng.pick([0.5, 0.75, 1]);
    const d = rng.pick([2, 2.5, 3, 4]);
    const gross = tidy(net / (1 - tax / 100));
    if (!Number.isInteger(tidy(gross * 100))) return null;
    const answer = tidy(((1 + (gross + g) / 100) * (1 + d / 100) - 1) * 100);
    if (!clear(answer)) return null;
    const all = (x: number) => ((1 + x / 100) * (1 + d / 100) - 1) * 100;
    return {
      text: `A foreign bank lends dollars to ${f.name} for one year. It wants ${p1(net)} after tax, so any Indian tax on the interest is for the borrower to bear. This tax is ${tax}% of the full interest. The firm also pays its own bank ${p1(g)} of the loan for a guarantee, in dollars at the end of the year. The dollar is expected to rise by ${p1(d)} against the rupee. What does the loan cost in rupees, in percent for the year?`,
      conventions: ['The rate of tax is given for this question. The firm’s own tax is left out.'],
      hints: ['Of which interest is the lender’s net rate what remains after tax?'],
      working: [
        { title: 'Full interest', text: `${tidy(net)} ÷ ${toDecimals(1 - tax / 100, 2)} = ${two(gross)}%` },
        { title: 'With the guarantee', text: `${two(gross)} + ${two(g)} = ${two(gross + g)}% in dollars` },
        { title: 'In rupees', text: `${toDecimals(1 + (gross + g) / 100, 4)} × ${toDecimals(1 + d / 100, 3)} − 1 = ${two(answer)}%` },
      ],
      explanation: `${two(answer)}%. The clause that puts the tax on the borrower is called grossing up. A low rate “net of tax” can hide a good part of the cost.`,
      answer,
      errors: keyed(rng, [
        err(all(net + g), 'Left out the tax.', 'The contract puts it on the borrower.'),
        err(all(net * (1 + tax / 100) + g), 'Worked out the tax on the net interest.', `The tax is ${tax}% of the full interest, so divide the net rate by ${toDecimals(1 - tax / 100, 2)}.`),
        err(all(gross), 'Left out the guarantee.', 'Without it the lender would not lend, so it belongs to the cost.'),
        err(gross + g, 'Stopped at the cost in dollars.', 'The firm pays with rupees, and the dollar gets dearer.'),
        err(all(net + tax + g), 'Added the rate of tax to the interest.', 'The tax is a percentage of the interest and not of the loan.'),
        err(all(gross + g + gross - net), 'Counted the tax twice.', 'The full interest already holds it.'),
      ], 6),
    };
  }, 60),
  check: (q) => {
    const [net = NaN, tax = NaN, g = NaN, d = NaN] = percents(q);
    const dollars = (net * 100) / (100 - tax) + g;
    return dollars + d + (dollars * d) / 100;
  },
});

// ---------------------------------------------------------------- c2: rules in figures

const life = figureTemplate({
  id: 'R12.average-maturity-of-a-loan',
  conceptId: 'c2',
  difficulty: 'medium',
  format: YEARS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const n = rng.pick([4, 5, 6]);
    const first = rng.int(0, 2);
    const parts = Array.from({ length: n }, (_, i) => (i < first ? 0 : rng.int(1, 6) * 5));
    const loan = parts.reduce((a, b) => a + b, 0);
    const answer = averageLife(parts);
    const plain = (first + 1 + n) / 2;
    if (!clear(answer) || Math.abs(answer - BORROWING.averageYears) < 0.05 || Math.abs(answer - plain) < 0.1 || new Set(parts).size < 3) return null;
    const terms = parts.map((x, i) => [x, i + 1] as const).filter(([x]) => x > 0);
    const top = terms.reduce((s, [x, t]) => s + x * t, 0);
    const [meets, limit] = [answer >= BORROWING.averageYears, `${BORROWING.averageYears} years`];
    return {
      text: `${f.name} draws a foreign loan of $ ${loan} million on one day and repays it as shown. What is the average maturity of the loan?`,
      tables: [table(['At the end of year', 'Repaid ($ million)'], parts.map((x, i) => [String(i + 1), x === 0 ? 'Nil' : String(x)]))],
      conventions: ['The whole loan is drawn at the start.'],
      hints: ['Weigh each year by the sum that is repaid in it.'],
      working: [
        { title: 'Sum times years', text: `${terms.map(([x, t]) => `${x} × ${t}`).join(' + ')} = ${top}` },
        { title: 'Average', text: `${top} ÷ ${loan} = ${two(answer)} years` },
      ],
      explanation: `${two(answer)} years. ${meets ? `This is not below ${limit}, so the loan meets the usual rule for external commercial borrowings.` : `This is below ${limit}, so the loan misses the usual rule for external commercial borrowings, although its last part runs for ${n} years. Only the easier rule for manufacturers, up to $ ${BORROWING.manufacturers} million, leaves a way.`}`,
      answer,
      errors: keyed(rng, [
        err(plain, 'Took the plain average of the years.', 'The parts are not equal. A large part counts for more.'),
        err(n, 'Took the year of the last payment.', 'This is the final maturity. Most of the money is repaid earlier.'),
        err(answer - 1 > 0 ? answer - 1 : answer + 1, 'Counted the years from nought.', 'The first payment comes when the money has been used for one full year.'),
        err((n + 1) / 2, 'Counted years without repayment like the others.', 'A year in which nothing is repaid has the weight nil.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const x = rowsOf(q).map((row) => (row[1] === 'Nil' ? 0 : Number(row[1])));
    // Balance owed during each year, added up, over the loan.
    const loan = dollarsOf(q)[0] as number;
    let owed = loan;
    let years = 0;
    for (const part of x) { years += owed; owed -= part; }
    return years / loan;
  },
});

const room = figureTemplate({
  id: 'R12.how-much-more-may-it-borrow-abroad',
  conceptId: 'c2',
  difficulty: 'complex',
  format: WHOLE_MILLIONS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const s = rng.pick([80, 90, 96, 100]);
    const worth = rng.step(900, 5400, 90);
    const abroad = rng.step(100, 800, 20);
    const debt = rng.step(500, 6000, 100);
    const all = tidy(((BORROWING.timesNetWorth * worth - debt) * 10) / s);
    const [byCeiling, byWorth] = [BORROWING.ceiling - abroad, tidy(all - abroad)];
    if (byWorth <= 40 || !Number.isInteger(byWorth) || Math.abs(byCeiling - byWorth) < 60 || (byWorth > byCeiling) !== rng.bool(0.6)) return null;
    const answer = Math.max(byCeiling, byWorth);
    return {
      text: `${f.name}, a manufacturer, has a net worth of ₹ ${r(worth).slice(2)} crore. It owes Indian lenders ₹ ${r(debt).slice(2)} crore and foreign lenders $ ${abroad} million. Count a dollar as ₹ ${s}. A company may borrow abroad until its foreign debt stands at $ 1,000 million, or until its debt in India and abroad together reaches ${BORROWING.timesNetWorth * 100}% of its net worth. The higher of the two limits holds. How much more may it borrow abroad?`,
      conventions: ['Go by the borrowing rules in force in December 2026. $ 1 million is ₹ 10 lakh times the rate, so ₹ 9 crore at ₹ 90.'],
      hints: ['Work out the room under each limit. Which one counts?'],
      working: [
        { title: 'Under the first limit', text: `1,000 − ${abroad} = $ ${byCeiling} million` },
        { title: 'Under the second limit', text: `${BORROWING.timesNetWorth} × ${r(worth).slice(2)} = ₹ ${r(worth * 3).slice(2)} crore, less ${r(debt).slice(2)} owed in India = ${r(worth * 3 - debt).slice(2)}, which is ${usd(all)} million. Less ${abroad} = ${usd(byWorth)} million` },
        { title: 'Higher limit', text: `${usd(answer)} million` },
      ],
      explanation: `${usd(answer)} million. ${byWorth > byCeiling ? 'A company with a large net worth can go beyond one billion dollars.' : 'The first limit helps companies whose net worth is small or whose debts at home are high.'} What the rules allow is not yet what the company can carry.`,
      answer,
      errors: keyed(rng, [
        err(Math.min(byCeiling, byWorth), 'Took the lower limit.', 'The rule lets the higher one count.'),
        err(all, 'Forgot the foreign debt that is there.', 'It fills a part of the limit.'),
        err(tidy((BORROWING.timesNetWorth * worth * 10) / s) - abroad, 'Left out the debt in India.', 'The second limit covers all debts, at home and abroad.'),
        err(BORROWING.ceiling, 'Took the ceiling as the room.', 'What is already owed abroad has to be taken off.'),
      ]),
    };
  }, 300),
  check: (q) => {
    const [worth = NaN, debt = NaN, s = NaN] = rupeesOf(q);
    const abroad = dollarsOf(q)[0] as number;
    return Math.max(1000, ((3 * worth - debt) / s) * 10) - abroad;
  },
});

// ---------------------------------------------------------------- c4: bank loans and paper

const facility = figureTemplate({
  id: 'R12.first-year-of-a-syndicated-loan',
  conceptId: 'c4',
  difficulty: 'medium',
  format: DOLLARS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const size = rng.step(60, 240, 20);
    const used = rng.step(20, size - 20, 10);
    const ref = rng.pick([3.6, 3.8, 4, 4.2, 4.4]);
    const margin = rng.pick([1.2, 1.4, 1.5, 1.8, 2]);
    const idle = rng.pick([0.3, 0.4, 0.5]);
    const agent = rng.pick([40_000, 60_000, 75_000]);
    const m = 1_000_000;
    const interest = tidy((used * m * (ref + margin)) / 100);
    const wait = tidy(((size - used) * m * idle) / 100);
    const answer = tidy(interest + wait + agent);
    if (used === size - used) return null;
    return {
      text: `Eleven banks give ${f.name} a loan of up to $ ${size} million. It draws $ ${used} million on the first day and nothing more in the first year. It pays the reference rate of ${p1(ref)} plus a margin of ${p1(margin)} on what it has drawn, a commitment fee of ${p1(idle)} a year on the rest, and ${usd(agent)} a year to the agent bank. What does the loan cost in the first year?`,
      hints: ['What is paid on the part drawn, and what on the part that is kept ready?'],
      working: [
        { title: 'Interest', text: `${usd(used * m)} × ${toDecimals(ref + margin, 1)}% = ${usd(interest)}` },
        { title: 'Commitment fee', text: `${usd((size - used) * m)} × ${toDecimals(idle, 1)}% = ${usd(wait)}` },
        { title: 'With the agent', text: `${usd(interest)} + ${usd(wait)} + ${usd(agent)} = ${usd(answer)}` },
      ],
      explanation: `${usd(answer)}. The commitment fee pays the banks for keeping money ready. Who draws late pays little interest, but the promise has its price.`,
      answer,
      errors: keyed(rng, [
        err(interest + agent, 'Left out the commitment fee.', 'The banks must be able to pay out the rest at any time, and charge for it.'),
        err((size * m * (ref + margin)) / 100 + agent, 'Paid interest on the whole loan.', 'Interest is due only on what has been drawn.'),
        err(interest + (size * m * idle) / 100 + agent, 'Charged the commitment fee on the whole loan.', 'It is due on the part not drawn.'),
        err((used * m * ref) / 100 + wait + agent, 'Left out the margin.', 'The reference rate is the banks’ own cost. The margin is their pay for the risk.'),
      ]),
    };
  }, 30),
  check: (q) => {
    const [size = NaN, used = NaN, agent = NaN] = dollarsOf(q);
    const [ref = NaN, margin = NaN, idle = NaN] = percents(q);
    return Math.round(10_000 * (used * (ref + margin) + (size - used) * idle) + agent);
  },
});

const paper = figureTemplate({
  id: 'R12.yearly-cost-of-euro-commercial-paper',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const days = rng.pick([60, 72, 90, 120, 180]);
    const price = tidy(100 - (rng.pick([4.2, 4.6, 5, 5.4, 5.8]) * days) / 360);
    const fee = rng.pick([0.05, 0.1, 0.15]);
    const got = tidy(price - fee);
    const answer = (((100 - got) / got) * 36000) / days;
    if (!clear(answer) || !Number.isInteger(tidy(price * 100))) return null;
    return {
      text: `${f.name} sells euro commercial paper in dollars that runs for ${days} days. Buyers pay $ ${two(price)} for each $ 100 of face value. The dealers keep $ ${two(fee)} of this. What does the money cost the company, in percent a year?`,
      conventions: ['Count a year of 360 days, and do not compound.'],
      hints: ['What does the company get, and how much more does it pay back?'],
      working: [
        { title: 'Received', text: `${two(price)} − ${two(fee)} = $ ${two(got)}` },
        { title: `Cost for ${days} days`, text: `${two(100 - got)} ÷ ${two(got)} = ${toDecimals(((100 - got) / got) * 100, 3)}%` },
        { title: 'For a year', text: `${toDecimals(((100 - got) / got) * 100, 3)}% × 360 ÷ ${days} = ${two(answer)}%` },
      ],
      explanation: `${two(answer)}%. No interest is paid later: the buyers earn the gap between price and face value. No bank stands behind the paper, so a company needs a good name to sell it.`,
      answer,
      errors: keyed(rng, [
        err((((100 - price) / price) * 36000) / days, 'Left out the dealers.', 'Their part never reaches the company.'),
        err(((100 - got) * 360) / days, 'Counted the cost on the face value.', `The company has the use of $ ${two(got)} only.`),
        err(((100 - got) / got) * 100, 'Stopped at the cost for the term.', `The paper runs for ${days} days, and the rate of a year is asked for.`),
        err((((100 - got + fee) / got) * 36000) / days, 'Counted the dealers twice.', 'Their fee is already taken off the money received.'),
        err((((100 - got) / got) * 36500) / days + (2 * fee * 360) / days, 'Added the fee once more and used 365 days.', 'The fee is in the money received, and the year has 360 days here.'),
      ], 4),
    };
  }, 60),
  check: (q) => {
    const [price = NaN, , fee = NaN] = dollarsOf(q);
    return ((100 / (price - fee) - 1) * 100 * 360) / grab(q, /runs for (\d+) days/);
  },
});

// ---------------------------------------------------------------- c5: convertible bonds

const conversion = figureTemplate({
  id: 'R12.shares-for-one-convertible-bond',
  conceptId: 'c5',
  difficulty: 'easy',
  format: SHARES,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const fixed = rng.pick([80, 84, 85, 88, 90]);
    const face = rng.pick([1000, 2000, 5000]);
    const price = rng.pick([200, 250, 320, 400, 425, 440, 500, 600, 680]);
    const now = fixed + rng.int(3, 8);
    const share = price - rng.pick([20, 30, 40, 50]);
    const answer = tidy((face * fixed) / price);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${f.name} has sold foreign currency convertible bonds of ${usd(face)} each. A holder can change them into shares at ₹ ${price} a share. For this the terms fix a dollar at ₹ ${fixed}, whatever it costs later. Today the share stands at ₹ ${share} and the dollar at ₹ ${now}. How many shares does one bond give?`,
      hints: ['Which price and which exchange rate do the terms name?'],
      working: [{ title: 'Shares', text: `${usd(face)} × ${fixed} ÷ ${price} = ${SHARES.text(answer)}` }],
      explanation: `${SHARES.text(answer)}. Price and exchange rate for the exchange are fixed when the bond is issued. So the company knows from the beginning how many shares may be asked for.`,
      answer,
      errors: keyed(rng, [
        err((face * now) / price, 'Used the dollar of today.', 'The terms fix the rate for the exchange.'),
        err((face * fixed) / share, 'Used the share price of today.', 'The conversion price is fixed in the terms.'),
        err((face * now) / share, 'Used the market for both.', 'Both figures are fixed in the terms.'),
        err((face * fixed) / price / 10, 'Lost a nought.', 'Multiply the dollars by the rate first, and then divide by the price.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [price = NaN, fixed = NaN] = rupeesOf(q);
    return ((dollarsOf(q)[0] as number) * fixed) / price;
  },
});

const convertOrNot = figureTemplate({
  id: 'R12.shares-or-repayment-at-the-end',
  conceptId: 'c5',
  difficulty: 'complex',
  format: CENTS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const fixed = rng.pick([80, 84, 85, 88]);
    const conv = rng.pick([320, 340, 400, 440, 500]);
    const count = tidy((1000 * fixed) / conv);
    const share = rng.step(conv - 40, conv + 160, 10);
    const now = fixed + rng.int(4, 12);
    const back = rng.pick([1000, 1040, 1060, 1080, 1100]);
    const worth = (count * share) / now;
    const answer = Math.abs(worth - back);
    if (!Number.isInteger(count) || !clear(worth) || answer < 25 || answer > 260 || (worth > back) !== rng.bool()) return null;
    const convert = worth > back;
    return {
      text: `A German fund holds bonds of ${f.name} that can be changed into shares. Today is the last day. One bond of $ 1,000 gives ${count} shares, and these can be sold at once at ₹ ${share}. A dollar costs ₹ ${now} now. It cost ₹ ${fixed} when the bonds were sold. Without the exchange the company repays $ ${usd(back).slice(2)} for each bond. By how much per bond is the better way ahead of the other?`,
      conventions: ['Taxes and the cost of selling are left out.'],
      hints: ['Bring the worth of the shares into dollars of today.'],
      working: [
        { title: 'Shares in rupees', text: `${count} × ${share} = ${r(count * share)}` },
        { title: 'In dollars', text: `${r(count * share)} ÷ ${now} = ${usd(worth, 2)}` },
        { title: 'Better way', text: `${convert ? 'Shares' : 'Repayment'}: ${usd(Math.max(worth, back), 2)} against ${usd(Math.min(worth, back), 2)}, ahead by ${usd(answer, 2)}` },
      ],
      explanation: `${usd(answer, 2)} in favour of ${convert ? 'the shares' : 'the repayment'}. ${convert ? 'The share has risen by more than the dollar.' : `The fund takes the money, and the company must find dollars at ₹ ${now}. Just when its share did badly, a debt falls due that it had hoped to see turned into shares.`}`,
      answer,
      errors: keyed(rng, [
        err(Math.abs((count * share) / fixed - back), 'Used the old rate for the sale of the shares.', 'The fund sells today and changes the rupees today.'),
        err(Math.abs(worth - 1000), `Compared with the face value.`, back === 1000 ? 'The company repays just this.' : `The company repays ${usd(back)}.`),
        err(Math.abs((count * conv) / now - back), 'Valued the shares at the conversion price.', `They can be sold at ₹ ${share}.`),
        err(worth > back ? back - 1000 + answer * 2 : answer * 2, 'Counted the gap twice.', 'Only the difference between the two ways is asked for.'),
        err(Math.abs((count * share) / fixed - 1000), 'Used the old rate and the face value.', 'Both have to be as they are on the last day.'),
      ]),
    };
  }, 300),
  check: (q) => {
    const [share = NaN, now = NaN] = rupeesOf(q);
    const [, back = NaN] = dollarsOf(q);
    return Math.abs((grab(q, /gives (\d+) shares/) * share) / now - back);
  },
});

// ---------------------------------------------------------------- c6 and c7: receipts

const receiptPrice = figureTemplate({
  id: 'R12.price-of-one-receipt',
  conceptId: 'c6',
  difficulty: 'easy',
  format: CENTS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const share = rng.step(240, 1500, 30);
    const off = rng.pick([4, 5, 6, 8, 10]);
    const each = rng.pick([2, 3, 4, 5]);
    const s = rng.pick([86, 88, 90, 92, 95]);
    const answer = tidy((share * (1 - off / 100) * each) / s);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} sells new global depository receipts. One receipt stands for ${each} shares. The share trades at ₹ ${r(share).slice(2)}, and the shares behind the receipts are sold ${off}% below this price. A dollar costs ₹ ${s}. What is the price of one receipt?`,
      hints: ['Price of a share for the issue, times the shares in a receipt, then into dollars.'],
      working: [
        { title: 'Per receipt in rupees', text: `${r(share)} × ${100 - off}% × ${each} = ${r(tidy(share * (1 - off / 100) * each), { paise: true })}` },
        { title: 'In dollars', text: `${two(share * (1 - off / 100) * each)} ÷ ${s} = ${usd(answer, 2)}` },
      ],
      explanation: `${usd(answer, 2)}. The number of shares in a receipt is chosen so that its price looks usual in the foreign market.`,
      answer,
      errors: keyed(rng, [
        err((share * each) / s, 'Left out the discount.', `The shares are sold ${off}% below the market price.`),
        err((share * (1 - off / 100)) / s, 'Took one share for one receipt.', `A receipt stands for ${each} shares.`),
        err((share * (1 + off / 100) * each) / s, 'Put the discount on top.', 'Buyers pay less than the market price.'),
        err((share * (1 - (2 * off) / 100) * each) / s, 'Took the discount off twice.', 'It is given once, on the market price.'),
        err((share * (1 - off / 100) * (each - 1)) / s, 'Lost one share of the receipt.', `A receipt stands for ${each} shares.`),
      ], 5),
    };
  }, 30),
  check: (q) => {
    const [share = NaN, s = NaN] = rupeesOf(q);
    return (share * grab(q, /stands for (\d+) shares/) * (100 - (percents(q)[0] as number))) / 100 / s;
  },
});

const gross = figureTemplate({
  id: 'R12.sum-to-be-raised-with-issue-costs',
  conceptId: 'c7',
  difficulty: 'easy',
  format: MILLIONS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const net = rng.step(12, 90, 3);
    const c = rng.pick([2, 2.5, 3, 4, 5, 6]);
    const answer = (net * 100) / (100 - c);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} needs $ ${net} million for ${f.plan}. It wants to raise the money by depository receipts. Managers, lawyers and the depository take ${p1(c)} of what the buyers pay. For how much must it sell receipts?`,
      hints: [`What part of the money remains with the company?`],
      working: [{ title: 'Sum to be raised', text: `${net} ÷ ${tidy(1 - c / 100)} = $ ${two(answer)} million` }],
      explanation: `$ ${two(answer)} million. The costs are a part of the sum sold, so the sum needed is divided by the part that remains. Adding ${p1(c)} to the need would leave the company short.`,
      answer,
      errors: keyed(rng, [
        err(net * (1 + c / 100), 'Added the costs as a part of the need.', 'They are counted on the larger sum that buyers pay.'),
        err(net * (1 - c / 100), 'Took the costs off the need.', 'Then too little is raised from the start.'),
        err(net, 'Left out the costs.', `Only ${tidy(100 - c)}% of the sum would reach the company.`),
        err(net * (1 + (2 * c) / 100), 'Added the costs twice.', 'They are due once.'),
        err((net * 100) / (100 - 3 * c), 'Charged the costs for each of the three helpers.', `The ${p1(c)} covers managers, lawyers and depository together.`),
      ], 5),
    };
  }, 30),
  check: (q) => (dollarsOf(q)[0] as number) / (1 - (percents(q)[0] as number) / 100),
});

const howMany = figureTemplate({
  id: 'R12.number-of-receipts-to-be-issued',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RECEIPTS,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const issue = { net: rng.step(18, 96, 6), costPct: rng.pick([2, 3, 4, 5]), share: rng.step(300, 1200, 25), discountPct: rng.pick([5, 8, 10]), sharesEach: rng.pick([2, 3, 4, 5]), spot: rng.pick([86, 88, 90, 92, 95]) };
    const x = receiptIssue(issue);
    const cents = Math.round(x.price * 100) / 100;
    const answer = x.gross / cents;
    if (!clear(answer) || !clear(x.price) || !clear(x.gross, 3) || Math.abs(answer - x.receipts) > 0.003) return null;
    const { net, costPct: c, share, discountPct: off, sharesEach: each, spot: s } = issue;
    return {
      text: `${f.name} needs $ ${net} million net and raises it by global depository receipts. The issue costs ${c}% of the money raised. The share trades at ₹ ${r(share).slice(2)}. A receipt stands for ${each} shares, which are sold ${off}% below the market. A dollar costs ₹ ${s}. How many receipts must be issued?`,
      conventions: ['Take the price of a receipt to the nearest cent.'],
      hints: ['Two steps: what has to be sold in dollars, and what does one receipt bring?'],
      working: [
        { title: 'Sum to be raised', text: `${net} ÷ ${tidy(1 - c / 100)} = $ ${toDecimals(x.gross, 3)} million` },
        { title: 'Price of a receipt', text: `${share} × ${100 - off}% × ${each} ÷ ${s} = ${usd(cents, 2)}` },
        { title: 'Receipts', text: `${toDecimals(x.gross, 3)} ÷ ${two(cents)} = ${two(answer)} million` },
      ],
      explanation: `${two(answer)} million receipts. ${each} times as many new shares lie with the custodian in India, and all of them take part in later dividends.`,
      answer,
      errors: keyed(rng, [
        err(net / cents, 'Forgot the issue costs.', `The company would get only ${100 - c}% of what it needs.`),
        err(x.gross / (cents / (1 - off / 100)), 'Left out the discount.', 'The receipts are sold below the market price, so more of them are needed.'),
        err((x.gross / cents) * each, 'Gave the number of shares.', `Each receipt holds ${each} of them.`),
        err((net * (1 - c / 100)) / cents, 'Took the costs off the need.', 'The need is what is left after costs, so divide it by the part that remains.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [c = NaN, off = NaN] = percents(q);
    const [share = NaN, s = NaN] = rupeesOf(q);
    const price = Math.round((share * (100 - off) * grab(q, /stands for (\d+) shares/)) / s + 1e-9) / 100;
    return ((dollarsOf(q)[0] as number) * 100) / (100 - c) / price;
  },
});

const equityCost = figureTemplate({
  id: 'R12.cost-of-equity-raised-by-receipts',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const share = rng.step(400, 1600, 50);
    const off = rng.pick([5, 8, 10]);
    const c = rng.pick([2, 3, 4, 5]);
    const g = rng.int(6, 11);
    const last = rng.int(Math.round(share * 0.02), Math.round(share * 0.05));
    const issue = share * (1 - off / 100);
    const next = tidy(last * (1 + g / 100));
    const answer = newShareCost(next, issue, c, g);
    if (!clear(answer)) return null;
    return {
      text: `${f.name} raises equity by depository receipts. The share trades at ₹ ${r(share).slice(2)}. The shares behind the receipts are sold ${off}% lower, and ${c}% of this issue price goes to managers and lawyers. The dividend just paid was ₹ ${last} a share, and dividends are expected to grow by ${g}% a year. What does this equity cost the company?`,
      conventions: ['Use the dividend growth model. Dividends are declared in rupees.'],
      hints: ['Which dividend comes next, and how much does the company keep of the price?'],
      working: [
        { title: 'Next dividend', text: `${last} × ${tidy(1 + g / 100)} = ${r(next, { paise: true })}` },
        { title: 'Kept for a share', text: `${r(share)} × ${100 - off}% × ${100 - c}% = ${r(tidy(issue * (1 - c / 100)), { paise: true })}` },
        { title: 'Cost', text: `${two(next)} ÷ ${two(issue * (1 - c / 100))} + ${g}% = ${two(answer)}%` },
      ],
      explanation: `${two(answer)}%. The company declares dividends in rupees, so a fall of the rupee hits the holders of the receipts and not the company. They know this and want a return to match.`,
      answer,
      errors: keyed(rng, [
        err(newShareCost(last, issue, c, g), 'Used the dividend just paid.', 'The buyers get the next one, which is higher.'),
        err(newShareCost(next, issue, 0, g), 'Left out the issue costs.', `The company keeps only ${100 - c}% of the issue price.`),
        err(newShareCost(next, share, c, g), 'Used the market price.', 'The shares are sold below it.'),
        err(newShareCost(next, issue, c, 0), 'Left out the growth.', 'The dividend yield is only a part of what holders expect.'),
        err(newShareCost(next * (1 + g / 100), issue, c, g), 'Used the dividend after next.', 'The model takes the dividend of the coming year.'),
        err(newShareCost(next + (share - issue), issue, c, g), 'Counted the discount as a payment of each year.', 'It lowers the price once and is already in the money kept.'),
      ], 6),
    };
  }, 30),
  check: (q) => {
    const [off = NaN, c = NaN, g = NaN] = percents(q);
    const [share = NaN, last = NaN] = rupeesOf(q);
    return (last * (100 + g) * 100) / (share * (100 - off) * (100 - c)) * 100 + g;
  },
});

// ---------------------------------------------------------------- c8: direct or portfolio

const kindOf = (part: number) => (part >= INVESTMENT.directFrom ? 'direct investment' : 'portfolio investment');
const says = (part: number, kind = kindOf(part)) => `${toDecimals(part, 1)}%, so ${kind}`;
const partHeld = computedTextTemplate({
  id: 'R12.part-held-after-an-issue',
  conceptId: 'c8',
  difficulty: 'medium',
  build: patiently((rng) => {
    const f = pickFirm(rng);
    const old = rng.step(40, 200, 5);
    const before = rng.pick([0, 0, 2, 3, 4]);
    const fresh = rng.int(4, 30);
    const [part, slip] = [((before + fresh) / (old + fresh)) * 100, ((before + fresh) / old) * 100];
    if (!clear(part, 1) || !clear(slip, 1) || part < 4 || part > 18 || slip < 10 !== part < 10 && !rng.bool(0.8) || (part >= 10 && !rng.bool(0.5)) || Math.abs(part - 10) < 0.15 || Math.abs(slip - 10) < 0.15 || Math.abs(part - slip) < 0.2) return null;
    const other = part >= 10 ? 'portfolio investment' : 'direct investment';
    return {
      text: `${f.name} is listed in India and has ${old} million shares. A company from Japan ${before === 0 ? 'holds none of them' : `has bought ${before} million of them on the exchange`}. Now it takes ${fresh} million new shares, and nobody else gets any. What part does it hold afterwards, and what kind of foreign investment is this?`,
      conventions: ['No options or convertible papers are outstanding. Go by the rules in force in December 2026.'],
      hints: ['The new shares count in the total as well. Where is the border between the two kinds?'],
      working: [
        { title: 'Shares held', text: before === 0 ? `${fresh} million` : `${before} + ${fresh} = ${before + fresh} million` },
        { title: 'Part', text: `${before + fresh} ÷ (${old} + ${fresh}) = ${toDecimals(part, 1)}%` },
        { title: 'Kind', text: `The border for a listed company lies at ${INVESTMENT.directFrom}% of the capital after the issue` },
      ],
      explanation: `${says(part)}. In a listed company, a holding of ${INVESTMENT.directFrom}% or more after the issue is direct investment. Below it is portfolio investment. In an unlisted company every holding counts as direct investment.`,
      correct: says(part),
      errors: [
        err(says(slip), 'Divided by the shares before the issue.', 'The rule looks at the capital after the issue, with the new shares in it.', true),
        err(says(part, other), 'Turned the border round.', `From ${INVESTMENT.directFrom}% upward it is direct investment.`),
        ...(kindOf(slip) === kindOf(part) ? [err(says(slip, other), 'Used the old capital and turned the border round.', 'Count the new shares in, and compare with 10%.')] : [err(says(slip, kindOf(part)), 'Used the shares before the issue.', 'The capital after the issue counts.')]),
      ],
    };
  }, 300),
  check: (q) => {
    const m = (re: RegExp) => Number(re.exec(q.prompt.text)?.[1] ?? 0);
    const [old, before, fresh] = [m(/has (\d+) million shares/), m(/bought (\d+) million/), m(/takes (\d+) million/)];
    return says(100 - ((old - before) / (old + fresh)) * 100);
  },
});

export const figureTemplates: Template[] = [oneYear, payment, withFee, breakEven, twoYears, taxBorne, life, room, facility, paper, conversion, convertOrNot, receiptPrice, gross, howMany, equityCost, partHeld].map((t) => twoMarks(t as Template));
