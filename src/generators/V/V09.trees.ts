/** V09 figure templates: paths and dates (c1), the average of a tree (c2), chances along the paths (c3), giving up (c4). */
import { table } from '@/content/rich';
import { cash, chance, choice, worthByYearOfSale, worthToday } from '@/engine/investment/projectTree';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { BEST, DATES, FACTORS, LAKH, at, cell, dec, f3, keyed, p1, patiently, pickVenture, readFactors, rowsOf, signed, signedTemplate, tidy, towards, twoMarks, whole } from './V09.shared';

const f = (x: number) => dec(x, 3);
const factors = (k: number, n: number) => Array.from({ length: n }, (_, i) => f3(k, i + 1));
const near = (x: number) => Math.round(x);

// ---------------------------------------------------------------- c1

const onePath = signedTemplate({
  id: 'V09.npv-of-one-path',
  conceptId: 'c1',
  difficulty: 'easy',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const fs = factors(k, 3);
    const year1 = rng.int(6, 16) * LAKH;
    const [a, b] = [[rng.int(12, 24), rng.int(12, 24)], [rng.int(3, 9), rng.int(3, 9)]].map((r) => r.map((x) => x * LAKH)) as [number[], number[]];
    const good = rng.pick([true, false]);
    const [mine, other] = good ? [a, b] : [b, a];
    const pv = (r: readonly number[]) => year1 * at(fs, 0) + at(r, 0) * at(fs, 1) + at(r, 1) * at(fs, 2);
    const outlay = Math.round((pv(mine) * rng.int(82, 118)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv(mine) - outlay);
    if (!whole(answer) || Math.abs(answer) < 30000) return null;
    const p = rng.pick([0.4, 0.5, 0.6, 0.7]);
    return {
      text: `The tree for ${v.plan}, planned by ${v.firm}, begins with an outlay of ${rupees(outlay)}. Year 1 brings ${rupees(year1)} in any case. Then comes a circle: with a chance of ${p1(p)}, years 2 and 3 are good, otherwise they are poor. What is the NPV of the **${good ? 'good' : 'poor'} path**?`,
      tables: [table(['Path', 'Year 2', 'Year 3'], [['Good', rupees(at(a, 0)), rupees(at(a, 1))], ['Poor', rupees(at(b, 0)), rupees(at(b, 1))]])],
      conventions: [FACTORS(k, fs.map(f)), DATES],
      hints: ['One path means one line of flows. Does its chance belong in its NPV?'],
      working: [
        { title: 'Flows in money of today', text: `${rupees(year1)} × ${f(at(fs, 0))} + ${rupees(at(mine, 0))} × ${f(at(fs, 1))} + ${rupees(at(mine, 1))} × ${f(at(fs, 2))} = ${rupees(tidy(pv(mine)))}` },
        { title: 'NPV', text: `${rupees(tidy(pv(mine)))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The ${good ? 'good' : 'poor'} path has an NPV of ${signed(answer)}. The chance of ${p1(good ? p : 1 - p)} comes in only when the paths are averaged.`,
      answer,
      errors: keyed(rng, [
        err(tidy(year1 + sum(mine) - outlay), 'Did not discount.', 'The flows come in three different years.'),
        err(tidy(year1 * at(fs, 0) + (at(mine, 0) + at(mine, 1)) * at(fs, 1) - outlay), 'Used the factor of year 2 for year 3 as well.', `The last flow waits for three years. Its factor is ${f(at(fs, 2))}.`),
        err(tidy(at(mine, 0) * at(fs, 1) + at(mine, 1) * at(fs, 2) - outlay), 'Left out year 1.', 'Its flow comes on every path.'),
        err(tidy((good ? p : 1 - p) * answer), 'Multiplied the NPV of the path by its chance.', 'This is its part in the average, not the NPV that comes out if the path happens.'),
        err(tidy(pv(other) - outlay), 'Followed the other path.', `The question asks for the ${good ? 'good' : 'poor'} one.`),
      ], 3),
    };
  }, 40),
  check(q) {
    const [outlay = NaN, y = NaN] = amounts(q);
    const r = q.prompt.text.includes('**good path**') ? 0 : 1;
    const fs = readFactors(q);
    return y * at(fs, 0) + cell(q, 0, r, 1) * at(fs, 1) + cell(q, 0, r, 2) * at(fs, 2) - outlay;
  },
});

// ---------------------------------------------------------------- c2

const fromList = signedTemplate({
  id: 'V09.expected-npv-from-a-list-of-ends',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const ps = rng.pick([[0.42, 0.18, 0.12, 0.28], [0.35, 0.15, 0.1, 0.4], [0.3, 0.2, 0.15, 0.35], [0.48, 0.12, 0.16, 0.24], [0.24, 0.16, 0.18, 0.42]] as const);
    const xs = [rng.int(18, 40), rng.int(5, 14), -rng.int(2, 9), -rng.int(12, 36)].map((x) => x * LAKH);
    const answer = tidy(sum(xs.map((x, i) => x * at(ps, i))));
    if (!whole(answer) || Math.abs(answer) < 40000) return null;
    const last = at(ps, 3);
    return {
      text: `A clerk of ${v.firm} has listed the four ends of the tree for ${v.plan}, with their joint chances. One chance is missing. What is the expected NPV?`,
      tables: [table(['End', 'Joint chance', 'NPV'], xs.map((x, i) => [String(i + 1), i === 3 ? 'missing' : p1(at(ps, i)), signed(x)]))],
      hints: ['What do the joint chances of all ends add up to?'],
      working: [
        { title: 'Missing chance', text: `1 − ${ps.slice(0, 3).map(p1).join(' − ')} = ${p1(last)}` },
        { title: 'Average', text: `${xs.map((x, i) => `${p1(at(ps, i))} × ${signed(x)}`).join(' + ')} = ${signed(answer)}` },
      ],
      explanation: `The expected NPV is ${signed(answer)}. The ends of a tree are all that can happen, so their joint chances add up to 1.`,
      answer,
      errors: keyed(rng, [
        err(tidy(answer - last * at(xs, 3)), 'Left out the end without a chance.', `Its chance can be found: ${p1(last)}.`),
        err(tidy(sum(xs) / 4), 'Took a plain average.', 'The ends are not equally likely.'),
        err(tidy(answer - 2 * last * at(xs, 3)), 'Added the loss of the last end as a gain.', 'Its NPV has a minus sign.'),
        err(tidy(answer - 2 * at(ps, 2) * at(xs, 2)), 'Added the loss of end 3 as a gain.', 'Its NPV has a minus sign.'),
      ], 2),
    };
  }, 30),
  check(q) {
    const known = [0, 1, 2].map((r) => cell(q, 0, r, 1));
    return tidy([...known, 1 - sum(known)].reduce((a, p, r) => a + p * cell(q, 0, r, 2), 0));
  },
});

