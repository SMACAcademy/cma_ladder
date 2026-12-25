/**
 * F02 figure templates: uneven streams, real rates and fees, delayed and growing payments, loan balances, saving with
 * money in hand, growth over years, and rates or terms read from tables.
 */
import { toDecimals } from '@/engine/math/round';
import { compoundGrowth, costWithFee, doublingBy69, doublingBy72, realRate } from '@/engine/finance/timeValue';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  END, PERCENT, RUPEES, USE_FACTORS, YEARS_1, amounts, at, computedTextTemplate, dot, err, factorText, figureTemplate, fv, fva, grab, percents, pickCompany, pv, pva, readNumber, rupees, sum, twoMarks, yearColumn, yearsTable,
} from './F02.shared';

const years = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const pct = (x: number): string => `${Number(toDecimals(x, 2))}%`;
/** A factor in the table 'Factor | Value', found by a part of its name. */
const factorOf = (q: Pick<McqQuestion, 'prompt'>, part: string): number => {
  const row = q.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0]?.includes(part));
  return readNumber(row?.[1]);
};
const factors = (rate: number, rows: readonly (readonly [name: string, value: number])[]) => table([`Factor at ${rate}%`, 'Value'], rows.map(([n, v]) => [n, factorText(v)]));

// ---------------------------------------------------------------- c2: uneven streams

const unevenToday = figureTemplate({
  id: 'F02.value-today-of-an-uneven-stream',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 11, 12, 14]);
    const flows = years(4).map(() => rng.int(2, 12) * 5000);
    const f = years(4).map((n) => pv(rate, n));
    if (new Set(flows).size < 3) return null;
    const answer = dot(flows, f);
    return {
      text: `${pickCompany(rng)} expects these receipts from a contract. Its money earns ${rate}% a year. What are the receipts worth today?`,
      tables: [yearsTable([['Receipt', flows], [`Present value factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: [END, USE_FACTORS],
      hints: ['The sums differ, so each one needs its own factor.'],
      working: [
        { title: 'Each receipt today', text: flows.map((x, i) => `${rupees(x)} × ${factorText(at(f, i))} = ${rupees(x * at(f, i))}`).join('; ') },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Discount each receipt by the factor of its own year and add: ${rupees(answer)}. The plain total of ${rupees(sum(flows))} would treat money of different years as equal.`,
      answer,
      errors: [
        err(sum(flows), 'Added the receipts as they stand.', 'A rupee that comes in year 4 is worth less than one that comes in year 1.', true),
        err(sum(flows) * at(f, 3), 'Discounted everything for four years.', 'Only the last receipt is four years away.'),
        err((sum(flows) / 4) * sum(f), 'Took the average receipt as a level annuity.', 'The order of uneven sums matters, and an average hides it.'),
        err(dot([...flows].reverse(), f), 'Took the factors in the wrong order.', 'The highest factor belongs to the earliest year.'),
        err(at(flows, 0) + dot(flows.slice(1), f), 'Left the first receipt undiscounted.', 'It comes after one year, and not today.'),
      ],
    };
  },
  check: (q) => dot(yearColumn(q, 'Receipt'), yearColumn(q, 'Present')),
});

const twoStreams = figureTemplate({
  id: 'F02.two-streams-with-the-same-total',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 10, 12, 14, 15]);
    const [low, stepUp] = [rng.int(1, 6) * 10_000, rng.int(1, 5) * 10_000];
    const early = years(4).map((n) => low + stepUp * (4 - n));
    const late = [...early].reverse();
    const f = years(4).map((n) => pv(rate, n));
    const [a, b] = [dot(early, f), dot(late, f)];
    const answer = a - b;
    const f3 = [1, at(f, 0), at(f, 1), at(f, 2)];
    return {
      text: `Two buyers offer to pay ${rupees(sum(early))} each for the same plot, over four years, as shown. Money is worth ${rate}% a year to the seller. By how much is Offer A worth more today than Offer B?`,
      tables: [yearsTable([['Offer A', early], ['Offer B', late], [`Present value factor at ${rate}%`, f.map((x) => factorText(x))]])],
      conventions: [END, USE_FACTORS],
      hints: ['Take the difference between A and B in each year first. Then discount the differences.'],
      working: [
        { title: 'Offer A today', text: rupees(a) },
        { title: 'Offer B today', text: rupees(b) },
        { title: 'Difference', text: `${rupees(a)} - ${rupees(b)} = ${rupees(answer)}` },
      ],
      explanation: `Both offers add up to ${rupees(sum(early))}, but A pays the larger sums early. Early money can earn interest for longer, and that is worth ${rupees(answer)} today.`,
      answer,
      errors: [
        err(at(early, 0) - at(late, 0), 'Compared the first payments only.', 'B pays more in the last years, and this wins a part of the gap back.', true),
        err(dot(early.slice(0, 2).map((x, i) => x - at(late, i)), f), 'Compared the first two years only.', 'In years 3 and 4 Offer B is ahead, and this counts too.'),
        err(dot(early, f3) - dot(late, f3), 'Took the first payment as made today.', 'It comes at the end of year 1.'),
        err((at(early, 0) - at(late, 0)) * at(f, 0), 'Discounted the gap of the first year only.', 'Each of the four years has a gap.'),
        err((at(early, 0) - at(late, 0)) * (at(f, 0) - at(f, 3)), 'Left out years 2 and 3.', 'The offers differ in these years too.'),
        err(answer / (1 + rate / 100), 'Discounted every payment for one year too many.', 'The first payment is one year away, and the last four years.'),
        err(answer * (1 + rate / 100) ** 4, 'Gave the difference as it will stand after four years.', 'The question asks for its worth today.'),
      ],
    };
  },
  check: (q) => {
    const f = yearColumn(q, 'Present');
    return dot(yearColumn(q, 'Offer A'), f) - dot(yearColumn(q, 'Offer B'), f);
  },
});

