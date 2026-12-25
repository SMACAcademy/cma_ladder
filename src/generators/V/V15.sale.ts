/** V15 templates on sale and lease back: cash of the day (c2), what it costs (c3), and the new owner’s side (c4). */
import { cashFromSale, rentFor } from '@/engine/investment/leasing';
import type { Template } from '../api';
import {
  GAIN_TAXED, LESSOR_RATE, NEAREST, NO_TAX, OTHER, PERCENT_0, RUPEES, annuity4, at, computedTextTemplate, dec, err, f4, factors4, figureTemplate, grab, item4, keyed, list, near, onEdge, percents, pickSale, pickTerms, rupees, sumsIn, table, twoMarks,
} from './V15.shared';

const cash = figureTemplate({
  id: 'V15.cash-on-the-day-of-the-sale',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const tax = rng.pick([20, 25, 30]);
    const price = rng.step(40, 300, 10) * 1_00_000;
    const book = Math.round((price * rng.pick([0.4, 0.5, 0.6, 0.7])) / 1_00_000) * 1_00_000;
    const loan = Math.round((price * rng.pick([0.15, 0.2, 0.25, 0.3])) / 1_00_000) * 1_00_000;
    const answer = near(cashFromSale({ price, book, taxPct: tax, loan }));
    return {
      text: `${u.firm} sells its ${u.one} to ${u.buyer} for ${rupees(price)} and leases it back at once. Its written-down value for tax is ${rupees(book)}. A loan of ${rupees(loan)} on the ${u.one} has to be paid back on the same day. The tax rate is ${tax}%. How much cash is left for ${u.firm}?`,
      conventions: [GAIN_TAXED],
      hints: ['Only the gain is taxed, not the whole price.', 'Then take off the loan.'],
      working: [
        { title: 'Tax on the gain', text: `(${rupees(price)} - ${rupees(book)}) × ${tax}% = ${rupees(((price - book) * tax) / 100)}` },
        { title: 'Cash left', text: `${rupees(price)} - ${rupees(((price - book) * tax) / 100)} - ${rupees(loan)} = ${rupees(answer)}` },
      ],
      explanation: 'The price is not the money that the firm can use. Tax and the old loan come first.',
      answer,
      errors: keyed(rng, [
        err(near(price * (1 - tax / 100) - loan), 'Taxed the whole price.', `Only the part above ${rupees(book)} is a gain.`),
        err(price - loan, 'Left out the tax.', 'The firm sells above the written-down value, so there is a gain to be taxed.'),
        err(near(price - ((price - book) * tax) / 100), 'Forgot the loan.', 'The lender must be paid, as the asset that secures the loan is sold.'),
        err(near(price - loan - ((price - book - loan) * tax) / 100), 'Took the loan off the gain.', 'Paying back a loan is no expense for tax.'),
        err(near((price - loan) + ((price - book) * tax) / 100), 'Added the tax.', 'A gain costs tax. Only a loss would save it.'),
      ], 3),
    };
  },
  check(q) {
    const [p = NaN, b = NaN, l = NaN] = sumsIn(q.prompt.text);
    const t = (percents(q)[0] ?? NaN) / 100;
    return near(p * (1 - t) + b * t - l);
  },
});

