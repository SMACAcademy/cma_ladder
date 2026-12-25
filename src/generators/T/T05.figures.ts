/**
 * T05 figure templates: level output and its stocks, following demand and what it costs, the workforce, mixed plans,
 * working days and demand that is owed. Each `check` takes another route than the build.
 */
import { table } from '@/content/rich';
import { changes, closingStocks, levelRate, openingNeeded, planCost } from '@/engine/operations/aggregate';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { QUARTERS, UNITS, column, demandTable, distinct, drawUntil, minus, pickDemand, pickMaker, plus, twoMarks, whole } from './T05.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const level = (r: number, n = 4) => Array.from({ length: n }, () => r);
const NO_STOCK = 'The year starts without stock.';

// ---------------------------------------------------------------- c4: level output

const rate = figureTemplate({
  id: 'T05.level-output',
  conceptId: 'c4',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const demand = pickDemand(rng);
    const [open, close] = [100 * rng.int(2, 9), 100 * rng.int(1, 9)];
    const answer = levelRate(demand, open, close);
    if (open === close || !whole(answer) || !distinct(demand)) return null;
    const all = sum(demand);
    return {
      text: `${m.firm} makes ${m.goods} and plans a **level output** for next year. The year starts with ${count(open)} units in stock and shall end with ${count(close)}. How many units must be made in each quarter?`,
      tables: [demandTable(QUARTERS, demand)],
      hints: ['How many units must be made in the whole year?'],
      working: [
        { title: 'To be made in the year', text: `${count(all)} + ${count(close)} − ${count(open)} = ${count(all + close - open)}` },
        { title: 'Each quarter', text: `${count(all + close - open)} ÷ 4 = ${count(answer)}` },
      ],
      explanation: `The opening stock saves ${count(open)} units of production, and the closing stock needs ${count(close)}. Spread evenly, that makes ${count(answer)} units a quarter.`,
      answer,
      errors: [
        err(all / 4, 'Left the two stocks out.', 'Units in stock at the start need not be made, and those at the end must be.', true),
        err(levelRate(demand, close, open), 'Exchanged the opening and the closing stock.', 'The opening stock is taken off, and the closing stock is added.'),
        err((all + open + close) / 4, 'Added both stocks.', 'The opening stock is there already, so it is taken off.'),
        err(Math.max(...demand), 'Took the quarter with the highest demand.', 'With level output, stock from other quarters helps to serve the peak.'),
        err((all - open) / 4, 'Left the closing stock out.', `The year shall end with ${count(close)} units in stock.`),
      ],
    };
  },
  check: (q) => (column(q).reduce((a, b) => a + b, 0) - grab(q, /starts with ([\d,]+)/) + grab(q, /end with ([\d,]+)/)) / column(q).length,
});

const stockAfter = figureTemplate({
  id: 'T05.stock-under-level-output',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const demand = pickDemand(rng);
      const r = levelRate(demand);
      const open = 100 * rng.int(3, 15);
      const k = rng.int(1, 2);
      const stocks = closingStocks(level(r), demand, open);
      return whole(r) && Math.min(...stocks) >= 100 && at(stocks, k) !== at(stocks, k - 1) ? { demand, r, open, k, stocks } : null;
    });
    if (!got) return null;
    const { demand, r, open, k, stocks } = got;
    const answer = at(stocks, k);
    return {
      text: `${m.firm} makes ${count(r)} ${m.goods} in each quarter of the year. It starts with ${count(open)} units in stock. How many units are in stock at the **end of ${QUARTERS[k]}**?`,
      tables: [demandTable(QUARTERS, demand)],
      hints: ['Closing stock = opening stock + output − demand. It is the opening stock of the next quarter.'],
      working: demand.slice(0, k + 1).map((d, i) => ({ title: at(QUARTERS, i), text: `${count(i === 0 ? open : at(stocks, i - 1))} + ${count(r)} − ${count(d)} = ${count(at(stocks, i))}` })),
      explanation: `Output stays at ${count(r)}, and stock takes up the swings: ${count(answer)} units at the end of ${QUARTERS[k]}.`,
      answer,
      errors: [
        err(answer - open, 'Left the opening stock out.', `${count(open)} units were there before the first quarter.`, true),
        err(open + r - at(demand, k), `Started ${QUARTERS[k]} with the opening stock of the year.`, 'The quarters before have changed the stock.'),
        err(at(stocks, k - 1), 'Stopped one quarter too early.', `${QUARTERS[k]} itself changes the stock once more.`),
        err(at(stocks, k + 1), 'Went one quarter too far.', `The question asks for the end of ${QUARTERS[k]}.`),
        err(open + sum(demand.slice(0, k + 1)) - r * (k + 1), 'Added demand and took off output.', 'Output fills the store, and demand empties it.'),
      ],
    };
  },
  check: (q) => {
    const k = Number(/end of Q(\d)/.exec(q.prompt.text)?.[1]);
    return grab(q, /starts with ([\d,]+)/) + k * grab(q, /makes ([\d,]+) [a-z]/) - column(q).slice(0, k).reduce((a, b) => a + b, 0);
  },
});