const unevenFund = figureTemplate({
  id: 'F02.fund-built-by-uneven-deposits',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([6, 7, 8, 9, 10]);
    const start = rng.bool();
    const deposits = years(4).map(() => rng.int(2, 12) * 5000);
    if (new Set(deposits).size < 4) return null;
    const grow = (first: number) => deposits.map((_, i) => (first - i === 0 ? 1 : fv(rate, first - i)));
    const [own, other] = start ? [grow(4), grow(3)] : [grow(3), grow(4)];
    const answer = dot(deposits, own);
    return {
      text: `A housing society puts the sums shown into a repair fund at the ${start ? 'start' : 'end'} of each year. The fund earns ${rate}% a year. What will it hold at the end of year 4?`,
      tables: [
        yearsTable([['Deposit', deposits]]),
        table([`Years at ${rate}%`, '₹ 1 grows to'], years(4).map((n) => [String(n), factorText(fv(rate, n))])),
      ],
      conventions: ['Interest is compounded once a year.', USE_FACTORS],
      hints: ['For how many years does each deposit earn interest?'],
      working: [
        { title: 'Each deposit at the end of year 4', text: deposits.map((d, i) => `${rupees(d)} × ${factorText(at(own, i))} = ${rupees(d * at(own, i))}`).join('; ') },
        { title: 'Total', text: rupees(answer) },
      ],
      explanation: `Deposits at the ${start ? 'start of a year earn interest for that year too, so they grow for 4, 3 and 2 years, and the last for 1 year' : 'end of a year grow for 3, 2, 1 and 0 years'}. The fund will hold ${rupees(answer)}.`,
      answer,
      errors: [
        err(dot(deposits, other), start ? 'Took the deposits as made at the end of each year.' : 'Took the deposits as made at the start of each year.', start ? 'Money put in at the start of a year earns interest in that year.' : 'The last deposit is made on the day the fund is counted, so it earns nothing.', true),
        err(dot(deposits, [...own].reverse()), 'Gave the longest growth to the last deposit.', 'The first deposit stays in the fund for the longest time.'),
        err(sum(deposits), 'Left out the interest.', 'The fund earns interest on every deposit that stays in it.'),
        err(sum(deposits) * fv(rate, 4), 'Let all the deposits grow for four years.', 'Only money paid in at the very beginning would do so.'),
        err((sum(deposits) / 4) * sum(own), 'Used the average deposit for each year.', 'The deposits differ, and the early ones grow most.'),
      ],
    };
  },
  check: (q) => {
    const d = yearColumn(q, 'Deposit');
    const g = (q.prompt.tables?.[1]?.rows ?? []).map((r) => readNumber(r[1]));
    const own = /at the start of/.test(q.prompt.text) ? [...g].reverse() : [...g.slice(0, 3).reverse(), 1];
    return dot(d, own);
  },
});

// ---------------------------------------------------------------- c1: real rates and fees

const real = figureTemplate({
  id: 'F02.real-rate-after-inflation',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const inflation = rng.int(3, 8);
    const nominal = rng.step(inflation + 4, inflation + 11, 0.5);
    const answer = realRate(nominal, inflation);
    return {
      text: `${pickCompany(rng)} asks for ${pct(nominal)} a year on its projects, in money terms. Prices are expected to rise by ${inflation}% a year. What real rate of return does the company ask for?`,
      conventions: ['Work out the exact real rate, and not the rough one found by subtraction.', 'Rates in the options are rounded to two decimal places.'],
      hints: ['₹ 100 grows to how much money, and to how much buying power?'],
      working: [
        { title: 'Growth of money and of prices', text: `${toDecimals(1 + nominal / 100, 3)} and ${toDecimals(1 + inflation / 100, 2)}` },
        { title: 'Real rate', text: `${toDecimals(1 + nominal / 100, 3)} ÷ ${toDecimals(1 + inflation / 100, 2)} - 1 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `₹ 100 becomes ₹ ${100 + nominal}, but it then takes ₹ ${100 + inflation} to buy what ₹ 100 buys today. The gain in buying power is ${toDecimals(answer, 2)}%, a little less than the plain difference of ${pct(nominal - inflation)}.`,
      answer,
      errors: [
        err(nominal - inflation, 'Took the plain difference of the two rates.', 'This is only a rough answer. The gain, too, is paid in rupees that buy less.', true),
        err((nominal - inflation) / (1 + nominal / 100), 'Divided the difference by the growth of money.', 'The difference is to be measured in today’s prices, so divide by the growth of prices.'),
        err(((1 + nominal / 100) * (1 + inflation / 100) - 1) * 100, 'Multiplied by the growth of prices.', 'That adds inflation to the rate a second time.'),
        err(nominal + inflation, 'Added inflation to the rate.', 'The rate in money terms covers inflation already.'),
        err((nominal / inflation), 'Divided one rate by the other.', 'Divide the growth of money by the growth of prices: 1 plus each rate.'),
      ],
    };
  },
  check: (q) => {
    const [n, i] = percents(q) as [number, number];
    return ((n - i) / (100 + i)) * 100;
  },
});

const fee = figureTemplate({
  id: 'F02.true-yearly-cost-of-a-loan-with-a-fee',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const loan = rng.int(2, 12) * 100_000;
    const rate = rng.int(9, 15);
    const feePct = rng.pick([1, 1.5, 2, 2.5, 3, 4]);
    const early = rng.bool();
    const [interest, cut] = [(loan * rate) / 100, (loan * feePct) / 100];
    const answer = early ? ((interest + cut) / (loan - cut - interest)) * 100 : costWithFee(loan, rate, cut);
    const received = early ? loan - cut - interest : loan - cut;
    return {
      text: `${pickCompany(rng)} takes a loan of ${rupees(loan)} for one year at ${rate}%. The lender keeps back a fee of ${pct(feePct)} of the loan${early ? ' and the whole interest' : ''} on the day of the loan. ${early ? `The company repays ${rupees(loan)}` : `The company repays ${rupees(loan)} with the interest`} at the end of the year. What does the loan really cost a year?`,
      conventions: ['The cost is the extra money paid as a percentage of the money received.', 'Ignore income tax. Rates in the options are rounded to two decimal places.'],
      hints: ['How much money does the company have in hand during the year?'],
      working: [
        { title: 'Received', text: `${rupees(loan)} - ${rupees(cut)}${early ? ` - ${rupees(interest)}` : ''} = ${rupees(received)}` },
        { title: 'Extra money paid', text: `${rupees(interest)} + ${rupees(cut)} = ${rupees(interest + cut)}` },
        { title: 'Cost', text: `${rupees(interest + cut)} ÷ ${rupees(received)} = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `The company has the use of ${rupees(received)} only, and pays ${rupees(interest + cut)} for it. That is ${toDecimals(answer, 2)}% a year.`,
      answer,
      errors: [
        err(rate + feePct, 'Set the cost against the full loan.', `The company never had the use of ${rupees(loan)}.`, true),
        err((interest / received) * 100, 'Left the fee out of the cost.', 'The fee is paid for the loan just as the interest is.'),
        err(early ? costWithFee(loan, rate, cut) : ((interest + cut) / (loan - cut - interest)) * 100, early ? 'Took the interest as paid at the end of the year.' : 'Took the interest as kept back at the start.', early ? 'It is kept back at the start, so the company receives less.' : 'Only the fee is kept back. The interest is paid at the end.'),
        err(((interest + 2 * cut) / received) * 100, 'Counted the fee twice.', 'It is kept back once. The company does not pay it again at the end.'),
        err(rate - feePct, 'Took the fee off the rate.', 'A fee makes a loan dearer.'),
        err(((interest + cut) / (loan + cut)) * 100, 'Added the fee to the loan received.', 'The fee is taken out of what the company receives.'),
      ],
    };
  },
  check: (q) => {
    const loan = at(amounts(q), 0);
    const [r, f] = percents(q) as [number, number];
    const paid = (loan * (r + f)) / 100;
    return (paid / (/whole interest/.test(q.prompt.text) ? loan - paid : loan - (loan * f) / 100)) * 100;
  },
});

// ---------------------------------------------------------------- c3: payments that start late

const deferred = figureTemplate({
  id: 'F02.value-of-payments-that-start-late',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 12]);
    const wait = rng.int(2, 5);
    const n = rng.int(4, 8);
    const pay = rng.int(4, 40) * 5000;
    const [short, all, w, w1] = [pva(rate, n), pva(rate, wait + n), pva(rate, wait), pv(rate, wait)];
    const answer = pay * (all - w);
    return {
      text: `A lease lets ${pickCompany(rng)} receive ${rupees(pay)} a year for ${n} years. The first payment comes at the end of year ${wait + 1}, and the last at the end of year ${wait + n}. Money is worth ${rate}% a year. What is the lease worth today?`,
      tables: [factors(rate, [[`Present value of ₹ 1 a year for ${wait} years`, w], [`Present value of ₹ 1 a year for ${n} years`, short], [`Present value of ₹ 1 a year for ${wait + n} years`, all]])],
      conventions: [END, USE_FACTORS],
      hints: [`Imagine that payments came in all ${wait + n} years. Which of them have to be taken out again?`],
      working: [
        { title: 'Factor', text: `${factorText(all)} - ${factorText(w)} = ${factorText(all - w)}` },
        { title: 'Value today', text: `${rupees(pay)} × ${factorText(all - w)} = ${rupees(answer)}` },
      ],
      explanation: `Take the factor for ${wait + n} years and remove the ${wait} years without a payment. The ${n} payments are worth ${rupees(answer)} today.`,
      answer,
      errors: [
        err(pay * short, 'Valued the payments as if they started at once.', `This is their worth at the end of year ${wait}, one year before the first payment.`, true),
        err(pay * all, `Counted ${wait + n} payments.`, `Nothing is received in the first ${wait} years.`),
        err(pay * short * pv(rate, wait + 1), `Discounted the block of payments for ${wait + 1} years.`, `The factor for a stream gives its value one year before the first payment, so ${wait} years are enough.`),
        err(pay * n * w1, 'Added the payments and discounted the total once.', 'The payments themselves come in different years.'),
        err(pay * (short - w), `Took the factor for ${wait} years off the factor for ${n} years.`, `The stream ends after ${wait + n} years, so start from that factor.`),
      ],
    };
  },
  check: (q) => {
    const [n, first] = [grab(q, /for (\d+) years\. The first/), grab(q, /end of year (\d+), and/)];
    return at(amounts(q), 0) * (factorOf(q, `for ${n + first - 1} years`) - factorOf(q, `for ${first - 1} years`));
  },
});

