/**
 * A56 figure templates: the rate of gross profit under a loss of profit policy, standard turnover and its trend, the
 * indemnity period, the three limits on extra running cost, savings, and the average clause.
 * Each `check` works the figure again from the printed question.
 */
import { claimWithAverage, costOfWorkingAllowed } from '@/engine/accounting/insuranceClaim';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { pct, pickTrader, twoMarks, whole } from './A55.shared';

const RATES = [20, 25, 30, 40] as const;
const TRENDS = [-20, -10, -5, 5, 10, 12, 15, 20] as const;
const noted = (q: McqQuestion, re: RegExp) => Number((re.exec(q.conventions.join(' '))?.[1] ?? '').replace(/,/g, ''));
/** 'risen by 10%' or 'fallen by 5%'. */
const moved = (t: number) => `${t > 0 ? 'risen' : 'fallen'} by ${Math.abs(t)}%`;
const readMove = (s: string) => {
  const m = /(risen|fallen) by (\d+)%/.exec(s);
  return m ? (m[1] === 'risen' ? 1 : -1) * Number(m[2]) : NaN;
};
const YEAR = 'the year ended 31 March 2026';

// ---------------------------------------------------------------- c2: the rate of gross profit

const rateOfProfit = figureTemplate({
  id: 'A56.rate-under-the-policy',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const turnover = rng.step(10_00_000, 40_00_000, 1_00_000);
    const r = rng.int(1751, 3249) / 100;
    const gp = Math.round((turnover * r) / 100);
    const net = 1000 * Math.round((gp * (0.3 + 0.3 * rng.next())) / 1000);
    const insured = gp - net;
    const uninsured = 1000 * Math.round((gp * (0.1 + 0.15 * rng.next())) / 1000);
    return {
      text: `${pickTrader(rng)} has a loss of profit policy. The figures are for ${YEAR}. What rate of gross profit applies to a claim under the policy?`,
      tables: [money([['Turnover', turnover], ['Net profit', net], ['Standing charges insured', insured], ['Standing charges not insured', uninsured]])],
      hints: ['Under this policy gross profit is not the figure of the Trading Account.'],
      working: [
        { title: 'Insured gross profit', text: `${rupees(net)} + ${rupees(insured)} = ${rupees(gp)}` },
        { title: 'Rate', text: `${rupees(gp)} ÷ ${rupees(turnover)} = ${pct(r)}` },
      ],
      explanation: `The policy covers net profit and the insured standing charges, together ${pct(r)} of turnover.`,
      answer: r,
      errors: [
        err(((gp + uninsured) / turnover) * 100, 'Added all the standing charges.', 'No premium was paid on the charges left out of the policy.', true),
        err((insured / turnover) * 100, 'Left out the net profit.', 'The policy covers the profit as well as the charges.'),
        err((net / turnover) * 100, 'Took net profit only.', 'The insured charges still have to be paid after a fire, so they are covered too.'),
        err(((gp - uninsured) / turnover) * 100, 'Deducted the charges that are not insured.', 'They are left out, not deducted. Net profit is already after them.'),
        err((gp / (turnover - gp)) * 100, 'Divided by turnover less gross profit.', 'The rate is on turnover.'),
      ],
    };
  },
  check: (q) => ((val(q, 'Net profit') + val(q, 'Standing charges insured')) / val(q, 'Turnover')) * 100,
});

const afterNetLoss = figureTemplate({
  id: 'A56.gross-profit-in-a-year-of-loss',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = rng.pick([[3, 4], [4, 5], [2, 3], [5, 6], [7, 10], [3, 5]] as const);
    const all = b * rng.step(40_000, 90_000, 2000);
    const insured = (all * a) / b;
    const loss = b * rng.step(3000, 15_000, 1000);
    const answer = insured - (loss * a) / b;
    if (!whole(insured, answer) || loss > 0.45 * insured || all > 6_00_000) return null;
    return {
      text: `${pickTrader(rng)} had a net loss of ${rupees(loss)} in ${YEAR}. Its standing charges were ${rupees(all)}, of which ${rupees(insured)} are insured under a loss of profit policy. What gross profit is used to find the rate for a claim?`,
      hints: ['How much of the loss belongs to the insured charges?'],
      working: [
        { title: 'Share of the loss', text: `${rupees(loss)} × ${rupees(insured)} ÷ ${rupees(all)} = ${rupees((loss * a) / b)}` },
        { title: 'Insured gross profit', text: `${rupees(insured)} − ${rupees((loss * a) / b)} = ${rupees(answer)}` },
      ],
      explanation: 'The business earned less than its standing charges. The shortfall is shared between the insured charges and the others.',
      answer,
      errors: [
        err(insured - loss, 'Deducted the whole net loss.', 'Only the share that belongs to the insured charges is deducted.', true),
        err(insured, 'Ignored the net loss.', 'Turnover did not cover all the charges, so the full sum was not being earned.'),
        err(insured - (loss * b) / a, 'Turned the share of the loss round.', 'Insured charges stand above the line, and all the charges below it.'),
        err((loss * a) / b, 'Gave the share of the loss.', 'It has still to be deducted from the insured charges.'),
        err(all - loss, 'Used all the standing charges.', 'That is the gross profit of the business. The policy covers a part of it.'),
        err(insured - (loss * (b - a)) / b, 'Deducted the share of the charges that are not insured.', 'Take the share of the insured charges.'),
      ],
    };
  },
  check: (q) => {
    const [loss = NaN, all = NaN, insured = NaN] = amounts(q);
    return (insured * (all - loss)) / all;
  },
});

