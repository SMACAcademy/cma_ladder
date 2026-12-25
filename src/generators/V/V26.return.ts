/** V26 templates: growth between two days and rolling periods (c1), the benchmark (c2), falls and risk (c3). */
import { largestFall, riseNeeded, rolling, totalIndexReturn, yearlyGrowth } from '@/engine/investment/schemes';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  PERCENT, PERCENT_0, PERCENT_1, RUPEES, SIGNED_PERCENT, amounts, at, computedTextTemplate, dec, err, figures, grab, keyed, keyedWords, p2, paise, patiently, percents, pickFund, pickFunds, readSigned, rupees, signedFigures, signedPct, twoMarks,
} from './V25.shared';

const COMPOUND = 'Yearly rates are compound. A period may start at the end of any year in the table.';
const column = (q: { prompt: { tables?: { rows: string[][] }[] } }, i: number) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => readSigned(r[i]));
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** NAVs at the end of the years 0 to n, from yearly moves. */
const path = (start: number, moves: readonly number[]): number[] => moves.reduce<number[]>((xs, m) => [...xs, roundTo(at(xs, xs.length - 1) * (1 + m / 100), 2)], [start]);

const growth = figures({
  id: 'V26.compound-growth-between-two-days',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const years = rng.pick([3, 4, 5, 7]);
    const first = rng.int(100, 600) / 10;
    const last = roundTo(first * (1 + rng.int(6, 19) / 100) ** years * (1 + rng.int(-9, 9) / 300), 2);
    const answer = yearlyGrowth(first, last, years);
    const all = (last / first - 1) * 100;
    return {
      text: `The growth option of ${pickFund(rng)} had a NAV of ${paise(first)} on 31 March of one year and of ${paise(last)} exactly ${years} years later. What was its compound yearly growth from point to point?`,
      hints: ['By which factor did the NAV grow?', `Take the ${years}th root of the factor, or raise it to the power 1/${years}.`.replace('3th', 'third').replace('4th', 'fourth').replace('5th', 'fifth').replace('7th', 'seventh')],
      working: [
        { title: 'Factor', text: `${dec(last)} ÷ ${dec(first)} = ${dec(last / first, 4)}` },
        { title: 'Per year', text: `${dec(last / first, 4)}^(1/${years}) − 1 = ${p2(answer)}` },
      ],
      explanation: 'This figure depends on two days only. What happened between them does not show.',
      answer,
      errors: keyed(rng, [
        err(all / years, 'Divided the whole gain by the years.', 'Gains earn gains, so a lower yearly rate is enough.'),
        err(yearlyGrowth(first, last, years - 1), 'Took one year too few.', `There are ${years} years between the two days.`),
        err(yearlyGrowth(first, last, years + 1), 'Took one year too many.', `There are ${years} years between the two days, although they fall in ${years + 1} calendar years.`),
        err(all, 'Gave the gain of all years together.', 'The question asks for one year.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = amounts(q) as [number, number];
    return (Math.exp(Math.log(b / a) / grab(q, /exactly (\d) years/)) - 1) * 100;
  },
});

const rollingOne = figures({
  id: 'V26.average-or-lowest-rolling-return',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PERCENT,
  tries: 200,
  build(rng) {
    const moves = Array.from({ length: 5 }, () => rng.pick([-14, -8, -4, 3, 6, 9, 12, 15, 18, 22, 26]));
    const nav = path(rng.int(20, 60), moves);
    const all = rolling(nav, 3);
    const low = rng.bool();
    const answer = low ? Math.min(...all) : total(all) / 3;
    const point = yearlyGrowth(at(nav, 0), at(nav, 5), 5);
    if (Math.min(...all) < 1.5 || all.indexOf(Math.min(...all)) === (low ? 0 : -1) || Math.abs(point - answer) < 0.4) return null;
    const two = rolling(nav, 2);
    return {
      text: `The table shows the NAV of ${pickFund(rng)} at the end of six years. Take all rolling periods of three years. What is ${low ? 'the lowest compound yearly return among them' : 'the average of their compound yearly returns'}?`,
      tables: [{ head: ['End of year', 'NAV (₹)'], rows: nav.map((x, i) => [String(i), dec(x)]) }],
      conventions: [COMPOUND, ...(low ? [] : ['Take the plain average of the periods.'])],
      hints: ['The first period runs from the end of year 0 to the end of year 3. How many are there?'],
      working: [
        ...all.map((r, i) => ({ title: `Year ${i} to ${i + 3}`, text: `(${dec(at(nav, i + 3))} ÷ ${dec(at(nav, i))})^(1/3) − 1 = ${p2(r)}` })),
        { title: low ? 'Lowest' : 'Average', text: low ? `The lowest is ${p2(answer)}` : `(${all.map((r) => dec(r)).join(' + ')}) ÷ 3 = ${p2(answer)}` },
      ],
      explanation: `From point to point over all five years the scheme made ${p2(point)} a year. Rolling periods show how much depended on the day of the purchase: from ${p2(Math.min(...all))} to ${p2(Math.max(...all))}.`,
      answer,
      errors: keyed(rng, [
        err(point, 'Took the growth from the first to the last day.', 'This is one period of five years. The question asks for periods of three years.'),
        err(low ? total(all) / 3 : Math.min(...all), low ? 'Gave the average of the periods.' : 'Gave the lowest period.', low ? 'The question asks for the lowest one.' : 'The question asks for the average.'),
        err(at(all, 0), 'Stopped after the first period.', 'Two more periods follow, each one year later.'),
        err(at(all, 2), 'Took the last period only.', 'There are three periods of three years.'),
        err(low ? Math.min(...two) : total(two) / 4, 'Took periods of two years.', 'The question asks for three years.'),
        err(Math.max(...all), 'Gave the highest period.', low ? 'The question asks for the lowest one.' : 'The question asks for the average.'),
      ], 2),
    };
  },
  check(q) {
    const v = column(q, 1);
    const rs = [0, 1, 2].map((i) => (Math.cbrt(at(v, i + 3) / at(v, i)) - 1) * 100);
    return q.prompt.text.includes('lowest') ? Math.min(...rs) : total(rs) / 3;
  },
});

const ahead = figures({
  id: 'V26.share-of-rolling-periods-ahead',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT_0,
  tries: 200,
  build(rng) {
    const n = rng.pick([5, 6, 6]);
    const span = 2;
    const scheme = Array.from({ length: n }, () => rng.int(-8, 26));
    const index = scheme.map((x) => x + rng.pick([-7, -5, -3, -2, 2, 3, 4, 6]));
    const two = (xs: readonly number[]) => xs.slice(1).map((x, i) => ((1 + at(xs, i) / 100) * (1 + x / 100) - 1) * 100);
    const [a, b] = [two(scheme), two(index)];
    const count = a.filter((x, i) => x > at(b, i)).length;
    const years = scheme.filter((x, i) => x > at(index, i)).length;
    const periods = n - span + 1;
    const answer = (count / periods) * 100;
    if (count === 0 || count === periods || a.some((x, i) => Math.abs(x - at(b, i)) < 1) || !Number.isInteger(answer) || Math.abs(years / n - count / periods) < 0.03) return null;
    return {
      text: `An adviser wants to know how reliably ${pickFund(rng)} beats its benchmark. In what part of all rolling periods of two years was the scheme ahead?`,
      tables: [{ head: ['Year', 'Scheme', 'Benchmark'], rows: scheme.map((x, i) => [String(i + 1), signedPct(x, 0), signedPct(at(index, i), 0)]) }],
      conventions: ['A period of two years may start with any year in the table but the last. Link the two yearly returns.'],
      hints: [`${n} years give ${periods} periods of two years.`, 'For each period: (1 + first year) × (1 + second year) for both.'],
      working: [
        { title: 'Growth in two years', text: a.map((x, i) => `years ${i + 1} and ${i + 2}: ${signedPct(x, 1)} against ${signedPct(at(b, i), 1)}`).join('; ') },
        { title: 'Part ahead', text: `${count} of ${periods} periods = ${Math.round(answer)}%` },
      ],
      explanation: 'A steady lead shows in most periods. A single lucky year can lift the total and still leave most periods behind.',
      answer,
      errors: keyed(rng, [
        err((years / n) * 100, 'Counted single years.', 'The question asks for periods of two years.'),
        err((count / n) * 100, `Divided by ${n} years.`, `There are only ${periods} periods.`),
        err(100 - answer, 'Counted the periods in which the benchmark was ahead.', 'The question asks for the scheme.'),
        err(((count + 1) / periods) * 100, 'Counted one period too many.', 'Work out both growths for each period. A lead in one year can be lost in the other.'),
        err(((count - 1) / periods) * 100, 'Counted one period too few.', 'Work out both growths for each period. A gap in one year can be made good in the other.'),
      ], 2),
    };
  },
  check(q) {
    const [s, b] = [column(q, 1), column(q, 2)];
    const wins = s.slice(1).filter((x, i) => (100 + at(s, i)) * (100 + x) > (100 + at(b, i)) * (100 + at(b, i + 1))).length;
    return (100 * wins) / (s.length - 1);
  },
});

const lead = signedFigures({
  id: 'V26.lead-over-the-index-with-dividends',
  conceptId: 'c2',
  difficulty: 'easy',
  format: SIGNED_PERCENT,
  build(rng) {
    const first = rng.int(40, 220) * 100;
    const rise = rng.int(4, 18);
    const last = first * (1 + rise / 100);
    const div = (first * rng.pick([1, 1.25, 1.5, 1.75])) / 100;
    if (!Number.isInteger(last) || !Number.isInteger(div)) return null;
    const own = roundTo(rise + rng.pick([-2.4, -1.6, -0.9, 0.6, 0.9, 2.6, 3.2, 4.1]) + rng.int(-3, 3) / 10, 1);
    const all = totalIndexReturn(first, last, div);
    const answer = own - all;
    if (Math.abs(answer) < 0.25) return null;
    const n = (x: number) => x.toLocaleString('en-IN');
    return {
      text: `In one year ${pickFund(rng)} earned ${dec(own, 1)}% after costs. The price index of its benchmark went from ${n(first)} to ${n(last)}. The companies in the index paid dividends worth ${n(div)} index points. By how many percentage points was the scheme ahead of its benchmark, or behind it (−)?`,
      conventions: ['Compare with the total return index. Dividends came at the end of the year.'],
      hints: ['The scheme keeps the dividends of its shares. What should it be compared with?'],
      working: [
        { title: 'Benchmark with dividends', text: `(${n(last)} + ${n(div)} − ${n(first)}) ÷ ${n(first)} = ${p2(all)}` },
        { title: 'Lead', text: `${dec(own, 1)}% − ${p2(all)} = ${signedPct(answer)}` },
      ],
      explanation: `The price index alone rose by ${rise}%. Against it every scheme looks better than it is, by about the dividend yield.`,
      answer,
      errors: keyed(rng, [
        err(own - rise, 'Compared with the price index.', 'It leaves the dividends out, but the scheme has received them.'),
        err(all - own, 'Took the difference the wrong way round.', 'The question asks how far the scheme was ahead.'),
        err(own + (div / first) * 100 - rise, 'Added the dividends to the scheme.', 'Its return already holds them.'),
        err(own - rise - (div / last) * 200, 'Counted the dividends twice.', 'They belong to the index once.'),
      ], 1),
    };
  },
  check(q) {
    const [own] = percents(q) as [number];
    const [a, b, d] = [grab(q, /from ([\d,]+) to/), grab(q, /to ([\d,]+)\. The/), grab(q, /worth ([\d,.]+) index points/)];
    return own - (100 * (b + d)) / a + 100;
  },
});

const rupeesLead = figures({
  id: 'V26.what-a-lead-over-the-index-is-worth',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(1, 8) * 50_000;
    const years = rng.pick([3, 4, 5]);
    const [index, more] = [rng.int(8, 14), rng.pick([1, 1.5, 2, 2.5, 3])];
    const own = index + more;
    const end = (r: number) => sum * (1 + r / 100) ** years;
    const answer = roundTo(end(own) - end(index), 0);
    const [f, g] = [(1 + own / 100) ** years, (1 + index / 100) ** years];
    return {
      text: `Over ${years} years ${pickFund(rng)} grew by ${own}% a year and its total return index by ${index}% a year. How much more did ${rupees(sum)} become in the scheme than in the index?`,
      conventions: ['Both rates are compound yearly rates after all costs of the scheme.'],
      hints: ['Let the money grow in both ways, and compare the two sums.'],
      working: [
        { title: 'Scheme', text: `${rupees(sum)} × ${dec(1 + own / 100, 3)}^${years} = ${rupees(sum * f)}` },
        { title: 'Index', text: `${rupees(sum)} × ${dec(1 + index / 100)}^${years} = ${rupees(sum * g)}` },
        { title: 'Difference', text: rupees(answer) },
      ],
      explanation: 'A small lead grows with the years, since it is earned on past gains as well. A small lag does the same in the other direction.',
      answer,
      errors: keyed(rng, [
        err(sum * (more / 100) * years, 'Took the lead as simple interest.', 'The lead is also earned on the gains of earlier years.'),
        err(sum * ((1 + more / 100) ** years - 1), 'Let the money grow at the lead alone.', 'The lead comes on top of the growth of the index.'),
        err((sum * more) / 100, 'Took one year only.', `The money was invested for ${years} years.`),
        err(end(own) - sum, 'Gave the whole gain of the scheme.', 'The question asks for the difference from the index.'),
        err(sum * (1 + own / 100) ** (years + 1) - sum * (1 + index / 100) ** (years + 1), 'Let the money grow for one year too many.', `It was invested for ${years} years.`),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = percents(q) as [number, number];
    let [x, y] = [amounts(q)[0] as number, amounts(q)[0] as number];
    for (let i = 0; i < grab(q, /Over (\d) years/); i++) { x += (x * a) / 100; y += (y * b) / 100; }
    return x - y;
  },
});

// ---------------------------------------------------------------- c3

const fall = figures({
  id: 'V26.largest-fall-from-a-peak',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  tries: 200,
  build(rng) {
    const nav = path(rng.int(20, 80), Array.from({ length: 7 }, () => rng.pick([-16, -11, -7, -4, 3, 6, 9, 14, 19])));
    const answer = largestFall(nav);
    const [hi, lo] = [Math.max(...nav), Math.min(...nav)];
    const steps = nav.slice(1).map((x, i) => (1 - x / at(nav, i)) * 100);
    const one = Math.max(...steps);
    let peak = 0;
    let pair: [number, number] = [0, 0];
    for (const x of nav) { peak = Math.max(peak, x); if (Math.abs((1 - x / peak) * 100 - answer) < 1e-9) pair = [peak, x]; }
    if (answer < 10 || Math.abs(answer - one) < 0.5) return null;
    return {
      text: `The table shows the NAV of ${pickFund(rng)} at the end of eight quarters. What was the largest fall from a peak to a later low?`,
      tables: [{ head: ['Quarter', 'NAV (₹)'], rows: nav.map((x, i) => [String(i + 1), dec(x)]) }],
      conventions: ['Take the fall in per cent of the peak, and look at the NAVs of the table only.'],
      hints: ['For each quarter: how far does the NAV lie below the highest NAV so far?'],
      working: [
        { title: 'Peak and later low', text: `${dec(pair[0])} and ${dec(pair[1])}` },
        { title: 'Fall', text: `(${dec(pair[0])} − ${dec(pair[1])}) ÷ ${dec(pair[0])} = ${p2(answer)}` },
      ],
      explanation: 'This is what an unlucky holder went through who bought at the peak. The order matters: a low before the peak does not count.',
      answer,
      errors: keyed(rng, [
        err(one, 'Took the largest fall within one quarter.', 'The fall went on, or came back, over several quarters.'),
        err(((pair[0] - pair[1]) / pair[1]) * 100, 'Divided by the low.', 'A fall is reckoned on where it began, the peak.'),
        err((1 - lo / hi) * 100, 'Took the highest and the lowest NAV without a look at the order.', 'The low has to come after the peak.'),
        err((1 - at(nav, 7) / hi) * 100, 'Measured from the peak to the last NAV.', 'The lowest point after the peak counts.'),
        err((1 - pair[1] / at(nav, 0)) * 100, 'Measured from the first NAV.', 'The fall begins at the peak.'),
      ], 2),
    };
  },
  check(q) {
    const v = column(q, 1);
    return Math.max(...v.flatMap((a, i) => v.slice(i).map((b) => 100 - (100 * b) / a)));
  },
});

const back = figures({
  id: 'V26.rise-needed-after-a-fall',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const f = rng.pick([12, 15, 18, 20, 24, 28, 30, 35, 36, 40, 45]);
    const up = rng.pick([4, 5, 8, 10]);
    const left = (1 - f / 100) * (1 + up / 100);
    const answer = (1 / left - 1) * 100;
    return {
      text: `The NAV of ${pickFund(rng)} fell by ${f}% from its peak. Since then it has risen by ${up}%. By how much does it still have to rise to reach the old peak?`,
      hints: ['Let the peak be 100. Where does the NAV stand now?'],
      working: [
        { title: 'NAV now', text: `100 × ${dec(1 - f / 100)} × ${dec(1 + up / 100)} = ${dec(left * 100)}` },
        { title: 'Rise needed', text: `100 ÷ ${dec(left * 100)} − 1 = ${dec(answer, 1)}%` },
      ],
      explanation: 'The rise is reckoned on a smaller base than the fall. This is why a deep fall takes so long to make good.',
      answer,
      errors: keyed(rng, [
        err(f - up, 'Took the rise off the fall.', 'The two are reckoned on different bases.'),
        err(riseNeeded(f), 'Left out the rise so far.', `A part of the way has been made: ${up}% on the low.`),
        err(riseNeeded(f) - up, 'Took the rise so far off as it stands.', 'It was earned on the low. What is missing is reckoned on the NAV of today.'),
        err(f, 'Took the fall for the rise.', 'From a lower NAV the same per cent brings less.'),
        err((1 - left) * 100, 'Set the gap against the peak.', 'The rise is reckoned on the NAV of today.'),
      ], 2),
    };
  },
  check(q) {
    const [f, up] = percents(q) as [number, number];
    return 1_000_000 / ((100 - f) * (100 + up)) - 100;
  },
});

const score = computedTextTemplate({
  id: 'V26.scheme-that-passes-all-limits',
  conceptId: 'c3',
  difficulty: 'complex',
  build: patiently((rng) => {
    const names = pickFunds(rng, 4);
    const years = rng.pick([3, 5]);
    const rows = names.map(() => ({ first: rng.int(20, 60), g: rng.int(90, 170) / 10, fall: rng.int(12, 34), risk: rng.int(110, 210) / 10 }));
    const [index, maxFall, maxRisk] = [rng.int(100, 130) / 10, rng.pick([20, 22, 25]), rng.pick([15, 16, 17, 18])];
    const last = rows.map((r) => roundTo(r.first * (1 + r.g / 100) ** years, 2));
    const growthOf = rows.map((r, i) => yearlyGrowth(r.first, at(last, i), years));
    const ok = rows.map((r, i) => at(growthOf, i) > index && r.fall <= maxFall && r.risk <= maxRisk);
    const faults = rows.map((r, i) => [at(growthOf, i) <= index, r.fall > maxFall, r.risk > maxRisk].filter(Boolean).length);
    const win = ok.indexOf(true);
    if (ok.filter(Boolean).length !== 1 || growthOf.some((g) => Math.abs(g - index) < 0.35) || faults.some((f) => f > 1) || at(growthOf, win) === Math.max(...growthOf)) return null;
    const best = growthOf.indexOf(Math.max(...growthOf));
    const why = (i: number) => { const r = rows[i] as (typeof rows)[number]; return at(growthOf, i) <= index ? `It grew by ${p2(at(growthOf, i))} a year, which is less than its benchmark.` : r.fall > maxFall ? `It fell by ${r.fall}% from its peak, and ${maxFall}% is the most the family can bear.` : `Its standard deviation of ${dec(r.risk, 1)}% is above the limit.`; };
    const slip = (i: number) => (i === best ? 'Took the highest growth and overlooked a limit.' : at(growthOf, i) <= index ? 'Overlooked that it did not beat the benchmark.' : 'Overlooked one of the two limits on risk.');
    const wrong = [best, 0, 1, 2, 3].filter((i, k, xs) => i !== win && xs.indexOf(i) === k);
    return {
      text: `A family looks for a scheme that has beaten its benchmark, has never lost more than ${maxFall}% from a peak, and has a standard deviation of ${maxRisk}% at most. The total return index of the benchmark grew by ${dec(index, 1)}% a year in the last ${years} years. Which scheme passes all three tests?`,
      tables: [{ head: ['Scheme', `NAV ${years} years ago (₹)`, 'NAV now (₹)', 'Largest fall', 'Standard deviation'], rows: rows.map((r, i) => [at(names, i), dec(r.first), dec(at(last, i)), `${r.fall}%`, `${dec(r.risk, 1)}%`]) }],
      conventions: ['Growth is the compound yearly rate. All schemes have the same benchmark.'],
      hints: ['Strike out the schemes that break a limit first. Then work out the growth of the rest.'],
      working: rows.map((r, i) => ({ title: at(names, i), text: `growth ${p2(at(growthOf, i))}, fall ${r.fall}%, standard deviation ${dec(r.risk, 1)}%: ${i === win ? 'passes' : why(i).replace(/^It /, 'it ').replace(/^Its /, 'its ')}` })),
      explanation: 'The scheme with the highest growth is of no use to holders who would leave in its deepest fall.',
      correct: at(names, win),
      errors: keyedWords(rng, wrong.map((i) => err(at(names, i), slip(i), why(i))), 1),
    };
  }, 1500),
  check(q) {
    const [fallMax, riskMax, index] = percents(q) as [number, number, number];
    const years = grab(q, /last (\d) years/);
    const good = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => Number(r[1]) * (1 + index / 100) ** years < Number(r[2]) && readSigned(r[3]) <= fallMax && readSigned(r[4]) <= riskMax);
    return good.length === 1 ? (good[0]?.[0] ?? '') : '';
  },
});

export const returnTemplates: Template[] = [growth, rollingOne, ahead, lead, rupeesLead, fall, back, score].map((t) => twoMarks(t as Template));