const threeYears = signedTemplate({
  id: 'V09.expected-npv-of-a-tree-over-three-years',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 14);
    const fs = factors(k, 3);
    const [p, h, l] = [rng.pick([0.5, 0.6, 0.7]), rng.pick([0.7, 0.8, 0.9]), rng.pick([0.2, 0.3, 0.4])];
    const [hi, lo] = [rng.int(14, 28) * LAKH, rng.int(3, 9) * LAKH];
    const q2 = tidy(p * h + (1 - p) * l);
    const q3 = tidy(q2 * h + (1 - q2) * l);
    const npv = (qs: readonly number[]) => sum(qs.map((q, i) => (q * hi + (1 - q) * lo) * at(fs, i)));
    const pv = npv([p, q2, q3]);
    const outlay = Math.round((pv * rng.int(86, 112)) / 100 / LAKH) * LAKH;
    const raw = pv - outlay;
    const answer = near(raw);
    if (Math.abs(answer) < 30000 || Math.abs(Math.abs(raw % 1) - 0.5) < 0.02) return null;
    return {
      text: `${v.firm} plans ${v.plan} for ${rupees(outlay)}. A good year brings ${rupees(hi)}, a poor one ${rupees(lo)}. Year 1 is good with a chance of ${p1(p)}. After a good year, the next one is good with a chance of ${p1(h)}, after a poor year with a chance of ${p1(l)}. The plan runs for three years. What is its expected NPV?`,
      conventions: [FACTORS(k, fs.map(f)), DATES, 'The chances of a year depend only on the year just before. Round the answer to the nearest rupee.'],
      hints: ['How likely is a good year 2, seen from today? Then the same for year 3.'],
      working: [
        { title: 'Good year 2, seen from today', text: `${p1(p)} × ${p1(h)} + ${p1(1 - p)} × ${p1(l)} = ${p1(q2)}` },
        { title: 'Good year 3, seen from today', text: `${p1(q2)} × ${p1(h)} + ${p1(1 - q2)} × ${p1(l)} = ${p1(q3)}` },
        { title: 'Expected flows', text: [p, q2, q3].map((q, i) => `Year ${i + 1}: ${rupees(near(q * hi + (1 - q) * lo))}`).join('. ') },
        { title: 'NPV', text: `Discounted with ${fs.map(f).join(', ')}, less ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The expected NPV is ${signed(answer)}. The list of all eight paths gives the same figure. For the average alone, one chance for each year is enough.`,
      answer,
      errors: keyed(rng, [
        err(near(npv([p, p, p]) - outlay), 'Used the chance of year 1 for all years.', 'The later chances depend on the year before.'),
        err(near(npv([p, h, h]) - outlay), 'Took the chance after a good year in every case.', 'Year 1 may be poor.'),
        err(near(npv([p, q2, q2]) - outlay), 'Used the chance of year 2 for year 3 as well.', `Year 3 builds on year 2: ${p1(q2)} × ${p1(h)} + ${p1(1 - q2)} × ${p1(l)}.`),
        err(near(npv([p, (h + l) / 2, (h + l) / 2]) - outlay), 'Took a plain average of the two later chances.', 'A good and a poor year are not equally likely.'),
      ], 2),
    };
  }, 40),
  check(q) {
    const [outlay = NaN, hi = NaN, lo = NaN] = amounts(q);
    const [p = NaN, h = NaN, l = NaN] = [...q.prompt.text.matchAll(/chance of (0\.\d)/g)].map((m) => Number(m[1]));
    const year = (n: number, good: number): ReturnType<typeof chance> => chance([good, cash(n, hi, n < 3 ? year(n + 1, h) : undefined)], [1 - good, cash(n, lo, n < 3 ? year(n + 1, l) : undefined)]);
    return near(worthToday(cash(0, -outlay, year(1, p)), readFactors(q)));
  },
});

