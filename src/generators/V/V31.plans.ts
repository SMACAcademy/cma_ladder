/** V31 figure templates on plans over a run of prices: buy and hold, constant mix, constant proportion, the floor and the multiple. */
import { table } from '@/content/rich';
import { buyAndHold, constantMix, constantProportion, fallToFloor } from '@/engine/investment/allocation';
import type { Template } from '../api';
import {
  LAKH, NO_COSTS, PERCENT_1, RUPEES, at, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, keyedText, patiently, percents, pickPerson, plain, rate, rupees, twoMarks,
} from './V28.shared';

const near = (x: number) => Math.round(x);
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);
const BILLS = 'The treasury bills keep their value in this short time.';
const last = <T>(xs: readonly T[]): T => xs[xs.length - 1] as T;
const move = (m: number) => (m < 0 ? `fall by ${-m}%` : `rise by ${m}%`);
/** All moves of prices in the order of the text, falls below nil. */
const movesOf = (text: string): number[] => [...text.matchAll(/(rise|fall) by (\d+)%/g)].map((m) => (m[1] === 'fall' ? -1 : 1) * Number(m[2]));

const leastValue = figureTemplate({
  id: 'V31.buy-and-hold-after-a-move',
  conceptId: 'c4',
  difficulty: 'easy',
  format: PERCENT_1,
  build: patiently((rng) => {
    const w = rng.pick([30, 40, 50, 60, 70, 80]);
    const fall = rng.int(15, 50);
    const later = rng.int(10, 40);
    const end = last(buyAndHold(100, w, [-fall, later])).total;
    const answer = 100 - end;
    if (answer < 2) return null;
    return {
      text: `${pickPerson(rng)} buys ${w}% shares and ${100 - w}% treasury bills and never trades again. Share prices fall by ${fall}%, and later they rise by ${later}% from the lower level. Which part of the whole money is lost at the end?`,
      conventions: [BILLS, NO_COSTS],
      hints: ['Follow ₹ 100. Only the shares move.', 'The rise works on the smaller sum.'],
      working: [
        { title: 'Shares', text: `${w} × ${plain(1 - fall / 100)} × ${plain(1 + later / 100)} = ${plain(end - (100 - w), 2)}` },
        { title: 'Whole money', text: `${plain(end - (100 - w), 2)} + ${100 - w} = ${plain(end, 2)}` },
        { title: 'Loss', text: `100 − ${plain(end, 2)} = ${rate(answer, 1)}` },
      ],
      explanation: `${rate(answer, 1)} of the money is lost. With this plan the bills are a natural floor: even worthless shares would leave ${100 - w}%.`,
      answer,
      errors: keyed(rng, [
        err((w * (fall - later)) / 100, 'Set the two moves against each other.', 'The rise starts from the lower level, so it brings back less.'),
        err(answer / (w / 100), 'Gave the loss of the shares alone.', `Shares are only ${w}% of the money.`),
        err((w * fall) / 100, 'Stopped after the fall.', 'Prices have risen again since then.'),
        err(((100 - w) * answer) / w, 'Let the bills move and the shares stay.', 'The treasury bills keep their value.'),
        err(answer / 2, 'Took the average over the two moves.', 'The question asks for the loss from start to end.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [w] = percents(q) as [number];
    const [a, b] = movesOf(q.prompt.text) as [number, number];
    return 100 - (100 - w + (w * (100 + a) * (100 + b)) / 10_000);
  },
});

const mixAfterTwo = figureTemplate({
  id: 'V31.constant-mix-over-two-moves',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const w = rng.pick([40, 50, 60, 75, 80]);
    const total = rng.pick([10, 20, 25, 40, 50]) * LAKH;
    const [a, b] = [rng.pick([-30, -25, -20, -10, 10, 20, 25, 30]), rng.pick([-25, -20, -10, 10, 20, 25, 30])];
    const steps = constantMix(total, w / 100, [a, b]);
    const end = last(steps).total;
    const mid = at(steps, 1);
    if (!whole(end, mid.shares) || Math.abs(end - total) < 0.01 * total) return null;
    const hold = last(buyAndHold(total, (total * w) / 100, [a, b])).total;
    return {
      text: `A portfolio of ${rupees(total)} follows a constant mix: ${w}% shares and ${100 - w}% treasury bills, put right after every move of prices. Share prices ${move(a)} and then ${move(b)}. What is the portfolio worth at the end?`,
      conventions: [BILLS, NO_COSTS],
      hints: ['After the first move, go back to the fixed mix.', 'The second move works on the new sum in shares.'],
      working: [
        { title: 'After the first move', text: `${rupees(total)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}% of ${rupees((total * w) / 100)} = ${rupees(mid.total)}` },
        { title: 'Shares after the trade', text: `${w}% of ${rupees(mid.total)} = ${rupees(mid.shares)}` },
        { title: 'After the second move', text: `${rupees(mid.total)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}% of ${rupees(mid.shares)} = ${rupees(end)}` },
      ],
      explanation: `${rupees(end)}. Buy and hold would have ended with ${rupees(near(hold))}. ${a * b < 0 ? 'After a turn of prices, the constant mix is ahead: it bought low or sold high.' : 'In a trend, the constant mix is behind: it traded against the trend.'}`,
      answer: end,
      errors: keyed(rng, [
        err(near(hold), 'Did not trade after the first move.', 'This is buy and hold. A constant mix goes back to the fixed parts.'),
        err(near(total * (1 + ((w / 100) * (a + b)) / 100)), 'Added the two moves.', 'The second move works on a new sum.'),
        err(near(total * (1 + a / 100) * (1 + b / 100)), 'Let all the money move.', `Only ${w}% are in shares.`),
        err(near(at(constantMix(total, 1 - w / 100, [a, b]), 2).total), 'Exchanged the two parts.', `The shares have ${w}%.`),
        err(mid.total, 'Stopped after the first move.', 'Prices moved a second time.'),
      ], 2),
    };
  }),
  check: (q) => movesOf(q.prompt.text).reduce((v, m) => v * (1 + ((percents(q)[0] as number) * m) / 10_000), grab(q, /₹ ([\d,]+)/)),
});

const aheadOfHold = figureTemplate({
  id: 'V31.constant-mix-ahead-after-a-turn',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const w = rng.pick([40, 50, 60, 75, 80]);
    const total = rng.pick([10, 20, 25, 40, 50, 80]) * LAKH;
    const [from, low] = [100, rng.pick([50, 60, 75, 80, 125, 150, 160, 200])];
    const moves = [low - 100, (100 / low - 1) * 100];
    const steps = constantMix(total, w / 100, moves);
    const answer = last(steps).total - total;
    const mid = at(steps, 1);
    if (!whole(answer, mid.shares, mid.total)) return null;
    const drop = low < 100;
    return {
      text: `Two portfolios of ${rupees(total)} each start with ${w}% in an index fund and ${100 - w}% in treasury bills. The first is never touched. The second is brought back to ${w}% when the index stands at ${low}, after a start at ${from}. The index then goes back to ${from}. By how much is the second portfolio ahead at the end?`,
      conventions: [BILLS, NO_COSTS],
      hints: ['The first portfolio is back where it started.', `How many rupees of the fund does the second one ${drop ? 'buy at the low price' : 'sell at the high price'}?`],
      working: [
        { title: `Value at ${low}`, text: `${rupees((total * w * low) / 10_000)} + ${rupees((total * (100 - w)) / 100)} = ${rupees(mid.total)}` },
        { title: 'Trade', text: `${w}% of ${rupees(mid.total)} = ${rupees(mid.shares)}, so ${rupees(Math.abs(mid.trade))} are ${drop ? 'bought' : 'sold'}` },
        { title: 'Gain on this trade', text: drop ? `${rupees(mid.trade)} × (100 ÷ ${low} − 1) = ${rupees(answer)}` : `${rupees(-mid.trade)} × (1 − 100 ÷ ${low}) = ${rupees(answer)}` },
      ],
      explanation: `The second portfolio is ${rupees(answer)} ahead. It ${drop ? 'bought at a low price' : 'sold at a high price'}, and prices turned. If they had gone on in the same direction, the trade would have cost money.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(mid.trade), 'Gave the size of the trade.', `Only the move from ${low} back to ${from} brings a gain on it.`),
        err(near((Math.abs(mid.trade) * Math.abs(100 - low)) / 100), 'Measured the way back on the start of the index.', `From ${low} back to ${from} is a move of ${plain(Math.abs(100 / low - 1) * 100, 2)}%.`),
        err(near((total * w * Math.abs(100 / low - 1)) / 100), 'Applied the way back to all the shares of the start.', 'Both portfolios hold these. Only the trade makes a difference.'),
        err(near(answer / (w / 100)), 'Divided by the part in the fund.', 'The gain on the trade is the whole lead.'),
        err(near(answer * (w / 100)), 'Counted only the policy part of the gain.', 'The whole trade gains from the way back.'),
      ], 2),
    };
  }, 40),
  check: (q) => {
    const total = grab(q, /₹ ([\d,]+)/);
    const w = (percents(q)[0] as number) / 100;
    const low = grab(q, /stands at (\d+)/) / 100;
    const value = total * (w * low + 1 - w);
    return near((w * value) / low + (1 - w) * value - total);
  },
});

const cushion = figureTemplate({
  id: 'V31.shares-by-floor-and-multiple',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const total = rng.int(20, 90) * LAKH;
    const floor = Math.round((total * rng.pick([0.65, 0.7, 0.75, 0.8, 0.85, 0.9])) / LAKH) * LAKH;
    const m = rng.pick([1.5, 2, 2.5, 3, 4, 5]);
    const answer = m * (total - floor);
    if (answer > total * 0.95 || floor >= total) return null;
    return {
      text: `A family has ${rupees(total)} and never wants to see less than ${rupees(floor)}. It follows a constant proportion plan with a multiple of ${plain(m)}. How much goes into shares today?`,
      hints: ['How much may be lost at most?', 'Money in shares = multiple × (total − floor).'],
      working: [
        { title: 'Cushion', text: `${rupees(total)} − ${rupees(floor)} = ${rupees(total - floor)}` },
        { title: 'Shares', text: `${plain(m)} × ${rupees(total - floor)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} go into shares and ${rupees(total - answer)} into safe assets. The more the cushion grows, the more shares are held.`,
      answer,
      errors: keyed(rng, [
        err(total - floor, 'Gave the cushion.', 'It is multiplied before it goes into shares.'),
        err(total - answer, 'Gave the safe part.', 'The question asks for shares.'),
        err(near(total / m), 'Divided the total by the multiple.', 'The multiple works on the cushion.'),
        err(near(floor / m), 'Divided the floor by the multiple.', 'The multiple works on the cushion.'),
        err(near(m * (total - floor) * (floor / total)), 'Took the floor off as a percentage once more.', 'The cushion is a plain difference in rupees.'),
      ], 2),
    };
  }),
  check: (q) => grab(q, /multiple of ([\d.]+)/) * (grab(q, /has ₹ ([\d,]+)/) - grab(q, /than ₹ ([\d,]+)/)),
});

const cushionTrade = figureTemplate({
  id: 'V31.trade-after-a-move-by-the-multiple',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const total = rng.int(20, 80) * LAKH;
    const floor = Math.round((total * rng.pick([0.7, 0.75, 0.8, 0.85])) / LAKH) * LAKH;
    const m = rng.pick([2, 2.5, 3, 4]);
    const a = rng.pick([-20, -15, -12, -10, -8, -5, 5, 8, 10, 12, 15]);
    const steps = constantProportion(total, floor, m, [a]);
    const s = at(steps, 1);
    const start = at(steps, 0).shares;
    const answer = Math.abs(s.trade);
    if (m * (total - floor) > total * 0.8 || s.shares > s.total * 0.95 || !whole(answer, s.total) || s.shares === answer || s.total - floor === answer) return null;
    const down = a < 0;
    return {
      text: `A plan with a floor of ${rupees(floor)} and a multiple of ${plain(m)} starts with ${rupees(total)}: ${rupees(start)} in shares and ${rupees(total - start)} in treasury bills. Share prices ${move(a)}. How much must now be ${down ? 'moved out of' : 'moved into'} shares?`,
      conventions: [BILLS, NO_COSTS],
      hints: ['What are the shares worth now, and what is the cushion?', 'Compare multiple × new cushion with the shares held.'],
      working: [
        { title: 'Shares now', text: `${rupees(start)} × ${plain(1 + a / 100)} = ${rupees(near(start * (1 + a / 100)))}` },
        { title: 'New cushion', text: `${rupees(s.total)} − ${rupees(floor)} = ${rupees(s.total - floor)}` },
        { title: 'Shares wanted', text: `${plain(m)} × ${rupees(s.total - floor)} = ${rupees(s.shares)}` },
        { title: 'Trade', text: rupees(answer) },
      ],
      explanation: `${rupees(answer)} are ${down ? 'moved out of' : 'moved into'} shares. This plan ${down ? 'sells after a fall' : 'buys after a rise'}. A constant mix would do the opposite.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(s.shares - start), 'Compared with the shares of the start.', 'The prices have already changed the value of the shares.'),
        err(Math.abs(s.total - total), `Moved only the ${down ? 'loss' : 'gain'} itself.`, 'The multiple makes the trade larger.'),
        err(near((m + 1) * Math.abs(s.total - total)), 'Added the move of prices to the trade.', 'The shares have made this move by themselves.'),
        err(s.shares, 'Gave all the shares that are wanted now.', 'Most of them are held already.'),
        err(s.total - floor, 'Gave the new cushion.', 'It has to be multiplied and compared with the shares held.'),
      ], 2),
    };
  }, 40),
  check: (q) => {
    const [floor, , shares, bills] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
    const now = shares * (1 + at(movesOf(q.prompt.text), 0) / 100);
    return Math.abs(grab(q, /multiple of ([\d.]+)/) * (now + bills - floor) - now);
  },
});

