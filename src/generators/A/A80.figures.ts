/**
 * A80 figure templates: security deposits and their interest, contributions released with depreciation, depreciation for the tariff,
 * equity and loan at 70 : 30, working capital, fixed cost, incentive and cost per unit. `check` reads the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { interestFor, loanInterest, released, returnOnEquity, securityDeposit, tariffFunding, weightedDepreciation } from '@/engine/accounting/electricityAccounts';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, err, figureTemplate, grab, readNumber, rupees, sum, val } from '../C/costing.shared';
import { pickGenerator, pickSupplier } from './A80.shared';
import { twoMarks } from './company.shared';
import { TWO_PLACES, lakh, lakhs, lk } from './A78.shared';

const all = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ ([\d,.]+\d|\d)/g)].map((m) => readNumber(m[1]));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const YEAR = '2025-26';

// ---------------------------------------------------------------- c2: deposits of consumers

const deposit = figureTemplate({
  id: 'A80.security-deposit',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const x = { kw: 5 * rng.int(2, 20), loadFactor: 10 * rng.int(3, 8), cycle: rng.pick([30, 60]), tariff: rng.int(5, 11) };
    const f = (days: number, lf = x.loadFactor) => securityDeposit({ kw: x.kw, loadFactor: lf, days, tariff: x.tariff });
    const ans = f(x.cycle + 45);
    return {
      text: `A shop asks ${pickSupplier(rng)} for a connection with a load of ${x.kw} kW. The load factor of its category is ${x.loadFactor}%. Bills are sent every ${x.cycle} days. The tariff is ₹ ${x.tariff} for each unit (kWh). What security deposit is asked for?`,
      conventions: ['The deposit covers the use of the billing cycle and 45 more days, at 24 hours a day.'],
      hints: ['First find the units used in a day.'],
      working: [
        { title: 'Units a day', text: `${x.kw} × ${x.loadFactor}% × 24 = ${lk((x.kw * x.loadFactor * 24) / 100)}` },
        { title: 'Days', text: `${x.cycle} + 45 = ${x.cycle + 45}` },
        { title: 'Deposit', text: `${lk((x.kw * x.loadFactor * 24) / 100)} × ${x.cycle + 45} × ${x.tariff} = ${lk(ans)}` },
      ],
      explanation: 'The 45 days stand for the time until the bill is made, due and overdue. The supplier wants to be covered for all of it.',
      answer: ans,
      errors: [
        err(f(x.cycle), 'Left out the 45 days.', 'The company goes on supplying while it waits for the money.', true),
        err(f(45), 'Took the 45 days only.', 'The billing cycle comes before them.'),
        err(f(x.cycle + 45, 100), 'Left out the load factor.', 'The shop does not use its full load all day.'),
        err(f(90), 'Doubled the 45 days.', 'The first part is the billing cycle that the question states.'),
      ],
    };
  },
  check: (q) => (grab(q, /load of (\d+) kW/) * 24 * grab(q, /category is (\d+)%/) * (grab(q, /every (\d+) days/) + 45) * grab(q, /tariff is ₹ (\d+)/)) / 100,
});

const interest = figureTemplate({
  id: 'A80.interest-on-a-deposit',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = 20_000 * rng.int(4, 25);
    const rate = rng.int(6, 9);
    const months = rng.pick([3, 4, 5, 7, 8, 9]);
    const from = ({ 3: '1 January 2026', 4: '1 December 2025', 5: '1 November 2025', 7: '1 September 2025', 8: '1 August 2025', 9: '1 July 2025' } as const)[months as 3];
    const ans = interestFor(p, rate, months);
    return {
      text: `${pickSupplier(rng)} received a security deposit of ${rupees(p)} from a factory on ${from}. The State Commission has set the interest at ${rate}% a year. What interest expense does the company record for the year ended 31 March 2026?`,
      hints: ['Count the months from the deposit to 31 March 2026.'],
      working: [{ title: 'Interest', text: `${lk(p)} × ${rate}% × ${months} ÷ 12 = ${lk(ans)}` }],
      explanation: 'The deposit belongs to the consumer. The Electricity Act asks for interest at the bank rate or more, as the State Commission lays down.',
      answer: ans,
      errors: [
        err(interestFor(p, rate, 12), 'Took a whole year.', 'The company has held the money for a part of the year only.', true),
        err(interestFor(p, rate, 12 - months), 'Counted the months before the deposit.', 'Interest runs from the day on which the money came in.'),
        err(interestFor(p, rate, months + 1), 'Counted one month too many.', `From ${from} to 31 March 2026 there are ${months} months.`),
        err(interestFor(p, rate, months - 1), 'Counted one month too few.', `From ${from} to 31 March 2026 there are ${months} months.`),
      ],
    };
  },
  check: (q) => {
    const m = /on 1 (\w+) (\d{4})/.exec(q.prompt.text)!;
    const order = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];
    return ((all(q)[0]! * grab(q, /interest at (\d+)%/)) / 100) * ((12 - order.indexOf(m[1]!)) / 12);
  },
});

const movingDeposits = figureTemplate({
  id: 'A80.interest-on-changing-deposits',
  conceptId: 'c2',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const open = 20 * rng.int(20, 80);
    const [inn, out] = [20 * rng.int(4, 16), 20 * rng.int(2, 10)];
    const rate = rng.int(6, 9);
    const ans = interestFor(open, rate, 12) + interestFor(inn, rate, 9) - interestFor(out, rate, 6);
    if (Math.abs(inn - out) < 40 || 9 * inn === 6 * out) return null;
    const flat = (x: number) => (x * rate) / 100;
    return {
      text: `${pickSupplier(rng)} held security deposits of ${lakh(open)} on 1 April 2025. New consumers paid in ${lakh(inn)} on 1 July 2025. On 30 September 2025 ${lakh(out)} was refunded to consumers who had left. Interest is ${rate}% a year. What is the interest expense for the year ended 31 March 2026, in ₹ lakh?`,
      conventions: ['Interest runs in months. Refunded deposits earned interest up to 30 September 2025.'],
      hints: ['Three sums, three periods: 12, 9 and 6 months.'],
      working: [
        { title: 'On the opening deposits', text: `${lk(open)} × ${rate}% = ${lk(flat(open))}` },
        { title: 'On the new deposits', text: `${lk(inn)} × ${rate}% × 9 ÷ 12 = ${lk(interestFor(inn, rate, 9))}` },
        { title: 'Saved on the refund', text: `${lk(out)} × ${rate}% × 6 ÷ 12 = ${lk(interestFor(out, rate, 6))}` },
        { title: 'Interest expense', text: `${lk(flat(open))} + ${lk(interestFor(inn, rate, 9))} − ${lk(interestFor(out, rate, 6))} = ${lk(Math.round(ans * 100) / 100)}` },
      ],
      explanation: 'Each deposit earns interest for the months in which the company holds it.',
      answer: ans,
      errors: [
        err(flat(open + inn - out), 'Worked on the closing deposits for a whole year.', 'The movements took place during the year.', true),
        err(flat(open) + interestFor(inn, rate, 9), 'Left out the refund.', 'From October no interest runs on this money.'),
        err(flat(open) + interestFor(inn, rate, 3) - interestFor(out, rate, 6), 'Took three months for the new deposits.', 'From 1 July to 31 March there are nine.'),
        err(flat(open), 'Left out both movements.', 'New deposits earn interest too, and refunded ones no longer do.'),
        err(flat(open) + interestFor(inn, rate, 9) - flat(out), 'Took the refund for a whole year.', 'These consumers have earned interest for six months.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, c] = all(q) as [number, number, number];
    return ((a + 0.75 * b - 0.5 * c) * grab(q, /Interest is (\d+)%/)) / 100;
  },
});

// ---------------------------------------------------------------- c3: contributions and grants

const release = figureTemplate({
  id: 'A80.release-of-a-contribution',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([10, 15, 20, 25]);
    const cost = life * 20_000 * rng.int(2, 10);
    const pct = rng.pick([20, 30, 40, 60]);
    const c = (cost * pct) / 100;
    const ans = c / life;
    return {
      text: `${pickSupplier(rng)} built a service line for ${rupees(cost)}. The consumers paid ${rupees(c)} towards it, which is not refundable. The line will last ${life} years and has no scrap value. The company keeps the contribution as capital reserve and takes a part of it to income each year, in step with depreciation. How much goes to income in a full year?`,
      conventions: ['Depreciation is by the straight-line method.'],
      hints: ['Spread the contribution over the same years as the cost.'],
      working: [
        { title: 'Depreciation', text: `${lk(cost)} ÷ ${life} = ${lk(cost / life)}` },
        { title: 'Released', text: `${lk(cost / life)} × ${lk(c)} ÷ ${lk(cost)} = ${lk(ans)}` },
      ],
      explanation: 'The Statement of Profit and Loss bears the full depreciation and shows this income against it. The net cost is that of the company’s own money.',
      answer: ans,
      errors: [
        err(cost / life, 'Took the depreciation of the whole line.', 'The consumers paid for a part of it only.', true),
        err((cost - c) / life, 'Took the part that the company paid itself.', 'What is released is the money of the consumers.'),
        err(c, 'Took the whole contribution in one year.', 'The line serves for many years.'),
        err(c / (life * 2), 'Spread the contribution over twice the life.', 'It is released over the same years as the depreciation.'),
      ],
    };
  },
  check: (q) => all(q)[1]! / grab(q, /last (\d+) years/),
});

const balance = figureTemplate({
  id: 'A80.balance-of-the-contribution',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const cost = 200 * rng.int(4, 20);
    const pct = rng.pick([30, 40, 60, 70]);
    const c = (cost * pct) / 100;
    const rate = rng.pick([4, 5, 8, 10]);
    const years = rng.int(2, 6);
    const each = released(c, cost, (cost * rate) / 100);
    const ans = c - years * each;
    if (Math.abs(ans - years * each) < 4) return null;
    return {
      text: `On 1 April ${2026 - years} ${pickSupplier(rng)} received a government grant of ${lakh(c)} for a substation that cost ${lakh(cost)}. Depreciation is ${rate}% a year on cost. The grant was credited to capital reserve, and each year a part goes to income in proportion to depreciation. What balance of the grant is left on 31 March 2026, in ₹ lakh?`,
      hints: ['Which percentage of the grant goes to income each year?'],
      working: [
        { title: 'To income each year', text: `${lk(c)} × ${rate}% = ${lk(each)}` },
        { title: `In ${years} years`, text: `${lk(each)} × ${years} = ${lk(each * years)}` },
        { title: 'Left', text: `${lk(c)} − ${lk(each * years)} = ${lk(ans)}` },
      ],
      explanation: 'The balance stands under Reserves and Surplus until the substation has been written off.',
      answer: ans,
      errors: [
        err(c - (years * cost * rate) / 100, 'Deducted the depreciation of the whole substation.', 'Only the share paid by the grant is released.', true),
        err(years * each, 'Took the part that has gone to income.', 'The question asks for the balance.'),
        err(c - each, 'Released one year only.', `${years} years have passed.`),
        err(c - (years - 1) * each, 'Released one year too few.', `From 1 April ${2026 - years} to 31 March 2026 there are ${years} years.`),
        err(c - (years + 1) * each, 'Released one year too many.', `From 1 April ${2026 - years} to 31 March 2026 there are ${years} years.`),
      ],
    };
  },
  check: (q) => all(q)[0]! * (1 - ((2026 - grab(q, /1 April (\d{4})/)) * grab(q, /Depreciation is (\d+)%/)) / 100),
});

// ---------------------------------------------------------------- c4: depreciation

const depreciable = figureTemplate({
  id: 'A80.depreciable-value',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const land = 20 * rng.int(5, 25);
    const works = 100 * rng.int(20, 80);
    const total = land + works;
    const ans = (works * 90) / 100;
    return {
      text: `A power station of ${pickGenerator(rng)} has a capital cost of ${lakh(total)}. This includes ${lakh(land)} for land that the company owns. The rest is plant and buildings. The salvage value is 10%. What is the largest depreciation that the tariff can allow over the life of the station, in ₹ lakh?`,
      hints: ['Land that is owned does not wear out.'],
      working: [
        { title: 'Without the land', text: `${lk(total)} − ${lk(land)} = ${lk(works)}` },
        { title: 'Depreciable value', text: `${lk(works)} × 90% = ${lk(ans)}` },
      ],
      explanation: 'Under the central tariff regulations depreciation stops at 90% of the cost, and owned land is left out.',
      answer: ans,
      errors: [
        err((total * 90) / 100, 'Left the land in.', 'Owned land is not a depreciable asset.', true),
        err(works, 'Left out the salvage value.', '10% of the cost is expected to come back at the end.'),
        err((total * 90) / 100 - land, 'Took 90% first and then deducted the land.', 'The land comes off the cost before the percentage is taken.'),
        err(works / 10, 'Took the salvage value.', 'It is the part that is not written off.'),
      ],
    };
  },
  check: (q) => (all(q)[0]! - all(q)[1]!) * 0.9,
});

const RATES = [['Buildings', 3.34], ['Plant and machinery', 5.28], ['Vehicles', 9.5], ['Office equipment', 6.33], ['Information technology equipment', 15]] as const;

const weighted = figureTemplate({
  id: 'A80.weighted-average-rate',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const land = 100 * rng.int(4, 20);
    const picked = [RATES[1], ...rng.shuffle([RATES[0], RATES[2], RATES[3], RATES[4]]).slice(0, 2)];
    const rows = picked.map(([l, r], i) => ({ l, rate: r, cost: i === 0 ? 100 * rng.int(20, 60) : 100 * rng.int(3, 15) }));
    const w = weightedDepreciation([{ cost: land, rate: 0 }, ...rows]);
    const d = Math.round(w.depreciation * 100) / 100;
    const simple = rows.reduce((s, r) => s + r.rate, 0) / rows.length;
    return {
      text: `What is the weighted average rate of depreciation of ${pickGenerator(rng)} for the tariff?`,
      tables: [{ head: ['Asset', 'Cost, ₹ lakh', 'Rate'], rows: [['Land owned by the company', lk(land), 'Nil'], ...rows.map((r) => [r.l, lk(r.cost), `${toDecimals(r.rate, 2)}%`])] }],
      conventions: ['Give the rate to two decimal places.'],
      hints: ['Total depreciation over total cost. One asset is left out of the cost.'],
      working: [
        { title: 'Depreciation', text: `${rows.map((r) => `${lk(r.cost)} × ${toDecimals(r.rate, 2)}%`).join(' + ')} = ${lk(d)}` },
        { title: 'Cost without land', text: `${rows.map((r) => lk(r.cost)).join(' + ')} = ${lk(w.cost)}` },
        { title: 'Rate', text: `${lk(d)} ÷ ${lk(w.cost)} × 100 = ${toDecimals(w.rate, 2)}%` },
      ],
      explanation: 'Each rate counts as much as the cost behind it. Owned land has no depreciation and is left out.',
      answer: w.rate,
      errors: [
        err((w.depreciation / (w.cost + land)) * 100, 'Left the land in the cost.', 'Owned land is not depreciated.', true),
        err(simple, 'Took the simple average of the rates.', 'The assets differ widely in cost.'),
        err(rows.reduce((s, r) => s + r.rate, 0) / 4, 'Took a simple average, with the land as a rate of nil.', 'The rates have to be weighted by cost, and the land left out.'),
        err(w.rate * 0.9, 'Took 90% of the rate.', 'The salvage value is already allowed for in the rates.'),
      ],
    };
  },
  check: (q) => {
    const rows = rowsOf(q).slice(1);
    const cost = rows.reduce((s, r) => s + readNumber(r[1]), 0);
    return rows.reduce((s, r) => s + readNumber(r[1]) * parseFloat(r[2]!), 0) / cost;
  },
});

// ---------------------------------------------------------------- c5: equity and loan

const equityBase = figureTemplate({
  id: 'A80.loan-for-the-tariff',
  conceptId: 'c5',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const cost = 100 * rng.int(20, 90);
    const pct = rng.pick([20, 24, 25, 36, 40, 45]);
    const eq = (cost * pct) / 100;
    const f = tariffFunding(cost, eq);
    return {
      text: `${pickGenerator(rng)} built a new power station for ${lakh(cost)}. It put in equity of ${lakh(eq)} and borrowed the rest. Which amount is treated as loan when its tariff is worked out, in ₹ lakh?`,
      conventions: ['The debt-equity ratio for the tariff is 70 : 30. Equity above 30% counts as loan. If equity is below 30%, the actual equity is taken.'],
      hints: ['First compare the equity with 30% of the cost.'],
      working: [
        { title: '30% of the cost', text: `${lk(cost)} × 30% = ${lk(cost * 0.3)}` },
        { title: 'Equity that counts', text: `the lower of ${lk(eq)} and ${lk(cost * 0.3)} = ${lk(f.equity)}` },
        { title: 'Loan', text: `${lk(cost)} − ${lk(f.equity)} = ${lk(f.loan)}` },
      ],
      explanation: 'Equity earns a higher rate than a loan. The limit keeps the tariff from growing with extra equity.',
      answer: f.loan,
      errors: [
        pct > 30
          ? err(cost - eq, 'Took the sum that was borrowed.', 'Equity above 30% is treated as a loan too.', true)
          : err(cost * 0.7, 'Took 70% of the cost.', 'Equity is below 30%, so the actual equity is taken.', true),
        err(f.equity, 'Took the equity.', 'The question asks for the loan.'),
        err(cost, 'Took the whole cost.', 'A part of it was paid with equity.'),
        err(cost / 2, 'Split the cost in halves.', 'The ratio is 70 : 30.'),
        err(cost * 0.8, 'Used 80 : 20.', 'The ratio is 70 : 30.'),
      ],
    };
  },
  check: (q) => all(q)[0]! - Math.min(all(q)[1]!, all(q)[0]! * 0.3),
});

const roe = figureTemplate({
  id: 'A80.return-on-equity',
  conceptId: 'c5',
  difficulty: 'medium',
  format: TWO_PLACES,
  build(rng) {
    const cost = 200 * rng.int(15, 60);
    const add = 200 * rng.int(1, 6);
    const rate = rng.pick([15, 15.5, 16.5, 17]);
    const open = cost * 0.3;
    const ans = returnOnEquity(open, add, rate);
    return {
      text: `The approved capital cost of a power station was ${lakh(cost)} on 1 April 2025. During ${YEAR} additional capital cost of ${lakh(add)} was allowed. What is the return on equity for ${YEAR}, in ₹ lakh?`,
      conventions: [`Equity is 30% of capital cost. The rate of return is ${rate}% on the average equity of the year.`],
      hints: ['Find the equity at the start and at the end.'],
      working: [
        { title: 'Equity at the start', text: `${lk(cost)} × 30% = ${lk(open)}` },
        { title: 'Equity at the end', text: `${lk(open)} + ${lk(add)} × 30% = ${lk(open + add * 0.3)}` },
        { title: 'Average', text: `(${lk(open)} + ${lk(open + add * 0.3)}) ÷ 2 = ${lk(open + add * 0.15)}` },
        { title: 'Return', text: `${lk(open + add * 0.15)} × ${rate}% = ${lk(Math.round(ans * 100) / 100)}` },
      ],
      explanation: 'The new works were in use for a part of the year. The average is a simple way to allow for this.',
      answer: ans,
      errors: [
        err((open * rate) / 100, 'Used the equity at the start.', 'Additional capital cost raises the equity during the year.', true),
        err(((open + add * 0.3) * rate) / 100, 'Used the equity at the end.', 'The return is on the average of the year.'),
        err(((open + add / 2) * rate) / 100, 'Took the whole addition as equity.', 'Only 30% of it is equity.'),
        err(((open - add * 0.15) * rate) / 100, 'Deducted the new equity.', 'New works raise the equity.'),
      ],
    };
  },
  check: (q) => ((all(q)[0]! + all(q)[1]! / 2) * 0.3 * parseFloat(/return is ([\d.]+)%/.exec(q.conventions.join(' '))![1]!)) / 100,
});

const loan = figureTemplate({
  id: 'A80.interest-on-the-normative-loan',
  conceptId: 'c5',
  difficulty: 'complex',
  format: TWO_PLACES,
  build(rng) {
    const open = 100 * rng.int(15, 60);
    const add = 100 * rng.int(1, 6);
    const dep = 20 * rng.int(6, 20);
    const rate = rng.pick([8, 8.5, 9, 9.5, 10]);
    const x = loanInterest(open, add, dep, rate);
    if (Math.abs(add * 0.7 - dep) < 40) return null;
    return {
      text: `For its tariff a power station has a loan of ${lakh(open)} outstanding on 1 April 2025. Additional capital cost of ${lakh(add)} was allowed in ${YEAR}. Depreciation allowed for the year is ${lakh(dep)}. The weighted average rate of interest on the company’s real loans is ${rate}%. What interest on loan does the tariff include for ${YEAR}, in ₹ lakh?`,
      conventions: ['70% of the additional capital cost is loan. The repayment of the year is taken as equal to the depreciation. Interest is on the average loan.'],
      hints: ['How does the loan move from the start to the end of the year?'],
      working: [
        { title: 'Loan at the end', text: `${lk(open)} + ${lk(add)} × 70% − ${lk(dep)} = ${lk(x.closing)}` },
        { title: 'Average', text: `(${lk(open)} + ${lk(x.closing)}) ÷ 2 = ${lk((open + x.closing) / 2)}` },
        { title: 'Interest', text: `${lk((open + x.closing) / 2)} × ${rate}% = ${lk(Math.round(x.interest * 100) / 100)}` },
      ],
      explanation: 'Consumers pay depreciation through the tariff, and the regulations treat it as the money for repayment. What the company really repays does not matter here.',
      answer: x.interest,
      errors: [
        err((open * rate) / 100, 'Used the loan at the start.', 'The loan changes during the year.', true),
        err(((open + add * 0.35) * rate) / 100, 'Left out the repayment.', 'Depreciation counts as repayment even if the bank was paid nothing.'),
        err((x.closing * rate) / 100, 'Used the loan at the end.', 'Interest is on the average.'),
        err(((open + add / 2 - dep / 2) * rate) / 100, 'Took the whole addition as loan.', '30% of it is equity.'),
        err(((open - add * 0.35 + dep / 2) * rate) / 100, 'Turned both movements round.', 'New works raise the loan, depreciation lowers it.'),
      ],
    };
  },
  check: (q) => {
    const [o, a, d] = all(q) as [number, number, number];
    return ((2 * o + 0.7 * a - d) / 2) * (parseFloat(/real loans is ([\d.]+)%/.exec(q.prompt.text)![1]!) / 100);
  },
});

// ---------------------------------------------------------------- c6: working capital, fixed cost, incentive, cost per unit

const fixedCost = figureTemplate({
  id: 'A80.annual-fixed-cost',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const t = (a: number, b: number) => 10 * rng.int(a, b);
    const x = { roe: t(15, 60), int: t(15, 60), dep: t(15, 60), wc: t(3, 14), om: t(20, 70), fuel: t(80, 250), oil: t(3, 14) };
    const ans = x.roe + x.int + x.dep + x.wc + x.om;
    return {
      text: `These costs of a coal-fired power station of ${pickGenerator(rng)} have been approved for ${YEAR}. What is its annual fixed cost, which the capacity charge recovers, in ₹ lakh?`,
      tables: [lakhs([['Return on equity', x.roe], ['Interest on loan', x.int], ['Depreciation', x.dep], ['Interest on working capital', x.wc], ['Operation and maintenance', x.om], ['Coal', x.fuel], ['Secondary fuel oil', x.oil]])],
      hints: ['Which costs remain if the station makes no electricity?'],
      working: [{ title: 'Annual fixed cost', text: `${lk(x.roe)} + ${lk(x.int)} + ${lk(x.dep)} + ${lk(x.wc)} + ${lk(x.om)} = ${lk(ans)}` }],
      explanation: 'The fixed cost has five parts. Fuel is recovered by the energy charge.',
      answer: ans,
      errors: [
        err(ans + x.fuel + x.oil, 'Added the fuel.', 'Coal and oil belong to the energy charge.', true),
        err(ans - x.roe, 'Left out the return on equity.', 'The tariff also pays for the owners’ money.'),
        err(ans + x.oil, 'Added the fuel oil.', 'It is fuel, although it is only a small part.'),
        err(ans - x.wc, 'Left out the interest on working capital.', 'It is one of the five parts.'),
      ],
    };
  },
  check: (q) => val(q, 'Return on equity') + val(q, 'Interest on loan') + val(q, 'Depreciation') + val(q, 'Interest on working capital') + val(q, 'Operation and maintenance'),
});

const working = figureTemplate({
  id: 'A80.interest-on-working-capital',
  conceptId: 'c6',
  difficulty: 'medium',
  format: TWO_PLACES,
  build(rng) {
    const om = 60 * rng.int(4, 20);
    const fixed = om + 40 * rng.int(8, 30);
    const rate = rng.pick([10, 11, 12]);
    const rec = (fixed * 45) / 360;
    const spares = (om * 15) / 100;
    const month = om / 12;
    const total = rec + spares + month;
    const ans = (total * rate) / 100;
    return {
      text: `A transmission company has an annual fixed cost of ${lakh(fixed)}, which includes operation and maintenance expenses of ${lakh(om)}. What interest on working capital does its tariff include, in ₹ lakh?`,
      conventions: [`Working capital covers receivables for 45 days of annual fixed cost, spares of 15% of operation and maintenance expenses, and these expenses for one month. Take 360 days to a year and interest of ${rate}%.`],
      hints: ['Three parts. Only one is worked on the whole fixed cost.'],
      working: [
        { title: 'Receivables', text: `${lk(fixed)} × 45 ÷ 360 = ${lk(rec)}` },
        { title: 'Spares', text: `${lk(om)} × 15% = ${lk(spares)}` },
        { title: 'Expenses of a month', text: `${lk(om)} ÷ 12 = ${lk(month)}` },
        { title: 'Interest', text: `(${lk(rec)} + ${lk(spares)} + ${lk(month)}) × ${rate}% = ${lk(total)} × ${rate}% = ${lk(Math.round(ans * 100) / 100)}` },
      ],
      explanation: 'The working capital is worked out from rules and not from the accounts. The company receives this interest whatever it really borrows.',
      answer: ans,
      errors: [
        err((rec * rate) / 100, 'Took the receivables only.', 'Spares and one month of expenses are added.', true),
        err(((rec + (fixed * 15) / 100 + month) * rate) / 100, 'Worked the spares on the whole fixed cost.', 'They are 15% of operation and maintenance expenses.'),
        err(((rec + spares) * rate) / 100, 'Left out the expenses of one month.', 'They are the third part.'),
        err(((rec + spares + om) * rate) / 100, 'Took the expenses of a whole year.', 'One month is covered.'),
      ],
    };
  },
  check: (q) => {
    const r = parseFloat(/interest of (\d+)%/.exec(q.conventions.join(' '))![1]!);
    return ((all(q)[0]! / 8 + all(q)[1]! * 0.15 + all(q)[1]! / 12) * r) / 100;
  },
});

const incentive = figureTemplate({
  id: 'A80.incentive-for-extra-units',
  conceptId: 'c6',
  difficulty: 'medium',
  format: TWO_PLACES,
  build(rng) {
    const mw = 100 * rng.int(2, 10);
    const [norm, real] = [85, 85 + rng.int(2, 9)];
    const paise = 5 * rng.int(8, 16);
    // Units in lakh kWh: MW × 1,000 × 8,760 hours ÷ 1,00,000.
    const full = mw * 87.6;
    const f = (pct: number) => (((full * pct) / 100) * paise) / 100;
    const ans = f(real - norm);
    return {
      text: `A power station of ${mw} MW could make ${lk(Math.round(full))} lakh units in a year. Its normative plant load factor is ${norm}%. In ${YEAR} it reached ${real}%. The incentive is ${paise} paise for each unit above the norm. What incentive does it earn, in ₹ lakh?`,
      hints: ['Only the units above the norm earn the incentive.'],
      working: [
        { title: 'Extra units', text: `${lk(Math.round(full))} lakh × (${real}% − ${norm}%) = ${lk(Math.round(full * (real - norm)) / 100)} lakh` },
        { title: 'Incentive', text: `${lk(Math.round(full * (real - norm)) / 100)} × ${paise} ÷ 100 = ${lk(Math.round(ans * 100) / 100)}` },
      ],
      explanation: 'The fixed cost is recovered at the norm. The incentive rewards a station that makes more of its capacity.',
      answer: ans,
      errors: [
        err(f(100 - norm), 'Took all units from the norm to full capacity.', `The station reached ${real}% and not 100%.`, true),
        err(f(100 - real), 'Took the units that were not made.', 'The incentive is for units above the norm.'),
        err((f(real - norm) * real) / 100, 'Took the percentage twice.', 'The extra units are a percentage of full capacity.'),
        err(f(real - norm - 1), 'Counted one per cent too few.', `From ${norm}% to ${real}% there are ${real - norm} points.`),
      ],
    };
  },
  check: (q) => (grab(q, /make ([\d,]+) lakh/) * (grab(q, /reached (\d+)%/) - grab(q, /factor is (\d+)%/)) * grab(q, /incentive is (\d+) paise/)) / 10_000,
});

const perUnit = figureTemplate({
  id: 'A80.charge-for-each-unit',
  conceptId: 'c6',
  difficulty: 'complex',
  format: { ...RUPEES, dp: 2, text: (n) => `₹ ${toDecimals(n, 2)}`, roundingNote: 'Amounts in the options are rounded to two decimal places.' },
  build(rng) {
    const units = 100 * rng.int(10, 40);
    const parts = { roe: 10 * rng.int(20, 60), int: 10 * rng.int(20, 60), dep: 10 * rng.int(20, 60), om: 10 * rng.int(20, 60), wc: 10 * rng.int(3, 12) };
    const fixed = sum(Object.values(parts));
    const own = rng.pick([5, 6, 8, 10]);
    const fuel = Math.round(units * (1.6 + rng.next()) / 10) * 10;
    const sent = (units * (100 - own)) / 100;
    const ans = (fixed + fuel) / sent;
    return {
      text: `A power station makes ${lk(units)} lakh units in ${YEAR} and uses ${own}% of them itself. Its costs in ₹ lakh are given below. How much has it to charge for each unit sent out, to recover capacity charge and energy charge?`,
      tables: [lakhs([['Return on equity', parts.roe], ['Interest on loan', parts.int], ['Depreciation', parts.dep], ['Operation and maintenance', parts.om], ['Interest on working capital', parts.wc], ['Fuel', fuel]])],
      hints: ['Only the units that leave the station can be charged for.'],
      working: [
        { title: 'Units sent out', text: `${lk(units)} × ${100 - own}% = ${lk(sent)} lakh` },
        { title: 'All costs', text: `fixed ${lk(fixed)} + fuel ${lk(fuel)} = ${lk(fixed + fuel)}` },
        { title: 'For each unit', text: `${lk(fixed + fuel)} ÷ ${lk(sent)} = ₹ ${toDecimals(ans, 2)}` },
      ],
      explanation: 'The units that a station uses itself bring in no money. Their cost is spread over the units sold.',
      answer: ans,
      errors: [
        err((fixed + fuel) / units, 'Divided by all units made.', 'The station cannot charge for units that it uses itself.', true),
        err(fuel / sent, 'Took the fuel only.', 'The fixed cost has to be recovered as well.'),
        err(fixed / sent, 'Took the fixed cost only.', 'The energy charge recovers the fuel.'),
        err((fixed + fuel) / ((units * (100 - 2 * own)) / 100), 'Deducted the station’s own use twice.', 'It is deducted once from the units made.'),
        err(((fixed + fuel) / units) * (1 + (2 * own) / 100), 'Added a percentage to the charge that is twice the own use.', 'Divide by the units sent out.'),
      ],
    };
  },
  check: (q) => rowsOf(q).reduce((s, r) => s + readNumber(r[1]), 0) / (grab(q, /makes ([\d,]+) lakh/) * (1 - grab(q, /uses (\d+)%/) / 100)),
});

// ---------------------------------------------------------------- c7: replacement of an asset

const replaced = figureTemplate({
  id: 'A80.loss-on-a-replaced-asset',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const life = rng.pick([20, 25]);
    const old = life * 4 * rng.int(4, 20);
    const used = rng.int(8, life - 5);
    const book = old - (old / life) * used;
    const scrap = 4 * rng.int(2, Math.max(3, Math.floor(book / 10)));
    const next = 10 * Math.round((old * (1.6 + rng.next())) / 10);
    const ans = book - scrap;
    if (ans < 20 || Math.abs(ans - scrap) < 8) return null;
    return {
      text: `${pickSupplier(rng)} replaces a transformer that cost ${lakh(old)} and has been in use for ${used} years of a life of ${life} years. It is sold as scrap for ${lakh(scrap)}. The new transformer costs ${lakh(next)}. What loss goes to the Statement of Profit and Loss, in ₹ lakh?`,
      conventions: ['Straight-line depreciation without salvage value. The company follows the Companies Act and the accounting standards.'],
      hints: ['What is the old transformer still worth in the books?'],
      working: [
        { title: 'Value in the books', text: `${lk(old)} × ${life - used} ÷ ${life} = ${lk(book)}` },
        { title: 'Loss', text: `${lk(book)} − ${lk(scrap)} = ${lk(ans)}` },
      ],
      explanation: `The old transformer leaves the books. The whole ${lk(next)} for the new one is capital expenditure.`,
      answer: ans,
      errors: [
        err(old - scrap, 'Took the cost of the old transformer.', `${used} years of depreciation have been charged already.`, true),
        err(book, 'Left out the scrap.', 'The money received lowers the loss.'),
        err(next - old, 'Took the difference of the two costs.', 'The new transformer is an asset. Its higher price is not a loss.'),
        err((old / life) * used - scrap, 'Took the depreciation of the past.', 'What has not been written off yet is the value in the books.'),
        err(book + scrap, 'Added the scrap.', 'It is money received.'),
        err(book - old / life - scrap, 'Charged one year of depreciation too many.', `The transformer was in use for ${used} years.`),
        err(book - 2 * scrap, 'Deducted the scrap twice.', 'The money is received once.'),
      ],
    };
  },
  check: (q) => {
    const [o, s] = all(q) as [number, number];
    return o * (1 - grab(q, /for (\d+) years of/) / grab(q, /life of (\d+) years/)) - s;
  },
});

export const figureTemplates: Template[] = [deposit, interest, movingDeposits, release, balance, depreciable, weighted, equityBase, roe, loan, fixedCost, working, incentive, perUnit, replaced].map(twoMarks);