const safeStart = figureTemplate({
  id: 'T05.opening-stock-for-level-output',
  conceptId: 'c4',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const demand = pickDemand(rng);
      const r = levelRate(demand);
      const bare = closingStocks(level(r), demand);
      const need = openingNeeded(level(r), demand);
      const worst = Math.max(...demand.map((d) => d - r));
      return whole(r) && need >= 200 && need !== worst && bare.filter((s) => s < 0).length >= 2 && distinct(bare) ? { demand, r, bare, need, worst } : null;
    });
    if (!got) return null;
    const { demand, r, bare, need, worst } = got;
    const short = bare.filter((s) => s < 0).map((s) => -s);
    return {
      text: `${m.firm} wants to make its ${m.goods} at an even rate of ${count(r)} units a quarter, all year. What is the **smallest opening stock** with which no customer has to wait?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: ['Output and demand are compared at the end of each quarter.'],
      hints: ['Start with no stock and add up output less demand, quarter by quarter.'],
      working: [
        { title: 'Stock without an opening stock', text: bare.map((s, i) => `${QUARTERS[i]} ${minus(s)}`).join(', ') },
        { title: 'Largest shortage', text: `${count(need)} units, at the end of ${QUARTERS[bare.indexOf(-need)]}` },
      ],
      explanation: `The store must be able to bridge the deepest point. With ${count(need)} units at the start, stock falls to nil there and never below.`,
      answer: need,
      errors: [
        err(worst, 'Took the quarter in which demand exceeds output most.', 'Shortages of several quarters add up, and surpluses of earlier ones help.', true),
        err(sum(short), 'Added up the shortages at the end of all quarters.', 'The later figures hold the earlier ones already.'),
        err(Math.max(...demand) - Math.min(...demand), 'Took the gap between the highest and the lowest demand.', 'What counts is output less demand, added up.'),
        err(at(short, 0), 'Looked at the first shortage only.', 'The shortage gets deeper later on.'),
        err(r, 'Took the output of a quarter.', 'The need depends on how demand runs ahead of output.'),
      ],
    };
  },
  check: (q) => {
    const r = grab(q, /rate of ([\d,]+) units/);
    // The largest demand from the start up to any quarter that output does not cover.
    let [d, need] = [0, 0];
    column(q).forEach((x, i) => {
      d += x;
      need = Math.max(need, d - r * (i + 1));
    });
    return need;
  },
});

const holding = figureTemplate({
  id: 'T05.holding-cost-of-level-output',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const demand = pickDemand(rng);
      const r = levelRate(demand);
      const stocks = closingStocks(level(r), demand);
      return whole(r) && stocks.slice(0, 3).every((s) => s >= 100) ? { demand, r, stocks } : null;
    });
    if (!got) return null;
    const { demand, r, stocks } = got;
    const h = rng.int(6, 30);
    const all = sum(stocks);
    return {
      text: `${m.firm} makes ${count(r)} ${m.goods} in each quarter. Holding a unit in stock for a quarter costs ${rupees(h)}. What does it cost to hold stock over the **whole year**?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: [NO_STOCK, 'Holding cost is reckoned on the stock at the end of each quarter.'],
      hints: ['Find the stock at the end of each quarter first.'],
      working: [
        { title: 'Closing stocks', text: stocks.map((s, i) => `${QUARTERS[i]} ${count(s)}`).join(', ') },
        { title: 'Together', text: `${plus(stocks.filter((s) => s > 0))} = ${count(all)}` },
        { title: 'Cost', text: `${count(all)} × ${rupees(h)} = ${rupees(all * h)}` },
      ],
      explanation: `A unit that waits for three quarters is counted three times, as it costs ${rupees(h)} in each of them: ${rupees(all * h)} in all.`,
      answer: all * h,
      errors: [
        err(sum(demand.map((d) => Math.max(0, r - d))) * h, 'Counted each surplus only in the quarter in which it was made.', 'Units stay in the store until they are sold and cost money in each quarter.', true),
        err(Math.max(...stocks) * h, 'Took the largest stock only.', 'The other quarters end with stock as well.'),
        err((all * h) / 4, 'Took the average stock for one quarter.', `${rupees(h)} is the cost of one quarter, and the year has four.`),
        err(all * h * 4, 'Multiplied by the four quarters once more.', 'The four closing stocks have been added already.'),
        err((all + r) * h, 'Counted the output of one quarter as stock.', 'Only what is left at the end of a quarter is held.'),
      ],
    };
  },
  check: (q) => {
    const d = column(q);
    const r = grab(q, /makes ([\d,]+) [a-z]/);
    // A surplus of the first quarter is held four times, of the second three times, and so on.
    return d.reduce((t, x, i) => t + (r - x) * (4 - i), 0) * (amounts(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c5: following demand

const chaseCost = figureTemplate({
  id: 'T05.cost-of-following-demand',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const demand = pickDemand(rng);
    const before = 100 * rng.int(8, 22);
    const [up, down] = [rng.int(10, 40), rng.int(8, 36)];
    if (!distinct([before, ...demand]) || up === down) return null;
    const c = changes(demand, before);
    const inner = changes(demand.slice(1), at(demand, 0));
    if (c.up === 0 || c.down === 0) return null;
    const answer = c.up * up + c.down * down;
    const steps = demand.map((d, i) => d - (i === 0 ? before : at(demand, i - 1)));
    return {
      text: `${m.firm} lets the output of its ${m.goods} **follow demand** quarter by quarter. In the last quarter of this year, ${count(before)} units were made. Raising output costs ${rupees(up)} for each unit more than in the quarter before, and cutting it costs ${rupees(down)} for each unit less. What do the changes cost next year?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: ['No stock is held.'],
      hints: ['The first change is the one from this year to the first quarter of next year.'],
      working: [
        { title: 'Changes', text: steps.map((s, i) => `${QUARTERS[i]} ${s > 0 ? '+' : '−'}${count(Math.abs(s))}`).join(', ') },
        { title: 'Up', text: `${count(c.up)} × ${rupees(up)} = ${rupees(c.up * up)}` },
        { title: 'Down', text: `${count(c.down)} × ${rupees(down)} = ${rupees(c.down * down)}` },
      ],
      explanation: `Output rises by ${count(c.up)} units in all and falls by ${count(c.down)}. That costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(inner.up * up + inner.down * down, 'Left out the change into the first quarter.', `Output has to go from ${count(before)} to ${count(at(demand, 0))} first.`, true),
        err(c.up * down + c.down * up, 'Exchanged the two rates.', `A rise costs ${rupees(up)} a unit and a cut ${rupees(down)}.`),
        err(c.up * up, 'Counted the rises only.', 'Cutting output costs money as well.'),
        err(Math.abs(at(demand, 3) - before) * (at(demand, 3) > before ? up : down), 'Compared the end with the beginning.', 'Each change on the way costs money.'),
        err(sum(demand) * up, 'Multiplied the whole output by the rate.', 'Only the units by which output changes are charged.'),
      ],
    };
  },
  check: (q) => {
    const [up, down] = amounts(q) as [number, number];
    let [t, last] = [0, grab(q, /this year, ([\d,]+) units/)];
    for (const d of column(q)) {
      t += d > last ? (d - last) * up : (last - d) * down;
      last = d;
    }
    return t;
  },
});

const workers = figureTemplate({
  id: 'T05.workers-for-a-month',
  conceptId: 'c5',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const [hours, days, daily] = [rng.pick([2, 3, 4, 5, 6]), rng.int(20, 25), 8];
    const answer = 5 * rng.int(4, 16);
    const units = (answer * days * daily) / hours;
    if (!whole(units)) return null;
    return {
      text: `${m.firm} wants to make ${count(units)} ${m.goods} in March. One unit takes ${hours} hours of work. March has ${days} working days of ${daily} hours. **How many workers** are needed?`,
      hints: ['How many hours does one worker give in the month?'],
      working: [
        { title: 'Hours of work', text: `${count(units)} × ${hours} = ${count(units * hours)}` },
        { title: 'Hours of one worker', text: `${days} × ${daily} = ${days * daily}` },
        { title: 'Workers', text: `${count(units * hours)} ÷ ${days * daily} = ${count(answer)}` },
      ],
      explanation: `${count(units * hours)} hours of work are shared by workers with ${days * daily} hours each: ${count(answer)} workers.`,
      answer,
      errors: [
        err(units / (days * daily), 'Took one hour for a unit.', `A unit takes ${hours} hours.`, true),
        err((units * hours) / (days * 10), 'Reckoned with 10 hours a day.', `The day has ${daily} hours.`),
        err((units * hours) / (30 * daily), 'Counted all days of the month.', `There are only ${days} working days.`),
        err(units / days, 'Divided the units by the days.', 'That gives the units of a day, and not the workers.'),
        err((units * hours) / (daily * 26), 'Counted 26 working days.', `March has ${days} working days here.`),
      ],
    };
  },
  check: (q) => {
    // Units of one worker in the month, then how many such workers.
    const each = (grab(q, /has (\d+) working days/) * grab(q, /days of (\d+) hours/)) / grab(q, /takes (\d+) hours/);
    return Math.round((grab(q, /make ([\d,]+) [a-z]/) / each) * 1e6) / 1e6;
  },
});

