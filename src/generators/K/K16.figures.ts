/** K16 figure templates on the target cost itself: from a return, a chain of traders, tax; the gap and its two parts; the value index. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { allowableFromReturn, beforeTax, valueParts } from '@/engine/strategic/targetCost';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, money, percents, rupees, sum, val } from '../C/costing.shared';
import { PERCENT, RUPEES } from '../shared/objective';
import { INDEX, WEIGHTS, at, costShares, dec, keyed, pct, pickNewcomer, tidy, twoMarks, whole, wholeSlips, type Newcomer } from './K16.shared';

const YEARLY = 'All units made in a year are sold in that year.';

// ---------------------------------------------------------------- c2: working out the target cost

const fromReturn = figureTemplate({
  id: 'K16.target-cost-from-a-return',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = pickNewcomer(rng);
    const price = Math.round((rng.pick(n.size) * rng.pick([1.3, 1.4, 1.5])) / 50) * 50;
    const units = rng.pick([2000, 4000, 5000, 8000, 10000]);
    const [wc, r] = [rng.pick([10, 15, 20]), rng.pick([15, 18, 20, 24])];
    const sales = price * units;
    const plant = Math.round((sales * rng.pick([0.4, 0.5, 0.6, 0.75])) / 1_00_000) * 1_00_000;
    const capital = (sales * wc) / 100;
    const answer = allowableFromReturn({ price, units, investment: plant + capital, returnPct: r });
    if (plant === 0 || !whole(answer, capital)) return null;
    const profit = tidy(price - answer);
    return {
      text: `${n.firm} plans ${n.thing}. Buyers will pay ${rupees(price)}, and at that price ${count(units)} ${n.many} a year can be sold. Design, tools and plant need ${rupees(plant)}. Working capital will be ${wc}% of yearly sales. The firm wants a return of ${r}% a year on all the money it puts in. What is the target cost of one ${n.one}?`,
      conventions: ['The return is a profit before tax.', YEARLY],
      hints: ['How much money does the firm put in altogether?', 'The return is a yearly sum for all units. Bring it down to one unit.'],
      working: [
        { title: 'Money put in', text: `${rupees(plant)} + ${wc}% of ${rupees(sales)} = ${rupees(plant + capital)}` },
        { title: 'Profit wanted on a unit', text: `${r}% of ${rupees(plant + capital)} ÷ ${count(units)} = ${rupees(profit)}` },
        { title: 'Target cost', text: `${rupees(price)} − ${rupees(profit)} = ${rupees(answer)}` },
      ],
      explanation: `The market sets the price and the owners set the profit. What is left, ${rupees(answer)}, is all that one ${n.one} may cost.`,
      answer,
      errors: wholeSlips([
        err(price - (r * plant) / 100 / units, 'Left out the working capital.', `The ${rupees(capital)} tied up in stock and debtors must earn its return too.`, true),
        err(price * (1 - r / 100), `Took the profit as ${r}% of the price.`, 'The firm wants a return on the money put in, not on sales.'),
        err(price + profit, 'Added the profit to the price.', 'In target costing the profit comes out of the price.'),
        err(price / (1 + r / 100), `Took the profit as ${r}% of the cost.`, 'The return is a percentage of the money put in.'),
        err(price - (r * capital) / 100 / units, 'Took the return on the working capital only.', `The ${rupees(plant)} for plant must earn its return too.`),
        err(price - 2 * profit, 'Took the profit off twice.', 'It comes off the price once.'),
      ]),
    };
  },
  check(q) {
    const [price = NaN, plant = NaN] = amounts(q);
    const units = grab(q, /price ([\d,]+) /);
    const [wc = NaN, r = NaN] = percents(q);
    return Math.round((price * units - (r / 100) * (plant + (wc / 100) * price * units)) / units);
  },
});

const TRADE = [
  { firm: 'Meenal Garments', one: 'jacket', shop: 'clothes shops' }, { firm: 'Tarang Audio', one: 'speaker', shop: 'electronics shops' },
  { firm: 'Balaji Cookware', one: 'cooking pot', shop: 'kitchen shops' }, { firm: 'Suruchi Lamps', one: 'desk lamp', shop: 'lighting shops' },
  { firm: 'Kridangan Sports', one: 'cricket helmet', shop: 'sports shops' }, { firm: 'Navrang Toys', one: 'building set', shop: 'toy shops' },
  { firm: 'Sugam Luggage', one: 'suitcase', shop: 'luggage shops' }, { firm: 'Prabhat Clocks', one: 'wall clock', shop: 'gift shops' },
] as const;

const chain = figureTemplate({
  id: 'K16.target-cost-behind-the-shop-price',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = rng.pick(TRADE);
    const own = rng.step(600, 2400, 100);
    const [k, m, a, p] = [rng.pick([10, 20, 25]), rng.pick([20, 25, 30, 40]), rng.pick([2, 3, 4, 5]), rng.pick([10, 12, 15])];
    const wholesale = own * (1 + k / 100);
    const shop = wholesale / (1 - m / 100);
    const freight = rng.step(20, 60, 5);
    const answer = tidy(own * (1 - (a + p) / 100) - freight);
    if (!whole(wholesale, shop, answer)) return null;
    const after = (s: number) => tidy(s * (1 - (a + p) / 100) - freight);
    return {
      text: `${t.firm} wants its new ${t.one} to stand in ${t.shop} at ${rupees(shop)}. The shop keeps a margin of ${m}% of the shop price. The wholesaler adds ${k}% to the price it pays to ${t.firm}. Of its own selling price, the firm loses ${a}% through returns and allowances and wants a profit of ${p}%. It also pays ${rupees(freight)} of freight on each ${t.one}. What is the target cost of making one?`,
      conventions: ['Prices are before GST.'],
      hints: ['Walk back from the shelf to the factory gate, one trader at a time.', 'A margin is a part of the selling price. A mark-up is added to the buying price.'],
      working: [
        { title: 'Price the shop pays', text: `${rupees(shop)} × ${pct(100 - m)} = ${rupees(wholesale)}` },
        { title: 'Price the firm gets', text: `${rupees(wholesale)} ÷ ${dec(1 + k / 100)} = ${rupees(own)}` },
        { title: 'Returns and profit', text: `${a + p}% of ${rupees(own)} = ${rupees(tidy((own * (a + p)) / 100))}` },
        { title: 'Target cost of making it', text: `${rupees(own)} − ${rupees(tidy((own * (a + p)) / 100))} − ${rupees(freight)} = ${rupees(answer)}` },
      ],
      explanation: `Each trader on the way takes a share of the ${rupees(shop)}. After these, the returns, the profit and the freight, ${rupees(answer)} is left for making the ${t.one}.`,
      answer,
      errors: keyed(rng, [
        err(after(wholesale * (1 - k / 100)), 'Took the wholesaler’s mark-up off as a margin.', `The ${k}% is added to what the wholesaler pays. So divide by ${dec(1 + k / 100)}.`, true),
        err(after(shop / (1 + m / 100) / (1 + k / 100)), 'Took the shop’s margin as a mark-up on its buying price.', `The ${m}% is a part of the shop price.`),
        err(tidy(own - (shop * p) / 100 - (own * a) / 100 - freight), `Took the profit of ${p}% from the shop price.`, `The firm wants ${p}% of its own selling price.`),
        err(tidy(own * (1 - p / 100) - freight), 'Left out returns and allowances.', `They take ${a}% of the firm’s selling price.`),
        err(answer + freight, 'Left out the freight.', `The firm pays ${rupees(freight)} on each ${t.one}.`),
        err(after(wholesale), 'Forgot the wholesaler.', 'The wholesaler stands between the firm and the shop.'),
        err(tidy(own * (1 - a / 100) - freight), 'Left out the profit wanted.', `The firm wants ${p}% of its own selling price.`),
      ], 3),
    };
  },
  check(q) {
    const [shop = NaN, freight = NaN] = amounts(q);
    const [m = NaN, k = NaN, a = NaN, p = NaN] = percents(q);
    const own = (shop * (100 - m)) / (100 + k);
    return Math.round(own - (own * a) / 100 - (own * p) / 100 - freight);
  },
});

const afterTax = figureTemplate({
  id: 'K16.target-cost-for-a-profit-after-tax',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNewcomer(rng);
    const price = Math.round((rng.pick(n.size) * rng.pick([1.3, 1.4, 1.5])) / 50) * 50;
    const units = rng.pick([2000, 3000, 4000, 5000, 6000]);
    const [r, t] = [rng.pick([12, 15, 18]), rng.pick([20, 25, 30, 40])];
    const money = Math.round((price * units * rng.pick([0.6, 0.8, 1])) / 3_00_000) * 3_00_000;
    const after = (money * r) / 100;
    const before = beforeTax(after, t);
    const answer = tidy(price - before / units);
    if (money === 0 || !whole(before, before / units, after / units, answer)) return null;
    return {
      text: `${n.firm} will put ${rupees(money)} into ${n.thing} that sells at ${rupees(price)}. It expects to sell ${count(units)} ${n.many} a year. The owners want a return of ${r}% a year **after tax** on this money. Take tax as ${t}% of profit. What is the target cost of one ${n.one}?`,
      conventions: ['The target cost covers all costs except tax.', YEARLY],
      hints: ['The profit after tax is only a part of the profit before tax. Which part?', 'Target cost = price less profit before tax.'],
      working: [
        { title: 'Profit after tax', text: `${r}% of ${rupees(money)} = ${rupees(after)}` },
        { title: 'Profit before tax', text: `${rupees(after)} ÷ ${dec(1 - t / 100)} = ${rupees(before)}, or ${rupees(before / units)} a unit` },
        { title: 'Target cost', text: `${rupees(price)} − ${rupees(before / units)} = ${rupees(answer)}` },
      ],
      explanation: `To leave ${rupees(after)} for the owners, the product must earn ${rupees(before)} before tax. Hence the target cost is ${rupees(answer)}.`,
      answer,
      errors: wholeSlips([
        err(price - after / units, 'Took the profit after tax off the price.', `Tax must be earned as well. ${rupees(after)} is only ${pct(100 - t)} of the profit needed.`, true),
        err(price - (after * (1 + t / 100)) / units, `Added ${t}% to the profit after tax.`, `Tax is ${t}% of the profit before tax, so divide by ${dec(1 - t / 100)}.`),
        err(price - (after * (1 - t / 100)) / units, 'Took tax off a profit that is already after tax.', 'The way is from after tax to before tax, so the figure must grow.'),
        err(price * (1 - r / 100), `Took a profit of ${r}% on sales.`, 'The return is on the money put in.'),
        err(price * (1 - (r + t) / 100), 'Took return and tax off the price as percentages of it.', 'Neither of them is a percentage of the price.'),
        err(price + before / units, 'Added the profit to the price.', 'The profit comes out of the price.'),
      ]),
    };
  },
  check(q) {
    const [money = NaN, price = NaN] = amounts(q);
    const [r = NaN, t = NaN] = percents(q);
    const units = grab(q, /sell ([\d,]+) /);
    return Math.round(price - (money * r) / (100 - t) / units);
  },
});

// ---------------------------------------------------------------- c3: the gap

const gapPercent = figureTemplate({
  id: 'K16.cost-cut-needed-in-percent',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const n = pickNewcomer(rng);
    const size = rng.pick(n.size);
    const [d, l, o, s] = [rng.step(44, 54, 2), rng.step(10, 18, 2), rng.step(12, 18, 2), rng.step(8, 14, 2)].map((x) => (size * x) / 100) as [number, number, number, number];
    const cost = d + l + o + s;
    const m = rng.pick([10, 12, 15, 20]);
    const price = Math.round((cost * rng.pick([1.04, 1.06, 1.08, 1.1])) / 50) * 50;
    const target = price * (1 - m / 100);
    const gap = cost - target;
    if (!whole(target) || gap < 0.04 * cost) return null;
    return {
      text: `${n.firm} has drafted ${n.thing}. The table shows what one ${n.one} would cost if it were made with today’s methods. Buyers will pay ${rupees(price)}, and the firm wants a profit of ${m}% of the price. By what percentage of the present cost must the cost be cut?`,
      tables: [money([['Material', d], ['Labour', l], ['Factory overhead', o], ['Selling and service', s]], ['Cost of one unit', 'Amount'])],
      conventions: ['The percentage is rounded to two decimal places.'],
      hints: ['First find what the unit may cost.', 'The gap is measured against the cost of today.'],
      working: [
        { title: 'Present cost', text: `${[d, l, o, s].map(rupees).join(' + ')} = ${rupees(cost)}` },
        { title: 'Target cost', text: `${rupees(price)} − ${m}% = ${rupees(target)}` },
        { title: 'Cut needed', text: `${rupees(cost)} − ${rupees(target)} = ${rupees(gap)}, and ${rupees(gap)} ÷ ${rupees(cost)} = ${dec((100 * gap) / cost)}%` },
      ],
      explanation: `The cost gap is ${rupees(gap)}. It asks for a cut of ${dec((100 * gap) / cost)}% of the present cost.`,
      answer: (100 * gap) / cost,
      errors: [
        err((100 * gap) / target, 'Divided the gap by the target cost.', 'The question asks for a percentage of the present cost.', true),
        err((100 * gap) / price, 'Divided the gap by the price.', 'The question asks for a percentage of the present cost.'),
        err((100 * (cost - price / (1 + m / 100))) / cost, `Took the profit as ${m}% of cost.`, `The profit is ${m}% of the price.`),
        err((100 * gap) / d, 'Divided the gap by the material cost.', 'All cost lines can help to close the gap.'),
        err((100 * (price - target)) / cost, 'Measured the profit and not the gap.', 'The gap is the present cost less the target cost.'),
      ],
    };
  },
  check(q) {
    const cost = sum(['Material', 'Labour', 'Factory overhead', 'Selling and service'].map((l) => val(q, l)));
    return tidy(100 * (1 - (at(amounts(q), 0) * (100 - at(percents(q), 0))) / 100 / cost));
  },
});

const twoSteps = figureTemplate({
  id: 'K16.target-and-the-part-left-open',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = pickNewcomer(rng);
    const cost = rng.pick(n.size);
    const u = cost / 100;
    const price = cost + rng.step(-4, 8, 2) * u;
    const profit = rng.step(10, 16, 2) * u;
    const allowable = price - profit;
    const gap = cost - allowable;
    const reach = rng.pick([0.4, 0.5, 0.6, 0.7, 0.75]) * gap;
    const product = cost - reach;
    const open = gap - reach;
    if (gap < 4 * u || !whole(reach, open) || open === reach) return null;
    const askOpen = rng.bool();
    return {
      text: `One ${n.one} of ${n.firm} would cost ${rupees(cost)} with today’s methods. The market allows a price of ${rupees(price)}, and the firm wants a profit of ${rupees(profit)} on each. The design team is sure that it can take out ${rupees(reach)} before the launch, but no more. ${askOpen ? 'How large is the strategic cost-reduction challenge, that is, the part of the gap that stays open for later?' : 'What is the product-level target cost, that is, the target the team must meet at the launch?'}`,
      conventions: ['The firm launches the product if the team meets its target.'],
      hints: ['Allowable cost = price less profit.', 'The gap has two parts: what the team can reach now, and the rest.'],
      working: [
        { title: 'Allowable cost', text: `${rupees(price)} − ${rupees(profit)} = ${rupees(allowable)}` },
        { title: 'Whole gap', text: `${rupees(cost)} − ${rupees(allowable)} = ${rupees(gap)}` },
        askOpen ? { title: 'Left open', text: `${rupees(gap)} − ${rupees(reach)} = ${rupees(open)}` } : { title: 'Product-level target', text: `${rupees(cost)} − ${rupees(reach)} = ${rupees(product)}` },
      ],
      explanation: askOpen
        ? `The market asks for a cut of ${rupees(gap)}. The team can reach ${rupees(reach)} of it. The other ${rupees(open)} remains as a challenge, and until it is met the product earns less than planned.`
        : `The team starts at ${rupees(cost)} and takes out ${rupees(reach)}, so it must arrive at ${rupees(product)}. This is still above the allowable cost of ${rupees(allowable)}.`,
      answer: askOpen ? open : product,
      errors: wholeSlips(askOpen ? [
        err(gap, 'Gave the whole gap.', `The team closes ${rupees(reach)} of it before the launch.`, true),
        err(reach, 'Gave the part that the team can reach.', 'The challenge is what is left after that.'),
        err(profit - open, 'Took the open part off the profit.', 'That is the profit the product will really earn at the launch.'),
        err(cost - price + reach, 'Forgot the profit wanted.', 'The allowable cost lies below the price by the profit.'),
        err(gap + reach, 'Added the reachable part to the gap.', 'It is a part of the gap, not an addition to it.'),
        err(profit, 'Gave the profit wanted.', 'The challenge is a part of the cost gap.'),
      ] : [
        err(allowable, 'Gave the allowable cost.', `The team cannot reach it yet. It can take out only ${rupees(reach)}.`, true),
        err(allowable - reach, 'Took the saving off the allowable cost.', 'The saving is made from the present cost.'),
        err(price - reach, 'Took the saving off the price.', 'The saving is made from the present cost.'),
        err(cost - open, 'Took off the part that stays open.', `The team removes ${rupees(reach)}.`),
        err(cost - gap - open, 'Took off more than the whole gap.', 'Only the reachable part comes off at the launch.'),
      ]),
    };
  },
  check(q) {
    const [cost = NaN, price = NaN, profit = NaN, reach = NaN] = amounts(q);
    return /strategic/.test(q.prompt.text) ? cost - (price - profit) - reach : cost - reach;
  },
});

// ---------------------------------------------------------------- c4: the value index

const weightTable = (n: Newcomer, w: readonly number[]) =>
  table(['What buyers want', 'Weight', ...n.parts], n.functions.map((f, i) => [f, pct(at(w, i)), ...at(n.shares, i).map((s) => (s === 0 ? '—' : pct(s)))]), 'Weight of each wish, and how far each part serves it');
const INDEX_RULE = 'Value index = share of the part in the value to buyers ÷ share of the part in the cost.';

/** The parts of a product, worked again from the printed tables. */
export function readParts(q: Pick<McqQuestion, 'prompt'>) {
  const [a, b] = q.prompt.tables ?? [];
  const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, '')) || 0;
  const names = (a?.head ?? []).slice(2);
  const costs = names.map((p) => num(b?.rows.find((r) => r[0] === p)?.[1]));
  const total = sum(costs);
  return names.map((name, j) => {
    const importance = sum((a?.rows ?? []).map((r) => (num(r[1]) * num(r[j + 2])) / 100));
    return { name, importance, cost: at(costs, j), index: importance / ((100 * at(costs, j)) / total) };
  });
}