const holiday = figureTemplate({
  id: 'F02.instalment-after-a-repayment-holiday',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 12, 14]);
    const wait = rng.int(2, 3);
    const n = rng.int(4, 8);
    const loan = rng.int(4, 40) * 100_000;
    const [g, f] = [fv(rate, wait), pva(rate, n)];
    const owed = loan * g;
    const answer = Math.round(owed / f);
    return {
      text: `A bank lends ${pickCompany(rng)} ${rupees(loan)} today at ${rate}% a year. Nothing is to be paid for ${wait} years, and the interest of these years is added to the loan. The company then repays in ${n} equal yearly instalments, the first at the end of year ${wait + 1}. How much is each instalment?`,
      tables: [factors(rate, [[`₹ 1 grows in ${wait} years to`, g], [`₹ 1 grows in ${wait + 1} years to`, fv(rate, wait + 1)], [`Present value of ₹ 1 a year for ${n} years`, f]])],
      conventions: [END, 'Use the factors given. Amounts are rounded to the nearest rupee.'],
      hints: ['What does the company owe one year before the first instalment?'],
      working: [
        { title: `Owed at the end of year ${wait}`, text: `${rupees(loan)} × ${factorText(g)} = ${rupees(owed)}` },
        { title: 'Instalment', text: `${rupees(owed)} ÷ ${factorText(f)} = ${rupees(answer)}` },
      ],
      explanation: `The loan grows to ${rupees(owed)} by the end of year ${wait}. The ${n} instalments start one year later, so they are an ordinary annuity from that date, and each is ${rupees(answer)}.`,
      answer,
      errors: [
        err(loan / f, 'Left out the interest of the years without payment.', 'The bank adds it to the loan.', true),
        err((loan * fv(rate, wait + 1)) / f, `Let the loan grow for ${wait + 1} years before using the annuity factor.`, 'The factor already covers the year before the first instalment.'),
        err(owed / n, 'Divided the sum owed by the number of instalments.', 'Interest goes on while the loan is being repaid.'),
        err((loan * (1 + (rate * wait) / 100)) / f, 'Added simple interest for the waiting years.', 'Interest is compounded once a year.'),
        err((loan / g) / f, 'Divided the loan by its growth.', 'A loan that is not paid grows.'),
      ],
    };
  },
  check: (q) => {
    const wait = grab(q, /paid for (\d+) years/);
    return (at(amounts(q), 0) * factorOf(q, `grows in ${wait} years`)) / factorOf(q, `a year for ${grab(q, /in (\d+) equal/)} years`);
  },
});

// ---------------------------------------------------------------- c4: loan schedules

const firstPrincipal = figureTemplate({
  id: 'F02.loan-repaid-by-the-first-instalment',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 11, 12, 14]);
    const n = rng.int(4, 8);
    const loan = rng.int(4, 40) * 50_000;
    const pay = Math.round(loan / pva(rate, n));
    const interest = (loan * rate) / 100;
    return {
      text: `${pickCompany(rng)} borrows ${rupees(loan)} at ${rate}% a year, to be repaid in ${n} equal instalments of ${rupees(pay)} at the end of each year. By how much does the first instalment reduce the loan?`,
      conventions: [END],
      hints: ['An instalment first pays the interest of the year.'],
      working: [
        { title: 'Interest of year 1', text: `${rate}% of ${rupees(loan)} = ${rupees(interest)}` },
        { title: 'Loan repaid', text: `${rupees(pay)} - ${rupees(interest)} = ${rupees(pay - interest)}` },
      ],
      explanation: `Interest of ${rupees(interest)} comes first. What is left of the instalment, ${rupees(pay - interest)}, reduces the loan.`,
      answer: pay - interest,
      errors: [
        err(pay, 'Took the whole instalment as repayment.', 'A part of it is interest.', true),
        err(loan / n, 'Divided the loan equally over the years.', 'The instalments are equal, but the part that repays the loan starts small and grows.'),
        err(interest, 'Gave the interest.', 'This is the other part of the instalment.'),
        err(pay - (interest * n) / (n + 1), 'Took off the average interest.', 'In year 1 interest runs on the full loan.'),
        err(pay - (pay * rate) / 100, 'Charged interest on the instalment.', 'Interest is charged on the loan.'),
      ],
    };
  },
  check: (q) => {
    const [loan, pay] = amounts(q) as [number, number];
    return pay - (loan * at(percents(q), 0)) / 100;
  },
});