const agreedChanges = figureTemplate({
  id: 'A56.loss-with-agreed-changes',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick([16, 18, 20, 22, 25, 28]);
    const up = rng.pick([2, 3, 4, 5]);
    const t = rng.pick([5, 10, 15, 20]);
    const last = rng.step(3_00_000, 9_00_000, 10_000);
    const standard = (last * (100 + t)) / 100;
    const actual = rng.step(80_000, 3_00_000, 5000);
    const short = standard - actual;
    const answer = (short * (r + up)) / 100;
    if (!whole(standard, answer) || short < 1_00_000) return null;
    return {
      text: `In ${YEAR} the gross profit insured by ${pickTrader(rng)} was ${r}% of turnover. After a fire the insurer agrees to raise that rate by ${up} percentage points, and the turnover of the past year by ${t}%, to allow for the growth of the business. Turnover in the months affected was ${rupees(last)} a year ago and ${rupees(actual)} after the fire. What is the gross profit lost on short sales?`,
      hints: ['Two figures are to be changed before you multiply.'],
      working: [
        { title: 'Standard turnover', text: `${rupees(last)} × ${100 + t}% = ${rupees(standard)}` },
        { title: 'Short sales', text: `${rupees(standard)} − ${rupees(actual)} = ${rupees(short)}` },
        { title: 'Gross profit lost', text: `${rupees(short)} × ${r + up}% = ${rupees(answer)}` },
      ],
      explanation: `The rate becomes ${r + up}% and the standard turnover ${rupees(standard)}. Both changes raise the loss.`,
      answer,
      errors: [
        err((short * r) / 100, 'Left the rate as it was.', `It is to be raised to ${r + up}%.`, true),
        err(((last - actual) * (r + up)) / 100, 'Left the turnover of a year ago as it was.', `It is to be raised by ${t}%.`),
        err((short * r * (100 + up)) / 10_000, `Raised the rate by ${up}% of itself.`, `Percentage points are added: ${r}% + ${up}% = ${r + up}%.`),
        err((((last - actual) * (100 + t)) / 100) * ((r + up) / 100), 'Raised the short sales and not the turnover of a year ago.', 'The turnover after the fire is a fact. Only the standard is raised.'),
        err((standard * (r + up)) / 100, 'Took profit on the whole standard turnover.', 'The turnover after the fire still earned its profit.'),
      ],
    };
  },
  check: (q) => {
    const [r = NaN, t = NaN] = percents(q);
    const up = Number(/by (\d+) percentage points/.exec(q.prompt.text)?.[1]);
    const [last = NaN, actual = NaN] = amounts(q);
    return ((last * (1 + t / 100) - actual) * (r + up)) / 100;
  },
});

// ---------------------------------------------------------------- c3: standard turnover and short sales

const shortSales = figureTemplate({
  id: 'A56.short-sales',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const t = rng.pick(TRENDS);
    const last = rng.step(2_50_000, 9_00_000, 10_000);
    const standard = (last * (100 + t)) / 100;
    const actual = rng.step(60_000, 3_00_000, 5000);
    const answer = standard - actual;
    if (!whole(standard) || answer < 80_000 || actual > 0.6 * last) return null;
    return {
      text: `A fire closed part of ${pickTrader(rng)} from 1 July to 31 October 2026. Turnover in those months was ${rupees(actual)}. In the same months of 2025 it had been ${rupees(last)}. Up to the fire, turnover had ${moved(t)} on the year before. What are the short sales?`,
      hints: ['What would the turnover have been without the fire?'],
      working: [
        { title: 'Standard turnover, adjusted', text: `${rupees(last)} × ${100 + t}% = ${rupees(standard)}` },
        { title: 'Short sales', text: `${rupees(standard)} − ${rupees(actual)} = ${rupees(answer)}` },
      ],
      explanation: `Without the fire the trend would have gone on, so turnover would have been ${rupees(standard)}.`,
      answer,
      errors: [
        err(last - actual, 'Left out the trend.', `Turnover had ${moved(t)} before the fire.`, true),
        err((last * (100 - t)) / 100 - actual, 'Moved the turnover of a year ago in the wrong direction.', `It had ${moved(t)}.`),
        err(((last - actual) * (100 + t)) / 100, 'Applied the trend to the difference.', 'The turnover after the fire is a fact and is not changed.'),
        err(last - (actual * (100 + t)) / 100, 'Applied the trend to the turnover after the fire.', 'It belongs to the turnover of a year ago.'),
        err(standard, 'Gave the standard turnover.', 'What was really sold has still to be deducted.'),
      ],
    };
  },
  check: (q) => {
    const [actual = NaN, last = NaN] = amounts(q);
    return last + (last * readMove(q.prompt.text)) / 100 - actual;
  },
});

const profitLost = figureTemplate({
  id: 'A56.profit-lost-on-short-sales',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const turnover = rng.step(12_00_000, 30_00_000, 1_00_000);
    const r = rng.pick(RATES);
    const gp = (turnover * r) / 100;
    const net = 5000 * Math.round((gp * (0.3 + 0.3 * rng.next())) / 5000);
    const [standard, actual] = [rng.step(4_00_000, 9_00_000, 10_000), rng.step(1_00_000, 3_50_000, 10_000)];
    const answer = ((standard - actual) * r) / 100;
    if (standard - actual < 1_50_000) return null;
    return {
      text: `A fire cut the turnover of ${pickTrader(rng)} for some months. All standing charges are insured under a loss of profit policy. What gross profit was lost on short sales?`,
      tables: [table(['Particulars', 'Amount'], [
        ['Turnover of last year', rupees(turnover)],
        ['Net profit of last year', rupees(net)],
        ['Standing charges of last year', rupees(gp - net)],
        ['Standard turnover for the months affected, adjusted', rupees(standard)],
        ['Turnover in the months affected', rupees(actual)],
      ])],
      hints: ['You need a rate and the short sales.'],
      working: [
        { title: 'Rate', text: `(${rupees(net)} + ${rupees(gp - net)}) ÷ ${rupees(turnover)} = ${r}%` },
        { title: 'Short sales', text: `${rupees(standard)} − ${rupees(actual)} = ${rupees(standard - actual)}` },
        { title: 'Loss', text: `${rupees(standard - actual)} × ${r}% = ${rupees(answer)}` },
      ],
      explanation: `Every rupee of turnover lost takes with it ${r} paise of net profit and standing charges.`,
      answer,
      errors: [
        err(((standard - actual) * net) / turnover, 'Used the rate of net profit.', 'The standing charges went on, so what they needed was lost as well.', true),
        err((actual * r) / 100, 'Took the profit on the turnover that was made.', 'That profit was earned. The loss is on what was not sold.'),
        err((standard * r) / 100, 'Took the profit on the whole standard turnover.', 'A part of it was sold in spite of the fire.'),
        err(((standard - actual) * (gp - net)) / turnover, 'Used the standing charges only.', 'Net profit is covered too.'),
        err(standard - actual, 'Gave the short sales.', 'The cost of goods not sold was not lost.'),
      ],
    };
  },
  check: (q) => {
    const rate = (val(q, 'Net profit of last year') + val(q, 'Standing charges of last year')) / val(q, 'Turnover of last year');
    return (val(q, 'Standard turnover for the months affected, adjusted') - val(q, 'Turnover in the months affected')) * rate;
  },
});