const MONTHS = ['April', 'May', 'June', 'July'] as const;
const hiring = figureTemplate({
  id: 'T05.cost-of-hiring-and-lay-off',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const each = 10 * rng.int(4, 12);
    const crew = MONTHS.map(() => rng.int(10, 34));
    const before = rng.int(12, 30);
    const [hire, fire] = [500 * rng.int(6, 20), 500 * rng.int(4, 18)];
    const c = changes(crew, before);
    if (!distinct([before, ...crew]) || c.up === 0 || c.down === 0 || hire === fire) return null;
    const answer = c.up * hire + c.down * fire;
    const inner = changes(crew.slice(1), at(crew, 0));
    return {
      text: `A worker of ${m.firm} makes ${each} ${m.goods} a month. In March, the firm has ${before} workers. From April on, it wants just as many workers as the output of the month needs. Hiring a worker costs ${rupees(hire)}, and laying one off costs ${rupees(fire)}. What do **hiring and lay-off** cost from April to July?`,
      tables: [demandTable(MONTHS, crew.map((w) => w * each), 'Month', 'Output (units)')],
      hints: ['Turn the output of each month into workers first.'],
      working: [
        { title: 'Workers', text: crew.map((w, i) => `${MONTHS[i]} ${count(w * each)} ÷ ${each} = ${w}`).join('; ') },
        { title: 'Hired', text: `${c.up} × ${rupees(hire)} = ${rupees(c.up * hire)}` },
        { title: 'Laid off', text: `${c.down} × ${rupees(fire)} = ${rupees(c.down * fire)}` },
      ],
      explanation: `Starting from ${before} workers, ${c.up} ${c.up === 1 ? 'is' : 'are'} hired and ${c.down} laid off over the four months: ${rupees(answer)}.`,
      answer,
      errors: [
        err(inner.up * hire + inner.down * fire, 'Left out the change from March to April.', `The firm has ${before} workers in March and needs ${at(crew, 0)} in April.`, true),
        err(c.up * fire + c.down * hire, 'Exchanged the two rates.', `Hiring costs ${rupees(hire)} and a lay-off ${rupees(fire)}.`),
        err(c.up * hire, 'Counted the hiring only.', 'Laying off costs money as well.'),
        err(c.down * fire, 'Counted the lay-offs only.', 'Hiring costs money as well.'),
        err((c.up + c.down) * (hire + fire), 'Charged both rates for each change.', 'A worker who comes costs the hiring rate, and one who leaves the other.'),
      ],
    };
  },
  check: (q) => {
    const each = grab(q, /makes (\d+) [a-z]/);
    const [hire, fire] = amounts(q) as [number, number];
    const crew = [grab(q, /has (\d+) workers/), ...column(q).map((x) => x / each)];
    return crew.slice(1).reduce((t, w, i) => t + Math.max(0, w - at(crew, i)) * hire + Math.max(0, at(crew, i) - w) * fire, 0);
  },
});

