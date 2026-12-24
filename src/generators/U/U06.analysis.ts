/** U06 templates, second half: audit techniques (c4), analytical procedures (c5) with expected figures (c6), and the trial balance with its groupings (c7). */
import { RUPEES, amounts, grab, percents, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, item, scene, sceneTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c4

const technique = classifyTemplate({
  id: 'U06.which-technique',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    routine: { label: 'Routine checking', means: 'Routine checking goes over totals, postings and balances for their arithmetic.' },
    test: { label: 'Test checking', means: 'Test checking examines a few of many like items and judges all by them.' },
    depth: { label: 'Audit in depth', means: 'Audit in depth follows a few chosen transactions through every stage, with all their papers.' },
    cutoff: { label: 'Cut-off examination', means: 'A cut-off examination separates the transactions of one year from those of the next.' },
    surprise: { label: 'Surprise checking', means: 'Surprise checking is made without notice.' },
  },
  ask: 'Which audit technique is this?',
  hints: ['Sums, a few of many, one item through all stages, the line between two years, or without notice?'],
  items: [
    item('An assistant adds up the cash book again and follows its totals into the ledger.', 'routine', 'test', 'Castings and postings are being gone over.'),
    item('Balances carried forward from one page to the next are compared.', 'routine', 'cutoff', 'It is a check of the arithmetic of the books.'),
    item('Out of 4,000 bills of the same kind, 80 are examined, and all are judged by them.', 'test', 'routine', 'A part stands for the whole.'),
    item('Since controls are good, only two weeks of petty cash vouchers are looked at.', 'test', 'surprise', 'A few of many like items are examined.'),
    item('For five purchases, the auditor examines request, order, receipt note, invoice, entry and payment.', 'depth', 'test', 'Each chosen transaction is followed from beginning to end with its papers.'),
    item('A few large sales are examined at every stage, from the customer’s order to the money in the bank.', 'depth', 'cutoff', 'The whole life of a transaction is looked at.'),
    item('The last delivery notes of March and the first of April are compared with the sales book.', 'cutoff', 'test', 'The question is to which year each sale belongs.'),
    item('Goods on their way on 31 March are looked into, to see in which year the purchase was entered.', 'cutoff', 'depth', 'It is about the line between two years.'),
    item('The auditor turns up one morning without a word and counts the cash.', 'surprise', 'routine', 'Nobody could prepare for the visit.'),
    item('A branch is visited on a day that was not announced, and its stock of gold is counted.', 'surprise', 'test', 'The staff did not know of the visit.'),
  ],
});