const gap = figureTemplate({
  id: 'V31.sudden-fall-that-eats-the-cushion',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT_1,
  build: patiently((rng) => {
    const total = rng.int(20, 90) * LAKH;
    const shares = Math.round((total * rng.int(35, 75)) / 100 / LAKH) * LAKH;
    const floor = Math.round((total * rng.int(74, 92)) / 100 / LAKH) * LAKH;
    const answer = fallToFloor(total, floor, shares);
    if (answer < 12 || answer > 60 || whole((shares / (total - floor)) * 4) === false) return null;
    const m = shares / (total - floor);
    return {
      text: `A constant proportion plan holds ${rupees(shares)} in shares and ${rupees(total - shares)} in treasury bills. The floor is ${rupees(floor)}. Over one night, share prices fall before anybody can trade. From which fall on is the floor broken?`,
      conventions: [BILLS],
      hints: ['How much may be lost before the floor is reached?', 'Divide the cushion by the money in shares.'],
      working: [
        { title: 'Cushion', text: `${rupees(total)} − ${rupees(floor)} = ${rupees(total - floor)}` },
        { title: 'Fall', text: `${rupees(total - floor)} ÷ ${rupees(shares)} = ${rate(answer, 1)}` },
      ],
      explanation: `At a fall of more than ${rate(answer, 1)}. The multiple is ${plain(m, 2)}, and 1 ÷ ${plain(m, 2)} gives the same figure. The plan protects only if there is time to sell.`,
      answer,
      errors: keyed(rng, [
        err(((total - floor) / total) * 100, 'Divided the cushion by the whole money.', 'Only the shares fall, so they alone must bear the loss.'),
        err((shares / total) * 100, 'Gave the part in shares.', 'What counts is the cushion against the shares.'),
        err(((total - floor) / floor) * 100, 'Divided the cushion by the floor.', 'The loss comes from the shares.'),
        err(((total - floor) / (total - shares)) * 100, 'Divided the cushion by the treasury bills.', 'The bills keep their value. The shares fall.'),
        err(100 - answer, 'Gave the part of the shares that is left.', 'The question asks for the fall.'),
      ].filter((x) => x.value < 100), 2),
    };
  }, 40),
  check: (q) => {
    const [s, b, f] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    return 100 * (1 - (f - b) / s);
  },
});