const stillOwed = figureTemplate({
  id: 'F02.loan-still-owed-part-of-the-way',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 12, 14]);
    const n = rng.int(7, 10);
    const paid = rng.int(2, n - 4);
    const pay = rng.int(4, 40) * 5000;
    const [all, left, done] = [pva(rate, n), pva(rate, n - paid), pva(rate, paid)];
    if (n - paid === paid) return null;
    const answer = pay * left;
    return {
      text: `${pickCompany(rng)} repays a loan at ${rate}% in ${n} equal instalments of ${rupees(pay)}, one at the end of each year. It has just paid instalment number ${paid} and now wants to clear the loan. How much is still owed?`,
      tables: [factors(rate, [[`Present value of ₹ 1 a year for ${paid} years`, done], [`Present value of ₹ 1 a year for ${n - paid} years`, left], [`Present value of ₹ 1 a year for ${n} years`, all]])],
      conventions: [END, 'The lender charges nothing for early repayment.', USE_FACTORS],
      hints: ['A loan is worth the instalments that are still to come.'],
      working: [
        { title: 'Instalments to come', text: `${n} - ${paid} = ${n - paid}` },
        { title: 'Still owed', text: `${rupees(pay)} × ${factorText(left)} = ${rupees(answer)}` },
      ],
      explanation: `At any date the balance is the present value of the instalments left. ${n - paid} are left, worth ${rupees(answer)} now.`,
      answer,
      errors: [
        err(pay * (n - paid), 'Added up the instalments to come.', 'They contain interest for years that will not pass once the loan is cleared.', true),
        err(pay * all * (1 - paid / n), 'Took the same part of the loan as repaid in each year.', 'Early instalments are mostly interest, so the loan falls slowly at first.'),
        err(pay * (all - done), 'Took the value today of the later instalments from the date of the loan.', `The value is wanted after instalment ${paid}, and not on the day the loan was given.`),
        err(pay * all - pay * paid, 'Took all the instalments paid off the loan.', 'A part of each went on interest.'),
        err(pay * all, 'Gave the loan at the start.', `${paid} instalments have been paid since.`),
      ],
    };
  },
  check: (q) => at(amounts(q), 0) * factorOf(q, `for ${grab(q, /in (\d+) equal/) - grab(q, /number (\d+) and/)} years`),
});

const laterInterest = figureTemplate({
  id: 'F02.interest-inside-a-later-instalment',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([8, 9, 10, 12, 14]);
    const n = rng.int(6, 10);
    const k = rng.int(3, n - 2);
    const pay = rng.int(4, 40) * 5000;
    const left = n - k + 1;
    const [f, next, all] = [pva(rate, left), pva(rate, left - 1), pva(rate, n)];
    const answer = Math.round((pay * f * rate) / 100);
    return {
      text: `${pickCompany(rng)} repays a loan at ${rate}% in ${n} equal instalments of ${rupees(pay)}, one at the end of each year. How much of instalment number ${k} is interest?`,
      tables: [factors(rate, [left - 1, left, n].map((x) => [`Present value of ₹ 1 a year for ${x} years`, x === n ? all : x === left ? f : next] as const))],
      conventions: [END, 'Use the factors given. Amounts are rounded to the nearest rupee.'],
      hints: [`How much is owed at the start of year ${k}?`],
      working: [
        { title: `Owed at the start of year ${k}`, text: `${left} instalments are to come: ${rupees(pay)} × ${factorText(f)} = ${rupees(pay * f)}` },
        { title: 'Interest', text: `${rate}% of ${rupees(pay * f)} = ${rupees(answer)}` },
      ],
      explanation: `At the start of year ${k}, instalments ${k} to ${n} are still to come, and they are worth ${rupees(pay * f)}. Interest on this for the year is ${rupees(answer)}.`,
      answer,
      errors: [
        err((pay * next * rate) / 100, `Counted only ${left - 1} instalments to come.`, `Instalment ${k} itself is still to be paid when year ${k} begins.`, true),
        err((pay * all * rate) / 100, 'Charged interest on the original loan.', 'The loan has been falling since year 1.'),
        err(pay - (pay * f * rate) / 100, 'Gave the part that repays the loan.', 'The question asks for the interest.'),
        err((pay * n - pay * all) / n, 'Spread the total interest equally over the instalments.', 'Interest is high at first and falls every year.'),
        err((pay * rate) / 100, 'Charged interest on the instalment.', 'Interest runs on the balance owed.'),
      ],
    };
  },
  check: (q) => {
    const pay = at(amounts(q), 0);
    return (pay * factorOf(q, `for ${grab(q, /in (\d+) equal/) - grab(q, /number (\d+) is/) + 1} years`) * at(percents(q), 0)) / 100;
  },
});

// ---------------------------------------------------------------- c5: payments that grow

const growingForEver = figureTemplate({
  id: 'F02.value-of-a-fund-that-pays-more-each-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.int(8, 14);
    const g = rng.int(3, Math.min(7, rate - 3));
    const pay = rng.int(3, 40) * 5000;
    const answer = Math.round(pay / ((rate - g) / 100));
    return {
      text: `A trust wants to give a grant every year for ever. The first grant, one year from now, will be ${rupees(pay)}, and each later grant will be ${g}% larger than the one before. The trust earns ${rate}% a year. How much does it need today?`,
      conventions: ['Interest is compounded once a year. Amounts are rounded to the nearest rupee.'],
      hints: ['A part of each year’s earnings must stay in the fund, so that the fund itself grows.'],
      working: [
        { title: 'Rate left for grants', text: `${rate}% - ${g}% = ${rate - g}%` },
        { title: 'Fund', text: `${rupees(pay)} ÷ ${rate - g}% = ${rupees(answer)}` },
      ],
      explanation: `The fund must grow by ${g}% a year to keep up with the grants. Only ${rate - g}% of it can be given away each year, so it has to be ${rupees(answer)}.`,
      answer,
      errors: [
        err(pay / (rate / 100), 'Left out the growth of the grants.', 'This fund would pay the same grant for ever, and no more.', true),
        err((pay * (1 + g / 100)) / ((rate - g) / 100), 'Raised the first grant by the growth.', 'The sum given is already the first grant, one year from now.'),
        err(pay / ((rate + g) / 100), 'Added the growth to the rate.', 'Growing grants need a larger fund, and not a smaller one.'),
        err(answer + pay, 'Added a grant today.', 'The first grant comes after one year.'),
        err(pay / (g / 100), 'Divided by the growth.', 'What can be given away is the rate earned less the growth.'),
      ],
    };
  },
  check: (q) => {
    const [g, r] = percents(q) as [number, number];
    return (100 * at(amounts(q), 0)) / (r - g);
  },
});

