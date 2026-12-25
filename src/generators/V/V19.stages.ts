/** V19 templates with growth that changes: two and three stages and a late start (c5), and the H-model (c6). */
import { constantGrowth, hModel, hModelReturn, staged } from '@/engine/investment/dividendValue';
import type { Template } from '../api';
import { PAISE, PERCENT_1, REQUIRED, TWO_PLACES, amounts, at, column, dec, err, factorLine, factorText, factorsOf, figureTemplate, grab, growthTable, keyed, paise, percents, pickListed, rupees, sum, tidy, to2, twoMarks } from './V19.shared';

const conv = (k: number, n: number): string[] => [TWO_PLACES, factorLine(k, n)];
const factorsIn = (q: { conventions: string[] }): number[] => [...(q.conventions.find((c) => c.startsWith('Present value')) ?? '').matchAll(/0\.\d+/g)].map((m) => Number(m[0]));

const endPrice = figureTemplate({
  id: 'V19.price-at-the-end-of-fast-growth',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick([12, 13, 14, 15, 16]);
    const [fast, slow] = [rng.pick([15, 18, 20, 25]), rng.pick([4, 5, 6, 7])];
    const d = rng.int(3, 14);
    const n = 3;
    const s = staged(d, [fast, fast, fast], slow, k, undefined, to2);
    const d3 = at(s.dividends, 2);
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)}. Dividends will grow by ${fast}% a year for ${n} years, and by ${slow}% a year from then on. Holders require ${k}%. At which price should the share sell at the end of year ${n}, just after the dividend of that year?`,
      conventions: ['Take each dividend to two decimal places.'],
      hints: ['The price at the end of year 3 rests on the dividends from year 4 on.'],
      working: [
        { title: 'Dividends of years 1 to 3', text: s.dividends.map((x) => paise(x)).join(', ') },
        { title: 'Dividend of year 4', text: `${paise(d3)} × ${dec(1 + slow / 100, 2)} = ${paise(s.next)}` },
        { title: 'Price at the end of year 3', text: `${paise(s.next)} ÷ ${dec((k - slow) / 100, 2)} = ${paise(s.later)}` },
      ],
      explanation: `This price is a figure of year 3. To find the value of today, it still has to be brought back over three years and joined with the first three dividends.`,
      answer: s.later,
      errors: keyed(rng, [
        err(d3 / ((k - slow) / 100), 'Used the dividend of year 3.', 'It has just been paid. A buyer at the end of year 3 receives that of year 4.'),
        err((d3 * (1 + fast / 100)) / ((k - slow) / 100), 'Let the dividend of year 4 grow at the high rate.', 'The high rate ends with year 3.'),
        err((s.next * (1 + slow / 100)) / ((k - slow) / 100), 'Used the dividend of year 5.', 'This would give the price at the end of year 4.'),
        err(s.next / (k / 100), 'Left out the lasting growth.', `From year 4 on, dividends still grow by ${slow}%.`),
        err(s.later / (1 + k / 100) ** 3, 'Brought the price back to today.', 'The question asks for the price in year 3.'),
      ], 3),
    };
  },
  check(q) {
    const [fast = NaN, slow = NaN, k = NaN] = percents(q);
    let d = at(amounts(q), 0);
    for (let i = 0; i < 3; i++) d = to2(d * (1 + fast / 100));
    return to2((to2(d * (1 + slow / 100)) * 100) / (k - slow));
  },
});

const twoStages = figureTemplate({
  id: 'V19.value-in-two-stages',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick(REQUIRED);
    const [fast, slow] = [rng.pick([15, 18, 20, 25]), rng.pick([4, 5, 6, 7])];
    const d = rng.int(3, 14);
    const f = factorsOf(k, 3);
    const s = staged(d, [fast, fast, fast], slow, k, f, to2);
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)}. Dividends will grow by ${fast}% a year for three years, and by ${slow}% a year from then on. Holders require ${k}%. What is a share worth today?`,
      conventions: conv(k, 3),
      hints: ['Two parts: the dividends of the fast years, and the price at their end. Both have to be brought back to today.'],
      working: [
        { title: 'Dividends', text: s.dividends.map((x) => paise(x)).join(', ') },
        { title: 'Their present value', text: `${s.dividends.map((x, i) => `${dec(x, 2)} × ${factorText(at(f, i))}`).join(' + ')} = ${paise(s.presentDividends)}` },
        { title: 'Price at the end of year 3', text: `${dec(s.next, 2)} ÷ ${dec((k - slow) / 100, 2)} = ${paise(s.later)}` },
        { title: 'Its present value', text: `${dec(s.later, 2)} × ${factorText(at(f, 2))} = ${paise(s.presentLater)}` },
        { title: 'Value today', text: paise(s.value) },
      ],
      explanation: `${dec((s.presentLater / s.value) * 100, 0)}% of the value lies in the price at the end of year 3, and so in the lasting growth of ${slow}%. This figure deserves the most care.`,
      answer: s.value,
      errors: keyed(rng, [
        err(s.presentDividends + s.next / ((k - slow) / 100) * (at(f, 2) / (1 + k / 100)), 'Brought the later price back over four years.', 'The formula gives the price one year before the dividend of year 4, so at the end of year 3.'),
        err(s.presentDividends + (at(s.dividends, 2) / ((k - slow) / 100)) * at(f, 2), 'Used the dividend of year 3 for the later price.', 'A buyer at the end of year 3 receives the dividend of year 4 first.'),
        err(s.presentLater, 'Left out the dividends of the first three years.', 'The holder of today receives them.'),
        err(constantGrowth(d * (1 + slow / 100), k, slow), 'Let the dividend grow slowly from the start.', `For three years it grows by ${fast}%.`),
        err(s.presentDividends + s.later, 'Forgot to bring the later price back.', 'It is a price of year 3.'),
      ], 4),
    };
  },
  check(q) {
    const [fast = NaN, slow = NaN, k = NaN] = percents(q);
    const f = factorsIn(q);
    let [d, v] = [at(amounts(q), 0), 0];
    for (const x of f) {
      d = to2(d * (1 + fast / 100));
      v += d * x;
    }
    return to2(v) + to2(to2((to2(d * (1 + slow / 100)) * 100) / (k - slow)) * at(f, 2));
  },
});

