/** R01 figure templates on value at risk: one day, several days, two positions, a list of results, the tail, a bond, a year with an expected gain, and the count of breaches. */
import type { Template } from '../api';
import { averageBeyond, historicalVar, normalVar, together } from '@/engine/markets/riskMeasures';
import { toDecimals } from '@/engine/math/round';
import {
  LAKHS, LEVELS, ONE_SIDE, ROOTS, RUPEES, bare, computedTextTemplate, err, figureTemplate, grab, keyed, lakh, lakhs, percents, pickDealer, rate, rupees, tidy, twoMarks, zText,
} from './R01.shared';

// ---------------------------------------------------------------- c4: the normal method

const oneDay = figureTemplate({
  id: 'R01.value-at-risk-of-one-day',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [level, z] = rng.pick(LEVELS);
    const [value, s] = [rng.step(40, 400, 10) * 1_00_000, rng.pick([0.8, 1, 1.2, 1.4, 1.5, 1.6, 1.8, 2])];
    const other = level === 95 ? 2.33 : 1.65;
    const answer = tidy(normalVar(value, s, z));
    return {
      text: `${pickDealer(rng)} holds shares worth ${rupees(value)}. The standard deviation of their daily return is ${s}%. What is the value at risk for one day at a confidence level of ${level}%?`,
      conventions: [ONE_SIDE, zText(level, z)],
      hints: ['How large is one standard deviation in rupees?'],
      working: [
        { title: 'One standard deviation', text: `${rupees(value)} × ${s}% = ${rupees((value * s) / 100)}` },
        { title: 'Value at risk', text: `${rupees((value * s) / 100)} × ${z} = ${rupees(answer)}` },
      ],
      explanation: `On ${level} of 100 days, the loss should not be larger than ${rupees(answer)}. On ${100 - level === 1 ? 'one day' : `${100 - level} days`} of 100 it should be larger, and the figure does not say by how much.`,
      answer,
      errors: keyed(rng, [
        err((value * s) / 100, 'Stopped at one standard deviation.', 'About 16 of 100 days are worse than that. The confidence level asks for more.'),
        err(tidy((value * s * other) / 100), `Took the z value of a confidence level of ${level === 95 ? 99 : 95}%.`, `For ${level}% the z value is ${z}.`),
        err(tidy((value * s * level) / 10_000), 'Multiplied by the confidence level.', 'The level tells which z value to use. It is no factor itself.'),
        err(tidy((value * s * 2 * z) / 100), 'Took the distance between both sides of the curve.', 'Only the side of the losses counts.'),
        err(tidy((value * s) / 100 / z), 'Divided by the z value.', 'A higher level needs a larger figure.'),
      ]),
    };
  },
  check(q) {
    const [v, z] = [grab(q, /worth ₹ ([\d,]+)/), Number(/−([\d.]+) standard/.exec(q.conventions.join(' '))?.[1])];
    return Math.round(v * z * (percents(q)[0] as number)) / 100;
  },
});