const trendFound = figureTemplate({
  id: 'A56.standard-turnover-from-the-trend',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const t = rng.pick(TRENDS);
    const before = rng.step(2_00_000, 5_00_000, 10_000);
    const now = (before * (100 + t)) / 100;
    const last = rng.step(5_00_000, 12_00_000, 20_000);
    const answer = (last * (100 + t)) / 100;
    if (!whole(now, answer)) return null;
    return {
      text: `A fire on 1 August 2026 disturbed the business of ${pickTrader(rng)} until 31 December 2026. What is the standard turnover for the claim, adjusted for the trend shown by the months before the fire?`,
      tables: [table(['Turnover', '2025', '2026'], [['1 April to 31 July', rupees(before), rupees(now)], ['1 August to 31 December', rupees(last), 'After the fire']])],
      hints: ['Compare like months of the two years to find the trend.'],
      working: [
        { title: 'Trend', text: `(${rupees(now)} − ${rupees(before)}) ÷ ${rupees(before)}: turnover has ${moved(t)}` },
        { title: 'Standard turnover', text: `${rupees(last)} × ${100 + t}% = ${rupees(answer)}` },
      ],
      explanation: `The months before the fire had ${moved(t)}. The months after it are taken to have gone the same way.`,
      answer,
      errors: [
        err(last, 'Left out the trend.', 'The months before the fire show that turnover was changing.', true),
        err(last + now - before, 'Added the change in rupees.', 'The trend is a percentage. The months after the fire are longer and larger.'),
        err((last * before) / now, 'Turned the trend round.', 'Compare this year with last year, not last year with this one.'),
        err((last * (100 + 2 * t)) / 100, 'Applied the trend twice.', 'One year has passed since those months.'),
        err((last * (100 - t)) / 100, 'Applied the trend in the wrong direction.', `Turnover had ${moved(t)}.`),
      ],
    };
  },
  check: (q) => (val(q, '1 August to 31 December') * val(q, '1 April to 31 July', 2)) / val(q, '1 April to 31 July'),
});

const brokenQuarters = figureTemplate({
  id: 'A56.standard-turnover-from-quarters',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = rng.pick([5, 10, 15, 20]);
    const [q2, q3] = [rng.step(3_00_000, 6_00_000, 10_000), rng.step(3_00_000, 6_00_000, 10_000)];
    const [a, b] = [rng.step(1_20_000, 2_40_000, 10_000), rng.step(1_20_000, 2_40_000, 10_000)];
    const last = q2 - a + q3 - b;
    const answer = (last * (100 + t)) / 100;
    if (!whole(answer) || Math.abs(a - b) < 20_000 || a > 0.6 * q2 || b > 0.6 * q3) return null;
    return {
      text: `A fire on the night of 15 August 2026 disturbed the business of ${pickTrader(rng)} up to 15 November 2026. Turnover had been growing by ${t}% a year. From the returns of 2025, what is the standard turnover for the claim, adjusted for the trend?`,
      tables: [money([['1 July to 30 September 2025', q2], ['1 October to 31 December 2025', q3], ['Of this: 1 July to 15 August 2025', a], ['Of this: 16 November to 31 December 2025', b]], ['Period', 'Turnover'])],
      hints: ['Which days of 2025 match the days affected in 2026?'],
      working: [
        { title: '16 August to 30 September 2025', text: `${rupees(q2)} − ${rupees(a)} = ${rupees(q2 - a)}` },
        { title: '1 October to 15 November 2025', text: `${rupees(q3)} − ${rupees(b)} = ${rupees(q3 - b)}` },
        { title: 'Standard turnover', text: `${rupees(last)} × ${100 + t}% = ${rupees(answer)}` },
      ],
      explanation: 'The two quarters hold six months, but only the three months from 16 August to 15 November match the period of the claim.',
      answer,
      errors: [
        err(last, 'Left out the growth.', `Turnover was growing by ${t}% a year.`, true),
        err(((a + b) * (100 + t)) / 100, 'Took the parts outside the period.', 'The two part figures are for the days before 16 August and after 15 November.'),
        err(((q2 + q3 - b) * (100 + t)) / 100, 'Left in the days before the fire.', 'The claim starts on 16 August.'),
        err(((q2 - a + q3) * (100 + t)) / 100, 'Left in the days after 15 November.', 'Business was back to normal by then.'),
        err(((q2 + q3) * (100 + t)) / 200, 'Took half of the two quarters.', 'Turnover is not spread evenly, and the exact figures are given.'),
      ],
    };
  },
  check: (q) => {
    const x = val(q, '1 July to 30 September 2025') + val(q, '1 October to 31 December 2025') - val(q, 'Of this: 1 July to 15 August 2025') - val(q, 'Of this: 16 November to 31 December 2025');
    return x * (1 + (percents(q)[0] as number) / 100);
  },
});

