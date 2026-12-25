/** R03 figure templates on goods: price after a hedge, its whole result, lots, the ratio of least variance, what the hedge leaves, and a hedge that is rolled over. */
import type { Template } from '../api';
import { leastVarianceRatio, lotsFor, partRemoved, priceAfterHedge, priceAfterRolling, spreadLeft } from '@/engine/markets/hedging';
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import {
  BUYERS, NEAREST, PAISE, PERCENT, PLAIN, RATIO, RUPEES, SELLERS, clearRound, computedTextTemplate, count, err, figureTemplate, keyed, lots, money, outcome, percents, pickGoods, rate, rupees, tidy, twoMarks,
} from './R03.shared';

const amounts = (q: { prompt: { text: string } }): number[] => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => Number((m[1] as string).replace(/,/g, '')));
const dec = (q: { prompt: { text: string } }, re: RegExp): number => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));

// ---------------------------------------------------------------- c2: result of a hedge

const after = figureTemplate({
  id: 'R03.price-after-the-hedge',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const g = pickGoods(rng);
    const [buyer, up] = [rng.bool(), rng.bool()];
    const spot = rng.step(g.lo, g.hi, g.by);
    const part = (a: number, b: number) => Math.max(1, Math.round((spot * rng.int(a, b)) / 1000));
    const [f1, move] = [spot + part(8, 25), part(50, 120)];
    const s2 = up ? spot + move : spot - move;
    const f2 = s2 + part(3, 12) * rng.pick([1, 1, -1]);
    const answer = priceAfterHedge(s2, f1, f2);
    if (f1 === f2 || Math.abs(answer - f1) < 1 || answer === s2 || answer === spot) return null;
    const gain = buyer ? f2 - f1 : f1 - f2;
    return {
      text: `${rng.pick(buyer ? BUYERS : SELLERS)} will ${buyer ? 'need' : 'sell'} ${g.what} in three months. Today it costs ${money(spot)} per ${g.unit}. The firm ${buyer ? 'buys' : 'sells'} futures for the whole quantity at ${money(f1)}. In three months it ${buyer ? 'buys' : 'sells'} the ${g.what} in the spot market at ${money(s2)} and closes the futures at ${money(f2)}. What price per ${g.unit} does it ${buyer ? 'pay' : 'get'} in effect, with the result of the futures?`,
      conventions: [PLAIN],
      hints: [`Did the futures bring a gain or a loss to someone who had ${buyer ? 'bought' : 'sold'} them?`],
      working: [
        { title: 'Futures', text: `${buyer ? `${money(f2)} − ${money(f1)}` : `${money(f1)} − ${money(f2)}`} = ${gain < 0 ? 'loss' : 'gain'} of ${money(Math.abs(gain))}` },
        { title: 'In effect', text: `${money(s2)} ${s2 > answer ? '−' : '+'} ${money(Math.abs(gain))} = ${money(answer)}` },
      ],
      explanation: `The price moved by ${money(Math.abs(s2 - spot))}, but the firm ends close to the ${money(f1)} at which it opened the futures. The gap of ${money(Math.abs(answer - f1))} is the basis that was left on the last day.`,
      answer,
      errors: keyed(rng, [
        err(s2, 'Left out the futures.', `They brought a ${gain < 0 ? 'loss' : 'gain'} of ${money(Math.abs(gain))} per ${g.unit}.`),
        err(s2 - f1 + f2, 'Took the result of the futures the wrong way round.', `The firm had ${buyer ? 'bought' : 'sold'} futures, so ${f2 > f1 === buyer ? 'it gained' : 'it lost'} on them.`),
        err(f1, 'Took the first futures price.', 'This would be right only if spot and futures price met exactly on the last day.'),
        err(spot, 'Took the first spot price.', 'Futures fix a price near the futures price, and not the price of today.'),
      ]),
    };
  },
  check(q) {
    const [, f1, s2, f2] = amounts(q) as [number, number, number, number];
    return s2 - (f2 - f1);
  },
});

