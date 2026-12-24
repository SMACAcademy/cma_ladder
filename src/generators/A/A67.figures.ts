/**
 * A67 figure templates: cost of options by intrinsic and by fair value, its spread over the vesting period with lapses, graded
 * vesting, exercise, expiry, and purchase schemes. Each `check` works the figure again from the printed question.
 */
import { exerciseEntry, gradedCharges, purchaseScheme, spreadOptionCost } from '@/engine/accounting/employeeOptions';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { table } from '@/content/rich';
import { RUPEES, amounts, err, figureTemplate, grab, money, rupees, val } from '../C/costing.shared';
import { nos, pickCompany, twoMarks, whole } from './company.shared';

export const FAIR = 'The company measures its options at fair value on the grant date.';
export const EVEN = 'The cost is spread evenly over the vesting period. At each year end the cost to date is worked on the number of options then expected to vest.';
const P = { market: 'Market price on the grant date', exercise: 'Exercise price', fair: 'Fair value of an option on the grant date', later: 'Market price at the end of the first year' } as const;

// ---------------------------------------------------------------- c2: value of an option

const intrinsic = figureTemplate({
  id: 'A67.cost-by-intrinsic-value',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const exercise = 5 * rng.int(10, 40);
    const gap = 5 * rng.int(4, 16);
    const fair = gap + rng.int(4, 18);
    const later = exercise + gap + 5 * rng.int(2, 8);
    const n = 200 * rng.int(10, 60);
    return {
      text: `${pickCompany(rng)} is not bound by Ind AS and has chosen the intrinsic value for its options. It grants ${nos(n)} options to its employees, one share for each. All of them are expected to vest. What is the cost of the grant to be spread over the vesting period?`,
      tables: [money([[P.market, exercise + gap], [P.later, later], [P.exercise, exercise], [P.fair, fair]], ['Particulars', 'For each share or option'])],
      hints: ['What would an employee gain by using the option on the day of the grant?'],
      working: [
        { title: 'Intrinsic value', text: `${rupees(exercise + gap)} − ${rupees(exercise)} = ${rupees(gap)}` },
        { title: 'Cost', text: `${nos(n)} × ${rupees(gap)} = ${rupees(n * gap)}` },
      ],
      explanation: 'The intrinsic value is the market price less the exercise price, both on the grant date. Later changes in the price do not matter.',
      answer: n * gap,
      errors: [
        err(n * fair, 'Used the fair value.', 'It is a different basis, and this company has chosen the other one.', true),
        err(n * (later - exercise), 'Used the market price at the end of the year.', 'The value is fixed on the grant date.'),
        err(n * (exercise + gap), 'Used the full market price.', 'The employee still has to pay the exercise price.'),
        err(n * exercise, 'Used the exercise price.', 'That is what the employee pays.'),
        err(n * (fair - gap), 'Took the part of the fair value above the intrinsic value.', 'The intrinsic value is the gain on the day of the grant, not what fair value adds to it.'),
      ],
    };
  },
  check: (q) => grab(q, /grants ([\d,]+) options/) * (val(q, P.market) - val(q, P.exercise)),
});

const twoBases = figureTemplate({
  id: 'A67.profit-under-the-two-values',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([2, 3, 4]);
    const exercise = 5 * rng.int(10, 30);
    const gap = years * rng.int(6, 20);
    const time = years * rng.int(2, 7);
    const n = 100 * rng.int(40, 200);
    const lost = 100 * rng.int(3, 20);
    const answer = ((n - lost) * time) / years;
    if (gap === time) return null;
    return {
      text: `${pickCompany(rng)} is not bound by Ind AS. It grants ${nos(n)} options that vest after ${years} years, and expects ${nos(lost)} of them to lapse before that. It has measured them at intrinsic value. By how much would its profit of the first year be lower if it had used fair value?`,
      tables: [money([[P.market, exercise + gap], [P.exercise, exercise], [P.fair, gap + time]], ['Particulars', 'For each share or option'])],
      conventions: [EVEN, 'Leave out tax.'],
      hints: ['By how much do the two values of one option differ?'],
      working: [
        { title: 'Intrinsic value', text: `${rupees(exercise + gap)} − ${rupees(exercise)} = ${rupees(gap)}` },
        { title: 'Fair value above it', text: `${rupees(gap + time)} − ${rupees(gap)} = ${rupees(time)}` },
        { title: 'First year', text: `${nos(n - lost)} × ${rupees(time)} ÷ ${years} = ${rupees(answer)}` },
      ],
      explanation: 'Fair value counts the chance that the share price will rise further before the option is used. So it is higher than the intrinsic value, and so is the cost.',
      answer,
      errors: [
        err((n * time) / years, 'Counted the options that are expected to lapse.', 'Only options expected to vest are a cost.', true),
        err((n - lost) * time, 'Took the whole difference into one year.', `The cost is spread over ${years} years.`),
        err(((n - lost) * (gap + time)) / years, 'Took the full cost at fair value.', 'The cost at intrinsic value has been charged already.'),
        err(((n - lost) * gap) / years, 'Took the cost at intrinsic value.', 'The question asks for the difference between the two.'),
        err((lost * time) / years, 'Counted the options that are expected to lapse, and only these.', 'They are the ones that cost nothing.'),
        err(((n - lost) * time) / (years + 1), 'Spread the cost over one year too many.', `The options vest after ${years} years.`),
        err(((n - 2 * lost) * time) / years, 'Deducted the expected lapses twice.', `${nos(lost)} is the number for the whole vesting period.`),
      ],
    };
  },
  check: (q) => {
    const extra = val(q, P.fair) - (val(q, P.market) - val(q, P.exercise));
    return ((grab(q, /grants ([\d,]+) options/) - grab(q, /expects ([\d,]+) of them/)) * extra) / grab(q, /after (\d) years/);
  },
});