const growingForYears = figureTemplate({
  id: 'F02.value-of-rent-that-rises-each-year',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([9, 10, 11, 12, 13, 14]);
    const g = rng.int(4, rate - 4);
    const n = rng.int(4, 10);
    const rent = rng.int(4, 40) * 10_000;
    const ratio = Math.round(((100 + g) / (100 + rate)) ** n * 1000) / 1000;
    const forEver = rent / ((rate - g) / 100);
    const answer = Math.round(forEver * (1 - ratio));
    return {
      text: `${pickCompany(rng)} lets out a warehouse for ${n} years. The rent is ${rupees(rent)} for the first year and rises by ${g}% every year. Each year’s rent is received at the end of the year. Money is worth ${rate}% a year. What are all the rents worth today?`,
      conventions: [`Take (${toDecimals(1 + g / 100, 2)} ÷ ${toDecimals(1 + rate / 100, 2)})^${n} as ${factorText(ratio)}.`, 'Interest is compounded once a year. Amounts are rounded to the nearest rupee.'],
      hints: ['First year’s rent ÷ (rate − growth) values rents that rise for ever. Which part of it has to be taken away?'],
      working: [
        { title: 'If the rents went on for ever', text: `${rupees(rent)} ÷ ${rate - g}% = ${rupees(forEver)}` },
        { title: `Part that belongs to the first ${n} years`, text: `1 - ${factorText(ratio)} = ${factorText(1 - ratio)}` },
        { title: 'Value today', text: `${rupees(forEver)} × ${factorText(1 - ratio)} = ${rupees(answer)}` },
      ],
      explanation: `Rents that rise for ever would be worth ${rupees(forEver)}. The years after year ${n} make up ${factorText(ratio)} of that, so ${n} years of rent are worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(forEver, 'Valued the rents as if they never stopped.', `The lease ends after ${n} years.`, true),
        err(rent * pva(rate, n), 'Left out the yearly rise.', 'This is the worth of a level rent.'),
        err(forEver * ratio, 'Took the part that lies after the lease.', `The first ${n} years are worth 1 less that part.`),
        err(forEver * (1 + g / 100) * (1 - ratio), 'Raised the first year’s rent by the growth.', 'The first rent received is the one given.'),
        err((rent / ((rate + g) / 100)) * (1 - ratio), 'Added the growth to the rate.', 'Growth works against discounting, so the two are subtracted.'),
      ],
    };
  },
  check: (q) => {
    const [g, r] = percents(q) as [number, number];
    const ratio = Number(/as (0\.\d+)\./.exec(q.conventions[0] ?? '')?.[1]);
    return ((100 * at(amounts(q), 0)) / (r - g)) * (1 - ratio);
  },
});

// ---------------------------------------------------------------- c6: saving towards a sum

const startOfYear = figureTemplate({
  id: 'F02.deposit-when-saving-starts-today',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([6, 7, 8, 9, 10, 12]);
    const n = rng.int(4, 10);
    const target = rng.int(4, 40) * 100_000;
    const f = fva(rate, n);
    const answer = Math.round(target / (f * (1 + rate / 100)));
    return {
      text: `${pickCompany(rng)} must repay debentures of ${rupees(target)} exactly ${n} years from today. It will put the same sum into a fund today and at the start of each later year, ${n} times in all. The fund earns ${rate}% a year. How much must each deposit be?`,
      tables: [factors(rate, [[`₹ 1 grows in ${n} years to`, fv(rate, n)], [`₹ 1 at the end of each year for ${n} years grows to`, f]])],
      conventions: ['Interest is compounded once a year.', 'Use the factors given. Amounts are rounded to the nearest rupee.'],
      hints: ['How does the factor change when every deposit comes one year earlier?'],
      working: [
        { title: 'Factor for deposits at the start', text: `${factorText(f)} × ${toDecimals(1 + rate / 100, 2)} = ${toDecimals(f * (1 + rate / 100), 5)}` },
        { title: 'Deposit', text: `${rupees(target)} ÷ ${toDecimals(f * (1 + rate / 100), 5)} = ${rupees(answer)}` },
      ],
      explanation: `Each deposit earns interest for one year more than in the usual table, so the factor is raised by ${rate}%. The deposit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(target / f, 'Used the factor for deposits at the end of each year.', 'These deposits start today, so each earns one more year of interest and can be smaller.', true),
        err((target / f) * (1 + rate / 100), 'Raised the deposit in place of the factor.', 'An early start makes the deposit smaller.'),
        err(target / n, 'Left out the interest.', 'The fund earns a part of the sum.'),
        err(target / fv(rate, n), 'Found the single sum to deposit today.', 'The company pays in every year.'),
        err(target / (f * (1 + rate / 100) + 1), `Took the factor for ${n + 1} deposits.`, `Only ${n} deposits are made. The last comes a year before the debentures fall due.`),
        err(target / (f * (1 + rate / 100) ** 2), 'Raised the factor by two years of interest.', 'Each deposit comes one year earlier than in the table, and not two.'),
      ],
    };
  },
  check: (q) => at(amounts(q), 0) / (factorOf(q, 'at the end of each year') * (1 + at(percents(q), 0) / 100)),
});

const SPLITS = [
  { m: 2, period: 'half-year', added: 'every half-year', rates: [6, 8, 10, 12, 14, 16], years: [3, 4, 5, 6] },
  { m: 4, period: 'quarter', added: 'every quarter', rates: [8, 12, 16], years: [2, 3, 4, 5] },
] as const;
const withinTheYear = figureTemplate({
  id: 'F02.fund-with-deposits-within-the-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { m, period, added, rates, years: terms } = rng.pick(SPLITS);
    const [rate, n] = [rng.pick(rates), rng.pick(terms)];
    const each = rng.int(4, 60) * 1000;
    const [small, times] = [rate / m, n * m];
    const f = fva(small, times);
    const answer = each * f;
    const line = (r: number, k: number): [string, string] => [`${r}% a period, ${k} periods`, factorText(fva(r, k))];
    return {
      text: `${pickCompany(rng)} puts ${rupees(each)} into a fund at the end of every ${period} for ${n} years. The fund earns ${rate}% a year, and interest is added ${added}. What will be in the fund after the last deposit?`,
      tables: [table(['₹ 1 at the end of each period grows to', 'Value'], [line(small, n), line(small, times), line(rate, n), line(rate, times)])],
      conventions: [USE_FACTORS],
      hints: [`What does the fund earn in one ${period}, and how many deposits are made?`],
      working: [
        { title: 'Rate for one period', text: `${rate}% ÷ ${m} = ${small}%` },
        { title: 'Number of deposits', text: `${n} × ${m} = ${times}` },
        { title: 'Fund', text: `${rupees(each)} × ${factorText(f)} = ${rupees(answer)}` },
      ],
      explanation: `Interest is added ${m === 2 ? 'twice' : 'four times'} a year. So the period is a ${period}: ${times} periods at ${small}% each. The fund holds ${rupees(answer)}.`,
      answer,
      errors: [
        err(each * fva(rate, n), 'Counted years, at the rate for a year.', `A deposit is made every ${period}, and interest is added just as often.`, true),
        err(each * fva(rate, times), 'Took the rate for a year as the rate for each period.', `One ${period} brings ${small}%, and not ${rate}%.`),
        err(each * fva(small, n), 'Counted years in place of periods.', `In ${n} years there are ${times} deposits.`),
        err(each * m * fva(rate, n), 'Joined the deposits of each year into one at the end of the year.', 'The earlier deposits of a year already earn interest within that year.'),
        err(each * times, 'Added up the deposits without interest.', 'Each deposit but the last earns interest.'),
      ],
    };
  },
  check: (q) => {
    const m = /every quarter/.test(q.prompt.text) ? 4 : 2;
    const [rate, n] = [at(percents(q), 0), grab(q, /for (\d+) years/)];
    return at(amounts(q), 0) * factorOf(q, `${rate / m}% a period, ${n * m} periods`);
  },
});

