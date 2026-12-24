/** U06 templates, first half: audit sampling and its methods (c1), what may go wrong with it (c2), and sampling in figures (c3). */
import { COUNT, RUPEES, amounts, count, rupees } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, figureTemplate, grab, item, scene, sceneTemplate, statementsTemplate, tfTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const methods = classifyTemplate({
  id: 'U06.which-method',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    random: { label: 'Simple random sampling', means: 'In simple random sampling every item has the same chance, and chance alone decides.' },
    stratified: { label: 'Stratified sampling', means: 'In stratified sampling the items are first put into groups of like items, and each group is sampled.' },
    systematic: { label: 'Systematic (interval) sampling', means: 'In systematic sampling items are taken at a fixed distance from each other, after a random start.' },
    value: { label: 'Monetary unit sampling', means: 'In monetary unit sampling each rupee has the same chance, so large items are chosen more often.' },
    stages: { label: 'Multi-stage sampling', means: 'In multi-stage sampling places are chosen first, and items within these places afterwards.' },
    judgement: { label: 'Judgement (non-statistical) sampling', means: 'In judgement sampling the auditor’s experience decides, and not chance.' },
  },
  ask: 'Which method of sampling is this?',
  hints: ['Does chance decide, a fixed distance, a grouping, the value, two steps, or experience?'],
  items: [
    item('A computer draws 60 invoice numbers by chance out of 5,000 that are much alike.', 'random', 'systematic', 'Chance alone decides on each of the 60.'),
    item('All vouchers get a number, and a table of random numbers picks the ones to be tested.', 'random', 'judgement', 'Each voucher has the same chance.'),
    item('Debts are divided into large, medium and small ones. Then 80%, 30% and 5% of the groups are tested.', 'stratified', 'stages', 'Groups of like items are formed first, and each group is sampled.'),
    item('Salaries of managers and of workers are treated as two separate groups, with a sample from each.', 'stratified', 'judgement', 'The two groups differ, so each has its sample.'),
    item('The first voucher is no. 17, chosen by chance, and then every 50th one follows.', 'systematic', 'random', 'After the start, the distance between the items is fixed.'),
    item('Every 30th name in the list of customers is chosen, beginning at a random name among the first 30.', 'systematic', 'stratified', 'A constant interval leads through the list.'),
    item('An invoice of ₹ 9 lakh has nine times the chance of an invoice of ₹ 1 lakh.', 'value', 'random', 'The chance goes with the value.'),
    item('The unit that is drawn is a single rupee, and the invoice in which it lies is tested.', 'value', 'systematic', 'Rupees are drawn and not invoices.'),
    item('Six of 80 shops are drawn by chance. In each of them 25 stock items are drawn and counted.', 'stages', 'stratified', 'Two draws follow each other: shops, then items.'),
    item('From 28 states five are drawn, from each of these three depots, and from each depot 20 bills.', 'stages', 'systematic', 'The draw goes down step by step.'),
    item('The auditor picks 15 payments that look odd, going by experience.', 'judgement', 'random', 'No chance is involved, and no conclusion can be measured by statistics.'),
    item('The auditor knows the client well and simply settles on the vouchers of March and October.', 'judgement', 'systematic', 'The choice rests on knowledge of the client.'),
  ],
});