// ---------------------------------------------------------------- c3 and c4: spreading and lapses

const perYear = figureTemplate({
  id: 'A67.yearly-cost-without-changes',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([2, 3, 4, 5]);
    const people = 10 * rng.int(5, 40);
    const each = 20 * rng.int(2, 15);
    const value = years * rng.int(5, 25);
    const exercise = 10 * rng.int(6, 30);
    const answer = (people * each * value) / years;
    if (value === exercise) return null;
    return {
      text: `${pickCompany(rng)} grants ${each} options to each of its ${people} managers. The options vest after ${years} years of service, and nobody is expected to leave. The fair value of an option on the grant date is ${rupees(value)}, and the exercise price is ${rupees(exercise)}. What is the employee cost of each year?`,
      conventions: [FAIR],
      hints: ['Over which time do the managers earn their options?'],
      working: [
        { title: 'Total cost', text: `${people} × ${each} × ${rupees(value)} = ${rupees(answer * years)}` },
        { title: 'Each year', text: `${rupees(answer * years)} ÷ ${years} = ${rupees(answer)}` },
      ],
      explanation: 'The managers pay for the options with their work in the vesting period. So the cost belongs to these years.',
      answer,
      errors: [
        err(answer * years, 'Charged the whole cost in one year.', `It is earned over ${years} years.`, true),
        err((people * each * exercise) / years, 'Used the exercise price.', 'That is what a manager pays, not the value of the option.'),
        err((people * each * value) / (years + 1), 'Spread the cost over one year too many.', `The options vest after ${years} years.`),
        err((people * each * (exercise + value)) / years, 'Added the exercise price to the value.', 'The cost is the value of the option alone.'),
        ...(value < exercise ? [err((people * each * (exercise - value)) / years, 'Took the exercise price less the value.', 'The fair value is the cost of an option as it stands.')] : []),
      ],
    };
  },
  check: (q) => (grab(q, /grants ([\d,]+) options/) * grab(q, /each of its (\d+) managers/) * (amounts(q)[0] as number)) / grab(q, /after (\d) years/),
});