const withMoneyInHand = figureTemplate({
  id: 'F02.deposit-when-some-money-is-in-hand',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([6, 7, 8, 9, 10]);
    const n = rng.int(4, 9);
    const target = rng.int(10, 40) * 100_000;
    const inHand = rng.int(2, 9) * 50_000;
    const [g, f] = [fv(rate, n), fva(rate, n)];
    const grown = inHand * g;
    if (grown > 0.6 * target || grown < 0.12 * target) return null;
    const answer = Math.round((target - grown) / f);
    return {
      text: `${pickCompany(rng)} will need ${rupees(target)} for a new boiler ${n} years from now. It sets aside ${rupees(inHand)} today, and will add an equal sum at the end of each of the ${n} years. All the money earns ${rate}% a year. How much must it add each year?`,
      tables: [factors(rate, [[`₹ 1 grows in ${n} years to`, g], [`₹ 1 at the end of each year for ${n} years grows to`, f]])],
      conventions: [END, 'Use the factors given. Amounts are rounded to the nearest rupee.'],
      hints: ['What will the money set aside today have become by then?'],
      working: [
        { title: 'Money in hand grows to', text: `${rupees(inHand)} × ${factorText(g)} = ${rupees(grown)}` },
        { title: 'Still to be built up', text: `${rupees(target)} - ${rupees(grown)} = ${rupees(target - grown)}` },
        { title: 'Yearly sum', text: `${rupees(target - grown)} ÷ ${factorText(f)} = ${rupees(answer)}` },
      ],
      explanation: `The first sum alone grows to ${rupees(grown)}. The yearly sums have to supply the other ${rupees(target - grown)}, which takes ${rupees(answer)} a year.`,
      answer,
      errors: [
        err((target - inHand) / f, 'Took the money in hand off the target as it stands today.', 'It earns interest too, and will be worth more by then.', true),
        err(target / f, 'Left out the money in hand.', 'It covers a part of the target.'),
        err(target / f - inHand / n, 'Spread the money in hand over the years without interest.', 'Bring it to the end of the last year first.'),
        err((target - grown) / n, 'Left out the interest on the yearly sums.', 'They earn interest as well.'),
        err(answer / (1 + rate / 100), 'Took the yearly sums as added at the start of each year.', 'They are added at the end, so each earns one year of interest less.'),
        err(target / f - inHand, 'Took the money in hand off every yearly sum.', 'It is there once, and not every year.'),
        err((target + grown) / f, 'Added the grown sum to the target.', 'Money in hand makes the need smaller.'),
      ],
    };
  },
  check: (q) => {
    const [t, h] = amounts(q) as [number, number];
    return (t - h * factorOf(q, '₹ 1 grows in')) / factorOf(q, 'at the end of each year');
  },
});

// ---------------------------------------------------------------- c7: growth rates

/** Growth factors to three decimals for a span of years, one row a rate. */
const growthTable = (span: number, rates: readonly number[]) => table(['Yearly growth', ...[span - 1, span, span + 1].map((n) => `₹ 1 in ${n} years`)], rates.map((r) => [`${r}%`, ...[span - 1, span, span + 1].map((n) => factorText(fv(r, n)))]));

const growthFromTable = figureTemplate({
  id: 'F02.compound-growth-read-from-a-table',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const span = rng.int(4, 7);
    const rate = rng.int(6, 16);
    const start = rng.int(2, 30) * 10_000_000;
    const end = start * fv(rate, span);
    const from = rng.int(2014, 2019);
    const label = (y: number) => `${y}-${String(y + 1).slice(2)}`;
    const total = (end / start - 1) * 100;
    // The rate at which the same rise would come about over one year more, as when the years are counted at both ends.
    const oneMore = compoundGrowth(start, end, span + 1);
    const low = rng.pick([rate - 3, rate - 2, rate - 1].filter((r) => r > 1));
    return {
      text: `Sales of ${pickCompany(rng)} were ${rupees(start)} in ${label(from)} and ${rupees(end)} in ${label(from + span)}. What was the compound annual growth rate?`,
      tables: [growthTable(span, [0, 1, 2, 3, 4].map((i) => low + i))],
      conventions: ['Rates in the options are rounded to two decimal places.'],
      hints: ['How many yearly steps lie between the two years?'],
      working: [
        { title: 'Steps', text: `${from + span} - ${from} = ${span}` },
        { title: 'Growth in all', text: `${rupees(end)} ÷ ${rupees(start)} = ${factorText(end / start)}` },
        { title: 'Rate', text: `In the column for ${span} years, ${factorText(end / start)} stands beside ${rate}%.` },
      ],
      explanation: `Sales grew to ${factorText(end / start)} times their first level in ${span} yearly steps. The table gives this at ${rate}% a year.`,
      answer: rate,
      errors: [
        err(total / span, 'Divided the total growth by the number of years.', 'Growth builds on growth, so a smaller yearly rate is enough.', true),
        err(oneMore, `Counted ${span + 1} years.`, `There are ${span + 1} years of sales, but only ${span} steps between them.`),
        err(total / (span + 1), 'Divided the total growth by the number of years of sales.', 'Growth is compounded, and there is one step fewer than years.'),
        err(compoundGrowth(start, end, span - 1), `Counted ${span - 1} years.`, `From ${label(from)} to ${label(from + span)} there are ${span} steps.`),
      ],
    };
  },
  check: (q) => {
    const [a, b] = amounts(q) as [number, number];
    const [from, to] = [...q.prompt.text.matchAll(/in (\d{4})-/g)].map((m) => Number(m[1])) as [number, number];
    const t = q.prompt.tables?.[0];
    const col = t?.head.indexOf(`₹ 1 in ${to - from} years`) ?? -1;
    return readNumber(t?.rows.find((r) => r[col] === toDecimals(b / a, 3))?.[0]);
  },
});

