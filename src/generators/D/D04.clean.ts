/** D04 templates, first half: cleaning and transforming (c1), kinds of faults (c2), double and mislabelled entries (c3) and outliers (c4). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PLAIN_1, RUPEES, classifyTemplate, err, exact, fact, factTemplate, figureTemplate, item, pickTemplate, rupees, sceneTemplate, statementsTemplate, sum, tfTemplate, tidy, twoMarks,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const which = pickTemplate({
  id: 'D04.cleaning-or-transforming',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    clean: { label: 'Cleaning', means: 'Something wrong is taken out or put right.', chosen: 'Chose a step that puts something right.' },
    change: { label: 'Transforming', means: 'Correct data are given another form.', chosen: 'Chose a step that only changes the form of correct data.' },
  },
  asks: { clean: 'Which of these steps is data cleaning, and not data transformation?', change: 'Which of these steps is data transformation, and not data cleaning?' },
  conventions: ['Take cleaning as putting faults right, and transformation as changing the form or layout of data that are correct.'],
  hints: ['Was there a fault before the step?'],
  items: [
    item('Deleting a bill that was entered twice', 'clean', 'change', 'The second entry was a fault.'),
    item('Correcting “Chenai” to “Chennai” in a list of cities', 'clean', 'change', 'The spelling was a fault.'),
    item('Tracing the missing date of a voucher', 'clean', 'change', 'A gap is filled with the true value.'),
    item('Putting right an age that was typed as 340', 'clean', 'change', 'No person is 340 years old, so the entry was a fault.'),
    item('Taking test entries of the software supplier out of the sales file', 'clean', 'change', 'The entries do not belong there.'),
    item('Turning daily sales into monthly totals', 'change', 'clean', 'The daily sales were correct. Only their form changes.'),
    item('Exchanging the rows and columns of a correct table', 'change', 'clean', 'Nothing was wrong. The layout changes.'),
    item('Converting correct dollar amounts into rupees for a report', 'change', 'clean', 'Right figures are given in another unit.'),
    item('Joining first name and surname in one column', 'change', 'clean', 'Both names were right. They get another layout.'),
    item('Turning marks out of 50 into percentages', 'change', 'clean', 'The marks were right and get another scale.'),
  ],
});

const CLEAN: Fact[] = [
  fact('Data cleaning finds faults in data and removes them or puts them right.', 'Data cleaning means deleting all the data of last year.', 'The aim is a set of data that can be trusted, not a smaller one.'),
  fact('When files from several sources are joined, double entries become more likely.', 'When files from several sources are joined, double entries cannot arise.', 'The same customer may stand in two of the files.'),
  fact('There is no single recipe for cleaning, since data sets have different faults.', 'One fixed recipe cleans every set of data.', 'A list of steps helps, but what is a fault depends on the data and on the question.'),
  fact('A copy of the raw data should be kept before cleaning begins.', 'The raw data should be deleted as soon as cleaning begins.', 'If a correction proves wrong, one has to be able to go back.'),
  fact('What was changed, and why, should be written down.', 'Changes to the data need no record, as the clean file speaks for itself.', 'Others can check the work only if they can see what was done.'),
  fact('A result from wrong data is wrong, even if the method is right.', 'A good method gives a right result from wrong data.', 'This is why people say “garbage in, garbage out”.'),
  fact('Errors are best stopped at entry.', 'Errors are best let in and looked for at the end of the year.', 'At entry the person who knows the right value is still at hand.'),
  fact('Cleaning takes time, but it saves the cost of wrong decisions.', 'Cleaning is a waste of time if the file is large.', 'In a large file there are more faults, and people rely on it more.'),
];
const truth = factTemplate({ id: 'D04.true-of-cleaning', conceptId: 'c1', difficulty: 'easy', about: 'data cleaning', facts: CLEAN, hints: ['Would you want it done so with your own bank account?'] });

// ---------------------------------------------------------------- c2

const fault = classifyTemplate({
  id: 'D04.which-fault-in-the-data',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    twice: { label: 'Duplicate entry', means: 'A duplicate is the same fact recorded more than once.' },
    other: { label: 'Irrelevant entry', means: 'An irrelevant entry may be correct, but it has nothing to do with the question asked.' },
    struct: { label: 'Structural error', means: 'A structural error lies in names, spelling, capitals or units, so that one thing looks like two.' },
    out: { label: 'Outlier', means: 'An outlier is a value far away from the others.' },
    gap: { label: 'Missing value', means: 'A missing value is a field that is empty although it should hold something.' },
  },
  ask: 'What kind of fault, or possible fault, is this?',
  hints: ['Is something there twice, out of place, written in two ways, far off, or absent?'],
  items: [
    item('Bill 4471 of the same supplier stands in the file two times.', 'twice', 'other', 'One bill is recorded twice.'),
    item('After two customer lists were joined, Meena Rao of the same address appears in two rows.', 'twice', 'struct', 'The same person is recorded twice.'),
    item('A clerk pressed “save” twice, and one payment became two.', 'twice', 'out', 'One payment is recorded twice.'),
    item('A study of young customers has the records of pensioners in it.', 'other', 'out', 'The records may be right, but they do not belong to this question.'),
    item('In a file for a report on exports stand all home sales as well.', 'other', 'twice', 'Home sales are correct, but the report does not need them.'),
    item('One column has “N/A” in some rows and “Not applicable” in others.', 'struct', 'gap', 'One meaning is written in two ways.'),
    item('The states are written “Tamil Nadu”, “TN” and “Tamilnadu”.', 'struct', 'twice', 'One state looks like three.'),
    item('Some branches report sales in rupees and others in thousands of rupees, without saying so.', 'struct', 'out', 'The unit is not the same throughout.'),
    item('Daily takings are near ₹ 40,000, and one day shows ₹ 9,00,000.', 'out', 'twice', 'One value is far away from the others.'),
    item('Among delivery times of 2 to 5 days there is one of 90 days.', 'out', 'other', 'One value stands far off. It may be a slip, or a real delay.'),
    item('In 60 of 1,000 customer records the phone number is blank.', 'gap', 'struct', 'The field is empty.'),
    item('The sensor sent no temperature between 2 and 3 a.m.', 'gap', 'out', 'Values that should be there are absent.'),
  ],
});

const TREAT: Scene[] = [
  {
    stem: 'A file of bills has two rows with the same supplier, date and amount, but different bill numbers. What should be done?',
    correct: 'Look at the two bills before anything is deleted',
    wrong: [
      err('Delete one of the rows at once as a duplicate', 'Took similar for the same.', 'The supplier may really have sent two bills on one day.', true),
      err('Delete both rows, as one of them must be false', 'Threw away good data.', 'At least one bill is real, and perhaps both are.'),
      err('Keep both and add their amounts in one row', 'Joined the rows without a check.', 'If one is a double entry, the total would be wrong.'),
    ],
    why: 'Different bill numbers speak for two bills, and the equal amounts speak for one. Only the papers can tell.',
  },
  {
    stem: 'In a file of 5,000 customers, the field “age” is blank for 40. The study is about spending by city. What is the most sensible course?',
    correct: 'Keep the 40 records, since age is not needed here',
    wrong: [
      err('Delete the 40 records, as they are not complete', 'Threw away useful data.', 'City and spending are there, and the study needs nothing more.', true),
      err('Fill in the age as zero in all 40 records', 'Invented a value.', 'A zero would be read as a real age by the next user.'),
      err('Give up the study until all the ages are known', 'Waited for facts that are not needed.', 'The question can be answered without them.'),
    ],
    why: 'A gap matters only if the question needs the missing fact.',
  },
  {
    stem: 'The sale of one day is ten times the usual. The papers show a real order from a temple festival. The aim is to report the sales of the year. What should be done with this day?',
    correct: 'Keep it, and mention it in a note to the report',
    wrong: [
      err('Remove it, as it is an outlier', 'Removed a true value.', 'An unusual value is not a wrong one. The goods were sold.', true),
      err('Replace it with the average of the other days', 'Put an invented value for a true one.', 'The report would then show less than was sold.'),
      err('Divide it by ten, as a nought must have slipped in', 'Assumed a typing slip against the papers.', 'The papers show that the order is real.'),
    ],
    why: 'Outliers are removed only when they are wrong or do not belong to the question. This one is real and belongs to the sales of the year.',
  },
  {
    stem: 'A column of weights has 61, 58, 0.06, 63 and 59, all said to be in kilograms. What is the likeliest reason for 0.06, and what should be done?',
    correct: 'It was entered in tonnes: check, and convert it',
    wrong: [
      err('The pack was nearly empty: leave it as it is', 'Accepted a value that hardly fits.', 'A pack of 60 grams among packs of 60 kg is very unlikely. 0.06 tonnes is just 60 kg.', true),
      err('It is a missing value: put in the average', 'Took a wrong unit for a gap.', 'The value is there. Only its unit differs.'),
      err('It is a duplicate of 61: delete the row', 'Took a different value for a double entry.', 'Nothing shows that the row repeats another one.'),
    ],
    why: '0.06 tonnes is 60 kg, which fits the others well. A look at the slip should settle it.',
  },
  {
    stem: 'A survey gives gender as “F”, “Female”, “female” and “f”. A count by gender shows four groups of women. What is the cure?',
    correct: 'Write one form for all four, then count again',
    wrong: [
      err('Delete the three smaller groups', 'Threw away true replies.', 'The replies are right. Only the spelling differs.', true),
      err('Report the four groups as they are', 'Left the error in the result.', 'The reader would see groups that do not exist.'),
      err('Use only the largest group for the study', 'Left out most of the replies.', 'The other three belong to it as well.'),
    ],
    why: 'It is a structural error: one thing has four names. One name brings the groups together.',
  },
  {
    stem: 'A monthly report shows that 30% of the phone numbers of new customers are missing. They have been filled in by hand each month for a year. What should be done now?',
    correct: 'Find out at the counter why the numbers are not taken down',
    wrong: [
      err('Go on filling them in by hand each month as before', 'Cured the sign and not the cause.', 'The same work comes back next month.', true),
      err('Give the same phone number to all these customers', 'Filled the gaps with a false value.', 'Then nobody can be reached, and the gaps are hidden.'),
      err('Drop all new customers from the monthly report', 'Threw away good records.', 'Their other facts are of use.'),
    ],
    why: 'A fault that comes again and again has a source. Putting it right there saves the monthly repair.',
  },
  {
    stem: 'An analyst removes every loan that went bad from a file, “because they are outliers”, and then studies how safe the loans are. What is wrong?',
    correct: 'The very cases that matter most were removed',
    wrong: [
      err('Nothing, since outliers should be removed', 'Took a rule of thumb for a law.', 'Rare cases may be the whole point of a study.', true),
      err('The good loans should have been removed too', 'Would leave nothing to study.', 'Both kinds are needed for a rate.'),
      err('The bad loans should have been entered twice', 'Proposed a new fault.', 'Double entries would falsify the rate.'),
    ],
    why: 'Bad loans are few, but the question is about them. Without them every lender looks safe.',
  },
  {
    stem: 'Two files are to be joined by the customer’s name. In one the names are in capitals, in the other they are not. What will happen if nothing is done first?',
    correct: 'Many customers will not be matched, or will stand twice',
    wrong: [
      err('The program will see that the names are the same', 'Trusted the program.', 'For many programs “RAO” and “Rao” are different.', true),
      err('The amounts of the second file will be lost', 'Expected a loss of amounts.', 'The amounts stay, but they stand in rows of their own.'),
      err('All the customers will be put in order of size', 'Named another step.', 'Joining files does not sort them.'),
    ],
    why: 'Names must be written in one way before files are joined by them. A customer number would be safer still.',
  },
];
const treat = sceneTemplate({ id: 'D04.what-to-do-with-it', conceptId: 'c2', difficulty: 'medium', scenes: TREAT, hints: ['Is the value wrong, or only unusual? Does the question need it?'] });

// ---------------------------------------------------------------- c3 in figures

const mean = figureTemplate({
  id: 'D04.mean-without-double-entries',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([24, 30, 40, 50, 60]);
    const extra = rng.int(2, 5);
    const real = n - extra;
    const each = rng.step(8000, 16_000, 500);
    const avg = rng.step(3000, 7000, 100);
    const total = real * avg + extra * each;
    if (!exact(total / n)) return null;
    return {
      text: `A file of bills has ${n} entries with a total of ${rupees(total)}. One bill of ${rupees(each)} was entered ${extra + 1} times. What is the average bill after the file has been cleaned?`,
      conventions: ['Averages in the options are given in whole rupees.'],
      hints: ['How many entries have to go?', 'Both the total and the number of bills change.'],
      working: [
        { title: 'Entries to remove', text: `${extra + 1} - 1 = ${extra}` },
        { title: 'Total', text: `${rupees(total)} - ${extra} × ${rupees(each)} = ${rupees(real * avg)}` },
        { title: 'Average', text: `${rupees(real * avg)} ÷ ${real} = ${rupees(avg)}` },
      ],
      explanation: `One of the ${extra + 1} entries is real. Without the other ${extra}, there are ${real} bills with an average of ${rupees(avg)}.`,
      answer: avg,
      errors: [
        err(total / n, 'Averaged the file as it was.', 'The double entries raise the total and the number.', true),
        ...(exact((total - extra * each) / n) ? [err((total - extra * each) / n, 'Corrected the total and not the number.', `Only ${real} bills remain.`)] : []),
        ...(exact(total / real) ? [err(total / real, 'Corrected the number and not the total.', 'The amount of the double entries has to go as well.')] : []),
        err(Math.round((total - (extra + 1) * each) / (real - 1)), 'Removed the real entry too.', 'One of the entries is a real bill and stays.'),
        err(Math.round((total - each) / (n - 1)), 'Removed only one entry.', `There are ${extra} too many.`),
        err(Math.round((total - (extra + 1) * each) / real), 'Took all the entries off the total, but not off the number.', 'One of them is real, and it stays in both.'),
      ],
    };
  },
  check: (q) => {
    const [n, total, each, times] = [/has (\d+) entries/, /total of ₹ ([\d,]+)/, /bill of ₹ ([\d,]+)/, /entered (\d) times/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
    return (total - (times - 1) * each) / (n - times + 1);
  },
});

const BRANCH = [['Salem', 'Erode', 'Madurai', 'Tiruppur'], ['Nagpur', 'Wardha', 'Akola', 'Amravati'], ['Kochi', 'Kollam', 'Thrissur', 'Kannur']] as const;
const fix = figureTemplate({
  id: 'D04.total-after-cleaning',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b, c, d] = rng.pick(BRANCH);
    const [sa, sc, sd] = [rng.step(210, 480, 10), rng.step(210, 480, 10), rng.step(210, 480, 10)].map((x) => x * 1000) as [number, number, number];
    const kb = rng.step(205, 480, 5);
    const twice = rng.step(12, 48, 2) * 1000;
    if (new Set([sa, sc, sd, kb * 1000]).size < 4) return null;
    const answer = sa + kb * 1000 + sc + sd - twice;
    return {
      text: `The sales of four branches for May are to be added. On checking, two faults come to light: ${b} reported in thousands of rupees, and a sale of ${rupees(twice)} at ${c} is in the figure of ${c} twice. What are the total sales after cleaning?`,
      tables: [table(['Branch', 'Figure reported'], [[a, sa], [b, kb], [c, sc], [d, sd]].map(([x, y]) => [String(x), (y as number).toLocaleString('en-IN')]))],
      conventions: ['The other branches reported in rupees, and the total is wanted in rupees.'],
      hints: [`What is the figure of ${b} in rupees?`, 'How much of the figure with the double entry is real?'],
      working: [
        { title: b, text: `${kb} × 1,000 = ${rupees(kb * 1000)}` },
        { title: c, text: `${rupees(sc)} - ${rupees(twice)} = ${rupees(sc - twice)}` },
        { title: 'Total', text: `${rupees(sa)} + ${rupees(kb * 1000)} + ${rupees(sc - twice)} + ${rupees(sd)} = ${rupees(answer)}` },
      ],
      explanation: `With ${b} in rupees and the second entry at ${c} taken out, the sales are ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + twice, 'Left the double entry in.', 'The sale was made once, so one entry has to go.', true),
        err(sa + kb + sc + sd - twice, `Added the figure of ${b} as it stood.`, 'It is in thousands of rupees.'),
        err(answer - twice, 'Took the sale out altogether.', 'One of the two entries is real.'),
        err(answer - kb * 1000, `Left ${b} out.`, 'Its sales are real. Only the unit differs.'),
        err(answer + 2 * twice, 'Added the double entry once more.', 'It has to be taken off.'),
      ],
    };
  },
  check: (q) => {
    const raw = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/,/g, '')));
    const twice = Number((/sale of ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    return raw.reduce((s, x) => s + (x < 1000 ? x * 1000 : x), 0) - twice;
  },
});

// ---------------------------------------------------------------- c4

const Z = [['Bills of an office canteen', '₹ ', ''], ['Hours needed to close the books', '', ' hours'], ['Daily orders of a shop', '', ' orders'], ['Fuel used on a route', '', ' litres']] as const;
const zscore = figureTemplate({
  id: 'D04.how-many-deviations-away',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PLAIN_1,
  build(rng) {
    const [what, pre, unit] = rng.pick(Z);
    const m = rng.step(60, 240, 5);
    const sd = rng.pick([4, 5, 8, 10, 12]);
    const z10 = rng.int(16, 44);
    const x = m + (z10 * sd) / 10;
    if (!Number.isInteger(x) || z10 === 30) return null;
    const z = z10 / 10;
    const s = (v: number) => `${pre}${v}${unit}`;
    return {
      text: `${what} have a mean of ${s(m)} and a standard deviation of ${s(sd)}. By how many standard deviations does an entry of ${s(x)} lie above the mean?`.replace('Fuel used on a route have', 'Figures of fuel used on a route have'),
      hints: ['First find how far the entry lies from the mean.'],
      working: [{ title: 'Distance from the mean', text: `${x} - ${m} = ${x - m}` }, { title: 'In standard deviations', text: `${x - m} ÷ ${sd} = ${toDecimals(z, 1)}` }],
      explanation: `The entry lies ${toDecimals(z, 1)} standard deviations above the mean. ${z > 3 ? 'Many people look into entries that lie more than 3 away, so this one should be checked.' : 'Many people look into entries only if they lie more than 3 away. This one would pass that rule.'}`,
      answer: z,
      errors: [
        err(x / sd, 'Divided the entry itself.', 'The distance from the mean is wanted, not the entry.', true),
        err(x / m, 'Divided the entry by the mean.', 'That tells how many times the mean it is.'),
        err((x - m) / m, 'Divided the distance by the mean.', 'The distance is measured in standard deviations.'),
        err(tidy(z + 1), 'Counted one deviation too many.', 'The mean itself lies 0 deviations away.'),
        err(tidy(z / 2), 'Halved the result.', 'The distance to one side is not to be divided by two.'),
        err(tidy(m / sd), 'Divided the mean by the standard deviation.', 'The entry has to come into the working.'),
      ],
    };
  },
  check: (q) => {
    const [m, sd, x] = [...q.prompt.text.matchAll(/\d+/g)].map((r) => Number(r[0])) as [number, number, number];
    return (x - m) / sd;
  },
});

const fence = figureTemplate({
  id: 'D04.upper-limit-by-quartiles',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PLAIN_1,
  build(rng) {
    let v = rng.int(18, 40);
    const xs = Array.from({ length: 11 }, (_, i) => (i === 0 ? v : (v += rng.int(1, 4))));
    xs[10] = (xs[9] as number) + rng.int(8, 30);
    const [q1, q2, q3] = [xs[2], xs[5], xs[8]] as [number, number, number];
    const w = q3 - q1;
    const mean_ = sum(xs) / 11;
    const top = q3 + 1.5 * w;
    if (w < 6 || Math.abs((xs[10] as number) - top) < 1) return null;
    return {
      text: `Eleven delivery times in hours, from the shortest to the longest, are:\n${xs.join(', ')}.\n\nA value above the upper limit Q3 + 1.5 × (Q3 − Q1) is to be checked as a possible outlier. What is this limit?`,
      conventions: ['Take Q1 as the 3rd value and Q3 as the 9th value, that is, at (n + 1) ÷ 4 and 3(n + 1) ÷ 4.'],
      hints: ['Find the two quartiles by their places in the row.'],
      working: [
        { title: 'Quartiles', text: `Q1 = ${q1}, Q3 = ${q3}` },
        { title: 'Distance between them', text: `${q3} - ${q1} = ${w}` },
        { title: 'Upper limit', text: `${q3} + 1.5 × ${w} = ${toDecimals(top, 1)}` },
      ],
      explanation: `The limit is ${toDecimals(top, 1)} hours. The longest time, ${xs[10]}, lies ${(xs[10] as number) > top ? 'above it and should be checked' : 'below it and need not be checked by this rule'}.`,
      answer: top,
      errors: [
        err(q2 + 1.5 * w, 'Started from the middle value.', 'The limit is measured from Q3.', true),
        err(q3 + w, 'Added the distance once.', 'The rule adds one and a half times the distance.'),
        err(mean_ + 1.5 * w, 'Started from the mean.', 'The limit is measured from Q3.'),
        err(1.5 * w, 'Forgot to add Q3.', 'The distance is added to the third quartile.'),
        err(q3 + 1.5 * ((xs[10] as number) - (xs[0] as number)), 'Used the whole range.', 'Only the distance between the quartiles counts, so that one odd value cannot stretch the limit.'),
        err(q3 + 3 * w, 'Added three times the distance.', 'The rule in the question takes one and a half times.'),
      ],
    };
  },
  check: (q) => {
    const xs = (/^\d+(?:, \d+)+/m.exec(q.prompt.text)?.[0] ?? '').split(', ').map(Number);
    return 2.5 * (xs[8] as number) - 1.5 * (xs[2] as number);
  },
});

const OUT: Fact[] = [
  fact('An outlier may be a mistake or a true but rare value, so it has to be looked into.', 'An outlier is always a mistake and has to be deleted.', 'A slip of the pen and a festival sale look alike in a column of figures.'),
  fact('The median hardly moves when one value is very large.', 'The median moves as much as the mean when one value is very large.', 'It depends on the middle of the row, not on how far off the last value lies.'),
  fact('One very large value pulls the mean up.', 'One very large value leaves the mean unchanged.', 'Every value enters the total from which the mean is made.'),
  fact('One very large value also raises the standard deviation.', 'One very large value makes the standard deviation smaller.', 'The standard deviation is built from squared distances, so far values weigh heavily.'),
  fact('An outlier can hide itself, since it raises the standard deviation by which it is judged.', 'An outlier has no effect on the standard deviation by which it is judged.', 'This is one reason for limits based on quartiles.'),
  fact('Limits for outliers, such as 3 standard deviations, are rules of thumb.', 'Limits for outliers, such as 3 standard deviations, are fixed by law.', 'They tell what to look at first. The papers tell whether it is wrong.'),
  fact('In a search for fraud, the outliers may be the most interesting entries.', 'In a search for fraud, the outliers should be deleted before the search begins.', 'Fraud is rare and often looks unusual.'),
  fact('If an outlier is removed, the report should say so.', 'If an outlier is removed, there is no need to mention it.', 'The reader must be able to judge whether the removal was fair.'),
];
const outTrue = factTemplate({ id: 'D04.true-of-outliers', conceptId: 'c4', difficulty: 'medium', about: 'outliers', facts: OUT, hints: ['Take the row 4, 5, 6, 7, 78 and see what the last value does.'] });
const outMix = statementsTemplate({ id: 'D04.statements-on-outliers', conceptId: 'c4', difficulty: 'complex', about: 'outliers', facts: OUT, hints: ['Try each statement on the row 4, 5, 6, 7, 78.'] });
const cleanTf = tfTemplate({ id: 'D04.tf-cleaning', conceptId: 'c1', difficulty: 'easy', facts: CLEAN.slice(1), hints: ['Think of the person who has to use the data next.'] });

export const cleanTemplates: Template[] = [which, truth, cleanTf, fault, treat, mean, fix, zscore, fence, outTrue, outMix].map((t) => twoMarks(t as Template) as Template);