const index = figureTemplate({
  id: 'K16.value-index-of-one-part',
  conceptId: 'c4',
  difficulty: 'medium',
  format: INDEX,
  build(rng) {
    const n = pickNewcomer(rng);
    const [w, c] = [rng.pick(WEIGHTS), costShares(rng)];
    if (c === null) return null;
    const total = rng.pick(n.size);
    const costs = c.map((x) => (x * total) / 100);
    const j = rng.int(0, 3);
    const p = at(valueParts(w, n.shares, costs, total), j);
    const col = n.shares.map((r) => at(r, j));
    if (Math.abs(p.index - 1) < 0.05) return null;
    return {
      text: `${n.firm} asked buyers what they want from ${n.thing}. Its engineers then judged how far each part serves each wish. What is the value index of the part “${at(n.parts, j)}”?`,
      tables: [weightTable(n, w), money(n.parts.map((x, i) => [x, at(costs, i)] as const), ['Part', 'Estimated cost'])],
      conventions: [INDEX_RULE, 'The index is rounded to two decimal places.'],
      hints: ['Multiply each weight by the share of this part, and add.', 'Then find the share of this part in the total cost.'],
      working: [
        { title: 'Share in value', text: `${w.map((x, i) => `${pct(x)} × ${pct(at(col, i))}`).join(' + ')} = ${pct(p.importance)}` },
        { title: 'Share in cost', text: `${rupees(at(costs, j))} ÷ ${rupees(total)} = ${pct(p.costShare)}` },
        { title: 'Value index', text: `${pct(p.importance)} ÷ ${pct(p.costShare)} = ${dec(p.index)}` },
      ],
      explanation: p.index < 1 ? `The index is ${dec(p.index)}, below 1. The part takes more of the cost than it gives of the value, so it is a place to look for savings.` : `The index is ${dec(p.index)}, above 1. The part gives more than its share of the cost. It should not be made cheaper at the price of what buyers value.`,
      answer: p.index,
      errors: [
        err(1 / p.index, 'Divided cost by value.', 'Value stands on top: an index below 1 marks a part that costs too much for what it does.', true),
        err(sum(col) / 3 / p.costShare, 'Averaged the shares without the weights.', 'Buyers do not value the three wishes alike.'),
        err(Math.max(...col) / p.costShare, 'Used only the wish that the part serves best.', 'All three wishes count, each with its weight.'),
        err((at(w, 0) * at(col, 0)) / 100 / p.costShare, 'Used only the first wish.', 'All three wishes count, each with its weight.'),
        err(p.importance / 25, 'Took a quarter as the share in cost.', 'The four parts do not cost the same.'),
      ],
    };
  },
  check(q) {
    const name = /the part “(.+?)”/.exec(q.prompt.text)?.[1];
    return tidy(readParts(q).find((p) => p.name === name)?.index ?? NaN);
  },
});