// ---------------------------------------------------------------- c3, c6: filling a gap, comparing plans

const gap = figureTemplate({
  id: 'T05.cheapest-way-to-fill-a-gap',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const [regular, over] = [100 * rng.int(10, 30), 50 * rng.int(3, 8)];
    const need = regular + over + 50 * rng.int(2, 8);
    const cost = 10 * rng.int(20, 60);
    const [ot, sub] = [cost + 10 * rng.int(4, 12), cost + 10 * rng.int(14, 25)];
    const gapUnits = need - regular;
    const answer = over * ot + (gapUnits - over) * sub;
    return {
      text: `${m.firm} needs ${count(need)} ${m.goods} in May. In regular hours, it can make ${count(regular)}. Overtime allows for up to ${count(over)} more, at a full cost of ${rupees(ot)} a unit. A subcontractor delivers any number for ${rupees(sub)} a unit. What does the firm pay **for the units beyond regular hours**, if it goes the cheapest way?`,
      hints: ['Use the cheaper source first, up to its limit.'],
      working: [
        { title: 'Beyond regular hours', text: `${count(need)} − ${count(regular)} = ${count(gapUnits)} units` },
        { title: 'Overtime', text: `${count(over)} × ${rupees(ot)} = ${rupees(over * ot)}` },
        { title: 'Subcontractor', text: `${count(gapUnits - over)} × ${rupees(sub)} = ${rupees((gapUnits - over) * sub)}` },
      ],
      explanation: `Overtime is cheaper, but it stops at ${count(over)} units. The subcontractor makes the other ${count(gapUnits - over)}: ${rupees(answer)} together.`,
      answer,
      errors: [
        err(gapUnits * ot, 'Used overtime for all units.', `Overtime is limited to ${count(over)} units.`, true),
        err(gapUnits * sub, 'Gave all units to the subcontractor.', 'Overtime is cheaper, as far as it goes.'),
        err((gapUnits - over) * sub, 'Left out the units made in overtime.', 'They lie beyond regular hours as well.'),
        err((gapUnits * (ot + sub)) / 2, 'Split the units in two equal halves.', `Overtime makes ${count(over)} units and the subcontractor ${count(gapUnits - over)}.`),
        err(over * sub + (gapUnits - over) * ot, 'Exchanged the two sources.', `The limit of ${count(over)} units belongs to overtime.`),
      ],
    };
  },
  check: (q) => {
    const [ot, sub] = amounts(q) as [number, number];
    let left = grab(q, /needs ([\d,]+) [a-z]/) - grab(q, /it can make ([\d,]+)\./);
    const o = Math.min(left, grab(q, /up to ([\d,]+) more/));
    left -= o;
    return o * ot + left * sub;
  },
});