// ---------------------------------------------------------------- c3

const pathChance = figureTemplate({
  id: 'V09.chance-of-a-path-through-three-years',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [p, h, l] = [rng.pick([40, 60, 70]), rng.pick([70, 80, 90]), rng.pick([10, 20, 30, 40])];
    const way = rng.pick([['good', 'poor', 'good'], ['poor', 'good', 'good'], ['poor', 'poor', 'good'], ['good', 'poor', 'poor'], ['poor', 'good', 'poor']] as const);
    const steps = way.map((w, i) => {
      const good = i === 0 ? p : way[i - 1] === 'good' ? h : l;
      return w === 'good' ? good : 100 - good;
    });
    const joint = (xs: readonly number[]) => tidy(xs.reduce((a, x) => (a * x) / 100, 100));
    const answer = joint(steps);
    const careless = way.map((_, i) => (i === 0 ? p : way[i - 1] === 'good' ? h : l));
    const forgets = way.map((w) => (w === 'good' ? p : 100 - p));
    return {
      text: `In the tree for ${v.plan}, planned by ${v.firm}, year 1 is good with a chance of ${p}%. After a good year, the next one is good with a chance of ${h}%. After a poor year, this chance is ${l}%. How likely is the path **${way.join(' – ')}**?`,
      conventions: ['A year that is not good is poor. The chances depend only on the year just before. Give the chance in per cent, to two decimal places.'],
      hints: ['Take the chance of each step from the year before it.', 'If a step is poor, use what is left of 100%.'],
      working: [
        { title: 'Steps', text: steps.map((s, i) => `Year ${i + 1} ${at(way, i)}: ${s}%`).join('; ') },
        { title: 'Path', text: `${steps.map((s) => p1(s / 100)).join(' × ')} = ${p1(answer / 100)}, or ${dec(answer, 2)}%` },
      ],
      explanation: `The chance is ${dec(answer, 2)}%. The steps of a path are multiplied, and each is taken from the branch on which the plan stands by then.`,
      answer,
      errors: keyed(rng, [
        err(joint(careless), 'Forgot that some steps are poor.', 'The chances in the text belong to good years. For a poor year take what is left of 100%.'),
        err(joint(forgets), 'Used the chance of year 1 in every year.', 'The later chances depend on the year before.'),
        err(at(steps, 2), 'Gave the chance of the last step only.', 'The two steps before must happen as well.'),
        err(joint(steps.slice(0, 2)), 'Stopped after two years.', 'The third step belongs to the path too.'),
        err(tidy(sum(steps) / 3), 'Took the average of the steps.', 'All three must happen, so they are multiplied.'),
      ], 2),
    };
  }, 20),
  check(q) {
    const [p = NaN, h = NaN, l = NaN] = [...q.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]) / 100);
    const way = (/path \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] ?? '').split(' – ');
    return tidy(100 * way.reduce((a, w, i) => { const g = i === 0 ? p : way[i - 1] === 'good' ? h : l; return a * (w === 'good' ? g : 1 - g); }, 1));
  },
});

