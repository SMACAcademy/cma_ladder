/** V15 templates on leases across borders: two owners for tax (c5), rents in dollars (c6), and tax at source (c7). */
import { annuityFactor } from '@/engine/finance/investment';
import { riseThatEvensOut } from '@/engine/investment/leasing';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import {
  LESSORS, NEAREST, PAIR, PERCENT_2, RUPEES, at, computedTextTemplate, dec, dollarsIn, err, f4, factors4, figureTemplate, grab, item4, keyed, list, near, onEdge, percents, pickAbroad, pickQuote, quote, readQuote, rupees, sumsIn, twoMarks, usd,
} from './V15.shared';

const p2 = (x: number) => toDecimals(x, 2);

const pay = figureTemplate({
  id: 'V15.rupees-for-a-dollar-rent',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const u = pickAbroad(rng);
    const { bid, ask } = pickQuote(rng);
    const [low, mid, high] = [bid - (ask - bid), (bid + ask) / 2, ask + (ask - bid)];
    const rent = rng.step(40_000, 400_000, 5_000);
    const pays = rng.bool(0.5);
    const right = pays ? ask : bid;
    const answer = near(rent * right);
    return {
      text: pays
        ? `${u.firm}, an Indian firm, leases a ${u.one} from ${u.lessor}, a firm abroad. Today it has to pay a rent of ${usd(rent)}. How many rupees does it need?`
        : `${rng.pick(LESSORS)}, an Indian firm, lets a ${u.one} to a user abroad. Today it receives a rent of ${usd(rent)} and changes it into rupees at once. How many rupees does it get?`,
      tables: [quote(bid, ask)],
      conventions: [PAIR],
      hints: ['Who sells the dollars, the firm or the bank?'],
      working: [
        { title: 'Side', text: `The bank buys low and sells high. ${pays ? 'The firm needs dollars, so the bank sells: take the ask' : 'The firm has dollars, so the bank buys: take the bid'}` },
        { title: 'Rupees', text: `${usd(rent)} × ${p2(right)} = ${rupees(answer)}` },
      ],
      explanation: 'The firm always gets the price that is worse for it: the higher one when it buys dollars, the lower one when it sells them. The gap is what the bank earns.',
      answer,
      errors: keyed(rng, [
        pays ? err(near(rent * bid), 'Took the bid.', 'At this price, the bank buys dollars. Here it sells them.') : err(near(rent * ask), 'Took the ask.', 'At this price, the bank sells dollars. Here it buys them.'),
        err(near(rent * mid), 'Took the middle of both prices.', 'No bank deals at the middle.'),
        err(near(rent * high), 'Added the spread to the ask.', 'The two prices hold the spread already.'),
        err(near(rent * low), 'Took the spread off the bid.', 'The two prices hold the spread already.'),
      ], 2),
    };
  },
  check: (q) => near(dollarsIn(q.prompt.text) * at(readQuote(q), q.prompt.text.includes('has to pay') ? 1 : 0)),
});