const firstToCut = computedTextTemplate({
  id: 'K16.part-to-look-at-first',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    for (let tries = 0; tries < 40; tries++) {
      const n = pickNewcomer(rng);
      const [w, c] = [rng.pick(WEIGHTS), costShares(rng)];
      if (c === null) continue;
      const total = rng.pick(n.size);
      const costs = c.map((x) => (x * total) / 100);
      const parts = valueParts(w, n.shares, costs, total);
      const order = [0, 1, 2, 3].sort((x, y) => at(parts, x).index - at(parts, y).index);
      const low = at(order, 0);
      const dear = costs.indexOf(Math.max(...costs));
      const least = parts.findIndex((p) => p.importance === Math.min(...parts.map((x) => x.importance)));
      if (at(parts, at(order, 1)).index - at(parts, low).index < 0.1 || dear === low || costs.filter((x) => x === costs[dear]).length > 1 || at(parts, low).index > 0.9) continue;
      const line = (i: number) => `Its index is ${dec(at(parts, i).index)}: ${pct(at(parts, i).importance)} of the value for ${pct(at(parts, i).costShare)} of the cost.`;
      return {
        text: `${n.firm} must cut the cost of ${n.thing}. The tables show what buyers want, how far each part serves it, and what each part costs. Judged by the value index, which part should the team look at **first**?`,
        tables: [weightTable(n, w), money(n.parts.map((x, i) => [x, at(costs, i)] as const), ['Part', 'Estimated cost'])],
        conventions: [INDEX_RULE],
        hints: ['The dearest part is not always the one with the worst value.', 'Look for the lowest index.'],
        working: n.parts.map((x, i) => ({ title: x, text: `${w.map((y, k) => `${pct(y)} × ${pct(at(at(n.shares, k), i))}`).join(' + ')} = ${pct(at(parts, i).importance)}; ${pct(at(parts, i).importance)} ÷ ${pct(at(parts, i).costShare)} = ${dec(at(parts, i).index)}` })),
        explanation: `“${at(n.parts, low)}” has the lowest index, ${dec(at(parts, low).index)}. It takes ${pct(at(parts, low).costShare)} of the cost and gives ${pct(at(parts, low).importance)} of the value.`,
        correct: at(n.parts, low),
        errors: [0, 1, 2, 3].filter((i) => i !== low).map((i) =>
          i === dear ? err(at(n.parts, i), 'Chose the dearest part.', `It costs the most, but it also gives a lot. ${line(i)}`, true)
            : i === least ? err(at(n.parts, i), 'Chose the part that matters least to buyers.', `It matters little, but its cost is low as well. ${line(i)}`)
              : err(at(n.parts, i), 'Read the index the wrong way round, or left out the weights.', line(i))),
      };
    }
    return null;
  },
  check(q) {
    return readParts(q).reduce((a, b) => (b.index < a.index ? b : a)).name;
  },
});