const backToConditional = figureTemplate({
  id: 'V09.conditional-chance-from-joint-chances',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const [p, h, l] = [rng.pick([0.4, 0.6, 0.7, 0.8]), rng.pick([0.6, 0.7, 0.8, 0.9]), rng.pick([0.2, 0.25, 0.3, 0.4])];
    const js = [p * h, p * (1 - h), (1 - p) * l, (1 - p) * (1 - l)].map(tidy);
    const after = rng.pick(['good', 'poor'] as const);
    const [a, b] = after === 'good' ? [at(js, 0), at(js, 1)] : [at(js, 2), at(js, 3)];
    const [c, d] = after === 'good' ? [at(js, 2), at(js, 3)] : [at(js, 0), at(js, 1)];
    const good = rng.pick([true, false]);
    const [top, rest] = good ? [a, b] : [b, a];
    const answer = tidy((100 * top) / (a + b));
    const twin = good ? c : d;
    return {
      text: `The tree for ${v.plan}, planned by ${v.firm}, has four ends. The table gives their joint chances. Year 1 turns out to be **${after}**. How likely is a **${good ? 'good' : 'poor'}** year 2 now?`,
      tables: [table(['Year 1', 'Year 2', 'Joint chance'], [['Good', 'Good', p1(at(js, 0))], ['Good', 'Poor', p1(at(js, 1))], ['Poor', 'Good', p1(at(js, 2))], ['Poor', 'Poor', p1(at(js, 3))]])],
      conventions: ['Give the chance in per cent, to two decimal places.'],
      hints: ['Which ends can still be reached?', `Of all cases with a ${after} year 1, which share has a ${good ? 'good' : 'poor'} year 2?`],
      working: [
        { title: `Chance of a ${after} year 1`, text: `${p1(a)} + ${p1(b)} = ${p1(a + b)}` },
        { title: 'Share', text: `${p1(top)} ÷ ${p1(a + b)} = ${p1(answer / 100)}, or ${dec(answer, 2)}%` },
      ],
      explanation: `The chance is now ${dec(answer, 2)}%. Two of the four ends have dropped out. The later square of a tree is judged with these new chances, not with the joint ones of the start.`,
      answer,
      errors: keyed(rng, [
        err(tidy(100 * top), 'Gave the joint chance.', `It counts from the start. Now it is known that year 1 was ${after}.`),
        err(tidy(100 * (top + twin)), `Gave the chance of a ${good ? 'good' : 'poor'} year 2 seen from the start.`, `Ends after a ${after === 'good' ? 'poor' : 'good'} year 1 can no longer be reached.`),
        err(tidy((100 * rest) / (a + b)), 'Gave the chance of the other result.', `The question asks for a ${good ? 'good' : 'poor'} year 2.`),
        err(tidy(100 * (a + b)), `Gave the chance of a ${after} year 1.`, 'Year 1 is over. The question is about year 2.'),
      ], 2),
    };
  }, 20),
  check(q) {
    const row = q.prompt.text.includes('to be **good**') ? 0 : 2;
    const [a, b] = [cell(q, 0, row, 2), cell(q, 0, row + 1, 2)];
    return tidy((100 * (q.prompt.text.includes('**good** year 2') ? a : b)) / (a + b));
  },
});

// ---------------------------------------------------------------- c4