const USE: Scene[] = [
  scene('A client has 12 debts above ₹ 1 crore and 9,000 debts below ₹ 5,000. Which plan fits best?', 'Test all 12 large debts, and a sample of the small ones', 'The items differ greatly, so they are put into groups. The few large ones are tested in full.', ['Draw 100 debts by chance from the whole list', 'Treated very different items alike.', 'Most likely none of the 12 large debts would be drawn.'], ['Test the 9,000 small debts, as they are more in number', 'Chose by number and not by value.', 'The large debts make up nearly all of the amount.'], ['Test none of them, as the list is too long for an audit', 'Gave up the test.', 'Sampling is made for long lists.']),
  scene('Controls over purchases have been tested and work well. What does this mean for the size of the sample of invoices?', 'It may be smaller than with weak controls', 'Good controls lower the risk that errors are in the books, so less evidence from the sample is needed.', ['It must be larger than with weak controls', 'Turned the relation round.', 'Weak controls call for more tests.'], ['It is the same, as size depends on the fee', 'Let the fee decide.', 'Risk and materiality decide.'], ['It can be nil, as no invoice needs a test', 'Went too far.', 'Material items need some substantive tests.']),
  scene('An invoice drawn for the sample cannot be found. The assistant takes the next one in the file in its place. What is wrong?', 'A missing item is a finding, and may stand for a false entry', 'If no other procedure can support the item, it is treated as a misstatement or as a failure of the control.', ['Nothing, as one invoice is as good as another one', 'Lost the most important finding.', 'The missing invoice may never have existed.'], ['The whole sample has to be thrown away and drawn once more', 'Went too far.', 'The other items remain valid.'], ['The assistant should have written the invoice again', 'Suggested making up evidence.', 'An auditor does not produce the client’s papers.']),
  scene('A mill makes sugar for only four months of the year. The auditor draws all sample items from July, a month without work. What is the main fault?', 'The sample does not stand for the year', 'Every item of the period should have a chance to be drawn. Most transactions lie in the four busy months.', ['The sample is too honest for a mill', 'Named no fault at all.', 'The fault lies in the choice of the month.'], ['July may never be used in any sample', 'Made a rule out of a case.', 'July may be a part of the sample.'], ['Sugar cannot be tested by sampling', 'Ruled out a useful method.', 'Its records can be sampled like others.']),
  scene('Every seventh day is chosen from the list of daily cash sales, starting on a Monday. What danger lies in this interval?', 'Only Mondays are tested, and Sundays never come up', 'If the interval fits a pattern in the list, the sample is one-sided. Another interval or a random draw avoids this.', ['Each day is tested twice, and the work is doubled', 'Misread the interval.', 'Every day chosen comes up once.'], ['The first day was chosen by the client', 'Named something that was not said.', 'The danger lies in the pattern.'], ['Seven is too small a number for an interval', 'Looked at the size of the number.', 'A small interval gives a larger sample.']),
  scene('Why should the auditor not tell the client in advance which 40 vouchers will be tested?', 'The vouchers could be put in order for the test', 'A sample is of use only if the tested items are like the others.', ['The client would have to pay for the telephone call', 'Named something of no weight.', 'The point is the value of the sample.'], ['The law forbids an auditor to speak about vouchers', 'Invented a ban.', 'Auditors ask for vouchers every day.'], ['The client might lose the other vouchers on purpose', 'Named a less likely danger.', 'The first danger lies in the 40 themselves.']),
  scene('For which of these is a sample out of place?', 'Three loans to directors in the year', 'Few, important and unusual items are tested one by one.', ['Eight thousand bills of a canteen', 'Rejected a typical use.', 'They are many and alike.'], ['Electricity meter readings of a town', 'Rejected a typical use.', 'They are many and alike.'], ['Daily attendance slips of 600 workers', 'Rejected a typical use.', 'They are many and alike.']),
  scene('The auditor sets the tolerable misstatement for debtors lower than last year. All else is the same. What follows for the sample?', 'A larger sample is needed', 'The less error can be accepted, the more evidence is needed that the error is not above it.', ['A smaller sample is enough', 'Turned the relation round.', 'A smaller sample gives a less exact result.'], ['The same sample will do', 'Saw no link between limit and size.', 'The limit is one of the factors that fix the size.'], ['No sample can be drawn', 'Gave up the test.', 'The method stays the same.']),
];
const useIt = sceneTemplate({ id: 'U06.sampling-in-practice', conceptId: 'c1', difficulty: 'medium', scenes: USE, hints: ['Does the sample stand for the whole? What do risk, value and tolerable error ask for?'] });