const TECH: Scene[] = [
  scene('For which area is test checking least suitable?', 'Four contracts of lease signed in the year', 'Few, unusual and legally important items are looked at one by one.', ['Bus tickets sold by 300 conductors', 'Rejected a typical use.', 'They are many and alike.'], ['Milk bills of a town dairy', 'Rejected a typical use.', 'They are many and alike.'], ['Wage slips of a large mill', 'Rejected a typical use.', 'They are many and alike.']),
  scene('Routine checking of a ledger found no error at all. What does this show?', 'The sums and postings are right, but false entries may remain', 'A forged voucher is added up as correctly as a true one.', ['The accounts give a true and fair view in every respect', 'Drew too much from arithmetic.', 'Right sums can rest on false entries.'], ['No fraud has taken place in the year', 'Drew too much from arithmetic.', 'A careful thief keeps the sums right.'], ['Routine checking is useless and may be left out', 'Threw away a useful step.', 'It finds simple errors and prepares the ground.']),
  scene('Before relying on controls over purchases, the auditor follows one purchase through the whole system to see how it really works. What is this called, and what is it for?', 'A walk-through, to understand the system', 'The auditor learns whether the system works as it was described. The amount of the purchase does not matter.', ['A cut-off, to separate two years', 'Took it for a test at the year end.', 'The date plays no part here.'], ['A surprise check, to catch a thief', 'Took it for an unannounced visit.', 'Nothing was said of a visit without notice.'], ['A projection, to measure the error', 'Took it for a step in sampling.', 'One item cannot stand for all.']),
  scene('The client’s staff always know the week of the audit. Books are perfect in that week. What should the auditor add?', 'Visits without notice, at dates that change', 'Surprise shows how the work is done on an ordinary day.', ['A longer visit in the same week of the year', 'Kept the pattern.', 'The staff would again be prepared.'], ['A letter that asks for perfect books all year', 'Relied on a request.', 'A letter tests nothing.'], ['Nothing, since perfect books need no other test', 'Was content with a good show.', 'The other 51 weeks are unknown.']),
  scene('Which three steps make up an audit in depth?', 'Review the controls, choose a few transactions, follow each to the end', 'The choice and the number depend on how good the controls are.', ['Add up the books, count the pages, and sign the report', 'Named clerical steps.', 'Nothing is followed through its stages.'], ['Choose all transactions, look at one paper of each, and stop', 'Turned the idea round.', 'It takes few transactions and all of their papers.'], ['Ask the staff, write down the answers, and accept each of them', 'Relied on words.', 'The stages are followed in the papers.']),
  scene('In a small shop with 200 transactions a year and no controls, which approach is sensible?', 'Examine all or most of the transactions', 'With few items and no controls, a small sample would save little and leave a high risk.', ['Examine two of them, and judge the rest by these', 'Used too small a sample.', 'Without controls, two items say little.'], ['Examine none, as the shop is too small for an audit', 'Tied the audit to size.', 'The accounts still need support.'], ['Wait until there are 2,000 transactions in the year', 'Put off the work.', 'The report is on this year.']),
  scene('Goods were sent on approval on 25 March. The customer accepted them on 6 April. In which year is the sale, as a rule, and which technique brings this to light?', 'The next year; a cut-off examination', 'Until the customer accepts, there is no sale. The papers around the year end show it.', ['This year; a cut-off examination', 'Took the sending of goods for the sale.', 'On 31 March the goods still belonged to the seller.'], ['This year; a check of all totals', 'Chose the wrong year and the wrong test.', 'Totals do not show when the customer accepted.'], ['The next year; a count of the cash', 'Chose a test that does not bear on it.', 'Cash says nothing about goods on approval.']),
  scene('An assistant ticks all postings in green, and the client’s clerk owns a green pen as well. What is the danger?', 'Figures could be changed later and ticked by the clerk', 'Audit ticks should be of a kind that others cannot copy unnoticed, and totals should be noted at the end of the visit.', ['Green ink fades more quickly than blue ink does', 'Named something of no weight.', 'The danger is a false tick.'], ['The clerk could learn how to do an audit', 'Named something harmless.', 'The point is the safety of the figures checked.'], ['Postings may be ticked only by the partner', 'Invented a rule.', 'Assistants do this work.']),
];
const techScenes = sceneTemplate({ id: 'U06.right-technique', conceptId: 'c4', difficulty: 'medium', scenes: TECH, hints: ['What can this technique show, and what can it not show?'] });