const floorAndBuy = figureTemplate({
  id: 'T05.steady-floor-and-subcontractor',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const demand = pickDemand(rng);
    const low = Math.min(...demand);
    const before = low + 100 * rng.int(2, 8);
    const [down, extra] = [rng.int(8, 30), rng.int(12, 40)];
    const bought = sum(demand) - 4 * low;
    if (!distinct(demand) || bought < 800) return null;
    const answer = (before - low) * down + bought * extra;
    return {
      text: `${m.firm} lets a subcontractor take all the swings of demand. In each quarter the firm makes only as many ${m.goods} as the **weakest quarter** needs, and buys the rest. This year it made ${count(before)} units a quarter. Cutting output costs ${rupees(down)} once for each unit less in a quarter. A bought unit costs ${rupees(extra)} more than one made in the works. What does this plan cost in a year **beyond the regular cost** of the goods?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: ['No stock is held.'],
      hints: ['How often is output changed?', 'How many units are bought in the year?'],
      working: [
        { title: 'Cut of output, once', text: `(${count(before)} − ${count(low)}) × ${rupees(down)} = ${rupees((before - low) * down)}` },
        { title: 'Units bought', text: `${count(sum(demand))} − 4 × ${count(low)} = ${count(bought)}` },
        { title: 'Extra price', text: `${count(bought)} × ${rupees(extra)} = ${rupees(bought * extra)}` },
      ],
      explanation: `One cut at the start and ${count(bought)} dearer units: ${rupees(answer)}. Staff and output stay steady, and the subcontractor takes the swings.`,
      answer,
      errors: [
        err(bought * extra, 'Left out the cut of output at the start.', `Output falls once, from ${count(before)} to ${count(low)}.`, true),
        err((before - low) * down * 4 + bought * extra, 'Charged the cut in each of the four quarters.', 'After the first quarter, output stays where it is.'),
        err(sum(demand) * extra + (before - low) * down, 'Charged the extra price on all units.', `Only the ${count(bought)} bought units cost more.`),
        err((Math.max(...demand) - low) * extra + (before - low) * down, 'Bought for the strongest quarter only.', 'All quarters above the weakest one need bought units.'),
        err((before - low) * down, 'Left out the extra price of the bought units.', `Each of them costs ${rupees(extra)} more than an own one.`),
      ],
    };
  },
  check: (q) => {
    const [down, extra] = amounts(q) as [number, number];
    const d = column(q);
    const low = Math.min(...d);
    return (grab(q, /made ([\d,]+) units a quarter/) - low) * down + d.reduce((t, x) => t + (x - low) * extra, 0);
  },
});

const levelOrChase = computedTextTemplate({
  id: 'T05.level-or-follow',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const demand = pickDemand(rng);
      const r = levelRate(demand);
      if (!whole(r) || closingStocks(level(r), demand).slice(0, 3).some((s) => s < 100)) return null;
      const before = 100 * rng.int(8, 22);
      const rates = { up: rng.int(6, 26), down: rng.int(6, 26), hold: rng.int(6, 26) };
      const [lev, fol] = [planCost(level(r), demand, rates, before), planCost(demand, demand, rates, before)];
      const inner = changes(demand.slice(1), at(demand, 0));
      const short = inner.up * rates.up + inner.down * rates.down;
      const diff = Math.abs(lev.total - fol.total);
      return before !== r && diff >= 2000 && diff < 0.6 * Math.max(lev.total, fol.total) && Math.abs(lev.hold - short) > 500 && Math.abs(Math.abs(lev.hold - short) - diff) > 500 && Math.abs(Math.abs(lev.hold - fol.total) - diff) > 200 ? { demand, r, before, rates, lev, fol, short } : null;
    });
    if (!got) return null;
    const { demand, r, before, rates, lev, fol, short } = got;
    const say = (l: number, f: number) => (l < f ? `Level output, by ${rupees(f - l)}` : `Following demand, by ${rupees(l - f)}`);
    const stocks = closingStocks(level(r), demand);
    const c = changes(demand, before);
    const [right, other] = [say(lev.total, fol.total), say(fol.total, lev.total)];
    const turned = { ...rates, up: rates.down, down: rates.up };
    const outOf = `Output has to leave the ${count(before)} units of this year in either plan.`;
    const slips = ([
      [say(lev.hold, short), 'Left out the change of output at the start of the year, in both plans.', outOf],
      [say(lev.hold, fol.total), 'Left out the change of output at the start of the level plan.', outOf],
      [say(lev.total, short), 'Began the plan that follows demand with the first quarter.', outOf],
      [say(planCost(level(r), demand, turned, before).total, planCost(demand, demand, turned, before).total), 'Exchanged the costs of a rise and of a cut.', `A rise costs ${rupees(rates.up)} a unit and a cut ${rupees(rates.down)}.`],
    ] as [string, string, string][]).filter(([x], i, xs) => x !== right && x !== other && xs.findIndex(([y]) => y === x) === i);
    if (slips.length < 2) return null;
    const firstStep = r > before ? `${count(r - before)} × ${rupees(rates.up)}` : `${count(before - r)} × ${rupees(rates.down)}`;
    return {
      text: `${m.firm} can make its ${m.goods} at a level rate of ${count(r)} units a quarter, or follow demand. This year it made ${count(before)} units a quarter. Raising output costs ${rupees(rates.up)} for each unit more than in the quarter before, and cutting it ${rupees(rates.down)} for each unit less. Holding a unit costs ${rupees(rates.hold)} a quarter. **Which plan is cheaper**, and by how much in the year?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: [NO_STOCK, 'Holding cost is reckoned on the stock at the end of each quarter.'],
      hints: ['The level plan also changes the rate once, at the start.'],
      working: [
        { title: 'Level: change at the start', text: `${firstStep} = ${rupees(lev.change)}` },
        { title: 'Level: stock', text: `(${stocks.map((s) => count(s)).join(' + ')}) × ${rupees(rates.hold)} = ${rupees(lev.hold)}. Together ${rupees(lev.total)}.` },
        { title: 'Following demand', text: `${count(c.up)} × ${rupees(rates.up)} + ${count(c.down)} × ${rupees(rates.down)} = ${rupees(fol.total)}` },
      ],
      explanation: `Level output costs ${rupees(lev.total)} beyond the regular cost, and following demand ${rupees(fol.total)}.`,
      correct: right,
      errors: [
        err(...at(slips, 0), true),
        err(other, 'Mixed up the two totals.', 'The plan with the lower total is the better one.'),
        err(...at(slips, 1)),
      ],
    };
  },
  check: (q) => {
    const [up, down, hold] = amounts(q) as [number, number, number];
    const d = column(q);
    const [r, before] = [grab(q, /rate of ([\d,]+) units/), grab(q, /made ([\d,]+) units a quarter/)];
    const move = (a: number, b: number) => (b > a ? (b - a) * up : (a - b) * down);
    const lev = move(before, r) + d.reduce((t, x, i) => t + (r - x) * (4 - i), 0) * hold;
    const fol = d.reduce((t, x, i) => t + move(i === 0 ? before : at(d, i - 1), x), 0);
    return lev < fol ? `Level output, by ${rupees(fol - lev)}` : `Following demand, by ${rupees(lev - fol)}`;
  },
});

