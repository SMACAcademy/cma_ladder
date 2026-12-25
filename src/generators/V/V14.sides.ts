/** V14 templates on the two sides of the table: the lessee’s highest rent (c1), the lessor’s lowest (c2), the room between (c3), rents in advance and changes (c6). */
import { rentFor, worth, writtenDown } from '@/engine/investment/leasing';
import type { Template } from '../api';
import {
  LESSOR_RATE, NEAREST, NO_TAX, OTHER, RUPEES, annuity4, at, columnOf, computedTextTemplate, dec, err, f4, factors4, figureTemplate, item4, keyed, list, near, onEdge, percents, pickLease, pickTerms, rupees, sum, sumsIn, tidy, twoMarks, yearly,
} from './V14.shared';

const minus = (a: number, ...bs: number[]) => [rupees(a), ...bs.map((b) => rupees(b))].join(' - ');

const lesseeEasy = figureTemplate({
  id: 'V14.lessees-highest-rent',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const { loan, tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5, 6]);
    const cost = rng.step(5, 60, 0.5) * 1_00_000;
    const [a, b] = [annuity4(k, n), annuity4(loan, n)];
    const answer = near(rentFor(cost, a, tax));
    return {
      text: `To own a ${u.one} for ${n} years would cost ${u.firm} ${rupees(cost)} in money of today, after all tax savings and the sale at the end. The tax rate is ${tax}%, and the firm’s loans cost ${loan}% before tax. Up to which rent, paid at the end of each year, is a lease no dearer than owning?`,
      tables: [list([[`Annuity factor for ${n} years at ${k}%`, f4(a)], [`Annuity factor for ${n} years at ${loan}%`, f4(b)]])],
      conventions: [OTHER, 'Discount at what a loan costs after tax.', NEAREST],
      hints: ['At this rent, the rents after tax are worth just as much as the cost of owning.', 'So how much is one rent after tax, and how much before tax?'],
      working: [
        { title: 'One rent after tax', text: `${rupees(cost)} ÷ ${f4(a)} = ${rupees(cost / a)}` },
        { title: 'Before tax', text: `÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `At a higher rent the firm should buy. This is the lessee’s break-even rent. The step from after tax to before tax is a division, since ${tax} paise of each rupee of rent come back.`,
      answer,
      errors: keyed(rng, [
        err(near(cost / a), 'Stopped at the rent after tax.', 'The lessor gets the rent before tax. The firm saves tax on it.'),
        err(near((cost / a) * (1 - tax / 100)), 'Multiplied by one less the tax rate.', 'Going back from after tax to before tax needs a division.'),
        err(near(rentFor(cost, b, tax)), 'Took the rate before tax.', `After tax, a loan costs ${k}%.`),
        ...(tax === 50 ? [] : [err(near(cost / a / (tax / 100)), 'Divided by the tax rate.', 'The firm bears the rest of the rent, so divide by one less the tax rate.')]),
        err(near(cost / n / (1 - tax / 100)), 'Spread the cost without interest.', 'Rents fall due over the years, so the factor is needed.'),
      ], 3),
    };
  },
  check(q) {
    const [tax, loan] = percents(q) as [number, number];
    const f = q.prompt.tables?.[0]?.rows.find((r) => r[0]?.endsWith(`at ${tidy((loan * (100 - tax)) / 100)}%`))?.[1];
    return near((sumsIn(q.prompt.text)[0] ?? NaN) / Number(f) / (1 - tax / 100));
  },
});

const lesseeFull = figureTemplate({
  id: 'V14.lessees-highest-rent-from-the-facts',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const { tax, k } = pickTerms(rng);
    const n = rng.pick([4, 5]);
    const dep = rng.step(1, 8, 0.5) * 1_00_000;
    const end = Math.round((dep * n * rng.pick([0.1, 0.15, 0.2, 0.25])) / 10_000) * 10_000;
    const price = dep * n + end;
    const care = Math.round((price * rng.pick([0.03, 0.04, 0.05])) / 1000) * 1000;
    const [a, last] = [annuity4(k, n), at(factors4(k, n), n - 1)];
    const [shield, cared, sale] = [near(((dep * tax) / 100) * a), near(((care * (100 - tax)) / 100) * a), near(end * last)];
    const own = price - shield + cared - sale;
    const answer = near(rentFor(own, a, tax));
    const r = (x: number) => near(rentFor(x, a, tax));
    return {
      text: `${u.firm} can buy a ${u.one} on loan or lease it from ${u.lessor}, who would also pay for the upkeep. What is the highest rent a year at which the lease is no dearer?`,
      tables: [list([
        ['Price', rupees(price)],
        ['Sale at the end, equal to the book value', rupees(end)],
        ['Depreciation, in equal parts', `${rupees(dep)} a year`],
        ['Upkeep, if the firm owns it', `${rupees(care)} a year`],
        ['Tax rate', `${tax}%`],
        [`Annuity factor for ${n} years at ${k}%`, f4(a)],
        [`Factor for the end of year ${n} at ${k}%`, f4(last)],
      ])],
      conventions: [`Rents and upkeep are paid at the end of each year. A loan costs ${k}% after tax, and the firm discounts at this rate.`, OTHER, 'Round each present value and the rent to the nearest rupee.'],
      hints: ['First the cost of owning in money of today.', 'Upkeep is a cost that only the owner bears.'],
      working: [
        { title: 'Cost of owning', text: `${minus(price, shield)} + ${rupees(cared)} - ${rupees(sale)} = ${rupees(own)}` },
        { title: 'Rent after tax', text: `${rupees(own)} ÷ ${f4(a)} = ${rupees(own / a)}` },
        { title: 'Rent before tax', text: `÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `Tax saved by depreciation is ${rupees((dep * tax) / 100)} a year, and upkeep after tax is ${rupees((care * (100 - tax)) / 100)} a year. A rent that covers the upkeep may be higher by the full ${rupees(care)}.`,
      answer,
      errors: keyed(rng, [
        err(r(own - cared), 'Left out the upkeep.', 'An owner pays it, and a lessee does not. So the rent may be higher.'),
        err(r(own + sale), 'Left out the sale at the end.', 'It makes owning cheaper, so the rent must be lower.'),
        err(near(own / a), 'Stopped at the rent after tax.', `Divide by ${dec(1 - tax / 100, 2)} to get the rent that is paid.`),
        err(r(own + shield), 'Left out the tax saved by depreciation.', 'A lessee gives it up, so it lowers the rent that can be paid.'),
      ], 2),
    };
  },
  check(q) {
    const [price, end, dep, care, tax, a, last] = ['Price', 'Sale', 'Depreciation', 'Upkeep', 'Tax', 'Annuity', 'Factor'].map((s) => item4(q, s)) as [number, number, number, number, number, number, number];
    const own = price - near((dep * tax * a) / 100) + near((care * (100 - tax) * a) / 100) - near(end * last);
    return near((own * 100) / (a * (100 - tax)));
  },
});

