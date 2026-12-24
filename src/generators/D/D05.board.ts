/** D05 templates, second half: dashboards and their figures (c6), and the design of reports (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, PLAIN_1, classifyTemplate, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, sceneTemplate, statementsTemplate, sum, tidy, twoMarks, val,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c6 in words

const board = classifyTemplate({
  id: 'D05.which-dashboard',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    strategic: { label: 'Strategic dashboard', means: 'A strategic dashboard shows top management a few key figures against long-term goals.' },
    tactical: { label: 'Tactical dashboard', means: 'A tactical dashboard shows heads of departments, week by week or month by month, how plans are going.' },
    operational: { label: 'Operational dashboard', means: 'An operational dashboard shows staff what is happening now, so that they can act at once.' },
    analytical: { label: 'Analytical dashboard', means: 'An analytical dashboard lets analysts filter and dig into past data to find causes.' },
  },
  ask: 'Which kind of dashboard is this?',
  hints: ['Who looks at it, and over what stretch of time do they think?'],
  items: [
    item('Directors see return on capital and market share against the goals for 2030.', 'strategic', 'tactical', 'A few key figures are set against long-term goals.'),
    item('The board follows five figures over five years, among them customer loyalty and debt.', 'strategic', 'analytical', 'Top management watches the long run.'),
    item('The owners see once a quarter whether the plan for new countries is on course.', 'strategic', 'tactical', 'It serves the long-term direction.'),
    item('The marketing head compares three campaigns of this month with their budgets.', 'tactical', 'strategic', 'A department follows its plan for the month.'),
    item('The head of purchases checks every week how far each saving target has been reached.', 'tactical', 'operational', 'A department follows its targets by the week.'),
    item('Regional heads see the sales of the month against the plan for each district.', 'tactical', 'strategic', 'Plans of the middle level are followed.'),
    item('A screen in the call centre shows how many callers are waiting this minute.', 'operational', 'tactical', 'It shows the present, and staff can act at once.'),
    item('A light on the shop floor turns red when a machine stops.', 'operational', 'analytical', 'It shows what is happening now.'),
    item('The dispatch desk sees which trucks are standing in traffic.', 'operational', 'tactical', 'The desk can act at once.'),
    item('An analyst filters four years of returns by product, shop and reason, to find out why they rose.', 'analytical', 'strategic', 'Past data are dug into for a cause.'),
    item('A cost accountant clicks from total overhead down to single vouchers to find the source of a rise.', 'analytical', 'operational', 'The user digs from a total down to its parts.'),
    item('A team tries out how sick leave varies with age, shift and season.', 'analytical', 'tactical', 'The data are searched for patterns.'),
  ],
});

const BOARD: Fact[] = [
  fact('A dashboard brings the key figures for one purpose together on one screen.', 'A dashboard should hold every figure that the firm has.', 'Its use lies in the choice. A screen with everything shows nothing.'),
  fact('A figure on a dashboard needs a yardstick, such as a target or last year.', 'A figure on a dashboard speaks for itself, without a yardstick.', 'Nobody can tell whether sales of ₹ 42 lakh are good without something to set them against.'),
  fact('A dashboard has to be refreshed as often as its use requires.', 'Every dashboard has to be refreshed each second.', 'A shop floor needs the minute, and a board needs the quarter.'),
  fact('A dashboard should show the date and time of its figures.', 'The date of the figures on a dashboard is of no interest to its readers.', 'Old figures that look new lead to wrong action.'),
  fact('A green light can hide trouble when the target was set too low.', 'A green light proves that there is no trouble.', 'The light only compares the figure with the target. It does not judge the target.'),
  fact('Staff may work for the figure on the dashboard and forget the aim behind it.', 'A figure on a dashboard never changes the way people work.', 'If only the number of calls counts, calls get short and customers stay unhappy.'),
  fact('A dashboard shows that something has changed. The reason often has to be looked for elsewhere.', 'A dashboard explains by itself why a figure has changed.', 'A red light is where the question begins.'),
  fact('Financial and non-financial figures can stand on one dashboard.', 'A dashboard may hold financial figures only.', 'Late deliveries today may explain lower sales tomorrow.'),
];
const boardMix = statementsTemplate({ id: 'D05.statements-on-dashboards', conceptId: 'c6', difficulty: 'complex', about: 'dashboards', facts: BOARD, hints: ['Think of the dashboard of a car: few dials, each with a red zone.'] });
const boardTrue = factTemplate({ id: 'D05.true-of-dashboards', conceptId: 'c6', difficulty: 'easy', about: 'dashboards', facts: BOARD, hints: ['Think of the dashboard of a car.'] });

// ---------------------------------------------------------------- c6 in figures

const GOALS = [['new customers', ''], ['loans granted', ''], ['service visits', ''], ['policies sold', '']] as const;
const attained = figureTemplate({
  id: 'D05.target-reached-so-far',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const [what] = rng.pick(GOALS);
    const m = rng.pick([3, 4, 6, 8, 9]);
    const monthly = rng.step(40, 200, 5);
    const year = monthly * 12;
    const share = rng.pick([rng.int(76, 98), rng.int(76, 98), rng.int(102, 124)]);
    const plan = monthly * m;
    const done = (plan * share) / 100;
    if (!exact(done) || share === 100) return null;
    return {
      text: `The plan for the year is ${count(year)} ${what}, spread evenly over twelve months. After ${m} months, ${count(done)} have been reached. What percentage of the plan to date has been reached?`,
      hints: [`How many should have been reached after ${m} months?`],
      working: [
        { title: 'Plan to date', text: `${count(year)} × ${m}/12 = ${count(plan)}` },
        { title: 'Reached', text: `${count(done)} ÷ ${count(plan)} = ${toDecimals(share, 1)}%` },
      ],
      explanation: `After ${m} months ${count(plan)} were due, and ${count(done)} were reached. That is ${toDecimals(share, 1)}% of the plan to date.`,
      answer: share,
      errors: [
        err((done / year) * 100, 'Compared with the plan of the whole year.', `Only ${m} months have passed, so only a part of the plan was due.`, true),
        err((plan / done) * 100, 'Turned the fraction round.', 'What was reached goes above, and the plan below.'),
        err((m / 12) * 100, 'Gave the part of the year that has passed.', 'It says nothing about what was reached.'),
        err(Math.abs(share - 100), 'Gave the gap to the plan.', 'The question asks for the share reached.'),
        err(200 - share, 'Took the gap to the wrong side.', `${count(done)} is ${share > 100 ? 'more' : 'less'} than the plan to date.`),
      ],
    };
  },
  check: (q) => {
    const [year, m, done] = [/is ([\d,]+) /, /After (\d+) months/, /months, ([\d,]+) have/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    return (done * 1200) / (year * m);
  },
});

const RATES = [['share of bills paid late', 'late payments'], ['share of parts refused', 'refused parts'], ['share of calls not answered', 'unanswered calls'], ['share of seats left empty', 'empty seats']] as const;
const change = figureTemplate({
  id: 'D05.points-or-per-cent',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const [what, short] = rng.pick(RATES);
    const old = rng.pick([4, 5, 8, 10, 12, 16, 20, 25]);
    const by = rng.pick([-60, -50, -40, -25, -20, 20, 25, 50, 75]);
    const now = (old * (100 + by)) / 100;
    if (!exact(now, 1)) return null;
    const up = by > 0;
    const ans = Math.abs(by);
    return {
      text: `A dashboard shows that the ${what} went ${up ? 'up' : 'down'} from ${old}% last year to ${now}% this year. By how many per cent of its old value did the rate ${up ? 'rise' : 'fall'}?`,
      hints: ['The change is measured on the old rate.'],
      working: [
        { title: 'Change in points', text: `${up ? `${now} - ${old}` : `${old} - ${now}`} = ${tidy(Math.abs(now - old))} percentage points` },
        { title: 'On the old rate', text: `${tidy(Math.abs(now - old))} ÷ ${old} = ${toDecimals(ans, 1)}%` },
      ],
      explanation: `The rate of ${short} ${up ? 'rose' : 'fell'} by ${tidy(Math.abs(now - old))} percentage points, which is ${ans}% of the old rate. A page should say which of the two it means.`,
      answer: ans,
      errors: [
        err(Math.abs(now - old), 'Gave the change in percentage points.', 'That is the plain difference of the two rates. The question asks for it as a part of the old rate.', true),
        err((Math.abs(now - old) / now) * 100, 'Measured the change on the new rate.', 'The old rate is the starting point.'),
        err((now / old) * 100, 'Gave the new rate as a share of the old one.', 'The change is the difference from 100%.'),
        err((old / now) * 100, 'Gave the old rate as a share of the new one.', 'The change is wanted, and on the old rate.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [...q.prompt.text.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1])) as [number, number];
    return Math.abs(b / a - 1) * 100;
  },
});

const pace = figureTemplate({
  id: 'D05.pace-needed-to-reach-the-goal',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const m = rng.pick([4, 5, 6, 7, 8, 9]);
    const goal = rng.step(240, 960, 24);
    const done = m * rng.step(12, 60, 1);
    const left = goal - done;
    const need = left / (12 - m);
    const now = done / m;
    if (left <= 0 || !exact(need, 1) || !exact(now, 1) || need <= now * 1.1 || need > now * 4) return null;
    return {
      text: `A sales team wants to win ${count(goal)} customers in a year. After ${m} months it has won ${count(done)}. How many must it win in each month that is left, on average, to reach the goal?`,
      hints: ['How many are still to be won, and in how many months?'],
      working: [{ title: 'Still to be won', text: `${count(goal)} - ${count(done)} = ${count(left)}` }, { title: 'Months left', text: `12 - ${m} = ${12 - m}` }, { title: 'Pace needed', text: `${count(left)} ÷ ${12 - m} = ${toDecimals(need, 1)}` }],
      explanation: `So far the team has won ${toDecimals(now, 1)} a month. It needs ${toDecimals(need, 1)} a month from now on, and a dashboard that shows this tells more than the total.`,
      answer: need,
      errors: [
        err(goal / 12, 'Gave the average pace for the whole year.', 'The team is behind, so the rest of the year has to make up for it.', true),
        err(now, 'Gave the pace so far.', 'At this pace the goal would be missed.'),
        err(left / m, 'Divided by the months that have passed.', `${12 - m} months are left.`),
        err(left / 12, 'Divided by twelve months.', `Only ${12 - m} months are left.`),
        err(goal / (12 - m), 'Forgot the customers already won.', 'Only the rest has still to be won.'),
      ],
    };
  },
  check: (q) => {
    const [goal, m, done] = [/win ([\d,]+) customers/, /After (\d+) months/, /has won ([\d,]+)\./].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    return (goal - done) / (12 - m);
  },
});

const AREAS = [['Sales', 'Quality', 'Deliveries on time'], ['Profit', 'Customers', 'Training of staff'], ['Collections', 'Complaints settled', 'Safety']] as const;
const WEIGHTS = [[50, 30, 20], [60, 25, 15], [40, 40, 20], [70, 20, 10], [55, 25, 20]] as const;
const score = figureTemplate({
  id: 'D05.weighted-score-with-a-cap',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const names = rng.pick(AREAS);
    const w = rng.pick(WEIGHTS);
    const over = rng.int(0, 2);
    const target = [0, 1, 2].map(() => rng.step(100, 400, 50));
    const rate = [0, 1, 2].map((i) => (i === over ? rng.step(125, 160, 5) : rng.step(60, 96, 2)));
    const actual = target.map((t, i) => (t * (rate[i] as number)) / 100);
    if (actual.some((a) => !exact(a))) return null;
    const used = rate.map((r) => Math.min(r, 120));
    const dot = (xs: readonly number[]) => sum(xs.map((x, i) => x * (w[i] as number))) / 100;
    const ans = dot(used);
    return {
      text: 'A dashboard joins three figures into one score. Each figure counts as actual ÷ target, but with no more than 120%, so that one great success cannot hide a failure. What is the score?',
      tables: [table(['Area', 'Weight', 'Target', 'Actual'], names.map((x, i) => [x, `${w[i]}%`, count(target[i] as number), count(actual[i] as number)]))],
      hints: ['Work out actual ÷ target for each area first.', 'Which area goes beyond the limit?'],
      working: [
        ...names.map((x, i) => ({ title: x, text: `${count(actual[i] as number)} ÷ ${count(target[i] as number)} = ${rate[i]}%${i === over ? ', counted as 120%' : ''}` })),
        { title: 'Score', text: `${used.map((u, i) => `${u}% × ${w[i]}%`).join(' + ')} = ${toDecimals(ans, 1)}%` },
      ],
      explanation: `With ${names[over]} held at 120%, the score is ${toDecimals(ans, 1)}%. The two areas below target pull it down as they should.`,
      answer: ans,
      errors: [
        err(dot(rate), `Counted ${names[over]} in full.`, 'No area may count for more than 120%.', true),
        err(sum(used) / 3, 'Took the plain average.', 'The areas have different weights.'),
        err((sum(actual) / sum(target)) * 100, 'Added up targets and actuals of the three areas.', 'They are measured in different things and cannot be added.'),
        err(dot(rate.map((r) => Math.min(r, 100))), 'Held the areas at 100%.', 'The limit is 120%.'),
        err(dot(used) - ((used[over] as number) * (w[over] as number)) / 100, `Left ${names[over]} out.`, 'It counts as 120%.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.min(1.2, val(q, r[0] as string, 3) / val(q, r[0] as string, 2)) * val(q, r[0] as string, 1))),
});

interface Kpi { name: string; unit: string; more: boolean; target: number; near: number }
const KPIS: Kpi[] = [
  { name: 'Deliveries on time', unit: '%', more: true, target: 95, near: 5 }, { name: 'Machine hours used', unit: '%', more: true, target: 85, near: 5 }, { name: 'Calls answered', unit: '%', more: true, target: 90, near: 5 }, { name: 'Bills collected on time', unit: '%', more: true, target: 80, near: 5 },
  { name: 'Parts refused', unit: '%', more: false, target: 2, near: 1 }, { name: 'Days to pay a claim', unit: ' days', more: false, target: 12, near: 3 }, { name: 'Staff leaving in a year', unit: '%', more: false, target: 10, near: 3 }, { name: 'Complaints for each 1,000 bills', unit: '', more: false, target: 6, near: 2 },
];
type Light = 'Green' | 'Amber' | 'Red';
const lightOf = (k: Kpi, x: number): Light => {
  const miss = k.more ? k.target - x : x - k.target;
  return miss <= 0 ? 'Green' : miss <= k.near ? 'Amber' : 'Red';
};
const lights = computedTextTemplate({
  id: 'D05.which-figure-turns-red',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const ks = rng.shuffle(KPIS).slice(0, 4);
    if (new Set(ks.map((k) => k.more)).size < 2) return null;
    const kinds = rng.shuffle<Light>(['Red', 'Amber', 'Green', 'Green']);
    const xs = ks.map((k, i) => {
      const s = k.more ? -1 : 1;
      const kind = kinds[i] as Light;
      return kind === 'Red' ? k.target + s * (k.near + rng.int(1, 3)) : kind === 'Amber' ? k.target + s * rng.int(1, k.near) : Math.max(1, k.target - s * rng.int(1, 4));
    });
    if (ks.some((k, i) => lightOf(k, xs[i] as number) !== kinds[i])) return null;
    const say = (x: number, k: Kpi) => `${x}${k.unit}`;
    const red = kinds.indexOf('Red');
    const goodDown = ks.findIndex((k, i) => !k.more && kinds[i] === 'Green');
    const amber = kinds.indexOf('Amber');
    const why = (i: number) => {
      const k = ks[i] as Kpi;
      const x = xs[i] as number;
      return kinds[i] === 'Green' ? `Here ${k.more ? 'more' : 'less'} is better, and ${say(x, k)} is on the good side of ${say(k.target, k)}.` : `The figure misses its target by ${Math.abs(x - k.target)}, which is within the limit of ${k.near}. That is amber.`;
    };
    const key = goodDown >= 0 ? goodDown : amber;
    return {
      text: 'A figure on this dashboard is green if it meets its target. It is amber if it misses the target by no more than the limit shown, and red if it misses by more. Which figure is red?',
      tables: [table(['Figure', 'Target', 'Limit for amber', 'Actual'], ks.map((k, i) => [k.name, `${k.more ? 'at least' : 'at most'} ${say(k.target, k)}`, String(k.near), say(xs[i] as number, k)]))],
      hints: ['Is more better, or less?', 'By how much does each figure miss its target?'],
      working: ks.map((k, i) => ({ title: k.name, text: `${kinds[i] === 'Green' ? 'meets its target' : `misses it by ${Math.abs((xs[i] as number) - k.target)}, limit ${k.near}`}: ${(kinds[i] as string).toLowerCase()}` })),
      explanation: `${(ks[red] as Kpi).name} misses its target by ${Math.abs((xs[red] as number) - (ks[red] as Kpi).target)}, and the limit for amber is ${(ks[red] as Kpi).near}.`,
      correct: (ks[red] as Kpi).name,
      errors: [0, 1, 2, 3].filter((i) => i !== red).map((i) => err((ks[i] as Kpi).name, kinds[i] === 'Green' ? 'Took a figure that meets its target.' : 'Took a figure that misses its target only a little.', why(i), i === key ? true : undefined)),
    };
  },
  check: (q) => {
    const bad = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => {
      const [t, near, x] = r.slice(1).map((c) => Number(/\d+/.exec(c)?.[0])) as [number, number, number];
      return (/least/.test(r[1] ?? '') ? t - x : x - t) > near;
    });
    return bad.length === 1 ? (bad[0]?.[0] ?? '') : '';
  },
});

// ---------------------------------------------------------------- c7

const REPORT: Fact[] = [
  fact('A good report leads the reader from the question to the finding and to what should be done.', 'A good report lists all figures and leaves it to the reader to find the point.', 'Figures without a thread are soon laid aside.'),
  fact('A heading that states the finding helps more than one that only names the subject.', 'A heading should not give away the finding.', '“Late payments doubled in the north” tells more than “Payments by region”.'),
  fact('A figure needs its context, such as last year or the plan.', 'Context only distracts from a figure.', 'Without it nobody can tell whether 12% is good or bad.'),
  fact('One style for colours, type and names makes a report easier to read.', 'Each page of a report should have a style of its own, to keep the reader awake.', 'If blue is sales on one page and costs on the next, the reader goes wrong.'),
  fact('Gaps and odd values should be dealt with before the story is written.', 'Gaps and odd values can be looked at after the report has been sent.', 'A story built on a slip of typing falls to pieces.'),
  fact('A report should name the source and the period of its data.', 'The source of the data is the business of the writer alone.', 'The reader has to be able to judge and check the figures.'),
  fact('What a report leaves out for good reason should be mentioned if it could change the reader’s view.', 'What a report leaves out need never be mentioned.', 'A growth of 20% looks different if a branch that closed was left out.'),
];
const report = factTemplate({ id: 'D05.true-of-report-design', conceptId: 'c7', difficulty: 'easy', about: 'the design of reports', facts: REPORT, hints: ['What would you want from a report if you had ten minutes?'] });

const TELL: Scene[] = [
  {
    stem: 'Sales rose by 4%, and prices by 7%. A report for the owners needs one honest heading. Which one is best?',
    correct: '“Sales up 4%, but all of it, and more, came from higher prices”',
    wrong: [
      err('“Another record year: sales reach a new height once again”', 'Chose praise over the finding.', 'The quantity sold has fallen, and the heading hides it.', true),
      err('“Sales and prices in 2026: an overview of the main figures”', 'Named the subject only.', 'The owners would not learn what happened.'),
      err('“The firm is about to fail, as customers are running away”', 'Went far beyond the figures.', 'A fall of about 3% in quantity does not prove this.'),
    ],
    why: 'With prices up by 7% and sales by 4%, the quantity sold fell by about 3%. The heading should not hide it.',
  },
  {
    stem: 'A report shows that a new packing machine saved ₹ 6 lakh. The writer knows that ₹ 2 lakh of it came from a fall in the price of paper. What is right?',
    correct: 'Give both parts, and credit the machine with ₹ 4 lakh',
    wrong: [
      err('Give ₹ 6 lakh, since the total is not false', 'Let the reader draw a wrong conclusion.', 'The reader would credit the machine with all of it.', true),
      err('Leave the machine out, since the matter is not clear', 'Gave up too soon.', 'The two parts are known and can be told.'),
      err('Give ₹ 8 lakh, since both effects are good ones', 'Added a part to its own total.', 'The ₹ 2 lakh is already in the ₹ 6 lakh.'),
    ],
    why: 'A true total can still mislead. The reader needs to know what caused which part.',
  },
  {
    stem: 'A page for the finance head shows 14 charts of equal size. The one that matters, overdue debts, stands at the bottom right. What helps most?',
    correct: 'Put overdue debts first, and move the rest to a second page',
    wrong: [
      err('Give each of the 14 charts a bright colour of its own', 'Made all of them shout.', 'If everything stands out, nothing does.', true),
      err('Make all 14 charts smaller, so that more will fit in', 'Went the wrong way.', 'They would be harder to read, and the main one would still be hidden.'),
      err('Print the page on better paper, as it is for the head', 'Changed what does not matter.', 'Paper does not show which chart is the main one.'),
    ],
    why: 'Place, size and order tell the reader what matters.',
  },
  {
    stem: 'A report says, “Region East is best, with sales of ₹ 90 lakh.” East has 30 shops, and West has 12 shops with ₹ 48 lakh. What is missing?',
    correct: 'Sales for each shop, by which West is ahead',
    wrong: [
      err('Nothing, since ₹ 90 lakh is more than ₹ 48 lakh', 'Compared totals of unequal regions.', 'East has far more shops.', true),
      err('Sales for each shop, by which East is still ahead', 'Did not work it out.', 'East: 90 ÷ 30 = ₹ 3 lakh. West: 48 ÷ 12 = ₹ 4 lakh.'),
      err('The total of both regions, which is ₹ 138 lakh', 'Added the regions.', 'A total does not show which region does better.'),
    ],
    why: 'East sells ₹ 3 lakh a shop and West ₹ 4 lakh. A fair comparison needs the same base.',
  },
  {
    stem: 'A report compares June 2026, with 30 days of trade, with June 2025, when shops were shut for 10 days by floods. It says, “Sales up 45%.” What should be added?',
    correct: 'A note on the floods, and sales for each day of trade',
    wrong: [
      err('Nothing, since both months are June', 'Took equal names for equal conditions.', 'One of the two had 20 days of trade and the other 30.', true),
      err('A forecast that July will be up by 45% too', 'Carried a one-time effect forward.', 'July 2025 had no flood.'),
      err('A larger chart, since the growth is large', 'Made the wrong impression stronger.', 'The growth is mostly due to the lost days.'),
    ],
    why: 'With 50% more days of trade, sales up by 45% mean slightly less for each day than before.',
  },
  {
    stem: 'A writer wants to tell the story of falling waste. Which plan makes the best thread?',
    correct: 'Waste was high; the cause was found; the change was made; waste fell',
    wrong: [
      err('Waste by day, by shift, by machine, by worker and by type of cloth', 'Made a list and no story.', 'The reader sees many cuts and no thread.', true),
      err('The change was made; waste was high; the cause was found', 'Told the events in a mixed order.', 'The reader cannot see why the change was made.'),
      err('Waste fell, and it fell more than anywhere else in the world', 'Claimed what the data do not show.', 'Nothing is known about the rest of the world.'),
    ],
    why: 'A story gives the situation, the problem, the action and the result, so that the reader sees how one led to the other.',
  },
  {
    stem: 'A report is meant for the press. It was first written for the staff, with cost by worker and names of customers. What must be done before it goes out?',
    correct: 'Take out what outsiders must not see, and explain inside terms',
    wrong: [
      err('Nothing, since the staff have already checked the figures', 'Took correct for fit to publish.', 'Correct figures may still be private.', true),
      err('Add more names of customers, to make it more lively', 'Added private facts.', 'Customers did not agree to be named.'),
      err('Shorten each number to one digit, to keep it simple', 'Spoilt the figures.', 'Rounding does not protect private facts.'),
    ],
    why: 'New readers need another version. Private facts go, and terms used only inside the firm are explained.',
  },
  {
    stem: 'A chart in a report has no unit, no date and no source, but it is beautiful. A reader asks, “What does 38 mean?” What is the lesson?',
    correct: 'A chart needs its unit, period and source to be read at all',
    wrong: [
      err('Readers should know the units without being told', 'Blamed the reader.', '38 could be lakhs, days or per cent.', true),
      err('Beauty matters more than what the figures mean', 'Put the look first.', 'A chart is there to be understood.'),
      err('Figures should be left out of charts altogether', 'Drew the wrong lesson.', 'The figure is not the trouble. Its label is missing.'),
    ],
    why: 'Labels are a small part of the work, and nothing can be read without them.',
  },
];
const tell = sceneTemplate({ id: 'D05.how-to-tell-it-fairly', conceptId: 'c7', difficulty: 'complex', scenes: TELL, hints: ['What would the reader believe after reading only this?'] });

export const boardTemplates: Template[] = [board, boardTrue, boardMix, attained, change, pace, score, lights, report, tell].map((t) => twoMarks(t as Template) as Template);