// ---------------------------------------------------------------- c7: working days, and demand that waits

const M3 = ['October', 'November', 'December'] as const;
const dayTable = (days: readonly number[], demand: readonly number[]) => table(['Month', 'Working days', 'Demand (units)'], M3.map((m, i) => [m, String(days[i]), count(demand[i] as number)]));
const pickDays = (m: { int: (a: number, b: number) => number }) => M3.map(() => m.int(17, 26));

const perDay = figureTemplate({
  id: 'T05.output-of-a-working-day',
  conceptId: 'c7',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const days = pickDays(rng);
      const answer = rng.int(40, 160);
      const a = 10 * rng.int(60, 380);
      const b = 10 * rng.int(60, 380);
      const c = answer * sum(days) - a - b;
      return distinct(days) && c >= 600 && c <= 5000 && c % 10 === 0 ? { days, demand: [a, b, c], answer } : null;
    });
    if (!got) return null;
    const { days, demand, answer } = got;
    const [all, n] = [sum(demand), sum(days)];
    return {
      text: `${m.firm} wants to make the same number of ${m.goods} on **each working day** from October to December, and just as many as are asked for in all. How many is that a day?`,
      tables: [dayTable(days, demand)],
      hints: ['The months differ in their working days, so think in days.'],
      working: [{ title: 'Demand', text: `${plus(demand)} = ${count(all)}` }, { title: 'Working days', text: `${days.join(' + ')} = ${n}` }, { title: 'A day', text: `${count(all)} ÷ ${n} = ${count(answer)}` }],
      explanation: `An even rate for each day is ${count(answer)} units. A longer month then turns out more than a short one.`,
      answer,
      errors: [
        err(sum(demand.map((d, i) => d / at(days, i))) / 3, 'Took the average of the three daily figures.', 'The months have different numbers of days, so they do not count alike.', true),
        err(all / 92, 'Divided by all days of the calendar.', `There are only ${n} working days.`),
        err(Math.max(...demand.map((d, i) => d / at(days, i))), 'Took the busiest month.', 'The rate is meant for all three months together.'),
        err(Math.min(...demand.map((d, i) => d / at(days, i))), 'Took the quietest month.', 'The rate is meant for all three months together.'),
        err(all / (3 * Math.max(...days)), 'Gave every month the days of the longest one.', `The working days add up to ${n}.`),
      ],
    };
  },
  check: (q) => {
    let [u, d] = [0, 0];
    for (const [i, x] of column(q, 1).entries()) {
      d += x;
      u += at(column(q, 2), i);
    }
    return u / d;
  },
});