const whole = computedTextTemplate({
  id: 'R03.result-of-goods-and-futures',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const g = pickGoods(rng);
    const spot = rng.step(g.lo, g.hi, g.by);
    const units = g.lot * rng.int(2, 12);
    const by = (a: number, b: number) => Math.max(1, Math.round((spot * rng.int(a, b)) / 1000));
    const down = rng.bool(0.6);
    const [move, slip] = [by(40, 110), by(4, 25) * rng.pick([1, -1])];
    const f1 = spot + by(6, 20);
    const s2 = down ? spot - move : spot + move;
    const f2 = f1 + (s2 - spot) + slip;
    const goods = (s2 - spot) * units;
    const futures = (f1 - f2) * units;
    const all = goods + futures;
    if (futures === 0 || Math.sign(goods) === Math.sign(futures)) return null;
    return {
      text: `A dealer holds ${count(units)} ${g.many} of ${g.what}, worth ${money(spot)} per ${g.unit} today, and sells futures for the same quantity at ${money(f1)}. Six weeks later the ${g.what} is sold at ${money(s2)}, and the futures are bought back at ${money(f2)}. What is the result of goods and futures together, against the value of today?`,
      conventions: [PLAIN],
      hints: ['Work out the goods first, then the futures, each with its sign.'],
      working: [
        { title: 'Goods', text: `(${money(s2)} − ${money(spot)}) × ${count(units)} = ${outcome(goods).toLowerCase()}` },
        { title: 'Futures', text: `(${money(f1)} − ${money(f2)}) × ${count(units)} = ${outcome(futures).toLowerCase()}` },
        { title: 'Together', text: outcome(all) },
      ],
      explanation: `Without the hedge, the dealer would have had a ${outcome(goods).toLowerCase()}. What is left comes from the **basis** (futures price less spot price): it was ${money(f1 - spot)} at the start and ${f2 < s2 ? '−' : ''}${money(Math.abs(f2 - s2))} at the end. A seller of futures gains if it shrinks.`,
      correct: outcome(all),
      errors: [
        err(outcome(goods), 'Left out the futures.', `They brought a ${outcome(futures).toLowerCase()}.`, true),
        err(outcome(goods - futures), 'Took the futures the wrong way round.', 'They were sold first and bought back later.'),
        err(outcome(futures), 'Left out the goods.', `Their value changed too: a ${outcome(goods).toLowerCase()}.`),
        err(outcome(-all), 'Mixed up the signs.', 'Compare the larger of the two results: is it a gain or a loss?'),
      ],
    };
  },
  check(q) {
    const [s1, f1, s2, f2] = amounts(q) as [number, number, number, number];
    return outcome((s2 - f2 - (s1 - f1)) * dec(q, /holds ([\d,]+) /));
  },
});

// ---------------------------------------------------------------- c5: number of lots

const simple = computedTextTemplate({
  id: 'R03.lots-for-the-whole-quantity',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const g = pickGoods(rng);
    const buyer = rng.bool();
    const [n, share] = [rng.int(4, 24), rng.pick([50, 60, 75, 80])];
    const units = tidy((n * g.lot * 100) / share);
    if (!Number.isInteger(units)) return null;
    const all = tidy(units / g.lot);
    if (!Number.isInteger(all)) return null;
    const say = (buy: boolean, x: number) => `${buy ? 'Buy' : 'Sell'} ${lots(x)}`;
    return {
      text: `${rng.pick(buyer ? BUYERS : SELLERS)} will ${buyer ? 'need' : 'have for sale'} ${count(units)} ${g.many} of ${g.what} in two months. The board wants to cover ${share}% of this quantity with futures, one unit of futures for one unit of goods. One lot has ${count(g.lot)} ${g.many}. What has to be done today?`,
      hints: [`Which move of the price would hurt someone who ${buyer ? 'still has to buy' : 'still has to sell'}?`],
      working: [
        { title: 'Quantity to cover', text: `${count(units)} × ${share}% = ${count((units * share) / 100)}` },
        { title: 'Lots', text: `${count((units * share) / 100)} ÷ ${count(g.lot)} = ${n}` },
      ],
      explanation: `${buyer ? 'A user fears a climbing price and buys futures: a **long hedge**.' : 'An owner fears a falling price and sells futures: a **short hedge**.'} The rest of ${100 - share}% stays open.`,
      correct: say(buyer, n),
      errors: [
        err(say(!buyer, n), 'Took the wrong side.', `If ${buyer ? 'the price climbs, only bought futures' : 'the price falls, only sold futures'} bring a gain.`, true),
        err(say(buyer, all), 'Covered the whole quantity.', `The board wants to cover ${share}%.`),
        err(say(!buyer, all), 'Covered the whole quantity, and on the wrong side.', `It is ${share}%, and the futures have to gain when the goods get ${buyer ? 'dearer' : 'cheaper'}.`),
      ],
    };
  },
  check(q) {
    const units = dec(q, /(?:need|for sale) ([\d,]+) /);
    return `${q.prompt.text.includes(' will need ') ? 'Buy' : 'Sell'} ${lots((units * (percents(q)[0] as number)) / 100 / dec(q, /One lot has ([\d,]+) /))}`;
  },
});