const cutOfPart = figureTemplate({
  id: 'K16.cut-asked-of-one-part',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNewcomer(rng);
    const [w, c] = [rng.pick(WEIGHTS), costShares(rng)];
    if (c === null) return null;
    const total = rng.pick(n.size);
    const costs = c.map((x) => (x * total) / 100);
    const target = total * rng.pick([0.8, 0.85, 0.9]);
    const parts = valueParts(w, n.shares, costs, target);
    const j = rng.int(0, 3);
    const p = at(parts, j);
    if (p.cut < 0.02 * total || !whole(p.cut, p.target, target)) return null;
    const gap = total - target;
    return {
      text: `The parts of ${n.thing} are to cost ${rupees(target)} in all. ${n.firm} shares this target cost among the parts by the value they give to buyers. By how much must the cost of “${at(n.parts, j)}” fall?`,
      tables: [table(['Part', 'Share in value', 'Estimated cost'], n.parts.map((x, i) => [x, pct(at(parts, i).importance), rupees(at(costs, i))]))],
      hints: ['Give the part its share of the target cost.', 'Compare that with its estimated cost.'],
      working: [
        { title: 'Target of the part', text: `${pct(p.importance)} of ${rupees(target)} = ${rupees(p.target)}` },
        { title: 'Cut', text: `${rupees(at(costs, j))} − ${rupees(p.target)} = ${rupees(p.cut)}` },
      ],
      explanation: `By its value the part may cost ${rupees(p.target)}. It is estimated at ${rupees(at(costs, j))}, so ${rupees(p.cut)} must go. An equal percentage cut on all parts would also hit parts that buyers care about.`,
      answer: p.cut,
      errors: wholeSlips([
        err((gap * at(costs, j)) / total, 'Cut every part by the same percentage.', 'The target is shared by value, not by present cost.', true),
        err((gap * p.importance) / 100, 'Shared the gap by value.', 'That would cut the most where buyers get the most. It is the target cost that is shared by value.'),
        err(at(costs, j) - (total * p.importance) / 100, 'Shared the present cost, not the target cost.', `Only ${rupees(target)} may be spent on all parts.`),
        err(p.target, 'Gave the target cost of the part.', 'The question asks how far the cost must fall.'),
        err(gap, 'Gave the whole gap.', 'The other parts have targets of their own.'),
        err(gap / 4, 'Shared the gap equally among the four parts.', 'The parts differ in value and in cost.'),
      ]),
    };
  },
  check(q) {
    const name = /cost of “(.+?)”/.exec(q.prompt.text)?.[1] ?? '';
    return Math.round(val(q, name, 2) - (at(amounts(q), 0) * val(q, name, 1)) / 100);
  },
});

export const targetTemplates: Template[] = [fromReturn, chain, afterTax, gapPercent, twoSteps, index, firstToCut, cutOfPart].map((t) => twoMarks(t as Template));
