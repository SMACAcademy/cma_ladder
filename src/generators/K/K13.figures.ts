/**
 * K13 figure templates: prices through the trade chain, a low or a high first price, two markets, a dearer
 * version, and yield management (yield, groups, protected places, overbooking, fares that rise with sales).
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { bestPrice, contributionAt, unitsAt } from '@/engine/strategic/linearDemand';
import { bestOverbooking, overbookingCost, placesToKeep } from '@/engine/strategic/seats';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, rupees } from '../C/costing.shared';
import { rate, twoMarks, whole } from './K14.shared';
import { goods, num, rowsOf } from './K12.shared';

const pct = (s: string | undefined) => num((s ?? '').replace('%', ''));

// ---------------------------------------------------------------- c4: the trade chain

const shopPrice = figureTemplate({
  id: 'K13.shop-price-through-the-chain',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const m = rng.step(200, 1600, 20);
    const w = rng.pick([5, 8, 10, 12, 15, 20, 25]);
    const r = rng.pick([20, 25, 30, 35, 40]);
    const cost = m * (1 + w / 100);
    const answer = cost / (1 - r / 100);
    if (!whole(cost, answer)) return null;
    return {
      text: `${f} sells a ${g.one} to a wholesaler at ${rupees(m)}. The wholesaler adds a mark-up of ${w}% on cost. The shop wants a margin of ${r}% of its own selling price. What will a buyer pay in the shop?`,
      conventions: ['Leave tax and carriage out.'],
      hints: ['The mark-up is taken on cost. The margin is taken on the selling price.'],
      working: [
        { title: 'Price to the shop', text: `${rupees(m)} × ${(100 + w) / 100} = ${rupees(cost)}` },
        { title: 'Price in the shop', text: `${rupees(cost)} is ${100 - r}% of it: ${rupees(cost)} ÷ ${(100 - r) / 100} = ${rupees(answer)}` },
      ],
      explanation: `The shop keeps ${rupees(answer - cost)}. That is ${r}% of what the buyer pays, but a larger percentage of what the shop paid.`,
      answer,
      errors: [
        err(cost * (1 + r / 100), 'Added the margin of the shop to its cost.', `The ${r}% is a part of the selling price, not of the cost.`, true),
        err(m * (1 + (w + r) / 100), 'Added both percentages to the first price.', 'Each trader works on a price of its own.'),
        err(m / (1 - r / 100), 'Left out the wholesaler.', 'The shop buys at the wholesaler’s price.'),
        err(m / (1 - (w + r) / 100), 'Took both percentages on the selling price.', 'The mark-up of the wholesaler is on cost.'),
        err(cost / (1 - w / 100) / (1 - r / 100), 'Counted the wholesaler twice.', 'The mark-up is added once.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) * (100 + (percents(q)[0] ?? NaN))) / (100 - (percents(q)[1] ?? NaN)),
});

const costAllowed = figureTemplate({
  id: 'K13.cost-allowed-by-the-shop-price',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const shop = rng.step(400, 3000, 50);
    const r = rng.pick([20, 25, 30, 40]);
    const w = rng.pick([10, 12, 20, 25, 40, 50]);
    const p = rng.pick([10, 12, 15, 20, 25]);
    const toShop = shop * (1 - r / 100);
    const maker = toShop / (1 + w / 100);
    const answer = maker * (1 - p / 100);
    if (!whole(toShop, maker, answer)) return null;
    return {
      text: `Buyers will pay ${rupees(shop)} for a ${g.one} in the shop. The shop keeps a margin of ${r}% of this price. The wholesaler adds a mark-up of ${w}% on cost. ${f}, the maker, wants a profit of ${p}% of its own selling price. What may the ${g.one} cost the maker at most?`,
      conventions: ['Leave tax and carriage out.'],
      hints: ['Work back from the buyer, one trader at a time.'],
      working: [
        { title: 'Price to the shop', text: `${rupees(shop)} × ${(100 - r) / 100} = ${rupees(toShop)}` },
        { title: 'Price to the wholesaler', text: `${rupees(toShop)} ÷ ${(100 + w) / 100} = ${rupees(maker)}` },
        { title: 'Cost allowed', text: `${rupees(maker)} × ${(100 - p) / 100} = ${rupees(answer)}` },
      ],
      explanation: 'The maker cannot choose the last price freely: it starts from what buyers will pay. If cost is higher than this, the design or the way to the buyer has to change.',
      answer,
      errors: [
        err(toShop * (1 - w / 100) * (1 - p / 100), 'Took the mark-up off the wholesaler’s selling price.', `The ${w}% was added to the lower price, so divide by ${(100 + w) / 100}.`, true),
        err(maker / (1 + p / 100), 'Took the profit on cost.', `The profit is ${p}% of the maker’s selling price.`),
        err(maker, 'Stopped at the maker’s selling price.', 'It still holds the profit of the maker.'),
        err((shop / (1 + r / 100) / (1 + w / 100)) * (1 - p / 100), 'Took the margin of the shop on its cost.', `The shop keeps ${r}% of its selling price.`),
        err(shop * (1 - (r + w + p) / 100), 'Added the three percentages.', 'Each is taken on a different price.'),
      ],
    };
  },
  check(q) {
    const [r, w, p] = percents(q) as [number, number, number];
    return ((((amounts(q)[0] ?? NaN) * (100 - r)) / (100 + w)) * (100 - p)) / 100;
  },
});

// ---------------------------------------------------------------- c2: a high or a low first price

const catchUp = figureTemplate({
  id: 'K13.units-for-the-low-price-to-catch-up',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const v = rng.step(300, 900, 20);
    const [hi, lo] = [v + rng.step(300, 700, 20), v + rng.step(100, 260, 20)];
    const [a, b] = [100 * rng.int(20, 50), 100 * rng.int(15, 45)];
    const first = 100 * rng.int(30, 80);
    const total = a * (hi - v) + 2 * b * (hi - v);
    const answer = (total - first * (lo - v)) / (2 * (lo - v));
    if (!whole(answer) || answer < first || answer > 6 * first || first <= a) return null;
    return {
      text: `${f} is about to launch a new ${g.one} with a variable cost of ${rupees(v)}. At ${rupees(hi)} it would sell ${count(a)} in the first year and ${count(b)} in each of the next two. At ${rupees(lo)} it would sell ${count(first)} in the first year and more later. How many must be sold in each of the next two years for the low price to do as well over the three years?`,
      conventions: ['The numbers of the second and the third year are the same. Fixed cost is the same under both prices. Leave interest on money out.'],
      hints: ['What does the high price contribute in three years?', 'Take off what the low price brings in the first year.'],
      working: [
        { title: 'High price, three years', text: `(${count(a)} + 2 × ${count(b)}) × ${rupees(hi - v)} = ${rupees(total)}` },
        { title: 'Low price, first year', text: `${count(first)} × ${rupees(lo - v)} = ${rupees(first * (lo - v))}` },
        { title: 'Units in each later year', text: `(${rupees(total)} − ${rupees(first * (lo - v))}) ÷ (2 × ${rupees(lo - v)}) = ${count(answer)}` },
      ],
      explanation: 'A low first price is a bet on the later years. It needs room in the plant, buyers who stay, and rivals who do not follow.',
      answer,
      errors: [
        err((total - first * (lo - v)) / (lo - v), 'Gave the units of both years together.', 'The question asks for each of the two years.', true),
        err(total / (2 * (lo - v)), 'Left out what the low price brings in the first year.', `The ${count(first)} units of that year already make good a part.`),
        err(total / (3 * (lo - v)), 'Spread the need evenly over three years.', 'The first year brings only the units shown.'),
        err((2 * b * (hi - v)) / (2 * (lo - v)), 'Compared the later years alone.', 'The first year has to be made good as well.'),
        err(((a + 2 * b) * hi - first * lo) / (2 * lo), 'Compared sales values.', 'Each unit also costs money, so compare contribution.'),
        err(b, 'Took the same units as at the high price.', 'Each unit contributes less at the low price.'),
      ],
    };
  },
  check(q) {
    const [v, hi, lo] = amounts(q) as [number, number, number];
    const units = grab(q, /sell ([\d,]+) in the first year and [\d,]+ in each/) + 2 * grab(q, /first year and ([\d,]+) in each/);
    return ((units * (hi - v)) / (lo - v) - grab(q, /it would sell ([\d,]+) in the first year and more/)) / 2;
  },
});

const rivalKeptOut = figureTemplate({
  id: 'K13.gain-from-a-price-that-keeps-rivals-out',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const v = rng.step(400, 1000, 50);
    const hi = v + rng.step(300, 600, 50);
    const [cut, lo] = [rng.step(100, 250, 50), v + rng.step(150, 350, 50)];
    const [q1, share] = [1000 * rng.int(4, 10), rng.pick([40, 50, 60])];
    const later = 1000 * rng.int(6, 14);
    const low = 1000 * rng.int(6, 14);
    const [c1, c2, cl] = [hi - v, hi - cut - v, lo - v];
    if (c2 < 50 || cl >= c1 || low <= q1 || low > later) return null;
    const plan1 = q1 * c1 + 2 * later * (share / 100) * c2;
    const plan2 = low * cl + 2 * later * cl;
    const answer = plan2 - plan1;
    if (!whole((later * share) / 100) || answer < 200_000) return null;
    return {
      text: `${f} has a new ${g.one} with a variable cost of ${rupees(v)}. If it starts at ${rupees(hi)}, it will sell ${count(q1)} in the first year. This will draw a rival into the market. In the next two years its price then has to be ${rupees(cut)} lower, and it keeps only ${share}% of a market of ${count(later)} a year. If it starts at ${rupees(lo)} and stays there, it will sell ${count(low)} in the first year. No rival will come, so the whole market of the later years will be its own. How much more contribution does the low price bring over three years?`,
      conventions: ['The market of the later years has the same size under both plans. The plant can make all these units. Leave interest on money out.'],
      hints: ['Work out three years of contribution for each plan.'],
      working: [
        { title: 'High start', text: `${count(q1)} × ${rupees(c1)} + 2 × ${count((later * share) / 100)} × ${rupees(c2)} = ${rupees(plan1)}` },
        { title: 'Low price', text: `(${count(low)} + 2 × ${count(later)}) × ${rupees(cl)} = ${rupees(plan2)}` },
        { title: 'Difference', text: `${rupees(plan2)} − ${rupees(plan1)} = ${rupees(answer)}` },
      ],
      explanation: 'A price low enough to keep rivals away is sometimes called a limit price. It gives up money at first to keep the market later. It fails if the rival can make the product just as cheaply and comes anyway.',
      answer,
      errors: [
        err(Math.abs(low * cl + 2 * later * cl - q1 * c1 - 2 * later * c2), 'Let the firm keep the whole market under both plans.', `After a high start it keeps only ${share}%.`, true),
        err(Math.abs(plan2 - q1 * c1 - 2 * later * (share / 100) * c1), 'Left out the lower price after the rival has come.', `The price has to be ${rupees(cut)} lower from the second year.`),
        err(Math.abs(answer - later * cl + later * (share / 100) * c2), 'Counted one later year in place of two.', 'The comparison covers three years.'),
        err(Math.abs(low * lo + 2 * later * lo - q1 * hi - 2 * later * (share / 100) * (hi - cut)), 'Compared sales values.', 'Each unit also costs money to make.'),
        err(plan2, 'Gave the contribution of the low price alone.', 'The question asks how much more it brings.'),
      ],
    };
  },
  check(q) {
    const [v, hi, cut, lo] = amounts(q) as [number, number, number, number];
    const [q1, later, low] = [grab(q, /will sell ([\d,]+) in the first year\. This/), grab(q, /market of ([\d,]+)/), grab(q, /stays there, it will sell ([\d,]+)/)];
    const years = [low * (lo - v) - q1 * (hi - v), later * (lo - v) - (later * (percents(q)[0] ?? NaN) * (hi - cut - v)) / 100];
    return (years[0] as number) + 2 * (years[1] as number);
  },
});

// ---------------------------------------------------------------- c3: different prices in two markets

const secondMarket = figureTemplate({
  id: 'K13.best-price-in-a-second-market',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const v = rng.step(300, 900, 20);
    const t = rng.step(20, 120, 20);
    const room = rng.step(200, 600, 40);
    const [top, k] = [v + t + room, rng.pick([5, 10, 20])];
    const home = v + rng.step(150, 500, 10);
    const fixed = rng.step(40, 120, 20);
    const answer = v + t + room / 2;
    if (Math.abs(home - answer) < 20 || home <= v + fixed) return null;
    return {
      text: `${f} sells ${g.many} at home at ${rupees(home)}. Full cost there is ${rupees(v + fixed)}, of which ${rupees(v)} is variable. It has much idle capacity and now also wants to sell in another country. Freight and packing would add ${rupees(t)} to each unit. Demand there follows P = ${count(top)} − Q ÷ ${k}. Which price is best in the other country?`,
      conventions: ['P is the price in rupees and Q the units sold there in a year. Units cannot be brought back and sold at home. Fixed cost does not change.'],
      hints: ['What does one more unit sold abroad cost?', 'Set marginal revenue abroad equal to it.'],
      working: [
        { title: 'Cost of one more unit abroad', text: `${rupees(v)} + ${rupees(t)} = ${rupees(v + t)}` },
        { title: 'Best output abroad', text: `${count(top)} − 2Q ÷ ${k} = ${count(v + t)}, so Q = ${count((k * room) / 2)}` },
        { title: 'Price', text: `${count(top)} − ${count((k * room) / 2)} ÷ ${k} = ${rupees(answer)}` },
      ],
      explanation: `Each market has its own best price. The price at home plays no part, as long as units do not come back. ${answer < v + fixed ? 'Here the best price abroad is even below full cost, yet every unit adds contribution.' : 'Even a price below full cost could have been right here.'}`,
      answer,
      errors: [
        err(v + room / 2 + t / 2, 'Left out freight and packing.', 'They are a cost of each unit sold abroad.', true),
        err(home + t, 'Added freight to the price at home.', 'Buyers abroad have a demand of their own.'),
        err(home, 'Charged the same price as at home.', 'The two markets do not value the product alike.'),
        err(top / 2, 'Found the price with the highest sales value.', 'Each unit also has a variable cost.'),
        err((v + fixed + t + top) / 2, 'Counted a share of fixed cost.', 'Fixed cost does not change with the units sold abroad.'),
      ],
    };
  },
  check(q) {
    const [, , v, t] = amounts(q) as [number, number, number, number];
    return bestPrice({ top: grab(q, /P = ([\d,]+) −/), perRupee: grab(q, /Q ÷ (\d+)/) }, v + t);
  },
});

const twoPrices = figureTemplate({
  id: 'K13.gain-from-two-prices',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [place, first, second, fence] = rng.pick([
      ['a boat ride', 'Tourists', 'Residents', 'by a card'],
      ['a planetarium', 'Adults', 'Students', 'by a card'],
      ['a cable car', 'Tourists', 'Pilgrims', 'by a pilgrim pass'],
      ['a swimming hall', 'Evening guests', 'Morning guests', 'by the hour'],
      ['an open-air theatre', 'Weekend guests', 'Weekday guests', 'by the day'],
      ['a mountain train', 'Holiday guests', 'Residents', 'by a card'],
    ] as const);
    const v = rng.step(20, 100, 20);
    const [ka, kb] = [rng.pick([20, 40, 50]), rng.pick([50, 60, 80, 100])];
    const [ra, rb] = [rng.step(300, 600, 20), rng.step(140, 280, 20)];
    const [a, b] = [{ top: v + ra, perRupee: ka }, { top: v + rb, perRupee: kb }];
    const one = Math.round((v + (ka * ra + kb * rb) / (2 * (ka + kb))) / 10) * 10;
    const [pa, pb] = [bestPrice(a, v), bestPrice(b, v)];
    const now = contributionAt(a, unitsAt(a, one), v) + contributionAt(b, unitsAt(b, one), v);
    const then = contributionAt(a, unitsAt(a, pa), v) + contributionAt(b, unitsAt(b, pb), v);
    const answer = then - now;
    if (!whole(answer) || one >= b.top - 20 || pa - one < 20 || one - pb < 20) return null;
    return {
      text: `${f} runs ${place}. All pay ${rupees(one)} now. A guest costs ${rupees(v)}. Demand differs between two groups, as the table shows. The firm can tell them apart ${fence}. How much more contribution would it earn in a season with the best price for each group?`,
      tables: [table(['Group', 'Demand'], [[first, `P = ${count(a.top)} − Q ÷ ${ka}`], [second, `P = ${count(b.top)} − Q ÷ ${kb}`]])],
      conventions: ['P is the price in rupees and Q the guests of a season. There is room for all, and nobody can use a ticket meant for the other group.'],
      hints: ['Find the best price for each group by itself.', 'Compare contribution with that at the present price.'],
      working: [
        { title: 'Best prices', text: `${first}: halfway between ${rupees(v)} and ${rupees(a.top)}, ${rupees(pa)}. ${second}: ${rupees(pb)}` },
        { title: 'Contribution with two prices', text: `${count(unitsAt(a, pa))} × ${rupees(pa - v)} + ${count(unitsAt(b, pb))} × ${rupees(pb - v)} = ${rupees(then)}` },
        { title: 'Contribution now', text: `(${count(unitsAt(a, one))} + ${count(unitsAt(b, one))}) × ${rupees(one - v)} = ${rupees(now)}` },
        { title: 'Gain', text: `${rupees(then)} − ${rupees(now)} = ${rupees(answer)}` },
      ],
      explanation: `The group that minds the price less pays more, and the other pays less, so more of them come. It works only because the groups can be told apart and cannot sell to each other.`,
      answer,
      errors: [
        err(Math.abs(unitsAt(a, one) * (pa - one) - unitsAt(b, one) * (one - pb)), 'Kept the present numbers of guests.', 'At a new price a different number of guests comes.', true),
        err(contributionAt(a, unitsAt(a, pa), v) - contributionAt(a, unitsAt(a, one), v), `Looked at the gain on ${first.toLowerCase()} alone.`, 'The lower price for the other group brings a gain as well.'),
        err(contributionAt(b, unitsAt(b, pb), v) - contributionAt(b, unitsAt(b, one), v), `Looked at the gain on ${second.toLowerCase()} alone.`, 'The higher price for the first group brings a gain as well.'),
        err(2 * answer, 'Counted the gain twice.', 'Compare the two totals once.'),
        err(Math.abs(unitsAt(a, pa) * pa + unitsAt(b, pb) * pb - (unitsAt(a, one) + unitsAt(b, one)) * one), 'Compared takings.', 'More guests also cost more.'),
      ],
    };
  },
  check(q) {
    const [one, v] = amounts(q) as [number, number];
    return rowsOf(q).reduce((sum, r) => {
      const k = Number(/÷ (\d+)/.exec(r[1] ?? '')?.[1]);
      const best = (num(/= ([\d,]+) −/.exec(r[1] ?? '')?.[1]) + v) / 2;
      // On a straight line the loss from a wrong price is k × (distance from the best price) squared.
      return sum + k * (best - one) ** 2;
    }, 0);
  },
});

// ---------------------------------------------------------------- c5: a dearer version

const leastPremium = figureTemplate({
  id: 'K13.least-premium-for-a-better-version',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const units = 1000 * rng.int(4, 20);
    const c = rng.step(100, 400, 20);
    const v = rng.step(300, 900, 20);
    const extra = rng.step(20, 90, 5);
    const lose = rng.pick([10, 15, 20, 25]);
    const left = (units * (100 - lose)) / 100;
    const each = Math.ceil((units * c) / left / 10) * 10 + rng.step(20, 90, 10);
    const advert = left * each - units * c;
    const answer = (units * c + advert) / left - c + extra;
    if (!whole(answer) || advert < 50_000 || answer < extra + 10 || answer > v) return null;
    return {
      text: `${f} sells ${count(units)} ${g.many} a year at ${rupees(c + v)}, with a variable cost of ${rupees(v)} each. It wants to replace them with a better version that costs ${rupees(extra)} more a unit, and to spend ${rupees(advert)} a year to make it known. At a higher price ${lose}% of the buyers will leave. By how much must the price rise at least, so that profit does not fall?`,
      conventions: ['Other fixed cost does not change.'],
      hints: ['How many units are left?', 'What must each of them contribute?'],
      working: [
        { title: 'Units left', text: `${count(units)} × ${100 - lose}% = ${count(left)}` },
        { title: 'Contribution wanted', text: `${count(units)} × ${rupees(c)} + ${rupees(advert)} = ${rupees(units * c + advert)}, or ${rupees((units * c + advert) / left)} a unit` },
        { title: 'Rise in price', text: `${rupees((units * c + advert) / left)} − ${rupees(c)} + ${rupees(extra)} = ${rupees(answer)}` },
      ],
      explanation: 'The rise must cover three things: the dearer unit, the advertisements and the buyers who leave. If the better version is not worth this much to those who stay, more will leave than planned.',
      answer,
      errors: [
        err((units * c + advert) / units - c + extra, 'Spread the need over all present units.', `${lose}% of the buyers leave, so fewer units carry it.`, true),
        err(answer + extra, 'Counted the extra cost twice.', 'It is taken off once, from the new price.'),
        err(answer + c * (lose / 100), 'Made good the buyers who leave a second time.', 'Dividing by the units that are left has already done this.'),
        err(answer - extra, 'Left out the higher variable cost.', 'Each better unit costs more to make.'),
        err((units * c) / left - c + extra, 'Left out the advertisements.', 'They have to be earned back each year.'),
        err(extra, 'Raised the price by the extra cost only.', 'That would not make good the buyers who leave.'),
        err(advert / left + extra, 'Left out the contribution of the buyers who leave.', 'The rest must earn that as well.'),
      ],
    };
  },
  check(q) {
    const [p, v, extra, advert] = amounts(q) as [number, number, number, number];
    const units = grab(q, /sells ([\d,]+)/);
    return (units * (p - v) + advert) / (units * (1 - (percents(q)[0] ?? NaN) / 100)) + v + extra - p;
  },
});

// ---------------------------------------------------------------- c6 and c7: places that perish

const placeOf = (rng: Rng) => rng.pick([
  { what: 'a hotel', unit: 'room', units: 'rooms', when: 'a night', buyer: 'guest' },
  { what: 'a guest house', unit: 'room', units: 'rooms', when: 'a night', buyer: 'guest' },
  { what: 'a lake resort', unit: 'cottage', units: 'cottages', when: 'a night', buyer: 'guest' },
  { what: 'a tent camp', unit: 'tent', units: 'tents', when: 'a night', buyer: 'guest' },
] as const);

const yieldShare = figureTemplate({
  id: 'K13.yield-of-a-night',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), placeOf(rng)];
    const total = rng.pick([40, 50, 80, 100, 120, 125, 150, 200]);
    const full = rng.step(2000, 6000, 500);
    const low = (full * rng.pick([50, 60, 70, 75, 80])) / 100;
    const [a, b] = [Math.round(total * rng.pick([0.3, 0.35, 0.4, 0.45, 0.5])), Math.round(total * rng.pick([0.2, 0.25, 0.3, 0.35, 0.4]))];
    const answer = (100 * (a * full + b * low)) / (total * full);
    if (!whole(low, answer * 10) || a + b >= total) return null;
    return {
      text: `${f} runs ${p.what} with ${total} ${p.units}. The full rate is ${rupees(full)} ${p.when}. Last night ${a} ${p.units} went at the full rate and ${b} at ${rupees(low)}. What was the yield of the night?`,
      conventions: ['Yield is what the night brought in, as a percentage of what it would have brought with every place sold at the full rate.'],
      hints: ['What would the night bring with every place sold at the full rate?'],
      working: [
        { title: 'Earned', text: `${a} × ${rupees(full)} + ${b} × ${rupees(low)} = ${rupees(a * full + b * low)}` },
        { title: 'Possible', text: `${total} × ${rupees(full)} = ${rupees(total * full)}` },
        { title: 'Yield', text: `${rupees(a * full + b * low)} ÷ ${rupees(total * full)} = ${Math.round(answer * 10) / 10}%` },
      ],
      explanation: `The share of ${p.units} in use was ${Math.round((1000 * (a + b)) / total) / 10}%, which looks better. Yield counts price and use together.`,
      answer,
      errors: [
        err((100 * (a + b)) / total, 'Gave the share of places in use.', 'It takes no notice of the price at which they went.', true),
        err((100 * a) / total, 'Counted the full rate alone.', 'The places sold at the lower rate brought money too.'),
        err((100 * (a * full + b * low)) / ((a + b) * full), 'Compared with the places sold.', 'Empty places are lost money, so they count in what was possible.'),
        err((100 * low) / full, 'Compared the two rates.', 'The question is about the whole night.'),
        err((100 * (a + b) * ((full + low) / 2)) / (total * full), 'Used the plain average of the two rates.', 'The two rates were paid by different numbers of guests.'),
      ],
    };
  },
  check(q) {
    const [full, low] = amounts(q) as [number, number];
    const [total, a, b] = [grab(q, /with (\d+) /), grab(q, /night (\d+) /), grab(q, /rate and (\d+) at/)];
    return ((a + (b * low) / full) / total) * 100;
  },
});

const chanceWanted = figureTemplate({
  id: 'K13.chance-that-makes-waiting-worth-it',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), placeOf(rng)];
    const v = rng.step(200, 600, 100);
    const [low, full] = [rng.step(1200, 3000, 100), rng.step(2000, 6000, 100)];
    const answer = (100 * (low - v)) / (full - v);
    if (full < low * 1.2 || answer < 25 || answer > 85 || !whole(answer * 2)) return null;
    return {
      text: `${f} runs ${p.what}. A travel agent asks for the last free ${p.unit} at a reduced rate of ${rupees(low)}. If the firm says no, somebody may still come and pay the full rate of ${rupees(full)}. A ${p.unit} in use costs ${rupees(v)} ${p.when} for cleaning, power and breakfast. How high must the chance of such a guest be at least, for the firm to be right to refuse?`,
      conventions: ['An empty place costs nothing more and earns nothing. The firm judges by the average over many such nights.'],
      hints: ['What does the firm keep from the agent? What would it keep from a guest at the full rate?'],
      working: [
        { title: 'Kept from the agent', text: `${rupees(low)} − ${rupees(v)} = ${rupees(low - v)}, for certain` },
        { title: 'Kept at the full rate', text: `${rupees(full)} − ${rupees(v)} = ${rupees(full - v)}, if somebody comes` },
        { title: 'Chance', text: `${rupees(low - v)} ÷ ${rupees(full - v)} = ${Math.round(answer * 10) / 10}%` },
      ],
      explanation: 'This is the idea of Littlewood’s rule: refuse the low price only while the chance of the full price, multiplied by what it leaves, is higher.',
      answer,
      errors: [
        err((100 * low) / full, 'Compared the two rates.', `If nobody comes, the ${rupees(v)} is saved. So compare what is left after it.`, true),
        err(100 - answer, 'Gave the chance that nobody comes.', 'The question asks for the chance of a guest at the full rate.'),
        err((100 * (full - low)) / (full - v), 'Took the difference of the rates as the gain.', 'The firm risks all that the agent would leave, not only the difference.'),
        err((100 * (low - v)) / full, 'Left the cost out of the full rate.', 'The later guest causes it as well.'),
        err((100 * (low + v)) / (full + v), 'Added the cost to both rates.', 'It reduces what is left.'),
      ],
    };
  },
  check(q) {
    const [low, full, v] = amounts(q) as [number, number, number];
    return 100 - (100 * (full - low)) / (full - v);
  },
});

const groupRate = figureTemplate({
  id: 'K13.least-rate-for-a-group',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), placeOf(rng)];
    const total = rng.pick([60, 80, 100, 120, 150]);
    const usual = total - 5 * rng.int(2, 8);
    const group = total - usual + 5 * rng.int(1, 6);
    const out = group - (total - usual);
    const v = rng.step(200, 600, 50);
    const full = rng.step(1500, 5000, 100);
    const answer = v + (out * (full - v)) / group;
    if (!whole(answer) || answer < v + 50) return null;
    return {
      text: `${f} runs ${p.what} with ${total} ${p.units}. For a night in May it expects to sell ${usual} at ${rupees(full)}. A wedding party now asks for ${group} ${p.units} on that night. A ${p.unit} in use costs ${rupees(v)} ${p.when}. What is the lowest rate per ${p.unit} for the party at which the firm is no worse off?`,
      conventions: ['The forecast is taken as sure. Usual guests who find no place go elsewhere and do not come back that season.'],
      hints: [`How many usual guests would the party push out?`, `Spread what is lost over all ${p.units} of the party.`],
      working: [
        { title: 'Pushed out', text: `${usual} + ${group} − ${total} = ${out}` },
        { title: 'Contribution lost', text: `${out} × (${rupees(full)} − ${rupees(v)}) = ${rupees(out * (full - v))}, or ${rupees((out * (full - v)) / group)} for each ${p.unit} of the party` },
        { title: 'Lowest rate', text: `${rupees(v)} + ${rupees((out * (full - v)) / group)} = ${rupees(answer)}` },
      ],
      explanation: `Only ${out} of the ${group} ${p.units} would have been sold without the party. The other ${group - out} would have stood empty.`,
      answer,
      errors: [
        err(full, 'Asked the full rate for every place.', `${group - out} of them would have been empty, so they give up nothing.`, true),
        err(v, `Took all ${p.units} of the party as free.`, `The party pushes out ${out} usual guests.`),
        err((out * (full - v)) / group, 'Left out the cost of the places in use.', 'The party causes it as well.'),
        err(v + (out * full) / group, 'Counted the whole rate of the guests pushed out.', 'Their cost is saved, so only the contribution is lost.'),
        err(v + (out * (full - v)) / total, `Spread the loss over all ${total} ${p.units}.`, 'Only the party can pay for it.'),
      ],
    };
  },
  check(q) {
    const [full, v] = amounts(q) as [number, number];
    const [total, usual, group] = [grab(q, /with (\d+) /), grab(q, /expects to sell (\d+)/), grab(q, /asks for (\d+)/)];
    // Contribution of the night without the party must equal that with it.
    return (usual * (full - v) - (total - group) * (full - v)) / group + v;
  },
});

const keepPlaces = figureTemplate({
  id: 'K13.places-to-sell-at-the-low-price',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const block = rng.pick([5, 10]);
    const total = block * rng.pick([12, 14, 16, 18, 20]);
    const v = rng.step(50, 200, 50);
    const [low, full] = [rng.step(500, 1500, 50), rng.step(1000, 2600, 100)];
    const chances = rng.pick([[95, 85, 70, 50, 25], [90, 80, 60, 40, 15], [98, 90, 75, 45, 20], [92, 78, 64, 36, 10], [96, 88, 66, 52, 30]]);
    const need = (100 * (low - v)) / (full - v);
    const blocks = chances.map((c) => ({ places: block, chance: c / 100 }));
    const kept = placesToKeep(blocks, low - v, full - v);
    if (full < low * 1.25 || kept === 0 || kept === 5 * block || chances.some((c) => Math.abs(c - need) < 3)) return null;
    const answer = total - kept;
    const name = ['first', 'second', 'third', 'fourth', 'fifth'];
    const plain = placesToKeep(blocks, low, full);
    return {
      text: `${f} runs a coach with ${total} seats. Weeks ahead, students buy as many seats as they can get at ${rupees(low)}. Late travellers pay ${rupees(full)}. A traveller costs ${rupees(v)} for water, snacks and a blanket. The firm knows from the past how likely it is that seats kept for late travellers will be sold, in blocks of ${block}. How many seats should be open to students?`,
      tables: [table([`Seats kept`, 'Chance that the block is sold late'], chances.map((c, i) => [`The ${name[i]} ${block}`, `${c}%`]))],
      conventions: ['A block is either sold in full or not at all. A kept seat that is not sold stays empty. The aim is the highest expected contribution.'],
      hints: ['What does a student leave after the cost of the trip? What does a late traveller leave?', 'Up to which chance is it better to keep a block?'],
      working: [
        { title: 'Contribution', text: `Student ${rupees(low)} − ${rupees(v)} = ${rupees(low - v)}; late traveller ${rupees(full - v)}` },
        { title: 'Chance needed', text: `${rupees(low - v)} ÷ ${rupees(full - v)} = ${Math.round(need * 10) / 10}%` },
        { title: 'Seats to keep', text: `${kept / block} ${kept === block ? 'block has' : 'blocks have'} a higher chance than that: ${kept} seats` },
        { title: 'Open to students', text: `${total} − ${kept} = ${answer}` },
      ],
      explanation: 'This is Littlewood’s rule at work. As the day of the trip comes nearer and the forecast changes, the number is worked out again.',
      answer,
      errors: [
        err(answer - block, 'Kept one block too many.', 'For that block, a sure student leaves more than an unsure late traveller.', true),
        err(answer + block, 'Kept one block too few.', 'The chance of the next block is still high enough.'),
        err(kept, 'Gave the seats to be kept.', 'The question asks how many are open to students.'),
        err(total, 'Opened every seat to students.', 'The first seats kept are so likely to be sold late that they are worth more than a student’s fare.'),
        err(total - 5 * block, 'Kept every block that has any chance.', 'A small chance of the full price is worth less than a sure student.'),
        ...(plain !== kept ? [err(total - plain, 'Compared the two fares without the cost of a traveller.', 'An empty seat saves that cost.')] : []),
      ],
    };
  },
  check(q) {
    const [low, full, v] = amounts(q) as [number, number, number];
    const [total, block] = [grab(q, /with (\d+) seats/), grab(q, /blocks of (\d+)/)];
    let best = { open: 0, worth: -1 };
    for (let n = 0; n <= 5; n += 1) {
      const late = rowsOf(q).slice(0, n).reduce((s, r) => s + (pct(r[1]) / 100) * block * (full - v), 0);
      const worth = late + (total - n * block) * (low - v);
      if (worth > best.worth) best = { open: total - n * block, worth };
    }
    return best.open;
  },
});

const more = (n: number) => (n === 0 ? 'Sell no more tickets than there are seats' : `Sell ${n} more ${n === 1 ? 'ticket' : 'tickets'} than there are seats`);
const overbook = computedTextTemplate({
  id: 'K13.how-far-to-overbook',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const seats = rng.pick([40, 48, 52, 60]);
    const chances = rng.pick([[20, 30, 30, 20], [10, 30, 40, 20], [30, 40, 20, 10], [10, 20, 40, 30], [25, 35, 25, 15], [45, 30, 15, 10], [15, 25, 35, 25]]);
    const [empty, refused] = [rng.step(600, 1800, 100), rng.step(300, 6000, 100)];
    const p = chances.map((c) => c / 100);
    const costs = [0, 1, 2, 3].map((x) => overbookingCost(p, x, empty, refused));
    const best = bestOverbooking(p, empty, refused);
    const order = [...costs].sort((a, b) => a - b) as [number, number, number, number];
    if (order[1] - order[0] < 0.05 * order[0]) return null;
    const average = chances.reduce((s, c, n) => s + (c * n) / 100, 0);
    const cost = (x: number) => rate(Math.round((costs[x] as number) * 100) / 100);
    const why = (x: number) => (x < best
      ? [`Stopped too early.`, `Its expected cost is ${cost(x)} a trip. One more ticket still saves more in empty seats than it costs in refusals.`]
      : [`Went too far.`, `Its expected cost is ${cost(x)} a trip. The refused passengers cost more than the empty seats saved.`]) as [string, string];
    return {
      text: `Every trip of a coach of ${f} is booked out. It has ${seats} seats. People pay when they get in, and some of those who booked do not come. Each empty seat then loses ${rupees(empty)}. If more people come than there are seats, each one refused costs ${rupees(refused)} for a taxi and a gift. How many tickets should be sold for a trip?`,
      tables: [table(['Do not come', 'Chance'], chances.map((c, n) => [n === 0 ? 'Nobody' : String(n), `${c}%`]))],
      conventions: ['The chances do not depend on how many tickets are sold. The aim is the lowest expected cost of empty seats and refusals together.'],
      hints: ['For each number of further tickets, work out the empty seats and the refusals in all four cases.'],
      working: [0, 1, 2, 3].map((x) => ({ title: x === 0 ? 'No further ticket' : `${x} further`, text: `${chances.map((c, n) => `${c}% × ${n > x ? `${n - x} empty` : n < x ? `${x - n} refused` : '0'}`).join(' + ')} = ${cost(x)}` })),
      explanation: `On average ${Math.round(average * 100) / 100} people do not come. But the best number also depends on the two costs: ${rupees(empty)} for an empty seat and ${rupees(refused)} for a refusal.`,
      correct: more(best),
      errors: [0, 1, 2, 3].filter((x) => x !== best).sort((a, b) => Math.abs(a - best) - Math.abs(b - best)).map((x, i) => err(more(x), ...why(x), ...(i === 0 ? ([true] as const) : ([] as const)))),
    };
  },
  check(q) {
    const [empty, refused] = amounts(q) as [number, number];
    const chances = rowsOf(q).map((r) => pct(r[1]) / 100);
    // The usual rule: go on while the chance that more stay away is above refused ÷ (empty + refused).
    let x = 0;
    while (x < 3 && chances.slice(x + 1).reduce((a, b) => a + b, 0) > refused / (empty + refused)) x += 1;
    return more(x);
  },
});

const risingFare = figureTemplate({
  id: 'K13.fare-that-rises-with-sales',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const seats = rng.pick([50, 60, 80, 100, 120, 200]);
    const base = rng.step(400, 2000, 50);
    const step = rng.pick([5, 10, 15]);
    const most = rng.pick([4, 5]) * step;
    const n = rng.int(Math.ceil(seats * 0.12), seats);
    const tenths = Math.floor((n - 1) / (seats / 10));
    const up = Math.min(most, tenths * step);
    const answer = base * (1 + up / 100);
    if (!whole(answer) || tenths < 1 || (n - 1) % (seats / 10) === 0 && rng.next() < 0.7) return null;
    return {
      text: `${f} runs a coach line. The fare for a trip starts at ${rupees(base)}. After each tenth of the ${seats} seats is sold, it goes up by ${step}% of the starting fare. The rise stops at ${most}%. What does the buyer of seat number ${n} pay?`,
      conventions: ['Seats are counted in the order in which they are sold. The first tenth of the seats goes at the starting fare.'],
      hints: ['How many full tenths have been sold before this seat?', 'Has the rise reached its limit?'],
      working: [
        { title: 'Full tenths sold before', text: `${n - 1} seats ÷ ${seats / 10} = ${tenths} full ${tenths === 1 ? 'tenth' : 'tenths'}` },
        { title: 'Rise', text: `${tenths} × ${step}% = ${tenths * step}%${tenths * step > most ? `, but at most ${most}%` : ''}` },
        { title: 'Fare', text: `${rupees(base)} × ${(100 + up) / 100} = ${rupees(answer)}` },
      ],
      explanation: 'This is dynamic pricing with a cap. Early buyers pay less and late ones more, and the cap protects those who must travel at short notice.',
      answer,
      errors: [
        tenths * step > most
          ? err(base * (1 + (tenths * step) / 100), 'Went past the limit.', `The rise stops at ${most}%.`, true)
          : err(base * (1 + (Math.min(most, up + step)) / 100), 'Counted a tenth that is not yet full.', 'The fare goes up only after a full tenth has been sold.', true),
        err(base * (1 + step / 100) ** (up / step), 'Took each rise on the last fare.', 'Each step is a percentage of the starting fare.'),
        err(base * (1 + (up - step) / 100), 'Counted one step too few.', 'Count every full tenth sold before this seat.'),
        err(base, 'Charged the starting fare.', 'Only the first tenth of the seats goes at it.'),
        err(base * (1 + most / 100), 'Charged the highest fare.', 'The rise has not reached its limit yet.'),
        err(base * (1 + n / seats), 'Raised the fare by the part of the seats sold.', `Each tenth adds ${step}%.`),
      ].filter((e) => e.value !== answer),
    };
  },
  check(q) {
    const base = amounts(q)[0] ?? NaN;
    const [step, most] = percents(q) as [number, number];
    const [seats, n] = [grab(q, /tenth of the (\d+) seats/), grab(q, /number (\d+) pay/)];
    let up = 0;
    for (let sold = seats / 10; sold < n; sold += seats / 10) up = Math.min(most, up + step);
    return (base * (100 + up)) / 100;
  },
});

export const figureTemplates: Template[] = [shopPrice, yieldShare, risingFare, costAllowed, catchUp, secondMarket, leastPremium, chanceWanted, groupRate, rivalKeptOut, twoPrices, keepPlaces, overbook].map((t) => twoMarks(t));