const threeStages = figureTemplate({
  id: 'V19.value-in-three-stages',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick(REQUIRED);
    // In the middle, growth stands still for two years, or falls evenly towards the lasting rate.
    const falls = rng.bool();
    const [fast, third, fourth, slow] = falls
      ? rng.pick([[20, 15, 10, 5], [18, 14, 10, 6], [24, 18, 12, 6], [21, 16, 11, 6], [17, 13, 9, 5]] as const)
      : ((m: number) => [rng.pick([18, 20, 24]), m, m, rng.pick([5, 6])] as const)(rng.pick([10, 12, 14]));
    const d = rng.int(4, 15);
    const rates = [fast, fast, third, fourth];
    const f = factorsOf(k, 4);
    const s = staged(d, rates, slow, k, f, to2);
    const short = staged(d, [fast, fast], slow, k, f, to2);
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)}. The table shows the growth that is expected for the next four years. After year 4, dividends grow by ${slow}% a year for ever. Holders require ${k}%. What is a share worth today?`,
      tables: [growthTable(rates)],
      conventions: conv(k, 4),
      hints: ['Work out four dividends one after the other. After which year does the steady growth begin?'],
      working: [
        { title: 'Dividends of years 1 to 4', text: s.dividends.map((x) => paise(x)).join(', ') },
        { title: 'Their present value', text: paise(s.presentDividends) },
        { title: 'Price at the end of year 4', text: `${dec(s.next, 2)} ÷ ${dec((k - slow) / 100, 2)} = ${paise(s.later)}` },
        { title: 'Its present value', text: `${dec(s.later, 2)} × ${factorText(at(f, 3))} = ${paise(s.presentLater)}` },
        { title: 'Value today', text: paise(s.value) },
      ],
      explanation: `A stage in the middle avoids a jump from ${fast}% to ${slow}%. Real companies slow down step by step, as rivals come in and markets fill up.`,
      answer: s.value,
      errors: keyed(rng, [
        err(short.value, 'Left out the middle stage.', falls ? `Years 3 and 4 still bring growth of ${third}% and ${fourth}%.` : `Years 3 and 4 still bring growth of ${third}%.`),
        err(s.presentDividends + s.later * at(factorsOf(k, 5), 4), 'Brought the later price back over five years.', 'It is the price at the end of year 4.'),
        err(s.presentLater, 'Left out the dividends of the four years.', 'The holder of today receives them.'),
        err(s.presentDividends + (at(s.dividends, 3) / ((k - slow) / 100)) * at(f, 3), 'Used the dividend of year 4 for the later price.', 'It has just been paid then. The next one is that of year 5.'),
        err(sum(s.dividends) + s.presentLater, 'Added the four dividends without discounting them.', 'Each has its own factor.'),
      ], 3),
    };
  },
  check(q) {
    const rates = column(q, 1);
    const slow = grab(q, /grow by (\d+)% a year for ever/);
    const f = factorsIn(q);
    let [d, v] = [at(amounts(q), 0), 0];
    rates.forEach((g, i) => {
      d = to2(d * (1 + g / 100));
      v += d * at(f, i);
    });
    return to2(v) + to2(to2((to2(d * (1 + slow / 100)) * 100) / (grab(q, /require (\d+)%/) - slow)) * at(f, 3));
  },
});

const lateStart = figureTemplate({
  id: 'V19.value-when-dividends-start-late',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.pick(REQUIRED);
    const g = rng.pick([4, 5, 6, 8]);
    const first = rng.pick([3, 4, 5]);
    const d = rng.int(8, 30);
    if (k - g < 5) return null;
    const f = factorsOf(k, first);
    const then = to2(constantGrowth(d, k, g));
    const answer = then * at(f, first - 2);
    return {
      text: `${c.firm} puts all its profit into new works and pays no dividend for the time being. Its first dividend, ${rupees(d)} a share, is expected at the end of year ${first}. From then on, dividends grow by ${g}% a year. Holders require ${k}%. What is a share worth today?`,
      conventions: conv(k, first),
      hints: ['The formula gives the value one year before the first dividend. Which year is that?'],
      working: [
        { title: `Value at the end of year ${first - 1}`, text: `${rupees(d)} ÷ ${dec((k - g) / 100, 2)} = ${paise(then)}` },
        { title: 'Value today', text: `${paise(then)} × ${factorText(at(f, first - 2))} = ${paise(answer)}` },
      ],
      explanation: 'A share without a dividend today can be worth a great deal. Its value rests on dividends that come later, so it is more uncertain and reacts strongly to the required return.',
      answer,
      errors: keyed(rng, [
        err(then * at(f, first - 1), `Brought the value back over ${first} years.`, `The formula gives the value one year before the first dividend, at the end of year ${first - 1}.`),
        err(then, 'Forgot to bring the value back to today.', 'The formula gives a value of a later year.'),
        err(to2(constantGrowth(d * (1 + g / 100), k, g)) * at(f, first - 2), 'Let the first dividend grow by one more year.', `${rupees(d)} is already the dividend of year ${first}.`),
        err(d * at(f, first - 1), 'Valued the first dividend alone.', 'Many more follow.'),
        err((d / (k / 100)) * at(f, first - 2), 'Left out the growth.', `After the first dividend, the next ones grow by ${g}% a year.`),
      ], 3),
    };
  },
  check(q) {
    const [g = NaN, k = NaN] = percents(q);
    return to2((at(amounts(q), 0) * 100) / (k - g)) * at(factorsIn(q), grab(q, /end of year (\d)/) - 2);
  },
});

// ---------------------------------------------------------------- c6

const fading = figureTemplate({
  id: 'V19.value-by-the-h-model',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const k = rng.int(12, 17);
    const slow = rng.pick([4, 5, 6]);
    const fast = rng.pick([14, 16, 18, 20, 24]);
    const years = rng.pick([4, 6, 8, 10]);
    const d = rng.int(4, 16);
    const h = years / 2;
    const answer = hModel(d, fast, slow, h, k);
    return {
      text: `${c.firm} has just paid a dividend of ${rupees(d)}. Its dividends grow by ${fast}% a year at present. This growth is expected to fall in a straight line over ${years} years until it reaches ${slow}%, where it stays. Holders require ${k}%. What is a share worth by the H-model?`,
      conventions: ['Value = last dividend × [(1 + lasting growth) + H × (present growth − lasting growth)] ÷ (required return − lasting growth), with H as half of the years in which growth falls.'],
      hints: ['Find H first.'],
      working: [
        { title: 'H', text: `${years} ÷ 2 = ${h}` },
        { title: 'Steady part', text: `${d} × ${dec(1 + slow / 100, 2)} = ${dec(d * (1 + slow / 100), 2)}` },
        { title: 'Part for the extra growth', text: `${d} × ${h} × ${dec((fast - slow) / 100, 2)} = ${dec((d * h * (fast - slow)) / 100, 2)}` },
        { title: 'Value', text: `(${dec(d * (1 + slow / 100), 2)} + ${dec((d * h * (fast - slow)) / 100, 2)}) ÷ ${dec((k - slow) / 100, 2)} = ${paise(answer)}` },
      ],
      explanation: `With ${slow}% from the start, the share would be worth ${paise(constantGrowth(d * (1 + slow / 100), k, slow))}. The rest, ${paise(answer - constantGrowth(d * (1 + slow / 100), k, slow))}, is paid for the years of extra growth. The model is a good approximation and saves a long table.`,
      answer,
      errors: keyed(rng, [
        err(hModel(d, fast, slow, years, k), 'Used all the years for H.', 'H is half of them, as the extra growth fades from full to nil.'),
        err(constantGrowth(d * (1 + slow / 100), k, slow), 'Left out the extra growth.', `For ${years} years, growth lies above ${slow}%.`),
        err((d * (1 + fast / 100 + (h * (fast - slow)) / 100)) / ((k - slow) / 100), 'Put the present growth into the steady part.', 'The steady part takes the lasting growth.'),
        err((d * (1 + slow / 100 + (h * fast) / 100)) / ((k - slow) / 100), 'Multiplied H by the present growth.', 'Only the growth above the lasting rate is extra.'),
        err((d * ((h * (fast - slow)) / 100)) / ((k - slow) / 100), 'Gave the part for the extra growth alone.', 'The steady part has to be added.'),
      ], 3),
    };
  },
  check(q) {
    const [fast = NaN, slow = NaN, k = NaN] = percents(q);
    const d = at(amounts(q), 0);
    const h = grab(q, /over (\d+) years/) / 2;
    return (d * (100 + slow) + d * h * (fast - slow)) / (k - slow);
  },
});

const fadingReturn = figureTemplate({
  id: 'V19.return-by-the-h-model',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const c = pickListed(rng);
    const slow = rng.pick([4, 5, 6]);
    const fast = rng.pick([14, 16, 18, 20]);
    const years = rng.pick([4, 6, 8, 10]);
    const d = rng.int(5, 18);
    const aim = rng.int(11, 16);
    const p = Math.round(hModel(d, fast, slow, years / 2, aim) / 5) * 5 + rng.pick([-10, 0, 10]);
    const h = years / 2;
    if (p <= 60) return null;
    const answer = hModelReturn(d, fast, slow, h, p);
    const top = tidy(d * (1 + slow / 100 + (h * (fast - slow)) / 100));
    return {
      text: `The share of ${c.firm} trades at ${rupees(p)}, and a dividend of ${rupees(d)} has just been paid. Dividends grow by ${fast}% a year at present. This growth should fall in a straight line over ${years} years to ${slow}% and stay there. Which return a year does the price offer by the H-model?`,
      conventions: ['Value = last dividend × [(1 + lasting growth) + H × (present growth − lasting growth)] ÷ (required return − lasting growth), with H as half of the years in which growth falls.'],
      hints: ['Put the price in for the value, and solve for the return.'],
      working: [
        { title: 'Upper part', text: `${d} × [${dec(1 + slow / 100, 2)} + ${h} × ${dec((fast - slow) / 100, 2)}] = ${dec(top, 2)}` },
        { title: 'Return less lasting growth', text: `${dec(top, 2)} ÷ ${p} = ${dec((top / p) * 100, 1)}%` },
        { title: 'Return', text: `${dec((top / p) * 100, 1)}% + ${slow}% = ${dec(answer, 1)}%` },
      ],
      explanation: `If the forecast comes true, a buyer at ${rupees(p)} earns about ${dec(answer, 1)}% a year. Without the extra growth of the first years, it would be only ${dec(((d * (1 + slow / 100)) / p) * 100 + slow, 1)}%.`,
      answer,
      errors: keyed(rng, [
        err((top / p) * 100, 'Forgot to add the lasting growth.', 'The quotient gives return less growth.'),
        err(((d * (1 + slow / 100)) / p) * 100 + slow, 'Left out the extra growth of the first years.', 'It is a part of what the buyer pays for.'),
        err(hModelReturn(d, fast, slow, years, p), 'Used all the years for H.', 'H is half of the years in which growth falls.'),
        err((top / p) * 100 + fast, 'Added the present growth.', 'It does not last. The lasting growth is added.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.2), 3),
    };
  },
  check(q) {
    const [p = NaN, d = NaN] = amounts(q);
    const [fast = NaN, slow = NaN] = percents(q);
    const h = grab(q, /over (\d+) years/) / 2;
    return slow + (d * (100 + slow + h * (fast - slow))) / p;
  },
});

export const stageTemplates: Template[] = [endPrice, twoStages, threeStages, lateStart, fading, fadingReturn].map((t) => twoMarks(t as Template));