/** Sales around the year end: what was entered too early and what was left out. */
const cutoff = figureTemplate({
  id: 'U06.sales-after-cut-off',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const book = 100_000 * rng.int(30, 90);
    const [early, late, approval] = [1000 * rng.int(80, 320), 1000 * rng.int(80, 320), 1000 * rng.int(50, 160)];
    if (new Set([early, late, approval]).size < 3 || Math.abs(early - late) < 10_000 || late - early === approval || early + approval === late) return null;
    const answer = book - early + late - approval;
    if (answer === book) return null;
    return {
      text: `The sales book of ${rng.pick(COMPANIES)} Ltd. shows sales of ${rupees(book)} for the year to 31 March 2026. A cut-off examination brings the facts in the table to light. A sale is made when the goods leave the store or, for goods sent on approval, when the customer accepts them. What are the correct sales of the year?`,
      tables: [{ head: ['Finding', 'Amount'], rows: [['Goods that left on 3 April, entered in March', rupees(early)], ['Goods that left on 30 March, entered in April', rupees(late)], ['Goods sent on approval in March and entered as sales, not yet accepted on 31 March', rupees(approval)]] }],
      hints: ['Take the findings one by one: does the sale belong to this year?', 'Is it already in the figure of the sales book?'],
      working: [
        { title: 'Take out', text: `Goods that left in April ${rupees(early)}, and goods not yet accepted ${rupees(approval)}` },
        { title: 'Bring in', text: `Goods that left in March ${rupees(late)}` },
        { title: 'Correct sales', text: `${rupees(book)} − ${rupees(early)} − ${rupees(approval)} + ${rupees(late)} = ${rupees(answer)}` },
      ],
      explanation: `Two amounts were entered too early and one was left out. The correct sales are ${rupees(answer)}.`,
      answer,
      errors: [
        err(book - early + late, 'Left the goods on approval among the sales.', 'The customer had not accepted them by 31 March.', true),
        err(book + early - late - approval, 'Exchanged the two findings on dates.', 'What left in April is taken out, and what left in March is brought in.'),
        err(book - early - approval, 'Left out the goods of 30 March.', 'They left the store in this year, so their sale belongs to it.'),
        err(book - early - late - approval, 'Took out all three amounts.', 'The goods of 30 March are missing in the sales book, so they are added.'),
        err(book + late - approval, 'Left the goods of 3 April among the sales.', 'They left the store after the end of the year.'),
      ],
    };
  },
  check: (q) => amounts(q)[0]! - val(q, 'Goods that left on 3 April, entered in March') + val(q, 'Goods that left on 30 March, entered in April') - val(q, 'Goods sent on approval in March and entered as sales, not yet accepted on 31 March'),
});

// ---------------------------------------------------------------- c5

const ANALYSIS: Fact[] = [
  fact('Analytical procedures judge figures by relationships that one may expect between them.', 'Analytical procedures judge figures by adding up each column of the ledger again.', 'Rent goes with the number of flats, and freight with the goods sent.'),
  fact('Analytical procedures may use facts that are not in money, such as workers or kilometres.', 'Analytical procedures may use amounts of money only.', 'The number of workers says much about wages.'),
  fact('Analytical procedures help in planning, in testing and at the end of the audit.', 'Analytical procedures may be used only after the report has been signed.', 'They point to risks, give evidence on amounts, and show whether the accounts make sense as a whole.'),
  fact('A figure that agrees with what was expected can still be wrong.', 'A figure that agrees with what was expected is proved to be right.', 'Two errors may cancel each other, or the expectation may be wrong too.'),
  fact('An unexpected change calls for questions, and for evidence that supports the answers.', 'An unexpected change proves a fraud, so no questions are needed.', 'There may be a good reason. But the word of the management alone is not enough.'),
  fact('A figure that has not changed is a warning sign if a change was to be expected.', 'A figure without any change since last year is free from suspicion.', 'If the rate of interest has doubled, the same interest as last year needs an explanation.'),
  fact('An expected figure is only as good as the data from which it is worked out.', 'An expected figure is right even if it is worked out from unreliable data.', 'The auditor has to ask where the data come from and who prepared them.'),
  fact('Comparison with other firms of the same trade is an analytical procedure.', 'Comparison with other firms of the same trade is not allowed to an auditor.', 'Prior years, budgets, the trade and the auditor’s own estimates can all serve as a yardstick.'),
  fact('The gap that can be accepted without further questions is fixed with materiality and risk in mind.', 'The gap that can be accepted without further questions is fixed by the client.', 'The higher the risk, the smaller the gap that the auditor lets pass.'),
];
const analysis = factTemplate({ id: 'U06.true-of-analytical-procedures', conceptId: 'c5', difficulty: 'easy', about: 'analytical procedures', facts: ANALYSIS, hints: ['What is compared with what, when, and what does the result prove?'] });