const promised = figureTemplate({
  id: 'V31.floor-from-a-promised-sum',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const r = rng.int(5, 8);
    const n = rng.int(2, 5);
    const total = rng.int(15, 80) * LAKH;
    const sum = Math.round((total * rng.pick([0.95, 1, 1.05, 1.1])) / LAKH) * LAKH;
    const m = rng.pick([1.5, 2, 2.5, 3]);
    const floor = near(sum / (1 + r / 100) ** n);
    const answer = m * (total - floor);
    if (!whole(answer) || answer < 0.12 * total || answer > 0.95 * total) return null;
    return {
      text: `${pickPerson(rng)} has ${rupees(total)} and must have at least ${rupees(sum)} in ${n} years. Safe bonds for this time pay ${r}% a year. A constant proportion plan with a multiple of ${plain(m)} is to be started. How much goes into shares today?`,
      conventions: ['Interest is added once a year. Round the floor to the nearest rupee.'],
      hints: ['How much must lie in safe bonds today to reach the promised sum for certain?', 'This is the floor of today. The rest is the cushion.'],
      working: [
        { title: 'Floor today', text: `${rupees(sum)} ÷ ${plain(1 + r / 100)}${n === 2 ? '²' : n === 3 ? '³' : n === 4 ? '⁴' : '⁵'} = ${rupees(near(floor))}` },
        { title: 'Cushion', text: `${rupees(total)} − ${rupees(near(floor))} = ${rupees(near(total - floor))}` },
        { title: 'Shares', text: `${plain(m)} × ${rupees(near(total - floor))} = ${rupees(near(answer))}` },
      ],
      explanation: `${rupees(near(answer))} go into shares. The floor grows by ${r}% each year until it reaches ${rupees(sum)}.`,
      answer,
      errors: keyed(rng, [
        err(total - floor, 'Gave the cushion.', 'The multiple has to be applied to it.'),
        err(m * (total - sum / (1 + (r * n) / 100)), 'Discounted with simple interest.', 'Interest is added each year and earns interest itself.'),
        err(m * (total - sum / (1 + r / 100)), 'Discounted for one year only.', `The sum is needed in ${n} years.`),
        err(total - answer, 'Gave the safe part.', 'The question asks for shares.'),
        err(total - floor / m, 'Applied the multiple to the floor.', 'It belongs to the cushion.'),
      ].filter((x) => x.value < total * 1.5), 2),
    };
  }, 40),
  check: (q) => {
    const [total, sum] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number];
    let floor = sum;
    for (let i = 0; i < grab(q, /in (\d) years/); i++) floor /= 1 + (percents(q)[0] as number) / 100;
    return grab(q, /multiple of ([\d.]+)/) * (total - near(floor));
  },
});