const withRatio = computedTextTemplate({
  id: 'R03.lots-with-the-best-ratio',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const g = pickGoods(rng);
    const mid = (g.lo + g.hi) / 2;
    const by = mid < 200 ? 0.1 : mid < 1000 ? 1 : 10;
    const spread = () => tidy(Math.round((mid * rng.int(30, 90)) / 1000 / by) * by);
    const [r, s, f] = [rng.pick([0.7, 0.75, 0.8, 0.85, 0.9]), spread(), spread()];
    const units = g.lot * rng.int(20, 90);
    const h = leastVarianceRatio(r, s, f);
    const exact = lotsFor(units, g.lot, h);
    const all = units / g.lot;
    const [n, turned, bare] = [Math.round(exact), Math.round((all * r * f) / s), Math.round((all * s) / f)];
    if (!clearRound(exact) || h < 0.45 || h > 1.35 || !clearRound((all * r * f) / s) || !clearRound((all * s) / f) || new Set([n, turned, bare, all]).size < 4) return null;
    const buyer = rng.bool(0.4);
    const say = (x: number) => `${buyer ? 'Buy' : 'Sell'} ${lots(x)}`;
    return {
      text: `${rng.pick(buyer ? BUYERS : SELLERS)} will ${buyer ? 'buy' : 'sell'} ${count(units)} ${g.many} of ${g.what} in three months. One lot of futures has ${count(g.lot)} ${g.many}. Over three months, the change of the spot price has a standard deviation of ${money(s)} per ${g.unit}, and that of the futures price one of ${money(f)}. Their correlation is +${r}. Which trade today leaves the least risk?`,
      conventions: [NEAREST],
      hints: ['Hedge ratio = correlation × spread of the goods ÷ spread of the futures.'],
      working: [
        { title: 'Hedge ratio', text: `${r} × ${money(s)} ÷ ${money(f)} = ${toDecimals(h, 4)}` },
        { title: 'Lots for one to one', text: `${count(units)} ÷ ${count(g.lot)} = ${count(all)}` },
        { title: 'Lots', text: `${toDecimals(h, 4)} × ${count(all)} = ${toDecimals(exact, 2)}, so ${n}` },
      ],
      explanation: `One lot for each lot of goods would be right only if both prices always moved by the same sum. Here ${toDecimals(h, 2)} units of futures per unit of goods leave the least risk.`,
      correct: say(n),
      errors: [
        err(say(all), 'Covered one to one.', 'The two prices do not move in step.', true),
        err(say(turned), 'Turned the two spreads round.', 'The spread of the goods stands on top.'),
        err(say(bare), 'Left out the correlation.', `It is ${r}, and not 1.`),
      ],
    };
  },
  check(q) {
    const [s, f] = amounts(q) as [number, number];
    const h = (dec(q, /correlation is \+([\d.]+\d)/) * s) / f;
    return `${/ will buy /.test(q.prompt.text) ? 'Buy' : 'Sell'} ${lots(Math.round((h * dec(q, /will (?:buy|sell) ([\d,]+) /)) / dec(q, /futures has ([\d,]+) /)))}`;
  },
});

// ---------------------------------------------------------------- c4: the ratio of least variance

/** Who hedges what with which other futures, per unit. */
const CROSS = [
  ['An airline', 'jet fuel', 'heating oil', 'litre'], ['A maker of taps', 'brass', 'copper', 'kilogram'], ['A maker of cattle feed', 'groundnut cake', 'cottonseed cake', 'kilogram'],
  ['A maker of batteries', 'lead alloy', 'lead', 'kilogram'], ['A maker of zips', 'zinc alloy', 'zinc', 'kilogram'], ['A bus company', 'diesel', 'crude oil', 'litre'],
] as const;
const ratio = figureTemplate({
  id: 'R03.ratio-of-least-variance',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATIO,
  build(rng) {
    const [r, s, f] = [rng.pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]), rng.int(20, 90) / 10, rng.int(20, 90) / 10];
    const answer = leastVarianceRatio(r, s, f);
    if (answer < 0.3 || answer > 1.4 || Math.abs(s - f) < 0.8 || Math.abs(answer - r) < 0.05) return null;
    const [who, mine, theirs, unit] = rng.pick(CROSS);
    return {
      text: `${who} wants to hedge its ${mine} with futures on ${theirs}, as there are none on ${mine}. In a quarter, the price of ${mine} has a standard deviation of ${toDecimals(s, 1)}%, and the futures price one of ${toDecimals(f, 1)}%. The correlation of the two is +${r}. Both prices are about equal per ${unit}. How many ${unit}s of futures per ${unit} of ${mine} leave the least risk?`,
      hints: ['Three figures go in: the correlation and two spreads.'],
      working: [{ title: 'Ratio', text: `${r} × ${toDecimals(s, 1)} ÷ ${toDecimals(f, 1)} = ${toDecimals(answer, 2)}` }],
      explanation: `If the futures move more than the goods, fewer of them are needed. If the two are only loosely tied, fewer are needed as well. This is a **cross hedge**, as goods and futures differ.`,
      answer,
      errors: keyed(rng, [
        err((r * f) / s, 'Turned the two spreads round.', 'The spread of the goods to be hedged stands on top.'),
        err(s / f, 'Left out the correlation.', `The two prices do not move in step, but with a correlation of ${r}.`),
        err(r, 'Took the correlation alone.', 'It would be the ratio only if both spreads were equal.'),
        err(1, 'Hedged one to one.', 'This is best only for prices that move by the same sum.'),
      ]),
    };
  },
  check: (q) => ((percents(q)[0] as number) * dec(q, /two is \+([\d.]+\d)/)) / (percents(q)[1] as number),
});