const price = figureTemplate({
  id: 'V15.price-that-leaves-a-wanted-sum',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const tax = rng.pick([20, 25, 30, 40]);
    const book = rng.step(20, 120, 5) * 1_00_000;
    const loan = Math.round((book * rng.pick([0.4, 0.5, 0.6])) / 1_00_000) * 1_00_000;
    const want = Math.round((book * rng.pick([0.7, 0.8, 0.9, 1.0])) / 1_00_000) * 1_00_000;
    const p = (want + loan - (book * tax) / 100) / (1 - tax / 100);
    if (p <= book * 1.05 || onEdge(p)) return null;
    const answer = near(p);
    return {
      text: `${u.firm} needs ${rupees(want)} in cash. It plans to sell its ${u.one} to ${u.buyer} and to lease it back. The written-down value for tax is ${rupees(book)}, and a loan of ${rupees(loan)} on the ${u.one} falls due with the sale. The tax rate is ${tax}%. Which price leaves just the cash that is needed?`,
      conventions: [GAIN_TAXED, NEAREST],
      hints: ['After the loan and the tax, the wanted sum must be left.', 'Of each rupee of price, the firm keeps one less the tax rate. For the written-down value, no tax is due.'],
      working: [
        { title: 'Needed after tax', text: `${rupees(want)} + ${rupees(loan)} = ${rupees(want + loan)}` },
        { title: 'Free of tax by the written-down value', text: `${rupees(book)} × ${tax}% = ${rupees((book * tax) / 100)}` },
        { title: 'Price', text: `(${rupees(want + loan)} - ${rupees((book * tax) / 100)}) ÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `Check: the gain is ${rupees(answer - book)}, the tax on it ${rupees(((answer - book) * tax) / 100)}. The price less tax and loan leaves ${rupees(want)}.`,
      answer,
      errors: keyed(rng, [
        err(want + loan, 'Left out the tax.', 'At this price, the tax on the gain would be missing in the end.'),
        err(near((want + loan) / (1 - tax / 100)), 'Taxed the whole price.', 'Only the part above the written-down value is taxed.'),
        err(near((want - (book * tax) / 100) / (1 - tax / 100)), 'Forgot the loan.', 'The lender is paid out of the price.'),
        err(near(want + loan + ((want + loan - book) * tax) / 100), 'Added the tax only once.', 'The higher price is itself taxed. So divide by one less the tax rate.'),
      ], 3),
    };
  },
  check(q) {
    const [w = NaN, b = NaN, l = NaN] = sumsIn(q.prompt.text);
    const t = percents(q)[0] ?? NaN;
    // The gain after tax and the written-down value together are the wanted sum and the loan.
    return near(b + ((w + l - b) * 100) / (100 - t));
  },
});

const TERMS_OF_RENT = [['month', 12], ['quarter', 4], ['half-year', 2]] as const;
const perThousand = figureTemplate({
  id: 'V15.rent-quoted-per-thousand',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const [term, times] = rng.pick(TERMS_OF_RENT);
    // Rents of a year per ₹ 1,000, so that all rents together exceed the price.
    const [n, yearly] = rng.pick([[3, [408, 420, 432]], [4, [324, 336, 348]], [5, [276, 288, 300]]] as const);
    const share = rng.pick(yearly) / times;
    const p = rng.step(20, 200, 5) * 1_00_000;
    const book = Math.round((p * rng.pick([0.6, 0.7, 0.8])) / 1_00_000) * 1_00_000;
    const rent = (p * share) / 1000;
    const answer = rent * times;
    return {
      text: `${u.buyer} offers to buy the ${u.one} of ${u.firm} for ${rupees(p)} and to lease it back for ${n} years. It quotes a rent of ₹ ${share} per ₹ 1,000 of the price at the end of each ${term}. The ${u.one} stands in the books at ${rupees(book)}. How much rent does ${u.firm} pay in one year?`,
      hints: ['How many thousands are there in the price?', `And how often is the rent paid in a year?`],
      working: [
        { title: `Rent for one ${term}`, text: `${rupees(p)} ÷ 1,000 × ${share} = ${rupees(rent)}` },
        { title: 'Rent for one year', text: `${rupees(rent)} × ${times} = ${rupees(answer)}` },
      ],
      explanation: 'Leasing companies like to quote a rent per ₹ 1,000. Turn it into rupees, and look how often it falls due, before you compare it with a loan.',
      answer,
      errors: keyed(rng, [
        err(rent, `Stopped at the rent for one ${term}.`, `A year has ${times} of them.`),
        err((book * share * times) / 1000, 'Used the value in the books.', 'The rent is quoted on the price that the new owner pays.'),
        err(times === 12 ? rent * 4 : rent * 12, 'Counted the wrong number of rents.', `The rent falls due each ${term}, ${times} times a year.`),
        err(answer * 10, 'Read the quote as a rent per ₹ 100.', 'It is a rent for each ₹ 1,000 of the price.'),
        err(near(answer * n), `Added up all ${n} years.`, 'The question asks for one year.'),
      ], 3),
    };
  },
  check(q) {
    const s = q.prompt.text;
    const times = s.includes('end of each month') ? 12 : s.includes('end of each quarter') ? 4 : 2;
    return ((sumsIn(s)[0] ?? NaN) * grab(q, /rent of ₹ (\d+) per/) * times) / 1000;
  },
});

const hidden = figureTemplate({
  id: 'V15.rate-hidden-in-a-lease-back',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT_0,
  build(rng) {
    const u = pickSale(rng);
    const [r, n] = [rng.pick([11, 12, 13, 14, 15, 16, 17]), rng.pick([4, 5])];
    const p = rng.step(20, 200, 5) * 1_00_000;
    const end = Math.round((p * rng.pick([0.2, 0.3, 0.4])) / 1_00_000) * 1_00_000;
    const rates = [r - 4, r - 2, r, r + 2, r + 4];
    const rent = Math.round((p - end * at(factors4(r, n), n - 1)) / annuity4(r, n) / 100) * 100;
    const value = (x: number) => near(rent * annuity4(x, n) + end * at(factors4(x, n), n - 1));
    const flat = near(((rent * n - p) / n / p) * 100);
    // Rate that the table seems to show if the lost value is left out, or taken in full.
    const nearest = (f: (x: number) => number) => rates.reduce((b, x) => (Math.abs(f(x) - p) < Math.abs(f(b) - p) ? x : b));
    const without = nearest((x) => rent * annuity4(x, n));
    return {
      text: `${u.firm} sells its ${u.one} to ${u.buyer} for ${rupees(p)} and leases it back for ${n} years at ${rupees(rent)}, paid at the end of each year. If it were kept, the ${u.one} would still be worth ${rupees(end)} at the end. Which yearly rate does this money cost?`,
      tables: [table(['Rate', `Annuity factor for ${n} years`, `Factor for year ${n}`], rates.map((x) => [`${x}%`, f4(annuity4(x, n)), f4(at(factors4(x, n), n - 1))]))],
      conventions: [NO_TAX, 'Take the rate of the table at which the present value comes nearest to the price.'],
      hints: ['The firm gives up two things: the rents, and the value at the end.', 'Try the rate in the middle first.'],
      working: [
        { title: `At ${r}%`, text: `${rupees(rent)} × ${f4(annuity4(r, n))} + ${rupees(end)} × ${f4(at(factors4(r, n), n - 1))} = ${rupees(value(r))}` },
        { title: 'Compared with the price', text: `This is ${rupees(p)}, but for rounding. At ${r - 2}%, the sum would be ${rupees(value(r - 2))}, and at ${r + 2}% ${rupees(value(r + 2))}` },
      ],
      explanation: `The firm gets ${rupees(p)} today and gives up the rents and the value at the end. At ${r}% both sides are equal. This rate can be compared with a loan on the same asset.`,
      answer: r,
      errors: keyed(rng, [
        ...(without !== r ? [err(without, 'Left out the value at the end.', `The firm also gives up ${rupees(end)}. This makes the money dearer.`)] : [err(r - 4, 'Took the first rate of the table.', `At ${r - 4}%, the sum is ${rupees(value(r - 4))}, far above the price.`)]),
        ...(flat > 0 && !rates.includes(flat) ? [err(flat, 'Spread the extra rents over the years and the full price.', 'This leaves out the lost value and the fall of the debt.')] : []),
        err(near((rent / p) * 100), 'Divided the rent by the price.', 'A rent also holds a part of the price itself.'),
        err(r + 2, 'Read the next row of the table.', `At ${r + 2}%, the sum is ${rupees(value(r + 2))}, which is below the price.`),
        err(r - 2, 'Read the row before.', `At ${r - 2}%, the sum is ${rupees(value(r - 2))}, which is above the price.`),
      ], 2),
    };
  },
  check(q) {
    const [p = NaN, rent = NaN, end = NaN] = sumsIn(q.prompt.text);
    const gaps = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Math.abs(rent * Number(r[1]) + end * Number(r[2]) - p), parseFloat(r[0] ?? '')] as const);
    return gaps.sort((a, b) => a[0] - b[0])[0]?.[1] ?? NaN;
  },
});

interface Deal { price: number; book: number; n: number; end: number; rent: number; tax: number; a: number; f: number }
const gainOf = (d: Deal) => near(cashFromSale({ price: d.price, book: d.book, taxPct: d.tax }) - (d.rent * (1 - d.tax / 100) + ((d.book / d.n) * d.tax) / 100) * d.a - d.end * (1 - d.tax / 100) * d.f);
const say = (g: number) => (g > 0 ? `Sell and lease back, for a gain of ${rupees(g)}` : `Keep it, as the deal would lose ${rupees(-g)}`);

const deal = computedTextTemplate({
  id: 'V15.does-the-deal-pay',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const u = pickSale(rng);
    const { loan, tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const p = rng.step(20, 120, 5) * n * 25_000 * 4;
    const book = Math.round((p * rng.pick([0.6, 0.7, 0.8])) / (n * 1_00_000)) * n * 1_00_000;
    const end = Math.round((p * rng.pick([0.1, 0.2, 0.3])) / 1_00_000) * 1_00_000;
    const [a, f] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const none = { price: p, book, n, end, rent: 0, tax, a, f };
    const even = gainOf(none) / (a * (1 - tax / 100));
    const rent = Math.round((even * rng.pick([0.9, 0.94, 1.05, 1.1])) / 10_000) * 10_000;
    const d = { ...none, rent };
    const g = gainOf(d);
    if (Math.abs(g) < 0.01 * p || onEdge(((book / n) * tax * a) / 100, rent * (1 - tax / 100) * a, end * (1 - tax / 100) * f, g)) return null;
    const cashNow = cashFromSale({ price: p, book, taxPct: tax });
    const [r, s, e] = [near(rent * (1 - tax / 100) * a), near(((book / n) * tax * a) / 100), near(end * (1 - tax / 100) * f)];
    const slips = [
      [g + s, 'Left out the depreciation.', 'A tenant has none. The tax that it would have saved is lost.'],
      [g + e, 'Left out the value at the end.', `After ${n} years, the ${u.one} belongs to somebody else.`],
      [near(p) - r - s - e, 'Left out the tax on the gain.', `The price is ${rupees(p - book)} above the written-down value.`],
      [cashNow - near(rent * a) - s - e, 'Did not take tax off the rents.', `Of each rupee of rent, ${tax} paise come back.`],
      [cashNow - r - near((((p / n) * tax) / 100) * a) - e, 'Took depreciation on the new price.', 'The firm loses the depreciation that it would have had, and this is on its own written-down value.'],
    ] as const;
    const correct = say(g);
    const seen = new Set([correct]);
    const errors = rng.shuffle([...slips]).flatMap(([v, m, w]) => {
      const t = say(near(v));
      if (seen.has(t)) return [];
      seen.add(t);
      return [err(t, m, w)];
    });
    if (errors.length < 3) return null;
    return {
      text: `${u.firm} can sell its ${u.one} for ${rupees(p)} and lease it back for ${n} years at ${rupees(rent)}, paid at the end of each year. There is no loan on it. Is this better than keeping the ${u.one}, and by how much in money of today?`,
      tables: [list([
        ['Written-down value for tax', rupees(book)],
        ['Depreciation if kept', `${rupees(book / n)} a year, down to nil`],
        [`Sale after ${n} years if kept, before tax`, rupees(end)],
        ['Tax rate', `${tax}%`],
        ['Loan rate before tax', `${loan}%`],
        [`Annuity factor at ${k}%`, f4(a)],
        [`Factor for year ${n} at ${k}%`, f4(f)],
      ])],
      conventions: [`${GAIN_TAXED} The later sale would be a gain in full. ${OTHER}`, 'Discount at what a loan costs after tax. Round each present value to the nearest rupee.'],
      hints: ['What does the firm have today after tax?', 'It gives up three things: rents after tax, tax saved by depreciation, and the later sale after tax.'],
      working: [
        { title: 'Cash today', text: `${rupees(p)} - (${rupees(p)} - ${rupees(book)}) × ${tax}% = ${rupees(cashNow)}` },
        { title: 'Rents after tax', text: `${rupees(rent)} × ${dec(1 - tax / 100, 2)} × ${f4(a)} = ${rupees(r)}` },
        { title: 'Tax saving lost', text: `${rupees(book / n)} × ${tax}% × ${f4(a)} = ${rupees(s)}` },
        { title: 'Later sale lost', text: `${rupees(end)} × ${dec(1 - tax / 100, 2)} × ${f4(f)} = ${rupees(e)}` },
        { title: g > 0 ? 'Gain' : 'Loss', text: `${rupees(Math.max(cashNow, r + s + e))} - ${rupees(Math.min(cashNow, r + s + e))} = ${rupees(Math.abs(g))}` },
      ],
      explanation: g > 0 ? 'The cash of today is worth more than all that the firm gives up. A loan would have cost it more.' : `The money of this deal is dearer than a loan at ${loan}%. The firm should borrow on the ${u.one} instead, if it can.`,
      correct,
      errors: errors.slice(0, 3).map((x, i) => (i === 0 ? { ...x, key: true } : x)),
    };
  },
  check(q) {
    const [p = NaN, rent = NaN] = sumsIn(q.prompt.text);
    const row = (s: string) => item4(q, s);
    const n = grab(q, /for (\d) years/);
    const t = row('Tax rate') / 100;
    const [a, f] = [row('Annuity'), row('Factor')];
    const total = near(rent * (1 - t) * a) + near((row('Written') / n) * t * a) + near(row('Sale after') * (1 - t) * f);
    return say(near(p - (p - row('Written')) * t) - total);
  },
});

const highest = figureTemplate({
  id: 'V15.highest-rent-for-the-seller',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const { loan, tax, k } = pickTerms(rng);
    const n = rng.pick([3, 4, 5]);
    const p = rng.step(20, 120, 5) * 1_00_000;
    const book = Math.round((p * rng.pick([0.5, 0.6, 0.7])) / (n * 1_00_000)) * n * 1_00_000;
    const a = annuity4(k, n);
    const cashNow = cashFromSale({ price: p, book, taxPct: tax });
    const lost = near(((book / n) * tax * a) / 100);
    const answer = near(rentFor(cashNow - lost, a, tax));
    if (onEdge(((book / n) * tax * a) / 100, rentFor(cashNow - lost, a, tax))) return null;
    return {
      text: `${u.firm} is offered ${rupees(p)} for its ${u.one}, which it would lease back for ${n} years. Its written-down value for tax is ${rupees(book)}. If kept, it would be written off in equal parts over the same ${n} years and then be worth nothing. The firm pays tax at ${tax}% and borrows at ${loan}% before tax. The annuity factor at ${k}% is ${f4(a)}. Up to which rent, paid at the end of each year, does the deal pay for ${u.firm}?`,
      conventions: [GAIN_TAXED + ' ' + OTHER, 'Discount at what a loan costs after tax. Round each present value to the nearest rupee.'],
      hints: ['Start with the cash after tax. Which tax saving does the firm lose?', 'What is left may be spent on rents after tax.'],
      working: [
        { title: 'Cash today', text: `${rupees(p)} - ${rupees(p - book)} × ${tax}% = ${rupees(cashNow)}` },
        { title: 'Tax saving lost', text: `${rupees(book / n)} × ${tax}% × ${f4(a)} = ${rupees(lost)}` },
        { title: 'Highest rent', text: `${rupees(cashNow - lost)} ÷ ${f4(a)} ÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: 'At a higher rent, a loan would be the cheaper way to get the same cash. The tax on the gain and the lost depreciation both lower the limit.',
      answer,
      errors: keyed(rng, [
        err(near(rentFor(cashNow, a, tax)), 'Left out the depreciation.', 'After the sale, the firm has no asset to write off any more.'),
        err(near(rentFor(p - lost, a, tax)), 'Left out the tax on the gain.', `${rupees(((p - book) * tax) / 100)} of the price goes to the tax office.`),
        err(near((cashNow - lost) / a), 'Stopped at the rent after tax.', 'The rent of the contract is before tax, so divide once more.'),
        err(near(rentFor((p * (100 - tax)) / 100 - lost, a, tax)), 'Taxed the whole price.', `Only the ${rupees(p - book)} above the written-down value are a gain.`),
        err(near((cashNow - lost) / n / (1 - tax / 100)), 'Spread the sum over the years without interest.', 'Rents fall due later, so the annuity factor is needed.'),
        err(near(rentFor(p - near(((p / n) * tax * a) / 100), a, tax)), 'Treated the firm like a buyer of a new asset.', 'It sells at a gain, which is taxed, and loses only the depreciation on its own written-down value.'),
      ], 3),
    };
  },
  check(q) {
    const [p = NaN, b = NaN] = sumsIn(q.prompt.text);
    const t = (percents(q)[0] ?? NaN) / 100;
    const [n, a] = [grab(q, /back for (\d) years/), grab(q, /% is (\d\.\d{4})/)];
    return near(((p - (p - b) * t - near((b / n) * t * a)) / a) / (1 - t));
  },
});

const saving = figureTemplate({
  id: 'V15.new-owners-tax-saving',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const [dep, tax] = [rng.pick([10, 15, 30, 40]), rng.pick([25, 30])];
    const first = rng.step(60, 240, 20) * 1_00_000;
    const book = Math.round((first * rng.pick([0.4, 0.5, 0.55, 0.6])) / 1_00_000) * 1_00_000;
    const p = Math.round((book * rng.pick([1.3, 1.4, 1.5])) / 1_00_000) * 1_00_000;
    const save = (base: number) => near((base * dep * tax) / 10_000);
    const answer = save(book);
    return {
      text: `${u.firm} bought a ${u.one} for ${rupees(first)} some years ago and has used it in its business and claimed depreciation on it. Its written-down value for tax is now ${rupees(book)}. It sells the ${u.one} to ${u.buyer} for ${rupees(p)} and leases it back on the same day. ${u.buyer} pays tax at ${tax}%. How much tax does depreciation save the new owner in its first full year?`,
      conventions: [`The rate of depreciation is ${dep}% a year on the written-down value. The asset is in use for the whole year. Work with the income tax law of India as it stands in December 2026.`],
      hints: ['The law does not want one and the same asset to be written off twice.', 'Which value counts as the cost of the new owner here?'],
      working: [
        { title: 'Cost for tax', text: `Written-down value of the seller, and not the price: ${rupees(book)}` },
        { title: 'Depreciation', text: `${rupees(book)} × ${dep}% = ${rupees((book * dep) / 100)}` },
        { title: 'Tax saved', text: `× ${tax}% = ${rupees(answer)}` },
      ],
      explanation: 'If an asset is sold and given back on lease to the one who has claimed depreciation on it, the new owner takes over the seller’s written-down value as its cost. A higher price brings no more depreciation. So the usual tax gain of a lessor is small here.',
      answer,
      errors: keyed(rng, [
        err(save(p), 'Took the price for the cost.', 'In an ordinary purchase this is right. In a sale and lease back, the seller’s written-down value counts.'),
        err(save(first), 'Took the first cost of the seller.', 'A part of it has been written off already.'),
        err(near((book * dep) / 100), 'Stopped at the depreciation.', `Only ${tax}% of it is saved as tax.`),
        err(save(p - book), 'Wrote off only the gain.', 'It is just the other way round: the gain is what cannot be written off.'),
      ], 2),
    };
  },
  check(q) {
    const [, b = NaN] = sumsIn(q.prompt.text);
    return near((b * (percents(q)[0] ?? NaN) * Number(/is (\d+)% a year/.exec(q.conventions.join(' '))?.[1])) / 10_000);
  },
});