const twoFalls = figureTemplate({
  id: 'V31.constant-proportion-over-two-moves',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const total = rng.pick([20, 25, 40, 50, 60, 80]) * LAKH;
    const f = rng.pick([0.7, 0.75, 0.8]);
    const m = rng.pick([2, 2.5, 3]);
    const [a, b] = [rng.pick([-20, -15, -10, 10, 15, 20]), rng.pick([-20, -15, -10, 10, 15, 20])];
    const floor = total * f;
    const steps = constantProportion(total, floor, m, [a, b]);
    const [s0, s1, s2] = steps as [typeof steps[0], typeof steps[0], typeof steps[0]];
    if (s0 === undefined || s1 === undefined || s2 === undefined || s1.shares > 0.98 * s1.total || !whole(s1.total, s1.shares, s2.total) || Math.abs(s2.total - total) < 0.01 * total) return null;
    const answer = s2.total;
    const hold = last(buyAndHold(total, s0.shares, [a, b])).total;
    return {
      text: `A constant proportion plan has a floor of ${rupees(floor)} and a multiple of ${plain(m)}. It starts with ${rupees(total)}, and the shares are put right after each move of prices. Share prices ${move(a)} and then ${move(b)}. What is the plan worth at the end?`,
      conventions: [BILLS, NO_COSTS],
      hints: ['Shares at the start = multiple × cushion.', 'After the first move, work out the new cushion and the new sum in shares.'],
      working: [
        { title: 'Shares at the start', text: `${plain(m)} × ${rupees(total - floor)} = ${rupees(s0.shares)}` },
        { title: 'After the first move', text: `${rupees(total)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}% of ${rupees(s0.shares)} = ${rupees(s1.total)}` },
        { title: 'Shares after the trade', text: `${plain(m)} × ${rupees(s1.total - floor)} = ${rupees(s1.shares)}` },
        { title: 'After the second move', text: `${rupees(s1.total)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}% of ${rupees(s1.shares)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. Without trades it would be ${rupees(near(hold))}. ${a * b > 0 ? 'In a trend, this plan is ahead.' : 'After a turn of prices, this plan is behind.'}`,
      answer,
      errors: keyed(rng, [
        err(near(hold), 'Did not trade after the first move.', 'The sum in shares follows the new cushion.'),
        err(near(last(constantMix(total, s0.shares / total, [a, b])).total), 'Went back to the first part in shares.', 'This is a constant mix. Here the multiple × the cushion counts.'),
        err(near(total * (1 + ((1 - f) * a) / 100) * (1 + ((1 - f) * b) / 100)), 'Put only the cushion into shares.', 'The cushion is multiplied first.'),
        err(s1.total, 'Stopped after the first move.', 'Prices moved a second time.'),
        err(near(total * (1 + a / 100) * (1 + b / 100)), 'Let all the money move.', 'A part lies in treasury bills.'),
      ], 2),
    };
  }, 60),
  check: (q) => {
    const [floor, total] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number];
    const m = grab(q, /multiple of ([\d.]+)/);
    // The cushion alone moves, by multiple × move.
    return floor + movesOf(q.prompt.text).reduce((c, x) => c * (1 + (m * x) / 100), total - floor);
  },
});

