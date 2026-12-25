/**
 * K12 figure templates: volume for a proposal, a demand line from two prices, the best price with steps and
 * limits, prices from capital and from scarce hours, the most a buyer would accept, and bids for a contract.
 * Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { bestPrice, bestUnits, contributionAt, demandThrough, priceFor, unitsAt } from '@/engine/strategic/linearDemand';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, rupees, val } from '../C/costing.shared';
import { roundSafe } from '../shared/objective';
import { rate, twoMarks, whole } from './K14.shared';
import { goods, num, rowsOf } from './K12.shared';

const LINE = 'Demand moves along a straight line between and beyond the two prices.';

// ---------------------------------------------------------------- c3: price, volume and proposals

const volumeForProposal = figureTemplate({
  id: 'K12.volume-for-a-proposal',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const price = rng.step(400, 1200, 20);
    const cut = rng.pick([5, 10]);
    const now = price * rng.pick([0.3, 0.35, 0.4, 0.5]);
    const later = now - (price * cut) / 100;
    const extra = rng.pick([0, 5, 8, 10, 12]);
    const each = later - extra;
    const answer = 100 * rng.int(20, 90);
    const target = 10_000 * rng.int(4, 40);
    const advert = 5000 * rng.int(4, 16);
    const fixed = answer * each - target - advert;
    if (!whole(now, each) || fixed < 100_000 || fixed % 1000 !== 0) return null;
    return {
      text: `${f} sells ${g.many} at ${rupees(price)}. The marketing head proposes to cut the price by ${cut}%${extra > 0 ? `, to use better packing at ${rupees(extra)} more a unit,` : ''} and to spend ${rupees(advert)} a year on advertisements. How many ${g.many} must be sold in a year to earn a profit of ${rupees(target)}?`,
      tables: [table(['Present figures', 'Amount'], [['Variable cost per unit', rupees(price - now)], ['Fixed cost for the year', rupees(fixed)]])],
      conventions: ['The advertisements come on top of the fixed cost shown.'],
      hints: ['What does one unit contribute after all the changes?', 'Contribution must cover both kinds of fixed cost and the profit.'],
      working: [
        { title: 'New contribution', text: `${rupees(price * (1 - cut / 100))} − ${rupees(price - now)}${extra > 0 ? ` − ${rupees(extra)}` : ''} = ${rupees(each)}` },
        { title: 'Contribution wanted', text: `${rupees(fixed)} + ${rupees(advert)} + ${rupees(target)} = ${rupees(answer * each)}` },
        { title: 'Units', text: `${rupees(answer * each)} ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `The cut of ${cut}%${extra > 0 ? ' and the packing together take' : ' takes'} ${rupees(now - each)} out of a contribution of ${rupees(now)} per unit. That is why so many units are needed. Whether they can be sold is the next question.`,
      answer,
      errors: [
        err((answer * each) / now, 'Kept the old contribution.', 'The lower price takes money from every unit, old and new.', true),
        err((answer * each) / (each - (price * cut) / 100), 'Took the cut off twice.', 'The lower price already holds it. Contribution falls by the same rupees, once.'),
        err((fixed + target) / each, 'Left out the advertisements.', 'They are a new fixed cost that the sales must cover.'),
        err((answer * each) / (now * (1 - cut / 100)), `Cut the contribution by ${cut}%.`, `The price falls by ${cut}%. The variable cost does not, so contribution falls by much more.`),
        err((fixed + advert) / each, 'Found the units that only break even.', 'The proposal is to earn a profit as well.'),
        ...(extra > 0 ? [err((answer * each) / later, 'Left out the packing.', 'It adds to the variable cost of every unit.')] : []),
      ],
    };
  },
  check(q) {
    const [price, ...rest] = amounts(q) as number[];
    const target = rest.pop() as number;
    const advert = rest.pop() as number;
    const extra = rest[0] ?? 0;
    const each = ((price as number) * (100 - (percents(q)[0] ?? NaN))) / 100 - val(q, 'Variable cost per unit') - extra;
    return (val(q, 'Fixed cost for the year') + advert + target) / each;
  },
});

const fallAllowed = figureTemplate({
  id: 'K12.fall-in-units-a-price-rise-can-bear',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const price = rng.step(200, 900, 10);
    const ratio = rng.pick([20, 25, 30, 35, 40, 45, 50]);
    const up = rng.pick([4, 5, 6, 8, 10, 12]);
    const units = rng.step(3000, 12_000, 1000);
    const [now, later] = [(price * ratio) / 100, (price * (ratio + up)) / 100];
    const answer = 100 * (1 - now / later);
    if (!whole(now, later, (price * up) / 100) || roundSafe(answer, 2) === null) return null;
    return {
      text: `${f} sells ${count(units)} ${g.many} a year at ${rupees(price)}, with a variable cost of ${rupees(price - now)} each. It plans to raise the price by ${up}%. By what percentage can the number of units fall before the rise lowers the profit?`,
      conventions: ['Fixed cost does not change. Give the percentage of present units to two decimal places.'],
      hints: ['Find contribution per unit before and after.', 'How many units give the old total contribution at the new price?'],
      working: [
        { title: 'Contribution per unit', text: `Now ${rupees(price)} − ${rupees(price - now)} = ${rupees(now)}; later ${rupees(later)}` },
        { title: 'Units needed later', text: `${count(units)} × ${rupees(now)} ÷ ${rupees(later)}, or ${toDecimals((100 * now) / later, 2)}% of the present units` },
        { title: 'Fall allowed', text: `100% − ${toDecimals((100 * now) / later, 2)}% = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `If fewer units than this are lost, the rise pays. The smaller the contribution now, the more units a rise in price can bear to lose.`,
      answer,
      errors: [
        err((100 * up) / ratio, 'Took the rise as a percentage of the old contribution.', 'The units lost would have earned the old contribution, but those kept earn the new one.', true),
        err(up, 'Took the same percentage as the rise in price.', 'That would hold only if there were no variable cost.'),
        err((100 * up) / (100 + up), 'Kept sales value the same.', 'Fewer units also save variable cost, so more can be lost.'),
        err((100 * now) / later, 'Gave the part of the units that must be kept.', 'The question asks how far they can fall.'),
        err((100 * up) / (100 - ratio), 'Set the rise against variable cost.', 'What counts is contribution before and after.'),
      ],
    };
  },
  check(q) {
    const [price, cost] = amounts(q) as [number, number];
    const next = (price * (100 + (percents(q)[0] ?? NaN))) / 100;
    return (100 * (next - price)) / (next - cost);
  },
});

// ---------------------------------------------------------------- c4: a demand line

const readLine = figureTemplate({
  id: 'K12.units-on-the-demand-line',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const k = rng.pick([5, 10, 20, 25, 40]);
    const p1 = rng.step(300, 900, 10);
    const gap = rng.pick([10, 20, 30, 40]);
    const q1 = k * rng.step(150, 400, 10);
    const [p2, q2] = [p1 + gap, q1 - k * gap];
    const p3 = p1 + rng.pick([-1, 1]) * gap * rng.pick([2, 3]) + rng.pick([0, 5]);
    const answer = q1 - k * (p3 - p1);
    if (p3 === p2 || answer < 0.35 * q1 || q2 < 0.35 * q1) return null;
    return {
      text: `${f} sold ${count(q1)} ${g.many} in a year at ${rupees(p1)}. In the year before, at ${rupees(p2)}, it had sold ${count(q2)}. How many should it expect to sell at ${rupees(p3)}?`,
      conventions: [LINE, 'Nothing but the price has changed.'],
      hints: ['How many units does one rupee off the price bring?'],
      working: [
        { title: 'Units for each rupee', text: `(${count(q1)} − ${count(q2)}) ÷ (${count(p2)} − ${count(p1)}) = ${count(k)}` },
        { title: 'Change in price', text: `${rupees(p3)} is ${rupees(Math.abs(p3 - p1))} ${p3 > p1 ? 'above' : 'below'} ${rupees(p1)}` },
        { title: 'Units', text: `${count(q1)} ${p3 > p1 ? '−' : '+'} ${count(Math.abs(p3 - p1))} × ${count(k)} = ${count(answer)}` },
      ],
      explanation: `As a formula: P = ${count(p1 + q1 / k)} − Q ÷ ${count(k)}. At ${rupees(p1 + q1 / k)} nobody would buy.`,
      answer,
      errors: [
        err(q1 + k * (p3 - p1), 'Moved the units the wrong way.', 'Buyers take fewer units at a higher price and more at a lower one.', true),
        err((q1 * p1) / p3, 'Kept sales value the same.', 'The two years show what buyers really do. Sales value changes along the line.'),
        err(q2 - k * (p3 - p1), 'Started from the units of the other year.', `The change is measured from ${rupees(p1)}, so start from the units sold at that price.`),
        err((q1 + q2) / 2, 'Took the average of the two years.', 'The new price is not halfway between the two old ones.'),
        err(q1 - (k * (p3 - p1)) / 2, 'Used half of the change in price.', 'Every rupee of change brings or loses the same number of units.'),
      ],
    };
  },
  check(q) {
    const [p1, p2, p3] = amounts(q) as [number, number, number];
    return unitsAt(demandThrough(p1, grab(q, /sold ([\d,]+)/), p2, grab(q, /had sold ([\d,]+)/)), p3);
  },
});

const bestFromTwo = figureTemplate({
  id: 'K12.best-price-from-two-years',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const k = rng.pick([5, 10, 20, 25]);
    const v = rng.step(200, 600, 20);
    const room = rng.step(240, 640, 20);
    const top = v + room;
    const p1 = top - rng.step(Math.ceil((room * 0.3) / 10) * 10, Math.floor((room * 0.8) / 10) * 10, 10);
    const gap = rng.pick([20, 30, 40, 50, 60]);
    const p2 = p1 - gap;
    const answer = v + room / 2;
    const [q1, q2] = [k * (top - p1), k * (top - p2)];
    const fixedEach = rng.step(20, 60, 10);
    // A line through two prices says little about a price that lies far outside them.
    if (Math.abs(p1 - answer) < 10 || Math.abs(p2 - answer) < 10 || p2 <= v || answer > p1 + 2 * gap || answer < p2 - 2 * gap) return null;
    const fixed = Math.round((q1 * fixedEach) / 10_000) * 10_000;
    return {
      text: `${f} sells ${count(q1)} ${g.many} a year at ${rupees(p1)}. A test in one region shows that ${count(q2)} a year would be sold in all if the price were ${rupees(p2)}. The variable cost is ${rupees(v)} a unit, and fixed cost is ${rupees(fixed)} a year. Which price gives the highest profit?`,
      conventions: [LINE, 'Capacity is enough for any of these outputs.'],
      hints: ['Write the price as P = a − Q ÷ k.', 'Marginal revenue is a − 2Q ÷ k. Set it equal to variable cost.'],
      working: [
        { title: 'Demand line', text: `(${count(q2)} − ${count(q1)}) ÷ (${count(p1)} − ${count(p2)}) = ${count(k)} units for each rupee, so P = ${count(top)} − Q ÷ ${count(k)}` },
        { title: 'Best output', text: `${count(top)} − 2Q ÷ ${count(k)} = ${count(v)}, so Q = ${count((k * room) / 2)}` },
        { title: 'Price', text: `${count(top)} − ${count((k * room) / 2)} ÷ ${count(k)} = ${rupees(answer)}` },
      ],
      explanation: `The best price lies halfway between the variable cost of ${rupees(v)} and ${rupees(top)}, the price at which nobody buys. Fixed cost plays no role.${answer > p1 || answer < p2 ? ' This price lies outside the two that were seen, so it should be tried in one region first.' : ''}`,
      answer,
      errors: [
        err(top / 2, 'Found the price with the highest sales value.', 'Each further unit also costs money to make, so stop earlier and charge more.', true),
        err((v + p1) / 2, 'Took the middle between cost and the present price.', 'The upper end is the price at which nobody buys.'),
        err(p1, 'Kept the present price.', 'A different price earns more in total.'),
        err(p2, 'Took the price of the test as the better one.', 'The test gives a point on the line, not the best point.'),
        err(answer + fixedEach / 2, 'Counted a share of fixed cost as a cost of each unit.', 'Fixed cost is the same at every output here.'),
      ],
    };
  },
  check(q) {
    const [p1, p2, v] = amounts(q) as [number, number, number];
    return bestPrice(demandThrough(p1, grab(q, /sells ([\d,]+)/), p2, grab(q, /shows that ([\d,]+)/)), v);
  },
});

const gainFromBest = figureTemplate({
  id: 'K12.profit-missed-at-a-cost-plus-price',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const k = rng.pick([5, 10, 20]);
    const v = rng.step(200, 500, 20);
    const room = rng.step(240, 560, 40);
    const off = rng.pick([-1, 1]) * rng.step(20, 80, 10);
    const [top, best] = [v + room, v + room / 2];
    const price = best + off;
    const pct = rng.pick([20, 25, 50]);
    const units = k * (top - price);
    const full = price / (1 + pct / 100);
    const fixed = units * (full - v);
    const answer = k * off * off;
    if (!whole(full, fixed) || full - v < 20 || Math.abs(off) >= room / 2 - 10) return null;
    return {
      text: `${f} makes ${g.many} at a variable cost of ${rupees(v)}. Its fixed cost is ${rupees(fixed)} a year. It works out full cost at the present output of ${count(units)} and adds ${pct}%, which gives the present price of ${rupees(price)}. A study shows that demand follows P = ${count(top)} − Q ÷ ${count(k)}. How much more profit could it earn in a year with the best price?`,
      conventions: ['P is the price in rupees and Q the units sold in a year. Any output is possible at the same fixed cost.'],
      hints: ['Find the output at which marginal revenue equals variable cost.', 'Compare total contribution at the two prices.'],
      working: [
        { title: 'Best output and price', text: `${count(top)} − 2Q ÷ ${count(k)} = ${count(v)}, so Q = ${count((k * room) / 2)} and P = ${rupees(best)}` },
        { title: 'Contribution at the best price', text: `${count((k * room) / 2)} × ${rupees(room / 2)} = ${rupees((k * room * room) / 4)}` },
        { title: 'Contribution now', text: `${count(units)} × (${rupees(price)} − ${rupees(v)}) = ${rupees(units * (price - v))}` },
        { title: 'Profit missed', text: `${rupees((k * room * room) / 4)} − ${rupees(units * (price - v))} = ${rupees(answer)}` },
      ],
      explanation: `Cost plus ${pct}% covers all cost, yet it looks at cost alone. The present price is ${rupees(Math.abs(off))} too ${off > 0 ? 'high' : 'low'}.`,
      answer,
      errors: [
        err(Math.abs((k * room) / 2 - units) * (room / 2), 'Valued only the change in units.', 'The price of all the other units changes as well.', true),
        err(2 * answer, 'Counted the gain twice.', 'Compare the two totals of contribution once.'),
        err(answer / 2, 'Took half of the gain.', 'Compare the two totals of contribution.'),
        err(Math.abs(units * price - (k * room * best) / 2), 'Compared sales values.', 'Variable cost changes with the units, so compare contribution.'),
        err(Math.abs(units * off), 'Multiplied the change in price by the present units.', 'The number of units moves with the price.'),
      ],
    };
  },
  check(q) {
    const [v, , price] = amounts(q) as [number, number, number];
    const d = { top: grab(q, /P = ([\d,]+) −/), perRupee: grab(q, /Q ÷ (\d+)/) };
    return contributionAt(d, bestUnits(d, v), v) - contributionAt(d, unitsAt(d, price), v);
  },
});

// ---------------------------------------------------------------- c5: cost changes, limits and steps

const costRise = figureTemplate({
  id: 'K12.best-price-after-a-cost-rise',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const v = rng.step(200, 600, 10);
    const top = v + rng.step(300, 800, 20);
    const [up, k] = [rng.step(20, 100, 10), rng.pick([5, 10, 20])];
    const now = (top + v) / 2;
    const answer = now + up / 2;
    const plus = now * (1 + up / v);
    if (!whole(now, answer)) return null;
    return {
      text: `${f} sells ${g.many} at the best price for its demand line, ${rupees(now)}. The variable cost of a unit then rises from ${rupees(v)} to ${rupees(v + up)}. Demand stays as it was: P = ${count(top)} − Q ÷ ${k}. What is the best price now?`,
      conventions: ['P is the price in rupees and Q the units sold in a year. Fixed cost and capacity do not limit the choice.'],
      hints: ['Set marginal revenue equal to the new variable cost.', 'Where does the best price lie between cost and the price at which nobody buys?'],
      working: [
        { title: 'Best output', text: `${count(top)} − 2Q ÷ ${k} = ${count(v + up)}, so Q = ${count((k * (top - v - up)) / 2)}` },
        { title: 'Best price', text: `${count(top)} − ${count((k * (top - v - up)) / 2)} ÷ ${k} = ${rupees(answer)}` },
      ],
      explanation: `Only half of the rise of ${rupees(up)} goes into the price. If all of it were passed on, too many buyers would leave.`,
      answer,
      errors: [
        err(now + up, 'Passed on the whole rise.', 'The price would then go past the point at which marginal revenue equals cost.', true),
        err(now, 'Left the price as it was.', 'The last units sold at this price now cost more than they bring in.'),
        err(Math.round(plus), 'Raised the price by the same percentage as the cost.', 'That is a rule for cost plus a margin. It does not look at demand.'),
        err(now + up / 4, 'Passed on a quarter of the rise.', 'The best price moves by half of the change in cost.'),
        err(now - up / 2, 'Lowered the price to keep the units.', 'With a higher cost, the best plan sells fewer units at a higher price.'),
      ],
    };
  },
  check(q) {
    const cost = amounts(q)[2] ?? NaN;
    return bestPrice({ top: grab(q, /P = ([\d,]+) −/), perRupee: grab(q, /Q ÷ (\d+)/) }, cost);
  },
});

const hireOrNot = figureTemplate({
  id: 'K12.best-price-with-a-capacity-step',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const k = rng.pick([10, 20, 25]);
    const v = rng.step(200, 500, 20);
    const room = rng.step(300, 700, 20);
    const top = v + room;
    const free = (k * room) / 2;
    const cap = free * rng.pick([0.6, 0.7, 0.75, 0.8]);
    const d = { top, perRupee: k };
    const extra = contributionAt(d, free, v) - contributionAt(d, cap, v);
    const hire = 10_000 * Math.round((extra * (rng.bool() ? 0.5 + 0.35 * rng.next() : 1.2 + 0.6 * rng.next())) / 10_000);
    const yes = hire < extra;
    const answer = priceFor(d, yes ? free : cap);
    const other = priceFor(d, yes ? cap : free);
    if (!whole(cap, answer, other) || hire <= 0 || Math.abs(hire - extra) < 5000) return null;
    return {
      text: `${f} can make ${count(cap)} ${g.many} a year at a variable cost of ${rupees(v)}. One more machine can be hired for ${rupees(hire)} a year. It would double the capacity. Demand follows P = ${count(top)} − Q ÷ ${k}. Which price gives the highest profit?`,
      conventions: ['P is the price in rupees and Q the units sold in a year. The machine can be hired only for whole years. Other fixed cost does not change.'],
      hints: ['Find the best output without any limit.', 'Does the contribution of the further units cover the hire?'],
      working: [
        { title: 'Without a limit', text: `${count(top)} − 2Q ÷ ${k} = ${count(v)}, so Q = ${count(free)}, above the capacity of ${count(cap)}` },
        { title: 'With the machine', text: `${count(free)} × (${rupees(priceFor(d, free))} − ${rupees(v)}) − ${rupees(hire)} = ${rupees(contributionAt(d, free, v) - hire)}` },
        { title: 'Without it', text: `${count(cap)} × (${rupees(priceFor(d, cap))} − ${rupees(v)}) = ${rupees(contributionAt(d, cap, v))}` },
        { title: 'Best price', text: `${yes ? 'Hire the machine' : 'Do not hire it'}: ${rupees(answer)}` },
      ],
      explanation: yes
        ? `The further ${count(free - cap)} units add ${rupees(extra)}, more than the hire. So the firm should grow and charge less.`
        : `The further ${count(free - cap)} units add only ${rupees(extra)}, less than the hire. So the firm should stay small and let the price keep demand at its capacity.`,
      answer,
      errors: [
        err(other, yes ? 'Stayed within the present capacity.' : 'Went for the output at which marginal revenue equals variable cost.', yes ? 'The hire costs less than the further units bring in.' : 'That output needs the machine, and its hire costs more than the further units bring in.', true),
        err(top / 2, 'Found the price with the highest sales value.', 'Variable cost has to be covered on every unit.'),
        err((answer + other) / 2, 'Took a price between the two plans.', 'A hired machine costs the same however little it is used, so a plan in between earns less.'),
        err(answer + (yes ? 1 : -1) * Math.round(hire / free), 'Moved the price by the hire per unit.', 'The hire decides whether to grow. It does not change the best price of either plan.'),
        err(v + Math.round(hire / cap), 'Priced at cost with a share of the hire.', 'The price should come from demand as well as from cost.'),
      ],
    };
  },
  check(q) {
    const [v, hire] = amounts(q) as [number, number];
    const cap = grab(q, /can make ([\d,]+)/);
    const d = { top: grab(q, /P = ([\d,]+) −/), perRupee: grab(q, /Q ÷ (\d+)/) };
    const [small, big] = [bestUnits(d, v, cap), bestUnits(d, v, 2 * cap)];
    return priceFor(d, contributionAt(d, big, v) - hire > contributionAt(d, small, v) ? big : small);
  },
});

// ---------------------------------------------------------------- c2: prices from capital and from scarce hours

const equalPerHour = figureTemplate({
  id: 'K12.price-for-the-same-contribution-per-hour',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const [ha, hb] = rng.shuffle([2, 3, 4, 5]).slice(0, 2) as [number, number];
    const perHour = rng.step(20, 90, 5);
    const [ma, mb] = [rng.step(100, 400, 10), rng.step(100, 400, 10)];
    const wage = rng.step(40, 90, 10);
    const [ca, cb] = [ma + ha * wage, mb + hb * wage];
    const [pa, answer] = [ca + ha * perHour, cb + hb * perHour];
    return {
      text: `${f} makes two models of ${g.many}, Alpha and Beta, with the same skilled workers. Their hours are short. Alpha sells at ${rupees(pa)}. At what price would Beta be just as good a use of an hour as Alpha?`,
      tables: [table(['Per unit', 'Alpha', 'Beta'], [['Material', rupees(ma), rupees(mb)], [`Labour at ${rupees(wage)} an hour`, rupees(ha * wage), rupees(hb * wage)]])],
      conventions: ['Material and labour are the only variable costs.'],
      hints: ['How many hours does each model take?', 'What does Alpha contribute in an hour?'],
      working: [
        { title: 'Contribution of Alpha', text: `${rupees(pa)} − ${rupees(ca)} = ${rupees(ha * perHour)}, or ${rupees(perHour)} an hour for ${ha} hours` },
        { title: 'Contribution wanted from Beta', text: `${hb} × ${rupees(perHour)} = ${rupees(hb * perHour)}` },
        { title: 'Price of Beta', text: `${rupees(cb)} + ${rupees(hb * perHour)} = ${rupees(answer)}` },
      ],
      explanation: 'When hours are short, the firm gains nothing by moving an hour from one model to the other at these prices.',
      answer,
      errors: [
        err(cb + ha * perHour, 'Gave Beta the same contribution per unit.', `Beta takes ${hb} hours and Alpha ${ha}. The scarce thing is the hour.`, true),
        err((cb * pa) / ca, 'Gave Beta the same percentage on cost.', 'A percentage on cost ignores the hours a model takes.'),
        err(cb + (ha * perHour * mb) / ma, 'Shared the contribution in the ratio of material.', 'Material is not scarce here. Hours are.'),
        err(pa, 'Took the price of Alpha.', 'The two models differ in material and in hours.'),
        err(mb + hb * perHour, 'Left out the labour of Beta.', 'The price must also bring back the wages.'),
      ],
    };
  },
  check(q) {
    const rows = rowsOf(q);
    const wage = num(/at ₹ ([\d,]+)/.exec(rows[1]?.[0] ?? '')?.[1]);
    const cost = (c: number) => num(rows[0]?.[c]) + num(rows[1]?.[c]);
    const hours = (c: number) => num(rows[1]?.[c]) / wage;
    return cost(2) + (hours(2) * ((amounts(q)[0] ?? NaN) - cost(1))) / hours(1);
  },
});

const returnWithStock = figureTemplate({
  id: 'K12.price-for-a-return-with-working-capital',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(goods)];
    const units = 1000 * rng.int(4, 20);
    const [v, each] = [rng.step(200, 600, 20), rng.step(60, 200, 20)];
    const cost = v + each;
    const months = rng.pick([2, 3, 4]);
    const r = rng.pick([12, 15, 18, 20, 24]);
    const plant = units * rng.step(300, 1000, 50);
    const share = rng.pick([20, 25, 30, 40]);
    const stock = (units * cost * months) / 12;
    const own = (plant * share) / 100;
    const answer = cost + ((own + stock) * r) / 100 / units;
    if (!whole(answer, stock, own)) return null;
    return {
      text: `${f} plans to make ${count(units)} ${g.many} a year. They will use ${share}% of a plant in which ${rupees(plant)} is invested. Working capital is needed for ${months} months of their total cost. The firm wants ${r}% a year on all capital used for them. What price should it set?`,
      tables: [table([`Cost of the ${g.many}`, 'Amount'], [['Variable cost per unit', rupees(v)], ['Fixed cost for the year', rupees(each * units)]])],
      conventions: ['Costs arise evenly over the year. All units are sold.'],
      hints: ['Find the two parts of the capital.', 'Spread the return over the units and add it to full cost.'],
      working: [
        { title: 'Full cost', text: `${rupees(v)} + ${rupees(each * units)} ÷ ${count(units)} = ${rupees(cost)} a unit` },
        { title: 'Capital', text: `${share}% of ${rupees(plant)} = ${rupees(own)}; working capital ${count(units)} × ${rupees(cost)} × ${months}/12 = ${rupees(stock)}` },
        { title: 'Return for each unit', text: `${r}% of ${rupees(own + stock)} ÷ ${count(units)} = ${rupees(answer - cost)}` },
        { title: 'Price', text: `${rupees(cost)} + ${rupees(answer - cost)} = ${rupees(answer)}` },
      ],
      explanation: 'Money tied up in stock and debtors has to earn its return too, not only the plant.',
      answer,
      errors: [
        err(cost + (own * r) / 100 / units, 'Left out the working capital.', 'The return is wanted on all capital, stock and debtors included.', true),
        err(cost + ((plant + stock) * r) / 100 / units, 'Charged the return on the whole plant.', `The ${g.many} use only ${share}% of it.`),
        err(cost * (1 + r / 100), `Added ${r}% to the cost.`, 'The return is a percentage of capital, not of cost.'),
        err(cost + ((own + units * cost) * r) / 100 / units, 'Took a whole year’s cost as working capital.', `Only ${months} months of cost are tied up at a time.`),
        err(cost, 'Stopped at full cost.', 'The price has to bring the return as well.'),
      ],
    };
  },
  check(q) {
    const units = grab(q, /make ([\d,]+)/);
    const [share, r] = percents(q) as [number, number];
    const year = units * val(q, 'Variable cost per unit') + val(q, 'Fixed cost for the year');
    const capital = ((amounts(q)[0] ?? NaN) * share) / 100 + (year * grab(q, /needed for (\d+) months/)) / 12;
    return (year + (capital * r) / 100) / units;
  },
});

// ---------------------------------------------------------------- c1: what a buyer would accept

const mostAccepted = figureTemplate({
  id: 'K12.most-a-buyer-would-accept',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const m = rng.pick(['water pump', 'packing machine', 'air compressor', 'sewing unit', 'grinding mill', 'cold cabinet']);
    const years = rng.pick([4, 5, 6]);
    const rival = 5000 * rng.int(20, 60);
    const [powerOld, powerNew] = [1000 * rng.int(30, 60), 1000 * rng.int(18, 29)];
    const [careOld, careNew] = [1000 * rng.int(8, 16), 1000 * rng.int(9, 20)];
    const fit = 1000 * rng.int(4, 20);
    const save = powerOld - powerNew + careOld - careNew;
    const answer = rival + years * save - fit;
    if (careOld === careNew || save < 6000 || years * save > rival) return null;
    return {
      text: `${f} has made a new ${m}. Buyers now use one from another maker that costs ${rupees(rival)}. Both do the same work and last ${years} years. The new one needs a stronger base, which costs the buyer ${rupees(fit)} once. What is the highest price at which a careful buyer would be no worse off with the new one?`,
      tables: [table(['Yearly cost to the buyer', 'Rival', 'New'], [['Power', rupees(powerOld), rupees(powerNew)], ['Care and repairs', rupees(careOld), rupees(careNew)]])],
      conventions: ['Neither has any value at the end. Leave interest on money out.'],
      hints: ['What does the buyer save or lose each year?', 'Add up all the buyer’s costs over the life of each.'],
      working: [
        { title: 'Saved in a year', text: `(${rupees(powerOld)} + ${rupees(careOld)}) − (${rupees(powerNew)} + ${rupees(careNew)}) = ${rupees(save)}` },
        { title: `Over ${years} years`, text: `${years} × ${rupees(save)} = ${rupees(years * save)}` },
        { title: 'Highest price', text: `${rupees(rival)} + ${rupees(years * save)} − ${rupees(fit)} = ${rupees(answer)}` },
      ],
      explanation: 'This is the ceiling: what the product is worth to the buyer. A price below it leaves the buyer a reason to change. The maker’s own cost says nothing about it.',
      answer,
      errors: [
        err(rival + years * save, 'Left out the stronger base.', 'The buyer pays for it, so it lowers what can be asked.', true),
        err(rival + years * (powerOld - powerNew) - fit, 'Looked at the power alone.', 'Care and repairs differ as well.'),
        err(rival + save - fit, 'Counted one year of saving.', `The buyer saves in each of the ${years} years.`),
        err(rival, 'Matched the price of the rival.', 'The new one costs less to run, and buyers would pay for that.'),
        err(rival + years * save + fit, 'Added the base to the price.', 'It is a cost of changing over, not a benefit.'),
      ],
    };
  },
  check(q) {
    const [rival, fit] = amounts(q) as [number, number];
    const total = (c: number) => rowsOf(q).reduce((s, r) => s + num(r[c]), 0) * grab(q, /last (\d+) years/);
    return rival + total(1) - total(2) - fit;
  },
});

// ---------------------------------------------------------------- c6: bids for a contract

const bidWithTeam = figureTemplate({
  id: 'K12.lowest-bid-with-a-team-that-is-kept',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const job = rng.pick(['a footbridge', 'a set of school gates', 'a water tower frame', 'a stage for a town hall', 'a shed for a bus depot', 'a row of market stalls']);
    const steel = 5000 * rng.int(40, 100);
    const [book, resale] = [5000 * rng.int(10, 20), 5000 * rng.int(2, 8)];
    const team = 5000 * rng.int(16, 40);
    const helpers = 5000 * rng.int(6, 20);
    const other = 5000 * rng.int(6, 24);
    const head = 5000 * rng.int(8, 24);
    const answer = steel + resale + helpers + other;
    return {
      text: `${f} is asked to bid for ${job}. The skilled team has no other work in these months, but the firm will keep and pay it in any case. To take the job, the firm must give up a small repair contract. What is the lowest bid that leaves the firm no worse off?`,
      tables: [table(['Item', 'Amount'], [
        ['Steel to be bought', rupees(steel)],
        ['Fittings in stock, at cost', rupees(book)],
        ['The same fittings, if sold as scrap', rupees(resale)],
        ['Wages of the skilled team', rupees(team)],
        ['Wages of helpers, taken on for this job', rupees(helpers)],
        ['Share of office cost', rupees(head)],
        ['Contribution of the repair contract', rupees(other)],
      ])],
      conventions: ['The fittings have no use on any other job. Office cost does not change.'],
      hints: ['For each line, ask whether it changes if the job is taken.'],
      working: [
        { title: 'Bought or taken on for the job', text: `${rupees(steel)} + ${rupees(helpers)} = ${rupees(steel + helpers)}` },
        { title: 'Given up', text: `Scrap value ${rupees(resale)} + repair contract ${rupees(other)} = ${rupees(resale + other)}` },
        { title: 'Lowest bid', text: `${rupees(steel + helpers)} + ${rupees(resale + other)} = ${rupees(answer)}` },
      ],
      explanation: `The wages of the team are paid either way, so they are not a cost of this job. In a busy year they would be, or the team would give up better work.`,
      answer,
      errors: [
        err(answer + team, 'Charged the wages of the skilled team.', 'They are paid whether the firm wins the job or not.', true),
        err(answer - resale + book, 'Took the fittings at what they once cost.', 'That money is spent. What is lost now is their scrap value.'),
        err(answer - other, 'Left out the repair contract.', 'Its contribution is given up if the job is taken.'),
        err(steel + book + team + helpers + head, 'Bid the full cost.', 'It holds costs that do not change and leaves out what is given up.'),
        err(answer - resale, 'Took the fittings as free.', 'They could be sold as scrap.'),
      ],
    };
  },
  check: (q) => val(q, 'Steel to be bought') + val(q, 'The same fittings, if sold as scrap') + val(q, 'Wages of helpers, taken on for this job') + val(q, 'Contribution of the repair contract'),
});

const bidWithChance = figureTemplate({
  id: 'K12.bid-with-a-chance-of-winning',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const cost = 10_000 * rng.int(40, 90);
    const first = cost + 10_000 * rng.int(4, 12);
    const by = 10_000 * rng.int(4, 9);
    const bids = [0, 1, 2, 3].map((i) => first + i * by);
    const chances = rng.pick([[90, 70, 45, 20], [80, 65, 50, 25], [95, 75, 40, 15], [85, 60, 45, 30], [90, 75, 60, 25]]);
    const gains = bids.map((b, i) => ((b - cost) * (chances[i] as number)) / 100);
    const order = [...gains].sort((x, y) => y - x);
    const at = gains.indexOf(order[0] as number);
    const answer = bids[at] as number;
    if ((order[0] as number) - (order[1] as number) < 0.04 * (order[0] as number)) return null;
    const cheapest = bids[0] as number;
    return {
      text: `${f} will bid for a contract that would cost it ${rupees(cost)}, counting only costs that the contract brings. From many earlier bids it has judged its chance of winning at each price. Which bid gives the highest expected contribution?`,
      tables: [table(['Bid', 'Chance of winning'], bids.map((b, i) => [rupees(b), `${chances[i]}%`]))],
      conventions: ['Expected contribution is the contribution if the contract is won, multiplied by the chance of winning. The cost of preparing the bid is the same for all four.'],
      hints: ['For each bid, take the cost off first.', 'Then multiply by the chance.'],
      working: bids.map((b, i) => ({ title: rupees(b), text: `(${rupees(b)} − ${rupees(cost)}) × ${chances[i]}% = ${rupees(gains[i] as number)}` })),
      explanation: 'A high bid earns more if it wins, and a low bid wins more often. The best bid balances the two. For one bid alone, the result will still be all or nothing.',
      answer,
      errors: [
        err(at === 0 ? (bids[1] as number) : cheapest, at === 0 ? 'Went one step too high.' : 'Took the bid with the best chance of winning.', at === 0 ? 'What it adds if won does not make up for the lower chance.' : 'It wins most often, but it earns little each time.', true),
        err(at === 3 ? (bids[2] as number) : (bids[3] as number), at === 3 ? 'Stopped one step too early.' : 'Took the bid with the highest contribution if won.', at === 3 ? 'The next bid adds more than its lower chance takes away.' : 'It would be won too seldom.'),
        ...bids.filter((b, i) => i !== at && i !== 0 && i !== 3).map((b) => err(b, 'Took a bid with a middling price and chance.', 'Work out the expected contribution for all four.')),
        err(at === 0 ? (bids[3] as number) : cheapest, 'Judged by one side only.', 'Both the contribution and the chance count.'),
      ].filter((e, i, all) => e.value !== answer && all.findIndex((x) => x.value === e.value) === i),
    };
  },
  check(q) {
    const cost = amounts(q)[0] ?? NaN;
    return rowsOf(q).map((r) => ({ bid: num(r[0]), worth: (num(r[0]) - cost) * num((r[1] ?? '').replace('%', '')) })).reduce((x, y) => (y.worth > x.worth ? y : x)).bid;
  },
});

/** Goods that go through metal-working departments. */
const metalGoods = goods.filter((x) => ['table fan', 'pressure cooker', 'rice cooker', 'folding chair', 'steel almirah'].includes(x.one));
const departments = figureTemplate({
  id: 'K12.lowest-price-from-departmental-hours',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(metalGoods)];
    const units = rng.pick([2000, 4000, 5000, 8000, 10_000]);
    const names = rng.pick([['Cutting', 'Welding', 'Finishing'], ['Forming', 'Machining', 'Painting'], ['Pressing', 'Grinding', 'Assembly']]);
    const hours = [rng.pick([0.2, 0.3, 0.4, 0.5]), rng.pick([0.5, 0.6, 0.8, 1]), rng.pick([0.2, 0.25, 0.4, 0.5])];
    const wages = [rng.step(80, 140, 10), rng.step(90, 160, 10), rng.step(70, 120, 10)];
    const over = [rng.step(20, 60, 10), rng.step(30, 80, 10), rng.step(10, 40, 10)];
    const material = rng.step(60, 240, 10);
    const idle = rng.int(0, 2);
    const monthly = 5000 * rng.int(2, 10);
    const months = rng.pick([4, 5, 6]);
    const cost = (i: number, w = true) => (hours[i] as number) * ((w ? (wages[i] as number) : 0) + (over[i] as number));
    const extra = (monthly * months) / units;
    const answer = material + [0, 1, 2].reduce((s, i) => s + cost(i, i !== idle), 0) + extra;
    if (!whole(answer) || !whole(((hours[idle] as number) * units))) return null;
    const idleWage = (hours[idle] as number) * (wages[idle] as number);
    return {
      text: `${f} is offered an order for ${count(units)} special ${g.many}, spread evenly over ${months} months. Material will cost ${rupees(material)} a unit. More inspection will cost ${rupees(monthly)} a month. The workers of the ${names[idle]} Department are paid now but have no work, and their free hours cover the whole order. The other two departments would take on workers for it. What is the lowest price per unit at which the firm does not lose?`,
      tables: [table(['Department', 'Hours per unit', 'Wage per hour', 'Variable overhead per hour'], names.map((n, i) => [n, String(hours[i]), rupees(wages[i] as number), rupees(over[i] as number)]))],
      conventions: ['The idle workers will be kept in any case. Other fixed cost does not change.'],
      hints: ['Which wages are paid only because of the order?', 'Variable overhead arises wherever hours are worked.'],
      working: [
        ...names.map((n, i) => ({ title: n, text: i === idle ? `${hours[i]} × ${rupees(over[i] as number)} = ${rate(cost(i, false))}, overhead only` : `${hours[i]} × (${rupees(wages[i] as number)} + ${rupees(over[i] as number)}) = ${rate(cost(i))}` })),
        { title: 'Inspection', text: `${rupees(monthly)} × ${months} ÷ ${count(units)} = ${rate(extra)}` },
        { title: 'Lowest price', text: `${rupees(material)} + ${names.map((_, i) => rate(cost(i, i !== idle))).join(' + ')} + ${rate(extra)} = ${rupees(answer)}` },
      ],
      explanation: `The wages of the ${names[idle]} Department are paid with or without the order. Its overhead still counts, for it arises with the hours worked.`,
      answer,
      errors: [
        err(answer + idleWage, 'Charged the wages of the idle workers.', 'They are paid whether the order comes or not.', true),
        err(answer - extra, 'Left out the inspection.', 'It arises only because of the order, though it does not depend on units.'),
        err(answer - (hours[idle] as number) * (over[idle] as number), 'Left out the overhead of the idle department.', 'Its machines run for the order, so variable overhead arises.'),
        err(answer + extra * (months - 1), 'Spread the inspection over the units of one month.', `Its cost of ${months} months belongs to all ${count(units)} units.`),
        err(answer - extra + monthly / units, 'Counted the inspection for one month.', `It is needed for ${months} months.`),
        err(answer - [0, 1, 2].reduce((s, i) => s + (hours[i] as number) * (over[i] as number), 0), 'Left out all variable overhead.', 'It arises with every hour worked.'),
      ],
    };
  },
  check(q) {
    const [material, monthly] = amounts(q) as [number, number];
    const idle = /workers of the (\w+) Department/.exec(q.prompt.text)?.[1];
    const work = rowsOf(q).reduce((s, r) => s + num(r[1]) * (num(r[3]) + (r[0] === idle ? 0 : num(r[2]))), 0);
    return material + work + (monthly * grab(q, /over (\d+) months/)) / grab(q, /order for ([\d,]+)/);
  },
});

export const figureTemplates: Template[] = [volumeForProposal, readLine, equalPerHour, fallAllowed, bestFromTwo, costRise, returnWithStock, mostAccepted, bidWithTeam, gainFromBest, hireOrNot, bidWithChance, departments].map((t) => twoMarks(t));