const ownerRent = figureTemplate({
  id: 'V15.rent-that-the-new-owner-needs',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickSale(rng);
    const [tax, k, n] = [rng.pick([25, 30, 40]), rng.pick([8, 9, 10, 11, 12]), rng.pick([4, 5])];
    const p = rng.step(20, 120, 5) * n * 1_00_000;
    const book = Math.round((p * rng.pick([0.5, 0.6, 0.7, 0.8])) / (n * 1_00_000)) * n * 1_00_000;
    const end = Math.round((p * rng.pick([0.1, 0.2])) / 1_00_000) * 1_00_000;
    const [a, f] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const rent = (base: number, last = near(end * (1 - tax / 100) * f)) => near(rentFor(p - near(((base / n) * tax * a) / 100) - last, a, tax));
    const [s, e] = [near(((book / n) * tax * a) / 100), near(end * (1 - tax / 100) * f)];
    const answer = rent(book);
    if (onEdge(((book / n) * tax * a) / 100, end * (1 - tax / 100) * f, rentFor(p - s - e, a, tax))) return null;
    return {
      text: `${u.buyer} pays ${rupees(p)} for the ${u.one} of ${u.firm} and lets it back to ${u.firm} for ${n} years. For tax, it may only write off the ${rupees(book)} at which the seller had it, in equal parts over the ${n} years. It expects to sell the ${u.one} for ${rupees(end)} at the end. It pays tax at ${tax}% and wants ${k}% a year after tax. Which rent does it need at the end of each year?`,
      tables: [list([[`Annuity factor for ${n} years at ${k}%`, f4(a)], [`Factor for the end of year ${n} at ${k}%`, f4(f)]])],
      conventions: [`The sale at the end is taxed in full, as nothing is left to be written off. ${LESSOR_RATE}`, 'Round each present value to the nearest rupee.'],
      hints: ['The price is one figure, the base of the depreciation another.', 'Price, less tax saved, less the sale after tax: this much must come from the rents.'],
      working: [
        { title: 'Tax saved by depreciation', text: `${rupees(book / n)} × ${tax}% × ${f4(a)} = ${rupees(s)}` },
        { title: 'Sale after tax', text: `${rupees(end)} × ${dec(1 - tax / 100, 2)} × ${f4(f)} = ${rupees(e)}` },
        { title: 'Rent', text: `(${rupees(p)} - ${rupees(s)} - ${rupees(e)}) ÷ ${f4(a)} ÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `With depreciation on the full price, a rent of ${rupees(rent(p))} would do. The limit on the write-off makes this lease back dearer by ${rupees(answer - rent(p))} a year.`,
      answer,
      errors: keyed(rng, [
        err(rent(p), 'Wrote off the full price.', 'The seller has already claimed a part. The new owner can only go on from its written-down value.'),
        err(rent(book, near(end * f)), 'Left the sale at the end untaxed.', 'Nothing is left to be written off, so the whole price is a gain.'),
        err(near((p - s - e) / a), 'Stopped at the rent after tax.', 'Rents are taxed, so divide by one less the tax rate.'),
        err(near(rentFor(book - s - e, a, tax)), 'Let the rents cover the written-down value only.', 'The lessor has paid the full price and wants it back.'),
        err(near(rentFor(p - e, a, tax)), 'Left out the tax saved by depreciation.', 'The new owner may still write off the seller’s written-down value.'),
      ], 2),
    };
  },
  check(q) {
    const [p = NaN, b = NaN, end = NaN] = sumsIn(q.prompt.text);
    const t = percents(q)[0] ?? NaN;
    const n = grab(q, /for (\d) years/);
    const [a, f] = [item4(q, 'Annuity'), item4(q, 'Factor')];
    return near((p - near(((b / n) * t * a) / 100) - near(((end * (100 - t)) / 100) * f)) / a / (1 - t / 100));
  },
});

export const saleTemplates: Template[] = ([cash, price, perThousand, hidden, deal, highest, saving, ownerRent] as Template[]).map(twoMarks);