const wholeYear = figureTemplate({
  id: 'R01.value-at-risk-of-a-year-with-a-gain',
  conceptId: 'c4',
  difficulty: 'complex',
  format: LAKHS,
  build(rng) {
    const [level, z] = rng.pick(LEVELS);
    const [value, s, m] = [rng.step(50, 400, 10), rng.int(12, 24), rng.int(7, 14)];
    const answer = tidy(normalVar(value, s, z, m));
    if (z * s < m + 4) return null;
    return {
      text: `A pension trust holds shares worth ₹ ${value} lakh. For the next year it expects a return of ${m}% with a standard deviation of ${s}%. At a confidence level of ${level}%, how large is the value at risk for the year, measured from the value of today?`,
      conventions: ['The return of the year follows the normal curve.', zText(level, z)],
      hints: ['Where does the curve of the year have its middle?', 'How far below today’s value does the bad case lie?'],
      working: [
        { title: 'Return in the bad case', text: `${m}% − ${z} × ${s}% = ${rate(m - z * s)}` },
        { title: 'Value at risk', text: `₹ ${value} lakh × ${rate(z * s - m)} = ${lakh(answer)}` },
      ],
      explanation: `Over a day the expected return is so small that it is left out. Over a year it moves the whole curve, and leaving it out would make the risk too large by ${lakhs((value * m) / 100)}.`,
      answer,
      errors: keyed(rng, [
        err((value * z * s) / 100, 'Left out the expected return.', 'The middle of the curve lies above today’s value by the expected gain.'),
        err((value * (z * s + m)) / 100, 'Added the expected return to the loss.', 'A gain that is expected makes the loss in the bad case smaller.'),
        err((value * (z * (s - m))) / 100, 'Took the expected return off the standard deviation.', 'It is taken off after the standard deviation has been multiplied by z.'),
        ...(s > m ? [err((value * (s - m)) / 100, 'Left out the z value.', `The level of ${level}% needs ${z} standard deviations.`)] : []),
        err((value * s) / 100, 'Stopped at one standard deviation.', `The level of ${level}% needs ${z} of them, and the expected return comes off.`),
      ]),
    };
  },
  check(q) {
    const [m, s] = percents(q) as [number, number];
    const v = grab(q, /worth ₹ (\d+) lakh/);
    const z = Number(/−([\d.]+) standard/.exec(q.conventions.join(' '))?.[1]);
    return v - v * (1 + (m - z * s) / 100);
  },
});

// ---------------------------------------------------------------- c5: time, yields and two positions

const manyDays = figureTemplate({
  id: 'R01.from-one-day-to-several',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build(rng) {
    const [days, root] = rng.pick(ROOTS);
    const one = rng.int(20, 160) / 4;
    const up = rng.bool();
    const answer = up ? one * root : one;
    const given = up ? one : one * root;
    if (!up && days !== 4 && days !== 9) return null;
    return {
      text: up
        ? `The value at risk of a portfolio for **one day** is ${lakhs(one)} at a confidence level of 99%. It would take ${days} trading days to sell the portfolio without pressing its price. What is the value at risk for ${days} days at the same level?`
        : `At a confidence level of 99%, the value at risk of a portfolio for **${days} days** is ${lakhs(given)}. What is it for one day at the same level?`,
      conventions: ['The results of the days are unrelated and equally spread, with an average of nil. The portfolio does not change.', `√${days} = ${root}.`],
      hints: ['Variances of unrelated days add up. What does this mean for the standard deviation?'],
      working: [{ title: up ? 'Several days' : 'One day', text: up ? `${lakhs(one)} × √${days} = ${lakhs(one)} × ${root} = ${lakh(answer)}` : `${lakhs(given)} ÷ √${days} = ${lakhs(given)} ÷ ${root} = ${lakh(answer)}` }],
      explanation: `Risk grows with the root of time, as good and bad days partly cancel out. ${up ? `${days} days carry ${root} times the risk of one day, and not ${days} times.` : `One day carries 1 ÷ ${root} of the risk of ${days} days.`}`,
      answer,
      errors: keyed(rng, up
        ? [
            err(one * days, 'Multiplied by the number of days.', 'That would need every day to go wrong at once. Good and bad days partly cancel out.'),
            err(one, 'Kept the figure of one day.', 'In more days, the price can stray farther.'),
            err(one * (1 + root), 'Added a day to the root.', 'The root covers all the days, the first one included.'),
            err((one * days) / 2, 'Took half the number of days.', 'The root of the number is needed.'),
          ]
        : [
            err(given / days, 'Divided by the number of days.', 'Risk grows with the root of time and not with time itself.'),
            err(given, 'Kept the figure of the longer time.', 'In one day, the price cannot stray as far.'),
            err(given * root, 'Multiplied by the root.', 'One day carries less risk than several.'),
            err((given * 2) / days, 'Halved the number of days in place of taking its root.', `√${days} = ${root}.`),
          ]),
    };
  },
  check(q) {
    const up = q.prompt.text.includes('for **one day**');
    const x = Number(/is ₹ ([\d.]+) lakh/.exec(q.prompt.text)?.[1]);
    const root = Number(/= ([\d.]+\d|\d)\.$/.exec(q.conventions[1] ?? '')?.[1]);
    return up ? x * root : x / root;
  },
});

