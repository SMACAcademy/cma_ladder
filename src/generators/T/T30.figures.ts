/**
 * T30 figure templates: use over several days, reorder points, chance and share served, orders at a review, prices
 * that fall with the lot, and goods that lose their value. Each `check` works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { chanceBelow, cover, expectedLoss, expectedProfit, expectedSales, shortageAt } from '@/engine/operations/stockpoints';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { NEAREST, NORMAL, ONE_PLACE, PCT1, SERVICES, UNITS, bandText, column, costs, dec, drawUntil, pickDealer, pickPerishable, price, priceCase, seasonCase, share, twoMarks, whole, zNote } from './T30.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const zOf = (q: { conventions: string[] }) => Number(/z = ([\d.]+)/.exec(q.conventions.join(' '))?.[1]);

// ---------------------------------------------------------------- c2: use over several days

const spread = figureTemplate({
  id: 'T30.spread-over-the-lead-time',
  conceptId: 'c2',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [sd, days, mean] = [rng.int(4, 30), rng.pick([4, 9, 16, 25]), 5 * rng.int(14, 50)];
    const root = Math.sqrt(days);
    return {
      text: `${m.firm} sells ${mean} ${m.goods} a day on average, with a standard deviation of ${sd}. A delivery takes ${days} days. What is the standard deviation of the sales **over the whole lead time**?`,
      conventions: ['The sales of one day do not depend on those of another.'],
      hints: ['Which figures may be added over the days: the deviations or their squares?'],
      working: [
        { title: 'Variance of a day', text: `${sd}² = ${count(sd * sd)}` },
        { title: `Variance of ${days} days`, text: `${days} × ${count(sd * sd)} = ${count(days * sd * sd)}` },
        { title: 'Its root', text: `√${count(days * sd * sd)} = ${sd * root}, or shorter: ${sd} × √${days}` },
      ],
      explanation: `Good and bad days partly cancel out. So the deviation grows with the root of the days, ${root} times, and not ${days} times.`,
      answer: sd * root,
      errors: [
        err(sd * days, `Multiplied the deviation by ${days}.`, 'The variances are added, and then the root is taken.', true),
        err(sd, 'Kept the deviation of one day.', `Over ${days} days, more can come together.`),
        err(sd / root, `Divided by the root of ${days}.`, 'This belongs to an average of several days, and not to their total.'),
        err(days * Math.sqrt(sd), 'Took the root of the deviation, and not of the days.', 'It is the number of days that stands under the root.'),
        err(mean * root, 'Used the average instead of the deviation.', 'The average grows with the days, and the question is about the spread.'),
      ],
    };
  },
  check: (q) => {
    const sd = grab(q, /deviation of (\d+)/);
    return Math.round(Math.sqrt(sum(Array.from({ length: grab(q, /takes (\d+) days/) }, () => sd * sd))));
  },
});

const shorter = figureTemplate({
  id: 'T30.safety-stock-after-a-change',
  conceptId: 'c2',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [from, to] = rng.pick([[16, 4], [16, 9], [25, 16], [9, 4], [25, 9], [36, 16], [4, 9], [9, 16], [4, 16], [16, 25]] as const);
    const now = Math.sqrt(from) * rng.int(10, 60);
    const f = Math.sqrt(to / from);
    const answer = Math.round(now * f);
    return {
      text: `${m.firm} orders its ${m.goods} at a fixed reorder point. The lead time is ${from} days, and the safety stock is ${now} units. A new supplier needs ${to} days. Which safety stock gives the **same chance** of not running out?`,
      conventions: [NORMAL],
      hints: ['How does the standard deviation of the use change with the number of days?'],
      working: [
        { title: 'Factor', text: `√(${to} ÷ ${from}) = ${Math.sqrt(to)} ÷ ${Math.sqrt(from)}` },
        { title: 'New safety stock', text: `${now} × ${Math.sqrt(to)} ÷ ${Math.sqrt(from)} = ${answer}` },
      ],
      explanation: `z and the deviation of a day stay the same. Only the days change, and they stand under a root.`,
      answer,
      errors: [
        err((now * to) / from, 'Changed the safety stock with the days themselves.', 'Take the root of the days.', true),
        err(now, 'Left the safety stock as it was.', `The uncertain time is now ${to} days.`),
        err(now / f, 'Moved it in the wrong direction.', `With ${to < from ? 'fewer' : 'more'} days, there is ${to < from ? 'less' : 'more'} uncertainty.`),
        err((now * from) / to, 'Turned the ratio of the days round and left out the root.', 'The new days stand above the line.'),
        err(now * f * f * f, 'Took the root and then used the days once more.', 'The factor is the root alone.'),
        err(now * Math.sqrt(f), 'Took the root twice.', 'One root is enough.'),
      ],
    };
  },
  check: (q) => {
    const [a, b, now] = [grab(q, /time is (\d+) days/), grab(q, /needs (\d+) days/), grab(q, /stock is (\d+) units/)];
    // Work back to z × the deviation of a day.
    return Math.round((now / Math.sqrt(a)) * Math.sqrt(b));
  },
});

// ---------------------------------------------------------------- c3: the reorder point

const pointFromTotals = figureTemplate({
  id: 'T30.reorder-point-from-the-lead-time',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [average, sd, s] = [20 * rng.int(10, 60), 5 * rng.int(4, 20), rng.pick(SERVICES)];
    const safety = Math.round(s.z * sd);
    // A safety stock that ends in one half could be rounded either way.
    if (sd > average / 4 || Math.abs(((s.z * sd) % 1) - 0.5) < 0.01) return null;
    return {
      text: `While ${m.firm} waits for a delivery of ${m.goods}, ${count(average)} are sold on average. The standard deviation of the sales over this whole time is ${sd}. At which stock must the order go out, if there is to be a chance of **${s.chance}%** of not running out?`,
      conventions: ['Sales in the lead time follow the normal curve.', zNote(s), NEAREST],
      hints: ['Average need + safety stock.'],
      working: [
        { title: 'Safety stock', text: `${s.z} × ${sd} = ${dec(s.z * sd)}${whole(s.z * sd) ? '' : `, so ${safety}`}` },
        { title: 'Reorder point', text: `${count(average)} + ${safety} = ${count(average + safety)}` },
      ],
      explanation: `The ${count(average)} units cover an average wait. The other ${safety} are there for waits in which more is sold.`,
      answer: average + safety,
      errors: [
        err(average, 'Ordered at the average need.', 'Then stock would run out in every second case.', true),
        err(average - safety, 'Took the safety stock off.', 'It is kept on top of the average need.'),
        err(average + sd, 'Left out z.', `One deviation gives a chance of about 84% only.`),
        err(average + safety + sd, 'Added one deviation too many.', `${s.z} deviations are enough.`),
        err(average + 2 * safety, 'Counted the safety stock twice.', 'It is kept once.'),
      ],
    };
  },
  check: (q) => grab(q, /, ([\d,]+) are sold/) + Math.round(zOf(q) * grab(q, /whole time is (\d+)/)),
});

const pointFromDays = figureTemplate({
  id: 'T30.reorder-point-from-daily-sales',
  conceptId: 'c3',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [mean, sd, lead, s] = [5 * rng.int(8, 40), rng.int(4, 24), rng.pick([4, 5, 6, 8, 9, 10, 12, 16]), rng.pick(SERVICES)];
    if (sd > mean / 3) return null;
    const c = cover({ mean, sd }, lead, s.z, true);
    if (Math.abs(((s.z * c.spread) % 1) - 0.5) < 0.05) return null;
    return {
      text: `${m.firm} sells ${mean} ${m.goods} a day on average. The standard deviation of the sales of a day is ${sd}. Deliveries arrive ${lead} days after the order. What is the **reorder point** for a chance of ${s.chance}% of not running out while the firm waits?`,
      conventions: [NORMAL, zNote(s), NEAREST],
      hints: ['First bring both the average and the standard deviation to the length of the lead time.'],
      working: [
        { title: 'Average sales in the lead time', text: `${mean} × ${lead} = ${count(c.average)}` },
        { title: 'Standard deviation', text: `${sd} × √${lead} = ${dec(c.spread)}` },
        { title: 'Safety stock', text: `${s.z} × ${dec(c.spread)} = ${dec(s.z * c.spread)}, so ${c.safety}` },
        { title: 'Reorder point', text: `${count(c.average)} + ${c.safety} = ${count(c.level)}` },
      ],
      explanation: `The average grows with the days, and the deviation with their root. The safety stock is ${c.safety} units.`,
      answer: c.level,
      errors: [
        err(c.average + Math.round(s.z * sd), 'Used the deviation of a single day.', `It has to be brought to ${lead} days: × √${lead}.`, true),
        err(c.average + Math.round(s.z * sd * lead), `Multiplied the deviation by ${lead}.`, 'The variances are added, so the root of the days counts.'),
        err(c.average, 'Left out the safety stock.', 'Then stock would run out in every second case.'),
        err(c.average + Math.round(c.spread), 'Left out z.', `One deviation gives a chance of about 84% only.`),
        err(c.average + c.safety + mean, 'Counted one day too many.', `The lead time is ${lead} days.`),
      ],
    };
  },
  check: (q) => {
    const [mean, sd, lead] = [grab(q, /sells (\d+)/), grab(q, /of a day is (\d+)/), grab(q, /arrive (\d+) days/)];
    return mean * lead + Math.round(zOf(q) * Math.sqrt(lead * sd * sd));
  },
});

const turnover = figureTemplate({
  id: 'T30.turnover-with-safety-stock',
  conceptId: 'c3',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const m = pickDealer(rng);
    const [lot, runs, safety] = [20 * rng.int(8, 60), rng.int(6, 30), 5 * rng.int(4, 40)];
    if (safety > lot * 0.6) return null;
    const [demand, average] = [lot * runs, lot / 2 + safety];
    return {
      text: `${m.firm} sells ${count(demand)} ${m.goods} a year. It orders ${count(lot)} at a time and keeps a safety stock of ${safety}. How many **times a year** is the average stock turned over?`,
      conventions: ['Sales run evenly over the year. The safety stock is not used in an average cycle.'],
      hints: ['Which part of the stock goes up and down, and which part stays?'],
      working: [
        { title: 'Average stock', text: `${count(lot)} ÷ 2 + ${safety} = ${count(average)}` },
        { title: 'Turnover', text: `${count(demand)} ÷ ${count(average)} = ${dec(demand / average)}` },
      ],
      explanation: 'The lot swings between its full size and nil, so half of it counts. The safety stock is there all the time and counts in full.',
      answer: demand / average,
      errors: [
        err(demand / (lot / 2), 'Left out the safety stock.', `${safety} units are in the store all the time.`, true),
        err(demand / (lot + safety), 'Took the highest stock.', 'On average, only half of the lot is there.'),
        err(demand / ((lot + safety) / 2), 'Halved the safety stock as well.', 'It does not go up and down.'),
        err(runs, 'Gave the number of orders.', 'Turnover compares sales with the average stock.'),
      ],
    };
  },
  check: (q) => {
    const [d, lot, safety] = [grab(q, /sells ([\d,]+)/), grab(q, /orders ([\d,]+)/), grab(q, /safety stock of (\d+)/)];
    // Midway between the stock just before and just after a delivery.
    return d / ((safety + (safety + lot)) / 2);
  },
});

// ---------------------------------------------------------------- c4: chance and share

const CURVE = [0.5, 1, 1.5, 2, 2.5] as const;
const runsOut = figureTemplate({
  id: 'T30.chance-at-a-given-reorder-point',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PCT1,
  build(rng) {
    const m = pickDealer(rng);
    const k = rng.int(0, CURVE.length - 1);
    const z = at(CURVE, k);
    const [mean, sd, lead] = [5 * rng.int(8, 40), 2 * rng.int(3, 12), rng.pick([4, 9, 16, 25])];
    const total = sd * Math.sqrt(lead);
    if (sd > mean / 3 || !whole(z * total)) return null;
    const shown = CURVE.map((x) => Math.round(1000 * chanceBelow(x)) / 10);
    const enough = at(shown, k);
    const answer = Math.round(10 * (100 - enough)) / 10;
    const near = at(shown, k === 0 ? 1 : k - 1);
    return {
      text: `${m.firm} sells ${mean} ${m.goods} a day on average, with a standard deviation of ${sd}. The lead time is ${lead} days, and the firm orders when ${count(mean * lead + z * total)} are left. What is the chance that it **runs out** before the delivery arrives?`,
      tables: [table(['z', 'Chance that the need stays within the average + z deviations'], CURVE.map((x, i) => [toDecimals(x, 1), `${toDecimals(at(shown, i), 1)}%`]))],
      conventions: [NORMAL],
      hints: ['How large is the safety stock?', 'How many deviations of the lead time is that?'],
      working: [
        { title: 'Safety stock', text: `${count(mean * lead + z * total)} − ${mean} × ${lead} = ${count(z * total)}` },
        { title: 'Deviation of the lead time', text: `${sd} × √${lead} = ${total}` },
        { title: 'z', text: `${count(z * total)} ÷ ${total} = ${z}` },
        { title: 'Chance', text: `100% − ${toDecimals(enough, 1)}% = ${toDecimals(answer, 1)}%` },
      ],
      explanation: `In ${toDecimals(enough, 1)}% of all waits the stock is enough. In the others, more is asked for than is there.`,
      answer,
      errors: [
        err(enough, 'Gave the chance that the stock is enough.', 'The question asks for the opposite.', true),
        err(100 - near, 'Read the wrong line of the table.', `z is ${toDecimals(z, 1)}.`),
        err(50, 'Overlooked the safety stock.', 'Half of all waits would run out only if the firm ordered at the average need.'),
        err(answer / 2, 'Halved the chance, as for two sides of the curve.', 'The table gives the whole part below z. Only a high need is a problem.'),
        err(enough - 50, 'Gave the area between the middle and z.', 'The chance of running out lies beyond z.'),
      ],
    };
  },
  check: (q) => {
    const [mean, sd, lead, point] = [grab(q, /sells (\d+)/), grab(q, /deviation of (\d+)/), grab(q, /time is (\d+) days/), grab(q, /when ([\d,]+) are left/)];
    const z = (point - mean * lead) / Math.sqrt(lead * sd ** 2);
    const row = (q.prompt.tables?.[0]?.rows ?? []).find((r) => Math.abs(Number(r[0]) - z) < 1e-9);
    return Math.round(10 * (100 - parseFloat(row?.[1] ?? 'NaN'))) / 10;
  },
});

const dearer = figureTemplate({
  id: 'T30.cost-of-a-higher-chance',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickDealer(rng);
    const [low, high] = rng.pick([[at(SERVICES, 0), at(SERVICES, 1)], [at(SERVICES, 0), at(SERVICES, 3)], [at(SERVICES, 1), at(SERVICES, 4)], [at(SERVICES, 0), at(SERVICES, 4)], [at(SERVICES, 1), at(SERVICES, 3)]] as const);
    const [mean, days, lead, hold] = [10 * rng.int(10, 40), 10 * rng.int(1, 6), rng.pick([4, 9, 16, 25]), 5 * rng.int(2, 24)];
    const spreadL = days * Math.sqrt(lead);
    const more = (high.z - low.z) * spreadL;
    const answer = Math.round(more * hold);
    if (days > mean / 3 || !whole(more * hold, more * 10) || answer < 100) return null;
    return {
      text: `${m.firm} sells ${mean} ${m.goods} a day, with a standard deviation of ${days}. The lead time is ${lead} days. Holding a unit in stock costs ${rupees(hold)} a year. What does it cost in a year to raise the chance of not running out **from ${low.chance}% to ${high.chance}%**?`,
      conventions: [NORMAL, `Normal curve, one side: z = ${low.z} for ${low.chance}% and z = ${high.z} for ${high.chance}%.`, 'Do not round the safety stocks.'],
      hints: ['Only the safety stock changes. It is in the store all year round.'],
      working: [
        { title: 'Deviation of the lead time', text: `${days} × √${lead} = ${spreadL}` },
        { title: 'More safety stock', text: `(${high.z} − ${low.z}) × ${spreadL} = ${dec(more)}` },
        { title: 'Cost of a year', text: `${dec(more)} × ${rupees(hold)} = ${rupees(answer)}` },
      ],
      explanation: `${high.chance - low.chance} percentage points more cost ${rupees(answer)} a year. The closer to 100%, the dearer each further point gets.`,
      answer,
      errors: [
        err((answer * days) / spreadL, 'Used the deviation of a single day.', `The lead time is ${lead} days: × √${lead}.`, true),
        err(answer / 2, 'Halved the safety stock.', 'It does not go up and down like a lot. It counts in full.'),
        err(high.z * spreadL * hold, 'Gave the cost of the whole new safety stock.', `A part of it is held today for ${low.chance}%.`),
        err(low.z * spreadL * hold, 'Gave the cost of the present safety stock.', 'The question asks for the difference.'),
        err((answer * lead * days) / spreadL, `Multiplied the deviation by ${lead}.`, 'Take the root of the days.'),
      ],
    };
  },
  check: (q) => {
    const [sd, lead] = [grab(q, /deviation of (\d+)/), grab(q, /time is (\d+) days/)];
    const [z1 = NaN, z2 = NaN] = [...q.conventions.join(' ').matchAll(/z = ([\d.]+)/g)].map((m) => Number(m[1]));
    const hold = amounts(q)[0] as number;
    return Math.round((z2 * sd * Math.sqrt(lead) * hold - z1 * sd * Math.sqrt(lead) * hold) * 1e6) / 1e6;
  },
});

const served = computedTextTemplate({
  id: 'T30.share-of-demand-from-stock',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const m = pickDealer(rng);
    const got = drawUntil(() => {
      const sd = 20 * rng.int(2, 8);
      const lot = 50 * rng.int(4, 24);
      // The last line of the table has a chance of 98%, so that the goal can always be misread as a chance.
      const goal = rng.pick([95, 96, 97, 98]);
      const rows = [0, 0.25, 0.5, 1, 2.05].map((z) => ({ safety: Math.round(z * sd), chance: Math.round(1000 * chanceBelow(z)) / 10, short: Math.round(10 * shortageAt(z) * sd) / 10 }));
      const best = rows.findIndex((r) => 100 * (1 - r.short / lot) >= goal);
      const byChance = rows.findIndex((r) => r.chance >= goal);
      const clear = rows.every((r) => Math.abs(100 * (1 - r.short / lot) - goal) > 0.1);
      return best >= 1 && best <= 3 && clear && byChance > best ? { lot, goal, rows, best, lure: byChance } : null;
    });
    if (!got) return null;
    const { lot, goal, rows, best, lure } = got;
    const say = (i: number) => `${at(rows, i).safety} units`;
    const pct = (i: number) => `${dec(100 * (1 - at(rows, i).short / lot))}%`;
    const others = [0, 1, 2, 3, 4].filter((i) => i !== best && i !== lure).sort((a, b) => Math.abs(a - best) - Math.abs(b - best)).slice(0, 2) as [number, number];
    return {
      text: `${m.firm} orders ${count(lot)} ${m.goods} at a time. The table shows, for five safety stocks, the chance of not running out in an order cycle, and how many units customers ask for in vain in a cycle on average. The firm wants to serve **${goal}% of the demand** from stock. What is the smallest safety stock in the table that does this?`,
      tables: [table(['Safety stock', 'Chance of not running out', 'Units short in a cycle'], rows.map((r) => [String(r.safety), `${toDecimals(r.chance, 1)}%`, toDecimals(r.short, 1)]))],
      conventions: [`The demand of a cycle is ${count(lot)} units on average.`],
      hints: ['Is the goal about cycles without a shortage, or about units?'],
      working: [
        { title: 'Units that may be short', text: `${100 - goal}% of ${count(lot)} = ${dec(((100 - goal) * lot) / 100)}` },
        { title: `Safety stock of ${at(rows, best - 1).safety}`, text: `${toDecimals(at(rows, best - 1).short, 1)} units short: ${pct(best - 1)} served, too few` },
        { title: `Safety stock of ${at(rows, best).safety}`, text: `${toDecimals(at(rows, best).short, 1)} units short: ${pct(best)} served` },
      ],
      explanation: `With ${say(best)}, the firm runs out in ${dec(100 - at(rows, best).chance, 1)}% of the cycles, but then only a few units are missing. The share of the demand served is ${pct(best)}.`,
      correct: say(best),
      errors: [
        err(say(lure), 'Read the goal in the column of chances.', `The chance counts cycles. ${goal}% of the units are reached with much less stock.`, true),
        ...others.map((i) => err(say(i), i < best ? 'Took too little.' : 'Went further than needed.', `With ${say(i)}, ${pct(i)} of the demand is served.`)),
      ],
    };
  },
  check: (q) => {
    const [safety, , short] = [column(q, 0), 0, column(q, 2)];
    const allowed = (grab(q, /orders ([\d,]+)/) * (100 - (percents(q)[0] as number))) / 100;
    return `${safety[short.findIndex((x) => x <= allowed)]} units`;
  },
});

// ---------------------------------------------------------------- c5, c6: orders at a review

const SQUARES = [[1, 9], [4, 9], [4, 16], [9, 16], [9, 25], [16, 25], [16, 36], [25, 36], [4, 25]] as const;
const extraSafety = figureTemplate({
  id: 'T30.extra-safety-stock-of-reviews',
  conceptId: 'c5',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [lead, both] = rng.pick(SQUARES);
    const [mean, sd, s] = [5 * rng.int(12, 50), rng.int(5, 30), rng.pick(SERVICES)];
    if (sd > mean / 3) return null;
    const [a, b] = [Math.round(s.z * sd * Math.sqrt(lead)), Math.round(s.z * sd * Math.sqrt(both))];
    const half = [Math.sqrt(lead), Math.sqrt(both)].some((r) => Math.abs(((s.z * sd * r) % 1) - 0.5) < 0.03);
    if (half) return null;
    const T = both - lead;
    return {
      text: `${m.firm} watches its stock of ${m.goods} all the time and orders at a reorder point. The lead time is ${lead} ${lead === 1 ? 'day' : 'days'}. It now wants to look at the stock only **every ${T} days** and to order then. Sales vary with a standard deviation of ${sd} units a day. How much **more safety stock** does it need for the same chance of ${s.chance}%?`,
      conventions: [NORMAL, zNote(s), 'Round each of the two safety stocks to the nearest whole unit.'],
      hints: ['For how many days must the stock last in each system, from the moment of ordering?'],
      working: [
        { title: 'Reorder point', text: `${s.z} × ${sd} × √${lead} = ${dec(s.z * sd * Math.sqrt(lead))}, so ${a}` },
        { title: 'Review', text: `${s.z} × ${sd} × √(${T} + ${lead}) = ${dec(s.z * sd * Math.sqrt(both))}, so ${b}` },
        { title: 'More', text: `${b} − ${a} = ${b - a}` },
      ],
      explanation: `After a review, the next order comes only ${T} days later and arrives ${lead} ${lead === 1 ? 'day' : 'days'} after that. So the stock has to be safe for ${both} days instead of ${lead}.`,
      answer: b - a,
      errors: [
        err(b, 'Gave the whole new safety stock.', `${a} units of it are held already.`, true),
        err(Math.round(s.z * sd * Math.sqrt(T)), `Took the root of the ${T} days by themselves.`, 'Roots cannot be taken off one another in this way. Work out both safety stocks.'),
        err(Math.round(s.z * sd * Math.sqrt(T)) - a, 'Left the lead time out of the new system.', `The stock must last for ${T} + ${lead} days.`),
        err(Math.round(s.z * sd * T), `Multiplied the deviation by the ${T} days.`, 'The deviation grows with the root of the days.'),
        err(Math.round(sd * (Math.sqrt(both) - Math.sqrt(lead))), 'Left out z.', `The chance of ${s.chance}% needs ${s.z} deviations.`),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [lead, T, sd] = [grab(q, /time is (\d+)/), grab(q, /every (\d+) days/), grab(q, /deviation of (\d+)/)];
    const safe = (days: number) => Math.round(zOf(q) * Math.sqrt(days * sd * sd));
    return safe(T + lead) - safe(lead);
  },
});

const atReview = figureTemplate({
  id: 'T30.order-at-a-review',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    // The lead time is longer than the time between two checks, so the last order is still on its way.
    const [T, lead] = rng.pick([[4, 5], [7, 9], [6, 10], [10, 15], [12, 13], [7, 18], [14, 22], [15, 21]] as const);
    const both = T + lead;
    const [mean, sd, s] = [5 * rng.int(6, 30), rng.int(4, 20), rng.pick(SERVICES)];
    const c = cover({ mean, sd }, both, s.z, true);
    const onOrder = 10 * Math.round((mean * T * Math.floor(lead / T) * rng.pick([0.8, 0.9, 1, 1.1])) / 10);
    const inHand = 10 * Math.round((c.level - onOrder - mean * T * rng.pick([0.8, 0.9, 1.1, 1.2])) / 10);
    const answer = c.level - inHand - onOrder;
    if (inHand < 20 || sd > mean / 3 || answer < 50 || Math.abs(((s.z * c.spread) % 1) - 0.5) < 0.03) return null;
    return {
      text: `${m.firm} checks its stock of ${m.goods} every ${T} days and then places an order, which arrives after ${lead} days. It sells ${mean} a day on average, with a standard deviation of ${sd}. At today’s check, ${count(inHand)} are in the store and ${count(onOrder)} are on their way. How many should be ordered for a chance of ${s.chance}% of not running out?`,
      conventions: [NORMAL, zNote(s), NEAREST],
      hints: ['For how many days must the stock last until a later order can arrive?', 'What is there already, or will come?'],
      working: [
        { title: 'Days to be covered', text: `${T} + ${lead} = ${both}` },
        { title: 'Average sales', text: `${both} × ${mean} = ${count(c.average)}` },
        { title: 'Safety stock', text: `${s.z} × ${sd} × √${both} = ${dec(s.z * c.spread)}, so ${c.safety}` },
        { title: 'Order', text: `${count(c.average)} + ${c.safety} − ${count(inHand)} − ${count(onOrder)} = ${count(answer)}` },
      ],
      explanation: `Whatever is ordered at the next check arrives only in ${both} days. Until then, stock, goods on their way and this order must be enough.`,
      answer,
      errors: [
        err(answer + onOrder, 'Forgot the goods that are on their way.', `${count(onOrder)} units will arrive before the new order.`, true),
        err(mean * T + Math.round(s.z * sd * Math.sqrt(T)) - inHand - onOrder, `Covered only the ${T} days until the next check.`, `The next order takes ${lead} days more to arrive.`),
        err(mean * lead + Math.round(s.z * sd * Math.sqrt(lead)) - inHand - onOrder, 'Covered only the lead time.', `Between two checks, ${T} days pass without an order.`),
        err(c.average - inHand - onOrder, 'Left out the safety stock.', 'Sales may be higher than the average.'),
        err(c.average + Math.round(s.z * sd) - inHand - onOrder, 'Used the deviation of a single day.', `It has to be brought to ${both} days.`),
        err(c.level, 'Gave the level up to which stock is filled.', 'What is there and what is on its way has to come off.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [T, lead, mean, sd, hand, way] = [/every (\d+) days/, /after (\d+) days/, /sells (\d+)/, /deviation of (\d+)/, /, ([\d,]+) are in/, /and ([\d,]+) are on/].map((r) => grab(q, r)) as [number, number, number, number, number, number];
    return (T + lead) * mean + Math.round(zOf(q) * Math.sqrt((T + lead) * sd * sd)) - (hand + way);
  },
});

const averageOfReviews = figureTemplate({
  id: 'T30.average-stock-with-reviews',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickDealer(rng);
    const [week, weeks, safety, lead] = [10 * rng.int(4, 40), rng.pick([2, 3, 4, 5, 6]), 5 * rng.int(4, 40), rng.pick([1, 2])];
    const answer = (week * weeks) / 2 + safety;
    if (safety > week * weeks) return null;
    return {
      text: `${m.firm} sells ${count(week)} ${m.goods} a week. It orders every ${weeks} weeks, and goods arrive ${lead === 1 ? 'one week' : 'two weeks'} later. The safety stock is ${safety} units. What is the **average stock**?`,
      conventions: ['Sales run evenly. The safety stock is not used in an average cycle.'],
      hints: ['How much comes in with an average delivery?'],
      working: [
        { title: 'Average delivery', text: `${count(week)} × ${weeks} = ${count(week * weeks)}` },
        { title: 'Average stock', text: `${count(week * weeks)} ÷ 2 + ${safety} = ${count(answer)}` },
      ],
      explanation: 'Each order fills up what was sold since the last one. The lead time shifts the deliveries, but does not change the average of the stock in the store.',
      answer,
      errors: [
        err((week * weeks) / 2, 'Left out the safety stock.', `${safety} units are there all the time.`, true),
        err((week * (weeks + lead)) / 2 + safety, 'Added the lead time to the time between orders.', `A delivery comes every ${weeks} weeks.`),
        err(week * weeks + safety, 'Took the highest stock.', 'On average, half of a delivery is there.'),
        err((week * weeks + safety) / 2, 'Halved the safety stock as well.', 'It does not go up and down.'),
        err(week / 2 + safety, 'Used the sales of a single week.', `A delivery covers ${weeks} weeks.`),
      ],
    };
  },
  check: (q) => {
    const [week, T, safety] = [grab(q, /sells ([\d,]+)/), grab(q, /every (\d+) weeks/), grab(q, /stock is (\d+)/)];
    return (safety + safety + week * T) / 2;
  },
});

// ---------------------------------------------------------------- c7: prices that fall with the lot

const list = (xs: readonly number[]) => {
  const t = xs.map(count);
  return t.length === 1 ? `Only ${at(t, 0)}` : `${t.slice(0, -1).join(', ')} and ${at(t, -1)}`;
};
const lotsToCompare = computedTextTemplate({
  id: 'T30.lots-that-must-be-compared',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const m = pickDealer(rng);
    const c = priceCase(rng, 3);
    if (c === null) return null;
    const ideal = c.plans.map((x) => Math.round(x.ideal));
    const right = c.plans.filter((x) => x.fit !== 'beyond').map((x) => x.lot);
    const starts = c.bands.slice(1).map((b) => b.from);
    const wrong = [ideal, [at(ideal, 2)], starts, [at(ideal, c.at)]];
    if (new Set([right, ...wrong].map((x) => list(x))).size < 5) return null;
    return {
      text: `${m.firm} buys ${m.goods}. The price falls with the size of the order. The table shows the **economic lot** worked out with each price. For which lots does the firm have to work out the total cost of a year to be sure of the cheapest one?`,
      tables: [table(['Units in an order', 'Price of a unit', 'Economic lot at this price'], c.plans.map((x, i) => [bandText(c.bands, i), price(x.price), count(at(ideal, i))]))],
      conventions: ['Holding cost is a share of the price paid. Economic lots are rounded to whole units.'],
      hints: ['At which prices can the economic lot really be bought?', 'If it is too small for a price, which lot is the cheapest one there?'],
      working: c.plans.map((x, i) => ({
        title: `At ${price(x.price)}`,
        text: x.fit === 'yes' ? `${count(at(ideal, i))} is possible at this price` : x.fit === 'raise' ? `${count(at(ideal, i))} is too small for this price, so go up to ${count(x.from)}` : `${count(at(ideal, i))} units already cost less each, so this price drops out`,
      })),
      explanation: 'Start with the lowest price. Go up to its smallest lot, if the economic lot is too small. Go on with the next price until an economic lot is possible. Dearer prices cannot win after that.',
      correct: list(right),
      errors: [
        err(list(ideal), 'Took the economic lot at each price.', 'Some of these lots cannot be bought at the price with which they were worked out.', true),
        err(list(starts), 'Took the limits of the prices only.', `The economic lot of ${count(at(ideal, c.at))} is possible and may be the cheapest.`),
        err(list([at(ideal, c.at)]), 'Stopped at the economic lot that is possible.', 'A larger lot at a lower price may cost less in all.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((x) => Number(/[\d,.]+/.exec(x)?.[0]?.replace(/,/g, ''))));
    const out: number[] = [];
    for (let i = rows.length - 1; i >= 0; i--) {
      const [from, , lot] = rows[i] as [number, number, number];
      out.unshift(Math.max(from, lot));
      if (lot >= from) break;
    }
    return list(out);
  },
});

const cheapest = computedTextTemplate({
  id: 'T30.cheapest-lot-over-all-prices',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const m = pickDealer(rng);
    const c = priceCase(rng, 3);
    if (c === null) return null;
    const { buying, bands, plans, best } = c;
    const say = (lot: number, p: number) => `${count(lot)} units at ${price(p)}`;
    const open = plans.filter((x) => x.fit !== 'beyond').map((x) => ({ ...x, cost: costs(buying, x.lot, x.price) }));
    const low = at(plans, 2);
    const losers = open.filter((x) => x.lot !== best.lot);
    const spare = c.at === 1 ? [at(plans, 0)].map((x) => err(say(Math.round(x.ideal), x.price), 'Worked with the highest price.', `So many units already cost ${price(at(bands, 1).price)} each.`)) : [];
    const errors = [
      err(say(Math.round(low.ideal), low.price), 'Took the economic lot at the lowest price.', `This price is given only from ${count(low.from)} units on.`, true),
      ...losers.map((x) => err(say(x.lot, x.price), x.lot > best.lot ? 'Went for the lower price.' : 'Stopped too early on the way to larger lots.', `The year would cost ${rupees(x.cost.total)}, which is ${rupees(x.cost.total - best.total)} more.`)),
      ...spare,
    ].slice(0, 3);
    if (new Set([say(best.lot, best.price), ...errors.map((e) => e.value)]).size < 4) return null;
    return {
      text: `${m.firm} needs ${count(buying.demand)} ${m.goods} a year. An order costs ${rupees(buying.perOrder)}. Holding a unit for a year costs ${share(buying.rate)} of its price. The price of all units depends on the size of the order, as the table shows. Which order is the **cheapest over the year**?`,
      tables: [table(['Units in an order', 'Price of a unit'], bands.map((b, i) => [bandText(bands, i), price(b.price)]))],
      conventions: ['Demand is even, and each delivery comes in at once. Count price, orders and stock.'],
      hints: ['Work out the economic lot at the lowest price first. Can it be bought at this price?', 'Then compare the total cost of the lots that are possible.'],
      working: [
        ...[...plans].reverse().map((x) => ({
          title: `At ${price(x.price)}`,
          text: `√(2 × ${count(buying.demand)} × ${count(buying.perOrder)} ÷ (${share(buying.rate)} × ${price(x.price)})) = ${x.fit === 'yes' ? '' : 'about '}${count(Math.round(x.ideal))}: ${x.fit === 'yes' ? 'possible' : x.fit === 'raise' ? `too small, go up to ${count(x.from)}` : 'such a lot is cheaper already'}`,
        })),
        ...open.map((x) => ({ title: `${count(x.lot)} units`, text: `${rupees(x.cost.purchase)} + ${rupees(x.cost.ordering)} + ${rupees(x.cost.holding)} = ${rupees(x.cost.total)}` })),
      ],
      explanation: `${say(best.lot, best.price)} cost ${rupees(best.total)} a year, less than any other order.`,
      correct: say(best.lot, best.price),
      errors,
    };
  },
  check: (q) => {
    const bands = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ from: Number(/[\d,]+/.exec(r[0] ?? '')?.[0]?.replace(/,/g, '')), price: Number((r[1] ?? '').replace(/[^\d.]/g, '')) }));
    const d = grab(q, /needs ([\d,]+)/);
    const [order, rate] = [amounts(q)[0] as number, (percents(q)[0] as number) / 100];
    let best = { lot: 0, price: 0, total: Infinity };
    // Every lot from 1 on.
    for (let lot = 1; lot <= 3 * (at(bands, -1).from + 100); lot++) {
      const p = at(bands.filter((b) => b.from <= lot), -1).price;
      const total = d * p + (d / lot) * order + (lot / 2) * p * rate;
      if (total < best.total - 1e-7) best = { lot, price: p, total };
    }
    return `${count(best.lot)} units at ${price(best.price)}`;
  },
});

// ---------------------------------------------------------------- c8: goods that lose their value

const oneTooMany = figureTemplate({
  id: 'T30.loss-of-one-too-many-or-too-few',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = pickPerishable(rng);
    const c = seasonCase(rng);
    if (c === null) return null;
    const { cost, sale, left } = c.prices;
    const few = rng.bool();
    const answer = few ? sale - cost : cost - left;
    const other = few ? cost - left : sale - cost;
    return {
      text: `${m.firm} buys ${m.goods} ${m.before} at ${rupees(cost)} each and sells them at ${rupees(sale)}. What is left over goes for ${rupees(left)} each ${m.after}. What does the firm lose for each unit that it has **${few ? 'too few' : 'too many'}**?`,
      conventions: ['Only one order is possible. A customer who gets nothing does not come back for this purchase.'],
      hints: [few ? 'What would one more unit have brought, and what would it have cost?' : 'What was paid for the unit, and what does it still bring?'],
      working: [few ? { title: 'Lost for one too few', text: `${rupees(sale)} − ${rupees(cost)} = ${rupees(answer)}` } : { title: 'Lost for one too many', text: `${rupees(cost)} − ${rupees(left)} = ${rupees(answer)}` }],
      explanation: few ? 'The firm misses the profit on a unit that it could have sold.' : 'The firm paid for a unit and gets only a part of the money back.',
      answer,
      errors: [
        err(other, few ? 'Gave the loss for one too many.' : 'Gave the loss for one too few.', few ? 'Here a customer stands before an empty shelf.' : 'Here a unit is left over.', true),
        err(few ? sale : cost, few ? 'Took the whole price.' : 'Took the whole cost.', few ? 'The unit would have had to be bought first.' : `It still brings ${rupees(left)}.`),
        err(sale - left, 'Took the difference between the two selling prices.', few ? 'A missing unit costs its profit.' : 'The unit had no buyer at the full price, so the profit was never there.'),
        err(few ? cost : sale - cost + (cost - left) + left, few ? 'Took the cost of the unit.' : 'Took the full selling price.', few ? 'This money was not spent.' : 'There was no buyer for this unit.'),
      ],
    };
  },
  check: (q) => {
    const [cost, sale, left] = amounts(q) as [number, number, number];
    return q.prompt.text.includes('**too few**') ? sale - cost : cost - left;
  },
});

const sold = figureTemplate({
  id: 'T30.units-sold-on-average',
  conceptId: 'c8',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickPerishable(rng);
    const c = seasonCase(rng);
    if (c === null) return null;
    const { demand, chance } = c.season;
    const k = rng.int(1, 3);
    const order = at(demand, k);
    const answer = expectedSales(c.season, order);
    const mean = sum(demand.map((d, i) => d * at(chance, i)));
    if (!whole(answer)) return null;
    return {
      text: `${m.firm} has bought ${order} ${m.goods} ${m.before}. The table shows how large the demand may be. How many will it **sell on average**?`,
      tables: [table(['Demand (units)', 'Chance'], demand.map((d, i) => [String(d), share(at(chance, i))]))],
      conventions: ['No more can be bought later.'],
      hints: [`How many are sold if ${at(demand, 4)} are asked for?`],
      working: [
        { title: 'Units sold in each case', text: demand.map((d) => Math.min(d, order)).join(', ') },
        { title: 'Average', text: `${demand.map((d, i) => `${share(at(chance, i))} × ${Math.min(d, order)}`).join(' + ')} = ${dec(answer)}` },
      ],
      explanation: `The firm cannot sell more than ${order}. On average, ${dec(order - answer)} of them ${dec(order - answer) === '1' ? 'is' : 'are'} left over.`,
      answer: Math.round(answer),
      errors: [
        err(mean, 'Took the average demand.', `If more than ${order} are asked for, only ${order} can be sold.`, true),
        err(order, 'Expected to sell all of them.', 'In some cases, less is asked for.'),
        err(order - answer, 'Gave the units left over.', 'The question asks for those sold.'),
        err(sum(demand.map((d, i) => (d <= order ? d * at(chance, i) : 0))), `Left out the cases with a demand above ${order}.`, `In these cases, ${order} are sold.`),
        err(sum(demand.map((d) => Math.min(d, order))) / 5, 'Gave each case the same weight.', 'Use the chances in the table.'),
      ],
    };
  },
  check: (q) => {
    const order = grab(q, /bought (\d+)/);
    // Of the order, take off what is left over in each case.
    return Math.round((order - sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.max(0, order - Number(r[0])) * (parseFloat(r[1] ?? '') / 100)))) * 1e6) / 1e6;
  },
});

const howMany = computedTextTemplate({
  id: 'T30.how-many-to-buy-once',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const m = pickPerishable(rng);
    const c = seasonCase(rng);
    if (c === null) return null;
    const { season: { demand, chance }, prices: { cost, sale, left }, ratio, cumulative, best, index } = c;
    const likely = demand[chance.indexOf(Math.max(...chance))] as number;
    const flipped = demand[cumulative.findIndex((p) => p >= 1 - ratio)] as number;
    const say = (n: number) => `${n}`;
    const errors = [
      err(say(at(demand, index - 1)), 'Stopped one step too early in the table.', `The chance that ${at(demand, index - 1)} are enough is ${share(at(cumulative, index - 1))}, which is still below ${share(ratio)}.`, true),
      ...(flipped !== best ? [err(say(flipped), 'Put the loss for one too many above the line.', `The loss for one too few is ${rupees(sale - cost)} and stands above the line.`)] : []),
      ...(likely !== best ? [err(say(likely), 'Took the demand with the highest chance.', 'What counts are the two losses, and not only the likeliest case.')] : []),
      err(say(at(demand, 4)), 'Wanted to serve each customer.', `The last units would be left over in most cases, at a loss of ${rupees(cost - left)} each.`),
      err(say(at(demand, index + 1)), 'Went one step too far.', `${best} are already enough with a chance of ${share(at(cumulative, index))}.`),
      err(say(at(demand, 0)), 'Bought only what is sure to be sold.', 'More units bring more than they cost on average.'),
    ].filter((e, i, all) => all.findIndex((x) => x.value === e.value) === i && e.value !== say(best)).slice(0, 3);
    if (errors.length < 3) return null;
    return {
      text: `${m.firm} can order ${m.goods} only once ${m.before}. A unit costs ${rupees(cost)} and is sold for ${rupees(sale)}. What is left over brings ${rupees(left)} each. How many should be ordered to earn the most **on average**?`,
      tables: [table(['Demand (units)', 'Chance'], demand.map((d, i) => [String(d), share(at(chance, i))]))],
      conventions: ['Only the numbers in the table are to be chosen from. Lost customers cost no more than the profit missed.'],
      hints: ['What is lost for one unit too few, and for one too many?', 'Add up the chances and stop where the ratio is reached.'],
      working: [
        { title: 'One too few', text: `${rupees(sale)} − ${rupees(cost)} = ${rupees(sale - cost)}` },
        { title: 'One too many', text: `${rupees(cost)} − ${rupees(left)} = ${rupees(cost - left)}` },
        { title: 'Critical ratio', text: `${rupees(sale - cost)} ÷ ${rupees(sale - left)} = ${share(ratio)}` },
        { title: 'Chances added up', text: demand.slice(0, index + 1).map((d, i) => `${d}: ${share(at(cumulative, i))}`).join('; ') },
      ],
      explanation: `${best} is the first number whose chance of being enough reaches ${share(ratio)}.`,
      correct: say(best),
      errors,
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[0]), parseFloat(r[1] ?? '') / 100] as const);
    const [cost, sale, left] = amounts(q) as [number, number, number];
    const profit = (n: number) => sum(rows.map(([d, p]) => p * (Math.min(d, n) * sale + Math.max(0, n - d) * left))) - n * cost;
    return String(rows.map(([d]) => d).reduce((a, b) => (profit(b) > profit(a) ? b : a)));
  },
});

const averageProfit = figureTemplate({
  id: 'T30.average-profit-of-an-order',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickPerishable(rng);
    const c = seasonCase(rng);
    if (c === null) return null;
    const { season, season: { demand, chance }, prices, prices: { cost, sale, left } } = c;
    const order = at(demand, rng.int(1, 3));
    const sells = expectedSales(season, order);
    const answer = Math.round(expectedProfit(season, prices, order) * 1e6) / 1e6;
    if (!whole(sells, answer) || answer < 200) return null;
    const units = Math.round(sells);
    return {
      text: `${m.firm} buys ${order} ${m.goods} ${m.before} at ${rupees(cost)} each and sells them at ${rupees(sale)}. What is left over goes for ${rupees(left)} each ${m.after}. What is the **average profit** of this order?`,
      tables: [table(['Demand (units)', 'Chance'], demand.map((d, i) => [String(d), share(at(chance, i))]))],
      conventions: ['No more can be bought later. Average = each case weighed with its chance.'],
      hints: ['How many are sold on average, and how many are left over?'],
      working: [
        { title: 'Sold on average', text: `${demand.map((d, i) => `${share(at(chance, i))} × ${Math.min(d, order)}`).join(' + ')} = ${units}` },
        { title: 'Left over', text: `${order} − ${units} = ${order - units}` },
        { title: 'Profit', text: `${units} × ${rupees(sale - cost)} − ${order - units} × ${rupees(cost - left)} = ${rupees(answer)}` },
      ],
      explanation: `Each unit sold earns ${rupees(sale - cost)}, and each unit left over loses ${rupees(cost - left)}.`,
      answer,
      errors: [
        err(order * (sale - cost), 'Expected all units to be sold.', `On average, ${order - units} ${order - units === 1 ? 'is' : 'are'} left over.`, true),
        err(units * (sale - cost), 'Left out the loss on what remains.', `${order - units} ${order - units === 1 ? 'unit loses' : 'units lose'} ${rupees(cost - left)} each.`),
        err(units * sale - order * cost, 'Forgot what the left-over units still bring.', `They bring ${rupees(left)} each.`),
        err(units * (sale - cost) - (order - units) * cost, 'Counted the whole cost of the left-over units as lost.', `They still bring ${rupees(left)} each.`),
        err(units * (sale - cost) + (order - units) * left, 'Added what the left-over units bring, without their cost.', `Each of them has cost ${rupees(cost)}.`),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const order = grab(q, /buys (\d+)/);
    const [cost, sale, left] = amounts(q) as [number, number, number];
    return Math.round(sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => (parseFloat(r[1] ?? '') / 100) * (Math.min(order, Number(r[0])) * sale + Math.max(0, order - Number(r[0])) * left - order * cost))) * 1e6) / 1e6;
  },
});

const averageLoss = figureTemplate({
  id: 'T30.average-loss-of-an-order',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickPerishable(rng);
    const c = seasonCase(rng);
    if (c === null) return null;
    const { season, season: { demand, chance }, prices, prices: { cost, sale, left } } = c;
    const [few, many] = [sale - cost, cost - left];
    const order = at(demand, rng.int(1, 3));
    const mean = (f: (d: number) => number) => Math.round(sum(demand.map((d, i) => f(d) * at(chance, i))) * 1e6) / 1e6;
    const [short, over] = [mean((d) => Math.max(0, d - order)), mean((d) => Math.max(0, order - d))];
    const answer = Math.round(expectedLoss(season, prices, order) * 1e6) / 1e6;
    if (!whole(short, over) || few === many) return null;
    const lossOf = (d: number) => (d < order ? (order - d) * many : (d - order) * few);
    return {
      text: `${m.firm} buys ${order} ${m.goods} ${m.before}. Each unit too few loses ${rupees(few)} of profit, and each unit left over loses ${rupees(many)}. What is the **average loss** of this order from units too few and too many?`,
      tables: [table(['Demand (units)', 'Chance'], demand.map((d, i) => [String(d), share(at(chance, i))]))],
      conventions: ['No more can be bought later. Average = each case weighed with its chance.'],
      hints: ['For each demand: is the order too large or too small, and by how many units?'],
      working: [
        { title: 'Loss in each case', text: demand.map((d) => (d === order ? `${d}: nil` : `${d}: ${Math.abs(order - d)} × ${rupees(d < order ? many : few)} = ${rupees(lossOf(d))}`)).join('; ') },
        { title: 'Average', text: `${demand.map((d, i) => `${share(at(chance, i))} × ${count(lossOf(d))}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: 'The order with the lowest average loss is also the one with the highest average profit.',
      answer,
      errors: [
        err(over * many, 'Counted only the units left over.', `If more than ${order} are asked for, profit is missed as well.`, true),
        err(short * few, 'Counted only the units too few.', `If fewer than ${order} are asked for, units are left over.`),
        err(over * few + short * many, 'Changed the two losses round.', `A unit left over loses ${rupees(many)}, and a unit too few ${rupees(few)}.`),
        err(sum(demand.map(lossOf)) / 5, 'Gave each case the same weight.', 'Use the chances in the table.'),
        err(sum(demand.map(lossOf)), 'Added the losses of all cases.', 'Only one of the cases will happen. Weigh each with its chance.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const order = grab(q, /buys (\d+)/);
    const [few, many] = amounts(q) as [number, number];
    const mean = (f: (d: number) => number) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => (parseFloat(r[1] ?? '') / 100) * f(Number(r[0]))));
    // What a sure forecast would earn, less what this order earns.
    const sells = mean((d) => Math.min(d, order));
    return Math.round((mean((d) => d) * few - (sells * few - (order - sells) * many)) * 1e6) / 1e6;
  },
});

export const figureTemplates: Template[] = [
  spread, pointFromTotals, oneTooMany, shorter, pointFromDays, turnover, runsOut, atReview, averageOfReviews, lotsToCompare, sold, dearer, served, extraSafety, cheapest, howMany, averageProfit, averageLoss,
].map(twoMarks);