const tools = classifyTemplate({
  id: 'U06.which-comparison',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    trend: { label: 'Trend analysis', means: 'Trend analysis follows one item over several periods.' },
    ratio: { label: 'Ratio analysis', means: 'Ratio analysis sets one item of the accounts against another, as gross profit against sales.' },
    reason: { label: 'Test of reasonableness', means: 'A test of reasonableness works out an expected amount, often from facts that are not in money.' },
    budget: { label: 'Comparison with the budget', means: 'A comparison with the budget sets the result against the plan.' },
    trade: { label: 'Comparison with the trade', means: 'A comparison with the trade sets the figures against those of like firms.' },
  },
  ask: 'Which kind of analytical procedure is this?',
  hints: ['Over time, one item against another, an expected amount, a plan, or other firms?'],
  items: [
    item('Repairs of the last six years are set side by side, and the jump in the sixth is looked into.', 'trend', 'ratio', 'One item is followed over the years.'),
    item('Monthly sales are drawn as a line, and March stands out.', 'trend', 'budget', 'One item is followed over the months.'),
    item('Gross profit is divided by sales, and the result is studied.', 'ratio', 'trend', 'Two items of the accounts are set against each other.'),
    item('Debtors are divided by the credit sales of a day, to see how many days customers take to pay.', 'ratio', 'reason', 'Two items of the accounts are set against each other.'),
    item('Hostel fees are worked out as rooms × monthly fee × months let, and held against the ledger.', 'reason', 'ratio', 'An expected amount is built from facts outside the ledger.'),
    item('The cost of diesel is worked out from the kilometres driven and the use per kilometre.', 'reason', 'trend', 'Facts that are not in money lead to an expected amount.'),
    item('Advertising is ₹ 40 lakh, but only ₹ 15 lakh had been planned. The auditor asks why.', 'budget', 'trend', 'The result is held against the plan.'),
    item('The sales of each branch are compared with the targets that the board had set in April.', 'budget', 'trade', 'Targets set in advance are the yardstick.'),
    item('A paper mill spends ₹ 90 lakh on repairs, while like mills of the same size report about ₹ 50 lakh.', 'trade', 'budget', 'Other firms are the yardstick.'),
    item('The wage bill is set beside the average that is published for works of this size in the cement industry.', 'trade', 'budget', 'The industry is the yardstick.'),
  ],
});