const later = figureTemplate({
  id: 'V15.rent-after-a-fall-of-the-rupee',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickAbroad(rng);
    const { bid, ask } = pickQuote(rng);
    const [g, y] = [rng.pick([2, 3, 4, 5]), rng.pick([2, 3, 4])];
    const rent = rng.step(40_000, 400_000, 5_000);
    const rate = (x: number, n: number) => roundTo(x * (1 + g / 100) ** n, 2);
    const then = rate(ask, y);
    const answer = near(rent * then) - near(rent * ask);
    return {
      text: `${u.firm} pays ${usd(rent)} at the end of each year for a ${u.one} leased from ${u.lessor}, a firm abroad. The dollar is expected to rise by ${g}% a year against the rupee, for both prices of the bank. How many rupees more than at today’s rate will the rent at the end of year ${y} take?`,
      tables: [quote(bid, ask)],
      conventions: [PAIR, 'Round the later rate to two decimal places.'],
      hints: ['Which price of the bank matters for a firm that buys dollars?', `Let it rise for ${y} years, each time on the rate of the year before.`],
      working: [
        { title: `Ask at the end of year ${y}`, text: `${p2(ask)} × ${dec(1 + g / 100, 2)}${['', '', '²', '³', '⁴'][y]} = ${p2(then)}` },
        { title: 'Rent then', text: `${usd(rent)} × ${p2(then)} = ${rupees(rent * then)}` },
        { title: 'More than today', text: `${rupees(rent * then)} - ${rupees(rent * ask)} = ${rupees(answer)}` },
      ],
      explanation: `The rent stays at ${usd(rent)}, but the rupee cost grows. A firm that earns only rupees bears this risk to the end of the lease.`,
      answer,
      errors: keyed(rng, [
        err(near(rent * roundTo(ask * (1 + (g * y) / 100), 2)) - near(rent * ask), 'Added the same step each year.', 'The rise is taken on the rate of the year before.'),
        err(near(rent * rate(ask, y - 1)) - near(rent * ask), `Let the dollar rise for ${y - 1} year${y === 2 ? '' : 's'} only.`, `The rent is paid at the end of year ${y}.`),
        err(near(rent * then) - near(rent * bid), 'Compared with the bid of today.', 'Today, too, the firm would buy at the ask.'),
        err(near(rent * rate(ask, y + 1)) - near(rent * ask), 'Let the dollar rise for one year too many.', `Up to the end of year ${y} there are ${y} years.`),
      ], 2),
    };
  },
  check(q) {
    const r = dollarsIn(q.prompt.text);
    const ask = readQuote(q)[1];
    const y = grab(q, /end of year (\d)/);
    return near(r * roundTo(ask * (1 + (percents(q)[0] ?? NaN) / 100) ** y, 2)) - near(r * ask);
  },
});

const even = figureTemplate({
  id: 'V15.dollar-rate-and-rupee-rate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_2,
  build(rng) {
    const u = pickAbroad(rng);
    const foreign = rng.int(8, 16) / 2;
    const intro = `${u.firm} can lease a ${u.one} from ${u.lessor}, a firm abroad, for US dollars. The implicit rate of these rents is ${dec(foreign, 1)}% a year in dollars.`;
    const base = { conventions: ['Leave tax and bank charges out. The rise is taken to be the same each year.'] };
    const F = dec(1 + foreign / 100, 3);
    if (rng.bool(0.5)) {
      const g = rng.int(4, 12) / 2;
      const answer = roundTo(((1 + foreign / 100) * (1 + g / 100) - 1) * 100, 2);
      return {
        ...base,
        text: `${intro} The dollar is expected to rise by ${dec(g, 1)}% a year against the rupee. What does the lease then cost a year, counted in rupees?`,
        hints: ['One dollar owed grows by the dollar rate, and its price in rupees grows as well.'],
        working: [
          { title: 'Growth of a debt for one year', text: `${F} × ${dec(1 + g / 100, 3)} = ${dec(1 + answer / 100, 4)}` },
          { title: 'Cost in rupees', text: `${p2(answer)}% a year` },
        ],
        explanation: 'This is the rate to set beside a lease or a loan in rupees. The sum of the two rates is a rough guide, a little too low, since the rise also works on the interest.',
        answer,
        errors: keyed(rng, [
          err(foreign + g, 'Added the two rates.', 'The dearer dollar also makes the interest dearer.'),
          err(foreign, 'Left out the rise of the dollar.', 'The firm pays with rupees, and each dollar costs more of them.'),
          err(roundTo(((1 + foreign / 100) * (1 + g / 100) ** 2 - 1) * 100, 2), 'Let the dollar rise twice.', 'One year brings one rise.'),
          err(roundTo(((1 + foreign / 100) / (1 + g / 100) - 1) * 100, 2), 'Took the rise for a relief.', 'A dearer dollar is a burden for a firm that owes dollars.'),
        ].filter((e) => e.value > 0), 2),
      };
    }
    const home = foreign + rng.int(5, 14) / 2;
    const answer = roundTo(riseThatEvensOut(home, foreign), 2);
    return {
      ...base,
      text: `${intro} A lease of the same ${u.one} for rupees has an implicit rate of ${dec(home, 1)}% a year. All other terms are the same. By how much may the dollar rise against the rupee each year before the dollar lease is the dearer one?`,
      hints: ['One dollar owed grows by the dollar rate, and its price in rupees grows as well.', 'Both together may not exceed the rate of the rupee lease.'],
      working: [
        { title: 'Growth of a debt for one year', text: `Rupee lease: ${dec(1 + home / 100, 3)}. Dollar lease: ${F} × (1 + rise)` },
        { title: 'Rise that makes both equal', text: `${dec(1 + home / 100, 3)} ÷ ${F} - 1 = ${p2(answer)}%` },
      ],
      explanation: 'A low rate in a foreign currency is not cheap by itself. It is cheap only if that currency rises by less than this. The difference of the two rates is a rough guide, a little too high.',
      answer,
      errors: keyed(rng, [
        err(home - foreign, 'Took the difference of the two rates.', 'The rise also works on the dollar interest, so a little less is enough.'),
        err(roundTo((1 - (100 + foreign) / (100 + home)) * 100, 2), 'Divided the wrong way round.', 'This is the fall of the rupee against the dollar. Asked is the rise of the dollar.'),
        err(home, 'Gave the full rupee rate.', 'The dollar lease has a rate of its own, which must be paid as well.'),
        err(roundTo(((1 + home / 100) * (1 + foreign / 100) - 1) * 100, 2), 'Multiplied the two rates.', 'The dollar rate takes up a part of the room. It does not add to it.'),
      ], 2),
    };
  },
  check(q) {
    const [f, x] = percents(q) as [number, number];
    return q.prompt.text.includes('counted in rupees') ? roundTo(f + x + (f * x) / 100, 2) : roundTo(((x - f) / (100 + f)) * 100, 2);
  },
});