const yearlySpread = figureTemplate({
  id: 'R01.one-day-from-a-yearly-spread',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build(rng) {
    const [level, z] = rng.pick(LEVELS);
    const [days, root] = rng.pick([[256, 16], [225, 15]] as const);
    const [value, daily] = [rng.step(100, 900, 50), rng.pick([1, 1.2, 1.25, 1.4, 1.5, 1.6, 1.8, 2])];
    const yearly = tidy(daily * root);
    const answer = tidy(normalVar(value, daily, z));
    return {
      text: `A portfolio of shares is worth ₹ ${value} lakh. The standard deviation of its **yearly** return is ${yearly}%. What is the value at risk for one day at a confidence level of ${level}%?`,
      conventions: [ONE_SIDE, `Take ${days} trading days for a year. The results of the days are unrelated. √${days} = ${root}.`, zText(level, z)],
      hints: ['Bring the standard deviation down to one day first.'],
      working: [
        { title: 'Daily standard deviation', text: `${yearly}% ÷ ${root} = ${daily}%` },
        { title: 'Value at risk', text: `₹ ${value} lakh × ${daily}% × ${z} = ${lakh(answer)}` },
      ],
      explanation: `Spreads of returns are mostly quoted for a year. A day carries 1 ÷ √${days} of the yearly spread, that is ${daily}%.`,
      answer,
      errors: keyed(rng, [
        err((value * yearly * z) / Math.sqrt(12) / 100, 'Divided by √12, as if a month were asked for.', `One day is asked for, so √${days} is the right divisor.`),
        err((value * daily) / 100, 'Left out the z value.', `The level of ${level}% needs ${z} standard deviations.`),
        err((value * daily * (level === 95 ? 2.33 : 1.65)) / 100, `Took the z value of a confidence level of ${level === 95 ? 99 : 95}%.`, `For ${level}% the z value is ${z}.`),
        err((value * daily * Math.sqrt(z)) / 100, 'Took the root of the z value too.', 'Only the time stands under a root.'),
      ]),
    };
  },
  check(q) {
    const [y] = percents(q) as [number];
    const c = q.conventions.join(' ');
    return (((grab(q, /worth ₹ (\d+) lakh/) * y) / Number(/= (\d+)\./.exec(c)?.[1])) * Number(/−([\d.]+) standard/.exec(c)?.[1])) / 100;
  },
});

/** '1,663.4' */
const plain = (x: number) => tidy(x).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const PAIRS = [['shares', 'gold'], ['shares', 'government bonds'], ['dollar deposits', 'shares'], ['copper', 'silver'], ['shares of banks', 'shares of drug makers']] as const;
const pair = figureTemplate({
  id: 'R01.two-positions-together',
  conceptId: 'c5',
  difficulty: 'medium',
  format: LAKHS,
  build(rng) {
    const [x, y] = rng.pick(PAIRS);
    const [a, b, r] = [rng.int(6, 40), rng.int(6, 40), rng.pick([-0.4, -0.3, -0.2, 0.2, 0.3, 0.4, 0.5, 0.6])];
    const answer = together(a, b, r);
    if (a === b) return null;
    return {
      text: `${pickDealer(rng)} holds two positions. For one day at a confidence level of 99%, the value at risk of its ${x} is ${lakhs(a)}, and that of its ${y} is ${lakhs(b)}. The correlation of the two returns is ${r < 0 ? `−${-r}` : `+${r}`}. What is the value at risk of both together?`,
      conventions: ['Results follow the normal curve with an average of nil. Both positions are held, and none is sold short.'],
      hints: ['It works like the risk of a portfolio of two: squares, and twice the product with the correlation.'],
      working: [
        { title: 'Squares', text: `${a}² + ${b}² = ${plain(a * a + b * b)}` },
        { title: 'Both together', text: `2 × ${r < 0 ? `(−${-r})` : r} × ${a} × ${b} = ${r < 0 ? '−' : ''}${plain(Math.abs(2 * r * a * b))}` },
        { title: 'Value at risk', text: `√${plain(a * a + b * b + 2 * r * a * b)} = ${lakh(answer)}` },
      ],
      explanation: `The simple sum of ${lakhs(a + b)} would be right only for a correlation of +1. Spreading the money takes ${lakh(a + b - answer)} off.`,
      answer,
      errors: keyed(rng, [
        err(a + b, 'Added the two figures.', 'Both worst cases need not come on the same day. The sum holds only for a correlation of +1.'),
        err(Math.sqrt(a * a + b * b), 'Left out the correlation.', 'That would be right for a correlation of nil.'),
        err(together(a, b, r / 2), 'Forgot to double the last term.', 'Each pair counts twice, as in the variance of a portfolio.'),
        err(together(a, b, -r), 'Turned the sign of the correlation round.', r > 0 ? 'A positive correlation adds to the risk.' : 'A negative correlation takes risk off.'),
        err((a + b) * Math.abs(r), 'Multiplied the sum by the correlation.', 'The correlation belongs to the product of the two figures, under the root.'),
      ]),
    };
  },
  check(q) {
    const [a, b] = [...q.prompt.text.matchAll(/is ₹ ([\d.]+) lakh/g)].map((m) => Number(m[1])) as [number, number];
    const m = /returns is ([−+])(0\.\d)/.exec(q.prompt.text);
    const r = (m?.[1] === '−' ? -1 : 1) * Number(m?.[2]);
    return Math.sqrt((a + b) ** 2 - 2 * (1 - r) * a * b);
  },
});