/** Grants within the year to 31 March 2025 that vest on 31 March 2027: months of this year, and months in all. */
const STARTS = [
  { on: '1 July 2024', months: 9, all: 33 },
  { on: '1 October 2024', months: 6, all: 30 },
  { on: '1 January 2025', months: 3, all: 27 },
] as const;
const midYear = figureTemplate({
  id: 'A67.first-year-cost-of-a-grant-within-the-year',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { on, months, all } = rng.pick(STARTS);
    const lost = 20 * all * rng.int(1, 3);
    const n = 20 * all * rng.int(8, 24);
    const value = rng.int(15, 60);
    const part = (options: number, m: number, of: number) => (options * value * m) / of;
    const answer = part(n - lost, months, all);
    return {
      text: `On ${on} ${pickCompany(rng)} grants ${nos(n)} options to its staff. They vest on 31 March 2027 for those who are still in service. The fair value of an option on the grant date is ${rupees(value)}. The company expects ${nos(lost)} of the options to lapse before they vest. What is the employee cost of the year ended 31 March 2025?`,
      conventions: [FAIR, 'The cost is spread evenly over the months of the vesting period.'],
      hints: ['How many months are there from the grant to the vesting date?', 'How many of them fall into this year?'],
      working: [
        { title: 'Cost of the grant', text: `(${nos(n)} − ${nos(lost)}) × ${rupees(value)} = ${rupees((n - lost) * value)}` },
        { title: 'Months', text: `${months} of ${all}` },
        { title: 'This year', text: `${rupees((n - lost) * value)} × ${months} ÷ ${all} = ${rupees(answer)}` },
      ],
      explanation: `The staff began to earn the options on ${on}. By 31 March 2025 they had worked ${months} of the ${all} months.`,
      answer,
      errors: [
        err(part(n - lost, 12, all), 'Charged a full year.', `Only ${months} months of this year come after the grant.`, true),
        err(part(n - lost, months, 36), 'Counted the vesting period from the start of the year.', `It runs from the grant date, which makes ${all} months.`),
        err(part(n - lost, 1, 3), 'Shared the cost equally between three years.', `The first of them has only ${months} months of the vesting period.`),
        err(part(n, months, all), 'Counted the options that are expected to lapse.', 'Only options expected to vest are a cost.'),
        err(part(n - 2 * lost, months, all), 'Deducted the expected lapses twice.', `${nos(lost)} is the number for the whole vesting period.`),
      ],
    };
  },
  check: (q) => {
    const start = STARTS.find((s) => q.prompt.text.includes(s.on))!;
    return ((grab(q, /grants ([\d,]+) options/) - grab(q, /expects ([\d,]+) of the/)) * (amounts(q)[0] as number) * start.months) / start.all;
  },
});

/** A grant to `people`, `each` options, three years; how many left and are expected to leave as seen at each year end. */
function pickGrant(rng: Rng) {
  const people = 20 * rng.int(6, 25);
  const each = 10 * rng.int(2, 12);
  const value = 3 * rng.int(6, 30);
  const left = [rng.int(4, 12), rng.int(3, 12), rng.int(2, 12)] as const;
  const more = [rng.int(8, 24), rng.int(3, 14)] as const;
  const stay = [people - left[0] - more[0], people - left[0] - left[1] - more[1], people - left[0] - left[1] - left[2]] as const;
  const cost = spreadOptionCost(value, 3, stay.map((x) => x * each));
  return { people, each, value, left, more, stay, cost };
}
const grantText = (company: string, g: { people: number; each: number; value: number }) =>
  `On 1 April 2023 ${company} grants ${g.each} options to each of its ${g.people} employees. The options vest on 31 March 2026 for those who are still in service. The fair value of an option on the grant date is ${rupees(g.value)}.`;

const firstYear = figureTemplate({
  id: 'A67.first-year-cost-with-expected-lapses',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGrant(rng);
    const c = g.cost[0]!.charge;
    return {
      text: `${grantText(pickCompany(rng), g)} In the first year ${g.left[0]} employees leave, and ${g.more[0]} more are expected to leave before the options vest. What is the employee cost of the year ended 31 March 2024?`,
      conventions: [FAIR, EVEN],
      hints: ['How many employees are expected to get their options in the end?'],
      working: [
        { title: 'Expected to stay', text: `${g.people} − ${g.left[0]} − ${g.more[0]} = ${g.stay[0]}` },
        { title: 'Cost of the grant', text: `${g.stay[0]} × ${g.each} × ${rupees(g.value)} = ${rupees(c * 3)}` },
        { title: 'First of three years', text: rupees(c) },
      ],
      explanation: 'The cost is on the options expected to vest. Those who have left and those who will leave get none.',
      answer: c,
      errors: [
        err(((g.people - g.left[0]) * g.each * g.value) / 3, 'Left out those who are expected to leave.', 'Their options will not vest.', true),
        err((g.people * g.each * g.value) / 3, 'Counted every employee.', 'Options of those who leave lapse.'),
        err(c * 3, 'Charged the cost of all three years.', 'One of the three years has passed.'),
        err(((g.people - g.left[0] - 3 * g.more[0]) * g.each * g.value) / 3, 'Deducted the expected leavers three times.', 'The number given is for the rest of the vesting period, not for each year.'),
        err(((g.people - g.more[0]) * g.each * g.value) / 3, 'Left out those who have left.', 'Their options have lapsed.'),
        err((g.stay[0] * g.each * g.value) / 2, 'Spread the cost over two years.', 'From 1 April 2023 to 31 March 2026 there are three.'),
      ],
    };
  },
  check: (q) => {
    const people = grab(q, /each of its (\d+) employees/) - grab(q, /year (\d+) employees leave/) - grab(q, /and (\d+) more are/);
    return (people * grab(q, /grants (\d+) options/) * (amounts(q)[0] as number)) / 3;
  },
});