const gross = figureTemplate({
  id: 'V15.rent-with-tax-at-source-on-top',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const u = pickAbroad(rng);
    const { bid, ask } = pickQuote(rng);
    const w = rng.pick([10, 15, 20]);
    const rent = rng.step(5, 40, 1) * (100 - w) * 100;
    const answer = near((rent / (1 - w / 100)) * ask);
    return {
      text: `${u.lessor}, a firm abroad, lets a ${u.one} to ${u.firm}. The contract says that ${u.lessor} must receive ${usd(rent)} a year after any tax held back in the lessee’s country. The lessee has to hold back ${w}% of the full rent as tax. What does one rent cost ${u.firm} in rupees, tax included?`,
      tables: [quote(bid, ask)],
      conventions: [PAIR, 'The tax held back is paid on the same day, at the same rate of exchange.'],
      hints: [`${usd(rent)} is what remains of the full rent. Which part of it is this?`],
      working: [
        { title: 'Full rent', text: `${usd(rent)} ÷ ${dec(1 - w / 100, 2)} = ${usd(rent / (1 - w / 100))}` },
        { title: 'Rupees', text: `${usd(rent / (1 - w / 100))} × ${p2(ask)} = ${rupees(answer)}` },
      ],
      explanation: `The tax is a duty of the lessor, but by the contract the lessee bears it. Check: ${w}% of ${usd(rent / (1 - w / 100))} is ${usd((rent * w) / (100 - w))}, which leaves ${usd(rent)}.`,
      answer,
      errors: keyed(rng, [
        err(near(rent * (1 + w / 100) * ask), 'Added the tax on the net rent.', `The tax is ${w}% of the full rent, and not of the ${usd(rent)}.`),
        err(near(rent * ask), 'Left out the tax.', 'The lessor wants its sum after tax, so the lessee pays the tax on top.'),
        err(near(rent * (1 - w / 100) * ask), 'Took the tax off the rent.', 'The contract promises the lessor the full sum after tax.'),
        err(near((rent / (1 - w / 100)) * (1 + w / 100) * ask), 'Added the tax twice.', 'The full rent holds the tax already.'),
        err(near((rent / (1 - w / 100)) * bid), 'Took the bid.', 'The firm buys dollars, and the bank sells them at the ask.'),
      ], 2),
    };
  },
  check: (q) => near((dollarsIn(q.prompt.text) * 100 * readQuote(q)[1]) / (100 - (percents(q)[0] ?? NaN))),
});

