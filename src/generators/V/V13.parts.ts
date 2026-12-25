/** V13 templates on the parts of the comparison: rents after tax (c3), the loan (c4), the cost of owning (c5) and the rate (c7). */
import { costOfOwning, each, loanByInstalment, loanInEqualParts, rateAfterTax, worth, writtenDown } from '@/engine/investment/leasing';
import type { Template } from '../api';
import {
  END_RENT, NEAREST, OTHER, PERCENT, RUPEES, annuity4, at, dec, err, f4, factors4, figureTemplate, item4, keyed, list, near, onEdge, percents, pickTerms, pickUser, rupees, sum, tidy, twoMarks,
} from './V13.shared';

const SAME = 'The firm discounts at what a loan costs it after tax.';

// ---------------------------------------------------------------- c3 rents

const levelRents = figureTemplate({
  id: 'V13.value-of-level-rents-after-tax',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { loan, tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5, 6]);
    const rent = rng.step(80_000, 6_00_000, 10_000);
    const [a, b] = [annuity4(k, n), annuity4(loan, n)];
    const net = (rent * (100 - tax)) / 100;
    const answer = near(net * a);
    if (onEdge(net * a)) return null;
    return {
      text: `${u.firm} can lease a ${u.one} for ${n} years at a rent of ${rupees(rent)} a year. Its tax rate is ${tax}%, and a loan would cost it ${loan}% before tax. What do the rents cost in money of today, after tax?`,
      tables: [list([[`Annuity factor for ${n} years at ${k}%`, f4(a)], [`Annuity factor for ${n} years at ${loan}%`, f4(b)]])],
      conventions: [END_RENT, OTHER, SAME, NEAREST],
      hints: ['How much does one rent cost once the tax is saved?', 'What does the loan cost after tax?'],
      working: [
        { title: 'Rent after tax', text: `${rupees(rent)} × ${dec(1 - tax / 100, 2)} = ${rupees(net)}` },
        { title: 'Rate', text: `${loan}% × ${dec(1 - tax / 100, 2)} = ${k}%, so the factor is ${f4(a)}` },
        { title: 'In money of today', text: `${rupees(net)} × ${f4(a)} = ${rupees(answer)}` },
      ],
      explanation: `A rent is a deduction, so the tax bill bears ${tax}% of it. Flows after tax go with a rate after tax.`,
      answer,
      errors: keyed(rng, [
        err(near(rent * a), 'Left out the tax saved on the rents.', `Each rupee of rent lowers the tax bill by ${tax} paise.`),
        err(near(net * b), 'Discounted flows after tax at the rate before tax.', `After tax the loan costs ${k}%.`),
        err(near(((rent * tax) / 100) * a), 'Gave the tax saved and not the cost.', 'The firm pays the rest of the rent itself.'),
        err(near(net * n), 'Added up the rents without discounting.', 'They fall due year after year.'),
      ], 3),
    };
  },
  check(q) {
    const [tax, loan] = percents(q) as [number, number];
    const rent = Number(/rent of ₹ ([\d,]+)/.exec(q.prompt.text)?.[1]?.replace(/,/g, ''));
    const f = q.prompt.tables?.[0]?.rows.find((r) => r[0]?.endsWith(`at ${rateAfterTax(loan, tax)}%`))?.[1];
    return near(rent * Number(f) - (rent * Number(f) * tax) / 100);
  },
});