const secondYear = figureTemplate({
  id: 'A67.second-year-cost-after-a-new-estimate',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGrant(rng);
    const [a, b] = [g.cost[0]!, g.cost[1]!];
    if (g.stay[0] === g.stay[1]) return null;
    return {
      text: `${grantText(pickCompany(rng), g)} The cost of the year ended 31 March 2024 was ${rupees(a.charge)}, as ${g.stay[0]} employees were expected to stay to the end. On 31 March 2025 the company expects ${g.stay[1]} employees to stay to the end. What is the employee cost of the year ended 31 March 2025?`,
      conventions: [FAIR, EVEN],
      hints: ['Work the cost to date for two years on the new number.', 'Then take off what has been charged.'],
      working: [
        { title: 'Cost to date', text: `${g.stay[1]} × ${g.each} × ${rupees(g.value)} × 2 ÷ 3 = ${rupees(b.cumulative)}` },
        { title: 'Charged before', text: rupees(a.charge) },
        { title: 'This year', text: `${rupees(b.cumulative)} − ${rupees(a.charge)} = ${rupees(b.charge)}` },
      ],
      explanation: 'The change in the number is put right in the year in which the company learns of it. The first year is not opened again.',
      answer: b.charge,
      errors: [
        err(b.cumulative / 2, 'Took one third of the new total cost.', 'The first year was charged on another number. The difference belongs to this year.', true),
        err(b.cumulative, 'Did not take off the cost of the first year.', 'It has been charged already.'),
        err(a.charge, 'Charged the same sum as in the first year.', 'The expected number has changed.'),
        err((b.cumulative * 3) / 2 - a.charge, 'Took the cost of all three years.', 'Two of the three years have passed.'),
        err(((g.cost[1]!.cumulative * 3) / 2 - a.charge) / 2, 'Spread the rest of the cost over the two years left.', 'The cost to date has to be right at the end of each year, so the first year is made good at once.'),
      ],
    };
  },
  check: (q) => {
    const [value = NaN, first = NaN] = amounts(q);
    return (grab(q, /company expects (\d+) employees/) * grab(q, /grants (\d+) options/) * value * 2) / 3 - first;
  },
});