const laterSquare = figureTemplate({
  id: 'V09.sell-or-go-on-after-a-poor-year',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build: towards([true, false], (rng, sell) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const [f1, f2] = factors(k, 2) as [number, number];
    const p = rng.pick([0.2, 0.3, 0.4]);
    const [hi, lo] = [rng.int(12, 26) * LAKH, rng.int(2, 7) * LAKH];
    const mean = tidy(p * hi + (1 - p) * lo);
    const sale = rng.int(4, 16) * LAKH;
    const [a, b] = [tidy(sale * f1), tidy(mean * f2)];
    // The choice would turn if the two dates were mixed up in some cases; it never hangs on rounding.
    if (!whole(a, b) || a > b !== sell || Math.abs(a - b) < 40000) return null;
    const answer = Math.max(a, b);
    return {
      text: `Year 1 of ${v.plan} was poor. ${v.firm} can now, at the end of year 1, sell ${v.it} for ${rupees(sale)}. Or it can go on for a second and last year, which brings ${rupees(hi)} with a chance of ${p1(p)}, otherwise ${rupees(lo)}, both at the end of year 2. What is this square of the tree worth, **in money of the start** of the plan?`,
      conventions: [FACTORS(k, [f1, f2].map(f)), BEST],
      hints: ['Bring both ways to the start, each from its own date. Then take the better one.'],
      working: [
        { title: 'Sell', text: `${rupees(sale)} × ${f(f1)} = ${rupees(a)}` },
        { title: 'Go on', text: `(${p1(p)} × ${rupees(hi)} + ${p1(1 - p)} × ${rupees(lo)}) × ${f(f2)} = ${rupees(mean)} × ${f(f2)} = ${rupees(b)}` },
        { title: 'Better way', text: `${sell ? 'Sell' : 'Go on'}: ${rupees(answer)}` },
      ],
      explanation: `The firm ${sell ? 'sells' : 'goes on'}, and the square is worth ${rupees(answer)}. The flow of the poor year 1 is the same for both ways and plays no part in this choice.`,
      answer,
      errors: keyed(rng, [
        err(Math.min(a, b), `Chose the way with the lower worth.`, `${sell ? 'Going on' : 'Selling'} is worth only ${rupees(Math.min(a, b))}.`),
        err(Math.max(sale, mean), 'Did not discount.', 'The square is wanted in money of the start.'),
        err(tidy(a + b), 'Added the two ways.', 'The firm can sell or go on, but not both.'),
        err(tidy((a + b) / 2), 'Averaged the two ways.', 'At a square the firm chooses. Averages belong to circles.'),
        err(tidy(Math.max(sale * f1, mean * f1)), 'Brought both sums from the end of year 1.', 'The flow of year 2 comes a year later than the sale.'),
      ], 3),
    };
  }),
  check(q) {
    const [sale = NaN, hi = NaN, lo = NaN] = amounts(q);
    const p = Number(/chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    return worthToday(choice(['sell', cash(1, sale)], ['on', chance([p, cash(2, hi)], [1 - p, cash(2, lo)])]), readFactors(q));
  },
});

