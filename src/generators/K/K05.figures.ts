/** K05 figure templates: what better quality must bring in a market, and Pareto work by cost, by gain and by customer. */
import type { Rng } from '../rng';
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { COUNT, PERCENT, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { readNumber } from '../shared/objective';
import { at, keyed, patient, pickMaker, tidy, twoMarks, whole } from './K06.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const list = (names: readonly string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const pc2 = (x: number) => `${toDecimals(x, 2)}%`;

// ---------------------------------------------------------------- c3

const extra = figureTemplate({
  id: 'K05.extra-units-that-pay-for-quality',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build: patient((rng: Rng) => {
    const m = pickMaker(rng);
    const now = rng.step(4_000, 16_000, 1_000);
    const c = rng.pick(m.margin);
    const price = Math.round((c * rng.pick([2.5, 3, 3.5])) / 10) * 10;
    const add = Math.round((c * rng.pick([0.1, 0.15, 0.2, 0.25, 0.3])) / 5) * 5;
    const fixed = rng.step(1, 12, 1) * 1_00_000;
    const answer = (now * add + fixed) / (c - add);
    if (!whole(answer) || answer < 0.08 * now || answer > 0.8 * now) return null;
    return {
      text: `${m.firm} sells ${count(now)} ${m.many} a year at ${rupees(price)} each, with a contribution of ${rupees(c)}. Better material would make them last longer. It costs ${rupees(add)} more for each ${m.one}, and new tools cost ${rupees(fixed)} a year. The price stays, as rivals would not follow a rise. How many **more** ${m.many} a year must be sold so that profit does not fall?`,
      conventions: ['All other costs stay the same, and there is free capacity.'],
      hints: [`What does each ${m.one} bring after the change?`, 'The units sold so far bring less as well.'],
      working: [
        { title: 'New contribution', text: `${rupees(c)} − ${rupees(add)} = ${rupees(c - add)}` },
        { title: 'Extra cost to be earned', text: `${count(now)} × ${rupees(add)} + ${rupees(fixed)} = ${rupees(now * add + fixed)}` },
        { title: 'More units', text: `${rupees(now * add + fixed)} ÷ ${rupees(c - add)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)} more ${m.many}. The better material is paid for in each unit, also in those that would have been sold anyway.`,
      answer,
      errors: keyed(rng, [
        err(Math.ceil(fixed / (c - add)), 'Forgot the units sold so far.', `They cost ${rupees(add)} more each, too.`),
        err(Math.ceil((now * add + fixed) / c), 'Used the old contribution.', `A better ${m.one} brings only ${rupees(c - add)}.`),
        err(Math.ceil((now * add) / (c - add)), 'Left out the new tools.', 'They must be earned as well.'),
        err(Math.ceil((now * add + fixed) / (price - add)), 'Divided by the price.', 'Each further unit also has its variable cost.'),
        err(now + answer, 'Gave the total to be sold.', `The question asks how many more than the ${count(now)} of today.`),
        ...(c > 2 * add ? [err(Math.ceil((now * add + fixed) / (c - 2 * add)), 'Took the extra material off twice.', `A better ${m.one} brings ${rupees(c)} − ${rupees(add)}.`)] : []),
      ]),
    };
  }),
  check(q) {
    const [, c, add, fixed] = amounts(q) as [number, number, number, number];
    const now = grab(q, /sells ([\d,]+) /);
    // Profit before and after must be equal.
    const need = now * c + fixed;
    return tidy(need / (c - add) - now);
  },
});

const WAYS = ['Better quality', 'Price cut'] as const;
const rival = computedTextTemplate({
  id: 'K05.better-quality-or-a-price-cut',
  conceptId: 'c3',
  difficulty: 'complex',
  build: patient((rng: Rng) => {
    const m = pickMaker(rng);
    const now = rng.step(4_000, 12_000, 500);
    const c = rng.pick(m.margin);
    const cut = Math.round((c * rng.pick([0.1, 0.15, 0.2, 0.25])) / 5) * 5;
    const add = Math.round((c * rng.pick([0.05, 0.08, 0.1, 0.12, 0.15])) / 5) * 5;
    const [w1, w2] = [rng.step(1_000, 3_500, 100), rng.step(1_000, 3_500, 100)];
    const fixed = rng.step(1, 12, 1) * 50_000;
    const quality = (now + w2) * (c - add) - fixed;
    const price = (now + w1) * (c - cut);
    const diff = quality - price;
    if (cut === add || !whole(diff) || Math.abs(diff) < 20_000 || Math.max(quality, price) <= now * c || Math.abs(diff) > 0.2 * now * c) return null;
    const say = (d: number) => `${d > 0 ? WAYS[0] : WAYS[1]}, by ${rupees(Math.abs(Math.round(d)))}`;
    const right = say(diff);
    const slips = [
      [diff + fixed, 'Left out the fixed cost of the better quality.', 'It must be paid each year.'],
      [w2 * (c - add) - fixed - w1 * (c - cut), 'Counted only the units won back.', 'The lower price and the better material also touch the units still sold.'],
      [w2 * c - fixed - w1 * c, 'Used the old contribution for all units.', 'Both ways lower what a unit brings.'],
      [now * (c - add) - fixed - now * (c - cut), 'Left out the units won back.', 'They are the reason for the plan.'],
      [-diff, 'Set the two profits against each other the wrong way round.', `Better quality leaves ${rupees(quality)}, the price cut ${rupees(price)}.`],
    ] as const;
    const others = slips.filter(([d]) => Math.abs(d) >= 1000).map(([d, a, b]) => ({ v: say(d), a, b }));
    const seen = others.filter((o, i) => o.v !== right && others.findIndex((x) => x.v === o.v) === i);
    if (seen.length < 3 || new Set(seen.map((o) => o.v.split(',')[0])).size < 2) return null;
    const key = rng.int(0, seen.length - 1);
    return {
      text: `A rival has taken buyers from ${m.firm}, which now sells ${count(now)} ${m.many} a year with a contribution of ${rupees(c)} each. The firm will do one of two things:\n\n- **Price cut** of ${rupees(cut)} for each ${m.one}. This would win back ${count(w1)} units a year.\n- **Better quality** for ${rupees(add)} more material in each ${m.one} and ${rupees(fixed)} a year for tests and training. This would win back ${count(w2)} units a year.\n\nWhich way leaves more profit in a year, and by how much?`,
      conventions: ['All other costs stay the same, and there is free capacity. The rival does not react within the year.'],
      hints: ['Each way touches all units, those still sold and those won back.'],
      working: [
        { title: 'Better quality', text: `(${count(now)} + ${count(w2)}) × ${rupees(c - add)} − ${rupees(fixed)} = ${rupees(quality)}` },
        { title: 'Price cut', text: `(${count(now)} + ${count(w1)}) × ${rupees(c - cut)} = ${rupees(price)}` },
        { title: 'Difference', text: rupees(Math.abs(diff)) },
      ],
      explanation: `${right}. ${diff > 0 ? 'Rivals can follow a price cut within days, but need time to copy better quality.' : 'Still, rivals can follow a price cut within days, so the lead may be short.'}`,
      correct: right,
      errors: seen.map((o, i) => err(o.v, o.a, o.b, i === key ? true : undefined)),
    };
  }, 40),
  check(q) {
    const [c, cut, add, fixed] = amounts(q) as [number, number, number, number];
    const units = [...q.prompt.text.matchAll(/(?:sells|back) ([\d,]+) /g)].map((x) => readNumber(x[1] as string));
    const profit = (win: number, less: number, f: number) => at(units, 0) * (c - less) + win * (c - less) - f;
    const d = tidy(profit(at(units, 2), add, fixed) - profit(at(units, 1), cut, 0));
    return `${d > 0 ? 'Better quality' : 'Price cut'}, by ${rupees(Math.abs(d))}`;
  },
});

// ---------------------------------------------------------------- c6

interface Trade { firm: string; causes: readonly string[] }
const TRADES: readonly Trade[] = [
  { firm: 'Aranya Trunks', causes: ['hinges', 'locks', 'paint', 'handles', 'corners'] },
  { firm: 'Lalita Sarees', causes: ['borders', 'colours', 'folds', 'threads', 'labels'] },
  { firm: 'Girija Snacks', causes: ['seals', 'weights', 'dates', 'cartons', 'spices'] },
  { firm: 'Manohar Cycles', causes: ['brakes', 'chains', 'spokes', 'saddles', 'pedals'] },
  { firm: 'Udaya Printers', causes: ['rollers', 'trays', 'cables', 'covers', 'sensors'] },
  { firm: 'Sharada Toys', causes: ['wheels', 'springs', 'edges', 'stickers', 'boxes'] },
  { firm: 'Hamsa Taps', causes: ['washers', 'threads', 'plating', 'levers', 'spouts'] },
];
interface Case { trade: Trade; cases: number[]; each: number[]; cost: number[]; total: number }
/** Five causes with cases and cost for each case; the order by cost differs from the order by cases. */
function draw(rng: Rng): Case | null {
  const trade = rng.pick(TRADES);
  const cases = rng.shuffle([rng.step(160, 300, 10), rng.step(90, 150, 10), rng.step(50, 85, 5), rng.step(25, 45, 5), rng.step(10, 20, 5)]);
  const each = cases.map(() => rng.pick([50, 80, 100, 150, 200, 300, 400, 600, 900, 1200]));
  const cost = cases.map((x, i) => x * at(each, i));
  if (new Set(cost).size < 5 || new Set(each).size < 5) return null;
  return { trade, cases, each, cost, total: sum(cost) };
}
const order = (xs: readonly number[]) => xs.map((_, i) => i).sort((a, b) => at(xs, b) - at(xs, a));
const sheet = (c: Case) => [table(['Fault', 'Cases', 'Cost of each case'], c.trade.causes.map((x, i) => [x, count(at(c.cases, i)), rupees(at(c.each, i))]))];
const costLine = (c: Case) => order(c.cost).map((i) => `${at(c.trade.causes, i)} ${rupees(at(c.cost, i))}`).join(', ');

const share = figureTemplate({
  id: 'K05.cost-share-of-the-vital-two',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build: patient((rng: Rng) => {
    const c = draw(rng);
    if (!c) return null;
    const part = (ids: readonly number[], of: readonly number[]) => (100 * sum(ids.map((i) => at(of, i)))) / sum(of);
    const [byCost, byCases, byEach] = [order(c.cost), order(c.cases), order(c.each)].map((o) => o.slice(0, 2)) as [number[], number[], number[]];
    const answer = part(byCost, c.cost);
    const same = (a: number[], b: number[]) => [...a].sort().join() === [...b].sort().join();
    if (same(byCost, byCases) || answer > 92) return null;
    const [a, b] = byCost as [number, number];
    return {
      text: `${c.trade.firm} has counted its faults of a year. What share of the whole failure cost comes from the **two faults that cost most in the year**?`,
      tables: sheet(c),
      hints: ['Work out cases × cost of each case for each fault.'],
      working: [
        { title: 'Cost of the year', text: costLine(c) },
        { title: 'Two largest', text: `${rupees(at(c.cost, a))} + ${rupees(at(c.cost, b))} = ${rupees(at(c.cost, a) + at(c.cost, b))}` },
        { title: 'Share', text: `${rupees(at(c.cost, a) + at(c.cost, b))} ÷ ${rupees(c.total)} = ${pc2(answer)}` },
      ],
      explanation: `${pc2(answer)}, from ${at(c.trade.causes, a)} and ${at(c.trade.causes, b)}. A ranking by number of cases would have pointed to ${byCases.map((i) => at(c.trade.causes, i)).join(' and ')}.`,
      answer,
      errors: keyed(rng, [
        err(part(byCases, c.cases), 'Took shares of the number of cases.', 'The question asks for the share of cost.'),
        err(part(byCases, c.cost), 'Took the cost of the two most frequent faults.', 'The two most frequent faults are not the two that cost most in the year.'),
        err(part(byCost, c.cases), 'Took the right two faults, but their share of cases.', 'Their share of cost is asked for.'),
        err(part(byEach, c.each), 'Left out how often each fault occurs.', 'A dear fault that is rare may cost little in a year.'),
        err(at(c.cost, a) / c.total * 100, 'Took the largest fault alone.', 'Two faults are asked for.'),
      ]),
    };
  }, 20),
  check(q) {
    const cost = rowsOf(q).map((r) => readNumber(r[1]) * readNumber(r[2])).sort((a, b) => b - a);
    return (100 * (at(cost, 0) + at(cost, 1))) / sum(cost);
  },
});

const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const setOf = (t: Trade, ids: readonly number[]) => cap1(list([...ids].sort((a, b) => a - b).map((i) => at(t.causes, i))));

const fewest = computedTextTemplate({
  id: 'K05.fewest-faults-that-cover-the-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  build: patient((rng: Rng) => {
    const c = draw(rng);
    if (!c) return null;
    const goal = rng.pick([60, 70, 75, 80]);
    const [byCost, byCases, byEach] = [order(c.cost), order(c.cases), order(c.each)];
    const cover = (ids: readonly number[]) => (100 * sum(ids.map((i) => at(c.cost, i)))) / c.total;
    const k = [1, 2, 3, 4].find((n) => cover(byCost.slice(0, n)) >= goal) as number;
    if (k < 2 || k > 3 || Math.abs(cover(byCost.slice(0, k)) - goal) < 1 || goal - cover(byCost.slice(0, k - 1)) < 1) return null;
    const right = byCost.slice(0, k);
    // Any other set of the same size falls short, so that only one answer holds.
    if (cover([...byCost.slice(0, k - 1), at(byCost, k)]) >= goal) return null;
    const words = (ids: readonly number[]) => `They cover ${toDecimals(cover(ids), 1)}% of the cost.`;
    const options = [
      { ids: byCases.slice(0, k), a: 'Ranked by the number of cases.', b: 'Cost is what must be covered.' },
      { ids: byCost.slice(0, k + 1), a: 'Took one fault more than needed.', b: 'The goal is reached before that.' },
      { ids: byEach.slice(0, k), a: 'Ranked by the cost of a single case.', b: 'What counts is the cost of a year.' },
      { ids: byCost.slice(0, k - 1), a: 'Stopped before the goal was reached.', b: 'One more fault is needed.' },
    ].map((o) => ({ v: setOf(c.trade, o.ids), a: o.a, b: `${o.b} ${o.ids.length === 1 ? words(o.ids).replace('They cover', 'It covers') : words(o.ids)}` }));
    const correct = setOf(c.trade, right);
    const seen = options.filter((o, i) => o.v !== correct && options.findIndex((x) => x.v === o.v) === i);
    if (seen.length < 3 || at(seen, 0).a !== 'Ranked by the number of cases.') return null;
    return {
      text: `${c.trade.firm} wants its teams to work on as few faults as possible, but these must make up at least ${goal}% of the failure cost of the year. Which faults are they?`,
      tables: sheet(c),
      hints: ['Cost of the year first, then rank, then add up from the top.'],
      working: [
        { title: 'Cost of the year', text: `${costLine(c)}; total ${rupees(c.total)}` },
        { title: 'Added up from the top', text: right.map((_, i) => `${i + 1}: ${toDecimals(cover(byCost.slice(0, i + 1)), 1)}%`).join('; ') },
      ],
      explanation: `${correct} make up ${toDecimals(cover(right), 1)}% of the cost. No other group of ${k} reaches ${goal}%.`,
      correct,
      errors: seen.map((o, i) => err(o.v, o.a, o.b, i === 0 ? true : undefined)),
    };
  }, 60),
  check(q) {
    const goal = at(percents(q), 0);
    const rows = rowsOf(q).map((r, i) => ({ name: r[0] as string, i, v: readNumber(r[1]) * readNumber(r[2]) }));
    const total = sum(rows.map((r) => r.v));
    // Try every group: the smallest one that reaches the goal.
    let best: typeof rows = rows;
    for (let mask = 1; mask < 1 << rows.length; mask++) {
      const group = rows.filter((r) => mask & (1 << r.i));
      if (sum(group.map((r) => r.v)) * 100 >= goal * total && group.length < best.length) best = group;
    }
    return cap1(list(best.map((r) => r.name)));
  },
});

const cure = computedTextTemplate({
  id: 'K05.which-cure-first',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patient((rng: Rng) => {
    const trade = rng.pick(TRADES);
    const names = trade.causes.slice(0, 4);
    const unit = 10_000;
    const loss = names.map(() => rng.int(8, 60) * unit);
    const share = names.map(() => rng.pick([20, 25, 30, 40, 50, 60, 75, 80, 90]));
    const cost = names.map(() => rng.int(2, 24) * unit);
    const saved = names.map((_, i) => (at(loss, i) * at(share, i)) / 100);
    const net = names.map((_, i) => at(saved, i) - at(cost, i));
    const top = (xs: readonly number[]) => at(order(xs), 0);
    const best = top(net);
    const [byLoss, byShare, byCost, bySaved] = [top(loss), top(share), top(cost.map((x) => -x)), top(saved)];
    if (at(net, best) < 3 * unit || at(net, best) - at(net, at(order(net), 1)) < 1.5 * unit || new Set([byLoss, byShare, byCost, bySaved].filter((i) => i !== best)).size < 2) return null;
    const why = (i: number) => i === byLoss ? 'Went for the fault that costs most.' : i === bySaved ? 'Looked at the saving and left out the cost of the cure.' : i === byShare ? 'Went for the cure that removes the largest share.' : i === byCost ? 'Went for the cheapest cure.' : 'Did not compare the net gains.';
    const wrong = [byLoss, bySaved, byShare, byCost, 0, 1, 2, 3].filter((i, k, xs) => i !== best && xs.indexOf(i) === k);
    return {
      text: `${trade.firm} has one team that can carry out **one** cure in the coming year. Which fault should it take on, if the net gain of the year decides?`,
      tables: [table(['Fault', 'Cost of a year', 'Cure removes', 'Cost of the cure'], names.map((x, i) => [x, rupees(at(loss, i)), `${at(share, i)}%`, rupees(at(cost, i))]))],
      conventions: ['The cure works from the start of the year. Its whole cost falls in this year, and the net gain of this year alone is compared.'],
      hints: ['Saving = cost of a year × share removed. Then take off the cost of the cure.'],
      working: names.map((x, i) => ({ title: cap1(x), text: `${rupees(at(loss, i))} × ${at(share, i)}% − ${rupees(at(cost, i))} = ${at(net, i) < 0 ? `−${rupees(-at(net, i))}` : rupees(at(net, i))}` })),
      explanation: `${cap1(at(names, best))}, with a net gain of ${rupees(at(net, best))}. A ranking shows where the cost lies. It does not show what a cure can achieve.`,
      correct: cap1(at(names, best)),
      errors: wrong.map((i, k) => err(cap1(at(names, i)), why(i), `Its net ${at(net, i) < 0 ? 'loss' : 'gain'} is ${rupees(Math.abs(at(net, i)))}.`, k === 0 ? true : undefined)),
    };
  }, 20),
  check(q) {
    const net = rowsOf(q).map((r) => [r[0] as string, (readNumber(r[1]) * readNumber(r[2])) / 100 - readNumber(r[3])] as const);
    return cap1(net.reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
  },
});

// ---------------------------------------------------------------- c7

const BUYERS = ['Large buyers', 'Middle buyers', 'Small buyers'] as const;
const customers = figureTemplate({
  id: 'K05.profit-share-of-the-large-buyers',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build: patient((rng: Rng) => {
    const m = pickMaker(rng);
    const sales = [rng.int(50, 90), rng.int(20, 40), rng.int(8, 20)].map((x) => x * 1_00_000);
    const rate = rng.pick([20, 25, 30, 40]);
    const orders = [rng.step(100, 600, 50), rng.step(300, 900, 50), rng.step(500, 1500, 100)];
    const visits = [rng.step(50, 300, 50), rng.step(100, 300, 50), rng.step(100, 400, 50)];
    const [perOrder, perVisit] = [rng.pick([300, 400, 500, 600]), rng.pick([800, 1000, 1500])];
    const contribution = sales.map((s) => (s * rate) / 100);
    const profit = contribution.map((c, i) => c - at(orders, i) * perOrder - at(visits, i) * perVisit);
    const total = sum(profit);
    const answer = (100 * at(profit, 0)) / total;
    if (total < 0.3 * sum(contribution) || at(profit, 0) <= 0 || answer < 40 || answer > 135) return null;
    const plus = profit.filter((p) => p > 0);
    const r = (x: number) => (x < 0 ? `−${rupees(-x)}` : rupees(x));
    return {
      text: `${m.firm} earns a contribution of ${rate}% on all sales. Each order costs ${rupees(perOrder)} to handle, and each visit to a buyer ${rupees(perVisit)}. What share of the total profit after these costs comes from the **large buyers**?`,
      tables: [table(['Group', 'Sales', 'Orders', 'Visits'], BUYERS.map((b, i) => [b, rupees(at(sales, i)), count(at(orders, i)), count(at(visits, i))]))],
      conventions: ['No other costs are traced to buyers. A group that brings a loss lowers the total, so a share can be above 100%.'],
      hints: ['Contribution, less orders, less visits, for each group.'],
      working: [
        ...BUYERS.map((b, i) => ({ title: b, text: `${rupees(at(contribution, i))} − ${count(at(orders, i))} × ${rupees(perOrder)} − ${count(at(visits, i))} × ${rupees(perVisit)} = ${r(at(profit, i))}` })),
        { title: 'Share', text: `${rupees(at(profit, 0))} ÷ ${rupees(total)} = ${pc2(answer)}` },
      ],
      explanation: `${pc2(answer)}. The share of sales is ${pc2((100 * at(sales, 0)) / sum(sales))}. The gap comes from orders and visits. ${plus.length < 3 ? `${list(BUYERS.filter((_, i) => at(profit, i) <= 0)).replace('and Small', 'and small')} bring a loss. Larger orders, orders by telephone or a fee could change this.` : 'No group brings a loss, but each keeps another part of its contribution.'}`,
      answer,
      errors: keyed(rng, [
        err((100 * at(sales, 0)) / sum(sales), 'Took the share of sales.', 'Orders and visits fall on the groups in another way.'),
        err((100 * at(profit, 0)) / sum(contribution), 'Set the profit of the group against the contribution of all.', 'Profit must be compared with profit.'),
        err((100 * (at(contribution, 0) - at(visits, 0) * perVisit)) / (sum(contribution) - sum(visits) * perVisit), 'Left out the handling of orders.', 'Small orders cost as much to handle as large ones.'),
        err((100 * (at(contribution, 0) - at(orders, 0) * perOrder)) / (sum(contribution) - sum(orders) * perOrder), 'Left out the visits.', 'They are a cost of serving buyers, too.'),
        err((100 * at(contribution, 0)) / total, 'Set the contribution of the group against the profit of all.', 'The large buyers cause orders and visits, too.'),
        ...(plus.length < 3 ? [err((100 * at(profit, 0)) / sum(plus), 'Left out the group with a loss.', 'The loss lowers the total profit.')] : []),
      ]),
    };
  }, 30),
  check(q) {
    const [perOrder, perVisit] = amounts(q) as [number, number];
    const rate = at(percents(q), 0) / 100;
    const p = rowsOf(q).map((r) => readNumber(r[1]) * rate - readNumber(r[2]) * perOrder - readNumber(r[3]) * perVisit);
    return (100 * at(p, 0)) / sum(p);
  },
});

export const figureTemplates: Template[] = [extra, rival, share, fewest, cure, customers].map((t) => twoMarks(t as Template));
