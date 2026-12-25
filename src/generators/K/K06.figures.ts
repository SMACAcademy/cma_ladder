/** K06 figure templates: the report and its ratios, sales that never come back, how much to spend, testing, and money put into quality. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, answerText, computedTextTemplate, count, err, figureTemplate, grab, meta, percents, rupees, sum, val } from '../C/costing.shared';
import { readNumber, textMcq, withRetries, type McqBody } from '../shared/objective';
import { GROUPS, LINES, NAMES, POINTS, at, changeErrors, groupOf, keyed, patient, pickFirm, pickMaker, riseFall, tidy, twoMarks, whole, type Group } from './K06.shared';
import { f3, factorSheet, factorsAt, sumAt } from './K18.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const pc2 = (x: number) => `${toDecimals(x, 2)}%`;

// ---------------------------------------------------------------- c1

const share = figureTemplate({
  id: 'K06.share-of-good-or-poor-quality',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const sales = rng.pick([40, 50, 60, 80, 120, 150]) * 1_00_000;
    const unit = sales / 1000;
    const poor = rng.bool();
    const lines = (g: Group, k: number, lo: number, hi: number) => rng.shuffle(LINES[g]).slice(0, k).map((name) => ({ name, g, v: rng.int(lo, hi) }));
    const list = [...lines('prevent', 2, 3, 9), ...lines('appraise', 2, 4, 11), ...lines('inside', 2, 5, 16), ...lines('outside', 2, 5, 16)];
    const of = (...gs: Group[]) => sum(list.filter((x) => gs.includes(x.g)).map((x) => x.v)) / 10;
    const [good, bad] = [of('prevent', 'appraise'), of('inside', 'outside')];
    const answer = poor ? bad : good;
    const word = poor ? 'poor' : 'good';
    const own = list.filter((x) => (poor ? ['inside', 'outside'] : ['prevent', 'appraise']).includes(x.g));
    return {
      text: `The table shows what ${pickFirm(rng)} spent on quality last year. Sales were ${rupees(sales)}. Which share of sales is its **cost of ${word} quality**?`,
      tables: [table(['Item', 'Amount'], rng.shuffle(list).map((x) => [x.name, rupees(x.v * unit)]))],
      hints: [poor ? 'Which items would disappear if no fault were ever made?' : 'Which items are spent to keep faults away or to look for them?'],
      working: [
        { title: `Cost of ${word} quality`, text: `${own.map((x) => rupees(x.v * unit)).join(' + ')} = ${rupees(answer * 10 * unit)}` },
        { title: 'Share of sales', text: `${rupees(answer * 10 * unit)} ÷ ${rupees(sales)} = ${pc2(answer)}` },
      ],
      explanation: poor
        ? `Cost of poor quality is internal and external failure: ${pc2(answer)} of sales. The other four items, prevention and appraisal, are the cost of good quality.`
        : `Cost of good quality is prevention and appraisal: ${pc2(answer)} of sales. The other four items are failures, the cost of poor quality.`,
      answer,
      errors: keyed(rng, [
        err(poor ? good : bad, 'Took the other half of the report.', poor ? 'Prevention and appraisal are the price of good quality.' : 'Failures are the price of poor quality.'),
        err(good + bad, 'Took all costs of quality.', 'Only one of the two halves is asked for.'),
        err(poor ? bad + of('appraise') : of('prevent'), poor ? 'Counted tests as failures.' : 'Counted prevention only.', poor ? 'Tests are paid for even if nothing is wrong.' : 'Money spent on tests is part of the cost of good quality.'),
        err(poor ? of('outside') : of('appraise'), poor ? 'Counted only what customers found.' : 'Counted tests only.', poor ? 'Faults found in the works are failures too.' : 'Prevention is part of the cost of good quality.'),
        err(poor ? of('inside') : good + of('inside'), poor ? 'Counted only what was found in the works.' : 'Counted faults found in the works as well.', poor ? 'Faults at the customer are failures too.' : 'Scrap, rework and their like are failures.'),
      ]),
    };
  },
  check(q) {
    const poor = q.prompt.text.includes('poor quality');
    const wanted = rowsOf(q).filter((r) => ['inside', 'outside'].includes(groupOf(r[0] as string) as string) === poor);
    return (100 * sum(wanted.map((r) => readNumber(r[1])))) / at(amounts(q), 0);
  },
});

// ---------------------------------------------------------------- c2

const points = figureTemplate({
  id: 'K06.fall-of-the-failure-ratio',
  conceptId: 'c2',
  difficulty: 'easy',
  format: POINTS,
  build(rng) {
    const s0 = rng.pick([200, 240, 250, 300, 400]);
    const s1 = Math.round((s0 * rng.pick([1.1, 1.2, 1.25, 1.4])) / 5) * 5;
    const r = (lo: number, hi: number) => rng.int(lo, hi) / 10;
    const y0 = { prevent: r(4, 9), appraise: r(8, 15), inside: r(20, 34), outside: r(22, 38) };
    const y1 = { prevent: r(10, 18), appraise: r(7, 13), inside: r(10, 18), outside: r(8, 18) };
    const [a0, a1] = [y0, y1].map((y, i) => GROUPS.map((g) => tidy((y[g] * (i === 0 ? s0 : s1)) / 100))) as [number[], number[]];
    const fail = (a: number[]) => at(a, 2) + at(a, 3);
    const answer = tidy((100 * fail(a0)) / s0 - (100 * fail(a1)) / s1);
    if (!whole(...a0.map((x) => x * 100), ...a1.map((x) => x * 100))) return null;
    const show = (x: number) => toDecimals(x, 2);
    return {
      text: `${pickFirm(rng)} keeps a report on its costs of quality (₹ lakh). By how many percentage points of sales has the **cost of failures** fallen from year 1 to year 2?`,
      tables: [table(['₹ lakh', 'Year 1', 'Year 2'], [['Sales', show(s0), show(s1)], ...GROUPS.map((g, i) => [NAMES[g], show(at(a0, i)), show(at(a1, i))])])],
      hints: ['Failures are the last two lines. Set them against the sales of their own year.'],
      working: [
        { title: 'Year 1', text: `${show(fail(a0))} ÷ ${show(s0)} = ${pc2((100 * fail(a0)) / s0)}` },
        { title: 'Year 2', text: `${show(fail(a1))} ÷ ${show(s1)} = ${pc2((100 * fail(a1)) / s1)}` },
        { title: 'Fall', text: `${toDecimals(answer, 2)} points` },
      ],
      explanation: `Failures have fallen by ${toDecimals(answer, 2)} points of sales. The ratio is fairer than the amount, since sales have risen too.`,
      answer,
      errors: keyed(rng, [
        err((100 * (fail(a0) - fail(a1))) / s0, 'Set both years against the sales of year 1.', 'Each year has its own sales.'),
        err((100 * sum(a0)) / s0 - (100 * sum(a1)) / s1, 'Took all four groups.', 'Prevention and appraisal are not failures.'),
        err((100 * at(a0, 3)) / s0 - (100 * at(a1, 3)) / s1, 'Took external failures only.', 'Faults found in the works are failures as well.'),
        err((100 * at(a0, 2)) / s0 - (100 * at(a1, 2)) / s1, 'Took internal failures only.', 'Faults found by customers are failures as well.'),
        err((100 * (fail(a0) - fail(a1))) / s1, 'Set both years against the sales of year 2.', 'Each year has its own sales.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check: (q) => [1, 2].map((c) => (100 * (val(q, NAMES.inside, c) + val(q, NAMES.outside, c))) / val(q, 'Sales', c)).reduce((a, b) => a - b),
});

const atLastRatio = figureTemplate({
  id: 'K06.saving-against-last-years-ratio',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s0 = rng.pick([200, 250, 300, 400, 500]) * 1_00_000;
    const g = rng.pick([20, 25, 30, 40, 50]);
    const s1 = (s0 * (100 + g)) / 100;
    const r0 = rng.int(50, 90) / 10;
    const r1 = r0 - rng.int(4, 14) / 10;
    const [c0, c1] = [tidy((s0 * r0) / 100), tidy((s1 * r1) / 100)];
    const answer = tidy((s1 * r0) / 100 - c1);
    if (!whole(c0, c1, answer) || c1 <= c0 + 0.02 * c0) return null;
    return {
      text: `Last year ${pickFirm(rng)} had sales of ${rupees(s0)} and total costs of quality of ${rupees(c0)}. This year, sales are ${g}% higher, and the costs of quality are ${rupees(c1)}. The board sees a rise and calls the quality programme a failure. How much has the firm **saved** this year, compared with costs of quality at last year’s share of sales?`,
      conventions: ['Prices and the mix of goods have not changed.'],
      hints: ['What would the costs of quality be this year if their share of sales were still that of last year?'],
      working: [
        { title: 'Share last year', text: `${rupees(c0)} ÷ ${rupees(s0)} = ${pc2(r0)}` },
        { title: 'Same share of this year’s sales', text: `${rupees(s1)} × ${pc2(r0)} = ${rupees(tidy((s1 * r0) / 100))}` },
        { title: 'Saved', text: `${rupees(tidy((s1 * r0) / 100))} − ${rupees(c1)} = ${rupees(answer)}` },
      ],
      explanation: `With ${g}% more sales, one would expect ${rupees(tidy((s1 * r0) / 100))}. The firm spent ${rupees(answer)} less than that, so the share fell from ${pc2(r0)} to ${pc2(r1)}.`,
      answer,
      errors: keyed(rng, [
        err(c1 - c0, 'Compared the two amounts.', 'More sales bring more tests and more faults, even at the same quality.'),
        err(tidy((s0 * (r0 - r1)) / 100), 'Applied the better share to last year’s sales.', 'The saving arises on the sales of this year.'),
        err(tidy(((s1 - s0) * r0) / 100), 'Took the costs of quality on the extra sales.', 'This is the rise one would expect. The actual costs must still be taken off.'),
        err(tidy(((s1 - s0) * r1) / 100), 'Took this year’s share of the extra sales.', 'The better share holds for all sales of the year.'),
        err(tidy((c0 * g) / 100 + c1 - c0), 'Added the expected rise and the actual rise.', 'The saving is the difference between the two.'),
      ], 3),
    };
  },
  check(q) {
    const [, c0, c1] = amounts(q) as [number, number, number];
    return (c0 * (100 + at(percents(q), 0))) / 100 - c1;
  },
});

// ---------------------------------------------------------------- c3

const lostBuyers = figureTemplate({
  id: 'K06.contribution-of-lost-buyers',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const sold = rng.step(4000, 20000, 1000);
    const back = rng.pick([2, 3, 4, 5]);
    const gone = rng.pick([20, 25, 30, 40]);
    const later = rng.pick([2, 3, 4]);
    const c = rng.pick(m.margin);
    const price = Math.round((c / rng.pick([0.3, 0.4, 0.45])) / 50) * 50;
    const [bad, lost] = [(sold * back) / 100, (sold * back * gone) / 10_000];
    if (!whole(bad, lost)) return null;
    const answer = lost * later * c;
    return {
      text: `${m.firm} sold ${count(sold)} ${m.many} last year, each to a different buyer, at ${rupees(price)} with a contribution of ${rupees(c)}. Of these, ${back}% came back as faulty. ${gone}% of the buyers concerned will never buy from the firm again. Each of them would have bought ${later} more ${m.many} in the coming years. What **contribution** has the firm lost with these buyers?`,
      conventions: ['Ignore the time value of money.'],
      hints: ['How many buyers are lost?'],
      working: [
        { title: 'Buyers with a faulty piece', text: `${count(sold)} × ${back}% = ${count(bad)}` },
        { title: 'Buyers lost', text: `${count(bad)} × ${gone}% = ${count(lost)}` },
        { title: 'Contribution lost', text: `${count(lost)} × ${later} × ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `The faults cost the firm ${rupees(answer)} that no bill and no ledger account will show. It belongs to the external failure costs all the same.`,
      answer,
      errors: keyed(rng, [
        err(lost * later * price, 'Counted the price.', 'Goods that are not sold need not be made. Only their contribution is lost.'),
        err(bad * later * c, 'Took all buyers with a faulty piece as lost.', `Only ${gone}% of them stay away.`),
        err(lost * c, `Counted one ${m.one} for each lost buyer.`, `Each would have bought ${later}.`),
        err(lost * (later + 1) * c, `Counted the ${m.one} already sold as well.`, 'The first sale took place. What is lost are the later ones.'),
      ], 3),
    };
  },
  check(q) {
    const [, c] = amounts(q) as [number, number];
    const [back, gone] = percents(q) as [number, number];
    return ((grab(q, /sold ([\d,]+) /) * back * gone) / 10_000) * grab(q, /bought (\d) more/) * c;
  },
});

const outsideAll = figureTemplate({
  id: 'K06.full-cost-of-external-failure',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const sold = rng.step(5000, 30000, 1000);
    const back = rng.pick([2, 3, 4, 5, 6]);
    const c = rng.pick(m.margin);
    const share = rng.pick([25, 30, 40, 50]);
    const price = (c * 100) / share;
    const freight = rng.pick([40, 50, 60, 80]);
    const mend = Math.round((c * rng.pick([0.4, 0.5, 0.6, 0.8])) / 10) * 10;
    const talk = rng.pick([5, 10, 15]);
    const bad = (sold * back) / 100;
    const lost = (bad * talk * 10) / 100;
    if (!whole(price, lost)) return null;
    const answer = bad * (freight + mend) + lost * c;
    return {
      text: `${m.firm} sold ${count(sold)} ${m.many} last year at ${rupees(price)} each. The contribution is ${share}% of the price. Buyers sent back ${back}% of the ${m.many}. For each of them the firm paid ${rupees(freight)} of freight and ${rupees(mend)} for a free repair. It also reckons that for every 10 ${m.many} sent back, ${talk} sales are lost next year through bad talk. What does external failure cost in all?`,
      conventions: ['Variable cost apart, all other costs stay the same.'],
      hints: ['Two parts: what is paid for the returns, and what is no longer earned.'],
      working: [
        { title: 'Sent back', text: `${count(sold)} × ${back}% = ${count(bad)}` },
        { title: 'Freight and repairs', text: `${count(bad)} × (${rupees(freight)} + ${rupees(mend)}) = ${rupees(bad * (freight + mend))}` },
        { title: 'Sales lost', text: `${count(bad)} ÷ 10 × ${talk} = ${count(lost)}; ${count(lost)} × ${rupees(price)} × ${share}% = ${rupees(lost * c)}` },
        { title: 'In all', text: rupees(answer) },
      ],
      explanation: `External failure costs ${rupees(answer)}. The ledger shows only ${rupees(bad * (freight + mend))} of it. The rest is contribution that will not be earned.`,
      answer,
      errors: keyed(rng, [
        err(bad * (freight + mend), 'Left out the lost sales.', 'They cost the firm their contribution.'),
        err(bad * (freight + mend) + lost * price, 'Counted lost sales at the full price.', `The variable cost of ${rupees(price - c)} is saved on each of them.`),
        err(bad * (freight + mend) + lost * (price - c), 'Counted lost sales at their variable cost.', 'This is what is saved, not what is lost.'),
        err(bad * mend + lost * c, 'Left out the freight.', 'The firm pays for it only because of the fault.'),
        err(bad * (freight + mend) + (lost * c) / talk * 10, 'Took one lost sale for each piece sent back.', `For 10 pieces sent back, ${talk} sales are lost.`),
      ].filter((e) => Math.abs(e.value - answer) > 1), 3),
    };
  },
  check(q) {
    const [price, freight, mend] = amounts(q) as [number, number, number];
    const [part, back] = percents(q) as [number, number];
    const bad = (grab(q, /sold ([\d,]+) /) * back) / 100;
    return bad * (freight + mend + (grab(q, /back, (\d+) sales/) / 10) * price * (part / 100));
  },
});

const scarce = figureTemplate({
  id: 'K06.rework-on-the-scarce-machine',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const m = pickMaker(rng);
    const machine = rng.pick(['paint line', 'test bench', 'press', 'oven for the coating']);
    const c = rng.pick(m.margin);
    const T = rng.pick([10, 12, 15, 20, 30]);
    const t = rng.pick([3, 4, 5, 6, 8, 9, 10].filter((x) => x < T));
    const f = rng.pick([4, 5, 6, 8, 10]);
    // Day and night in March: 31 × 24 × 60 = 44,640 minutes. First pass and rework must nearly fill them.
    const pass = T + (f * t) / 100;
    const made = Math.floor((44_640 * rng.pick([0.88, 0.91, 0.94, 0.97])) / pass / 50) * 50;
    const extra = rng.pick([20, 30, 40, 50, 60]);
    const bad = (made * f) / 100;
    const lost = (bad * t) / T;
    if (!whole(bad, lost, (bad * t) / 60)) return null;
    const answer = bad * extra + lost * c;
    return {
      text: `At ${m.firm}, each ${m.one} needs ${T} minutes on the ${machine}, which runs day and night and still cannot meet demand. A ${m.one} brings a contribution of ${rupees(c)}. In March, ${count(made)} ${m.many} were made, and ${f}% had to be reworked. Rework takes another ${t} minutes on the ${machine} and ${rupees(extra)} of material. After that, the ${m.one} sells like any other. What did the rework cost the firm in March?`,
      conventions: ['The people at the machine are paid by the month.'],
      hints: ['What could the machine have made in the minutes of the rework?'],
      working: [
        { title: 'Pieces reworked', text: `${count(made)} × ${f}% = ${count(bad)}` },
        { title: 'Material', text: `${count(bad)} × ${rupees(extra)} = ${rupees(bad * extra)}` },
        { title: 'Pieces not made', text: `${count(bad)} × ${t} minutes = ${count(bad * t)} minutes; ÷ ${T} = ${count(lost)} ${m.many}` },
        { title: 'Contribution lost', text: `${count(lost)} × ${rupees(c)} = ${rupees(lost * c)}` },
        { title: 'Cost of the rework', text: rupees(answer) },
      ],
      explanation: `The ledger shows ${rupees(bad * extra)} for material. As the ${machine} is scarce, its minutes are worth the contribution of the ${count(lost)} ${m.many} that could not be made. The full cost is ${rupees(answer)}.`,
      answer,
      errors: keyed(rng, [
        err(bad * extra, 'Counted the material only.', `The minutes on the ${machine} are taken from goods that could be sold.`),
        err(lost * c, 'Left out the material of the rework.', `Each reworked ${m.one} takes ${rupees(extra)} of material.`),
        err(bad * extra + bad * c, `Counted the full contribution of each reworked ${m.one}.`, 'It is still sold. Only the minutes of the rework are lost.'),
        err(bad * extra + ((bad * (t + T)) / T) * c, 'Counted the first pass on the machine too.', 'The first pass led to a sale. Only the second one is wasted.'),
        err(bad * extra + lost * (c - extra), 'Took the material off the contribution.', 'The pieces not made have their own cost, which the contribution already allows for.'),
      ], 3),
    };
  }, 60),
  check(q) {
    const [c, extra] = amounts(q) as [number, number];
    const bad = (grab(q, /March, ([\d,]+)/) * at(percents(q), 0)) / 100;
    return bad * (extra + (grab(q, /another (\d+) minutes/) / grab(q, /needs (\d+) minutes/)) * c);
  },
});

// ---------------------------------------------------------------- c4

const LEVELS = ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'] as const;
const bestLevel = computedTextTemplate({
  id: 'K06.level-with-the-lowest-total',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const best = rng.int(1, 3);
    const spend = [rng.step(20, 60, 5)];
    const fail = [rng.step(240, 340, 5)];
    for (let i = 1; i < 5; i++) {
      const up = rng.step(20, 45, 5) + 5 * i;
      const net = i <= best ? rng.step(10, 40, 5) : -rng.step(10, 35, 5);
      spend.push(at(spend, i - 1) + up);
      fail.push(at(fail, i - 1) - up - net);
    }
    const total = spend.map((x, i) => x + at(fail, i));
    const min = total.indexOf(Math.min(...total));
    const gaps = spend.map((x, i) => Math.abs(x - at(fail, i)));
    const even = gaps.indexOf(Math.min(...gaps));
    // The largest single fall of failures.
    const falls = fail.slice(1).map((x, i) => at(fail, i) - x);
    const steep = falls.indexOf(Math.max(...falls)) + 1;
    if (min !== best || at(fail, 4) < 10 || total.filter((x) => x === at(total, best)).length > 1) return null;
    const why = (i: number) =>
      i === 4 ? err<string>(LEVELS[4], 'Looked for the fewest failures.', `The last failures cost more to avoid than they save: the total is ₹ ${at(total, 4)} lakh.`)
        : i === 0 ? err<string>(LEVELS[0], 'Looked for the lowest spending on prevention and tests.', `Failures are dearest there: the total is ₹ ${at(total, 0)} lakh.`)
          : i === even ? err<string>(at(LEVELS, i), 'Looked for the level at which both parts are closest.', `What counts is their sum, here ₹ ${at(total, i)} lakh.`)
            : i === steep ? err<string>(at(LEVELS, i), 'Took the step with the largest fall of failures.', `Later or earlier steps matter too. The total here is ₹ ${at(total, i)} lakh.`)
              : err<string>(at(LEVELS, i), i < best ? 'Stopped before the best level.' : 'Went on beyond the best level.', `The total here is ₹ ${at(total, i)} lakh.`);
    const others = [0, 1, 2, 3, 4].filter((i) => i !== best);
    const order = [even !== best ? even : 4, ...rng.shuffle(others)].filter((x, i, xs) => xs.indexOf(x) === i).slice(0, 3);
    return {
      text: `${pickFirm(rng)} can run its quality work at five levels. The table shows what each would cost in a year (₹ lakh). Only one level can be chosen. At which one is the firm best off, judged by these figures?`,
      tables: [table(['Level', 'Prevention and appraisal', 'Internal and external failure'], LEVELS.map((l, i) => [l, String(at(spend, i)), String(at(fail, i))]))],
      conventions: ['Failure costs include lost contribution.'],
      hints: ['Add up each row.'],
      working: [{ title: 'Total for each level', text: total.map((x, i) => `${LEVELS[i]}: ${at(spend, i)} + ${at(fail, i)} = ${x}`).join('; ') }],
      explanation: `${at(LEVELS, best)} has the lowest total, ₹ ${at(total, best)} lakh. Up to there, each rupee spent saves more than a rupee of failures. After it, the next step costs more than it saves.`,
      correct: at(LEVELS, best) as string,
      errors: order.map((i, j) => ({ ...why(i), ...(j === 0 ? { key: true as const } : {}) })),
    };
  },
  check(q) {
    const rows = rowsOf(q);
    const t = rows.map((r) => Number(r[1]) + Number(r[2]));
    return rows[t.indexOf(Math.min(...t))]?.[0] ?? '';
  },
});

const gainAtBest = figureTemplate({
  id: 'K06.gain-of-the-best-programme',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickMaker(rng);
    const units = rng.step(10000, 40000, 2000);
    const each = rng.pick(m.margin) + rng.pick([50, 100, 150]);
    const f0 = rng.int(8, 12);
    const drop = [rng.int(3, 4), rng.int(2, 3), 1];
    const rates = [f0];
    drop.forEach((d) => rates.push(at(rates, rates.length - 1) - d));
    if (at(rates, 3) < 1) return null;
    const names = ['Now', 'A', 'A and B', 'A, B and C'];
    const saveOf = (i: number) => (units * (f0 - at(rates, i)) * each) / 100;
    // Cost of each step beside what it saves.
    const parts = [1, 2, 3].map((i) => saveOf(i) - saveOf(i - 1));
    const best = rng.pick([1, 2, 2, 3]);
    const costs = parts.map((p, i) => Math.round((p * rng.pick(i < best ? [0.4, 0.5, 0.6, 0.7, 0.8] : [1.2, 1.3, 1.5, 1.7])) / 5000) * 5000);
    const spend = (i: number) => sum(costs.slice(0, i));
    const net = [1, 2, 3].map((i) => saveOf(i) - spend(i));
    const top = Math.max(...net);
    if (net.indexOf(top) !== best - 1 || net.some((x, i) => i !== best - 1 && top - x < 0.05 * top) || !whole(...net)) return null;
    return {
      text: `${m.firm} makes ${count(units)} ${m.many} a year. ${f0}% of them are faulty, and a faulty ${m.one} costs ${rupees(each)} on average, wherever it is found. Three measures can be taken, but only in the order A, B, C, as each builds on the one before. By how much a year is the firm better off with the **best choice** than now?`,
      tables: [table(['Measures', 'Extra cost of the last measure a year', 'Faulty after it'], [1, 2, 3].map((i) => [at(names, i), rupees(at(costs, i - 1)), `${at(rates, i)}%`]))],
      conventions: ['The firm may stop after any measure, or take none.'],
      hints: ['What does one percentage point fewer save in a year?', 'Judge each measure by its own cost and its own saving.'],
      working: [
        { title: 'One point fewer', text: `${count(units)} × 1% × ${rupees(each)} = ${rupees((units * each) / 100)}` },
        ...[1, 2, 3].map((i) => ({ title: `Measure ${'ABC'[i - 1]}`, text: `saves ${at(drop, i - 1)} × ${rupees((units * each) / 100)} = ${rupees(at(parts, i - 1))}, costs ${rupees(at(costs, i - 1))}: ${at(parts, i - 1) > at(costs, i - 1) ? 'take it' : 'stop before it'}` })),
        { title: `Gain with ${at(names, best)}`, text: `${rupees(saveOf(best))} − ${rupees(spend(best))} = ${rupees(top)}` },
      ],
      explanation: best === 3 ? `Even the last measure saves more than it costs. All three together bring ${rupees(top)} a year.` : `The firm should stop at ${at(names, best)}. The next measure would cost more than the faults it avoids. The gain is ${rupees(top)} a year.`,
      answer: top,
      errors: keyed(rng, [
        ...(best !== 3 ? [err(at(net, 2), 'Took all three measures.', 'Measure C costs more than it saves.')] : [err(at(net, 1), 'Stopped after measure B.', 'Measure C still saves more than it costs.')]),
        ...(best !== 1 ? [err(at(net, 0), 'Stopped after measure A.', 'Measure B still saves more than it costs.')] : [err(at(net, 1), 'Took measure B as well.', 'It costs more than it saves.')]),
        err(saveOf(best), 'Left out the cost of the measures.', `${rupees(spend(best))} a year must be taken off.`),
        err(saveOf(best) - at(costs, best - 1), 'Took off the cost of the last measure only.', 'The measures before it cost money each year too.'),
        err((units * f0 * each) / 100 - spend(best), 'Took all faults as removed.', `${at(rates, best)}% of the ${m.many} are still faulty.`),
      ].filter((e) => e.value > 0 && Math.abs(e.value - top) > 1)),
    };
  },
  check(q) {
    const [units, each] = [grab(q, /makes ([\d,]+) /), at(amounts(q), 0)];
    let [rate, spent, best] = [at(percents(q), 0), 0, 0];
    const start = rate;
    for (const r of rowsOf(q)) {
      spent += readNumber(r[1]);
      rate = readNumber(r[2]);
      best = Math.max(best, (units * (start - rate) * each) / 100 - spent);
    }
    return best;
  },
});

// ---------------------------------------------------------------- c5

const PARTS = [
  { thing: 'valves', one: 'valve', goods: 'stoves' },
  { thing: 'bearings', one: 'bearing', goods: 'pumps' },
  { thing: 'zips', one: 'zip', goods: 'bags' },
  { thing: 'switches', one: 'switch', goods: 'mixers' },
  { thing: 'seals', one: 'seal', goods: 'taps' },
  { thing: 'hinges', one: 'hinge', goods: 'cupboards' },
  { thing: 'battery cells', one: 'cell', goods: 'torches' },
  { thing: 'lenses', one: 'lens', goods: 'cameras' },
] as const;

const turning = figureTemplate({
  id: 'K06.fault-rate-from-which-tests-pay',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const p = rng.pick(PARTS);
    const test = rng.pick([1.2, 1.5, 1.8, 2, 2.4, 3, 3.6]);
    const harm = rng.pick([60, 75, 80, 90, 100, 120, 150]);
    const found = rng.pick([75, 80, 90]);
    const answer = (100 * test) / ((harm * found) / 100);
    if (!whole(tidy(answer * 100)) || answer > 8) return null;
    const now = rng.pick([1, 1.5, 2, 2.5, 3, 4, 5]);
    if (Math.abs(now - answer) < 0.3) return null;
    const cost = `₹ ${toDecimals(test, 2)}`;
    return {
      text: `${pickFirm(rng)} buys ${p.thing} for its ${p.goods}. Up to now they are not tested. A faulty ${p.one} that is built in costs ${rupees(harm)} to take out and replace. A test at the gate would cost ${cost} for each ${p.one} and would find ${found}% of the faulty ones. The supplier exchanges these at once for good ones, free of charge. At which share of faulty ${p.thing} does the test **just pay for itself**?`,
      hints: [`Take 100 ${p.thing}, one of them faulty. What does the test save on average?`],
      working: [
        { title: `Saved for each faulty ${p.one}`, text: `${rupees(harm)} × ${found}% = ₹ ${toDecimals((harm * found) / 100, 2)}` },
        { title: 'Share at which cost and saving are equal', text: `${cost} ÷ ₹ ${toDecimals((harm * found) / 100, 2)} = ${pc2(answer)}` },
      ],
      explanation: `Above ${pc2(answer)} the test pays, below it the money is better spent on something else. If, for instance, ${now}% are faulty now, the firm should ${now > answer ? 'test' : 'not test'}.`,
      answer,
      errors: keyed(rng, [
        err((100 * test) / harm, 'Took the test for perfect.', `It finds only ${found}% of the faulty ones, so more of them are needed to make it pay.`),
        err((100 * test * found) / 100 / harm, 'Multiplied by the share that is found.', 'A test that misses some saves less, so the share must be higher and not lower.'),
        err((100 * test) / ((harm * (100 - found)) / 100), 'Used the share that the test misses.', 'The saving comes from those it finds.'),
        err((100 * test) / ((harm * found) / 100 - test), 'Took the cost of the test off the saving first.', 'At the turning point, saving and cost are equal. The cost is not counted twice.'),
      ], 3),
    };
  },
  check: (q) => (100 * grab(q, /cost ₹ ([\d.]+) for each/)) / ((grab(q, /costs ₹ ([\d,]+) to take/) * at(percents(q), 0)) / 100),
});

const supplier = computedTextTemplate({
  id: 'K06.which-supplier-with-or-without-a-test',
  conceptId: 'c5',
  difficulty: 'complex',
  build: patient((rng) => {
    const p = rng.pick(PARTS);
    const n = rng.pick([10_000, 20_000, 40_000, 50_000]);
    const harm = rng.pick([100, 120, 150, 180, 200, 250]);
    const test = rng.pick([1, 1.5, 2, 2.5, 3]);
    const found = rng.pick([80, 90, 95]);
    const aim = { s: rng.int(0, 1), t: rng.int(0, 1) };
    const price = [rng.step(16, 40, 0.5), 0];
    price[1] = at(price, 0) - rng.step(-3, 3, 0.5);
    const rate = [rng.step(0.5, 6, 0.5), rng.step(0.5, 6, 0.5)];
    const cost = (s: number, t: number) => tidy(n * at(price, s) + (t ? n * test : 0) + (((n * at(rate, s)) / 100) * (t ? 100 - found : 100) * harm) / 100);
    const all = [cost(0, 0), cost(0, 1), cost(1, 0), cost(1, 1)];
    const best = all.indexOf(Math.min(...all));
    // The dearer supplier must have the fewer faults, or the choice would be plain.
    if ((at(price, 0) - at(price, 1)) * (at(rate, 0) - at(rate, 1)) >= 0 || best !== aim.s * 2 + aim.t || !whole(...all)) return null;
    const sorted = [...all].sort((a, b) => a - b);
    if (at(sorted, 1) - at(sorted, 0) < 0.008 * at(sorted, 0)) return null;
    const names = ['Supplier P, without a test', 'Supplier P, with a test', 'Supplier Q, without a test', 'Supplier Q, with a test'];
    const r2 = (x: number) => `₹ ${toDecimals(x, 2)}`;
    const cheap = at(price, 0) < at(price, 1) ? 0 : 1;
    const fewest = 1 - cheap;
    const why = (i: number) => {
      const [s, t] = [Math.floor(i / 2), i % 2];
      if (s === Math.floor(best / 2)) return t ? 'Tested although it does not pay here.' : 'Left out a test that would pay here.';
      if (s === cheap && t === 0) return 'Went by the lower price.';
      if (s === fewest && t === 1) return 'Went for the fewest faults at any cost.';
      return s === cheap ? 'Expected the test to make up for the faults of the cheaper supplier.' : 'Went by the lower share of faults.';
    };
    const others = rng.shuffle([0, 1, 2, 3].filter((i) => i !== best));
    return {
      text: `A firm needs ${count(n)} ${p.thing} for its ${p.goods}. A faulty ${p.one} that is built in causes a loss of ${rupees(harm)}. Each supplier exchanges faulty ${p.thing} free of charge for good ones if they are found on arrival. A test on arrival costs ${r2(test)} for each ${p.one} and finds ${found}% of the faulty ones. Which plan costs least?`,
      tables: [table(['Supplier', `Price for each ${p.one}`, 'Faulty'], [['P', r2(at(price, 0)), `${toDecimals(at(rate, 0), 1)}%`], ['Q', r2(at(price, 1)), `${toDecimals(at(rate, 1), 1)}%`]])],
      conventions: [`All ${p.thing} come from one supplier, and either all of them are tested or none.`],
      hints: ['Four plans: work out price, test and loss for each.', 'With a test, only the faulty ones that it misses cause a loss.'],
      working: names.map((name, i) => {
        const [s, t] = [Math.floor(i / 2), i % 2];
        const missed = tidy(((n * at(rate, s)) / 100) * (t ? (100 - found) / 100 : 1));
        return { title: name, text: `${rupees(n * at(price, s))}${t ? ` + ${rupees(n * test)}` : ''} + ${count(missed)} × ${rupees(harm)} = ${rupees(at(all, i))}` };
      }),
      explanation: `${at(names, best)}: ${rupees(at(all, best))}. The next best plan costs ${rupees(at(sorted, 1) - at(sorted, 0))} more.`,
      correct: at(names, best),
      errors: others.map((i, j) => err(at(names, i), why(i), `This plan costs ${rupees(at(all, i))}.`, j === 0 ? true : undefined)),
    };
  }),
  check(q) {
    const [n, harm, test, found] = [grab(q, /needs ([\d,]+) /), grab(q, /loss of ₹ ([\d,]+)/), grab(q, /costs ₹ ([\d.]+) for each/), at(percents(q), 0)];
    let best = ['', Infinity] as [string, number];
    for (const r of rowsOf(q)) {
      const loss = (readNumber(r[2]) / 100) * harm;
      for (const [name, c] of [['without', loss], ['with', test + loss * (1 - found / 100)]] as const) {
        const total = n * (readNumber(r[1]) + c);
        if (total < best[1]) best = [`Supplier ${r[0]}, ${name} a test`, total];
      }
    }
    return best[0];
  },
});

// ---------------------------------------------------------------- c6

const PROGRAMMES = [
  { what: 'a camera that sorts out faulty pieces after each step', yearly: 'its upkeep' },
  { what: 'new moulds that keep their shape', yearly: 'their care' },
  { what: 'a training centre for its operators', yearly: 'its trainers' },
  { what: 'an automatic mixer that weighs each batch', yearly: 'its upkeep' },
  { what: 'fixtures that hold each part in the right place', yearly: 'their care' },
  { what: 'a clean room for the last assembly', yearly: 'its filters and power' },
] as const;

const worth: Template<McqQuestion> = {
  ...meta({ id: 'K06.worth-of-a-quality-programme', conceptId: 'c6', difficulty: 'complex' }, 'mcq', 1),
  generate: withRetries((rng): McqBody | null => {
    const g = rng.pick(PROGRAMMES);
    const r = rng.pick([10, 12, 15]);
    const n = rng.pick([4, 5]);
    const fail = rng.pick([20, 25, 30, 40, 50, 60]) * 1_00_000;
    const cut = rng.pick([[10, 25, 40], [15, 30, 45], [10, 30, 50], [20, 35, 50]] as const);
    const run = Math.round((fail * rng.pick([0.05, 0.06, 0.08])) / 10_000) * 10_000;
    const f = factorsAt(r, n);
    const saved = Array.from({ length: n }, (_, i) => (fail * at(cut, Math.min(i, 2))) / 100);
    const pv = Math.round(sum(saved.map((x, i) => (x - run) * at(f, i))));
    const cost = Math.round((pv * rng.pick([0.7, 0.8, 0.9, 1.1, 1.2, 1.3])) / 50_000) * 50_000;
    const answer = pv - cost;
    if (Math.abs(answer) < 0.05 * cost) return null;
    const s = sumAt(r, n);
    const errors = changeErrors(rng, answer, [
      err(sum(saved) - n * run - cost, 'Did not discount the later years.', `At ${r}%, the savings of later years are worth less today.`),
      err(Math.round((at(saved, n - 1) - run) * s) - cost, 'Took the full saving from the first year.', `In year 1 failures fall by ${cut[0]}% only, and in year 2 by ${cut[1]}%.`),
      err(Math.round(sum(saved.map((x, i) => x * at(f, i)))) - cost, `Left out the yearly cost of ${g.yearly}.`, `${rupees(run)} is paid each year.`),
      err(Math.round((sum(saved) / n - run) * s) - cost, 'Spread the savings evenly over the years.', 'The large savings come late and are discounted more.'),
    ]);
    if (!errors) return null;
    return textMcq(rng, {
      prompt: rich(
        `Failures of quality cost ${pickFirm(rng)} ${rupees(fail)} a year. The board may buy ${g.what} for ${rupees(cost)}, paid today, and ${rupees(run)} a year for ${g.yearly}. Failure costs would then be ${cut[0]}% lower in year 1, ${cut[1]}% lower in year 2 and ${cut[2]}% lower from year 3 on, each time compared with today. After ${n} years there is no further effect and no value. Money costs ${r}%. How does the plan change the worth of the firm in **money of today**?`,
        [factorSheet(r, n)],
      ),
      conventions: ['Savings and yearly costs fall at the end of each year. Ignore tax.', 'Round the final figure to the nearest rupee.'],
      hints: ['Net saving of each year = lower failures less the yearly cost.', 'Discount each year with its own factor.'],
      working: [
        { title: 'Net saving of each year', text: saved.map((x, i) => `Year ${i + 1}: ${rupees(x)} − ${rupees(run)} = ${rupees(x - run)}`).join('; ') },
        { title: 'In money of today', text: `${saved.map((x, i) => `${rupees(x - run)} × ${f3(at(f, i))}`).join(' + ')} = ${rupees(pv)}` },
        { title: 'Less the price', text: `${rupees(pv)} − ${rupees(cost)}: ${riseFall(answer).toLowerCase()}` },
      ],
      explanation: `The worth of the firm ${riseFall(answer).toLowerCase()}. ${answer > 0 ? 'The plan pays, although the savings start slowly.' : 'The savings come too late and are too small for this price. Sales that are no longer lost through faults could still turn the result, if they are not yet in the failure costs.'}`,
      correct: riseFall(answer),
      errors,
    });
  }),
  verify(q) {
    const [fail, cost, run] = amounts(q) as [number, number, number];
    const cuts = percents(q);
    const v = Math.round(sum(rowsOf(q).map((r, i) => ((fail * at(cuts, Math.min(i, 2))) / 100 - run) * Number(r[1])))) - cost;
    return q.options.length === 4 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && answerText(q) === riseFall(v);
  },
};

const needed = figureTemplate({
  id: 'K06.fewer-faults-that-pay-for-the-programme',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const m = pickMaker(rng);
    const r = rng.pick([10, 12, 15]);
    const n = rng.pick([4, 5, 6]);
    const s = sumAt(r, n);
    const each = rng.pick(m.margin) + 100;
    const price = rng.pick([4, 5, 6, 8, 10, 12, 15]) * 1_00_000;
    const run = rng.pick([40, 50, 60, 80, 100]) * 1000;
    const exact = (price / s + run) / each;
    const answer = Math.ceil(exact);
    if (answer - exact < 0.05 || answer - exact > 0.95 || answer < 150 || answer > 6000) return null;
    const up = (x: number) => Math.ceil(x);
    return {
      text: `A faulty ${m.one} costs ${m.firm} ${rupees(each)} on average. A new way of working would cost ${rupees(price)} today and ${rupees(run)} at the end of each year. It would last ${n} years. Money costs ${r}%, and the sum of the factors for ${n} years is ${f3(s)}. How many faulty ${m.many} **fewer a year** are needed at least, so that it pays?`,
      conventions: [`The number is the same in each year. Round up to a whole ${m.one}.`],
      hints: ['Turn the price into an equal sum for each year.'],
      working: [
        { title: 'Price as a yearly sum', text: `${rupees(price)} ÷ ${f3(s)} = ${rupees(Math.round(price / s))}` },
        { title: 'With the yearly cost', text: `+ ${rupees(run)} = ${rupees(Math.round(price / s + run))}` },
        { title: 'Faults to be avoided', text: `÷ ${rupees(each)} = ${toDecimals(exact, 1)}, so ${count(answer)}` },
      ],
      explanation: `${count(answer)} faulty ${m.many} fewer in each year. The board can now ask a simple question: is it likely that so many faults will disappear?`,
      answer,
      errors: keyed(rng, [
        err(up((price / n + run) / each), 'Spread the price without interest.', `Dividing by ${n} years forgets that the money is paid today.`),
        err(up(price / s / each), 'Left out the yearly cost.', `${rupees(run)} a year must be earned as well.`),
        err(up((price + run) / each), 'Let one year pay for everything.', `The new way of working lasts ${n} years.`),
        err(up((price / s + run / s) / each), 'Divided the yearly cost by the sum of the factors too.', 'It is a yearly sum already.'),
      ], 3),
    };
  },
  check(q) {
    const [each, price, run] = amounts(q) as [number, number, number];
    return Math.ceil((price / grab(q, /years is ([\d.]+\d)/) + run) / each);
  },
});

export const figureTemplates: Template[] = [share, points, atLastRatio, lostBuyers, outsideAll, scarce, bestLevel, gainAtBest, turning, supplier, worth, needed].map((t) => twoMarks(t as Template));
