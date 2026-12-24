/** K18 figure templates on the life cost of one machine: what belongs to it (c1), today's money (c2), cost of a year and an hour (c3), the last bill (c7). */
import { table } from '@/content/rich';
import { costToday } from '@/engine/strategic/assetLife';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum, val } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { PAISE, at, dec, keyed, tidy, twoMarks, whole } from './K16.shared';
import { NO_TAX, YEAR_END, f3, factorSheet, factorsAt, pickAsset, sumAt } from './K18.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const R = 10_000;
/** The factor and the sum printed for a year. */
const printed = (q: Q, year: number, t = 0): [number, number] => {
  const r = rowsOf(q, t).find((x) => x[0] === `Year ${year}`);
  return [Number(r?.[1]), Number(r?.[2])];
};

const today = figureTemplate({
  id: 'K18.life-cost-in-money-of-today',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const [r, n] = [rng.pick([10, 12, 15]), rng.pick([4, 5, 6])];
    const run = Math.round((price * rng.pick([0.15, 0.2, 0.25, 0.3])) / 1000) * 1000;
    const end = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 1000) * 1000;
    const [f, s] = [at(factorsAt(r, n), n - 1), sumAt(r, n)];
    const answer = price + run * s - end * f;
    if (!whole(answer)) return null;
    return {
      text: `${a.firm} can buy ${a.thing} for ${rupees(price)}. It will cost ${rupees(run)} a year to run and can be sold for ${rupees(end)} after ${n} years. Money costs ${r}% a year. What is its life cost in money of today?`,
      tables: [factorSheet(r, n)],
      conventions: [YEAR_END, NO_TAX],
      hints: ['Equal yearly sums take the sum of the factors. A single sum takes the factor of its year.', 'The sale brings money in.'],
      working: [
        { title: 'Price', text: rupees(price) },
        { title: 'Running cost', text: `${rupees(run)} × ${f3(s)} = ${rupees(tidy(run * s))}` },
        { title: 'Less sale', text: `${rupees(end)} × ${f3(f)} = ${rupees(tidy(end * f))}` },
        { title: 'Life cost', text: `${rupees(price)} + ${rupees(tidy(run * s))} − ${rupees(tidy(end * f))} = ${rupees(tidy(answer))}` },
      ],
      explanation: `Owning the ${a.one} for ${n} years costs as much as paying ${rupees(tidy(answer))} today. The price is only a part of this.`,
      answer: tidy(answer),
      errors: keyed(rng, [
        err(Math.round(price + run * n - end), 'Did not discount.', 'Later payments weigh less than those of today.'),
        err(Math.round(price + run * s - end), 'Took the sale value at its full amount.', `It comes only after ${n} years, so it takes the factor ${f3(f)}.`),
        err(Math.round(price + run * s + end * f), 'Added the sale value.', 'It brings money in and lowers the life cost.'),
        err(Math.round(price + run * s), 'Left out the sale.', 'The machine still has a value at the end.'),
        err(Math.round(price + (run - end) * s), 'Took the sale value off each year.', 'It comes once, at the end.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, run = NaN, end = NaN] = amounts(q);
    const n = grab(q, /after (\d) years/);
    const f = Array.from({ length: n }, (_, i) => at(printed(q, i + 1), 0));
    return Math.round(costToday({ price, running: f.map(() => run), end }, f));
  },
});

const plainSum = figureTemplate({
  id: 'K18.life-cost-without-counting-twice',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const n = rng.pick([5, 6, 8]);
    const k = (x: number) => Math.round((price * x) / 1000) * 1000;
    const [fit, run, care, big, gone] = [k(rng.pick([0.05, 0.08])), k(rng.pick([0.1, 0.12, 0.15])), k(rng.pick([0.04, 0.06])), k(rng.pick([0.1, 0.15])), k(rng.pick([0.03, 0.05]))];
    const dep = (price + fit) / n;
    const answer = price + fit + n * (run + care) + big + gone;
    if (!whole(dep)) return null;
    const rows: [string, number][] = [['Price', price], ['Freight and fitting', fit], ['Power and operator, each year', run], ['Upkeep, each year', care], ['Overhaul, once', big], ['Depreciation, each year', dep], ['Taking down and removal at the end', gone]];
    return {
      text: `The table lists figures for ${a.thing} that ${a.firm} will use for ${n} years. It has no sale value at the end. What does it cost over its whole life?`,
      tables: [table(['Figure', 'Amount'], rows.map(([l, x]) => [l, rupees(x)]))],
      conventions: ['Ignore the time value of money, tax and inflation.'],
      hints: ['Which line repeats a cost that is already in the table?', `Yearly lines come ${n} times.`],
      working: [
        { title: 'Before use', text: `${rupees(price)} + ${rupees(fit)} = ${rupees(price + fit)}` },
        { title: 'During use', text: `${n} × (${rupees(run)} + ${rupees(care)}) + ${rupees(big)} = ${rupees(n * (run + care) + big)}` },
        { title: 'At the end', text: rupees(gone) },
        { title: 'Life cost', text: rupees(answer) },
      ],
      explanation: `The life cost is ${rupees(answer)}. Depreciation is left out: it only spreads the price and the fitting over the years, and both are counted already.`,
      answer,
      errors: keyed(rng, [
        err(answer + n * dep, 'Counted the depreciation as well.', 'It is the price and the fitting once more, spread over the years.'),
        err(answer - gone, 'Left out the removal.', 'The life ends only when the machine is gone.'),
        err(answer - fit, 'Left out freight and fitting.', 'Without them the machine cannot run.'),
        err(price + fit + run + care + big + gone, 'Took the yearly lines once.', `They come in each of the ${n} years.`),
        err(answer - n * care, 'Left out the upkeep.', 'It is paid in each year of use.'),
        err(answer + (n - 1) * big, 'Paid the overhaul each year.', 'It comes once.'),
      ], 2),
    };
  },
  check(q) {
    const n = grab(q, /for (\d) years/);
    return Math.round(sum(rowsOf(q).map((r) => ((r[0] ?? '').startsWith('Depreciation') ? 0 : readNumber(r[1]) * ((r[0] ?? '').endsWith('each year') ? n : 1)))));
  },
});

const priceShare = figureTemplate({
  id: 'K18.share-of-the-price-in-the-life-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const n = rng.pick([5, 6, 8]);
    const r = rng.pick([10, 12]);
    const run = Math.round((price * rng.pick([0.2, 0.3, 0.4, 0.5])) / 1000) * 1000;
    const gone = Math.round((price * rng.pick([0.05, 0.1])) / 1000) * 1000;
    const [f, s] = [at(factorsAt(r, n), n - 1), sumAt(r, n)];
    const life = price + run * s + gone * f;
    const share = (x: number, y: number) => (100 * x) / y;
    return {
      text: `${a.thing.charAt(0).toUpperCase()}${a.thing.slice(1)} costs ${rupees(price)}. ${a.firm} will pay ${rupees(run)} a year to run it for ${n} years, and ${rupees(gone)} for its removal at the end of year ${n}. At ${r}%, the factor for year ${n} is ${f3(f)}, and the sum of the factors for ${n} years is ${f3(s)}. What percentage of the life cost, in money of today, is the price?`,
      conventions: [YEAR_END, 'The percentage is rounded to two decimal places.', 'The machine cannot be sold at the end.'],
      hints: ['Find the life cost in money of today first.'],
      working: [
        { title: 'Life cost', text: `${rupees(price)} + ${rupees(run)} × ${f3(s)} + ${rupees(gone)} × ${f3(f)} = ${rupees(Math.round(life))}` },
        { title: 'Share', text: `${rupees(price)} ÷ ${rupees(Math.round(life))} = ${dec(share(price, life))}%` },
      ],
      explanation: `Only ${dec(share(price, life))}% of the life cost is paid at the counter. The rest follows during use and at the end. Whoever compares prices alone looks at a part of the bill.`,
      answer: share(price, life),
      errors: keyed(rng, [
        err(share(price, price + n * run + gone), 'Did not discount.', 'The life cost is asked in money of today.'),
        err(share(price, life - price), 'Divided by the later costs only.', 'The price is a part of the life cost too.'),
        err(share(life - price, life), 'Gave the share of the later costs.', 'The question asks for the price.'),
        err(share(price, price + run + gone), 'Counted the running cost of one year.', `It is paid for ${n} years.`),
        err(share(price, price + run * s - gone * f), 'Took the removal off.', 'It is a payment, not a sale.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, run = NaN, gone = NaN] = amounts(q);
    const [f, s] = [grab(q, /for year \d is ([\d.]+\d)/), grab(q, /years is ([\d.]+\d)/)];
    return tidy((100 * price) / (price + run * s + gone * f));
  },
});

const overhaul = figureTemplate({
  id: 'K18.life-cost-with-an-overhaul',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const r = rng.pick([10, 12, 15]);
    const n = 6;
    const y = rng.pick([3, 4]);
    const k = (x: number) => Math.round((price * x) / 1000) * 1000;
    const r1 = k(rng.pick([0.12, 0.15, 0.18]));
    const r2 = r1 + k(rng.pick([0.05, 0.08, 0.1]));
    const big = k(rng.pick([0.15, 0.2, 0.25]));
    const end = k(rng.pick([0.08, 0.1, 0.12]));
    const f = factorsAt(r, n);
    const [sy, sn] = [sumAt(r, y), sumAt(r, n)];
    const later = tidy(sn - sy);
    const answer = tidy(price + r1 * sy + r2 * later + big * at(f, y - 1) - end * at(f, n - 1));
    if (!whole(answer)) return null;
    return {
      text: `${a.firm} plans to buy ${a.thing} for ${rupees(price)} and to use it for ${n} years. Running it costs ${rupees(r1)} a year up to the end of year ${y} and ${rupees(r2)} a year after that. At the end of year ${y} it needs an overhaul for ${rupees(big)}. At the end of year ${n} it can be sold for ${rupees(end)}. What is the life cost in money of today at ${r}%?`,
      tables: [factorSheet(r, n)],
      conventions: [YEAR_END, NO_TAX],
      hints: [`Which factors belong to years ${y + 1} to ${n}? Subtract one sum from another.`, 'The overhaul and the sale are single sums.'],
      working: [
        { title: `Running cost, years 1 to ${y}`, text: `${rupees(r1)} × ${f3(sy)} = ${rupees(tidy(r1 * sy))}` },
        { title: `Running cost, years ${y + 1} to ${n}`, text: `${rupees(r2)} × (${f3(sn)} − ${f3(sy)}) = ${rupees(tidy(r2 * later))}` },
        { title: 'Overhaul', text: `${rupees(big)} × ${f3(at(f, y - 1))} = ${rupees(tidy(big * at(f, y - 1)))}` },
        { title: 'Less sale', text: `${rupees(end)} × ${f3(at(f, n - 1))} = ${rupees(tidy(end * at(f, n - 1)))}` },
        { title: 'Life cost', text: `Price ${rupees(price)} and the lines above: ${rupees(answer)}` },
      ],
      explanation: `The ${a.one} costs ${rupees(answer)} in money of today. A cost that changes half-way needs two sums of factors: ${f3(sy)} for the first ${y} years and ${f3(later)} for the others.`,
      answer,
      errors: keyed(rng, [
        err(Math.round(answer - big * at(f, y - 1) + big), 'Took the overhaul at its full amount.', `It is paid after ${y} years.`),
        err(Math.round(price + r1 * sy + r2 * sumAt(r, n - y) + big * at(f, y - 1) - end * at(f, n - 1)), `Used the sum for ${n - y} years for the later running cost.`, `These payments start only in year ${y + 1}, so subtract the sum up to year ${y}.`),
        err(Math.round(price + r1 * sn + big * at(f, y - 1) - end * at(f, n - 1)), 'Kept the first running cost for all years.', `It rises to ${rupees(r2)} after year ${y}.`),
        err(Math.round(answer - big * at(f, y - 1)), 'Left out the overhaul.', 'Without it the machine would not last.'),
        err(Math.round(answer + 2 * end * at(f, n - 1)), 'Added the sale value.', 'It brings money in.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, r1 = NaN, r2 = NaN, big = NaN, end = NaN] = amounts(q);
    const y = grab(q, /up to the end of year (\d)/);
    const f = rowsOf(q).map((r) => Number(r[1]));
    return Math.round(costToday({ price, running: f.map((_, i) => (i < y ? r1 : r2)), single: { [y]: big }, end }, f));
  },
});

const topPrice = figureTemplate({
  id: 'K18.highest-price-for-the-better-machine',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const [r, n] = [rng.pick([10, 12, 15]), rng.pick([5, 6, 8])];
    const k = (x: number) => Math.round((price * x) / 1000) * 1000;
    const run = k(rng.pick([0.25, 0.3, 0.35]));
    const save = k(rng.pick([0.05, 0.08, 0.1]));
    const [e1, e2] = [k(0.05), k(rng.pick([0.1, 0.12, 0.15]))];
    const [f, s] = [at(factorsAt(r, n), n - 1), sumAt(r, n)];
    const extra = tidy(save * s + (e2 - e1) * f);
    if (!whole(extra)) return null;
    return {
      text: `${a.firm} compares two makes of ${a.one}, both good for ${n} years. Make S costs ${rupees(price)}, needs ${rupees(run)} a year to run and can be sold for ${rupees(e1)} at the end. Make T needs only ${rupees(run - save)} a year and can be sold for ${rupees(e2)} at the end. At ${r}%, the factor for year ${n} is ${f3(f)}, and the sum of the factors for ${n} years is ${f3(s)}. What is the **highest** price at which make T is no dearer over its life than make S?`,
      conventions: [YEAR_END, NO_TAX],
      hints: ['What are the yearly saving and the better sale value worth today?', 'Add this to the price of make S.'],
      working: [
        { title: 'Yearly saving', text: `${rupees(save)} × ${f3(s)} = ${rupees(tidy(save * s))}` },
        { title: 'Better sale value', text: `${rupees(e2 - e1)} × ${f3(f)} = ${rupees(tidy((e2 - e1) * f))}` },
        { title: 'Highest price', text: `${rupees(price)} + ${rupees(tidy(save * s))} + ${rupees(tidy((e2 - e1) * f))} = ${rupees(price + extra)}` },
      ],
      explanation: `Make T is worth up to ${rupees(price + extra)}. If its maker asks less, the higher price at the counter pays for itself during use.`,
      answer: price + extra,
      errors: keyed(rng, [
        err(price + save * n + (e2 - e1), 'Did not discount.', 'Savings of later years are worth less today.'),
        err(Math.round(price + save * s), 'Left out the sale value.', 'Make T brings more at the end.'),
        err(Math.round(price + save * s + e2 * f), 'Counted the whole sale value of make T.', 'Make S brings something as well. Only the difference counts.'),
        err(Math.round(price + save * s + (e2 - e1)), 'Took the better sale value at its full amount.', `It comes only after ${n} years.`),
        err(Math.round(extra), 'Gave the extra price only.', 'The price of make S has to be added.'),
        err(Math.round(price + save * s - (e2 - e1) * f), 'Took off the better sale value.', 'More money at the end makes the machine worth more.'),
      ], 4),
    };
  },
  check(q) {
    const [p = NaN, run = NaN, e1 = NaN, run2 = NaN, e2 = NaN] = amounts(q);
    const [f, s] = [grab(q, /for year \d is ([\d.]+\d)/), grab(q, /years is ([\d.]+\d)/)];
    // Life cost of make S, less what make T causes apart from its price.
    return Math.round(p + run * s - e1 * f - (run2 * s - e2 * f));
  },
});

// ---------------------------------------------------------------- c3

const hourCost = figureTemplate({
  id: 'K18.full-cost-of-one-hour',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const [r, n] = [rng.pick([10, 12, 15]), rng.pick([4, 5, 6])];
    const s = sumAt(r, n);
    const run = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 1000) * 1000;
    const hours = rng.pick([1500, 1800, 2000, 2400]);
    const answer = (price / s + run) / hours;
    return {
      text: `${a.firm} pays ${rupees(price)} for ${a.thing} that lasts ${n} years and has no value at the end. Running it costs ${rupees(run)} a year. It works ${count(hours)} hours a year. Money costs ${r}% a year, and the sum of the factors for ${n} years is ${f3(s)}. What must one hour earn to cover the price, the interest and the running cost?`,
      conventions: [YEAR_END, 'The amount is rounded to two decimal places.', NO_TAX],
      hints: ['Turn the price into an equal yearly sum: divide it by the sum of the factors.'],
      working: [
        { title: 'Price as a yearly sum', text: `${rupees(price)} ÷ ${f3(s)} = ₹ ${count(Math.round(price / s))}` },
        { title: 'With running cost', text: `₹ ${count(Math.round(price / s))} + ${rupees(run)} = ₹ ${count(Math.round(price / s + run))}` },
        { title: 'For one hour', text: `₹ ${count(Math.round(price / s + run))} ÷ ${count(hours)} = ₹ ${dec(answer)}` },
      ],
      explanation: `The equal yearly sum already holds the interest. An hour sold for less than ₹ ${dec(answer)} does not pay for the ${a.one}.`,
      answer,
      errors: keyed(rng, [
        err((price / n + run) / hours, 'Spread the price without interest.', `Dividing by ${n} years leaves out what the money costs.`),
        err(price / s / hours, 'Left out the running cost.', 'The hour must earn it too.'),
        err((price + run * s) / hours, 'Divided the life cost by the hours of one year.', `The hours of ${n} years stand against it.`),
        err((price / n + run + (price * r) / 100) / hours, 'Charged interest on the full price in every year.', 'The money tied up falls from year to year.'),
        err((price / s + run * s) / hours, 'Multiplied the running cost by the factors.', 'It is a yearly sum already.'),
      ], 3),
    };
  },
  check(q) {
    const [price = NaN, run = NaN] = amounts(q);
    return tidy((price / grab(q, /years is ([\d.]+\d)/) + run) / grab(q, /works ([\d,]+) hours/));
  },
});

const lowerYearly = computedTextTemplate({
  id: 'K18.machine-that-costs-less-a-year',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const a = pickAsset(rng);
    const r = rng.pick([10, 12, 15]);
    const [n1, n2] = rng.pick([[3, 5], [4, 6], [3, 6], [4, 7]] as const);
    const p1 = rng.pick(a.size) * R;
    const k = (x: number) => Math.round((p1 * x) / 1000) * 1000;
    const p2 = k(rng.pick([1.4, 1.5, 1.6, 1.8]));
    const [c1, c2] = [k(rng.pick([0.2, 0.25, 0.3])), k(rng.pick([0.15, 0.2, 0.25]))];
    const [e1, e2] = [k(0.1), k(rng.pick([0.1, 0.15, 0.2]))];
    const f = factorsAt(r, n2);
    const pv = (p: number, c: number, e: number, n: number) => p + c * sumAt(r, n) - e * at(f, n - 1);
    const [v1, v2] = [pv(p1, c1, e1, n1), pv(p2, c2, e2, n2)];
    const [y1, y2] = [v1 / sumAt(r, n1), v2 / sumAt(r, n2)];
    const diff = Math.round(Math.abs(Math.round(y1) - Math.round(y2)));
    if (diff < 0.02 * y1 || diff > 0.3 * y1) return null;
    const [win, lose] = y1 < y2 ? ['Model X', 'Model Y'] : ['Model Y', 'Model X'];
    const by = (m: string, x: number) => `${m}, by ${rupees(Math.round(x))} a year`;
    const flat = (p: number, c: number, e: number, n: number) => (p - e) / n + c;
    const g = Math.abs(flat(p1, c1, e1, n1) - flat(p2, c2, e2, n2));
    const gWin = flat(p1, c1, e1, n1) < flat(p2, c2, e2, n2) ? 'Model X' : 'Model Y';
    const all = [
      err(by(v1 < v2 ? 'Model X' : 'Model Y', Math.abs(v1 - v2)), 'Compared the life costs of unequal lives.', `One life cost buys ${n1} years, the other ${n2}. Bring both down to one year.`),
      err(by(gWin, g), 'Compared plain yearly averages.', 'They leave out what the money costs.'),
      err(by(lose, diff), 'Turned the result round.', `The lower yearly cost is that of ${win}.`),
      err(by(v1 / n1 < v2 / n2 ? 'Model X' : 'Model Y', Math.abs(v1 / n1 - v2 / n2)), 'Divided the life cost by the years.', 'Divide by the sum of the factors, since the sums are spread over years with interest.'),
    ].filter((e, i, xs) => e.value !== by(win, diff) && xs.findIndex((x) => x.value === e.value) === i).slice(0, 3);
    if (all.length < 3) return null;
    return {
      text: `${a.firm} will need ${a.thing} for many years and can always buy the same model again. The first table compares two models. Which one costs less a year over its life, and by how much?`,
      tables: [
        table(['Figure', 'Model X', 'Model Y'], [['Price', rupees(p1), rupees(p2)], ['Running cost a year', rupees(c1), rupees(c2)], ['Sale value at the end', rupees(e1), rupees(e2)], ['Life in years', String(n1), String(n2)]]),
        factorSheet(r, n2),
      ],
      conventions: [YEAR_END, NO_TAX, 'Yearly costs are rounded to whole rupees.'],
      hints: ['Find the life cost of each model in money of today.', 'Divide each by the sum of the factors for its own life.'],
      working: [
        { title: 'Model X, life cost', text: `${rupees(p1)} + ${rupees(c1)} × ${f3(sumAt(r, n1))} − ${rupees(e1)} × ${f3(at(f, n1 - 1))} = ${rupees(Math.round(v1))}` },
        { title: 'Model X, a year', text: `${rupees(Math.round(v1))} ÷ ${f3(sumAt(r, n1))} = ${rupees(Math.round(y1))}` },
        { title: 'Model Y, life cost', text: `${rupees(p2)} + ${rupees(c2)} × ${f3(sumAt(r, n2))} − ${rupees(e2)} × ${f3(at(f, n2 - 1))} = ${rupees(Math.round(v2))}` },
        { title: 'Model Y, a year', text: `${rupees(Math.round(v2))} ÷ ${f3(sumAt(r, n2))} = ${rupees(Math.round(y2))}` },
      ],
      explanation: `${win} costs ${rupees(diff)} less a year. Lives of ${n1} and ${n2} years can be compared only through a cost for each year, or over a common time.`,
      correct: by(win, diff),
      errors: all.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  },
  check(q) {
    const c = (label: string, col: number) => val(q, label, col);
    const yearly = [1, 2].map((col) => {
      const n = c('Life in years', col);
      const f = rowsOf(q, 1).slice(0, n).map((r) => Number(r[1]));
      return Math.round(costToday({ price: c('Price', col), running: f.map(() => c('Running cost a year', col)), end: c('Sale value at the end', col) }, f) / sum(f));
    });
    const [x = NaN, y = NaN] = yearly;
    return `${x < y ? 'Model X' : 'Model Y'}, by ${rupees(Math.abs(x - y))} a year`;
  },
});

// ---------------------------------------------------------------- c7

const lastBill = figureTemplate({
  id: 'K18.yearly-sum-for-the-last-bill',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [firm, what] = rng.pick([['Vaayu Energy', 'a wind turbine'], ['Ratnakar Salt', 'a pumping station'], ['Ujala Solar', 'a field of solar panels'], ['Dharti Cement', 'a stone crusher'], ['Amrit Chemicals', 'a tank farm']] as const);
    const [r, n] = [rng.pick([8, 10, 12]), rng.pick([5, 6, 8, 10])];
    const bill = rng.step(20, 80, 5) * 1_00_000;
    const [f, s] = [at(factorsAt(r, n), n - 1), sumAt(r, n)];
    const answer = Math.round((bill * f) / s);
    return {
      text: `At the end of year ${n}, ${firm} must pay ${rupees(bill)} for taking down ${what} and restoring the land. It wants to put aside the same sum at the end of each of the ${n} years and can invest it at ${r}%. The factor for year ${n} is ${f3(f)}, and the sum of the factors for ${n} years is ${f3(s)}. How much must it put aside each year?`,
      conventions: ['Round to the nearest rupee.'],
      hints: ['What is the bill worth today?', 'Which equal yearly sum is worth the same today?'],
      working: [
        { title: 'The bill in money of today', text: `${rupees(bill)} × ${f3(f)} = ${rupees(Math.round(bill * f))}` },
        { title: 'As a yearly sum', text: `${rupees(Math.round(bill * f))} ÷ ${f3(s)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} a year is enough, because the sums put aside earn ${r}%. Without interest it would take ${rupees(Math.round(bill / n))}. The bill belongs to the life cost from the first year on, although it is paid last.`,
      answer,
      errors: keyed(rng, [
        err(Math.round(bill / n), 'Left out the interest.', 'The sums put aside earn interest until the bill comes.'),
        err(Math.round(bill / s), 'Divided the bill by the sum of the factors.', `The bill is due in year ${n}. Bring it to today first.`),
        err(Math.round((bill * f) / n), 'Divided the value of today by the years.', 'The yearly sums are paid over time as well, so divide by the sum of the factors.'),
        err(Math.round((bill * f) / s / (1 + r / 100)), 'Took the sums as put aside at the start of each year.', 'They come at the end of each year, so they earn interest for one year less.'),
        err(Math.round(bill * f), 'Gave the sum that would be enough if paid at once today.', `The firm pays in ${n} yearly sums.`),
      ], 4),
    };
  },
  check(q) {
    return Math.round((at(amounts(q), 0) * grab(q, /for year \d+ is ([\d.]+\d)/)) / grab(q, /years is ([\d.]+\d)/));
  },
});

export const lifeTemplates: Template[] = [today, plainSum, priceShare, overhaul, topPrice, hourCost, lowerYearly, lastBill].map((t) => twoMarks(t as Template));
