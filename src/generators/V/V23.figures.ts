/** V23 figure templates: one bad share in a pool, cost of a plan with commission, systematic plans, growth against payout, and a sale on the exchange. */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { PAISE, UNITS, UNITS3, keyed, listOf, patiently, pickFund, rowsOf, tidy, twoMarks, unitsText, whole } from './V23.shared';

const get = (xs: readonly number[], i: number) => xs[i] as number;
const near = (x: number) => Math.round(tidy(x));
const p2 = (x: number) => String(tidy(x));
const n = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));

// ---------------------------------------------------------------- c8: one bad share

const badShare = figureTemplate({
  id: 'V23.one-bad-share-in-a-pool',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const a = rng.step(40_000, 6_00_000, 10_000);
    const [p, q] = [rng.int(6, 9), rng.int(3, 6)];
    const [f, g] = [rng.step(40, 80, 5), rng.step(10, 35, 5)];
    const [loss, gain] = [(a * p * f) / 10_000, (a * q * g) / 10_000];
    if (q >= p || !whole(loss, gain) || loss - gain < 0.25 * loss || loss - gain < 200) return null;
    return {
      text: `An investor holds units of an equity scheme of ${pickFund(rng)} that are worth ${rupees(a)}. The scheme has ${p}% of its money in shares of Company X and ${q}% in shares of Company Y. In one week the share of X falls by ${f}% and that of Y rises by ${g}%. All other holdings stay as they were. By how much does the worth of the units fall?`,
      conventions: ['Ignore the expenses of the scheme for this week.'],
      hints: ['How much of the investor’s money lies in X, and how much in Y?'],
      working: [
        { title: 'Loss from X', text: `${rupees(a)} × ${p}% × ${f}% = ${rupees(loss)}` },
        { title: 'Gain from Y', text: `${rupees(a)} × ${q}% × ${g}% = ${rupees(gain)}` },
        { title: 'Net', text: `${rupees(loss)} - ${rupees(gain)} = ${rupees(loss - gain)}` },
      ],
      explanation: `${rupees(loss - gain)}. A share that loses ${f}% takes only ${p2((p * f) / 100)}% off the pool, as ${p}% of the money was in it. This is what spreading does.`,
      answer: loss - gain,
      errors: keyed(rng, [
        err(loss, 'Forgot the share that rose.', `Y makes up for ${rupees(gain)} of the loss.`),
        err((a * p * (f - g)) / 10_000, 'Gave Y the weight of X.', `Y holds only ${q}% of the money, so its rise counts for less.`),
        err((a * q * (f - g)) / 10_000, 'Gave X the weight of Y.', `X holds ${p}% of the money, so its fall counts for more.`),
        err(loss + gain, 'Added the rise to the loss.', 'A rise in Y works against the fall in X.'),
        err((a * (p + q) * (f - g)) / 10_000, 'Set the two changes off before weighting them.', 'Each change belongs to its own share of the pool.'),
        err((a * (p + q) * f) / 10_000, 'Let both shares fall.', 'Only X has fallen.'),
      ]),
    };
  }, 40),
  check: (q) => {
    const [p = NaN, y = NaN, f = NaN, g = NaN] = percents(q);
    const a = grab(q, /worth ₹ ([\d,]+)\./);
    const after = a * (1 - p / 100 - y / 100) + ((a * p) / 100) * (1 - f / 100) + ((a * y) / 100) * (1 + g / 100);
    return near(a - after);
  },
});

// ---------------------------------------------------------------- c7: direct and regular plan