const stockByDays = figureTemplate({
  id: 'T05.stock-with-working-days',
  conceptId: 'c7',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const days = pickDays(rng);
      const r = 5 * rng.int(8, 30);
      const demand = M3.map(() => 50 * rng.int(12, 80));
      const open = 50 * rng.int(4, 16);
      const stocks = closingStocks(days.map((d) => d * r), demand, open);
      return distinct(days) && Math.min(...stocks) >= 50 ? { days, r, demand, open, stocks } : null;
    });
    if (!got) return null;
    const { days, r, demand, open, stocks } = got;
    const answer = at(stocks, 1);
    const [d1, d2] = days as [number, number, number];
    return {
      text: `${m.firm} makes ${r} ${m.goods} on each working day. On 1 October, ${count(open)} units are in stock. How many are in stock at the **end of November**?`,
      tables: [dayTable(days, demand)],
      hints: ['Output of a month = working days × output of a day.'],
      working: [
        { title: 'October', text: `${count(open)} + ${d1} × ${r} − ${count(at(demand, 0))} = ${count(at(stocks, 0))}` },
        { title: 'November', text: `${count(at(stocks, 0))} + ${d2} × ${r} − ${count(at(demand, 1))} = ${count(answer)}` },
      ],
      explanation: `The daily output is even, but the months are not equally long. At the end of November, ${count(answer)} units are left.`,
      answer,
      errors: [
        err(answer + (Math.round(sum(days) / 3) - d1 + Math.round(sum(days) / 3) - d2) * r, 'Gave October and November the average number of days.', `They have ${d1} and ${d2} working days.`, true),
        err(answer - open, 'Left the opening stock out.', `${count(open)} units were there on 1 October.`),
        err(at(stocks, 0), 'Stopped at the end of October.', 'November changes the stock once more.'),
        err(at(stocks, 2), 'Went on to the end of December.', 'The question asks for the end of November.'),
        err(open + d2 * r - at(demand, 1), 'Left October out.', 'Stock at the end of October is the opening stock of November.'),
      ],
    };
  },
  check: (q) => {
    const [days, d] = [column(q, 1), column(q, 2)];
    return grab(q, /October, ([\d,]+) units/) + (at(days, 0) + at(days, 1)) * grab(q, /makes (\d+) [a-z]/) - at(d, 0) - at(d, 1);
  },
});