const sides = (d: number, r: number) => `${d < r ? 'The dollar lease' : 'The rupee lease'}, by ${rupees(Math.abs(d - r))}`;
const either = computedTextTemplate({
  id: 'V15.dollar-lease-or-rupee-lease',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const u = pickAbroad(rng);
    const { bid, ask } = pickQuote(rng);
    const [g, k] = [rng.pick([2, 3, 4, 5]), rng.pick([10, 12, 14])];
    const usdRent = rng.step(60_000, 400_000, 10_000);
    const f = factors4(k, 3);
    const rates = [1, 2, 3].map((y) => roundTo(ask * (1 + g / 100) ** y, 2));
    const costs = rates.map((r, i) => near(usdRent * r * at(f, i)));
    const dollar = costs.reduce((a, b) => a + b, 0);
    const a = roundTo(f.reduce((x, y) => x + y, 0), 4);
    const rupee = Math.round((dollar / a) * rng.pick([0.97, 0.985, 1.015, 1.03]) / 10_000) * 10_000;
    const home = near(rupee * a);
    if (Math.abs(home - dollar) < 0.004 * dollar || onEdge(...rates.map((r, i) => usdRent * r * at(f, i)), rupee * a)) return null;
    const flat = near(usdRent * ask * a);
    const slips = [
      [sides(flat, home), 'Kept the rate of today for all years.', `The dollar is expected to rise by ${g}% a year.`],
      [sides([1, 2, 3].reduce((s, y) => s + near(usdRent * roundTo(bid * (1 + g / 100) ** y, 2) * at(f, y - 1)), 0), home), 'Took the bid.', 'The firm buys the dollars, so it pays the ask of the bank.'],
      [sides(near(rates.reduce((s, r) => s + usdRent * r, 0)), rupee * 3), 'Added up the rents without discounting.', 'The rents fall due at different times.'],
      [sides([0, 1, 2].reduce((s, y) => s + near(usdRent * roundTo(ask * (1 + g / 100) ** y, 2) * at(f, y)), 0), home), 'Let the rise begin a year too late.', 'The first rent is paid in one year, when the dollar has risen once.'],
      [sides(home, dollar), 'Named the wrong side.', 'The smaller of the two costs wins.'],
    ] as const;
    const correct = sides(dollar, home);
    const seen = new Set([correct]);
    const errors = rng.shuffle([...slips]).flatMap(([s, m, w]) => {
      if (seen.has(s)) return [];
      seen.add(s);
      return [err(s, m, w)];
    });
    if (errors.length < 3) return null;
    return {
      text: `${u.firm} compares two leases of the same ${u.one} for three years. ${u.lessor}, a firm abroad, asks ${usd(usdRent)} at the end of each year. A lessor at home asks ${rupees(rupee)} at the end of each year. The dollar is expected to rise by ${g}% a year against the rupee. Which lease is cheaper in money of today, and by how much?`,
      tables: [quote(bid, ask), list(f.map((x, i) => [`Factor for the end of year ${i + 1} at ${k}%`, f4(x)]))],
      conventions: [PAIR, 'Leave tax out. Round each later rate to two decimal places and each present value to the nearest rupee.'],
      hints: ['Find the price of a dollar on each day of payment.', 'Discount the rupees of both leases at the same rate.'],
      working: [
        { title: 'Ask at the end of years 1 to 3', text: rates.map((r) => p2(r)).join('; ') },
        { title: 'Dollar lease', text: rates.map((r, i) => `${usd(usdRent)} × ${p2(r)} × ${f4(at(f, i))} = ${rupees(at(costs, i))}`).join('; ') + `. Sum: ${rupees(dollar)}` },
        { title: 'Rupee lease', text: `${rupees(rupee)} × ${f4(a)} = ${rupees(home)}` },
      ],
      explanation: dollar < home ? 'On this forecast the dollar lease is cheaper. If the dollar rises faster, the picture can turn. A firm that earns dollars itself bears less of this risk.' : 'At today’s rate the dollar rent looks lower, but the rise of the dollar eats up the gain. The rupee lease also carries no risk from the exchange rate.',
      correct,
      errors: errors.slice(0, 3).map((x, i) => (i === 0 ? { ...x, key: true } : x)),
    };
  },
  check(q) {
    const ask = readQuote(q)[1];
    const g = 1 + (percents(q)[0] ?? NaN) / 100;
    const f = [1, 2, 3].map((y) => item4(q, `Factor for the end of year ${y}`));
    const d = f.reduce((s, x, i) => s + near(dollarsIn(q.prompt.text) * roundTo(ask * g ** (i + 1), 2) * x), 0);
    return sides(d, near((sumsIn(q.prompt.text)[0] ?? NaN) * roundTo(f.reduce((s, x) => s + x, 0), 4)));
  },
});