const costGap = figureTemplate({
  id: 'V23.what-the-regular-plan-costs-more',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const a = rng.step(2_00_000, 15_00_000, 25_000);
    const d = rng.int(4, 12) / 10;
    const r = tidy(d + rng.int(5, 11) / 10);
    const v = (x: number) => (a * x) / 100;
    if (!whole(v(d), v(r)) || Math.abs(tidy(r - d) - d) < 0.05) return null;
    return {
      text: `Two investors hold the same scheme of ${pickFund(rng)} for a year. Each holding is worth ${rupees(a)} on average. One is in the direct plan, with an expense ratio of ${p2(d)}%. The other is in the regular plan, with ${p2(r)}%. How much more does the holder of the regular plan pay in this year?`,
      conventions: ['Both plans hold the same securities. The expense ratio is charged on the average worth of a holding.'],
      hints: ['Which part of the cost do both of them bear?'],
      working: [
        { title: 'Difference in the ratios', text: `${p2(r)}% - ${p2(d)}% = ${p2(r - d)}%` },
        { title: 'In rupees', text: `${rupees(a)} × ${p2(r - d)}% = ${rupees(v(r - d))}` },
      ],
      explanation: `${rupees(v(r - d))}. The regular plan also pays the distributor. Nobody sends a bill for it: the sum is taken out of the scheme day by day, and the NAV grows more slowly.`,
      answer: v(r - d),
      errors: keyed(rng, [
        err(v(r), 'Took the whole cost of the regular plan.', 'The holder of the direct plan pays the costs of managing the money too.'),
        err(v(d), 'Took the cost of the direct plan.', 'This part is common to both plans.'),
        err(v(r + d), 'Added the two ratios.', 'The question asks for the difference between two holders.'),
        err(v((r + d) / 2), 'Took the average of the two ratios.', 'An average does not show what one holder pays more.'),
      ]),
    };
  }, 30),
  check: (q) => {
    const [d = NaN, r = NaN] = percents(q);
    const a = grab(q, /worth ₹ ([\d,]+) on average/);
    return near((a * r) / 100 - (a * d) / 100);
  },
});

const planGap = figureTemplate({
  id: 'V23.direct-and-regular-after-some-years',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const a = rng.step(1_00_000, 8_00_000, 50_000);
    const g = rng.int(9, 14);
    const d = rng.int(4, 10) / 10;
    const r = tidy(d + rng.pick([0.6, 0.8, 1, 1.2]));
    const years = rng.pick([2, 3, 3, 4]);
    const end = (e: number) => a * (1 + (g - e) / 100) ** years;
    const answer = end(d) - end(r);
    if (Math.abs(answer - Math.floor(answer) - 0.5) < 0.05) return null;
    const gross = a * (1 + g / 100) ** years;
    return {
      text: `Two friends put ${rupees(a)} each into the same scheme of ${pickFund(rng)}, one in the direct plan (expense ratio ${p2(d)}%) and one in the regular plan (${p2(r)}%). Before expenses the scheme earns ${g}% in each year. Nothing is paid out. How far apart are the two holdings after ${years} years?`,
      conventions: ['The return of a plan in a year is the return before expenses less its expense ratio. Work without rounding until the end; the answer is in the nearest rupee.'],
      hints: ['Find the yearly return of each plan.', 'The money that was saved on costs earns a return as well.'],
      working: [
        { title: 'Yearly returns', text: `Direct: ${g} - ${p2(d)} = ${p2(g - d)}%. Regular: ${g} - ${p2(r)} = ${p2(g - r)}%` },
        { title: 'Direct plan', text: `${rupees(a)} × ${toDecimals(1 + (g - d) / 100, 3)} to the power ${years} = ${rupees(near(end(d)))}` },
        { title: 'Regular plan', text: `${rupees(a)} × ${toDecimals(1 + (g - r) / 100, 3)} to the power ${years} = ${rupees(near(end(r)))}` },
        { title: 'Distance', text: `${rupees(near(answer))} (worked without rounding)` },
      ],
      explanation: `About ${rupees(near(answer))}. ${years} yearly differences of ${rupees(near((a * (r - d)) / 100))} would make only ${rupees(near((a * (r - d) * years) / 100))}. The rest comes from returns on the money that stayed in the direct plan.`,
      answer: near(answer),
      errors: keyed(rng, [
        err((a * (r - d) * years) / 100, 'Multiplied one year’s difference in costs by the years.', 'The money saved in the first year earns returns in the later ones.'),
        err((gross * (r - d) * years) / 100, 'Took the costs of all years off the final sum.', 'Costs are taken year by year, from smaller sums at first.'),
        err(near(gross - end(r)), 'Compared the regular plan with a plan without any expenses.', 'The direct plan has expenses too, though lower ones.'),
        err((a * (r - d)) / 100, 'Took the difference of one year.', `The money stays for ${years} years.`),
        err((gross * (r - d)) / 100, 'Took one year’s difference on the final sum.', 'The costs fall in every year.'),
      ]),
    };
  }, 20),
  check: (q) => {
    const a = grab(q, /put ₹ ([\d,]+) each/);
    const [d = NaN, r = NaN, g = NaN] = percents(q);
    let [x, y] = [a, a];
    for (let i = 0; i < grab(q, /after (\d) years/); i++) { x += (x * (g - d)) / 100; y += (y * (g - r)) / 100; }
    return x - y;
  },
});