// ---------------------------------------------------------------- c2

const RISK: Fact[] = [
  fact('Sampling risk is the risk that the sample leads to another conclusion than a test of all items would.', 'Sampling risk is the risk that the client will not supply the sample in time.', 'A part is never an exact picture of the whole.'),
  fact('A larger sample lowers sampling risk.', 'A larger sample raises sampling risk.', 'The nearer the sample comes to the whole, the better it stands for it.'),
  fact('Non-sampling risk can arise even if every item is tested.', 'Non-sampling risk disappears if every item is tested.', 'An assistant can overlook a false voucher in a full test too.'),
  fact('Training, review and care lower non-sampling risk.', 'Only a larger sample lowers non-sampling risk.', 'It comes from human error and from unsuitable tests, not from the size of the sample.'),
  fact('Using the wrong test for the purpose is an example of non-sampling risk.', 'Using the wrong test for the purpose is an example of sampling risk.', 'The error would be made with any sample.'),
  fact('To take controls for better than they are is a danger for the opinion of the auditor.', 'To take controls for better than they are is a danger only for the hours of the auditor.', 'The auditor then does too little work and may miss a misstatement.'),
  fact('To take controls for worse than they are leads to needless extra work.', 'To take controls for worse than they are leads to too little work.', 'The audit becomes less efficient, but the opinion is not in danger.'),
  fact('A sample from which the whole is to be judged should give every item a chance of being drawn.', 'A sample from which the whole is to be judged should be drawn from the easiest items.', 'If some items can never be drawn, nothing can be said about them.'),
  fact('Statistical sampling allows sampling risk to be measured.', 'Judgement sampling allows sampling risk to be measured by the laws of chance.', 'Chance follows known laws. A personal choice does not.'),
  fact('The auditor answers for the opinion even if the sample contained no error.', 'The auditor is free of responsibility if the sample contained no error.', 'The design and the size of the sample are the auditor’s own decisions.'),
];
const riskTf = tfTemplate({ id: 'U06.tf-risk-of-sampling', conceptId: 'c2', difficulty: 'easy', facts: RISK, hints: ['Would the error also be possible in a test of all items?'] });
const riskStatements = statementsTemplate({ id: 'U06.statements-on-sampling-risk', conceptId: 'c2', difficulty: 'complex', about: 'sampling and non-sampling risk', facts: RISK, hints: ['Sampling risk comes from testing a part. Non-sampling risk comes from people and unsuitable tests.'] });
const riskKind = classifyTemplate({
  id: 'U06.which-sampling-risk',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    opinion: { label: 'Sampling risk that endangers the opinion', means: 'The opinion is in danger when the sample looks better than the whole is.' },
    effort: { label: 'Sampling risk that only causes extra work', means: 'Extra work follows when the sample looks worse than the whole is.' },
    human: { label: 'Non-sampling risk', means: 'Non-sampling risk comes from human error or an unsuitable test, whatever the sample.' },
    none: { label: 'None: the conclusion is right', means: 'No risk has come true when the sample shows the same as the whole.' },
  },
  ask: 'Which risk has come true here?',
  hints: ['Compare what the sample said with the truth. Then ask whether the sample or the person was at fault.'],
  items: [
    item('The sample showed no missing approval, but approvals were missing on every tenth voucher of the year.', 'opinion', 'effort', 'The controls were taken for better than they are.'),
    item('The 50 debts drawn were all correct. By bad luck, none of the many false ones was drawn.', 'opinion', 'human', 'The sample looked better than the whole.'),
    item('Two errors in the sample made the auditor think that stock was badly wrong. A full count showed that they were the only ones.', 'effort', 'opinion', 'The sample looked worse than the whole, and the count was extra work.'),
    item('The only three unsigned vouchers of the year happened to fall into the sample, so the auditor wrongly held the control to be weak.', 'effort', 'human', 'More tests follow than were needed.'),
    item('The sample contained a voucher with a forged date, but the assistant did not notice it.', 'human', 'opinion', 'The item was drawn. The person missed the error.'),
    item('To find sales that had been left out, the auditor tested entries in the sales book.', 'human', 'opinion', 'The test does not suit the purpose. A larger sample would not help.'),
    item('A tired assistant added up the errors in the sample wrongly.', 'human', 'effort', 'It is a slip in the auditor’s own work.'),
    item('The sample showed errors in 2% of the bills. A later test of all bills showed 2% as well.', 'none', 'opinion', 'Part and whole agree.'),
    item('The sample led the auditor to think that the control worked, and it did work all year.', 'none', 'effort', 'The conclusion fits the facts.'),
  ],
});