const withSale = signedTemplate({
  id: 'V09.expected-npv-with-a-way-out',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const [f1, f2] = factors(k, 2) as [number, number];
    const p = rng.pick([0.5, 0.6, 0.7]);
    const [a1, b1, a2, b2] = [rng.int(14, 26), rng.int(3, 8), rng.int(16, 30), rng.int(4, 10)].map((x) => x * LAKH) as [number, number, number, number];
    const sale = rng.int(8, 18) * LAKH;
    if (sale * f1 - b2 * f2 < LAKH || a2 * f2 - sale * f1 < LAKH) return null;
    const good = a1 * f1 + a2 * f2;
    const poor = b1 * f1 + sale * f1;
    const pv = p * good + (1 - p) * poor;
    const outlay = Math.round((pv * rng.int(86, 110)) / 100 / LAKH) * LAKH;
    const answer = tidy(pv - outlay);
    const without = tidy(p * good + (1 - p) * (b1 * f1 + b2 * f2) - outlay);
    if (!whole(answer, without) || Math.abs(answer) < 30000) return null;
    return {
      text: `${v.firm} can start ${v.plan} for ${rupees(outlay)}. It runs for two years. The table shows the flows on the two branches; year 1 decides which branch it is. The good branch has a chance of ${p1(p)}. At the end of year 1, after its flow, ${v.it} can be sold for ${rupees(sale)}. Then there is no year 2. What is the expected NPV if the firm acts sensibly?`,
      tables: [table(['Branch', 'Year 1', 'Year 2'], [['Good', rupees(a1), rupees(a2)], ['Poor', rupees(b1), rupees(b2)]])],
      conventions: [FACTORS(k, [f1, f2].map(f)), DATES],
      hints: ['On each branch: is the sale better than year 2, in money of today?', 'The flow of year 1 comes in every case.'],
      working: [
        { title: 'Good branch', text: `Year 2 is worth ${rupees(tidy(a2 * f2))}, a sale ${rupees(tidy(sale * f1))}: go on. ${rupees(a1)} × ${f(f1)} + ${rupees(a2)} × ${f(f2)} = ${rupees(tidy(good))}` },
        { title: 'Poor branch', text: `Year 2 is worth ${rupees(tidy(b2 * f2))}, a sale ${rupees(tidy(sale * f1))}: sell. (${rupees(b1)} + ${rupees(sale)}) × ${f(f1)} = ${rupees(tidy(poor))}` },
        { title: 'Expected NPV', text: `${p1(p)} × ${rupees(tidy(good))} + ${p1(1 - p)} × ${rupees(tidy(poor))} − ${rupees(outlay)} = ${signed(answer)}` },
      ],
      explanation: `The expected NPV is ${signed(answer)}. Without the way out it would be ${signed(without)}.${without < 0 && answer > 0 ? ' The way out turns the verdict on the whole plan.' : ''}`,
      answer,
      errors: keyed(rng, [
        err(without, 'Went on after a poor year 1.', `The sale is worth ${rupees(tidy(sale * f1))} today, year 2 only ${rupees(tidy(b2 * f2))}.`),
        err(tidy(p * good + (1 - p) * sale * f1 - outlay), 'Left out the flow of the poor year 1.', 'It has come in before the sale.'),
        err(tidy(p * (a1 * f1 + sale * f1) + (1 - p) * poor - outlay), 'Sold in every case.', 'After a good year 1, going on is worth more.'),
        err(tidy(p * good + (1 - p) * (b1 * f1 + sale * f1 + b2 * f2) - outlay), 'Counted the sale and year 2 on the same branch.', `After the sale, ${v.it} brings nothing more.`),
      ].filter((e) => whole(e.value)), 2),
    };
  }, 100),
  check(q) {
    const [outlay = NaN, sale = NaN] = amounts(q);
    const p = Number(/chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    const branch = (r: number) => cash(1, cell(q, 0, r, 1), choice(['sell', cash(1, sale)], ['on', cash(2, cell(q, 0, r, 2))]));
    return worthToday(cash(0, -outlay, chance([p, branch(0)], [1 - p, branch(1)])), readFactors(q));
  },
});

const wayOutAdds = figureTemplate({
  id: 'V09.what-the-way-out-adds-today',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const fs = factors(k, 3) as [number, number, number];
    const p = rng.pick([0.3, 0.4, 0.5]);
    const [x2, x3] = [rng.int(3, 9) * LAKH, rng.int(2, 8) * LAKH];
    const sale = rng.int(10, 24) * LAKH;
    const [a, b] = [sale * fs[0], x2 * fs[1] + x3 * fs[2]];
    const answer = tidy(p * (a - b));
    if (!whole(a, b, answer) || a - b < 1.5 * LAKH || x2 === x3) return null;
    return {
      text: `A plan of ${v.firm} for ${v.plan} has a chance of ${p1(p)} of a poor year 1. Years 2 and 3 would then bring only ${rupees(x2)} and ${rupees(x3)}. A buyer now promises to take ${v.it} for ${rupees(sale)} at the end of year 1, if the firm wants to sell. After a good year 1 the firm would never sell. By how much does the promise raise the expected NPV?`,
      conventions: [FACTORS(k, fs.map(f)), 'Each flow comes at the end of its year.'],
      hints: ['What does the firm gain on the poor branch, in money of today?', 'How likely is this branch?'],
      working: [
        { title: 'Sale', text: `${rupees(sale)} × ${f(fs[0])} = ${rupees(tidy(a))}` },
        { title: 'What is given up', text: `${rupees(x2)} × ${f(fs[1])} + ${rupees(x3)} × ${f(fs[2])} = ${rupees(tidy(b))}` },
        { title: 'Seen from today', text: `${p1(p)} × (${rupees(tidy(a))} − ${rupees(tidy(b))}) = ${rupees(answer)}` },
      ],
      explanation: `The promise is worth ${rupees(answer)} today. It works only on the poor branch. A fee above this sum would be too much for it.`,
      answer,
      errors: keyed(rng, [
        err(tidy(a - b), 'Took the poor branch for certain.', `It comes with a chance of ${p1(p)}.`),
        err(tidy(p * a), 'Forgot what is given up by the sale.', `Without the sale, years 2 and 3 would still bring ${rupees(tidy(b))}.`),
        err(tidy(p * (sale - x2 - x3)), 'Did not discount.', 'The sale and the two flows lie at three different dates.'),
        err(tidy((1 - p) * (a - b)), 'Used the chance of a good year 1.', 'After a good year the promise is not used.'),
      ].filter((e) => e.value > 0), 3),
    };
  }, 60),
  check(q) {
    const [x2 = NaN, x3 = NaN, sale = NaN] = amounts(q);
    const p = Number(/chance of (0\.\d) of a poor/.exec(q.prompt.text)?.[1]);
    const fs = readFactors(q);
    const on = cash(2, x2, cash(3, x3));
    return tidy(p * (worthToday(choice(['sell', cash(1, sale)], ['on', on]), fs) - worthToday(on, fs)));
  },
});