const quote = figureTemplate({
  id: 'V13.rent-quoted-for-each-thousand',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const price = rng.step(8, 60, 2) * 1_00_000;
    const q = rng.pick([20, 22, 24, 25, 26, 28, 30, 32]);
    const tax = rng.pick([25, 30, 40]);
    const [years, year] = [rng.pick([4, 5]), (price / 1000) * q * 12];
    const answer = (year * (100 - tax)) / 100;
    return {
      text: `A leasing company offers ${u.firm} a ${u.one} that costs ${rupees(price)}. The rent for the lease of ${years} years is quoted as “₹ ${q} per thousand per month”. The tax rate is ${tax}%. What does one year of rent cost the firm after tax?`,
      conventions: ['Rents are paid month by month. Do not discount within the year.', OTHER],
      hints: ['The quote is for each ₹ 1,000 of the price, and for one month.'],
      working: [
        { title: 'Rent for a month', text: `${rupees(price)} ÷ 1,000 × ${q} = ${rupees((price / 1000) * q)}` },
        { title: 'Rent for a year', text: `× 12 = ${rupees(year)}` },
        { title: 'After tax', text: `× ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `₹ ${q} per thousand per month makes ${tidy(q * 1.2)}% of the price each year. This is not a rate of interest, as the rents also pay back the price.`,
      answer,
      errors: keyed(rng, [
        err(year, 'Gave the rent before tax.', `The rent saves ${tax}% of tax.`),
        err((price * q * (100 - tax)) / 10_000, `Read ₹ ${q} per thousand as ${q}% a year.`, 'It is a sum for each thousand, and for one month.'),
        err((year * tax) / 100, 'Gave the tax saved.', 'The question asks for what the firm bears itself.'),
        err((year * years * (100 - tax)) / 100, `Gave the rent for all ${years} years.`, 'One year is asked for.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, each1 = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    return (((price * each1) / 1000) * 12 * (100 - at(percents(q), 0))) / 100;
  },
});

const advance = figureTemplate({
  id: 'V13.rents-in-advance-with-tax-at-the-end',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { tax, k } = pickTerms(rng);
    const n = rng.pick([3, 4]);
    const rent = rng.step(1_00_000, 8_00_000, 10_000);
    const f = factors4(k, n);
    const [early, all] = [1 + sum(f.slice(0, -1)), sum(f)];
    const answer = near(rent * early - (rent * tax * all) / 100);
    if (onEdge(rent * early - (rent * tax * all) / 100)) return null;
    return {
      text: `${u.firm} is offered a ${u.one} on lease for ${n} years. The rent of ${rupees(rent)} a year has to be paid at the start of each year, the first one today. The tax on a year’s profit is settled at the end of that year, at ${tax}%. What do the rents cost in money of today, after tax?`,
      tables: [{ head: ['End of year', `Factor at ${k}%`], rows: f.map((x, i) => [String(i + 1), f4(x)]) }],
      conventions: [`Discount at ${k}%, the cost of a loan after tax.`, OTHER, 'Round the answer only, to the nearest rupee.'],
      hints: ['On which days are the rents paid? On which days is the tax saved?', 'The first rent needs no factor.'],
      working: [
        { title: 'Rents', text: `${rupees(rent)} × (1 + ${f.slice(0, -1).map(f4).join(' + ')}) = ${rupees(rent)} × ${f4(early)} = ${rupees(near(rent * early))}` },
        { title: 'Tax saved', text: `${rupees((rent * tax) / 100)} × (${f.map(f4).join(' + ')}) = ${rupees((rent * tax) / 100)} × ${f4(all)} = ${rupees(near((rent * tax * all) / 100))}` },
        { title: 'Cost', text: `${rupees(rent * early)} - ${rupees((rent * tax * all) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'Rent and tax saving belong to the same year but fall on different days. So they need two sums of factors.',
      answer,
      errors: keyed(rng, [
        err(near(((rent * (100 - tax)) / 100) * early), 'Took the tax as saved on the day of the rent.', 'Each saving comes a year after its rent.'),
        err(near(((rent * (100 - tax)) / 100) * all), 'Put the rents at the end of each year.', 'They are paid at the start, and the first one today.'),
        err(near(rent * all - (rent * tax * early) / 100), 'Exchanged the two sums of factors.', 'The rents come early, and the tax savings late.'),
        err(near(rent * (early + at(f, n - 1)) - (rent * tax * all) / 100), `Counted ${n + 1} rents.`, `Rents fall today and at the ends of years 1 to ${n - 1}.`),
      ], 2),
    };
  },
  check(q) {
    const f = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
    const rent = Number(/rent of ₹ ([\d,]+)/.exec(q.prompt.text)?.[1]?.replace(/,/g, ''));
    const tax = Number(/at (\d+)%/.exec(q.prompt.text)?.[1]);
    // Year by year: a rent today, then rent less tax saved, and at the end only the tax saved.
    const flows = [rent, ...f.map((_, i) => (i === f.length - 1 ? 0 : rent) - (rent * tax) / 100)];
    return near(flows.reduce((s, x, i) => s + x * (i === 0 ? 1 : at(f, i - 1)), 0));
  },
});

// ---------------------------------------------------------------- c7 rate

const rateOfContract = figureTemplate({
  id: 'V13.rate-for-flows-fixed-by-contract',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const u = pickUser(rng);
    const loan = rng.pick([9, 10, 11, 12, 13, 14, 15, 16, 18]);
    const tax = rng.pick([25, 30, 35, 40]);
    const equity = loan + rng.pick([4, 5, 6, 7]);
    const answer = rateAfterTax(loan, tax);
    const mixed = (answer + equity) / 2;
    return {
      text: `${u.firm} will use a ${u.one} in any case. It compares a lease with a purchase on loan. The bank asks for ${loan}%, the owners expect ${equity}%, and the firm is financed half by loans and half by its owners. The tax rate is ${tax}%. At which rate should it discount the rents and the other flows that are as certain as a loan, all taken after tax?`,
      hints: ['Which kind of finance does the lease replace?', 'Are the flows before or after tax?'],
      working: [{ title: 'Loan after tax', text: `${loan}% × ${dec(1 - tax / 100, 2)} = ${dec(answer, 2)}%` }],
      explanation: 'A rent is a promise like an instalment, and a lease takes the place of a loan. So the flows of both ways are discounted at what the loan costs after tax. The average cost of capital belongs to the question whether the asset is worth having at all.',
      answer,
      errors: keyed(rng, [
        err(loan, 'Forgot the tax saved on interest.', 'The flows are taken after tax, so the rate must be too.'),
        err(mixed, 'Took the average cost of capital.', 'This rate holds the risk of the business. Rents are as certain as instalments.'),
        err((loan + equity) / 2, 'Took an average of both rates before tax.', 'Neither the average nor a rate before tax fits these flows.'),
        err((loan * tax) / 100, 'Gave the part of the interest that the tax bears.', 'The firm bears the rest.'),
        err(equity, 'Took what the owners expect.', 'They bear the risk of the business. The rents are fixed.'),
      ], 2),
    };
  },
  check: (q) => (at(percents(q), 0) * (100 - at(percents(q), 2))) / 100,
});

// ---------------------------------------------------------------- c4 loan

const laterInterest = figureTemplate({
  id: 'V13.tax-saved-on-interest-of-a-later-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { loan: b, tax } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const y = rng.pick([2, 3]);
    const loan = rng.step(6, 50, 2) * 1_00_000;
    const inst = near(loan / annuity4(b, n));
    const rows = loanByInstalment(loan, b, inst, n, near);
    const row = rows[y - 1] ?? { opening: NaN, interest: NaN, principal: NaN };
    const save = (x: number) => near((x * tax) / 100);
    const answer = save(row.interest);
    if (onEdge((row.interest * tax) / 100)) return null;
    return {
      text: `${u.firm} buys a ${u.one} with a loan of ${rupees(loan)} at ${b}% a year. It pays the loan back in ${n} equal instalments of ${rupees(inst)}, each at the end of a year and with the interest inside. The tax rate is ${tax}%. How much tax does the interest of year ${y} save?`,
      conventions: [OTHER, NEAREST],
      hints: ['How much of the loan is still owed when the year begins?', 'What an instalment holds beyond the interest pays back the loan.'],
      working: [
        ...rows.slice(0, y - 1).map((r, i) => ({ title: `Year ${i + 1}`, text: `Interest ${rupees(r.interest)}, so ${rupees(inst)} - ${rupees(r.interest)} = ${rupees(r.principal)} is paid back. Still owed: ${rupees(r.closing)}` })),
        { title: `Interest of year ${y}`, text: `${rupees(row.opening)} × ${b}% = ${rupees(row.interest)}` },
        { title: 'Tax saved', text: `× ${tax}% = ${rupees(answer)}` },
      ],
      explanation: 'The instalment stays the same, but its two parts move: less interest each year, and more of the loan paid back. So the tax saved on interest falls from year to year.',
      answer,
      errors: keyed(rng, [
        err(save((loan * b) / 100), 'Took interest on the full loan.', `By year ${y} a part of it has been paid back.`),
        err(save(((loan - inst * (y - 1)) * b) / 100), 'Took the whole instalment as paid back.', 'A part of each instalment is interest.'),
        err(save((loan * (1 - (y - 1) / n) * b) / 100), 'Let the loan fall by equal parts.', 'With equal instalments, the part paid back grows from year to year.'),
        err(save(row.principal), 'Took tax on the part that pays back the loan.', 'Only interest is a deduction.'),
        err(row.interest, 'Gave the interest itself.', `The tax saved is ${tax}% of it.`),
      ], 3),
    };
  },
  check(q) {
    const [loan = NaN, inst = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [b, tax] = percents(q) as [number, number];
    let owed = loan;
    for (let i = 1; i < Number(/of year (\d)/.exec(q.prompt.text)?.[1]); i++) owed = owed + near((owed * b) / 100) - inst;
    return near((near((owed * b) / 100) * tax) / 100);
  },
});

const equalParts = figureTemplate({
  id: 'V13.payment-on-a-loan-in-equal-parts',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { loan: b, tax } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const y = rng.pick([2, 3]);
    const loan = rng.step(2, 12, 1) * n * 1_00_000;
    const r = loanInEqualParts(loan, b, n)[y - 1] ?? { opening: NaN, interest: NaN, principal: NaN, closing: NaN };
    const net = (interest: number) => near(r.principal + (interest * (100 - tax)) / 100);
    const answer = net(r.interest);
    if (onEdge((r.interest * (100 - tax)) / 100)) return null;
    return {
      text: `To buy a ${u.one}, ${u.firm} borrows ${rupees(loan)} at ${b}% a year. It pays back ${rupees(r.principal)} at the end of each of ${n} years, and with it the interest of the year. The tax rate is ${tax}%. How much cash does the loan take in year ${y}, after the tax saved on interest?`,
      conventions: [OTHER, NEAREST],
      hints: [`How much is still owed when year ${y} begins?`],
      working: [
        { title: 'Owed at the start of the year', text: `${rupees(loan)} - ${y - 1} × ${rupees(r.principal)} = ${rupees(r.opening)}` },
        { title: 'Interest after tax', text: `${rupees(r.opening)} × ${b}% × ${dec(1 - tax / 100, 2)} = ${rupees((r.interest * (100 - tax)) / 100)}` },
        { title: 'Cash of the year', text: `${rupees(r.principal)} + ${rupees((r.interest * (100 - tax)) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'Paying back a loan is no deduction. Only the interest saves tax, and it falls by the same sum each year.',
      answer,
      errors: keyed(rng, [
        err(net((loan * b) / 100), 'Took interest on the whole loan.', `${rupees(loan - r.opening)} has been paid back by then.`),
        err(near(r.principal + r.interest), 'Left out the tax saved on interest.', `Interest lowers the tax bill by ${tax}% of its sum.`),
        err(near(((r.principal + r.interest) * (100 - tax)) / 100), 'Took tax off the whole payment.', 'Paying back the loan is no deduction.'),
        err(net((r.closing * b) / 100), 'Took interest on what is owed at the end of the year.', 'Interest runs on what was owed all through the year.'),
      ], 3),
    };
  },
  check(q) {
    const [loan = NaN, part = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [b, tax] = percents(q) as [number, number];
    const interest = ((loan - part * (Number(/in year (\d)/.exec(q.prompt.text)?.[1]) - 1)) * b) / 100;
    return near(part + interest - (interest * tax) / 100);
  },
});

const firstYear = figureTemplate({
  id: 'V13.net-cash-of-the-buyer-in-a-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { loan: b, tax } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const price = rng.step(2, 12, 1) * n * 1_00_000;
    const inst = near(price / annuity4(b, n));
    const y = rng.pick([1, 2]);
    const rows = loanByInstalment(price, b, inst, n, near);
    const interest = rows[y - 1]?.interest ?? NaN;
    const dep = price / n;
    const net = (deductions: number) => near(inst - (deductions * tax) / 100);
    const answer = net(interest + dep);
    if (answer < 0.2 * inst || onEdge(((interest + dep) * tax) / 100)) return null;
    return {
      text: `${u.firm} buys a ${u.one} for ${rupees(price)}, all of it on a loan at ${b}%. The loan is paid back in ${n} equal instalments of ${rupees(inst)} at the end of each year, with the interest inside. The ${u.one} is written off in equal parts over ${n} years, down to nil. The tax rate is ${tax}%. What is the net cash outflow of buying in year ${y}?`,
      conventions: [OTHER, NEAREST],
      hints: ['Two things save tax for the owner of an asset bought on loan.'],
      working: [
        ...(y === 2 ? [{ title: 'Owed after year 1', text: `${rupees(price)} - (${rupees(inst)} - ${rupees(rows[0]?.interest ?? 0)}) = ${rupees(rows[1]?.opening ?? 0)}` }] : []),
        { title: `Interest of year ${y}`, text: `${rupees(rows[y - 1]?.opening ?? 0)} × ${b}% = ${rupees(interest)}` },
        { title: 'Depreciation', text: `${rupees(price)} ÷ ${n} = ${rupees(dep)}` },
        { title: 'Tax saved', text: `(${rupees(interest)} + ${rupees(dep)}) × ${tax}% = ${rupees(((interest + dep) * tax) / 100)}` },
        { title: 'Net outflow', text: `${rupees(inst)} - ${rupees(((interest + dep) * tax) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'Depreciation is no cash, but it saves tax. The part of the instalment that pays back the loan is cash, but it saves none.',
      answer,
      errors: keyed(rng, [
        err(net(interest), 'Left out the tax saved by depreciation.', 'The owner writes the asset off, and this lowers the tax bill.'),
        err(near(inst - interest - dep + ((interest + dep) * tax) / 100), 'Took the deductions off and added the tax.', 'The instalment is the cash paid. Only the tax saved comes off it.'),
        err(net(dep), 'Left out the tax saved on interest.', 'Interest is a deduction too.'),
        err(net(inst + dep), 'Took the whole instalment as a deduction.', 'The part that pays back the loan saves no tax.'),
        err(near(inst + dep - ((interest + dep) * tax) / 100), 'Added depreciation as if it were paid.', 'It is no cash. Only the tax it saves counts.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, inst = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [b, tax] = percents(q) as [number, number];
    const n = Number(/over (\d) years/.exec(q.prompt.text)?.[1]);
    const first = near((price * b) / 100);
    const interest = /buying in year 1/.test(q.prompt.text) ? first : near(((price + first - inst) * b) / 100);
    return near(inst - (interest * tax) / 100 - ((price / n) * tax) / 100);
  },
});

// ---------------------------------------------------------------- c5 owning

const owning = figureTemplate({
  id: 'V13.cost-of-owning-without-the-loan-table',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { loan, tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const dep = rng.step(1, 8, 0.5) * 1_00_000;
    const end = Math.round((dep * n * rng.pick([0.1, 0.15, 0.2, 0.25])) / 10_000) * 10_000;
    const price = dep * n + end;
    const [a, last] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const shield = (dep * tax) / 100;
    const answer = near(price - shield * a - end * last);
    if (onEdge(price - shield * a - end * last)) return null;
    return {
      text: `${u.firm} would buy a ${u.one} for ${rupees(price)}, all of it on a loan at ${loan}% over ${n} years. It would write it off in equal parts down to ${rupees(end)}, and sell it for just this sum at the end of year ${n}. The tax rate is ${tax}%. What does buying cost in money of today?`,
      tables: [list([[`Annuity factor for ${n} years at ${k}%`, f4(a)], [`Factor for the end of year ${n} at ${k}%`, f4(last)]])],
      conventions: [SAME, OTHER, NEAREST],
      hints: ['Discounted at its own rate after tax, a loan costs exactly the sum borrowed.', 'So start from the price. What makes owning cheaper than the price?'],
      working: [
        { title: 'Loan after tax', text: `All instalments less the tax saved on interest, at ${loan}% × ${dec(1 - tax / 100, 2)} = ${k}%: just the ${rupees(price)} borrowed` },
        { title: 'Tax saved by depreciation', text: `${rupees(dep)} × ${tax}% × ${f4(a)} = ${rupees(near(shield * a))}` },
        { title: 'Sale', text: `${rupees(end)} × ${f4(last)} = ${rupees(near(end * last))}, with no gain to be taxed` },
        { title: 'Cost of owning', text: `${rupees(price)} - ${rupees(shield * a)} - ${rupees(end * last)} = ${rupees(answer)}` },
      ],
      explanation: 'The table of the loan can be saved here, as the discount rate is the cost of this very loan after tax. At another rate it would be needed.',
      answer,
      errors: keyed(rng, [
        err(near(price - shield * a), 'Left out the sale.', `The ${rupees(end)} belong to the owner. A lessee does not get them.`),
        err(near(price - ((price / n) * tax * a) / 100 - end * last), 'Wrote off the whole price.', `Depreciation goes down to ${rupees(end)} only.`),
        err(near(price - shield * a - end), 'Did not discount the sale.', `The money comes at the end of year ${n}.`),
        err(near(price - end * last), 'Left out the tax saved by depreciation.', 'The owner writes the asset off.'),
        err(near(price - dep * a - end * last), 'Took off the depreciation itself.', 'It is no cash. Only the tax it saves counts.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, end = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const n = Number(/over (\d) years/.exec(q.prompt.text)?.[1]);
    const tax = Number(/tax rate is (\d+)%/.exec(q.prompt.text)?.[1]);
    const a = item4(q, 'Annuity');
    return near(costOfOwning({ price, depreciation: each((price - end) / n, n), taxPct: tax, factors: each(a / n, n) }) - end * item4(q, 'Factor'));
  },
});

const sale = figureTemplate({
  id: 'V13.what-the-sale-at-the-end-is-worth',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickUser(rng);
    const { tax, k } = pickTerms(rng);
    const price = rng.step(10, 60, 5) * 1_00_000;
    const pct = rng.pick([20, 25, 30, 40]);
    const left = price - sum(writtenDown(price, pct, 3));
    const gross = Math.round((left * rng.pick([0.6, 0.7, 1.3, 1.4, 1.5])) / 10_000) * 10_000;
    const fee = rng.pick([4, 5, 8]);
    const net = (gross * (100 - fee)) / 100;
    const f = at(factors4(k, 3), 2);
    const gain = net - left;
    const answer = near((net - (gain * tax) / 100) * f);
    if (Math.abs(gain) < 0.12 * left || onEdge((net - (gain * tax) / 100) * f)) return null;
    return {
      text: `As the owner of a ${u.one} bought for ${rupees(price)}, ${u.firm} would write off ${pct}% a year on the written down value. At the end of year 3 it would sell the ${u.one} for ${rupees(gross)} and pay a commission of ${fee}% on this price. The tax rate is ${tax}%. What is the sale worth in money of today?`,
      conventions: ['A gain over the written down value is taxed, and a loss saves tax, both on the day of the sale. Year 3 has its full depreciation.', `At ${k}%, the factor for the end of year 3 is ${f4(f)}.`, NEAREST],
      hints: ['What is the asset still worth for tax after three years?', 'The commission lowers both the cash and the gain.'],
      working: [
        { title: 'Written down value', text: `${rupees(price)} × ${dec(1 - pct / 100, 2)}³ = ${rupees(left)}` },
        { title: 'Net price', text: `${rupees(gross)} × ${dec(1 - fee / 100, 2)} = ${rupees(net)}` },
        { title: gain > 0 ? 'Tax on the gain' : 'Tax saved by the loss', text: `(${rupees(Math.max(net, left))} - ${rupees(Math.min(net, left))}) × ${tax}% = ${rupees(Math.abs(gain * tax) / 100)}` },
        { title: 'In money of today', text: `(${rupees(net)} ${gain > 0 ? '-' : '+'} ${rupees(Math.abs(gain * tax) / 100)}) × ${f4(f)} = ${rupees(answer)}` },
      ],
      explanation: gain > 0 ? 'The sale brings more than the value left for tax, so a part of the money goes to the tax office.' : 'The sale brings less than the value left for tax. This loss is a last deduction for the owner.',
      answer,
      errors: keyed(rng, [
        err(near(net * f), gain > 0 ? 'Left out the tax on the gain.' : 'Left out the tax saved by the loss.', 'Price and written down value differ, and the difference counts for tax.'),
        err(near(((net * (100 - tax)) / 100) * f), 'Taxed the whole price.', 'Only the part above the written down value is a gain.'),
        err(near((net + (gain * tax) / 100) * f), gain > 0 ? 'Added the tax on the gain.' : 'Took off the tax saved by the loss.', gain > 0 ? 'A gain costs tax.' : 'A loss saves tax.'),
        err(near((gross - ((gross - left) * tax) / 100) * f), 'Forgot the commission.', 'The seller keeps the price less the commission.'),
        err(near(net - (gain * tax) / 100), 'Did not discount.', 'The sale lies three years ahead.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, gross = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
    const [pct, fee, tax] = percents(q) as [number, number, number];
    const net = gross - (gross * fee) / 100;
    const left = price * (1 - pct / 100) ** 3;
    const f = Number(/is (\d\.\d{4})/.exec(q.conventions.join(' '))?.[1]);
    return near(worth([0, 0, (net * (100 - tax)) / 100 + (left * tax) / 100], [0, 0, f]));
  },
});

export const partTemplates: Template[] = [levelRents, quote, advance, rateOfContract, laterInterest, equalParts, firstYear, owning, sale].map((t) => twoMarks(t as Template));