const removed = figureTemplate({
  id: 'R03.how-much-of-the-variance-goes',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const r = rng.int(60, 95) / 100;
    const g = pickGoods(rng);
    const answer = partRemoved(r) * 100;
    return {
      text: `${rng.pick(SELLERS)} hedges its ${g.what} with the futures ratio of least variance. The changes of spot and futures price have a correlation of +${r}. Which part of the variance of the result does the hedge take away?`,
      hints: ['It is the same figure that a regression line calls its goodness of fit.'],
      working: [{ title: 'Part removed', text: `${r}² = ${toDecimals(answer / 100, 4)}, or ${rate(answer)}` }],
      explanation: `The square of the correlation is called the **effectiveness** of the hedge. ${rate(100 - answer)} of the variance stays. Measured as a standard deviation, √(1 − ${toDecimals(answer / 100, 4)}) = ${toDecimals(Math.sqrt(1 - r * r) * 100, 1)}% is left.`,
      answer,
      errors: keyed(rng, [
        err(r * 100, 'Took the correlation itself.', 'The variance is a square, so the correlation is squared.'),
        err((1 - r * r) * 100, 'Gave the part that stays.', 'The question asks for the part that goes.'),
        err((1 - Math.sqrt(1 - r * r)) * 100, 'Gave the fall of the standard deviation.', 'The variance is asked for.'),
        err(Math.sqrt(r) * 100, 'Took the root in place of the square.', 'The variance is a square, so the correlation is squared.'),
      ]),
    };
  },
  check: (q) => dec(q, /of \+([\d.]+\d)/) ** 2 * 100,
});

const left = figureTemplate({
  id: 'R03.risk-left-after-the-hedge',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const [r, root] = rng.pick([[0.6, 0.8], [0.8, 0.6], [0.96, 0.28]] as const);
    const spread = Math.max(2, Math.round((((g.lo + g.hi) / 2) * rng.int(40, 100)) / 1000));
    const units = g.lot * rng.int(4, 30);
    const f = Math.round(spread * (0.8 + rng.next() * 0.6));
    const answer = tidy(spreadLeft(r, spread, f, leastVarianceRatio(r, spread, f)) * units);
    const one = Math.sqrt(spread ** 2 + f ** 2 - 2 * r * spread * f) * units;
    if (f === spread) return null;
    return {
      text: `${rng.pick(SELLERS)} holds ${count(units)} ${g.many} of ${g.what} for the next quarter. The spot price changes with a standard deviation of ${money(spread)} per ${g.unit} in this time, and the futures price with one of ${money(f)}. The correlation is +${r}. The firm sells futures in the ratio of least variance. Which standard deviation is left for the whole result?`,
      conventions: ['Standard deviation left = spread of the goods × √(1 − correlation²).'],
      hints: ['How large would the figure be without any hedge?'],
      working: [
        { title: 'Without a hedge', text: `${money(spread)} × ${count(units)} = ${rupees(spread * units)}` },
        { title: 'Part that is left', text: `√(1 − ${r}²) = ${root}` },
        { title: 'Left', text: `${rupees(spread * units)} × ${root} = ${rupees(answer)}` },
      ],
      explanation: `Even the best hedge leaves the part of the price moves that the futures do not share. This is the **basis risk**. Hedging one to one would leave ${rupees(one)}.`,
      answer,
      errors: keyed(rng, [
        err(spread * units * (1 - r), 'Took 1 less the correlation.', 'The square of the correlation goes under the root.'),
        err(spread * units * (1 - r * r), 'Left out the root.', 'This is the part of the variance and not of the standard deviation.'),
        err(spread * units * r, 'Took the correlation itself.', 'It speaks of the part that goes and not of what is left.'),
        err(one, 'Hedged one to one.', `The best ratio is ${toDecimals(leastVarianceRatio(r, spread, f), 2)}.`),
        err(spread * units, 'Left out the hedge.', 'It takes a part of the risk away.'),
      ]),
    };
  },
  check: (q) => {
    const r = dec(q, /correlation is \+([\d.]+\d)/);
    return (amounts(q)[0] as number) * dec(q, /holds ([\d,]+) /) * Math.sqrt((1 - r) * (1 + r));
  },
});