const saleForNil = figureTemplate({
  id: 'V09.sale-price-that-saves-the-plan',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const v = pickVenture(rng);
    const k = rng.int(9, 15);
    const [f1, f2] = factors(k, 2) as [number, number];
    const p = rng.pick([0.5, 0.6, 0.7]);
    const [a1, b1, a2, b2] = [rng.int(14, 26), rng.int(2, 7), rng.int(16, 30), rng.int(2, 7)].map((x) => x * LAKH) as [number, number, number, number];
    const good = a1 * f1 + a2 * f2;
    const outlay = rng.int(20, 42) * LAKH;
    const need = (outlay - p * good) / (1 - p);
    const raw = need / f1 - b1;
    const answer = near(raw);
    const without = p * good + (1 - p) * (b1 * f1 + b2 * f2) - outlay;
    if (without > -40000 || answer < 3 * LAKH || answer > 0.7 * outlay || answer * f1 < b2 * f2 + 50000 || answer * f1 > a2 * f2 || Math.abs(Math.abs(raw % 1) - 0.5) < 0.02) return null;
    return {
      text: `${v.firm} thinks about ${v.plan} for ${rupees(outlay)}. With a chance of ${p1(p)}, year 1 brings ${rupees(a1)} and year 2 ${rupees(a2)}. Otherwise year 1 brings ${rupees(b1)} and year 2 ${rupees(b2)}. As it stands, the expected NPV is ${signed(near(without))}. A neighbour could promise to buy ${v.it} at the end of year 1, after the flow of that year. Which price would make the expected NPV just **nil**?`,
      conventions: [FACTORS(k, [f1, f2].map(f)), DATES, 'The firm would sell only after a poor year 1. Round to the nearest rupee.'],
      hints: ['What must the poor branch be worth today, so that both branches together repay the outlay?', 'The flow of the poor year 1 is a part of it.'],
      working: [
        { title: 'Good branch', text: `${rupees(a1)} × ${f(f1)} + ${rupees(a2)} × ${f(f2)} = ${rupees(tidy(good))}` },
        { title: 'Needed from the poor branch', text: `(${rupees(outlay)} − ${p1(p)} × ${rupees(tidy(good))}) ÷ ${p1(1 - p)} = ${rupees(near(need))}` },
        { title: 'At the end of year 1', text: `${rupees(near(need))} ÷ ${f(f1)} = ${rupees(near(need / f1))}` },
        { title: 'Sale price', text: `${rupees(near(need / f1))} − ${rupees(b1)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the plan just earns its rate. At any higher price the way out makes a poor plan worth starting.`,
      answer,
      errors: keyed(rng, [
        err(near(need / f1), 'Forgot the flow of the poor year 1.', `The firm has ${rupees(b1)} before it sells.`),
        err(near(need - b1), 'Did not move the sum to the end of year 1.', `The price is paid then. A sum of today is divided by ${f(f1)}.`),
        err(near((outlay - p * good) / f1 - b1), 'Did not divide by the chance of the poor branch.', `The sale comes only with a chance of ${p1(1 - p)}, so it must bring more.`),
        err(near(-without / f1), 'Asked for the missing amount only.', 'The sale takes place in some cases only, and it costs the firm the flow of year 2.'),
        err(near(-without / (1 - p) / f1), 'Forgot that the flow of year 2 is lost by the sale.', `After the sale, the ${rupees(b2)} of year 2 no longer come.`),
      ].filter((e) => e.value > 0), 5),
    };
  }, 200),
  check(q) {
    const [outlay = NaN, a1 = NaN, a2 = NaN, b1 = NaN] = amounts(q);
    const p = Number(/chance of (0\.\d)/.exec(q.prompt.text)?.[1]);
    const [f1 = NaN, f2 = NaN] = readFactors(q);
    return near((outlay - p * (a1 * f1 + a2 * f2)) / (1 - p) / f1 - b1);
  },
});