const dip = figureTemplate({
  id: 'V15.tax-saved-in-two-countries',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const u = pickAbroad(rng);
    const [t1, t2] = rng.pick([[30, 25], [35, 25], [40, 30], [30, 20], [35, 30]] as const);
    const [n1, n2] = rng.pick([[4, 5], [5, 4], [4, 8], [5, 10], [8, 5]] as const);
    const k = rng.pick([8, 9, 10]);
    const p = rng.step(4, 60, 2) * 40_00_000;
    const [a1, a2] = [annuityFactor(k, n1, 4), annuityFactor(k, n2, 4)];
    const [s1, s2] = [near(((p / n1) * t1 * a1) / 100), near(((p / n2) * t2 * a2) / 100)];
    if (onEdge(((p / n1) * t1 * a1) / 100, ((p / n2) * t2 * a2) / 100)) return null;
    const answer = s1 + s2;
    return {
      text: `${u.lessor} lets a ${u.one} worth ${rupees(p)} to ${u.firm} in another country. The law of the lessor’s country looks at the title and treats the lessor as the owner. The law of the lessee’s country looks at who bears the risks and treats the lessee as the owner. Each writes off the full price in equal parts at home: the lessor over ${n1} years at a tax rate of ${t1}%, the lessee over ${n2} years at a tax rate of ${t2}%. How much tax does depreciation save both together, in money of today?`,
      tables: [list([[`Annuity factor for ${n1} years at ${k}%`, f4(a1)], [`Annuity factor for ${n2} years at ${k}%`, f4(a2)]])],
      conventions: [`Both have other profits, and both savings are discounted at ${k}%. ${NEAREST}`],
      hints: ['The same price is written off twice here, once in each country.', 'Each side has its own years and its own tax rate.'],
      working: [
        { title: 'Lessor', text: `${rupees(p / n1)} × ${t1}% × ${f4(a1)} = ${rupees(s1)}` },
        { title: 'Lessee', text: `${rupees(p / n2)} × ${t2}% × ${f4(a2)} = ${rupees(s2)}` },
        { title: 'Together', text: `${rupees(s1)} + ${rupees(s2)} = ${rupees(answer)}` },
      ],
      explanation: 'This is a double dip: one asset, two owners for tax. The second saving can lower the rent. It lasts only as long as both laws allow it, and many countries have closed this gap.',
      answer,
      errors: keyed(rng, [
        err(s1, 'Counted the lessor only.', 'By the law of the other country, the lessee is an owner as well.'),
        err(near(((p / n1) * t2 * a1) / 100) + near(((p / n2) * t1 * a2) / 100), 'Exchanged the two tax rates.', 'Each side saves tax at the rate of its own country.'),
        err(near((p * (t1 + t2)) / 100), 'Did not discount.', 'The savings come year by year.'),
        err(near(answer / 2), 'Let both share one write-off.', 'Each country allows the full price here.'),
        err(s1 - s2 > 0 ? s1 - s2 : s2 - s1, 'Took one saving off the other.', 'Both are gains, one in each country.'),
      ], 2),
    };
  },
  check(q) {
    const p = sumsIn(q.prompt.text)[0] ?? NaN;
    const m = [...q.prompt.text.matchAll(/over (\d+) years at a tax rate of (\d+)%/g)].map((x) => [Number(x[1]), Number(x[2])] as const);
    return m.reduce((s, [n, t]) => s + near(((p / n) * t * item4(q, `Annuity factor for ${n} years`)) / 100), 0);
  },
});

export const abroadTemplates: Template[] = ([pay, later, even, gross, either, dip] as Template[]).map(twoMarks);