// ---------------------------------------------------------------- c8: rolling over

const rolled = figureTemplate({
  id: 'R03.price-after-rolling-over',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const g = pickGoods(rng);
    const buyer = rng.bool(0.4);
    const spot = rng.step(g.lo, g.hi, g.by);
    const part = (a: number, b: number) => Math.max(1, Math.round((spot * rng.int(a, b)) / 1000));
    const step = () => rng.pick([-1, -1, 1]) * part(15, 60);
    const legs: [number, number][] = [];
    let near = spot + part(5, 20);
    for (let k = 0; k < 3; k++) {
      const close = near + step();
      legs.push([near, close]);
      near = close + part(4, 15);
    }
    const last = legs[2] as [number, number];
    const end = last[1] - part(1, 8);
    const answer = priceAfterRolling(end, legs);
    const all = legs.reduce((t, [a, b]) => t + a - b, 0);
    if (all === 0 || Math.abs(answer - end) < 2 || legs.some(([a, b]) => a === b)) return null;
    return {
      text: `${rng.pick(buyer ? BUYERS : SELLERS)} will ${buyer ? 'buy' : 'sell'} ${g.what} in nine months, but only futures for three months are traded in good number. So it ${buyer ? 'buys' : 'sells'} futures now and rolls them over twice, always for the whole quantity. The table shows the prices per ${g.unit}. In nine months the ${g.what} costs ${money(end)} in the spot market. What price per ${g.unit} does the firm ${buyer ? 'pay' : 'get'} in effect?`,
      tables: [table(['Contract', `${buyer ? 'Bought' : 'Sold'} at (₹)`, `${buyer ? 'Sold' : 'Bought back'} at (₹)`], legs.map(([a, b], i) => [['First', 'Second', 'Third'][i] as string, count(a), count(b)]))],
      conventions: [PLAIN],
      hints: ['Add up the results of the three contracts, each with its sign.'],
      working: [
        ...legs.map(([a, b], i) => ({ title: `Contract ${i + 1}`, text: `${buyer ? `${count(b)} − ${count(a)}` : `${count(a)} − ${count(b)}`} = ${(buyer ? b - a : a - b) < 0 ? '−' : '+'}${count(Math.abs(a - b))}` })),
        { title: 'In effect', text: `${money(end)} ${all < 0 ? '−' : '+'} ${money(Math.abs(all))} = ${money(answer)}` },
      ],
      explanation: `The hedge has been carried on by closing one contract and opening the next. The gaps between the old and the new contract (${count((legs[1] as [number, number])[0] - (legs[0] as [number, number])[1])} and ${count(last[0] - (legs[1] as [number, number])[1])}) are part of the result. Nobody knows them at the start.`,
      answer,
      errors: keyed(rng, [
        err(end - all, 'Took the futures the wrong way round.', buyer ? 'The firm had bought: it gains if a contract closes higher.' : 'The firm had sold: it gains if a contract closes lower.'),
        err(end + (legs[0] as [number, number])[0] - last[1], 'Took only the first and the last futures price.', 'Each new contract has its own opening price, so the result of each of the three has to be counted.'),
        err(end, 'Left out the futures.', 'Their results belong to the price in effect.'),
        err(end + last[0] - last[1], 'Counted the last contract only.', 'All three contracts were part of the hedge.'),
      ]),
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number]);
    return (amounts(q)[0] as number) + rows.reduce((t, [a]) => t + a, 0) - rows.reduce((t, [, b]) => t + b, 0);
  },
});

export const goodsTemplates: Template[] = [after, whole, simple, withRatio, ratio, removed, left, rolled].map((t) => twoMarks(t as Template));