const required = figureTemplate({
  id: 'V14.rent-for-a-wanted-return',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [rate, n] = [rng.pick([10, 12, 14, 15, 16, 18]), rng.pick([4, 5, 6])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const end = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 10_000) * 10_000;
    const [a, last] = [annuity4(rate, n), at(factors4(rate, n), n - 1)];
    const answer = near((price - end * last) / a);
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)} and lets it for ${n} years. It expects to sell it for ${rupees(end)} at the end. It wants to earn ${rate}% a year before tax. Which rent does it need at the end of each year?`,
      tables: [list([[`Annuity factor for ${n} years at ${rate}%`, f4(a)], [`Factor for the end of year ${n} at ${rate}%`, f4(last)]])],
      conventions: [NO_TAX, NEAREST],
      hints: ['What is the sale worth today?', 'The rents have to cover the rest.'],
      working: [
        { title: 'To be covered by the rents', text: `${rupees(price)} - ${rupees(end)} × ${f4(last)} = ${rupees(price - end * last)}` },
        { title: 'Rent', text: `÷ ${f4(a)} = ${rupees(answer)}` },
      ],
      explanation: 'The lessor gets its price back in two ways: by the rents and by the sale. The more it expects from the sale, the lower the rent can be.',
      answer,
      errors: keyed(rng, [
        err(near(price / a), 'Left out the sale.', `The ${rupees(end)} bring back a part of the price.`),
        err(near((price - end) / a), 'Did not discount the sale.', `It comes only at the end of year ${n}.`),
        err(near((price - end) / n), 'Shared out the price without interest.', 'The lessor waits for the rents and wants a return.'),
        err(near(price / n + (price * rate) / 100), 'Added interest on the full price to an equal part of it.', 'The money still at work falls with each rent.'),
        err(near((price + end * last) / a), 'Added the sale instead of taking it off.', 'It is money for the lessor, so the rents can be lower.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, end = NaN] = sumsIn(q.prompt.text);
    const a = item4(q, 'Annuity');
    return near(price / a - (end * item4(q, 'Factor')) / a);
  },
});

const lessorTax = figureTemplate({
  id: 'V14.lessors-lowest-rent-after-tax',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [tax, k, n] = [rng.pick([25, 30, 40]), rng.pick([8, 9, 10, 11, 12]), rng.pick([4, 5])];
    const dep = rng.step(1, 10, 0.5) * 1_00_000;
    const price = dep * n;
    const care = Math.round((price * rng.pick([0.02, 0.03, 0.04])) / 1000) * 1000;
    const a = annuity4(k, n);
    const answer = near((price / a - (dep * tax) / 100) / (1 - tax / 100) + care);
    return {
      text: `${u.lessor} would buy a ${u.one} for ${rupees(price)} and let it for ${n} years. It writes the price off in equal parts down to nil, and the ${u.one} is then worth nothing. Keeping it in repair costs the lessor ${rupees(care)} a year. Its tax rate is ${tax}%. Which rent a year gives it a return of just ${k}% after tax?`,
      conventions: ['Rents, repairs and tax fall at the end of each year.', LESSOR_RATE, `The annuity factor for ${n} years at ${k}% is ${f4(a)}.`, NEAREST],
      hints: ['How much cash after tax does the lessor need each year?', 'A part of it comes from the tax saved by depreciation.'],
      working: [
        { title: 'Cash needed each year', text: `${rupees(price)} ÷ ${f4(a)} = ${rupees(price / a)}` },
        { title: 'Less tax saved by depreciation', text: `${rupees(price / a)} - ${rupees(dep)} × ${tax}% = ${rupees(price / a - (dep * tax) / 100)}` },
        { title: 'Before tax', text: `÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer - care)}` },
        { title: 'With repairs', text: `+ ${rupees(care)} = ${rupees(answer)}` },
      ],
      explanation: 'Below this rent, the lessor earns less than it wants. Repairs are added in full: they lower the tax as much as the higher rent raises it.',
      answer,
      errors: keyed(rng, [
        err(near(price / a / (1 - tax / 100) + care), 'Left out the tax saved by depreciation.', `It brings the lessor ${rupees((dep * tax) / 100)} of cash each year.`),
        err(near(price / a - (dep * tax) / 100 + care), 'Did not bring the rent back to before tax.', 'Rents are income, and the lessor pays tax on them.'),
        err(answer - care, 'Left out the repairs.', 'The lessor pays them out of the rent.'),
        err(near((price / a - (dep * tax) / 100) / (1 - tax / 100) + care / (1 - tax / 100)), 'Divided the repairs by one less the tax rate.', 'They save tax themselves, so their full sum is enough.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, care = NaN] = sumsIn(q.prompt.text);
    const [tax] = percents(q) as [number];
    const n = Number(/for (\d) years/.exec(q.prompt.text)?.[1]);
    const a = Number(/is (\d\.\d{4})/.exec(q.conventions.join(' '))?.[1]);
    // Present values: rents after tax cover price and repairs after tax, less the tax saved by depreciation.
    return near(rentFor(price + ((care * (100 - tax)) / 100) * a - (((price / n) * tax) / 100) * a, a, tax));
  },
});

const lessorFalling = figureTemplate({
  id: 'V14.lowest-rent-with-falling-depreciation',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [tax, k, pct] = [rng.pick([25, 30, 40]), rng.pick([8, 9, 10, 12]), rng.pick([25, 30, 40])];
    const price = rng.step(10, 60, 2) * 1_00_000;
    const f = factors4(k, 3);
    const dep = writtenDown(price, pct, 3);
    const book = price - sum(dep);
    const sale = Math.round((book * rng.pick([0.7, 1.25, 1.4, 1.6])) / 10_000) * 10_000;
    const cash = sale - ((sale - book) * tax) / 100;
    const [shield, end] = [near(worth(dep.map((d) => (d * tax) / 100), f)), near(cash * at(f, 2))];
    const a = sum(f);
    const r = (x: number) => near(rentFor(x, a, tax));
    const answer = r(price - shield - end);
    if (onEdge(worth(dep.map((d) => (d * tax) / 100), f), cash * at(f, 2))) return null;
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)} and lets it for three years. For tax it writes off ${pct}% a year on the written down value, also in year 3. It expects to sell the ${u.one} for ${rupees(sale)} at the end of year 3. Its tax rate is ${tax}%, and it wants ${k}% a year after tax. What is the lowest level rent, paid at the end of each year?`,
      tables: [yearly([k], 3)],
      conventions: [LESSOR_RATE, 'A gain or loss against the written down value counts for tax on the day of the sale. Round each present value and the rent to the nearest rupee.'],
      hints: ['Tax saved by depreciation, year by year.', 'What does the sale bring after tax?'],
      working: [
        { title: 'Tax saved by depreciation', text: `${dep.map((d) => rupees((d * tax) / 100)).join(', ')}: worth ${rupees(shield)}` },
        { title: 'Sale after tax', text: `Written down value ${rupees(book)}, so ${rupees(sale)} ${sale > book ? '-' : '+'} ${rupees(Math.abs(((sale - book) * tax) / 100))} = ${rupees(cash)}, worth ${rupees(end)}` },
        { title: 'To be covered by the rents', text: `${minus(price, shield, end)} = ${rupees(price - shield - end)}` },
        { title: 'Rent', text: `÷ ${f4(a)} ÷ ${dec(1 - tax / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: 'The lessor has three sources: the rents after tax, the tax saved by depreciation, and the sale after tax. The lowest rent makes their sum equal to the price.',
      answer,
      errors: keyed(rng, [
        err(r(price - shield - near(sale * at(f, 2))), sale > book ? 'Left out the tax on the gain.' : 'Left out the tax saved by the loss.', 'The sale differs from the written down value.'),
        err(r(price - near((((price - book) / 3) * tax * a) / 100) - end), 'Spread the depreciation evenly.', 'On the written down value, more of it falls in the early years.'),
        err(near((price - shield - end) / a), 'Stopped at the rent after tax.', 'The lessor pays tax on the rents.'),
        err(r(price - shield), 'Left out the sale.', 'It brings back a part of the price.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, sale = NaN] = sumsIn(q.prompt.text);
    const [pct, tax] = percents(q) as [number, number];
    const f = columnOf(q.prompt.tables?.[0]);
    const keep = 1 - pct / 100;
    const saved = [1, keep, keep * keep].map((x) => (price * x * pct * tax) / 10_000);
    return near(((price - near(worth(saved, f)) - near(((sale * (100 - tax) + price * keep ** 3 * tax) / 100) * at(f, 2))) * 100) / (sum(f) * (100 - tax)));
  },
});

const room = computedTextTemplate({
  id: 'V14.room-between-two-rents',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const u = pickLease(rng);
    const n = rng.pick([4, 5]);
    const [t1, t2] = rng.pick([[25, 30], [25, 40], [30, 40], [40, 30], [30, 25]] as const);
    const [k1, k2] = [rng.pick([8, 9, 10]), rng.pick([9, 10, 11, 12])];
    const [a1, a2] = [annuity4(k1, n), annuity4(k2, n)];
    const own = rng.step(8, 50, 0.5) * 1_00_000;
    const high = near(rentFor(own, a1, t1));
    const cover = Math.round((high * rng.pick([0.92, 0.95, 0.97, 1.03, 1.06]) * a2 * (1 - t2 / 100)) / 1000) * 1000;
    const low = near(rentFor(cover, a2, t2));
    const say = (a: number, b: number) => (a <= b ? `Rents from ${rupees(a)} to ${rupees(b)}` : `No rent, as ${rupees(a - b)} a year is missing`);
    const correct = say(low, high);
    const [low0, high0] = [near(cover / a2), near(own / a1)];
    const [low1, high1] = [near(rentFor(cover, a2, t1)), near(rentFor(own, a1, t2))];
    const slips = [
      [say(low0, high0), 'Stopped at the rents after tax.', 'The contract names the rent before tax, and each side has its own tax rate.'],
      [say(low1, high1), 'Exchanged the two tax rates.', 'The lessee saves tax at its own rate, and the lessor pays at its own.'],
      [low <= high ? `No rent, as ${rupees(high - low)} a year is missing` : `Rents from ${rupees(high)} to ${rupees(low)}`, 'Mixed up who sets the floor and who the ceiling.', 'The lessor needs at least its rent, and the lessee pays at most its own.'],
    ] as const;
    if (new Set([correct, ...slips.map((s) => s[0])]).size < 4) return null;
    const key = rng.int(0, 1);
    return {
      text: `${u.firm} and ${u.lessor} talk about a lease of a ${u.one} for ${n} years, with rents at the end of each year. The table shows what the rents have to be worth for each side in money of today, after tax. For which rents are both sides at least as well off as without the lease?`,
      tables: [{ head: ['Side', u.firm, u.lessor], rows: [
        ['The lease must', 'cost no more than owning', 'cover the price less all other gains'],
        ['Sum in money of today, after tax', rupees(own), rupees(cover)],
        ['Tax rate', `${t1}%`, `${t2}%`],
        ['Rate after tax', `${k1}%`, `${k2}%`],
        [`Annuity factor for ${n} years`, f4(a1), f4(a2)],
      ] }],
      conventions: ['Each side pays tax at its own rate. ' + NEAREST],
      hints: ['Find the highest rent of the lessee and the lowest rent of the lessor.'],
      working: [
        { title: `Highest rent for ${u.firm}`, text: `${rupees(own)} ÷ ${f4(a1)} ÷ ${dec(1 - t1 / 100, 2)} = ${rupees(high)}` },
        { title: `Lowest rent for ${u.lessor}`, text: `${rupees(cover)} ÷ ${f4(a2)} ÷ ${dec(1 - t2 / 100, 2)} = ${rupees(low)}` },
      ],
      explanation: low <= high ? 'The lessee’s highest rent lies above the lessor’s lowest one. Any rent between them helps both. Where it ends up depends on their skill and on other offers.' : 'The lessor needs more than the lessee can pay. Without a change, such as a higher value at the end or a lower price, there is no deal.',
      correct,
      errors: slips.map(([s, m, w], i) => err(s, m, w, i === key ? true : undefined)),
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0]?.rows ?? [];
    const g = (row: number, col: number) => Number((t[row]?.[col] ?? '').replace(/[₹, %]/g, ''));
    const [high, low] = [1, 2].map((c) => near((g(1, c) * 100) / (g(4, c) * (100 - g(2, c))))) as [number, number];
    return low <= high ? `Rents from ${rupees(low)} to ${rupees(high)}` : `No rent, as ${rupees(low - high)} a year is missing`;
  },
});

const early = figureTemplate({
  id: 'V14.rent-at-the-start-of-each-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [rate, n] = [rng.pick([10, 12, 14, 15, 16, 18]), rng.pick([4, 5])];
    const price = rng.step(6, 60, 1) * 1_00_000;
    const end = Math.round((price * rng.pick([0.08, 0.1, 0.15])) / 10_000) * 10_000;
    const f = factors4(rate, n);
    const first = 1 + sum(f.slice(0, -1));
    const cover = price - end * at(f, n - 1);
    const answer = near(cover / first);
    return {
      text: `${u.lessor} lets a ${u.one} that costs ${rupees(price)}. It wants ${rate}% a year before tax. The ${n} rents are paid at the start of each year, the first one on the day of purchase. At the end of year ${n} the ${u.one} can be sold for ${rupees(end)}. How high is the rent?`,
      tables: [yearly([rate], n)],
      conventions: [NO_TAX, NEAREST],
      hints: ['On which days do the rents fall? The first needs no factor.'],
      working: [
        { title: 'To be covered by the rents', text: `${rupees(price)} - ${rupees(end)} × ${f4(at(f, n - 1))} = ${rupees(cover)}` },
        { title: 'Factor of the rents', text: `1 + ${f.slice(0, -1).map(f4).join(' + ')} = ${f4(first)}` },
        { title: 'Rent', text: `${rupees(cover)} ÷ ${f4(first)} = ${rupees(answer)}` },
      ],
      explanation: `Each rent comes a year earlier than under a plan with rents at the end of the year. So it can be lower, by the factor 1.${String(rate).padStart(2, '0')}. The sale stays at the end.`,
      answer,
      errors: keyed(rng, [
        err(near(cover / sum(f)), 'Put the rents at the end of each year.', 'They are paid at the start, so each is worth more.'),
        err(near(cover / (first + at(f, n - 1))), `Counted ${n + 1} rents.`, `The last rent falls at the start of year ${n}, a year before the end.`),
        err(near((price - end * at(f, n - 2)) / first), 'Moved the sale a year forward as well.', 'Only the rents come early.'),
        err(near(price / first), 'Left out the sale.', 'It covers a part of the price.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN, end = NaN] = sumsIn(q.prompt.text);
    const f = columnOf(q.prompt.tables?.[0]);
    return near((price - end * (f.at(-1) ?? NaN)) / f.reduce((s, x, i) => s + (i === f.length - 1 ? 1 : x), 0));
  },
});

const advanceFee = figureTemplate({
  id: 'V14.rents-in-advance-with-a-fee-and-late-tax',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [tax, k, n, fee] = [rng.pick([25, 30, 40]), rng.pick([8, 9, 10, 12]), rng.pick([3, 4]), rng.pick([1, 2])];
    const dep = rng.step(2, 12, 0.5) * 1_00_000;
    const price = dep * n;
    const f = factors4(k, n);
    const [first, a, t] = [1 + sum(f.slice(0, -1)), sum(f), tax / 100];
    const cover = price - dep * t * a;
    const per = first - (fee / 100) * a - t * (1 - fee / 100) * a;
    const answer = near(cover / per);
    return {
      text: `${u.lessor} buys a ${u.one} for ${rupees(price)} and lets it for ${n} years. The rents are paid at the start of each year. At the end of each year the lessor pays ${fee}% of the rent to an agent who collects it, and it pays tax at ${tax}%. It writes the price off in equal parts down to nil. Which rent gives it ${k}% a year after tax?`,
      tables: [yearly([k], n)],
      conventions: [LESSOR_RATE, 'Do not round before the last step. Then round to the nearest rupee.'],
      hints: ['What is one rupee of rent a year worth to the lessor, after fee and tax?', 'The rents fall early. Fee and tax fall at the end of the year.'],
      working: [
        { title: 'To be covered', text: `${rupees(price)} - ${rupees((dep * tax) / 100)} × ${f4(a)} = ${rupees(cover)}` },
        { title: 'Worth of ₹ 1 of rent a year', text: `${f4(first)} - ${dec(fee / 100, 2)} × ${f4(a)} - ${dec(t, 2)} × ${dec(1 - fee / 100, 2)} × ${f4(a)} = ${dec(per, 5)}` },
        { title: 'Rent', text: `${rupees(cover)} ÷ ${dec(per, 5)} = ${rupees(answer)}` },
      ],
      explanation: 'Rents come at the start of the year, fee and tax at its end. So the rent has its own sum of factors, and the two deductions have another.',
      answer,
      errors: keyed(rng, [
        err(near(cover / (first * (1 - t) * (1 - fee / 100))), 'Let fee and tax fall on the day of the rent.', 'Both are paid at the end of the year and weigh less.'),
        err(near(cover / (a * (1 - t) * (1 - fee / 100))), 'Put the rents at the end of the year.', 'They are paid at its start.'),
        err(near(price / per), 'Left out the tax saved by depreciation.', 'It covers a part of the price.'),
        err(near(cover / (first - (fee / 100) * a)), 'Left out the tax on the rents.', 'Rents are income of the lessor.'),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN] = sumsIn(q.prompt.text);
    const [fee, tax] = percents(q) as [number, number];
    const f = columnOf(q.prompt.tables?.[0]);
    const n = f.length;
    // Value of a plan with a rent of ₹ 1, day by day.
    const unit = Array.from({ length: n + 1 }, (_, i) => (i < n ? 1 : 0) - (i > 0 ? fee / 100 + ((1 - fee / 100) * tax) / 100 : 0));
    const one = unit.reduce((s, x, i) => s + x * (i === 0 ? 1 : at(f, i - 1)), 0);
    return near((price - (((price / n) * tax) / 100) * sum(f)) / one);
  },
});

const newTax = figureTemplate({
  id: 'V14.tax-rate-that-changes-in-mid-lease',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickLease(rng);
    const [t1, t2] = rng.pick([[40, 30], [35, 25], [30, 40], [25, 35], [40, 25], [30, 25]] as const);
    const k = rng.pick([8, 9, 10, 12]);
    const dep = rng.step(2, 12, 0.5) * 1_00_000;
    const price = dep * 4;
    const f = factors4(k, 4);
    const t = [t1, t1, t2, t2].map((x) => x / 100);
    const rent = (rates: readonly number[]) => near((price - worth(rates.map((x) => x * dep), f)) / worth(rates.map((x) => 1 - x), f));
    const answer = rent(t);
    const p = [at(f, 0) + at(f, 1), at(f, 2) + at(f, 3)] as const;
    return {
      text: `${u.lessor} lets a ${u.one} that costs ${rupees(price)} for four years, with the same rent at the end of each year. It writes the price off in equal parts down to nil. Its tax rate is ${t1}% in years 1 and 2. By a law already passed, it will be ${t2}% in years 3 and 4. Which rent gives the lessor ${k}% a year after tax?`,
      tables: [yearly([k], 4)],
      conventions: [LESSOR_RATE, 'Do not round before the last step. Then round to the nearest rupee.'],
      hints: ['Work with two blocks of two years.', 'The tax rate touches the rents and the depreciation.'],
      working: [
        { title: 'Factors of the blocks', text: `${f4(p[0])} and ${f4(p[1])}` },
        { title: 'Tax saved by depreciation', text: `${rupees(dep)} × (${dec(t1 / 100, 2)} × ${f4(p[0])} + ${dec(t2 / 100, 2)} × ${f4(p[1])}) = ${rupees(worth(t.map((x) => x * dep), f))}` },
        { title: 'Worth of ₹ 1 of rent a year', text: `${dec(1 - t1 / 100, 2)} × ${f4(p[0])} + ${dec(1 - t2 / 100, 2)} × ${f4(p[1])} = ${dec(worth(t.map((x) => 1 - x), f), 5)}` },
        { title: 'Rent', text: `(${rupees(price)} - ${rupees(worth(t.map((x) => x * dep), f))}) ÷ ${dec(worth(t.map((x) => 1 - x), f), 5)} = ${rupees(answer)}` },
      ],
      explanation: `${t2 < t1 ? 'A lower rate in later years leaves more of each rent, but depreciation then saves less.' : 'A higher rate in later years takes more of each rent, but depreciation then saves more.'} Both effects have to be in the sum.`,
      answer,
      errors: keyed(rng, [
        err(rent([t1, t1, t1, t1].map((x) => x / 100)), 'Kept the first tax rate for all years.', `From year 3 on, ${t2}% applies.`),
        err(rent([t2, t2, t2, t2].map((x) => x / 100)), 'Took the new tax rate for all years.', `In years 1 and 2, ${t1}% applies.`),
        err(near(price / worth(t.map((x) => 1 - x), f)), 'Left out the tax saved by depreciation.', 'It covers a part of the price.'),
        err(near((price - worth(t.map((x) => x * dep), f)) / sum(f)), 'Left out the tax on the rents.', 'Rents are income of the lessor and are taxed each year.'),
        err(near(price / 4), 'Shared out the price without interest.', 'The lessor waits for its money.'),
        err(rent([t2, t2, t1, t1].map((x) => x / 100)), 'Exchanged the two rates.', `The rate of ${t1}% comes first.`),
      ], 2),
    };
  },
  check(q) {
    const [price = NaN] = sumsIn(q.prompt.text);
    const [t1, t2] = percents(q) as [number, number];
    const f = columnOf(q.prompt.tables?.[0]);
    let [need, one] = [price, 0];
    f.forEach((x, i) => {
      const t = (i < 2 ? t1 : t2) / 100;
      need -= (price / 4) * t * x;
      one += (1 - t) * x;
    });
    return near(need / one);
  },
});

export const sideTemplates: Template[] = [lesseeEasy, lesseeFull, required, lessorTax, lessorFalling, room, early, advanceFee, newTax].map((t) => twoMarks(t as Template));