const lastYear = figureTemplate({
  id: 'A67.last-year-cost-with-actual-numbers',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGrant(rng);
    const [, b, c] = g.cost as [(typeof g.cost)[0], (typeof g.cost)[0], (typeof g.cost)[0]];
    if (g.stay[1] === g.stay[2] || c.charge <= 0) return null;
    const t = (x: number) => String(x);
    return {
      text: `${grantText(pickCompany(rng), g)} The table shows how many employees left, and how many more were expected to leave before the vesting date. What is the employee cost of the year ended 31 March 2026?`,
      tables: [table(['Year ended', 'Left in the year', 'Expected to leave later'], [['31 March 2024', t(g.left[0]), t(g.more[0])], ['31 March 2025', t(g.left[1]), t(g.more[1])], ['31 March 2026', t(g.left[2]), 'None']])],
      conventions: [FAIR, EVEN],
      hints: ['The total cost is on the options that did vest.', 'What had been charged by 31 March 2025?'],
      working: [
        { title: 'Total cost', text: `(${g.people} − ${g.left[0]} − ${g.left[1]} − ${g.left[2]}) × ${g.each} × ${rupees(g.value)} = ${rupees(c.cumulative)}` },
        { title: 'Charged by 31 March 2025', text: `(${g.people} − ${g.left[0]} − ${g.left[1]} − ${g.more[1]}) × ${g.each} × ${rupees(g.value)} × 2 ÷ 3 = ${rupees(b.cumulative)}` },
        { title: 'Last year', text: `${rupees(c.cumulative)} − ${rupees(b.cumulative)} = ${rupees(c.charge)}` },
      ],
      explanation: 'In the last year the estimate gives way to the true number, so the total cost equals the options that vested at their grant-date value.',
      answer: c.charge,
      errors: [
        err(c.cumulative / 3, 'Took one third of the total cost.', 'The earlier years were charged on other numbers. The last year puts that right.', true),
        err((g.stay[1] * g.each * g.value) / 3, 'Kept to the number expected a year before.', `${g.stay[2]} employees stayed to the end, not ${g.stay[1]}.`),
        err(c.cumulative - (g.stay[0] * g.each * g.value * 2) / 3, 'Used the first estimate for the cost of the first two years.', 'It was changed at the end of the second year.'),
        err(((g.people - g.left[2]) * g.each * g.value) - b.cumulative, 'Deducted only those who left in the last year.', 'Leavers of all three years have lost their options.'),
        err(c.cumulative, 'Did not take off the cost of the first two years.', 'It has been charged already.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[1]), Number(r[2])] as [number, number]);
    const [a, b, c] = rows as [[number, number], [number, number], [number, number]];
    const people = grab(q, /each of its (\d+) employees/) - a[0] - b[0];
    const unit = grab(q, /grants (\d+) options/) * (amounts(q)[0] as number);
    return (people - c[0]) * unit - ((people - b[1]) * unit * 2) / 3;
  },
});

// ---------------------------------------------------------------- c5 and c6: exercise and expiry

const onExercise = figureTemplate({
  id: 'A67.premium-on-exercise',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = 100 * rng.int(20, 120);
    const price = 5 * rng.int(8, 36);
    const value = rng.int(12, 60);
    const market = price + value + rng.int(5, 40);
    const e = exerciseEntry({ options: n, price, value, face: 10 });
    return {
      text: `Employees of ${pickCompany(rng)} use ${nos(n)} vested options. They pay the exercise price of ${rupees(price)} for each share of ${rupees(10)}. The options had been measured at ${rupees(value)} each, and that cost has been charged in full. On the day of exercise a share sells at ${rupees(market)}. How much is credited to Securities Premium?`,
      hints: ['Two sums pay for each share: one in cash, and one in work done earlier.'],
      working: [
        { title: 'For each share', text: `${rupees(price)} + ${rupees(value)} − ${rupees(10)} = ${rupees(price + value - 10)}` },
        { title: 'Premium', text: `${nos(n)} × ${rupees(price + value - 10)} = ${rupees(e.premium)}` },
      ],
      explanation: 'Bank and Share Options Outstanding are debited, Equity Share Capital takes the face value, and the rest is premium. The market price on the day plays no part.',
      answer: e.premium,
      errors: [
        err(n * (price - 10), 'Left out the value of the options.', 'It stands in Share Options Outstanding and becomes part of the premium.', true),
        err(n * (market - 10), 'Used the market price on the day of exercise.', 'The shares are recorded at the cash paid and the value at grant.'),
        err(n * (price + value), 'Did not take out the face value.', 'It is credited to Equity Share Capital.'),
        err(n * value, 'Took the value of the options only.', 'The cash paid above the face value is premium as well.'),
        err(n * price, 'Took the cash received.', 'Capital takes a part of it, and the options add to the rest.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, face = NaN, value = NaN] = amounts(q);
    return grab(q, /use ([\d,]+) vested/) * (price + value - face);
  },
});

const expired = figureTemplate({
  id: 'A67.options-that-expire-unused',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const vested = 100 * rng.int(30, 160);
    const gone = Math.round((vested * (0.1 + 0.65 * rng.next())) / 100) * 100;
    const used = vested - gone;
    const value = rng.int(12, 60);
    const exercise = 5 * rng.int(4, 24);
    if (value === exercise || gone === used) return null;
    return {
      text: `${pickCompany(rng)} had ${nos(vested)} vested options, measured at ${rupees(value)} each on the grant date. The exercise price was ${rupees(exercise)}. By the last day employees had used ${nos(used)} options, and the rest expired. How much is moved from Share Options Outstanding to General Reserve?`,
      hints: ['What does the account still hold for options that nobody can use any more?'],
      working: [
        { title: 'Expired', text: `${nos(vested)} − ${nos(used)} = ${nos(gone)}` },
        { title: 'To General Reserve', text: `${nos(gone)} × ${rupees(value)} = ${rupees(gone * value)}` },
      ],
      explanation: 'The employees did the work for which the options were given, so the cost stays charged. The balance is moved within equity.',
      answer: gone * value,
      errors: [
        err(gone * exercise, 'Used the exercise price.', 'It was never paid on these options.', true),
        err(used * value, 'Took the options that were used.', 'Their value went to share capital and premium.'),
        err(vested * value, 'Took all the vested options.', 'A part of them was used.'),
        err(gone * (exercise + value), 'Added the exercise price to the value.', 'Only the value of the options stands in the account.'),
        err(gone * Math.abs(exercise - value), 'Took the gap between exercise price and value.', 'The account holds the value of the options.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => (grab(q, /had ([\d,]+) vested/) - grab(q, /used ([\d,]+) options/)) * (amounts(q)[0] as number),
});

const afterFirst = figureTemplate({
  id: 'A67.balance-of-options-outstanding',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const granted = 100 * rng.int(60, 200);
    const lapsed = 100 * rng.int(4, 18);
    const used = 100 * Math.round(((granted - lapsed) * (0.3 + 0.35 * rng.next())) / 100);
    const value = rng.int(12, 60);
    const exercise = 5 * rng.int(8, 36);
    const left = granted - lapsed - used;
    if (left === used || value === exercise) return null;
    return {
      text: `${pickCompany(rng)} granted ${nos(granted)} options with a fair value of ${rupees(value)} each and an exercise price of ${rupees(exercise)}. ${nos(lapsed)} options lapsed before the vesting date, as employees left. All the others vested. In the year after that ${nos(used)} options were used, and the rest can still be used. What is the balance of Share Options Outstanding at the end of that year?`,
      conventions: [FAIR],
      hints: ['Which options can still be used?'],
      working: [
        { title: 'Still open', text: `${nos(granted)} − ${nos(lapsed)} − ${nos(used)} = ${nos(left)}` },
        { title: 'Balance', text: `${nos(left)} × ${rupees(value)} = ${rupees(left * value)}` },
      ],
      explanation: 'The account holds the value of vested options that nobody has used yet. It is shown under Reserves and Surplus.',
      answer: left * value,
      errors: [
        err((granted - used) * value, 'Counted the options that lapsed before vesting.', 'They never became a cost in the end, so nothing stands in the account for them.', true),
        err((granted - lapsed) * value, 'Did not take out the options used.', 'Their value has gone to share capital and premium.'),
        err(used * value, 'Took the options that were used.', 'The account holds those that are left.'),
        err(left * exercise, 'Used the exercise price.', 'The account holds the value of the options at grant.'),
        err(left * (value + exercise), 'Added the exercise price.', 'It is paid only when an option is used.'),
      ],
    };
  },
  check: (q) => (grab(q, /granted ([\d,]+) options/) - grab(q, /([\d,]+) options lapsed/) - grab(q, /that ([\d,]+) options were used/)) * (amounts(q)[0] as number),
});

const wholeLife = figureTemplate({
  id: 'A67.premium-over-the-life-of-a-scheme',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const people = 10 * rng.int(8, 30);
    const each = 20 * rng.int(2, 10);
    const gone = rng.int(4, 18);
    const idle = rng.int(2, 9);
    const value = rng.int(14, 50);
    const price = 5 * rng.int(8, 30);
    const used = (people - gone - idle) * each;
    const e = exerciseEntry({ options: used, price, value, face: 10 });
    return {
      text: `${pickCompany(rng)} granted ${each} options to each of ${people} employees. The fair value of an option was ${rupees(value)}, the exercise price ${rupees(price)} and the face value of a share ${rupees(10)}. ${gone} employees left before the options vested. Of the others, ${idle} let their options expire, and the rest used all of theirs. How much has been credited to Securities Premium over the life of the scheme?`,
      conventions: [FAIR, 'The value of options that expire after vesting is moved to General Reserve.'],
      hints: ['Sort the employees into three groups. Only one of them leads to an issue of shares.'],
      working: [
        { title: 'Options used', text: `(${people} − ${gone} − ${idle}) × ${each} = ${nos(used)}` },
        { title: 'Premium on each share', text: `${rupees(price)} + ${rupees(value)} − ${rupees(10)} = ${rupees(price + value - 10)}` },
        { title: 'Premium', text: `${nos(used)} × ${rupees(price + value - 10)} = ${rupees(e.premium)}` },
      ],
      explanation: `For the ${nos(idle * each)} options that expired, ${rupees(idle * each * value)} went to General Reserve. For those lost before vesting, no cost is left in the end.`,
      answer: e.premium,
      errors: [
        err((people - gone) * each * (price + value - 10), 'Counted the options that expired.', 'No share was issued for them.', true),
        err(e.premium + idle * each * value, 'Added the value of the options that expired.', 'It went to General Reserve.'),
        err(used * (price - 10), 'Left out the value of the options used.', 'It moves from Share Options Outstanding to the premium.'),
        err((people - idle) * each * (price + value - 10), 'Counted the options of those who left.', 'Their options lapsed before they vested.'),
        err(used * (price + value), 'Did not take out the face value.', 'It is credited to Equity Share Capital.'),
      ],
    };
  },
  check: (q) => {
    const [value = NaN, price = NaN, face = NaN] = amounts(q);
    const n = grab(q, /each of (\d+) employees/) - grab(q, /(\d+) employees left/) - grab(q, /others, (\d+) let/);
    return n * grab(q, /granted (\d+) options/) * (price + value - face);
  },
});

// ---------------------------------------------------------------- c7: graded vesting

const LOT = { first: 'After one year', second: 'After two years', third: 'After three years' } as const;
const OWN = 'Each lot with a vesting date of its own is treated as a separate grant. Nobody is expected to leave.';
function pickLots(rng: Rng) {
  const lots = [
    { years: 1, options: 100 * rng.int(6, 30), value: rng.int(10, 30) },
    { years: 2, options: 200 * rng.int(4, 18), value: 0 },
    { years: 3, options: 300 * rng.int(3, 14), value: 0 },
  ] as [Lot, Lot, Lot];
  lots[1].value = lots[0].value + rng.int(1, 6);
  lots[2].value = lots[1].value + rng.int(1, 6);
  return { lots, charges: gradedCharges(lots) as [number, number, number], all: lots.reduce((s, l) => s + l.options * l.value, 0) };
}
interface Lot { years: number; options: number; value: number }
const lotTable = (lots: readonly Lot[]) => table(['Vests', 'Options', 'Fair value of each'], [LOT.first, LOT.second, LOT.third].map((l, i) => [l, nos((lots[i] as Lot).options), rupees((lots[i] as Lot).value)]));

const gradedFirst = figureTemplate({
  id: 'A67.graded-vesting-first-year',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { lots, charges, all } = pickLots(rng);
    const cost = (i: number) => lots[i]!.options * lots[i]!.value;
    return {
      text: `${pickCompany(rng)} grants options that vest in three lots. What is the employee cost of the first year?`,
      tables: [lotTable(lots)],
      conventions: [FAIR, OWN],
      hints: ['In the first year the employees work for all three lots at once.'],
      working: lots.map((l, i) => ({ title: [LOT.first, LOT.second, LOT.third][i] as string, text: `${nos(l.options)} × ${rupees(l.value)} ÷ ${l.years} = ${rupees(cost(i) / l.years)}` })),
      explanation: `The three sums add up to ${rupees(charges[0])}. The early years bear more, as several lots are being earned at the same time.`,
      answer: charges[0],
      errors: [
        err(all / 3, 'Spread the whole cost evenly over three years.', 'Each lot has a vesting period of its own.', true),
        err(cost(0), 'Counted the first lot only.', 'The other two are being earned as well.'),
        err(all, 'Charged all three lots at once.', 'The second and third lots are earned over two and three years.'),
        err(cost(0) + cost(1) / 2, 'Left out the third lot.', 'A third of it belongs to the first year.'),
        err((cost(0) + cost(1) + cost(2)) / 6, 'Added up the years of the three lots.', 'The lots are earned side by side, not one after the other.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r, i) => s + (Number(r[1]?.replace(/\D/g, '')) * Number(r[2]?.replace(/\D/g, ''))) / (i + 1), 0),
});

const gradedSecond = figureTemplate({
  id: 'A67.graded-vesting-after-two-years',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const { lots, charges, all } = pickLots(rng);
    const cost = (i: number) => lots[i]!.options * lots[i]!.value;
    const answer = cost(0) + cost(1) + (cost(2) * 2) / 3;
    return {
      text: `${pickCompany(rng)} grants options that vest in three lots. No option has been used so far. What is the balance of Share Options Outstanding at the end of the second year?`,
      tables: [lotTable(lots)],
      conventions: [FAIR, OWN],
      hints: ['Two of the lots have been earned in full.'],
      working: [
        { title: LOT.first, text: `${nos(lots[0].options)} × ${rupees(lots[0].value)} = ${rupees(cost(0))}` },
        { title: LOT.second, text: `${nos(lots[1].options)} × ${rupees(lots[1].value)} = ${rupees(cost(1))}` },
        { title: LOT.third, text: `${nos(lots[2].options)} × ${rupees(lots[2].value)} × 2 ÷ 3 = ${rupees((cost(2) * 2) / 3)}` },
        { title: 'Balance', text: rupees(answer) },
      ],
      explanation: `Year by year: ${rupees(charges[0])} in the first year and ${rupees(charges[1])} in the second.`,
      answer,
      errors: [
        err((all * 2) / 3, 'Took two thirds of the whole cost.', 'The first two lots have been earned in full.', true),
        err(charges[1], 'Gave the cost of the second year.', 'The balance holds the first year as well.'),
        err(cost(0) + cost(1), 'Left out the third lot.', 'Two of its three years have passed.'),
        err(all, 'Took all three lots in full.', 'One year of the third lot is still to come.'),
        err(charges[0] * 2, 'Doubled the cost of the first year.', 'The first lot is no longer a cost in the second year.'),
      ],
    };
  },
  check: (q) => {
    const x = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]?.replace(/\D/g, '')) * Number(r[2]?.replace(/\D/g, '')));
    return (x[0] ?? NaN) + (x[1] ?? NaN) + ((x[2] ?? NaN) / 3) * 2;
  },
});

// ---------------------------------------------------------------- c8: purchase schemes

const scheme = figureTemplate({
  id: 'A67.cost-of-a-purchase-scheme',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const people = 10 * rng.int(20, 60);
    const joined = people - 10 * rng.int(3, 12);
    const each = 10 * rng.int(3, 15);
    const price = 5 * rng.int(8, 30);
    const cut = 5 * rng.int(2, 7);
    const market = price + cut + 5 * rng.int(1, 4);
    const s = purchaseScheme({ shares: joined * each, fair: price + cut, price, face: 10 });
    return {
      text: `Under a stock purchase scheme ${pickCompany(rng)} offers ${each} shares to each of its ${people} employees at ${rupees(price)} a share. ${joined} of them accept, pay at once and get their shares. The market price is ${rupees(market)}. As the shares may not be sold for some years, their fair value is ${rupees(price + cut)}. How much is charged as employee cost?`,
      hints: ['Which of the two values belongs to a share that may not yet be sold?', 'How many employees accepted?'],
      working: [
        { title: 'Shares', text: `${joined} × ${each} = ${nos(joined * each)}` },
        { title: 'Cost', text: `${nos(joined * each)} × (${rupees(price + cut)} − ${rupees(price)}) = ${rupees(s.expense)}` },
      ],
      explanation: 'The gap between fair value and price is pay. No later service is asked for, so all of it is a cost of this year.',
      answer: s.expense,
      errors: [
        err(joined * each * (market - price), 'Used the market price.', 'The bar on selling makes these shares worth less.', true),
        err(people * each * cut, 'Counted every employee.', 'Only those who accept get shares.'),
        err(people * each * (market - price), 'Counted every employee, and used the market price.', 'Only those who accept get shares, and these shares are worth less than freely sold ones.'),
        err(joined * each * (price - 10), 'Took the premium paid in cash.', 'What employees pay is not a cost of the company.'),
        err((joined * each * cut) / 3, 'Spread the cost over three years.', 'No service is asked for after the purchase.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, , fair = NaN] = amounts(q);
    return grab(q, /(\d+) of them accept/) * grab(q, /offers (\d+) shares/) * (fair - price);
  },
});

const schemePremium = figureTemplate({
  id: 'A67.premium-in-a-purchase-scheme',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = 500 * rng.int(8, 60);
    const price = 5 * rng.int(8, 30);
    const cut = 5 * rng.int(2, 8);
    const s = purchaseScheme({ shares: n, fair: price + cut, price, face: 10 });
    return {
      text: `Employees of ${pickCompany(rng)} buy ${nos(n)} shares of ${rupees(10)} each under a stock purchase scheme. They pay ${rupees(price)} a share. The fair value of these shares is ${rupees(price + cut)} each, and the gap is recorded as employee cost. How much is credited to Securities Premium?`,
      hints: ['What are the two debits? Their total has to be credited.'],
      working: [
        { title: 'Debits', text: `Bank ${rupees(s.bank)} and employee cost ${rupees(s.expense)}` },
        { title: 'Equity Share Capital', text: `${nos(n)} × ${rupees(10)} = ${rupees(s.capital)}` },
        { title: 'Premium', text: `${rupees(s.bank)} + ${rupees(s.expense)} − ${rupees(s.capital)} = ${rupees(s.premium)}` },
      ],
      explanation: 'The shares are recorded at fair value. Cash meets a part of it and the work of the employees the rest.',
      answer: s.premium,
      errors: [
        err(n * (price - 10), 'Used the price paid in cash.', 'The part paid in work adds to the premium.', true),
        err(s.expense, 'Took the employee cost.', 'Cash paid above the face value is premium too.'),
        err(n * (price + cut), 'Did not take out the face value.', 'It is credited to Equity Share Capital.'),
        err(n * price, 'Took the cash received.', 'Capital takes a part of it, and the employee cost adds to the rest.'),
        err(n * Math.max(1, price - 10 - cut), 'Deducted the employee cost.', 'It is a debit like the cash, so it adds to the credit side.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [face = NaN, , fair = NaN] = amounts(q);
    return grab(q, /buy ([\d,]+) shares/) * (fair - face);
  },
});

export const figureTemplates: Template[] = [
  intrinsic, perYear, expired, scheme,
  midYear, firstYear, secondYear, onExercise, afterFirst, gradedFirst, schemePremium,
  twoBases, lastYear, wholeLife, gradedSecond,
].map(twoMarks);
