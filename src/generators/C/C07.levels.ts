/** C07 figure templates on stock levels and stock turnover, and the refill of a sub-store kept on the imprest plan. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { stockLevels, stockTurnover } from '@/engine/costing/material';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, money, pickFirm, rupees, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { DAYS, TIMES, levelCase, levelTable, num, pickItem, type LevelCase } from './C07.shared';

const MID_LEAD = 'Normal lead time is midway between the minimum and the maximum.';
const LEVEL_RULE = 'Levels are worked by the usual formulas, with no other safety stock.';
const levels = (c: LevelCase) => stockLevels(c.usage, c.lead, c.lot);

// ---------------------------------------------------------------- c2

const imprest = figureTemplate({
  id: 'C07.refill-of-sub-store', conceptId: 'c2', difficulty: 'easy', format: COUNT,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const fixed = rng.step(400, 1200, 100);
    const issued = Math.round((fixed * (0.4 + 0.4 * rng.next())) / 10) * 10;
    const back = 5 * rng.int(4, 14);
    const need = issued - back;
    return {
      text: `${f} runs a sub-store on the imprest system. Its fixed stock of ${i.name} is ${count(fixed)} ${i.many}, and the week began at that figure. During the week it issued ${count(issued)} ${i.many} to the shop floor, and ${count(back)} ${i.many} came back unused. How many ${i.many} should it draw from the central store at the week end?`,
      conventions: ['Nothing was lost, and nothing else was received.'],
      hints: ['An imprest system brings the stock back to its fixed figure.'],
      working: [
        { title: 'Stock at the week end', text: `${count(fixed)} − ${count(issued)} + ${count(back)} = ${count(fixed - need)} ${i.many}` },
        { title: 'To draw', text: `${count(fixed)} − ${count(fixed - need)} = ${count(need)} ${i.many}` },
      ],
      explanation: `The sub-store draws just what was really used, ${count(need)} ${i.many}, which takes it back to ${count(fixed)}.`,
      answer: need,
      errors: [
        err(issued, 'Drew the whole quantity issued.', 'What came back is in stock again and need not be replaced.', true),
        err(issued + back, 'Added the returns to the issues.', 'Returns raise the stock, so less has to be drawn.'),
        err(fixed - need, 'Gave the stock left at the week end.', 'That is what the sub-store still has. It draws the shortfall from the fixed figure.'),
        err(fixed, 'Drew the full fixed stock.', 'Some stock is left, so a full refill would go above the fixed figure.'),
        err(fixed - issued, 'Took the stock left before the returns.', 'The question asks what is missing from the fixed stock, not what is left.'),
      ],
    };
  },
  check: (q) => grab(q, /issued ([\d,]+)/) - grab(q, /floor, and ([\d,]+)/),
});

// ---------------------------------------------------------------- c3

const reorder = figureTemplate({
  id: 'C07.reorder-level', conceptId: 'c3', difficulty: 'easy', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const answer = levels(c).reorder;
    return {
      text: `${f} buys ${i.name} from one supplier. At what stock should it place a new order, so that production does not stop even if both usage and delivery are at their worst?`,
      tables: [levelTable(c, i, ['normal', 'max'], ['normal', 'max'])],
      conventions: [LEVEL_RULE],
      hints: ['The stock must last through the longest wait at the fastest use.'],
      working: [{ title: 'Reorder level', text: `Maximum usage × maximum lead time = ${count(u.max)} × ${l.max} = ${count(answer)} ${i.many}` }],
      explanation: `If the order takes ${l.max} ${c.per}s and ${count(u.max)} ${i.many} go out each ${c.per}, ${count(answer)} ${i.many} are needed before it comes.`,
      answer,
      errors: [
        err(u.normal * l.normal, 'Used normal usage and normal lead time.', 'That covers an ordinary wait only. The reorder level has to cover the worst case.', true),
        err(u.max * l.normal, 'Used the normal lead time.', 'The delivery may take the longest time.'),
        err(u.normal * l.max, 'Used normal usage.', 'Usage may be at its highest during the wait.'),
        err(answer + c.lot, 'Added the reorder quantity.', 'The quantity ordered comes in later. It is part of the maximum level, not of the reorder level.'),
        err(u.max * (l.normal + l.max), 'Added the two lead times.', 'Only one delivery is awaited, for the longest time at most.'),
      ],
    };
  },
  check: (q) => num(q, 'Maximum usage') * num(q, 'Maximum lead time'),
});

const minimum = figureTemplate({
  id: 'C07.minimum-level', conceptId: 'c3', difficulty: 'medium', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const r = levels(c);
    return {
      text: `These figures are for ${i.name} at ${f}. What is the minimum stock level?`,
      tables: [levelTable(c, i, ['min', 'normal', 'max'], ['min', 'max'])],
      conventions: [LEVEL_RULE, MID_LEAD],
      hints: ['Find the reorder level first.', 'What is left on the day the goods arrive, if all goes as usual?'],
      working: [
        { title: 'Reorder level', text: `${count(u.max)} × ${l.max} = ${count(r.reorder)}` },
        { title: 'Normal lead time', text: `(${l.min} + ${l.max}) ÷ 2 = ${l.normal} ${c.per}s` },
        { title: 'Minimum level', text: `${count(r.reorder)} − ${count(u.normal)} × ${l.normal} = ${count(r.minimum)} ${i.many}` },
      ],
      explanation: `The order goes out at ${count(r.reorder)} ${i.many}. In a normal wait ${count(u.normal * l.normal)} are used, so ${count(r.minimum)} are left as a cushion.`,
      answer: r.minimum,
      errors: [
        err(r.reorder - u.normal * l.max, 'Took off normal usage for the longest lead time.', 'The minimum level rests on a normal wait; the longest wait is already in the reorder level.', true),
        err(r.reorder - u.min * l.min, 'Took off the lowest usage in the shortest time.', 'Those two belong to the maximum level.'),
        err(r.reorder - u.max * l.normal, 'Took off maximum usage.', 'Normal usage is taken off, because the level describes an ordinary cycle.'),
        err(r.reorder, 'Stopped at the reorder level.', 'Stock goes on falling while the order is on its way.'),
        err(u.normal * l.normal, 'Gave the usage in a normal lead time.', 'That is what is taken off the reorder level.'),
        err(r.reorder - u.normal * l.min, 'Took off normal usage for the shortest lead time.', 'The normal lead time is midway between the two given.'),
      ],
    };
  },
  check: (q) => num(q, 'Maximum usage') * num(q, 'Maximum lead time') - (num(q, 'Normal usage') * (num(q, 'Minimum lead time') + num(q, 'Maximum lead time'))) / 2,
});

const maximum = figureTemplate({
  id: 'C07.maximum-level', conceptId: 'c3', difficulty: 'complex', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const r = levels(c);
    return {
      text: `${f} sets stock levels for ${i.name} from the figures below. What is the maximum stock level?`,
      tables: [levelTable(c, i, ['normal', 'max'], ['min', 'max'])],
      conventions: [LEVEL_RULE, 'Normal usage is midway between the minimum and the maximum.'],
      hints: ['Work back from normal usage to the minimum usage.', 'Stock is at its highest when little was used and the goods came early.'],
      working: [
        { title: 'Minimum usage', text: `2 × ${count(u.normal)} − ${count(u.max)} = ${count(u.min)} ${i.many} a ${c.per}` },
        { title: 'Reorder level', text: `${count(u.max)} × ${l.max} = ${count(r.reorder)}` },
        { title: 'Maximum level', text: `${count(r.reorder)} + ${count(c.lot)} − ${count(u.min)} × ${l.min} = ${count(r.maximum)} ${i.many}` },
      ],
      explanation: `After the order goes out at ${count(r.reorder)}, at least ${count(u.min * l.min)} ${i.many} are used before ${count(c.lot)} come in. Stock can reach ${count(r.maximum)}.`,
      answer: r.maximum,
      errors: [
        err(r.reorder + c.lot - u.normal * l.min, 'Used normal usage in place of minimum usage.', 'Stock is highest when usage is lowest. Work out the minimum usage from the normal and the maximum.', true),
        err(r.reorder + c.lot, 'Took nothing off for the lead time.', 'Some stock is used while the order is on its way, even at the slowest rate.'),
        err(r.reorder + c.lot - u.min * l.max, 'Used the longest lead time.', 'Stock is highest when the goods come early.'),
        err(r.reorder + c.lot + u.min * l.min, 'Added the usage in the lead time.', 'Usage lowers the stock.'),
        err(r.reorder - u.min * l.min, 'Left out the reorder quantity.', 'The lot that arrives is what lifts the stock to its highest.'),
      ],
    };
  },
  check(q) {
    const least = 2 * num(q, 'Normal usage') - num(q, 'Maximum usage');
    return num(q, 'Maximum usage') * num(q, 'Maximum lead time') + num(q, 'Reorder quantity') - least * num(q, 'Minimum lead time');
  },
});

const average = figureTemplate({
  id: 'C07.average-stock-level', conceptId: 'c3', difficulty: 'complex', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const r = levels(c);
    if (r.average % 1 !== 0) return null;
    return {
      text: `From these figures for ${i.name} at ${f}, find the average stock level.`,
      tables: [levelTable(c, i, ['min', 'normal', 'max'], ['min', 'normal', 'max'])],
      conventions: [LEVEL_RULE, 'The average level is midway between the minimum and the maximum level.'],
      hints: ['Three levels are needed on the way: reorder, minimum and maximum.'],
      working: [
        { title: 'Reorder level', text: `${count(u.max)} × ${l.max} = ${count(r.reorder)}` },
        { title: 'Minimum level', text: `${count(r.reorder)} − ${count(u.normal)} × ${l.normal} = ${count(r.minimum)}` },
        { title: 'Maximum level', text: `${count(r.reorder)} + ${count(c.lot)} − ${count(u.min)} × ${l.min} = ${count(r.maximum)}` },
        { title: 'Average level', text: `(${count(r.minimum)} + ${count(r.maximum)}) ÷ 2 = ${count(r.average)} ${i.many}` },
      ],
      explanation: `Stock moves between ${count(r.minimum)} and ${count(r.maximum)} ${i.many}, so its middle is ${count(r.average)}.`,
      answer: r.average,
      errors: [
        err((r.reorder + r.maximum) / 2, 'Took the middle of the reorder and the maximum level.', 'Stock goes on falling below the reorder level, down to the minimum level.', true),
        err(r.maximum / 2, 'Took half the maximum level.', 'Stock does not fall to nothing; it stops at the minimum level in a normal cycle.'),
        err((r.minimum + r.reorder) / 2, 'Took the middle of the minimum and the reorder level.', 'Stock rises above the reorder level when the goods come in.'),
        err((r.maximum - r.minimum) / 2, 'Halved the difference between the two levels.', 'The two levels are added before halving.'),
        err((r.minimum + r.reorder + c.lot) / 2, 'Forgot the usage in the shortest lead time when finding the maximum level.', 'Minimum usage for the minimum lead time comes off the maximum level.'),
      ],
    };
  },
  check(q) {
    const g = (k: string) => num(q, `${k} usage`) * num(q, `${k} lead time`);
    return g('Maximum') + (num(q, 'Reorder quantity') - g('Normal') - g('Minimum')) / 2;
  },
});

const danger = figureTemplate({
  id: 'C07.danger-level', conceptId: 'c3', difficulty: 'easy', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const rush = Math.max(1, l.min - rng.int(0, 2));
    if (rush >= l.normal) return null;
    const t = levelTable(c, i, ['min', 'normal', 'max'], ['normal', 'max'], false);
    return {
      text: `${f} stops ordinary issues of ${i.name} at the danger level and sends out for an emergency supply. What is the danger level?`,
      tables: [table(t.head, [...t.rows, ['Lead time for an emergency purchase', `${rush} ${c.per}${rush === 1 ? '' : 's'}`]])],
      conventions: ['The danger level is set on normal usage.'],
      hints: ['How long does an emergency supply take to come?'],
      working: [{ title: 'Danger level', text: `Normal usage × emergency lead time = ${count(u.normal)} × ${rush} = ${count(u.normal * rush)} ${i.many}` }],
      explanation: `An emergency supply takes ${rush} ${c.per}${rush === 1 ? '' : 's'}, and ${count(u.normal * rush)} ${i.many} last just that long at the normal rate.`,
      answer: u.normal * rush,
      errors: [
        err(u.normal * l.normal, 'Used the ordinary lead time.', 'At the danger level the firm buys in a hurry, so the emergency time counts.', true),
        err(u.max * rush, 'Used maximum usage.', 'The level is set on normal usage, as the question says.'),
        err(u.min * rush, 'Used minimum usage.', 'The level is set on normal usage, as the question says.'),
        err(u.normal * l.max, 'Used the longest ordinary lead time.', 'That time belongs to the reorder level.'),
      ],
    };
  },
  check: (q) => num(q, 'Normal usage') * num(q, 'Lead time for an emergency purchase'),
});

const usageBack = figureTemplate({
  id: 'C07.usage-from-levels', conceptId: 'c3', difficulty: 'medium', format: COUNT,
  build(rng) {
    const [f, i, c] = [pickFirm(rng), pickItem(rng), levelCase(rng)];
    const { usage: u, lead: l } = c;
    const r = levels(c);
    return {
      text: `At ${f} the reorder level of ${i.name} is ${count(r.reorder)} ${i.many} and the minimum level is ${count(r.minimum)} ${i.many}. Suppliers normally deliver in ${l.normal} ${c.per}s and never take more than ${l.max} ${c.per}s. What is the normal usage a ${c.per}?`,
      conventions: [LEVEL_RULE],
      hints: ['Between placing the order and getting the goods, stock falls from one level to the other.'],
      working: [
        { title: 'Used in a normal lead time', text: `${count(r.reorder)} − ${count(r.minimum)} = ${count(r.reorder - r.minimum)} ${i.many}` },
        { title: 'Normal usage', text: `${count(r.reorder - r.minimum)} ÷ ${l.normal} = ${count(u.normal)} ${i.many} a ${c.per}` },
      ],
      explanation: `In a normal wait stock falls by ${count(r.reorder - r.minimum)} ${i.many}, which is ${count(u.normal)} a ${c.per}.`,
      answer: u.normal,
      errors: [
        err(u.max, 'Divided the reorder level by the longest lead time.', 'That gives the maximum usage.', true),
        err(r.reorder / l.normal, 'Divided the whole reorder level by the normal lead time.', 'Stock does not run out in a normal wait. It falls only to the minimum level.'),
        err((r.reorder - r.minimum) / l.max, 'Divided by the longest lead time.', 'The fall to the minimum level happens in a normal lead time.'),
        err(r.minimum / l.normal, 'Divided the minimum level by the normal lead time.', 'The minimum level is what is left, not what is used.'),
      ],
    };
  },
  check: (q) => (grab(q, /is ([\d,]+) \w+ and/) - grab(q, /minimum level is ([\d,]+)/)) / grab(q, /deliver in (\d+)/),
});

// ---------------------------------------------------------------- c7

const STOCK_VALUE = 'Average stock is the average of opening and closing stock.';
const stockCase = (rng: Parameters<typeof pickFirm>[0], times: readonly number[]) => {
  const average = rng.step(20_000, 90_000, 5000);
  const t = rng.pick(times);
  const gap = rng.pick([-1, 1]) * 1000 * rng.int(3, Math.floor(average / 3000));
  const [opening, closing] = [average - gap, average + gap];
  const consumed = average * t;
  return { average, times: t, opening, closing, consumed, purchases: consumed + closing - opening };
};

const turnover = figureTemplate({
  id: 'C07.stock-turnover', conceptId: 'c7', difficulty: 'easy', format: TIMES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const s = stockCase(rng, [2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8]);
    const r = stockTurnover(s.opening, s.purchases, s.closing);
    return {
      text: `What is the stock turnover ratio of ${i.name} at ${f} for the year?`,
      tables: [money([['Opening stock', s.opening], ['Purchases', s.purchases], ['Closing stock', s.closing]])],
      conventions: [STOCK_VALUE],
      hints: ['Material used, not material bought, is compared with the average stock.'],
      working: [
        { title: 'Material used', text: `${rupees(s.opening)} + ${rupees(s.purchases)} − ${rupees(s.closing)} = ${rupees(r.consumed)}` },
        { title: 'Average stock', text: `(${rupees(s.opening)} + ${rupees(s.closing)}) ÷ 2 = ${rupees(r.average)}` },
        { title: 'Turnover', text: `${rupees(r.consumed)} ÷ ${rupees(r.average)} = ${toDecimals(r.times, 1)} times` },
      ],
      explanation: `The average stock was used up and replaced ${toDecimals(r.times, 1)} times in the year.`,
      answer: r.times,
      errors: [
        err(s.consumed / s.closing, 'Divided by the closing stock alone.', 'One day’s stock may be unusual, so the average of the year is used.', true),
        err(s.purchases / s.average, 'Used purchases in place of material used.', 'Part of what was bought may still be in stock.'),
        err(s.consumed / s.opening, 'Divided by the opening stock alone.', 'The average of opening and closing stock is used.'),
        err(s.consumed / (2 * s.average), 'Added the two stocks but did not halve them.', 'An average of two figures is half their sum.'),
        err((s.opening + s.purchases) / s.average, 'Did not take off the closing stock.', 'What is left at the end was not used.'),
      ],
    };
  },
  check: (q) => (2 * (val(q, 'Opening stock') + val(q, 'Purchases') - val(q, 'Closing stock'))) / (val(q, 'Opening stock') + val(q, 'Closing stock')),
});

const daysHeld = figureTemplate({
  id: 'C07.days-of-stock-held', conceptId: 'c7', difficulty: 'medium', format: DAYS,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const s = stockCase(rng, [3, 4, 5, 6, 8, 9, 10]);
    const days = 360 / s.times;
    return {
      text: `${f} wants to know how long its ${i.name} ${i.many === 'kg' ? 'lies' : 'lie'} in store before use. For how many days’ use, on average, was stock held during the year?`,
      tables: [money([['Opening stock', s.opening], ['Purchases', s.purchases], ['Closing stock', s.closing]])],
      conventions: [STOCK_VALUE, 'Take a year of 360 days.'],
      hints: ['Find how many times the average stock was used up in the year.'],
      working: [
        { title: 'Material used', text: `${rupees(s.opening)} + ${rupees(s.purchases)} − ${rupees(s.closing)} = ${rupees(s.consumed)}` },
        { title: 'Turnover', text: `${rupees(s.consumed)} ÷ ${rupees(s.average)} = ${s.times} times` },
        { title: 'Days held', text: `360 ÷ ${s.times} = ${days} days` },
      ],
      explanation: `The stock was used up ${s.times} times in 360 days, so it lasted ${days} days each time.`,
      answer: days,
      errors: [
        err((360 * s.closing) / s.consumed, 'Used the closing stock in place of the average.', 'The question asks about the year as a whole, so the average stock is used.', true),
        err((360 * s.average) / s.purchases, 'Used purchases in place of material used.', 'Take the change in stock into account to find what was used.'),
        err((720 * s.average) / s.consumed, 'Added the two stocks but did not halve them.', 'An average of two figures is half their sum.'),
        err((360 * s.opening) / s.consumed, 'Used the opening stock in place of the average.', 'Opening stock is only where the year began.'),
        err((360 * s.average) / (s.opening + s.purchases), 'Did not take off the closing stock.', 'What is left at the end was not used.'),
      ],
    };
  },
  check: (q) => (180 * (val(q, 'Opening stock') + val(q, 'Closing stock'))) / (val(q, 'Opening stock') + val(q, 'Purchases') - val(q, 'Closing stock')),
});

const closingForTarget = figureTemplate({
  id: 'C07.closing-stock-for-target', conceptId: 'c7', difficulty: 'complex', format: RUPEES,
  build(rng) {
    const [f, i] = [pickFirm(rng), pickItem(rng)];
    const old = rng.pick([3, 4, 5]);
    const target = old + rng.pick([1, 2, 3]);
    const average = 1000 * rng.int(20, 60);
    const consumed = average * target;
    // Opening stock lies above the target average, as it does when stock has been turning too slowly.
    const opening = average + 1000 * rng.int(3, Math.floor(average / 2000));
    const closing = 2 * average - opening;
    return {
      text: `${f} turned over its stock of ${i.name} ${old} times last year and wants to reach ${target} times this year. It opened the year with stock of ${rupees(opening)} and expects to use material worth ${rupees(consumed)}. What should the closing stock be?`,
      conventions: [STOCK_VALUE],
      hints: ['First find the average stock that gives the wanted ratio.', 'Opening and closing stock together are twice the average.'],
      working: [
        { title: 'Average stock needed', text: `${rupees(consumed)} ÷ ${target} = ${rupees(average)}` },
        { title: 'Opening and closing together', text: `2 × ${rupees(average)} = ${rupees(2 * average)}` },
        { title: 'Closing stock', text: `${rupees(2 * average)} − ${rupees(opening)} = ${rupees(closing)}` },
      ],
      explanation: `An average of ${rupees(average)} is needed. The year began above that, so it has to end as far below it: ${rupees(closing)}.`,
      answer: closing,
      errors: [
        err(average, 'Took the average stock as the closing stock.', 'The year opened above the average, so it must close below it.', true),
        err((2 * consumed) / old - opening, 'Used last year’s ratio.', 'The target is the new ratio.'),
        err((opening + average) / 2, 'Took the middle of the opening stock and the wanted average.', 'The average lies midway between opening and closing stock, not the other way round.'),
        err(opening - average, 'Took only the fall needed from opening stock to the average.', 'The closing stock is as far below the average as the opening stock is above it.'),
        err(closing / 2, 'Halved the result once more.', 'Twice the average, less the opening stock, is the closing stock itself.'),
      ],
    };
  },
  check: (q) => (2 * (amounts(q)[1] ?? NaN)) / grab(q, /reach (\d+) times/) - (amounts(q)[0] ?? NaN),
});

export const levelTemplates: Template[] = [
  imprest, reorder, minimum, maximum, average, danger, usageBack, turnover, daysHeld, closingForTarget,
].map((t) => twoMarks(t));