const yearToSell = computedTextTemplate({
  id: 'V09.best-year-to-give-up',
  conceptId: 'c4',
  difficulty: 'complex',
  build: towards([0, 1, 2, 3], (rng, wanted) => {
    const v = pickVenture(rng);
    const k = rng.int(8, 14);
    const fs = factors(k, 4);
    const outlay = rng.int(30, 60) * LAKH;
    let [flow, sale] = [outlay * rng.pick([0.3, 0.35, 0.4, 0.45]), outlay];
    const flows: number[] = [];
    const sales: number[] = [];
    for (let i = 0; i < 4; i++) {
      flows.push(Math.round(flow / LAKH) * LAKH);
      sale *= rng.pick([0.45, 0.55, 0.65, 0.75, 0.85]);
      sales.push(Math.round(sale / LAKH) * LAKH);
      flow *= rng.pick([0.5, 0.65, 0.8, 0.95]);
    }
    const worth = worthByYearOfSale(outlay, flows, sales, fs);
    const order = [0, 1, 2, 3].sort((a, b) => at(worth, b) - at(worth, a));
    if (at(order, 0) !== wanted || at(worth, wanted) - at(worth, at(order, 1)) < 40000 || new Set(sales).size < 4) return null;
    const name = (i: number) => `At the end of year ${i + 1}`;
    const plain = worthByYearOfSale(outlay, flows, sales, [1, 1, 1, 1]);
    const plainBest = plain.indexOf(Math.max(...plain));
    const why = (i: number): [string, string] => {
      if (i === plainBest) return ['Did not discount.', `In money of today, this gives ${signed(at(worth, i))}, less than ${signed(at(worth, wanted))}.`];
      if (i === 3) return ['Kept the plan to the end of its life.', `This gives ${signed(at(worth, i))}. The last years bring less than the loss of sale value and the waiting.`];
      if (i === 0) return ['Went by the highest sale value.', `The sale value is highest then, but the later flows are lost. This gives ${signed(at(worth, i))}.`];
      return ['Mixed up the sums of two years.', `This gives ${signed(at(worth, i))}, less than ${signed(at(worth, wanted))}.`];
    };
    return {
      text: `${v.firm} pays ${rupees(outlay)} for ${v.plan}. ${v.it.charAt(0).toUpperCase()}${v.it.slice(1)} can be run for up to four years. At the end of each year it can be sold, after the flow of that year. When should the firm sell to get the highest NPV?`,
      tables: [table(['Year', 'Flow of the year', 'Sale value at its end', `Factor at ${k}%`], flows.map((x, i) => [String(i + 1), rupees(x), rupees(at(sales, i)), f(at(fs, i))]))],
      conventions: ['The table shows the expected flows. The outlay is paid now.'],
      hints: ['Is one more year worth it? Compare the flow and the sale value of the next year with the sale value of this year, all in money of today.'],
      working: worth.map((w, i) => ({ title: `Sale after year ${i + 1}`, text: `Flows up to then ${rupees(tidy(sum(flows.slice(0, i + 1).map((x, j) => x * at(fs, j)))))} + sale ${rupees(tidy(at(sales, i) * at(fs, i)))} − ${rupees(outlay)} = ${signed(w)}` })),
      explanation: `A sale at the end of year ${wanted + 1} gives the highest NPV, ${signed(at(worth, wanted))}. The life of a machine is not always the best life of a plan.`,
      correct: name(wanted),
      errors: (() => {
        const others = [0, 1, 2, 3].filter((i) => i !== wanted);
        const key = others.includes(plainBest) ? plainBest : others.includes(3) ? 3 : at(others, 0);
        return others.map((i) => err(name(i), ...why(i), i === key || undefined));
      })(),
    };
  }, 200),
  check(q) {
    const col = (c: number) => rowsOf(q).map((r) => readNumber(r[c]));
    const worth = worthByYearOfSale(at(amounts(q), 0), col(1), col(2), col(3));
    return `At the end of year ${worth.indexOf(Math.max(...worth)) + 1}`;
  },
});

export const treeTemplates: Template[] = [onePath, fromList, pathChance, laterSquare, backToConditional, withSale, wayOutAdds, threeYears, saleForNil, yearToSell].map((t) => twoMarks(t as Template));
