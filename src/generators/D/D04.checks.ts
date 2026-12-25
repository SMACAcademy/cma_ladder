/** D04 templates, second half: missing values (c5), checks at entry (c6), and the order and gain of cleaning (c7). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, RUPEES, classifyTemplate, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, orderTemplate, rupees, sceneTemplate, statementsTemplate, tfTemplate, twoMarks,
  type Chain, type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c5

const FORMS = [['customer records', 'phone number', 'e-mail address'], ['supplier records', 'bank account', 'GST number'], ['employee records', 'date of birth', 'blood group'], ['patient records', 'address', 'name of a relative']] as const;
const complete = figureTemplate({
  id: 'D04.share-of-complete-records',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT_1,
  build(rng) {
    const [what, f, g] = rng.pick(FORMS);
    const n = rng.pick([400, 500, 800, 1000, 1200, 2000]);
    const [a, b] = [rng.step(20, 120, 4), rng.step(20, 120, 4)];
    const both = rng.step(4, 16, 4);
    if (a === b || both >= Math.min(a, b)) return null;
    const bad = a + b - both;
    const share = ((n - bad) / n) * 100;
    if (!exact(share, 1)) return null;
    return {
      text: `A file has ${count(n)} ${what}. The ${f} is missing in ${a} of them, and the ${g} in ${b}. In ${both} records both are missing. What percentage of the records has both facts?`,
      hints: ['Records in which both are missing stand in both counts.'],
      working: [
        { title: 'Records with a gap', text: `${a} + ${b} - ${both} = ${bad}` },
        { title: 'Complete records', text: `${count(n)} - ${bad} = ${count(n - bad)}` },
        { title: 'Share', text: `${count(n - bad)} ÷ ${count(n)} = ${toDecimals(share, 1)}%` },
      ],
      explanation: `${bad} records have at least one gap, so ${toDecimals(share, 1)}% are complete.`,
      answer: share,
      errors: [
        err(((n - a - b) / n) * 100, 'Counted the records with two gaps twice.', `The ${both} records are in both figures, so they come off once.`, true),
        err(((n - a - b - both) / n) * 100, 'Added the records with two gaps once more.', `They are already in both figures.`),
        err(((n - both) / n) * 100, 'Took off only the records with two gaps.', 'A record with one gap is not complete either.'),
        err(((n - a) / n) * 100, `Looked at the ${f} only.`, 'Both facts are needed.'),
        err((bad / n) * 100, 'Gave the share of records with a gap.', 'The question asks for the complete ones.'),
        err(((n - b) / n) * 100, `Looked at the ${g} only.`, 'Both facts are needed.'),
      ],
    };
  },
  check: (q) => {
    const [n, a, b, both] = [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, ''))) as [number, number, number, number];
    return 100 * (1 - (a - both + (b - both) + both) / n);
  },
});

const GROUPS = [['Cities', 'Villages', 'sales outlets'], ['Trucks', 'Vans', 'vehicles'], ['Day shift', 'Night shift', 'machines']] as const;
const filled = figureTemplate({
  id: 'D04.total-with-gaps-filled',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [g, h, what] = rng.pick(GROUPS);
    const [na, nb] = [rng.int(12, 30), rng.int(12, 40)];
    const [ma, mb] = [rng.int(2, 6), rng.int(2, 8)];
    const [aa, ab] = [rng.step(14_000, 26_000, 500), rng.step(4000, 11_000, 500)];
    const [ta, tb] = [(na - ma) * aa, (nb - mb) * ab];
    const answer = ta + tb + ma * aa + mb * ab;
    const over = (ta + tb) / (na + nb - ma - mb);
    if (ma === mb) return null;
    const all = Math.round(ta + tb + (ma + mb) * over);
    if (Math.abs(all - answer) < 4000) return null;
    return {
      text: `Monthly cost figures of some ${what} have not come in. Each gap is to be filled with the average of the figures received in the same group. What is the estimated total cost of all ${what}?`,
      tables: [table(['Group', 'Number in all', 'Figures received', 'Total of figures received'], [[g, String(na), String(na - ma), rupees(ta)], [h, String(nb), String(nb - mb), rupees(tb)]])],
      conventions: ['Totals in the options are given in whole rupees.'],
      hints: ['Find the average of each group from the figures received.', 'How many gaps has each group?'],
      working: [
        { title: `Average, ${g}`, text: `${rupees(ta)} ÷ ${na - ma} = ${rupees(aa)}` },
        { title: `Average, ${h}`, text: `${rupees(tb)} ÷ ${nb - mb} = ${rupees(ab)}` },
        { title: 'Gaps filled', text: `${ma} × ${rupees(aa)} + ${mb} × ${rupees(ab)} = ${rupees(ma * aa + mb * ab)}` },
        { title: 'Total', text: `${rupees(ta + tb)} + ${rupees(ma * aa + mb * ab)} = ${rupees(answer)}` },
      ],
      explanation: `The two groups differ, so each gap gets the average of its own group. The estimate is ${rupees(answer)}, and the report should say that ${ma + mb} figures were filled in.`,
      answer,
      errors: [
        err(all, 'Filled every gap with the average of all figures.', 'The two groups have very different costs, so each has its own average.', true),
        err(ta + tb, 'Left the gaps empty.', 'A missing figure is not a cost of zero.'),
        err(ta + tb + mb * aa + ma * ab, 'Exchanged the averages of the two groups.', 'Each gap belongs to its own group.'),
        err(ta + tb + ma * aa, `Filled the gaps of ${g} only.`, `${h} has gaps as well.`),
        err(ta + tb + (ma + mb) * aa, `Filled every gap with the average of ${g}.`, `The gaps of ${h} need the average of that group.`),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => { const [all, got, t] = r.slice(1).map((x) => Number(x.replace(/[^\d]/g, ''))) as [number, number, number]; return s + (t / got) * all; }, 0),
});

const GAPS: Fact[] = [
  fact('A blank is not the same as zero.', 'A blank may be read as zero without harm.', 'A shop that sent no figure may have sold a great deal.'),
  fact('Deleting every record with a gap can make the rest one-sided.', 'Deleting every record with a gap never changes the result.', 'If mostly small shops leave gaps, only the large ones remain.'),
  fact('Filling gaps with the average keeps the mean of the values that were received.', 'Filling gaps with the average always raises the mean.', 'Adding values equal to the mean does not move it.'),
  fact('Filling many gaps with the average makes the values look less spread out than they are.', 'Filling many gaps with the average makes the values look more spread out than they are.', 'All filled values sit at the centre, so the spread shrinks.'),
  fact('Values that were filled in should be marked as estimates.', 'Values that were filled in should be made to look like the others.', 'The reader has to know what was observed and what was guessed.'),
  fact('It helps to ask why values are missing before deciding what to do.', 'The reason for a gap does not matter for its treatment.', 'If customers with bad debts leave the field empty, the gap itself says something.'),
  fact('The best cure for a gap is the true value, if it can still be obtained.', 'An estimate is as good as the true value, so nobody need ask for it.', 'A phone call may settle what no formula can.'),
];
const gaps = factTemplate({ id: 'D04.true-of-missing-values', conceptId: 'c5', difficulty: 'medium', about: 'missing values', facts: GAPS, hints: ['Think of ten shops, two of which sent no figure.'] });

// ---------------------------------------------------------------- c6

const check = classifyTemplate({
  id: 'D04.which-validation-check',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    type: { label: 'Data type check', means: 'A data type check asks whether the entry is of the right kind, such as a number and not letters.' },
    code: { label: 'Code check', means: 'A code check asks whether the entry stands in a list of allowed values.' },
    range: { label: 'Range check', means: 'A range check asks whether a number lies between two limits.' },
    format: { label: 'Format check', means: 'A format check asks whether the entry has the right pattern, such as DD-MM-YYYY.' },
    agree: { label: 'Consistency check', means: 'A consistency check asks whether two or more fields make sense together.' },
    once: { label: 'Uniqueness check', means: 'A uniqueness check asks whether the same value has been entered before.' },
  },
  ask: 'Which validation check is at work?',
  hints: ['Is the entry tested for its kind, against a list, between limits, for its pattern, against another field, or for being new?'],
  items: [
    item('The field “quantity” refuses the entry “ten”, as it takes figures only.', 'type', 'format', 'Letters are not of the right kind for a number.'),
    item('A field for the amount refuses “abc”.', 'type', 'range', 'The entry is not a number at all.'),
    item('The PIN code is looked up in the list of codes of the post office.', 'code', 'format', 'Only codes that stand in the list are accepted.'),
    item('The user has to choose the state from a drop-down list.', 'code', 'type', 'Only values from the list can be entered.'),
    item('A currency “INX” is refused, as it does not stand in the table of currencies.', 'code', 'format', 'It has three letters like the others, but it is not in the table.'),
    item('Marks above 100 are refused.', 'range', 'type', 'The number lies outside the limits of 0 and 100.'),
    item('A latitude of 95 degrees is refused, since it cannot be more than 90.', 'range', 'agree', 'The number lies outside its limits.'),
    item('The date 2026/3/5 is refused, as the system wants DD-MM-YYYY.', 'format', 'range', 'The date may be right, but it does not follow the pattern.'),
    item('A tax number must have five letters, four digits and a letter, in this order.', 'format', 'code', 'The pattern of the entry is tested.'),
    item('A delivery date before the date of dispatch is refused.', 'agree', 'range', 'The two dates do not make sense together.'),
    item('The parts of a bill must add up to its total.', 'agree', 'once', 'Several fields are compared with one another.'),
    item('A second customer with the same tax number is refused.', 'once', 'code', 'The number has been entered before.'),
    item('A bill number that has already been used for this supplier is stopped.', 'once', 'agree', 'The same value must not come twice.'),
  ],
});

interface Rule { text: string; ok: (x: string) => boolean; good: string[]; bad: [string, string][] }
const RULES: Rule[] = [
  { text: 'a stock code of two capital letters, a hyphen and four digits', ok: (x) => /^[A-Z]{2}-\d{4}$/.test(x), good: ['KT-4096', 'BR-0017', 'ZX-9000', 'AA-1111', 'MU-5820'], bad: [['RS-409', 'It has only three digits.'], ['rs-7096', 'Its letters are not capitals.'], ['RST-7096', 'It has three letters.'], ['RS7096', 'The hyphen is missing.']] },
  { text: 'a date in the form DD-MM-YYYY that exists in the calendar', ok: (x) => { const [d, m, y] = x.split('-').map(Number) as [number, number, number]; const t = new Date(Date.UTC(y, m - 1, d)); return /^\d\d-\d\d-\d{4}$/.test(x) && t.getUTCDate() === d && t.getUTCMonth() === m - 1; }, good: ['05-03-2026', '28-02-2026', '31-12-2025', '30-06-2026', '29-02-2024'], bad: [['31-06-2026', 'June has 30 days.'], ['29-02-2026', 'February had 28 days in 2026.'], ['12-25-2026', 'There is no month 25.'], ['2026-03-05', 'The year stands first.']] },
  { text: 'a percentage from 0 to 100, with at most one decimal', ok: (x) => /^\d+(\.\d)?$/.test(x) && Number(x) <= 100, good: ['0', '100', '7.5', '99.9', '42'], bad: [['100.5', 'It is above 100.'], ['-3', 'It is below 0.'], ['12.75', 'It has two decimals.'], ['forty', 'It is not a number.']] },
  { text: 'working hours of one day, as a number above 0 and not above 24', ok: (x) => /^\d+(\.\d)?$/.test(x) && Number(x) > 0 && Number(x) <= 24, good: ['8', '7.5', '24', '1', '12'], bad: [['25', 'A day has 24 hours.'], ['0', 'The number has to be above 0.'], ['eight', 'It is not a number.'], ['-2', 'Hours cannot be below 0.']] },
  { text: 'a six-digit PIN code that does not begin with 0', ok: (x) => /^[1-9]\d{5}$/.test(x), good: ['600001', '110011', '781005', '999999', '400070'], bad: [['60001', 'It has only five digits.'], ['060001', 'It begins with 0.'], ['60A001', 'It has a letter in it.'], ['6000011', 'It has seven digits.']] },
];
const refused = computedTextTemplate({
  id: 'D04.which-entry-is-refused',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const r = rng.pick(RULES);
    const [bad, why] = rng.pick(r.bad);
    const good = rng.shuffle(r.good).slice(0, 3);
    return {
      text: `A field accepts only ${r.text}. Four entries are typed in. Which one will be refused?`,
      hints: ['Test each entry against every part of the rule.'],
      working: [{ title: 'The entry refused', text: `${bad}: ${why}` }, { title: 'The others', text: `${good.join('; ')}: each fits the rule.` }],
      explanation: `${bad} breaks the rule. ${why}`,
      correct: bad,
      errors: good.map((g, i) => err(g, 'Chose an entry that fits the rule.', `The rule asks for ${r.text}, and ${g} is just that.`, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const r = RULES.find((x) => q.prompt.text.includes(x.text));
    const bad = q.options.filter((o) => r !== undefined && !r.ok(o.text));
    return bad.length === 1 ? (bad[0]?.text ?? '') : '';
  },
});

const CHECKS: Fact[] = [
  fact('Validation can show that an entry is possible, but not that it is true.', 'An entry that passes every validation check must be true.', 'An age of 34 passes, although the customer may be 43.'),
  fact('A drop-down list prevents entries that are not in the list.', 'A drop-down list prevents a wrong choice from the list.', 'The user can still pick the wrong line.'),
  fact('Limits that are too narrow will refuse correct entries.', 'The narrower the limits, the better the data.', 'A rare but true value must have a way in, for example after a second person has agreed.'),
  fact('A check at entry is cheaper than a correction later.', 'A correction later is cheaper than a check at entry.', 'Later the paper has been filed, and reports may already contain the error.'),
  fact('A range check cannot notice that 54 was typed in place of 45, if both lie between the limits.', 'A range check notices every slip of typing.', 'It only tests whether the number lies between the limits.'),
  fact('A consistency check needs at least two pieces of data to compare.', 'A consistency check looks at one field by itself.', 'It asks whether facts agree with one another, such as two dates.'),
  fact('A uniqueness check suits fields such as a bill number, and not fields such as a city.', 'A uniqueness check suits every field, including the city.', 'Many customers may live in one city, but a bill number belongs to one bill.'),
];
const valid = factTemplate({ id: 'D04.true-of-validation', conceptId: 'c6', difficulty: 'medium', about: 'data validation', facts: CHECKS, hints: ['Think of a slip of typing that each check would miss.'] });

// ---------------------------------------------------------------- c7

const quality: Fact[] = [
  fact('Valid data follow the rules set for them, such as limits and patterns.', 'Valid data are those that were entered by a senior person.', 'Rank does not make data valid. The rules do.'),
  fact('Accurate data agree with the facts.', 'Accurate data are those that have many decimals.', '3.14159 litres is of no use if the tank holds 5.'),
  fact('Data are consistent when two sources do not contradict each other.', 'Data are consistent when they never change.', 'A stock may change every hour. The two lists that show it must agree at the same time.'),
  fact('Data can be complete and still be wrong.', 'Data that are complete are also accurate.', 'Every field may hold something, and some of it may be false.'),
  fact('Clean data make for fewer complaints from customers and staff.', 'Clean data are of use only to the computer department.', 'Bills go to the right address, and nobody has to search for errors.'),
  fact('Errors that are counted by source show where the process should be improved.', 'Counting errors by source is of no use once they have been corrected.', 'If one counter causes half of them, that is the place to begin.'),
  fact('After cleaning, one should ask whether the data now make sense.', 'After cleaning, no further look at the data is needed.', 'A correction may itself be wrong, or a fault may have been missed.'),
];
const qualityTf = tfTemplate({ id: 'D04.tf-quality', conceptId: 'c7', difficulty: 'easy', facts: quality, hints: ['Valid, accurate, complete, consistent: four different things.'] });
const qualityFact = factTemplate({ id: 'D04.true-of-clean-data', conceptId: 'c7', difficulty: 'easy', about: 'the quality of data', facts: quality, hints: ['A value may follow the rules and still be false.'] });
const mix = statementsTemplate({ id: 'D04.statements-on-cleaning-and-checks', conceptId: 'c7', difficulty: 'complex', about: 'cleaning and checking data', facts: [...quality.slice(0, 5), ...CHECKS, ...GAPS.slice(0, 5)], hints: ['Look for words such as “every”, “never” and “must”.'] });

const CHAINS: Chain[] = [
  { scene: 'Two customer files are to be joined, and the average order is to be worked out.', steps: ['Write the names in the same way in both files', 'Join the files by these names', 'Delete customers who now stand twice', 'Work out the average order from the customers that remain', 'Tell the sales head the average'], why: 'Names must agree before files are joined by them, double entries show only in the joined file, and the average needs a file without them.' },
  { scene: 'A clinic wants the average weight of its patients.', steps: ['Copy the raw file and work on the copy', 'Turn all weights in the copy into kilograms', 'Mark weights that are impossible in kilograms', 'Ask the wards for the true values of the marked weights', 'Work out the average with the values received'], why: 'A limit in kilograms can be used only when all weights are in kilograms, and the average waits for the corrected values.' },
  { scene: 'A firm wants fewer wrong addresses in its files.', steps: ['Count the wrong addresses by the counter that entered them', 'Visit the counter with the largest count', 'Find out there how the errors arise', 'Change the entry form so that these errors cannot arise', 'Count again after a month to see whether the new form helps'], why: 'The count shows where to go, the visit shows the cause, and the new form can be tested only after it has been brought in.' },
  { scene: 'An auditor wants to test unusually large bills.', steps: ['Take out bills that were entered twice', 'Work out the quartiles of the bills that remain', 'Set the upper limit from the quartiles', 'List the bills above the limit', 'Compare the bills on the list with the orders'], why: 'Double entries would move the quartiles, the limit rests on the quartiles, and the list rests on the limit.' },
  { scene: 'A bank wants to fill gaps in the incomes of its customers.', steps: ['Ask the customers concerned for the missing incomes', 'Enter the answers that come in', 'Work out the average income of each trade, with these answers included', 'Put the average of the trade into each gap that remains', 'Mark the incomes filled in as estimates'], why: 'True values come first and enter the averages, only gaps that nobody could close get an average, and only filled values can be marked.' },
];
const order = orderTemplate({ id: 'D04.order-of-cleaning', conceptId: 'c7', difficulty: 'complex', chains: CHAINS, hints: ['Which step would go wrong if another had not been done yet?'] });

const EFFECT: Scene[] = [
  {
    stem: 'The bills 10, 12, 14 and 16 (in ₹ thousand) are followed by 148. The last should have been 14.8. What happens when it is corrected?',
    correct: 'The mean falls much, and the median stays at 14',
    wrong: [
      err('The mean and the median both fall much', 'Let the median follow the mean.', 'In order, the middle value is 14 before and 14 after.', true),
      err('The median falls much, and the mean stays', 'Exchanged the two.', 'The mean falls from 40 to 13.36.'),
      err('Both stay, as only one value has changed', 'Thought that one value cannot matter.', 'It enters the total from which the mean is made.'),
    ],
    why: 'Before: total 200, mean 40. After: total 66.8, mean 13.36. The middle value is 14 both times.',
  },
  {
    stem: 'In a file, 20 of 100 values are missing. They are all filled with the mean of the other 80. What happens to the mean and the standard deviation?',
    correct: 'The mean stays, and the standard deviation falls',
    wrong: [
      err('The mean and the standard deviation both stay', 'Saw only the centre.', 'Twenty values without any distance from the mean make the average distance smaller.', true),
      err('The mean rises, and the standard deviation stays', 'Thought that more values raise the mean.', 'Values equal to the mean do not move it.'),
      err('The mean stays, and the standard deviation rises', 'Turned the effect round.', 'The new values lie exactly at the centre, so the spread shrinks.'),
    ],
    why: 'Filled values sit at the centre. The centre does not move, but the data look more alike than they are.',
  },
  {
    stem: 'A list of debtors has some customers twice, always with the same balance. What does this do to the total and to the largest balance shown?',
    correct: 'The total is too high, and the largest balance is right',
    wrong: [
      err('The total and the largest balance are both too high', 'Let a double entry raise a single balance.', 'Each balance is right. It only stands there twice.', true),
      err('The total is right, and the largest balance is too high', 'Exchanged the two.', 'The same debt is added twice in the total.'),
      err('Both are right, since the balances are the same', 'Overlooked the adding up.', 'Two equal rows count twice in a total.'),
    ],
    why: 'A double row adds to every total and count, but does not change a highest or lowest value.',
  },
  {
    stem: 'A shop leaves the field “discount” empty when no discount was given. A new analyst deletes all rows with an empty field. What will the average discount per sale look like?',
    correct: 'Too high, since the sales without a discount are gone',
    wrong: [
      err('Too low, since rows were taken out', 'Took fewer rows for a lower average.', 'The rows taken out had a discount of zero, so the average of the rest is higher.', true),
      err('Right, since gaps must always be deleted', 'Followed a rule that does not exist.', 'Here the gap had a meaning: no discount.'),
      err('Impossible to work out with the rows that are left', 'Gave up too soon.', 'An average can be worked out, but it misleads.'),
    ],
    why: 'An empty field may carry a meaning. Ask what it stands for before you delete the row.',
  },
  {
    stem: 'An income field accepts any number from 0 to 10,00,00,000. An operator types ₹ 4,50,000 as ₹ 45,000. Which measure is most likely to find this?',
    correct: 'A comparison with the income in the tax return',
    wrong: [
      err('A range check with the same limits', 'Relied on the limits.', 'Both figures lie well inside them.', true),
      err('A check that the entry is a number', 'Relied on the kind of data.', 'The wrong entry is a number too.'),
      err('A check that no income comes twice', 'Took income for a unique field.', 'Two people may well earn the same.'),
    ],
    why: 'An entry that is possible but false can be found only by comparing it with another source.',
  },
  {
    stem: 'A program deletes a row if name and date of birth are the same as in another row. What is the danger in a file of 80 lakh people?',
    correct: 'Two people may share both, and one would be lost',
    wrong: [
      err('No danger, since a date of birth belongs to one person', 'Took the date for unique.', 'Hundreds of people are born every day in a large country, and names repeat.', true),
      err('The program will delete all the rows of the file', 'Expected too much.', 'Most rows differ in name or date.'),
      err('Names and dates cannot be compared by a program', 'Thought too little of programs.', 'Comparing them is easy. Judging them is not.'),
    ],
    why: 'With so many people, two real persons can have the same name and birthday. A number that is unique by design is safer.',
  },
  {
    stem: 'A town’s name was changed two years ago. Old records have the old name, new ones the new name. A report shows that the town’s sales have “stopped”. What is the fault?',
    correct: 'One town stands under two names',
    wrong: [
      err('The sales of the town are missing', 'Took a split for a gap.', 'They are there, under the other name.', true),
      err('The last sales of the town are outliers', 'Took a new name for a strange value.', 'The amounts are as usual.'),
      err('The sales of the town were entered twice', 'Took two names for double entries.', 'Each sale stands there once, either under the old or the new name.'),
    ],
    why: 'It is a structural error. A table that links both names to one code brings the sales together.',
  },
  {
    stem: 'After cleaning, the average delivery time is 2.1 days. Customers complain more than ever. The log shows that all deliveries above 10 days had been “cleaned out”. What went wrong?',
    correct: 'True values were removed because they were unpleasant',
    wrong: [
      err('The complaints are wrong, as the data are clean now', 'Trusted the clean file more than the customers.', 'The file is clean of the very cases that the customers complain about.', true),
      err('The average should have more decimals', 'Looked at the form of the figure.', '2.13 days would be just as misleading.'),
      err('The log should not have been kept', 'Blamed the record that showed the fault.', 'Without the log nobody would know what happened.'),
    ],
    why: 'Long deliveries are real. Removing them makes the figure look better and the service no quicker.',
  },
];
const effect = sceneTemplate({ id: 'D04.what-does-it-do-to-the-result', conceptId: 'c4', difficulty: 'complex', scenes: EFFECT, hints: ['Work it out on four or five small numbers.'] });

export const checkTemplates: Template[] = [complete, filled, gaps, check, refused, valid, qualityTf, qualityFact, mix, order, effect].map((t) => twoMarks(t as Template) as Template);