const ODD: Scene[] = [
  scene('Sales rose by 40%, but the electricity used by the only factory fell by 10%. No machine was replaced and no goods were bought in. What may lie behind it?', 'Sales may contain false entries, so deliveries are tested', 'More goods should have needed more power. The two figures do not fit each other.', ['Nothing, as power and sales are in different accounts', 'Saw no link between related facts.', 'Goods that are sold must first be made.'], ['The electricity bill must be wrong, as sales cannot be', 'Trusted one figure without reason.', 'The bill comes from outside, the sales from the client.'], ['The factory has become a better one, so the point is settled', 'Accepted a guess.', 'Nothing in the factory has changed.']),
  scene('Interest rates on the client’s loans went up from 8% to 12% in the first week of the year. The loans stayed the same, and so did the interest in the accounts. What should the auditor think?', 'The interest should have risen by half; some may be missing', '12% on the same loan is one and a half times as much as 8%. Here the lack of change is the warning.', ['The interest is right, as it agrees with last year', 'Looked for changes only.', 'A figure can be wrong because it did not change.'], ['The interest should have fallen, so too much was booked', 'Turned the relation round.', 'A higher rate leads to more interest.'], ['The rate has no effect until the loan has been repaid', 'Misunderstood interest.', 'It runs all the time.']),
  scene('The gross profit ratio fell from 30% to 21%. The owner says, “Prices of material rose.” The auditor finds that they rose by 2%. What next?', 'Look further, as a rise of 2% explains only a small part', 'Sales left out, goods stolen or stock left out of the count could be behind it.', ['Accept it, as prices of material did in fact rise', 'Took a part for the whole.', 'The size of the reason has to fit the size of the change.'], ['Accept it, as the owner knows the business best', 'Relied on the word of the person concerned.', 'Sales may have been hidden to save tax.'], ['Correct the ratio to 30% in the accounts', 'Changed the result and left the cause.', 'The accounts belong to the management.']),
  scene('An auditor compares wages with last year: +1%. The number of workers rose by 25%, at unchanged pay. What is the best comment?', 'The comparison with last year alone hides the problem', 'With a quarter more workers, wages should have risen by about a quarter. The right yardstick shows the gap.', ['A change of 1% is small, so wages can be accepted', 'Used too simple a yardstick.', 'The expected change was 25% and not nought.'], ['Wages should have fallen, as more workers share them', 'Misunderstood how pay works.', 'Every worker is paid.'], ['The number of workers is no matter for an auditor', 'Left out a fact that is not in money.', 'Such facts often give the best yardstick.']),
  scene('The expected commission is ₹ 18 lakh. The ledger shows ₹ 17.9 lakh. The rates used for the expectation came from the sales head, who earns the commission. What is the weak point?', 'The yardstick comes from a person with an interest in it', 'The data behind an expectation have to be reliable. The rates should be taken from the contracts.', ['The gap of ₹ 0.1 lakh, which has to be explained at once', 'Looked at the small gap.', 'A small gap says little if the yardstick is doubtful.'], ['There is none, as the two figures nearly agree', 'Was satisfied with agreement.', 'Both may rest on the same wrong rates.'], ['Commission may never be tested by a comparison', 'Ruled out a useful method.', 'It goes well with sales and rates.']),
  scene('For which item does an expected figure give the best evidence?', 'Rent of 60 equal flats at a fixed rent', 'The relationship is stable, and the facts can be checked. So the expected figure is close.', ['Gifts received by a temple in the year', 'Chose an item that nobody can foresee.', 'Gifts depend on many people and events.'], ['Loss of goods in a flood', 'Chose an event that happens once.', 'There is no pattern to rely on.'], ['Legal fees for a rare dispute', 'Chose an item without a pattern.', 'The course of a dispute cannot be foreseen.']),
  scene('At the end of the audit, every account has been tested and found right. Yet the profit has doubled while all like firms lost money. What should the auditor do?', 'Look for the reason before signing, as the whole does not make sense', 'A last look at the accounts as a whole is part of SA 520. A result that does not fit may point to a missed risk.', ['Sign, as each of the accounts has been tested by itself', 'Saw the parts and not the whole.', 'Something may have been missed in all of them.'], ['Sign, and wish the company well for the coming year', 'Took a warning for good news.', 'The reason has to be understood first.'], ['Refuse to sign, as a rising profit is a proof of fraud', 'Jumped to a conclusion.', 'There may be a good reason.']),
  scene('The auditor plans to test 5,000 toll receipts one by one. A colleague suggests: number of vehicles × rate, from the counter in the road. When is this the better test?', 'When the counter works well and nobody at the booth can change it', 'Then an independent fact gives an expected total, and receipts that were never written show up as well.', ['When the counter is read and written down by the booth staff alone', 'Chose a source under the influence of the people tested.', 'They could change the count as easily as the receipts.'], ['In no case, as only receipts are evidence', 'Narrowed evidence to vouchers.', 'The missing receipts are just what a test of receipts cannot find.'], ['In every case, as a calculation is always better than a voucher', 'Made a rule out of a case.', 'It depends on the data.']),
];
const odd = sceneTemplate({ id: 'U06.does-the-figure-make-sense', conceptId: 'c5', difficulty: 'complex', scenes: ODD, hints: ['What should the figure have done, given what else happened?'] });

// ---------------------------------------------------------------- c6