const PLANS = ['Buy and hold', 'Constant mix', 'Constant proportion'] as const;
const order = (xs: readonly number[]) => [0, 1, 2].sort((a, b) => at(xs, b) - at(xs, a)).map((i, k) => (k === 0 ? at(PLANS, i) : at(PLANS, i).toLowerCase())).join(', then ');
const ranking = computedTextTemplate({
  id: 'V31.order-of-three-plans',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const [w, f, m] = rng.pick([[60, 70, 2], [50, 75, 2], [40, 80, 2], [60, 80, 3], [50, 80, 2.5], [75, 75, 3]] as const);
    const [a, b] = [rng.pick([-25, -20, -10, 10, 20, 25]), rng.pick([-25, -20, -10, 10, 20, 25])];
    const from = rng.pick([100, 200, 400, 500, 1000]);
    const points = [from, from * (1 + a / 100), from * (1 + a / 100) * (1 + b / 100)];
    if (!whole(...points)) return null;
    const runs = [buyAndHold(100, w, [a, b]), constantMix(100, w / 100, [a, b]), constantProportion(100, f, m, [a, b])];
    if (at(at(runs, 2), 1).shares >= at(at(runs, 2), 1).total) return null;
    const ends = runs.map((r) => last(r).total);
    const turn = a * b < 0;
    const right = order(ends);
    // Marks for buy and hold, constant mix and constant proportion: the highest one comes first.
    const other = order(turn ? [2, 1, 3] : [2, 3, 1]);
    const third = order(turn ? [3, 2, 1] : [3, 1, 2]);
    const fourth = order(turn ? [1, 3, 2] : [1, 2, 3]);
    return {
      text: 'Three portfolios start with the same sum and the same part in an index fund. The rest is in treasury bills. After each move of the index, the plans are followed. In which order do they end, from the highest value to the lowest?',
      tables: [
        table(['Date', 'Index'], points.map((x, i) => [['Start', 'First date', 'Second date'][i] as string, plain(x)])),
        table(['Plan', 'Rule'], [['Buy and hold', `${w}% in the fund at the start, no trades`], ['Constant mix', `${w}% in the fund after every move`], ['Constant proportion', `Floor of ${f}% of the first sum, multiple ${plain(m)}`]]),
      ],
      conventions: [BILLS, NO_COSTS],
      hints: ['Which plan buys after a rise, and which one sells?', 'Is the second move a turn, or does it go on in the same direction?'],
      working: [
        { title: 'End values out of ₹ 100', text: PLANS.map((x, i) => `${x}: ${plain(at(ends, i), 2)}`).join('; ') },
        { title: 'Shares held during the second move', text: PLANS.map((x, i) => `${x}: ${plain(at(at(runs, i), 1).shares, 2)}`).join('; ') },
      ],
      explanation: `${right}. ${turn ? 'Prices turned. The constant mix had traded against the first move, and this paid. The constant proportion plan had followed it.' : 'Prices went on in the same direction. The constant proportion plan followed the trend, and the constant mix traded against it.'} Buy and hold always lies between them here.`,
      correct: right,
      errors: keyedText(rng, [
        err(other, turn ? 'Took the turn for a trend.' : 'Took the trend for a turn.', turn ? 'The second move goes against the first one.' : 'The second move goes in the same direction as the first one.'),
        err(third, 'Took trading to be a loss in any case.', 'One of the two trades was right, as prices moved again after it.'),
        err(fourth, 'Put buy and hold last.', 'One of the two other plans traded in the wrong direction and ends below it.'),
      ], 2),
    };
  }, 40),
  check: (q) => {
    const [x, y, z] = columnOf(q, 1) as [number, number, number];
    const rules = (q.prompt.tables?.[1]?.rows ?? []).map((r) => (r[1] ?? '').match(/[\d.]+/g)?.map(Number) ?? []);
    const [w, f, m] = [at(at(rules, 0), 0), at(at(rules, 2), 0), at(at(rules, 2), 1)];
    const [g1, g2] = [y / x - 1, z / y - 1];
    const cushionEnd = (100 - f) * (1 + m * g1) * (1 + m * g2);
    return order([w * (z / x) + 100 - w, 100 * (1 + (w / 100) * g1) * (1 + (w / 100) * g2), f + cushionEnd]);
  },
});

export const planTemplates: Template[] = [leastValue, mixAfterTwo, aheadOfHold, cushion, cushionTrade, gap, promised, twoFalls, ranking].map((t) => twoMarks(t as Template));