// ---------------------------------------------------------------- c3

const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
const interval = figureTemplate({
  id: 'U06.item-by-interval',
  conceptId: 'c3',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [n, k] = [rng.pick([20, 25, 30, 40, 50, 60, 80]), rng.pick([15, 20, 25, 30, 40, 50, 75])];
    const [first, m] = [rng.int(3, k - 2), rng.int(4, 12)];
    const answer = first + (m - 1) * k;
    if (m === first) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. has ${count(n * k)} purchase vouchers, numbered from 1. The auditor wants a systematic sample of ${n}. The first voucher, no. ${first}, was drawn by chance from the first interval. What is the number of the ${ordinal(m)} voucher in the sample?`,
      hints: ['First find the distance between two vouchers of the sample.', `From the first to the ${ordinal(m)} voucher there are ${m - 1} steps.`],
      working: [
        { title: 'Interval', text: `${count(n * k)} ÷ ${n} = ${k}` },
        { title: `The ${ordinal(m)} voucher`, text: `${first} + ${m - 1} × ${k} = ${count(answer)}` },
      ],
      explanation: `The interval is ${k}, and ${m - 1} steps lead from no. ${first} to no. ${count(answer)}.`,
      answer,
      errors: [
        err(first + m * k, `Took ${m} steps from the first voucher.`, `The first voucher is already one of the ${m}, so there are ${m - 1} steps.`, true),
        err(m * k, 'Started from nought and not from the first voucher.', `The sample begins with no. ${first}.`),
        err((m - 1) * k, 'Left out the number of the first voucher.', `The steps are added to no. ${first}.`),
        err(first + (m - 1) * n, 'Used the size of the sample as the interval.', 'The interval is the number of vouchers divided by the size of the sample.'),
        err(first + (m - 2) * k, 'Took one step too few.', `There are ${m - 1} steps from the first to the ${ordinal(m)} voucher.`),
      ],
    };
  },
  check: (q) => {
    const [total, n, first, m] = [grab(q, /has ([\d,]+) purchase/), grab(q, /sample of (\d+)/), grab(q, /voucher, no\. (\d+),/), grab(q, /number of the (\d+)/)];
    return first + (m - 1) * (total / n);
  },
});

const VALUE_NOTE = 'The misstatement in the sample is projected in the ratio of value.';
const drawSample = (rng: Parameters<Parameters<typeof figureTemplate>[0]['build']>[0]) => {
  const ratio = rng.pick([4, 5, 8, 10, 12]);
  const sampleValue = 100_000 * rng.int(8, 40);
  const found = 1000 * rng.int(6, 45);
  const [items, drawn] = [rng.pick([600, 900, 1200, 1500, 2400]), rng.pick([30, 40, 50, 60, 100])];
  return { ratio, sampleValue, found, items, drawn, total: ratio * sampleValue, projected: ratio * found };
};
const projection = figureTemplate({
  id: 'U06.projected-misstatement',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const { ratio, sampleValue, found, items, drawn, total, projected } = drawSample(rng);
    const byNumber = (found * items) / drawn;
    if (byNumber === projected || !Number.isInteger(byNumber)) return null;
    return {
      text: `Debts of ${rng.pick(COMPANIES)} Ltd. come to ${rupees(total)} on ${count(items)} accounts. The auditor tests ${drawn} accounts with a value of ${rupees(sampleValue)} and finds that they are overstated by ${rupees(found)}. What misstatement is projected for all debts?`,
      conventions: [VALUE_NOTE],
      hints: ['How many times as large is the whole, in rupees, as the sample?'],
      working: [
        { title: 'Ratio of value', text: `${rupees(total)} ÷ ${rupees(sampleValue)} = ${ratio}` },
        { title: 'Projection', text: `${rupees(found)} × ${ratio} = ${rupees(projected)}` },
      ],
      explanation: `The sample is one part in ${ratio} of the value, so its misstatement stands for ${rupees(projected)} in the whole.`,
      answer: projected,
      errors: [
        err(found, 'Took the misstatement of the sample for that of the whole.', 'The accounts that were not tested may be wrong in the same way.', true),
        err(byNumber, 'Projected in the ratio of the number of accounts.', 'The question asks for the ratio of value.'),
        err(projected - found, 'Left out the misstatement in the sample itself.', 'The projection covers all debts, tested and not tested.'),
        err(projected + found, 'Counted the sample twice.', 'The projection already contains the misstatement found.'),
      ],
    };
  },
  check: (q) => { const [total = NaN, sample = NaN, found = NaN] = amounts(q); return (found * total) / sample; },
});

const verdict = (projected: number, limit: number, flip = false) => `${rupees(projected)}, so debts ${(projected > limit) !== flip ? 'need more work' : 'can be accepted'}`;
const tolerable = computedTextTemplate({
  id: 'U06.projected-against-tolerable',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const { ratio, sampleValue, found, total, projected } = drawSample(rng);
    const limit = Math.round((projected * rng.pick([0.4, 0.6, 0.7, 1.6, 1.9, 2.5])) / 10_000) * 10_000;
    if (limit <= found || Math.abs(limit - projected) < 0.2 * projected) return null;
    const rest = projected - found;
    return {
      text: `Debts of ${rng.pick(COMPANIES)} Ltd. come to ${rupees(total)}. In a sample worth ${rupees(sampleValue)}, chosen to stand for the whole, the auditor finds an overstatement of ${rupees(found)}. For debts, a misstatement of up to ${rupees(limit)} can be tolerated. What is the projected misstatement, and what follows?`,
      conventions: [VALUE_NOTE],
      hints: ['Project first. Compare afterwards.'],
      working: [
        { title: 'Projection', text: `${rupees(found)} × ${rupees(total)} ÷ ${rupees(sampleValue)} = ${rupees(found)} × ${ratio} = ${rupees(projected)}` },
        { title: 'Comparison', text: `${rupees(projected)} is ${projected > limit ? 'more' : 'less'} than ${rupees(limit)}.` },
      ],
      explanation: projected > limit ? `The projected ${rupees(projected)} is above ${rupees(limit)}. The auditor asks for a correction, tests more accounts or uses other procedures.` : `The projected ${rupees(projected)} is well below ${rupees(limit)}. The error found is still put on the list of misstatements.`,
      correct: verdict(projected, limit),
      errors: [
        err(verdict(found, limit), 'Took the misstatement of the sample for that of the whole.', 'It has to be projected to the whole first.', true),
        err(verdict(projected, limit, true), 'Projected correctly and drew the wrong conclusion.', `Compare ${rupees(projected)} with ${rupees(limit)}.`),
        err(verdict(rest, limit, rest <= limit), rest > limit ? 'Left out the misstatement in the sample itself.' : 'Left out the misstatement in the sample itself, and misread the comparison.', 'The projection covers tested and untested debts.'),
      ],
    };
  },
  check: (q) => { const [total = NaN, sample = NaN, found = NaN, limit = NaN] = amounts(q); return verdict((found * total) / sample, limit); },
});

export const samplingTemplates = asTwoMarks(methods, useIt, riskTf, riskStatements, riskKind, interval, projection, tolerable);