const MONTHS_LEFT = [['1 July', 9], ['1 August', 8], ['1 December', 4], ['1 January', 3]] as const;
const interest = figureTemplate({
  id: 'U06.expected-interest',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [loan, more] = [100_000 * rng.int(12, 60), 100_000 * rng.int(6, 30)];
    const [date, m] = rng.pick(MONTHS_LEFT);
    const rate = rng.pick([8, 9, 10, 12]);
    const [first, second] = [(loan * rate) / 100, (more * rate * m) / 1200];
    const answer = first + second;
    if (!Number.isInteger(second)) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. owed its bank ${rupees(loan)} on 1 April. On ${date} it borrowed another ${rupees(more)}. Nothing was repaid before 31 March. The rate is ${rate}% a year. What interest should the auditor expect in the accounts for the year to 31 March?`,
      hints: [`For how many months did the second loan run?`],
      working: [
        { title: 'First loan', text: `${rupees(loan)} × ${rate}% = ${rupees(first)}` },
        { title: 'Second loan', text: `${rupees(more)} × ${rate}% × ${m} ÷ 12 = ${rupees(second)}` },
        { title: 'Expected interest', text: `${rupees(first)} + ${rupees(second)} = ${rupees(answer)}` },
      ],
      explanation: `The second loan ran for ${m} months. An amount in the ledger that is far from ${rupees(answer)} needs an explanation.`,
      answer,
      errors: [
        err(((loan + more) * rate) / 100, 'Charged a full year on the second loan.', `It ran only from ${date}, which is ${m} months.`, true),
        err(first, 'Left out the second loan.', 'Interest runs on it from the day on which it was taken.'),
        err(first + (more * rate * (12 - m)) / 1200, 'Counted the months before the second loan was taken.', `From ${date} to 31 March there are ${m} months.`),
        err(((loan + more / 2) * rate) / 100, 'Took half a year for the second loan.', `The average of the opening and the closing balance fits only a loan taken in the middle of the year.`),
      ],
    };
  },
  check: (q) => { const [loan = NaN, more = NaN] = amounts(q); const m = MONTHS_LEFT.find(([d]) => q.prompt.text.includes(`On ${d} it`))?.[1] ?? NaN; return ((percents(q)[0] ?? NaN) / 100) * (loan + (more * m) / 12); },
});

const sales = figureTemplate({
  id: 'U06.expected-sales-from-margin',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = rng.pick([20, 25, 30, 36, 40]);
    const expected = 100_000 * rng.int(40, 160);
    const cost = (expected * (100 - g)) / 100;
    const book = expected - 100_000 * rng.int(3, 12);
    return {
      text: `In past years the gross profit of ${rng.pick(COMPANIES)} Ltd. was ${g}% of sales. Prices and costs have not changed. This year the cost of goods sold is ${rupees(cost)}, and the books show sales of ${rupees(book)}. What sales would the auditor expect?`,
      hints: [`If gross profit is ${g}% of sales, what part of sales is the cost?`],
      working: [
        { title: 'Cost as a part of sales', text: `100% − ${g}% = ${100 - g}%` },
        { title: 'Expected sales', text: `${rupees(cost)} ÷ ${100 - g}% = ${rupees(expected)}` },
      ],
      explanation: `The books show ${rupees(expected - book)} less than expected. Sales may have been left out, or goods may have been lost. The auditor looks into it.`,
      answer: expected,
      errors: [
        err((cost * (100 + g)) / 100, `Added ${g}% to the cost.`, `The ratio of ${g}% is taken on sales and not on cost.`, true),
        err((cost * 100) / g, 'Divided the cost by the gross profit ratio.', `The cost is ${100 - g}% of sales.`),
        err(cost + (book * g) / 100, 'Took the gross profit on the sales in the books.', 'These sales are the figure to be tested.'),
        err(book + (cost * g) / 100, 'Added a part of the cost to the sales in the books.', 'The expected figure must not start from the figure to be tested.'),
      ],
    };
  },
  check: (q) => { const [cost = NaN] = amounts(q); return cost / (1 - (percents(q)[0] ?? NaN) / 100); },
});

const say = (expected: number, book: number, limit: number, flip = false) => `${rupees(expected)}, and the gap ${(Math.abs(expected - book) > limit) !== flip ? 'must be explained' : 'can be accepted'}`;
const wages = computedTextTemplate({
  id: 'U06.expected-wages-and-the-gap',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [n1, up, pay] = [rng.int(8, 30) * 10, rng.pick([10, 20, 30, 40]), rng.pick([15_000, 16_000, 18_000, 20_000, 24_000])];
    const [date, m] = rng.pick([['1 July', 9], ['1 August', 8], ['1 December', 4], ['1 January', 3]] as const);
    const n2 = n1 + up;
    const expected = pay * (n1 * 12 + up * m);
    const limit = rng.pick([500_000, 800_000, 1_000_000]);
    const far = rng.bool();
    const gap = far ? limit * rng.pick([2, 3, 4]) : Math.round((limit * rng.pick([0.2, 0.3, 0.5])) / 10_000) * 10_000;
    const book = expected + (rng.bool(0.7) ? gap : -gap);
    const [all, none] = [pay * n2 * 12, pay * n1 * 12];
    const flipAll = (Math.abs(all - book) > limit) === far;
    const errors = [
      err(say(all, book, limit, flipAll), 'Counted the new workers for the whole year.', `They came on ${date} and worked ${m} months.`, true as const),
      err(say(expected, book, limit, true), 'Found the right figure and drew the wrong conclusion.', `Compare the gap of ${rupees(gap)} with ${rupees(limit)}.`),
      err(say(none, book, limit, (Math.abs(none - book) > limit) !== far), 'Left out the new workers.', `${up} more workers were paid for ${m} months.`),
    ];
    return {
      text: `${rng.pick(COMPANIES)} Ltd. had ${n1} workers on 1 April and ${n2} from ${date} to 31 March. Each is paid ${rupees(pay)} a month. The ledger shows wages of ${rupees(book)}. The auditor accepts a gap of up to ${rupees(limit)} without further questions. What wages are to be expected, and what follows?`,
      hints: ['Work out the wages of the old and of the new workers one after the other.', 'Then compare the gap with the limit.'],
      working: [
        { title: 'Workers of 1 April', text: `${n1} × ${rupees(pay)} × 12 = ${rupees(none)}` },
        { title: 'New workers', text: `${up} × ${rupees(pay)} × ${m} = ${rupees(pay * up * m)}` },
        { title: 'Expected wages', text: rupees(expected) },
        { title: 'Gap', text: `${rupees(Math.max(book, expected))} − ${rupees(Math.min(book, expected))} = ${rupees(gap)}, which is ${far ? 'more' : 'less'} than ${rupees(limit)}` },
      ],
      explanation: far ? `The gap of ${rupees(gap)} is above the limit. The auditor asks for the reason and tests the answer.` : `The gap of ${rupees(gap)} is within the limit, so this figure needs no further questions.`,
      correct: say(expected, book, limit),
      errors,
    };
  },
  check: (q) => {
    const [n1, n2] = [grab(q, /had ([\d,]+) workers/), grab(q, /and (\d+) from/)];
    const m = MONTHS_LEFT.find(([d]) => q.prompt.text.includes(`from ${d} to`))?.[1] ?? NaN;
    const [pay = NaN, book = NaN, limit = NaN] = amounts(q);
    return say(pay * (n1 * 12 + (n2 - n1) * m), book, limit);
  },
});

// ---------------------------------------------------------------- c7

const trial = classifyTemplate({
  id: 'U06.what-the-trial-balance-shows',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    differs: { label: 'The two sides of the trial balance differ', means: 'The two sides differ when a debit and its credit are not equal.' },
    odd: { label: 'The two sides agree, but one balance looks unusual', means: 'An unusual balance, such as a credit on an expense account, can be seen on reading the list.' },
    hidden: { label: 'The trial balance agrees and shows nothing unusual', means: 'Errors that touch both sides alike, or no side at all, stay hidden.' },
    grouping: { label: 'The trial balance is right, but the grouping is wrong', means: 'Grouping puts the balances under the headings of the accounts, after the trial balance.' },
  },
  ask: 'What does this lead to?',
  hints: ['Are debit and credit still equal? Would a reader of the list notice something?', 'Or did the error happen later, when the balances were put under headings?'],
  items: [
    item('A cash payment of ₹ 4,000 was entered in the cash book, but never posted to the ledger account.', 'differs', 'hidden', 'There is a credit without its debit.'),
    item('Rent of ₹ 12,000 paid was posted as ₹ 21,000 to the debit of rent. The bank account is right.', 'differs', 'odd', 'Debit and credit are not equal.'),
    item('The purchases of a month were added up wrongly before the total was posted. The suppliers’ accounts are right.', 'differs', 'hidden', 'One side carries the wrong total.'),
    item('A large repayment was entered twice, on both sides, so the loan taken from the bank now has a debit balance.', 'odd', 'hidden', 'A loan taken should have a credit balance.'),
    item('Depreciation shows a credit balance, since a correcting entry was made for too large an amount.', 'odd', 'differs', 'An expense should have a debit balance.'),
    item('One small sale was left out of the books altogether.', 'hidden', 'differs', 'Neither side contains it, so nothing shows.'),
    item('A small repair was entered as furniture, on the right side.', 'hidden', 'grouping', 'The debit stands in a wrong account, but the sides are equal and the balance looks normal.'),
    item('Two mistakes of ₹ 700 on opposite sides cancel each other.', 'hidden', 'odd', 'The totals agree by accident.'),
    item('A loan to be repaid after five years was put under current liabilities in the balance sheet.', 'grouping', 'odd', 'The account is right, but it stands under the wrong heading.'),
    item('Balances of customers were correct, but were added to cash and bank balances in the balance sheet.', 'grouping', 'hidden', 'The error was made when the headings were filled.'),
  ],
});

const GROUP: Fact[] = [
  fact('A trial balance that agrees shows that debits and credits are equal in total.', 'A trial balance that agrees shows that there is no error in the books.', 'Entries left out, wrong accounts and errors that cancel each other stay hidden.'),
  fact('A grouping schedule joins ledger balances under the headings of the balance sheet and the profit and loss statement.', 'A grouping schedule lists the vouchers that the auditor has tested.', 'It is the bridge from the ledger to the published accounts.'),
  fact('The auditor sees that a change in the grouping was approved by a person with the right to do so.', 'The auditor may ignore a change in the grouping, as the total stays the same.', 'A move from one heading to another can mislead readers, although no total changes.'),
  fact('Reading the trial balance helps the auditor to choose what to look at more closely.', 'Reading the trial balance takes the place of all other tests.', 'New accounts, large changes and balances on the wrong side catch the eye.'),
  fact('The grouping has to follow the law on the form of the accounts.', 'The grouping may follow any order that the accountant likes.', 'For companies, Schedule III to the Companies Act names the headings.'),
  fact('Putting a long-term loan under current liabilities is a mistake of grouping.', 'Putting a long-term loan under current liabilities makes the trial balance disagree.', 'The ledger is right. Only the heading is wrong.'),
  fact('A credit balance on an expense account calls for a question.', 'A credit balance on an expense account is the normal case.', 'Expenses have debit balances. Something may have been posted on the wrong side.'),
  fact('The trial balance to be examined should agree with the ledger, without figures added from elsewhere.', 'The trial balance to be examined may contain figures that are not in the ledger.', 'Otherwise the auditor would test something that the books do not show.'),
];
const grouping = factTemplate({ id: 'U06.true-of-trial-balance-and-groups', conceptId: 'c7', difficulty: 'easy', about: 'the trial balance and the grouping of its balances', facts: GROUP, hints: ['Agreement of two totals is one thing, the right account and the right heading are others.'] });

export const analysisTemplates = asTwoMarks(technique, techScenes, cutoff, analysis, tools, odd, interest, sales, wages, trial, grouping);