// ---------------------------------------------------------------- c4: the indemnity period

const MONTHS = ['June', 'July', 'August', 'September', 'October', 'November'] as const;

const monthsThatCount = figureTemplate({
  id: 'A56.short-sales-in-the-indemnity-period',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const long = rng.bool();
    // `long`: sales suffer for five months, but the policy pays for three or four. Otherwise they recover before it ends.
    const policy = long ? rng.pick([3, 4]) : 6;
    const hurt = long ? 5 : rng.pick([3, 4]);
    const last = MONTHS.map(() => rng.step(80_000, 1_60_000, 2000));
    const now = last.map((x, i) => (i < hurt ? 2000 * Math.round((x * (0.2 + 0.12 * i + 0.05 * rng.next())) / 2000) : x + rng.step(6000, 24_000, 2000)));
    const gap = last.map((x, i) => x - (now[i] as number));
    const upTo = (n: number) => gap.slice(0, n).reduce((a, b) => a + b, 0);
    const counted = Math.min(policy, hurt);
    const answer = upTo(counted);
    const words = ['', '', '', 'three', 'four', 'five', 'six'];
    if (gap.slice(0, hurt).some((g) => g < 8000)) return null;
    return {
      text: `${pickTrader(rng)} had a fire on 1 June 2026. Its loss of profit policy has an indemnity period of ${words[policy]} months. Turnover was back to normal at the ${long ? 'end of October' : `end of ${MONTHS[hurt - 1]}`}. No adjustment for the trend is needed. What short sales can be claimed for?`,
      tables: [table(['Month', '2025', '2026'], MONTHS.map((m, i) => [m, rupees(last[i] as number), rupees(now[i] as number)]))],
      hints: ['Two dates end the count: the end of the indemnity period and the return to normal. Which comes first?'],
      working: [
        { title: 'Months that count', text: `June to ${MONTHS[counted - 1]}: ${words[counted]} months` },
        { title: 'Short sales', text: `${gap.slice(0, counted).map((g) => rupees(g)).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: long ? `Turnover stayed low for five months, but the policy pays for ${words[policy]} months only.` : `The disturbance ended after ${words[hurt]} months, well within the six months of the policy.`,
      answer,
      errors: long
        ? [
            err(upTo(hurt), 'Counted all the months in which turnover was low.', `The policy pays for the first ${words[policy]} months only.`, true),
            err(upTo(6), 'Compared the whole table.', `Only the first ${words[policy]} months count.`),
            err(upTo(counted) - (gap[0] as number), 'Left out the month of the fire.', 'The indemnity period starts with the fire.'),
            err(upTo(counted + 1) - (gap[0] as number), 'Started to count one month after the fire.', 'The indemnity period starts with the fire.'),
            err(last.slice(0, counted).reduce((a, b) => a + b, 0), 'Gave the turnover of a year ago.', 'What was sold after the fire has to be deducted.'),
          ]
        : [
            err(upTo(6), 'Set the better months at the end against the loss.', 'The disturbance had ended, so those months are outside the claim.', true),
            err(upTo(counted) - (gap[0] as number), 'Left out the month of the fire.', 'The indemnity period starts with the fire.'),
            err(upTo(counted - 1), 'Stopped one month too early.', `${MONTHS[hurt - 1]} was still affected.`),
            err(gap.reduce((a, b) => a + Math.abs(b), 0), 'Added the better months as if they were losses.', 'Turnover was above that of a year ago in those months.'),
            err(last.slice(0, counted).reduce((a, b) => a + b, 0), 'Gave the turnover of a year ago.', 'What was sold after the fire has to be deducted.'),
          ],
    };
  },
  check: (q) => {
    const n = ['', '', '', 'three', 'four', 'five', 'six'].indexOf(/period of (\w+) months/.exec(q.prompt.text)?.[1] ?? '?');
    const end = MONTHS.indexOf((/at the end of (\w+)/.exec(q.prompt.text)?.[1] ?? '') as 'June') + 1;
    return MONTHS.slice(0, Math.min(n, end)).reduce((s, m) => s + val(q, m) - val(q, m, 2), 0);
  },
});

const periodCut = figureTemplate({
  id: 'A56.profit-lost-in-the-indemnity-period',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const [m1, m2, m3] = [rng.step(3_00_000, 6_00_000, 10_000), rng.step(1_50_000, 3_00_000, 10_000), rng.step(1_00_000, 2_00_000, 10_000)];
    const [a1, a2, a3] = [rng.step(60_000, 1_50_000, 10_000), rng.step(60_000, 1_40_000, 10_000), rng.step(40_000, 90_000, 10_000)];
    const [s1, s2, s3] = [m1 - a1, m2 - a2, m3 - a3];
    if (Math.min(s1, s2, s3) < 30_000) return null;
    const answer = ((s1 + s2) * r) / 100;
    return {
      text: `The policy of ${pickTrader(rng)} has an indemnity period of six months. A fire took place on 1 May 2026, and the work of the shop was disturbed until 31 December 2026. The rate of gross profit is ${r}%. What gross profit lost on short sales can be claimed?`,
      tables: [table(['Period', 'Standard turnover', 'Turnover after the fire'], [['May to July', rupees(m1), rupees(a1)], ['August to October', rupees(m2), rupees(a2)], ['November and December', rupees(m3), rupees(a3)]])],
      conventions: ['Standard turnover is already adjusted for the trend.'],
      hints: ['On which date does the cover end?'],
      working: [
        { title: 'Period', text: 'Six months from 1 May end on 31 October 2026' },
        { title: 'Short sales', text: `${rupees(s1)} + ${rupees(s2)} = ${rupees(s1 + s2)}` },
        { title: 'Loss', text: `${rupees(s1 + s2)} × ${r}% = ${rupees(answer)}` },
      ],
      explanation: 'The disturbance lasted eight months, but the policy covers the first six. The loss of November and December stays with the business.',
      answer,
      errors: [
        err(((s1 + s2 + s3) * r) / 100, 'Counted all eight months.', 'The cover ended on 31 October.', true),
        err((((s1 + s2 + s3) * r) / 100) * 0.75, 'Took six-eighths of the loss of all eight months.', 'Turnover is not even over the year, and the figures of each period are given.'),
        err((s1 * r) / 100, 'Stopped at the end of July.', 'Six months from 1 May run to 31 October.'),
        err(((s2 + s3) * r) / 100, 'Left out the first three months.', 'The indemnity period begins on the day of the fire.'),
        err(((m1 + m2) * r) / 100, 'Took the profit on the whole standard turnover.', 'Deduct what was sold after the fire.'),
      ],
    };
  },
  check: (q) => ['May to July', 'August to October'].reduce((s, p) => s + val(q, p) - val(q, p, 2), 0) * ((percents(q)[0] as number) / 100),
});

// ---------------------------------------------------------------- c5: extra running cost

/** Last year's figures whose sum, without and with the uninsured charges, stands in a simple ratio. */
function charges(rng: Rng) {
  const [a, b] = rng.pick([[3, 4], [4, 5], [5, 6], [2, 3], [7, 8], [9, 10]] as const);
  const all = b * rng.step(30_000, 90_000, 5000);
  const covered = (all * a) / b;
  const net = 5000 * Math.round((covered * (0.25 + 0.3 * rng.next())) / 5000);
  return { a, b, all, covered, net, insured: covered - net, uninsured: all - covered };
}

const secondTest = figureTemplate({
  id: 'A56.profit-on-turnover-saved',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const actual = rng.step(2_00_000, 6_00_000, 10_000);
    const saved = 10_000 * Math.round((actual * (0.3 + 0.4 * rng.next())) / 10_000);
    const answer = (saved * r) / 100;
    const spent = answer + rng.step(4000, 20_000, 1000);
    const short = rng.step(1_50_000, 5_00_000, 10_000);
    return {
      text: `After a fire ${pickTrader(rng)} rented a shed for ${rupees(spent)} so that work could go on. Turnover in the period was ${rupees(actual)}, and ${rupees(saved)} of it was made only because of the shed. Short sales were ${rupees(short)}. The rate of gross profit is ${r}%. By the test of the gross profit on turnover saved, what is the most that can be allowed for the shed?`,
      hints: ['Which turnover would have been lost without the shed?'],
      working: [{ title: 'Gross profit saved', text: `${rupees(saved)} × ${r}% = ${rupees(answer)}` }],
      explanation: `The shed kept ${rupees(saved)} of turnover, and so ${rupees(answer)} of gross profit. The insurer will not pay more than that to save it.`,
      answer,
      errors: [
        err((actual * r) / 100, 'Took the gross profit on all the turnover of the period.', `Only ${rupees(saved)} of it was due to the shed.`, true),
        err((short * r) / 100, 'Took the gross profit on the short sales.', 'That is the loss, which is claimed apart from the extra cost.'),
        err(spent, 'Gave the sum spent.', 'That is another of the three tests.'),
        err(((actual - saved) * r) / 100, 'Took the turnover that did not need the shed.', 'The test looks at the turnover the shed made possible.'),
        err((spent * r) / 100, 'Applied the rate to the sum spent.', 'It applies to turnover.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[2] as number) * (percents(q)[0] as number)) / 100,
});

const thirdTest = figureTemplate({
  id: 'A56.insured-share-of-the-extra-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const c = charges(rng);
    const spent = c.b * rng.step(2000, 9000, 500);
    const answer = (spent * c.a) / c.b;
    if (!whole(answer, c.insured, c.net) || spent > 60_000) return null;
    return {
      text: `${pickTrader(rng)} spent ${rupees(spent)} on extra running cost after a fire. A part of its standing charges is not insured. By the test of the insured share, how much of the extra cost can be allowed?`,
      tables: [money([['Net profit of last year', c.net], ['Standing charges insured', c.insured], ['Standing charges not insured', c.uninsured]])],
      hints: ['Net profit stands in both parts of the fraction.'],
      working: [
        { title: 'Covered', text: `${rupees(c.net)} + ${rupees(c.insured)} = ${rupees(c.covered)}` },
        { title: 'With all charges', text: `${rupees(c.covered)} + ${rupees(c.uninsured)} = ${rupees(c.all)}` },
        { title: 'Allowed', text: `${rupees(spent)} × ${rupees(c.covered)} ÷ ${rupees(c.all)} = ${rupees(answer)}` },
      ],
      explanation: 'The extra cost protects the charges that are not insured as well. The insurer pays only the share that serves what is insured.',
      answer,
      errors: [
        err((spent * c.insured) / (c.insured + c.uninsured), 'Compared the standing charges only.', 'Net profit is protected too, so it is added above and below the line.', true),
        err(spent, 'Allowed the whole sum.', 'A part of it protects charges that are not insured.'),
        err((spent * c.insured) / c.all, 'Left net profit out of the top line.', 'It is insured along with the charges.'),
        err((spent * c.uninsured) / c.all, 'Took the share that is not insured.', 'That is the part that is refused.'),
        err((spent * c.net) / c.covered, 'Took the share of net profit in the insured sum.', 'The test compares the insured sum with the whole.'),
      ],
    };
  },
  check: (q) => {
    const [n, i, u] = [val(q, 'Net profit of last year'), val(q, 'Standing charges insured'), val(q, 'Standing charges not insured')];
    return (amounts(q)[0] as number) * (1 - u / (n + i + u));
  },
});

const allowedCost = figureTemplate({
  id: 'A56.extra-cost-allowed',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = charges(rng);
    const r = rng.pick(RATES);
    const turnover = (c.covered * 100) / r;
    const spent = c.b * rng.step(2000, 9000, 500);
    const saved = rng.step(60_000, 2_50_000, 5000);
    const { tests, allowed } = costOfWorkingAllowed({ spent, saved, rate: r, netProfit: c.net, insuredCharges: c.insured, uninsuredCharges: c.uninsured });
    const saving = rng.step(2000, 6000, 500);
    if (!whole(allowed, turnover, c.net, c.insured, tests[1]) || spent > 60_000 || Math.abs(tests[1] - tests[2]) < 0.06 * allowed || saving > 0.4 * allowed || tests[1] > 1.6 * tests[2]) return null;
    const least = tests.indexOf(allowed);
    const names = ['the sum spent', 'the gross profit on the turnover saved', 'the insured share'];
    return {
      text: `To keep trading after a fire, ${pickTrader(rng)} spent ${rupees(spent)} on extra running cost. This saved turnover of ${rupees(saved)}. Insured standing charges fell by ${rupees(saving)}. How much of the extra running cost can be claimed?`,
      tables: [money([['Turnover of last year', turnover], ['Net profit of last year', c.net], ['Standing charges insured', c.insured], ['Standing charges not insured', c.uninsured]])],
      hints: ['There are three limits. The claim gets the least of them.'],
      working: [
        { title: 'Rate', text: `(${rupees(c.net)} + ${rupees(c.insured)}) ÷ ${rupees(turnover)} = ${r}%` },
        { title: 'Test 1', text: `Sum spent: ${rupees(tests[0])}` },
        { title: 'Test 2', text: `${rupees(saved)} × ${r}% = ${rupees(tests[1])}` },
        { title: 'Test 3', text: `${rupees(spent)} × ${rupees(c.covered)} ÷ ${rupees(c.all)} = ${rupees(tests[2])}` },
      ],
      explanation: `The least of the three is ${names[least]}, ${rupees(allowed)}. The saving in charges is a separate step of the claim.`,
      answer: allowed,
      errors: [
        err(spent, 'Allowed all that was spent.', 'Two more limits have to be tested.', true),
        err(least === 1 ? tests[2] : tests[1], `Stopped at ${names[least === 1 ? 2 : 1]}.`, 'The least of the three is allowed.'),
        err(allowed - saving, 'Deducted the saving in charges here.', 'It is deducted from the claim later, not from the extra cost.'),
        err((spent * c.insured) / (c.insured + c.uninsured), 'Left net profit out of the insured share.', 'Net profit is added above and below the line.'),
        err((tests[1] * c.a) / c.b, 'Took the insured share of the gross profit saved.', 'Each test stands alone.'),
      ],
    };
  },
  check: (q) => {
    const [spent = NaN, saved = NaN] = amounts(q);
    const [t, n, i, u] = [val(q, 'Turnover of last year'), val(q, 'Net profit of last year'), val(q, 'Standing charges insured'), val(q, 'Standing charges not insured')];
    return Math.min(spent, (saved * (n + i)) / t, (spent * (n + i)) / (n + i + u));
  },
});

// ---------------------------------------------------------------- c6: savings and the gross claim

const grossClaim = figureTemplate({
  id: 'A56.claim-before-average',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const short = rng.step(2_00_000, 6_00_000, 10_000);
    const lost = (short * r) / 100;
    const spent = rng.step(18_000, 50_000, 1000);
    const allowed = 500 * Math.round((spent * (0.6 + 0.25 * rng.next())) / 500);
    const [saving, other] = [rng.step(3000, 15_000, 500), rng.step(2000, 9000, 500)];
    const answer = lost + allowed - saving;
    if (other === saving || spent - allowed < 2000) return null;
    return {
      text: `${pickTrader(rng)} is claiming under a loss of profit policy. The rate of gross profit is ${r}%. From the figures below, what is the claim before the average clause is considered?`,
      tables: [money([['Short sales in the indemnity period', short], ['Extra running cost, as spent', spent], ['Extra running cost, as allowed by the three tests', allowed], ['Saving in insured standing charges', saving], ['Saving in standing charges not insured', other]])],
      hints: ['What did the business lose, what did it have to spend, and what did it save out of what is insured?'],
      working: [
        { title: 'Gross profit lost', text: `${rupees(short)} × ${r}% = ${rupees(lost)}` },
        { title: 'Claim', text: `${rupees(lost)} + ${rupees(allowed)} − ${rupees(saving)} = ${rupees(answer)}` },
      ],
      explanation: 'Extra cost is added as far as it is allowed. Savings are deducted only from the charges that the policy covers.',
      answer,
      errors: [
        err(answer - other, 'Deducted the saving in charges that are not insured.', 'The policy does not pay for those charges, so a saving in them is not the insurer’s.', true),
        err(answer + 2 * saving, 'Added the saving.', 'The insurer need not pay for charges that did not arise.'),
        err(answer - allowed + spent, 'Added all that was spent.', 'Only the sum allowed by the tests is added.'),
        err(answer - allowed, 'Left out the extra running cost.', 'It was spent to keep the loss down, so it is part of the claim.'),
        err(answer + saving, 'Left out the saving.', 'Charges that stopped are deducted.'),
      ],
    };
  },
  check: (q) => (val(q, 'Short sales in the indemnity period') * (percents(q)[0] as number)) / 100 + val(q, 'Extra running cost, as allowed by the three tests') - val(q, 'Saving in insured standing charges'),
});

const claimFromTests = figureTemplate({
  id: 'A56.claim-with-tests-and-savings',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const c = charges(rng);
    const r = rng.pick(RATES);
    const spent = c.b * rng.step(2000, 9000, 500);
    const saved = rng.step(60_000, 2_50_000, 5000);
    const short = rng.step(2_00_000, 6_00_000, 10_000);
    const saving = rng.step(3000, 12_000, 500);
    const { tests, allowed } = costOfWorkingAllowed({ spent, saved, rate: r, netProfit: c.net, insuredCharges: c.insured, uninsuredCharges: c.uninsured });
    const lost = (short * r) / 100;
    const answer = lost + allowed - saving;
    if (!whole(allowed, c.net, c.insured, tests[1]) || spent > 60_000 || spent - allowed < 3000 || Math.abs(tests[1] - tests[2]) < 1500) return null;
    return {
      text: `A fire cut the sales of ${pickTrader(rng)}. Short sales in the indemnity period were ${rupees(short)}. An extra ${rupees(spent)} was spent to keep the shop running, and this saved turnover of ${rupees(saved)}. Insured standing charges fell by ${rupees(saving)}. What is the claim before the average clause is considered?`,
      tables: [money([['Net profit of last year', c.net], ['Standing charges insured', c.insured], ['Standing charges not insured', c.uninsured]])],
      conventions: [`The rate of gross profit is ${r}%. The extra cost allowed is the least of three tests, worked on last year’s figures.`],
      hints: ['Test the extra cost first.'],
      working: [
        { title: 'Gross profit lost', text: `${rupees(short)} × ${r}% = ${rupees(lost)}` },
        { title: 'Extra cost', text: `Least of ${rupees(tests[0])}, ${rupees(tests[1])} and ${rupees(tests[2])}: ${rupees(allowed)}` },
        { title: 'Claim', text: `${rupees(lost)} + ${rupees(allowed)} − ${rupees(saving)} = ${rupees(answer)}` },
      ],
      explanation: `Of the ${rupees(spent)} spent, ${rupees(allowed)} passes all three tests.`,
      answer,
      errors: [
        err(lost + spent - saving, 'Added all the extra cost.', 'It has to pass three tests, and the least figure is allowed.', true),
        err(lost + Math.max(tests[1] < spent ? tests[1] : 0, tests[2]) - saving, 'Used the larger of the last two tests.', 'The least of the three is allowed.'),
        err(lost + allowed, 'Left out the saving in insured charges.', 'Charges that stopped are deducted.'),
        err(lost - saving, 'Left out the extra cost.', 'It was spent to keep the loss down.'),
        err(lost + allowed + saving, 'Added the saving.', 'It makes the claim smaller.'),
        err((short * r) / 100 - allowed - saving, 'Deducted the extra cost.', 'It is a cost of the fire and is added.'),
      ],
    };
  },
  check: (q) => {
    const [short = NaN, spent = NaN, saved = NaN, saving = NaN] = amounts(q);
    const r = noted(q, /profit is (\d+)%/) / 100;
    const [n, i, u] = [val(q, 'Net profit of last year'), val(q, 'Standing charges insured'), val(q, 'Standing charges not insured')];
    return short * r + Math.min(spent, saved * r, (spent * (n + i)) / (n + i + u)) - saving;
  },
});

// ---------------------------------------------------------------- c7: average

const insurable = figureTemplate({
  id: 'A56.sum-that-should-be-insured',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const t = rng.pick([5, 10, 15, 20]);
    const year = rng.step(12_00_000, 30_00_000, 50_000);
    const twelve = year + rng.step(50_000, 2_00_000, 10_000);
    const answer = (twelve * (100 + t) * r) / 10_000;
    const standard = 10_000 * Math.round((twelve * (0.3 + 0.15 * rng.next())) / 10_000);
    if (!whole(answer)) return null;
    return {
      text: `A fire took place at ${pickTrader(rng)} on 1 September 2026. The rate of gross profit is ${r}%, and turnover is to be raised by ${t}% for the upward trend. With which sum should the sum insured be compared, to see whether the average clause applies?`,
      tables: [money([['1 April 2025 to 31 March 2026', year], ['1 September 2025 to 31 August 2026', twelve], ['1 September 2025 to 31 December 2025, the months of the claim', standard]], ['Period', 'Turnover'])],
      hints: ['The cover should have been enough for a full year of gross profit, counted back from the fire.'],
      working: [
        { title: 'Annual turnover, adjusted', text: `${rupees(twelve)} × ${100 + t}% = ${rupees((twelve * (100 + t)) / 100)}` },
        { title: 'Gross profit on it', text: `× ${r}% = ${rupees(answer)}` },
      ],
      explanation: 'The clause looks at the twelve months just before the fire, adjusted for the trend.',
      answer,
      errors: [
        err((year * (100 + t) * r) / 10_000, 'Used the turnover of the last financial year.', 'Take the twelve months just before the fire.', true),
        err((twelve * r) / 100, 'Left out the trend.', `Turnover is to be raised by ${t}%.`),
        err((standard * (100 + t) * r) / 10_000, 'Used the turnover of the months of the claim.', 'The sum insured is for a whole year.'),
        err((year * r) / 100, 'Used the last financial year without the trend.', 'Both the period and the trend have to be put right.'),
        err((twelve * (100 + t) * (r + t)) / 10_000, 'Raised the rate of gross profit by the trend as well.', 'The trend is one of turnover.'),
      ],
    };
  },
  check: (q) => {
    const [r = NaN, t = NaN] = percents(q);
    return val(q, '1 September 2025 to 31 August 2026') * (1 + t / 100) * (r / 100);
  },
});

const PARTS = [[3, 5], [2, 3], [3, 4], [4, 5], [5, 8], [7, 10], [9, 10], [5, 6]] as const;

const netClaim = figureTemplate({
  id: 'A56.claim-after-average',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const [p, w] = rng.pick(PARTS);
    const enough = rng.next() < 0.3;
    const annual = w * rng.step(2_00_000, 6_00_000, 20_000);
    const full = (annual * r) / 100;
    const insured = enough ? full + rng.step(20_000, 80_000, 5000) : (full * p) / w;
    const gross = w * rng.step(8000, 26_000, 500);
    const answer = claimWithAverage(gross, full, insured);
    if (!whole(full, insured, answer) || annual > 30_00_000 || annual < 10_00_000 || gross > 0.7 * insured) return null;
    return {
      text: `Before average, the claim of ${pickTrader(rng)} for loss of profit is ${rupees(gross)}. The rate of gross profit is ${r}%, and the adjusted turnover of the twelve months before the fire is ${rupees(annual)}. The policy is for ${rupees(insured)}. How much will be paid?`,
      conventions: ['The policy has an average clause.'],
      hints: ['How much should have been insured?'],
      working: [
        { title: 'Should be insured', text: `${rupees(annual)} × ${r}% = ${rupees(full)}` },
        enough ? { title: 'Average', text: 'The sum insured is above that figure, so the clause does not cut the claim' } : { title: 'Claim', text: `${rupees(gross)} × ${rupees(insured)} ÷ ${rupees(full)} = ${rupees(answer)}` },
      ],
      explanation: enough ? `The cover was enough, so the whole ${rupees(gross)} is paid and no more.` : `The cover was only ${rupees(insured)} where ${rupees(full)} was needed, so the claim is cut in that ratio.`,
      answer,
      errors: enough
        ? [
            err((gross * full) / insured, 'Applied average the wrong way round.', 'The clause works only when too little is insured.', true),
            err(insured, 'Took the sum insured.', 'A claim cannot be more than the loss.'),
            err((gross * insured) / full, 'Raised the claim because more than enough was insured.', 'Insurance only makes good the loss.'),
            err(full, 'Took the gross profit of a year.', 'That is the sum to be compared with the policy.'),
            err(insured - gross, 'Took the cover that is left after the claim.', 'The question asks for the claim itself.'),
          ]
        : [
            err(gross, 'Left out the average clause.', 'The policy is for less than the gross profit of a year.', true),
            err(insured, 'Took the sum insured.', 'Average cuts the claim. It does not raise it to the policy.'),
            err(gross - (full - insured) > 0 ? gross - (full - insured) : (gross * r) / 100, gross - (full - insured) > 0 ? 'Deducted the sum not insured from the claim.' : 'Applied the rate of gross profit to the claim.', gross - (full - insured) > 0 ? 'The claim is cut in proportion.' : 'The claim is already in terms of gross profit.'),
            err((answer * insured) / full, 'Applied average twice.', 'The claim is cut once.'),
            err(gross - answer, 'Gave the part that is not paid.', 'The question asks for the sum paid.'),
          ],
    };
  },
  check: (q) => {
    const [gross = NaN, annual = NaN, insured = NaN] = amounts(q);
    return gross * Math.min(1, insured / ((annual * (percents(q)[0] as number)) / 100));
  },
});

const wholeClaim = figureTemplate({
  id: 'A56.claim-from-start-to-finish',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = rng.pick(RATES);
    const t = rng.pick([5, 10, 20]);
    const [p, w] = rng.pick(PARTS);
    const annual = rng.step(12_00_000, 30_00_000, 60_000);
    const full = (annual * (100 + t) * r) / 10_000;
    const insured = (full * p) / w;
    const last = rng.step(3_00_000, 9_00_000, 10_000);
    const actual = rng.step(80_000, 3_00_000, 5000);
    const short = (last * (100 + t)) / 100 - actual;
    const gross = (short * r) / 100;
    const answer = (gross * p) / w;
    if (!whole(full, insured, answer) || last > 0.5 * annual || short < 1_20_000 || insured % 100 !== 0) return null;
    return {
      text: `After a fire, turnover at ${pickTrader(rng)} was ${rupees(actual)} during the indemnity period. The policy for loss of profit is for ${rupees(insured)} and has an average clause. There was no extra running cost and no saving. What is the claim?`,
      tables: [money([['Same months of the year before', last], ['Twelve months up to the fire', annual]], ['Turnover', 'Amount'])],
      conventions: [`The rate of gross profit is ${r}%. Both figures of turnover are to be raised by ${t}% for the trend.`],
      hints: ['Find the profit lost, then the sum that should have been insured.'],
      working: [
        { title: 'Short sales', text: `${rupees(last)} × ${100 + t}% − ${rupees(actual)} = ${rupees(short)}` },
        { title: 'Gross profit lost', text: `${rupees(short)} × ${r}% = ${rupees(gross)}` },
        { title: 'Should be insured', text: `${rupees(annual)} × ${100 + t}% × ${r}% = ${rupees(full)}` },
        { title: 'Claim', text: `${rupees(gross)} × ${rupees(insured)} ÷ ${rupees(full)} = ${rupees(answer)}` },
      ],
      explanation: 'The trend raises both the loss and the sum that should have been insured. Average then cuts the claim.',
      answer,
      errors: [
        err(gross, 'Left out the average clause.', `The policy is for less than ${rupees(full)}.`, true),
        err(claimWithAverage(gross, (annual * r) / 100, insured), 'Did not raise the annual turnover for the trend.', 'The trend applies to both figures of turnover.'),
        err(((((last - actual) * r) / 100) * p) / w, 'Did not raise the turnover of the same months.', 'Without the fire it would have grown.'),
        err(claimWithAverage(((last - actual) * r) / 100, (annual * r) / 100, insured), 'Left the trend out altogether.', 'Both figures of turnover are to be raised.'),
        err((last * (100 + t) * r * p) / (10_000 * w), 'Did not deduct the turnover made after the fire.', 'The loss is on short sales only.'),
      ],
    };
  },
  check: (q) => {
    const [actual = NaN, insured = NaN] = amounts(q);
    const r = noted(q, /profit is (\d+)%/) / 100;
    const k = 1 + noted(q, /raised by (\d+)%/) / 100;
    const lost = (val(q, 'Same months of the year before') * k - actual) * r;
    return lost * Math.min(1, insured / (val(q, 'Twelve months up to the fire') * k * r));
  },
});

export const figureTemplates: Template[] = [
  rateOfProfit, shortSales, profitLost, secondTest,
  afterNetLoss, agreedChanges, trendFound, monthsThatCount, periodCut, thirdTest, grossClaim, insurable, netClaim,
  brokenQuarters, allowedCost, claimFromTests, wholeClaim,
].map(twoMarks);