const bond = figureTemplate({
  id: 'R01.value-at-risk-of-a-bond-fund',
  conceptId: 'c5',
  difficulty: 'complex',
  format: LAKHS,
  build(rng) {
    const [level, z] = rng.pick(LEVELS);
    const [value, dur, y, move] = [rng.step(200, 900, 50), rng.int(30, 90) / 10, rng.pick([6, 7, 8]), rng.pick([4, 5, 6, 8, 10])];
    const mod = Number(toDecimals(dur / (1 + y / 100), 2));
    const answer = (value * mod * (move / 100) * z) / 100;
    return {
      text: `A bond fund is worth ₹ ${value} lakh. Its Macaulay duration is ${dur} years at a yield of ${y}%, compounded once a year. The standard deviation of the daily change of the yield is ${move} basis points. What is the value at risk for one day at a confidence level of ${level}%?`,
      conventions: ['All yields move by the same amount. Changes of the yield follow the normal curve with an average of nil. Leave out convexity.', zText(level, z), 'Round the modified duration to two decimal places. One basis point is 0.01%.'],
      hints: ['By how many percent does the fund move if the yield moves by one standard deviation?'],
      working: [
        { title: 'Modified duration', text: `${dur} ÷ ${1 + y / 100} = ${toDecimals(mod, 2)}` },
        { title: 'Bad move of the yield', text: `${z} × ${move / 100}% = ${bare((z * move) / 100)}%` },
        { title: 'Value at risk', text: `₹ ${value} lakh × ${toDecimals(mod, 2)} × ${bare((z * move) / 100)}% = ${lakh(answer)}` },
      ],
      explanation: `Duration turns the risk of the yield into the risk of the price. The fund loses when yields **rise**, by ${toDecimals(mod, 2)}% for each full point.`,
      answer,
      errors: keyed(rng, [
        err((value * dur * (move / 100) * z) / 100, 'Used the Macaulay duration.', 'For a change of the yield, it has to be divided by 1 + yield.'),
        err((value * mod * (move / 100)) / 100, 'Left out the z value.', `The level of ${level}% needs ${z} standard deviations.`),
        err((value * (move / 100) * z) / 100, 'Left out the duration.', 'The move of the yield is not yet the move of the price.'),
        err((value * mod * (move / 100) * z) / y / 100, 'Divided by the yield.', 'The spread is given in points of the yield already.'),
        err((value * mod * (move / 100) * (level === 95 ? 2.33 : 1.65)) / 100, `Took the z value of a confidence level of ${level === 95 ? 99 : 95}%.`, `For ${level}% the z value is ${z}.`),
      ]),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [v, d, y, m] = [/worth ₹ (\d+) lakh/, /duration is ([\d.]+\d|\d) years/, /yield of (\d)%/, /yield is (\d+) basis/].map((x) => Number(x.exec(t)?.[1])) as [number, number, number, number];
    const mod = Number(toDecimals((100 * d) / (100 + y), 2));
    return (v * mod * m * Number(/−([\d.]+) standard/.exec(q.conventions.join(' '))?.[1])) / 10_000;
  },
});

const ADDITIONS = ['a holding of gold', 'a holding of government bonds', 'a holding of silver', 'a deposit in dollars'] as const;
const verdict = (total: number, limit: number) => `${lakh(total)}: ${total > limit ? 'above the limit' : 'within the limit'}`;
const addition = computedTextTemplate({
  id: 'R01.may-the-position-be-added',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [z, s2] = [2.33, rng.pick([0.8, 1, 1.2, 1.5])];
    const [a, value] = [rng.int(12, 45), rng.step(300, 950, 50)];
    const b = tidy((value * s2 * z) / 100);
    const r = rng.pick([-0.3, -0.2, 0.2, 0.3, 0.4]);
    const total = together(a, b, r);
    const wants = rng.bool();
    const limit = Math.round(total * (wants ? 1.06 + rng.next() * 0.12 : 0.84 + rng.next() * 0.1));
    const others = [a + b, together(a, b, r / 2), b, together(a, (value * s2) / 100, r)];
    const turned = `${lakh(total)}: ${total > limit ? 'within the limit' : 'above the limit'}`;
    const slips = [verdict(total, limit), turned, ...others.map((x) => verdict(x, limit))];
    if (others.some((x) => Math.abs(x - limit) < 0.15) || new Set(slips).size < 6 || limit <= a || Math.abs(((total * 100) % 1) - 0.5) < 0.02) return null;
    return {
      text: `The value at risk of a trading desk for one day is ${lakhs(a)} at a confidence level of 99%. Its limit is ${lakhs(limit)}. A dealer wants to add ${rng.pick(ADDITIONS)} worth ₹ ${value} lakh. Its daily return has a standard deviation of ${s2}% and a correlation of ${r < 0 ? `−${-r}` : `+${r}`} with that of the desk. How large would the value at risk be, and does it respect the limit?`,
      conventions: ['Results follow the normal curve with an average of nil. The new holding is bought, not sold short.', zText(99, z)],
      hints: ['First the value at risk of the new holding alone.', 'Then put the two together with the correlation.'],
      working: [
        { title: 'New holding alone', text: `₹ ${value} lakh × ${s2}% × ${z} = ${lakhs(b)}` },
        { title: 'Together', text: `√(${a}² + ${bare(b)}² + 2 × ${r < 0 ? `(−${-r})` : r} × ${a} × ${bare(b)}) = ${lakh(total)}` },
        { title: 'Against the limit', text: `${lakh(total)} is ${total > limit ? 'more' : 'less'} than ${lakhs(limit)}` },
      ],
      explanation: `${total < a ? `The new holding even lowers the risk of the desk by ${lakh(a - total)}, as it often gains when the desk loses` : `The new holding adds ${lakh(total - a)} to the risk of the desk, and not its own ${lakhs(b)}`}. A limit has to be tested on the whole, with the correlation.`,
      correct: verdict(total, limit),
      errors: [
        err(slips[1] as string, 'Drew the wrong verdict from the right figure.', `The limit is ${lakhs(limit)}.`, true),
        err(slips[2] as string, 'Added the two figures.', 'That holds only for a correlation of +1.'),
        err(slips[3] as string, 'Forgot to double the last term under the root.', 'The pair counts twice.'),
        err(slips[4] as string, 'Tested the new holding alone.', 'The limit is one for the whole desk.'),
        err(slips[5] as string, 'Left out the z value of the new holding.', 'The figure of the desk is at 99%, so that of the holding has to be too.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [a, limit, v, s] = [/one day is ₹ ([\d.]+) lakh/, /limit is ₹ ([\d.]+) lakh/, /worth ₹ (\d+) lakh/, /deviation of ([\d.]+)%/].map((x) => Number(x.exec(t)?.[1])) as [number, number, number, number];
    const m = /correlation of ([−+])(0\.\d)/.exec(t);
    const [b, r] = [(v * s * 2.33) / 100, (m?.[1] === '−' ? -1 : 1) * Number(m?.[2])];
    return verdict(Math.sqrt((a + r * b) ** 2 + (1 - r * r) * b * b), limit);
  },
});

// ---------------------------------------------------------------- c6 and c7: past results

/** The worst results of a longer list, in order of their dates. */
function worst(count: number, rng: { int(a: number, b: number): number; shuffle<T>(x: readonly T[]): T[] }): { losses: number[]; mixed: number[] } {
  let x = rng.int(9, 16);
  const losses = [x];
  while (losses.length < count) losses.unshift((x += rng.int(1, 5)));
  return { losses, mixed: rng.shuffle(losses) };
}

const fromList = figureTemplate({
  id: 'R01.value-at-risk-from-past-results',
  conceptId: 'c6',
  difficulty: 'medium',
  format: LAKHS,
  build(rng) {
    const [days, level] = rng.pick([[100, 95], [200, 98], [500, 99], [100, 96]] as const);
    const k = Math.round((days * (100 - level)) / 100);
    const { losses, mixed } = worst(k + 3, rng);
    const answer = losses[k] as number;
    return {
      text: `A dealer looks at the results of the last ${days} trading days for the portfolio that is held today. The ${k + 3} worst days brought these losses, in ₹ lakh and in the order of their dates: ${mixed.join(', ')}. By the historical method, what is the value at risk for one day at a confidence level of ${level}%?`,
      conventions: [`Take the loss that was exceeded on exactly ${100 - level}% of the ${days} days.`],
      hints: [`How many days are ${100 - level}% of ${days}?`, 'Put the losses in order, the largest first.'],
      working: [
        { title: 'Days with a larger loss', text: `${100 - level}% × ${days} = ${k}` },
        { title: 'In order', text: losses.join(', ') },
        { title: 'Value at risk', text: `The ${k} largest losses lie beyond it, so it is the next one: ${lakhs(answer)}` },
      ],
      explanation: `${lakh(answer)}. No curve is assumed: the past days speak for themselves. If only few days are used, one odd day can change the figure a good deal.`,
      answer,
      errors: keyed(rng, [
        err(losses[k - 1] as number, `Took the loss number ${k} in the list.`, `This loss was exceeded on ${k - 1} days only.`),
        err(losses[0] as number, 'Took the largest loss.', 'It was never exceeded, so it belongs to a level of 100%.'),
        err(losses[k + 1] as number, 'Went one step too far down the list.', `This loss was exceeded on ${k + 1} days.`),
        err(losses.slice(0, k).reduce((a, b) => a + b, 0) / k, 'Took the average of the days beyond.', 'That is the average loss in the bad cases. Value at risk is the border to them.'),
        err(mixed[k] as number, 'Counted along the dates.', 'The losses have to be put in order of size first.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05)),
    };
  },
  check(q) {
    const [days, level] = [grab(q, /last (\d+) trading/), percents(q)[0] as number];
    const xs = (/dates: ([\d, ]+)\./.exec(q.prompt.text)?.[1] ?? '').split(', ').map(Number);
    return historicalVar(xs.map((x) => -x), Math.round((days * (100 - level)) / 100));
  },
});

const tail = figureTemplate({
  id: 'R01.average-loss-beyond-the-limit',
  conceptId: 'c7',
  difficulty: 'complex',
  format: LAKHS,
  build(rng) {
    const [days, level] = rng.pick([[100, 95], [200, 98], [500, 99], [100, 96]] as const);
    const k = Math.round((days * (100 - level)) / 100);
    const { losses, mixed } = worst(k + 2, rng);
    losses[0] = (losses[0] as number) + rng.int(5, 20);
    const list = mixed.map((x) => (x === Math.max(...mixed) ? (losses[0] as number) : x));
    const beyond = losses.slice(0, k);
    const answer = beyond.reduce((a, b) => a + b, 0) / k;
    const v = losses[k] as number;
    return {
      text: `Over the last ${days} trading days, the ${k + 2} largest losses of a fund were, in ₹ lakh: ${list.join(', ')}. The board knows the value at risk at a confidence level of ${level}%. It asks a further question: “If a day is worse than that, how much do we lose **on average**?” What is the answer?`,
      conventions: [`The value at risk is the loss that was exceeded on exactly ${100 - level}% of the ${days} days.`],
      hints: ['Which days are worse than the value at risk?'],
      working: [
        { title: 'Value at risk', text: `${100 - level}% × ${days} = ${k} days are worse, so it is ${lakhs(v)}` },
        { title: 'Average of the worse days', text: `(${beyond.join(' + ')}) ÷ ${k} = ${lakh(answer)}` },
      ],
      explanation: `This average is called the **expected shortfall**. Value at risk stops at the border of ${lakhs(v)}. Two funds with the same border can lose very different sums beyond it.`,
      answer,
      errors: keyed(rng, [
        err(v, 'Gave the value at risk itself.', 'The board asks what happens beyond it.'),
        err((beyond.reduce((a, b) => a + b, 0) + v) / (k + 1), 'Counted the value at risk among the worse days.', 'Only losses larger than it belong to the average.'),
        err(losses[0] as number, 'Took the worst day.', 'The question asks for the average of all days beyond the border.'),
        err(losses.reduce((a, b) => a + b, 0) / losses.length, 'Averaged all the losses in the list.', `Only the ${k} largest ones lie beyond the value at risk.`),
        err(answer - v, 'Gave how far the average lies beyond the border.', 'The whole loss of such a day is asked for.'),
      ]),
    };
  },
  check(q) {
    const [days, level] = [grab(q, /last (\d+) trading/), percents(q)[0] as number];
    const xs = (/lakh: ([\d, ]+)\./.exec(q.prompt.text)?.[1] ?? '').split(', ').map((x) => -Number(x));
    return averageBeyond(xs, Math.round((days * (100 - level)) / 100));
  },
});

const about = (x: number) => `On about ${x} day${x === 1 ? '' : 's'}`;
const breaches = computedTextTemplate({
  id: 'R01.how-many-days-beyond-the-limit',
  conceptId: 'c7',
  difficulty: 'easy',
  build(rng) {
    const [days, level] = [rng.step(100, 1000, 50), rng.pick([90, 95, 98, 99])];
    const answer = (days * (100 - level)) / 100;
    if (answer < 2 || !Number.isInteger(answer) || !Number.isInteger(answer / 2)) return null;
    const cut = rng.bool();
    return {
      text: `A bank works out its value at risk for one day at a confidence level of ${level}%. It then compares the figure of each day with the result of that day. If the method is sound, on about how many of ${days} days should the loss be larger than the value at risk?`,
      conventions: [],
      hints: ['What does the confidence level promise, and what does it leave open?'],
      working: [{ title: 'Days beyond', text: `${100 - level}% × ${days} = ${answer}` }],
      explanation: `About ${answer} days. Far more would mean that the method makes the risk too small. Far fewer would mean that it is too careful. This comparison is called **back-testing**.`,
      correct: about(answer),
      errors: [
        err('On none, as it is the largest loss', 'Took value at risk for the worst case.', `The level leaves ${100 - level}% of the days open.`, true),
        err(about(days - answer), 'Counted the days within the figure.', `On ${level}% of the days the loss should stay below it.`),
        cut
          ? err(about(answer / 2), 'Halved the share, as if gains and losses had to share it.', 'The level is meant for losses only, so the whole share lies on this side.')
          : err(about(answer * 2), 'Counted days with large gains as well.', 'Value at risk looks at losses only.'),
      ],
    };
  },
  check: (q) => about(grab(q, /of (\d+) days should/) - (grab(q, /of (\d+) days should/) * (percents(q)[0] as number)) / 100),
});

export const marketTemplates: Template[] = [oneDay, breaches, manyDays, yearlySpread, pair, fromList, wholeYear, bond, addition, tail].map((t) => twoMarks(t as Template));