/** Pairs of yearly changes (percent) whose compound average is a whole percent. */
const PAIRS: readonly (readonly [number, number, number])[] = (() => {
  const out: [number, number, number][] = [];
  for (let a = -50; a <= 80; a++) for (let b = -50; b <= 80; b++) {
    const g = Math.sqrt((100 + a) * (100 + b));
    if (Math.abs(a - b) >= 18 && Number.isInteger(g) && g >= 104 && (a > 0 || b > 0)) out.push([a, b, g - 100]);
  }
  return out;
})();
const change = (x: number) => (x > 0 ? `rose by ${x}%` : `fell by ${-x}%`);

const overTwoYears = figureTemplate({
  id: 'F02.average-growth-over-two-unlike-years',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [a, b, g] = rng.pick(PAIRS);
    const product = ((100 + a) * (100 + b)) / 10_000;
    return {
      text: `The value of an investment ${change(a)} in the first year and ${change(b)} in the second. What was its compound annual growth rate over the two years?`,
      conventions: ['Nothing was paid in or taken out.', 'Rates in the options are rounded to two decimal places.'],
      hints: ['What does ₹ 100 become after both years?'],
      working: [
        { title: '₹ 1 after two years', text: `${toDecimals((100 + a) / 100, 2)} × ${toDecimals((100 + b) / 100, 2)} = ${toDecimals(product, 4)}` },
        { title: 'Yearly rate', text: `√${toDecimals(product, 4)} - 1 = ${toDecimals((100 + g) / 100, 2)} - 1 = ${g}%` },
      ],
      explanation: `The value becomes ${toDecimals(product, 4)} times what it was. Two equal steps of ${g}% lead to the same end, and this is the compound annual growth rate.`,
      answer: g,
      errors: [
        err((a + b) / 2, 'Took the plain average of the two rates.', 'The second rate works on a changed base. The plain average is too high whenever the two rates differ.', true),
        err((product - 1) * 100, 'Gave the growth of both years together.', 'The rate is wanted for one year.'),
        err(((product - 1) * 100) / 2, 'Halved the growth of both years.', 'Two steps of this size would lead too far, as the second builds on the first.'),
        err(Math.abs(a) + Math.abs(b), 'Added the two rates without their signs.', 'Follow what ₹ 1 becomes, year by year.'),
        err((product ** (1 / 3) - 1) * 100, 'Took the cube root, as if there were three years.', 'There are three values, but only two steps between them.'),
        err(Math.min(a, b), 'Took the weaker year.', 'Both years count.'),
        err(Math.max(a, b), 'Took the better year.', 'Both years count.'),
      ],
    };
  },
  check: (q) => {
    const [x, y] = [...q.prompt.text.matchAll(/(rose|fell) by (\d+)%/g)].map((m) => 1 + ((m[1] === 'rose' ? 1 : -1) * Number(m[2])) / 100) as [number, number];
    return (Math.sqrt(x * y) - 1) * 100;
  },
});