const owed = figureTemplate({
  id: 'T05.level-output-with-waiting-customers',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const got = drawUntil(() => {
      const demand = pickDemand(rng);
      const r = levelRate(demand);
      const stocks = closingStocks(level(r), demand);
      return whole(r) && stocks.some((s) => s >= 100) && stocks.some((s) => s <= -100) && stocks.slice(0, 3).every((s) => s !== 0) ? { demand, r, stocks } : null;
    });
    if (!got) return null;
    const { demand, r, stocks } = got;
    const [h, w] = [rng.int(5, 20), rng.int(22, 60)];
    const [held, short] = [sum(stocks.filter((s) => s > 0)), -sum(stocks.filter((s) => s < 0))];
    const answer = held * h + short * w;
    return {
      text: `${m.firm} makes ${count(r)} ${m.goods} in each quarter. When stock runs out, customers wait and are served from later output. Holding a unit costs ${rupees(h)} a quarter, and a unit that a customer waits for costs ${rupees(w)} a quarter. What do **stock and waiting** cost in the year?`,
      tables: [demandTable(QUARTERS, demand)],
      conventions: [NO_STOCK, 'Both costs are reckoned on the position at the end of each quarter.'],
      hints: ['Add up output less demand. A figure below nil is owed to customers.'],
      working: [
        { title: 'Position at the end', text: stocks.map((s, i) => `${QUARTERS[i]} ${minus(s)}`).join(', ') },
        { title: 'Held', text: `${count(held)} × ${rupees(h)} = ${rupees(held * h)}` },
        { title: 'Owed', text: `${count(short)} × ${rupees(w)} = ${rupees(short * w)}` },
      ],
      explanation: `Units above nil cost ${rupees(h)} each, units below nil ${rupees(w)}: ${rupees(answer)} together.`,
      answer,
      errors: [
        err(held * h, 'Took a shortage for free.', 'Customers who wait cost money as well: calls, discounts and lost goodwill.', true),
        err((held + short) * h, 'Charged the holding cost for the units that are owed.', `A unit that a customer waits for costs ${rupees(w)}.`),
        err(Math.abs(held * h - short * w), 'Set one cost against the other.', 'Both are costs, so they add up.'),
        err(short * w, 'Left out the cost of holding stock.', 'Some quarters end with stock.'),
        err(held * w + short * h, 'Exchanged the two rates.', `Holding costs ${rupees(h)} and waiting ${rupees(w)}.`),
      ],
    };
  },
  check: (q) => {
    const r = grab(q, /makes ([\d,]+) [a-z]/);
    const [h, w] = amounts(q) as [number, number];
    let [cum, t] = [0, 0];
    for (const d of column(q)) {
      cum += r - d;
      t += cum > 0 ? cum * h : -cum * w;
    }
    return t;
  },
});

export const figureTemplates: Template[] = [
  rate, stockAfter, safeStart, holding, workers, chaseCost, hiring, gap, floorAndBuy, levelOrChase, perDay, stockByDays, owed,
].map(twoMarks);