// ---------------------------------------------------------------- c6: systematic plans

/** Prices that divide each of the sums below without a rest. */
const PRICES = [20, 24, 25, 30, 32, 40, 48, 50, 60] as const;
const SUMS = [12_000, 24_000] as const;
const MONTH = ['1 April', '1 May', '1 June', '1 July'] as const;

const averageCost = figureTemplate({
  id: 'V23.average-cost-of-a-unit-in-a-plan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PAISE,
  build: patiently((rng) => {
    const s = rng.pick(SUMS);
    const navs = [0, 1, 2, 3].map(() => rng.pick(PRICES));
    if (new Set(navs).size < 3 || Math.max(...navs) > 2.2 * Math.min(...navs)) return null;
    const units = navs.map((x) => s / x);
    const plain = sum(navs) / 4;
    const answer = (4 * s) / sum(units);
    const third = answer * 100;
    if (plain - answer < 0.4 || Math.abs(third - Math.floor(third) - 0.5) < 0.03) return null;
    return {
      text: `A systematic investment plan puts ${rupees(s)} into a scheme of ${pickFund(rng)} on four dates. What has a unit cost the investor on average?`,
      tables: [table(['Date', 'NAV on that day'], navs.map((x, i) => [MONTH[i as 0], rupees(x)]))],
      conventions: ['Units are bought at the NAV of the day. There are no other charges.'],
      hints: ['How many units does the same sum buy on each date?'],
      working: [
        { title: 'Units', text: `${units.map((u) => unitsText(u, 0)).join(' + ')} = ${unitsText(sum(units), 0)}` },
        { title: 'Cost of a unit', text: `${rupees(4 * s)} ÷ ${unitsText(sum(units), 0)} = ₹ ${toDecimals(answer, 2)}` },
      ],
      explanation: `₹ ${toDecimals(answer, 2)}, against an average NAV of ₹ ${toDecimals(plain, 2)}. The same sum buys more units on cheap days, so the cheap days weigh more.`,
      answer,
      errors: keyed(rng, [
        err(plain, 'Took the plain average of the four NAVs.', 'More units were bought on the cheap days. They count for more.'),
        err(get(navs, 3), 'Took the NAV of the last date.', 'Only a part of the units was bought then.'),
        err((Math.max(...navs) + Math.min(...navs)) / 2, 'Took the middle of the highest and the lowest NAV.', 'All four purchases count, each with its units.'),
        err((get(navs, 0) + get(navs, 3)) / 2, 'Took the middle of the first and the last NAV.', 'All four purchases count, each with its units.'),
        err((3 * s) / (sum(units) - get(units, 3)), 'Left out the last purchase.', 'The plan has bought on four dates.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const navs = rowsOf(q).map((r) => n(r[1]));
    return navs.length / navs.reduce((t, x) => t + 1 / x, 0);
  },
});

const planSay = (d: number) => `The plan is worth ${rupees(Math.abs(d))} ${d > 0 ? 'more' : 'less'}`;
const planAgainstLump = computedTextTemplate({
  id: 'V23.plan-against-one-payment',
  conceptId: 'c6',
  difficulty: 'complex',
  build: patiently((rng) => {
    const s = rng.pick(SUMS);
    const navs = [0, 1, 2, 3].map(() => rng.pick(PRICES));
    const end = rng.int(22, 60);
    if (new Set(navs).size < 3 || Math.max(...navs) > 2.2 * Math.min(...navs) || end > 1.4 * Math.max(...navs) || end < 0.7 * Math.min(...navs)) return null;
    const units = sum(navs.map((x) => s / x));
    const lump = (4 * s) / get(navs, 0);
    const d = (units - lump) * end;
    const slip = near(((4 * s) / (sum(navs) / 4) - lump) * end);
    if (!whole(d) || Math.abs(d) < 2000 || Math.abs(Math.abs(slip) - Math.abs(d)) < 400 || Math.abs(slip) < 400) return null;
    if (d < 0 && rng.bool(0.35)) return null;
    const other = Math.sign(slip) === Math.sign(d) ? -slip : slip;
    return {
      text: `One investor puts ${rupees(s)} into a scheme on each of four dates. Another one puts in ${rupees(4 * s)} at once, on the first of these dates. On 1 August the NAV is ₹ ${end}. How does the holding of the investor with the plan compare with the other one on that day?`,
      tables: [table(['Date', 'NAV on that day'], navs.map((x, i) => [MONTH[i as 0], rupees(x)]))],
      conventions: ['Ignore what the money that is still waiting might have earned elsewhere. There are no charges. Amounts are in the nearest rupee.'],
      hints: ['Count the units of both investors first.'],
      working: [
        { title: 'Units of the plan', text: `${navs.map((x) => unitsText(s / x, 0)).join(' + ')} = ${unitsText(units, 0)}` },
        { title: 'Units of the single payment', text: `${rupees(4 * s)} ÷ ${rupees(get(navs, 0))} = ${unitsText(lump, 0)}` },
        { title: 'On 1 August', text: `${unitsText(Math.abs(units - lump), 0)} units ${d > 0 ? 'more' : 'fewer'} × ₹ ${end} = ${rupees(Math.abs(d))}` },
      ],
      explanation: `${planSay(d)}. ${d > 0 ? 'On the whole the later purchases brought more units for the same money than the first date, and this helped the plan.' : 'On the whole the later purchases brought fewer units for the same money than the first date.'} A plan does not win by itself. It depends on the prices after the first date.`,
      correct: planSay(d),
      errors: [
        err(planSay(-d), 'Took the result the wrong way round.', `The plan has ${d > 0 ? 'more' : 'fewer'} units than the other holding.`, true),
        err(planSay(Math.abs(slip) * Math.sign(d)), 'Divided the whole sum by the average NAV.', 'Each instalment buys units at the NAV of its own day.'),
        err(planSay(Math.abs(other) * -Math.sign(d)), 'Divided the whole sum by the average NAV, and mixed up the two holdings.', 'Count the units of each date, then compare.'),
      ],
    };
  }, 120),
  check: (q) => {
    const [s = NaN] = listOf(q.prompt.text);
    const end = grab(q, /NAV is ₹ (\d+)\./);
    const navs = rowsOf(q).map((r) => n(r[1]));
    const plan = navs.reduce((t, x) => t + (s / x) * end, 0);
    return planSay(near(plan - ((4 * s) / get(navs, 0)) * end));
  },
});

const unitsLeft = figureTemplate({
  id: 'V23.units-left-in-a-withdrawal-plan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNITS,
  build: patiently((rng) => {
    const w = rng.pick([6000, 12_000, 24_000]);
    const navs = [0, 1, 2].map(() => rng.pick(PRICES));
    if (new Set(navs).size < 3 || Math.max(...navs) > 1.7 * Math.min(...navs)) return null;
    const gone = navs.map((x) => w / x);
    const start = Math.ceil((sum(gone) * rng.pick([1.5, 1.8, 2.2, 2.6])) / 100) * 100;
    if (!whole(...gone)) return null;
    return {
      text: `An investor holds ${unitsText(start, 0)} units of a hybrid scheme and has asked for a systematic withdrawal plan of ${rupees(w)} at the end of each month. How many units are left after three months?`,
      tables: [table(['End of', 'NAV on that day'], navs.map((x, i) => [['April', 'May', 'June'][i as 0] as string, rupees(x)]))],
      conventions: ['Units are redeemed at the NAV of the day. There is no exit load.'],
      hints: ['How many units have to go for the same sum in each month?'],
      working: [
        { title: 'Units redeemed', text: `${gone.map((u) => unitsText(u, 0)).join(' + ')} = ${unitsText(sum(gone), 0)}` },
        { title: 'Units left', text: `${unitsText(start, 0)} - ${unitsText(sum(gone), 0)} = ${unitsText(start - sum(gone), 0)}` },
      ],
      explanation: `${unitsText(start - sum(gone), 0)} units. When the NAV is low, more units have to go for the same sum. So a withdrawal plan loses units fastest in bad months.`,
      answer: start - sum(gone),
      errors: keyed(rng, [
        err(start - (3 * w) / (sum(navs) / 3), 'Divided the whole sum by the average NAV.', 'Each withdrawal takes units at the NAV of its own day.'),
        err(start - (3 * w) / get(navs, 2), 'Took the last NAV for all three months.', 'The first two withdrawals were made at other NAVs.'),
        err(start - (3 * w) / get(navs, 0), 'Took the first NAV for all three months.', 'The NAV changes, and the number of units with it.'),
        err(start - get(gone, 0) - get(gone, 1), 'Left out the last withdrawal.', 'Three months are over, so three withdrawals were made.'),
      ]),
    };
  }, 60),
  check: (q) => {
    let left = grab(q, /holds ([\d,]+) units/);
    for (const r of rowsOf(q)) left -= grab(q, /plan of ₹ ([\d,]+)/) / n(r[1]);
    return left;
  },
});

const transferPlan = figureTemplate({
  id: 'V23.worth-after-a-transfer-plan',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const t = rng.pick([24_000, 48_000]);
    const start = t * rng.pick([4, 5, 6]);
    const m = rng.pick([0.5, 0.6]);
    const navs = [0, 1, 2].map(() => rng.pick(PRICES));
    const last = get(navs, 2);
    if (new Set(navs).size < 3 || Math.max(...navs) > 1.7 * Math.min(...navs)) return null;
    const units = navs.map((x) => t / x);
    let left = start;
    for (let i = 0; i < 3; i++) left = left * (1 + m / 100) - t;
    const equity = sum(units) * last;
    const answer = left + equity;
    if (Math.abs(answer - Math.floor(answer) - 0.5) < 0.05 || !whole(equity)) return null;
    return {
      text: `${rupees(start)} lies in a liquid scheme that grows by ${m}% a month. A systematic transfer plan moves ${rupees(t)} from it into an equity scheme at the end of each month. What are both holdings worth together right after the third transfer?`,
      tables: [table(['End of month', 'NAV of the equity scheme'], navs.map((x, i) => [String(i + 1), rupees(x)]))],
      conventions: ['No load, tax or charge. Work without rounding until the end; the answer is in the nearest rupee.'],
      hints: ['Let the liquid holding grow for a month, then take the transfer off. Do this three times.', 'Count the equity units, then use the last NAV.'],
      working: [
        { title: 'Liquid scheme', text: `Three times: add ${m}%, then take off ${rupees(t)}. Left: ${rupees(near(left))}` },
        { title: 'Equity units', text: `${units.map((u) => unitsText(u, 0)).join(' + ')} = ${unitsText(sum(units), 0)}` },
        { title: 'Equity scheme', text: `${unitsText(sum(units), 0)} × ${rupees(last)} = ${rupees(equity)}` },
        { title: 'Together', text: rupees(near(answer)) },
      ],
      explanation: `${rupees(near(answer))}. The money that waits earns a little, and the equity units are all worth the NAV of the last day, whatever they have cost.`,
      answer: near(answer),
      errors: keyed(rng, [
        err(start - 3 * t + equity, 'Let the waiting money earn nothing.', `The liquid scheme grows by ${m}% each month on what is still in it.`),
        err(left + 3 * t, 'Took the equity units at their cost.', 'On the last day every unit is worth the NAV of that day.'),
        err(equity, 'Left out what is still in the liquid scheme.', 'Only a part of the money has been moved.'),
        err(left + ((3 * t) / (sum(navs) / 3)) * last, 'Divided the money moved by the average NAV.', 'Each transfer buys units at the NAV of its own day.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [start = NaN, t = NaN] = listOf(q.prompt.text);
    const g = 1 + get(percents(q), 0) / 100;
    const navs = rowsOf(q).map((r) => n(r[1]));
    // The closed form of the balance, away from the loop.
    return start * g ** 3 - t * (g * g + g + 1) + navs.reduce((s, x) => s + (t * get(navs, 2)) / x, 0);
  },
});

// ---------------------------------------------------------------- c5: growth, payout, reinvestment

const reinvested = figureTemplate({
  id: 'V23.new-units-from-a-distribution',
  conceptId: 'c5',
  difficulty: 'medium',
  format: UNITS3,
  build: patiently((rng) => {
    const u = rng.step(500, 6000, 250);
    const given = rng.int(28, 90) / 2;
    const d = rng.pick([1.5, 2, 2.5, 3, 4]);
    const before = rng.bool();
    const nav = before ? given : given + d;
    const answer = (u * d) / (nav - d);
    if (d / nav < 0.05 || d / nav > 0.16) return null;
    const show = (x: number) => `₹ ${toDecimals(x, 2)}`;
    return {
      text: `An investor holds ${unitsText(u, 0)} units in a scheme with the option to reinvest distributions. The face value of a unit is ₹ 10. The scheme distributes ${show(d)} a unit. ${before ? 'Just before' : 'Right after'} this, the NAV is ${show(given)}. How many new units does the investor get?`,
      conventions: ['Between the two moments nothing but the distribution changes the NAV. Leave tax and duty aside.'],
      hints: ['What is a unit worth once the money has left the scheme?'],
      working: [
        { title: 'Money distributed', text: `${unitsText(u, 0)} × ${show(d)} = ${rupees(u * d)}` },
        { title: 'NAV after it', text: before ? `${show(nav)} - ${show(d)} = ${show(nav - d)}` : `${show(given)}, as stated` },
        { title: 'New units', text: `${rupees(u * d)} ÷ ${show(nav - d)} = ${unitsText(answer)}` },
      ],
      explanation: `${unitsText(answer)} units. The holding is worth as much as before: more units, each at a lower NAV. A distribution adds no wealth.`,
      answer,
      errors: [
        before
          ? err((u * d) / nav, 'Divided by the NAV before the distribution.', 'The money has left the scheme, so a unit is worth less when the new units are given.', true)
          : err((u * d) / (given - d), 'Took the distribution off the NAV once more.', 'The NAV after the distribution is given. It has fallen already.', true),
        err((u * d) / 10, 'Divided by the face value.', 'New units are given at what a unit is worth, and not at ₹ 10.'),
        err((u * d) / (given + d), 'Added the distribution to the NAV.', 'New units are given at the NAV after the distribution.'),
      ],
    };
  }, 30),
  check: (q) => {
    const u = grab(q, /holds ([\d,]+) units/);
    const [d, given] = [grab(q, /distributes ₹ ([\d.]+) a unit/), grab(q, /NAV is ₹ ([\d.]+)\. How/)];
    const nav = q.prompt.text.includes('Just before') ? given : given + d;
    // The holding keeps its worth: (u + x)(nav − d) = u × nav.
    return (u * nav) / (nav - d) - u;
  },
});

const payoutTaxed = figureTemplate({
  id: 'V23.payout-after-tax-in-hand',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const u = rng.step(1000, 12_000, 500);
    const nav = rng.int(18, 60);
    const d = rng.pick([1, 1.5, 2, 2.5, 3, 4]);
    const t = rng.pick([10, 20, 30]);
    if (d / nav < 0.05 || d / nav > 0.14 || !whole((u * d * t) / 100)) return null;
    const [pool, cash] = [u * (nav - d), (u * d * (100 - t)) / 100];
    return {
      text: `Two investors hold ${unitsText(u, 0)} units each of the same scheme, one with the growth option and one with the payout option. The NAV of both options is ₹ ${nav}. The payout option now distributes ₹ ${toDecimals(d, 2)} a unit, and its investor pays tax of ${t}% on this money. What are the units and the money left in hand worth together for the investor with the payout option?`,
      conventions: ['Nothing else changes the NAV on this day. Expenses are the same in both options.'],
      hints: ['What does one unit lose when the money goes out?'],
      working: [
        { title: 'Units after the payout', text: `${unitsText(u, 0)} × ₹ ${toDecimals(nav - d, 2)} = ${rupees(pool)}` },
        { title: 'Money after tax', text: `${unitsText(u, 0)} × ₹ ${toDecimals(d, 2)} × ${100 - t}% = ${rupees(cash)}` },
        { title: 'Together', text: `${rupees(pool)} + ${rupees(cash)} = ${rupees(pool + cash)}` },
      ],
      explanation: `${rupees(pool + cash)}. The investor with the growth option still has ${rupees(u * nav)}, so the payout has cost ${rupees((u * d * t) / 100)} in tax at once. With the growth option, tax falls due only when units are sold.`,
      answer: pool + cash,
      errors: keyed(rng, [
        err(u * nav + cash, 'Took the payout for an extra gain.', 'The money comes out of the scheme. The NAV falls by the same sum.'),
        err(u * nav, 'Forgot the tax.', `Of the money paid out, ${t}% goes to the State.`),
        err(pool, 'Left out the money in hand.', 'The investor has units and money.'),
        err(pool + (u * d * t) / 100, 'Added the tax in place of what is left after it.', `${100 - t}% of the payout stays with the investor.`),
      ]),
    };
  }, 30),
  check: (q) => {
    const u = grab(q, /hold ([\d,]+) units/);
    return u * grab(q, /options is ₹ (\d+)\./) - (u * grab(q, /distributes ₹ ([\d.]+) a unit/) * get(percents(q), 0)) / 100;
  },
});

// ---------------------------------------------------------------- c3: a close-ended scheme on the exchange

const onTheExchange = figureTemplate({
  id: 'V23.leaving-a-close-ended-scheme',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const u = rng.step(1000, 9000, 500);
    const nav = rng.int(24, 60) / 2;
    const below = rng.bool(0.6);
    const x = below ? rng.int(4, 14) : rng.int(2, 6);
    const b = rng.pick([1, 1.5, 2]);
    const k = below ? 100 - x : 100 + x;
    const gross = (u * nav * k) / 100;
    const answer = (gross * (100 - b)) / 100;
    if (!whole(answer, gross) || (!below && x - b < 1)) return null;
    const when = rng.pick(['two years', 'fourteen months', 'nine months', 'three years']);
    return {
      text: `An investor holds ${unitsText(u, 0)} units of a close-ended scheme and needs the money ${when} before the scheme matures. The NAV is ₹ ${toDecimals(nav, 2)}. On the stock exchange the units trade ${x}% ${below ? 'below' : 'above'} the NAV, and the broker takes ${p2(b)}% of the sale price. How much money does the investor get?`,
      conventions: ['The whole holding is sold at this price. Leave tax aside.'],
      hints: ['Will the scheme itself take the units back now?'],
      working: [
        { title: 'Sale at the price of the exchange', text: `${unitsText(u, 0)} × ₹ ${toDecimals(nav, 2)} × ${k}% = ${rupees(gross)}` },
        { title: 'After the broker', text: `${rupees(gross)} × ${p2(100 - b)}% = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. A close-ended scheme pays the NAV only when it matures. Before that a holder needs a buyer on the exchange, and gets the price of that day. It is often below the NAV and seldom above it.`,
      answer,
      errors: keyed(rng, [
        err(u * nav, 'Let the scheme take the units back at the NAV.', 'A close-ended scheme does so only at the end of its life.'),
        err(gross, 'Forgot the broker.', `${p2(b)}% of the sale price is taken off.`),
        err((u * nav * (100 - b)) / 100, 'Sold at the NAV on the exchange.', `The units trade ${x}% ${below ? 'below' : 'above'} it.`),
        err((u * nav * (200 - k) * (100 - b)) / 10_000, `Took the units to trade ${below ? 'above' : 'below'} the NAV.`, `The question says ${below ? 'below: at a discount' : 'above: at a premium'}.`),
        err((gross * (100 + b)) / 100, 'Added the share of the broker.', 'The broker is paid out of the sale price.'),
      ]),
    };
  }, 60),
  check: (q) => {
    const [x = NaN, b = NaN] = percents(q);
    const one = grab(q, /NAV is ₹ ([\d.]+)\. On/) * (1 + ((q.prompt.text.includes(' above the NAV') ? 1 : -1) * x) / 100);
    return near(grab(q, /holds ([\d,]+) units/) * (one - (one * b) / 100));
  },
});

export const figureTemplates: Template<McqQuestion>[] = [badShare, costGap, averageCost, unitsLeft, reinvested, onTheExchange, planAgainstLump, transferPlan, payoutTaxed, planGap].map(twoMarks);