const goOn = figureTemplate({
  id: 'F02.next-figure-if-the-growth-goes-on',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
    const start = rng.int(2, 40) * 200_000;
    const g = 1 + rate / 100;
    const [mid, answer] = [start * g ** 2, start * g ** 3];
    const last = rng.int(2024, 2026);
    if (!Number.isInteger(Math.round(mid * 1000) / 1000)) return null;
    return {
      text: `Profit of ${pickCompany(rng)} was ${rupees(start)} two years ago and is ${rupees(mid)} for the year that ended on 31 March ${last}. If the compound annual growth rate stays the same, what profit can be expected for the next year?`,
      conventions: ['Amounts are rounded to the nearest rupee.'],
      hints: ['Find the yearly rate first: two equal steps lead from the first figure to the second.'],
      working: [
        { title: 'Two steps together', text: `${rupees(mid)} ÷ ${rupees(start)} = ${toDecimals(g ** 2, 4)}` },
        { title: 'One step', text: `√${toDecimals(g ** 2, 4)} = ${toDecimals(g, 2)}, which is ${rate}% a year` },
        { title: 'Next year', text: `${rupees(mid)} × ${toDecimals(g, 2)} = ${rupees(answer)}` },
      ],
      explanation: `Profit has grown by ${rate}% a year. One more step from ${rupees(mid)} gives ${rupees(answer)}.`,
      answer,
      errors: [
        err(mid + (mid - start) / 2, 'Added half of the rise of the two years.', 'That treats growth as an equal sum each year. A steady rate adds more rupees every year.', true),
        err(mid * (1 + (g ** 2 - 1) / 2), 'Took half of the total growth as the yearly rate.', 'Growth of two years contains growth on growth, so its half is too high.'),
        err(mid * g ** 2, 'Applied the growth of two years to one year.', 'Only one more step is wanted.'),
        err(mid + start * (g - 1), 'Added the rupees gained in the first of the two years.', 'The rate now works on a larger profit.'),
        err(mid + (mid - start), 'Added the whole rise of the two years.', 'It took two years to come about.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = amounts(q) as [number, number];
    return b * Math.sqrt(b / a);
  },
});

// ---------------------------------------------------------------- c8: finding the time or the rate

const doubling = figureTemplate({
  id: 'F02.years-to-double-by-a-thumb-rule',
  conceptId: 'c8',
  difficulty: 'easy',
  format: YEARS_1,
  build(rng) {
    const by72 = rng.bool();
    const rate = rng.pick([5, 6, 8, 9, 10, 12, 16]);
    const [right, other] = by72 ? [doublingBy72(rate), doublingBy69(rate)] : [doublingBy69(rate), doublingBy72(rate)];
    return {
      text: `A deposit earns ${rate}% a year, compounded once a year. By the rule of ${by72 ? '72' : '69'}, in about how many years will it double?`,
      conventions: ['Years in the options are rounded to one decimal place.'],
      hints: [by72 ? 'This rule needs one division only.' : 'This rule has a division and a small sum to add.'],
      working: [{ title: `Rule of ${by72 ? '72' : '69'}`, text: by72 ? `72 ÷ ${rate} = ${toDecimals(right, 2)}` : `0.35 + 69 ÷ ${rate} = ${toDecimals(right, 2)}` }],
      explanation: `${by72 ? 'The rule of 72 divides 72 by the rate' : 'The rule of 69 divides 69 by the rate and adds 0.35'}: about ${toDecimals(right, 1)} years.`,
      answer: right,
      errors: [
        err(100 / rate, 'Divided 100 by the rate.', 'That is the time under simple interest. Compound interest doubles money sooner.', true),
        err(by72 ? 69 / rate - 0.35 : 69 / rate - 0.35, 'Took 0.35 off after dividing 69 by the rate.', by72 ? 'The rule of 72 has no such step.' : 'The rule of 69 adds 0.35.'),
        err(other, `Used the rule of ${by72 ? '69' : '72'}.`, 'The question names the other rule.'),
        err(by72 ? 72 / (rate + 1) : 69 / (rate + 1) + 0.35, 'Added 1 to the rate before dividing.', 'Divide by the rate as a plain number.'),
        err(200 / rate, 'Divided 200 by the rate.', 'The money has to grow by 100% only, and interest earns interest.'),
      ],
    };
  },
  check: (q) => {
    const r = at(percents(q), 0);
    return /rule of 72/.test(q.prompt.text) ? 72 / r : 69 / r + 0.35;
  },
});

const say = (n: number): string => `${n} years`;
const clearedAfter = computedTextTemplate({
  id: 'F02.years-needed-to-clear-a-loan',
  conceptId: 'c8',
  difficulty: 'medium',
  build(rng) {
    const rate = rng.pick([8, 9, 10, 11, 12, 13]);
    const n = rng.int(7, 14);
    const pay = rng.int(4, 40) * 10_000;
    const between = pva(rate, n - 1) + rng.pick([0.3, 0.5, 0.7]) * (pva(rate, n) - pva(rate, n - 1));
    const loan = Math.round((pay * between) / 10_000) * 10_000;
    const need = loan / pay;
    if (need <= pva(rate, n - 1) + 0.02 || need >= pva(rate, n) - 0.02) return null;
    const plain = Math.ceil(need);
    if (plain >= n - 1) return null;
    let slow = n;
    while (slow < 40 && pva(rate, slow) < need * (1 + rate / 100)) slow += 1;
    if (slow === 40) return null;
    const span = [n - 3, n - 2, n - 1, n, n + 1, n + 2];
    return {
      text: `${pickCompany(rng)} borrows ${rupees(loan)} at ${rate}% a year. It can pay up to ${rupees(pay)} at the end of each year. How many years will it take to clear the loan, counting the last year, in which a smaller sum may be enough?`,
      tables: [table(['Years', `Present value of ₹ 1 a year at ${rate}%`], span.map((x) => [String(x), factorText(pva(rate, x))]))],
      conventions: [END],
      hints: ['How large must the annuity factor be for the payments to be worth the loan?'],
      working: [
        { title: 'Factor needed', text: `${rupees(loan)} ÷ ${rupees(pay)} = ${toDecimals(need, 3)}` },
        { title: 'In the table', text: `${n - 1} years give ${factorText(pva(rate, n - 1))}, which is too little. ${n} years give ${factorText(pva(rate, n))}, which is enough.` },
      ],
      explanation: `The payments must be worth ${rupees(loan)} today, so the factor must reach ${toDecimals(need, 3)}. It does so in year ${n}, and the payment of that year is smaller than ${rupees(pay)}.`,
      correct: say(n),
      errors: [
        err(say(plain), 'Divided the loan by the payment.', 'That leaves out the interest, which takes a large part of each payment.', true),
        err(say(n - 1), 'Stopped at the year before.', `The factor of ${n - 1} years is below ${toDecimals(need, 3)}, so a part of the loan is still owed.`),
        err(say(plain + 1), 'Divided the loan by the payment, and added a year for the interest.', 'Interest runs every year until the loan is cleared, and it adds up to more than one payment.'),
        err(say(slow), 'Let the loan grow for a year before the first payment.', 'The annuity factor already allows for the year before the first payment.'),
        err(say(n + 1), 'Read one line too far down the table.', `The factor passes ${toDecimals(need, 3)} in year ${n} already.`),
      ],
    };
  },
  check: (q) => {
    const [loan, pay] = amounts(q) as [number, number];
    return say(readNumber(q.prompt.tables?.[0]?.rows.find((r) => readNumber(r[1]) >= loan / pay)?.[0]));
  },
});

const yieldBetween = figureTemplate({
  id: 'F02.return-found-between-two-rates',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const n = rng.int(5, 12);
    const low = rng.int(7, 14);
    const high = low + rng.pick([2, 3]);
    const [fl, fh] = [pva(low, n), pva(high, n)];
    const pay = rng.int(4, 30) * 1000;
    const need = fh + rng.pick([0.25, 0.3, 0.35, 0.65, 0.7, 0.75]) * (fl - fh);
    const price = Math.round((pay * need) / 100) * 100;
    const f = price / pay;
    const answer = low + ((fl - f) / (fl - fh)) * (high - low);
    if (Math.abs(answer - (low + high) / 2) < 0.2) return null;
    return {
      text: `An insurer offers ${rupees(pay)} at the end of each of the next ${n} years for a single payment of ${rupees(price)} today. What yearly return does the buyer earn?`,
      tables: [table(['Rate', `Present value of ₹ 1 a year for ${n} years`], [[`${low}%`, factorText(fl)], [`${high}%`, factorText(fh)]])],
      conventions: ['Interpolate between the two rates given. Rates in the options are rounded to two decimal places.'],
      hints: ['Find the factor at which the payments are worth the price. Where does it lie between the two factors?'],
      working: [
        { title: 'Factor needed', text: `${rupees(price)} ÷ ${rupees(pay)} = ${toDecimals(f, 4)}` },
        { title: `Distance from ${low}%`, text: `(${factorText(fl)} - ${toDecimals(f, 4)}) ÷ (${factorText(fl)} - ${factorText(fh)}) = ${toDecimals((fl - f) / (fl - fh), 4)}` },
        { title: 'Rate', text: `${low}% + ${toDecimals((fl - f) / (fl - fh), 4)} × ${high - low}% = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `At ${low}% the payments are worth more than the price, and at ${high}% less. The return lies between, at about ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(low + ((f - fh) / (fl - fh)) * (high - low), `Measured the distance from the factor at ${high}%, but added it to ${low}%.`, `A factor close to that of ${low}% means a rate close to ${low}%.`, true),
        err((low + high) / 2, 'Took the middle of the two rates.', 'The factor needed does not lie half way between the two factors.'),
        err(low - ((fl - f) / (fl - fh)) * (high - low), `Took the distance off ${low}%.`, 'A lower price means a higher return.'),
        err(high + ((fl - f) / (fl - fh)) * (high - low), `Added the distance to ${high}%.`, `Start from ${low}%, the rate whose factor you measured from.`),
        err(((pay * n - price) / n / price) * 100, 'Spread the gain evenly and set it against the price.', 'The buyer’s money comes back bit by bit, so it earns more than that.'),
      ],
    };
  },
  check: (q) => {
    const [pay, price] = amounts(q) as [number, number];
    const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [readNumber(r[0]), readNumber(r[1])] as const) as [readonly [number, number], readonly [number, number]];
    return a[0] + ((a[1] - price / pay) * (b[0] - a[0])) / (a[1] - b[1]);
  },
});

export const figureTemplates: Template[] = [
  unevenToday, twoStreams, unevenFund, real, fee, deferred, holiday, firstPrincipal, stillOwed, laterInterest, growingForEver, growingForYears, startOfYear, withinTheYear, withMoneyInHand, growthFromTable, overTwoYears, goOn, doubling, clearedAfter, yieldBetween,
].map(twoMarks);
