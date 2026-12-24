/** U14 templates, second part: purchases and other expenses (c4), payroll (c5), analytical checks under SA 520 (c6), sums tested once more and headings of Schedule III (c7). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const K = 1_000;
const LAKH = 1_00_000;

// ---------------------------------------------------------------- c4

const BUYING: Fact[] = [
  fact('A purchase is matched with the order, the goods received note and the invoice.', 'A purchase is matched with the invoice alone.', 'The three papers come from three hands. Together they show that the goods were wanted, came and were billed.'),
  fact('Goods received notes without an invoice point to purchases that are not in the books.', 'Goods received notes without an invoice point to purchases that were entered twice.', 'The goods came, and something is owed for them.'),
  fact('A paid invoice is stamped, so that it cannot be paid a second time.', 'A paid invoice is given back, so that it can be used again.', 'Double payment is a common error and a common fraud.'),
  fact('A bill for a machine does not belong in the repairs account.', 'A bill for a machine belongs in the repairs account.', 'The machine serves several years. As an expense it would make the profit too low.'),
  fact('Rent paid on 1 January for twelve months belongs to two years.', 'Rent paid on 1 January for twelve months belongs to the year of payment in full.', 'Three months belong to the year to 31 March, and nine months are prepaid.'),
  fact('Private expenses of a director that the company pays are looked into by the auditor.', 'Private expenses of a director that the company pays are ordinary business costs.', 'Section 143(1) asks whether personal expenses have been charged to revenue.'),
  fact('For legal fees the auditor reads the bill and asks which case it concerns.', 'For legal fees the auditor needs only the total of the account.', 'The bill can lead to a claim that has to be provided for or disclosed.'),
  fact('An expense that is recorded too low can be found through papers from outside the ledger.', 'An expense that is recorded too low can be found only in the ledger itself.', 'What is missing in the ledger cannot be picked from it.'),
];
const buyingTrue = factTemplate({ id: 'U14.true-of-purchases-and-expenses', conceptId: 'c4', difficulty: 'easy', about: 'the audit of purchases and other expenses', facts: BUYING, hints: ['Was it wanted, did it come, is it the client’s cost, and of which year?'] });

const COSTS: Scene[] = [
  scene('A supplier’s invoice for ₹ 4,85,000 has no goods received note. The buyer, who placed the order, has also approved the payment. What worries the auditor most?', 'That the goods may never have come', 'One person ordered and approved, and no one confirms the arrival. This is how false purchases are made.', ['That the invoice may be in the wrong currency', 'Looked at a side matter.', 'Nothing points to it.'], ['That the goods may be worth more than was paid', 'Turned the danger round.', 'The company would gain from this.'], ['That the supplier may stop the deliveries', 'Thought of the business.', 'The question is whether the purchase is real.']),
  scene('“Repairs” rose from ₹ 6 lakh to ₹ 31 lakh. What does the auditor do first?', 'Read the largest bills in the account', 'A bill may show a new machine, which is an asset, or work that was never done.', ['Accept it, since old machines need more repairs', 'Guessed a reason.', 'A reason has to be proved.'], ['Reduce the expense to the amount of last year', 'Corrected without a cause.', 'The rise may be right.'], ['Leave it, since higher expenses are prudent', 'Took a low profit for a safe one.', 'A profit that is too low is wrong as well.']),
  scene('Freight outwards is usually 4% of sales. This year sales rose by a third, and freight did not rise at all. What could this mean?', 'Some of the sales may not be real, or freight may be missing', 'Goods that are sold have to be carried. If one figure moves alone, one of the two may be wrong.', ['The company has certainly found a cheaper carrier', 'Took one reason for a fact.', 'It is possible, but has to be proved with the contracts.'], ['Freight has certainly been entered twice', 'Turned the direction round.', 'Freight is too low and not too high.'], ['Nothing, as sales and freight have no link', 'Overlooked the link.', 'More goods mean more freight.']),
  scene('Ten bills of ₹ 49,500 from one new contractor came in one month. Bills above ₹ 50,000 need the approval of a director. What does the auditor suspect?', 'That one job was split to avoid the approval', 'Amounts just below a limit are a warning sign. The auditor asks for the contract and proof of the work.', ['That the contractor gave a discount of ₹ 500 each time', 'Took the pattern for an accident.', 'Ten equal bills just below a limit are no accident.'], ['That the director has approved all of them by phone', 'Assumed an approval.', 'Bills below the limit need none.'], ['That the bills belong to ten different years', 'Looked at cut-off.', 'All came in one month.']),
  scene('A company sent a director’s family on a holiday for ₹ 7 lakh and entered “travel, sales staff”. What does the auditor do?', 'Treat it as a personal expense, and look at the law and the approvals', 'Section 143(1) asks about personal expenses charged to revenue. It may also be pay of the director, with limits and disclosures.', ['Accept it, since the company really paid the amount', 'Looked at the payment only.', 'The purpose was private.'], ['Accept it, since travel is a usual expense', 'Trusted the name of the account.', 'The account names a false purpose.'], ['Move it to “advertising”, since many people saw the trip', 'Exchanged one false name for another.', 'It served no business purpose.']),
  scene('Purchases of the last week of March are not in the books, but the goods were counted in the closing stock. What is the effect on the profit?', 'It is too high by the cost of these goods', 'The stock lowers the cost of sales, and the purchase that should balance it is missing.', ['It is too low by the cost of these goods', 'Turned the direction round.', 'A missing expense raises the profit.'], ['It is right, as stock and purchases always balance', 'Assumed both sides.', 'Only the stock has been recorded.'], ['It is right, as the invoice came in April', 'Went by the date of the invoice.', 'The goods came in March.']),
  scene('A bill for advertising in a newspaper of 12 April was received and paid on 25 March. In which year is it an expense?', 'In the year in which the advertisement appears', 'The service is given in April. Until then the payment is prepaid.', ['In the year of payment, since the money has gone', 'Moved to a cash basis.', 'The Act asks for the accrual basis.'], ['Half in each of the two years', 'Looked for a compromise.', 'The whole service falls in April.'], ['In neither year, as advertising is an asset', 'Made an asset of it.', 'AS 26 treats advertising as an expense.']),
  scene('An auditor asks a creditor, “What did you sell to our client in March?”, and compares the answer with the ledger. What is mainly tested?', 'Whether purchases are missing', 'The supplier knows what was delivered. The answer comes from outside the client.', ['Whether purchases were approved', 'Read an approval into it.', 'The supplier does not know who approved the order.'], ['Whether the goods were sold on', 'Followed the goods too far.', 'The supplier does not know this.'], ['Whether the supplier is solvent', 'Judged the wrong party.', 'The client’s books are tested.']),
];
const costs = sceneTemplate({ id: 'U14.expense-cases', conceptId: 'c4', difficulty: 'medium', scenes: COSTS, hints: ['Order, arrival, bill, purpose, year: which of these is in doubt?'] });

// ---------------------------------------------------------------- c5

const PAY: Fact[] = [
  fact('A “ghost worker” is a name on the payroll of someone who does not work there.', 'A “ghost worker” is someone who works at night and is paid by day.', 'Someone else collects the money.'),
  fact('The person who draws up the payroll should not pay out the wages.', 'The person who draws up the payroll should also pay out the wages.', 'Otherwise invented names could be added and their pay collected.'),
  fact('Names on the payroll are compared with appointment letters and attendance.', 'Names on the payroll are compared with the list of customers.', 'Letters and attendance are kept by others and show who really works there.'),
  fact('Wages that nobody has collected are kept apart and followed up.', 'Wages that nobody has collected belong to the cashier.', 'They are still owed, and they may point to invented names.'),
  fact('Provident fund deducted from wages is owed until it is deposited.', 'Provident fund deducted from wages is income of the employer.', 'It belongs to the workers. CARO asks whether such dues are paid regularly.'),
  fact('A rise in pay is checked against its approval.', 'A rise in pay is checked against the wish of the worker.', 'The payroll may use only approved rates.'),
  fact('Bonus earned in the year is an expense of the year, even if it is paid later.', 'Bonus earned in the year is an expense of the year in which it is paid.', 'The work was done in the year, so the cost belongs there.'),
  fact('Pay of directors is checked against the approvals and limits of the Act.', 'Pay of directors is checked against the pay of the auditor.', 'Section 197 limits it for public companies and asks for approvals.'),
];
const payTrue = factTemplate({ id: 'U14.true-of-payroll', conceptId: 'c5', difficulty: 'easy', about: 'the audit of payroll', facts: PAY, hints: ['Is the person real, is the rate approved, and who holds the money?'] });

const WAGES: Scene[] = [
  scene('Two workers on the payroll have the same bank account number. What does the auditor suspect first?', 'That one of the names is invented', 'Someone may collect a second wage. Identity papers and attendance show whether both exist.', ['That one of the two has worked overtime', 'Looked for a harmless reason.', 'Overtime changes the pay and not the account.'], ['That the bank has run out of numbers', 'Blamed the bank.', 'Each account has a number of its own.'], ['That both were hired on the same day', 'Named a fact without a link.', 'The day says nothing about the account.']),
  scene('How can an auditor best find out whether everyone paid in cash at a building site really works there?', 'Attend a payment by surprise and check identities', 'At the payment each person has to appear. A surprise leaves no time to arrange helpers.', ['Add up the payroll of the month once more', 'Tested accuracy.', 'The sum can be right with false names in it.'], ['Ask the foreman for a signed list of all names', 'Asked the person at risk.', 'The foreman may have added the names.'], ['Compare the payroll with the payroll of last month', 'Compared a list with itself.', 'A false name may be in both.']),
  scene('A worker left on 15 October. The payroll shows full pay until March. What does the auditor do?', 'Find out who was paid, and test other leavers', 'One case can be a slip or a system. Other leavers show which.', ['Nothing, as the worker may return', 'Found an excuse.', 'There was no work to pay for.'], ['Correct the total, and look no further', 'Stopped at the amount.', 'Someone has received the money.'], ['Report it to the worker’s new employer', 'Broke confidentiality.', 'The new employer has no part in it.']),
  scene('Staff numbers stayed the same, and pay rose by 5%. The payroll cost rose by 19%. What is the next step?', 'Look into overtime, bonus and new names', 'The rise is far above what is expected. SA 520 asks for reasons, and for evidence of them.', ['Accept it, as pay rises every year', 'Accepted a general reason.', '5% does not explain 19%.'], ['Cut the payroll cost to a rise of 5%', 'Corrected without a cause.', 'The cost may be right.'], ['Compare it with the pay of the auditors', 'Compared what has no link.', 'The two have nothing in common.']),
  scene('Payroll and personnel files are kept by the same clerk, who also uploads the bank file. What does the auditor conclude?', 'The risk is high, so more tests of names are needed', 'Three steps that should check one another are in one hand.', ['The payroll is safe, as one clerk makes fewer slips', 'Took convenience for control.', 'No one would notice a false name.'], ['The payroll cannot be audited at all', 'Gave up.', 'Direct tests of names and payments are possible.'], ['The payroll needs no tests, if the clerk is trusted', 'Relied on trust.', 'Trust is no evidence.']),
  scene('Contributions to the provident fund were deducted from the wages of January to March and are still unpaid in May. Where do they matter to the auditor?', 'As a liability, and in the answers under CARO', 'The amounts are owed on 31 March. Clause (vii) of CARO asks about dues that are not paid regularly.', ['As income, since the company still has the money', 'Took borrowed money for income.', 'It belongs to the workers’ fund.'], ['Nowhere, since the workers have got their net pay', 'Looked at net pay only.', 'The deduction has not reached the fund.'], ['Only in the accounts of the workers themselves', 'Moved the duty.', 'The employer has to deposit the money.']),
  scene('In March the company agreed to pay a bonus of ₹ 24 lakh for the year now ending. It will be paid in July. The draft accounts do not show it. What is wrong?', 'An expense and a liability of ₹ 24 lakh are missing', 'The work was done and the bonus agreed in the year.', ['Nothing, as the bonus is paid in the next year', 'Moved to a cash basis.', 'The year of the work decides.'], ['Only the liability, as the expense belongs to July', 'Split one entry.', 'Expense and liability arise together.'], ['Only a note is missing, as a bonus is uncertain', 'Took it for a contingent liability.', 'The company has agreed to pay it.']),
  scene('Which comparison gives the best estimate of the wages of a factory for a year?', 'Average number of workers × average approved wage', 'Both figures come from outside the wages account: from personnel files and approved rates.', ['The wages of the year, divided by twelve months', 'Used the figure that is tested.', 'An error would stay in it.'], ['The value of the machines, times the rate of tax', 'Took two figures without a link.', 'Neither has to do with wages.'], ['The number of customers, times the average sale', 'Estimated the sales.', 'This tells nothing about wages.']),
];
const wages = sceneTemplate({ id: 'U14.payroll-cases', conceptId: 'c5', difficulty: 'medium', scenes: WAGES, hints: ['Real person, approved rate, right total, paid to the right hands.'] });

const BEFORE = 'Average monthly pay per person up to 30 September 2025';
const RISE = 'Rise in pay from 1 October 2025';
const FIRST = 'Workers from April to September';
const SECOND = 'Workers from October to March';
const BOOKS = 'Wages in the draft accounts';
const payroll = figureTemplate({
  id: 'U14.expected-payroll',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pay = rng.int(16, 30) * K;
    const rise = rng.pick([5, 10]);
    const [w1, w2] = [rng.int(20, 60), rng.int(20, 60)];
    if (Math.abs(w1 - w2) < 4 || Math.abs(w1 - w2) > 15) return null;
    const raised = pay * (1 + rise / 100);
    const expected = 6 * w1 * pay + 6 * w2 * raised;
    const gap = rng.int(800, 2400) * 500;
    const books = Math.round(expected) + gap;
    const answer = books - expected;
    const errors = [
      err(books - 6 * w1 * pay - 6 * w2 * pay, 'Left out the rise in pay.', `From October each person gets ${rise}% more.`, true),
      ...rng.shuffle([err(books - 6 * w1 * raised - 6 * w2 * raised, 'Used the higher pay for the whole year.', 'The rise began on 1 October.'), err(books - 12 * w1 * pay, 'Took the first half for the whole year.', 'Number and pay both changed in October.'), err(books - 6 * w1 * raised - 6 * w2 * pay, 'Put the rise into the wrong half of the year.', 'The rise began on 1 October.')].filter((e) => Number(e.value) > 0)).slice(0, 2),
    ];
    if (!Number.isInteger(raised) || errors.length < 3 || new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. estimates the wages of the year ended 31 March 2026 from the personnel files and compares them with the accounts. How much of the recorded wages is not explained by the estimate?`,
      tables: [{ caption: 'Data', head: ['Point', 'Figure'], rows: [[FIRST, String(w1)], [SECOND, String(w2)], [BEFORE, rupees(pay)], [RISE, `${rise}%`], [BOOKS, rupees(books)]] }],
      hints: ['Work out the two halves of the year separately.', 'Each half has six months.'],
      working: [
        { title: 'April to September', text: `6 × ${w1} × ${rupees(pay)} = ${rupees(6 * w1 * pay)}.` },
        { title: 'October to March', text: `6 × ${w2} × ${rupees(raised)} = ${rupees(6 * w2 * raised)}.` },
        { title: 'Not explained', text: `${rupees(books)} − ${rupees(expected)} = ${rupees(answer)}.` },
      ],
      explanation: `${rupees(answer)} is not explained. The auditor asks for overtime, bonus and the names on the payroll.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => val(q, BOOKS) - 6 * val(q, BEFORE) * (val(q, FIRST) + (val(q, SECOND) * (100 + val(q, RISE))) / 100),
});

// ---------------------------------------------------------------- c6

const LINKS: Scene[] = [
  scene('What does SA 520 ask for when a figure differs strongly from what the auditor expected?', 'An enquiry with the management, and evidence for its answer', 'An answer alone is not enough. It has to be supported, and further tests follow if it is not.', ['An enquiry with the management, whose answer settles it', 'Stopped halfway.', 'The answer needs evidence.'], ['A correction of the figure to the expected amount', 'Took an estimate for the truth.', 'The recorded figure may be right.'], ['A qualified opinion because of the difference', 'Went to the report too soon.', 'A difference is a question and not yet an error.']),
  scene('For which item can an auditor form the most exact expectation?', 'Interest on a fixed loan at a fixed rate', 'Amount, rate and time are known, so little is left to chance.', ['Repairs of old trucks', 'Chose an irregular cost.', 'Breakdowns cannot be foreseen.'], ['Legal fees of the year', 'Chose an irregular cost.', 'They depend on cases.'], ['Sales of a new product', 'Chose an uncertain figure.', 'Nobody knows yet how buyers behave.']),
  scene('The gross profit ratio rose from 22% to 31%. Prices and costs hardly changed. What could cause this?', 'Purchases are missing, or closing stock is too high', 'Both lower the cost of sales. The auditor tests cut-off and the count.', ['Purchases were entered twice, or stock is too low', 'Turned the direction round.', 'Both would lower the ratio.'], ['Office rent is missing from the expenses', 'Took gross for net profit.', 'Rent of an office comes after gross profit.'], ['Interest on loans is entered as rent', 'Took gross for net profit.', 'Neither touches the gross profit.']),
  scene('An auditor compares this year’s expenses with a budget that the management wrote after the year end. What is this comparison worth?', 'Little, as the budget may simply repeat the accounts', 'An expectation is useful only if it rests on reliable data that do not depend on the figure tested.', ['Much, as budget and accounts agree to the rupee', 'Took agreement for proof.', 'A budget written afterwards has to agree.'], ['Much, as the management knows its own costs', 'Relied on the party tested.', 'The accounts are the management’s own claim.'], ['Nothing, as budgets are never used in an audit', 'Went too far.', 'A real budget, made before the year, can help.']),
  scene('Sales of a hotel are tested with rooms × nights × share of rooms let × average price. What kind of test is this?', 'A substantive analytical procedure', 'The total is estimated from data that are linked with it, and compared with the books.', ['A physical inspection of the rooms', 'Took it for a look at assets.', 'The rooms are not inspected.'], ['An external confirmation by the guests', 'Took it for a letter.', 'No guest is asked.'], ['A test of a control over the reception', 'Took it for a test of controls.', 'The amount itself is tested.']),
  scene('At the end of the audit the ratios look odd in a way that nobody noticed before. What does SA 520 want?', 'More work, as the review at the end can show new risks', 'SA 520 asks for analytical procedures near the end, to see whether the accounts fit what the auditor knows.', ['No more work, as the tests have been completed', 'Closed the file too early.', 'The review at the end exists for such findings.'], ['A note to the members that ratios are only estimates', 'Passed the doubt on.', 'The auditor has to settle it.'], ['A new audit by another firm in the next year', 'Put the question off.', 'It concerns the accounts of this year.']),
  scene('A company owns 12 shops. Total sales rose by 4%, as in the plan. By shop, sales of one shop fell by 45%, and those of a new shop are very high. What do we learn?', 'A total can hide opposite changes, so parts are examined', 'The more finely data are split, the more a comparison shows.', ['Nothing, as the total agrees with the plan', 'Stopped at the total.', 'Two changes hide each other.'], ['The plan is wrong and has to be written again', 'Judged the plan.', 'The question is what happened in the two shops.'], ['The shop with low sales has to be closed', 'Took over the management.', 'The auditor looks for errors and fraud.']),
  scene('When can an auditor NOT rely on analytical procedures alone?', 'When the risk is significant and controls were not tested', 'SA 330 then asks for tests of details. A comparison of totals would not be enough.', ['When the auditor has a computer at hand', 'Named a help as an obstacle.', 'Computers make such tests easier.'], ['When the figures are linked and predictable', 'Named the best case.', 'This is where they work well.'], ['When the client has existed for many years', 'Named an advantage.', 'Older figures help to form an expectation.']),
];
const links = sceneTemplate({ id: 'U14.analytical-cases', conceptId: 'c6', difficulty: 'medium', scenes: LINKS, hints: ['Expect first, then compare, then ask why, then prove the answer.'] });

const OPEN = 'Loan on 1 April 2025';
const BACK = 'Repaid at the end of';
const PER = 'Rate of interest a year';
const CHARGED = 'Interest in the draft accounts';
const interest = figureTemplate({
  id: 'U14.expected-interest',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const loan = rng.int(20, 80) * LAKH;
    const back = rng.int(4, 18) * LAKH;
    const rate = rng.pick([8, 9, 10, 12]);
    const [month, m] = rng.pick([['June 2025', 3], ['September 2025', 6], ['December 2025', 9]] as const);
    const expected = (loan * rate * m) / 1200 + ((loan - back) * rate * (12 - m)) / 1200;
    const booked = expected - rng.int(20, 90) * K;
    const answer = expected - booked;
    if (!Number.isInteger(expected) || back * 2 > loan || booked <= 0) return null;
    const errors = [
      err((loan * rate) / 100 - booked, 'Ignored the repayment.', `After the end of ${month}, interest runs on the smaller loan.`, true),
      ...rng.shuffle([err(((loan - back) * rate) / 100 - booked, 'Used the smaller loan for the whole year.', `Until the end of ${month} the full loan was outstanding.`), err((loan * rate * (12 - m)) / 1200 + ((loan - back) * rate * m) / 1200 - booked, 'Exchanged the two parts of the year.', `The full loan ran for ${m} months.`), err(answer - (back * rate) / 1200, 'Let the smaller loan begin a month too early.', `In ${month} the full loan was still outstanding.`), err(expected, 'Gave the expected interest.', 'The part already recorded has to be taken off.')].filter((e) => Number(e.value) > 0)).slice(0, 2),
    ];
    if (errors.length < 3 || new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. estimates the interest on a bank loan for the year ended 31 March 2026. How much interest seems to be missing in the draft accounts?`,
      tables: [{ caption: 'From the loan agreement and the ledger', head: ['Point', 'Detail'], rows: [[OPEN, rupees(loan)], [`${BACK} ${month}`, rupees(back)], [PER, `${rate}%`], [CHARGED, rupees(booked)]] }],
      conventions: ['Work out simple interest by months.'],
      hints: ['For how many months did the full loan run?'],
      working: [
        { title: 'Before the repayment', text: `${rupees(loan)} × ${rate}% × ${m}/12 = ${rupees((loan * rate * m) / 1200)}.` },
        { title: 'After the repayment', text: `${rupees(loan - back)} × ${rate}% × ${12 - m}/12 = ${rupees(((loan - back) * rate * (12 - m)) / 1200)}.` },
        { title: 'Missing', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(answer)}.` },
      ],
      explanation: `Interest of ${rupees(answer)} seems to be missing.`,
      answer,
      errors,
    };
  },
  check(q: McqQuestion) {
    const row = (q.prompt.tables?.[0]?.rows ?? [])[1] as string[];
    const m = row[0]?.includes('June') ? 3 : row[0]?.includes('September') ? 6 : 9;
    const loan = val(q, OPEN);
    return (loan * val(q, PER)) / 100 - (val(q, row[0] as string) * val(q, PER) * (12 - m)) / 1200 - val(q, CHARGED);
  },
});

const SOLD = 'Cost of the goods sold, tested and right';
const RATIO = 'Usual gross profit, as a share of sales';
const SALES = 'Sales in the draft accounts';
const missingSales = figureTemplate({
  id: 'U14.sales-that-seem-to-be-missing',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = rng.pick([20, 25, 30, 40]);
    const expected = rng.int(30, 90) * 2 * LAKH;
    const cost = (expected * (100 - g)) / 100;
    const booked = Math.round((expected * rng.int(82, 95)) / 100 / K) * K;
    const answer = expected - booked;
    const onCost = (cost * (100 + g)) / 100;
    if (booked <= cost) return null;
    const errors = [
      ...(onCost > booked ? [err(onCost - booked, 'Added the share of sales to the cost.', `${g}% is a share of the sales and not of the cost.`, true)] : [err(cost / (g / 100) - booked, 'Divided the cost by the gross profit share.', `The cost is ${100 - g}% of the sales.`, true)]),
      ...rng.shuffle([err(booked - cost, 'Gave the recorded gross profit.', 'It does not show what is missing.'), err((answer * (100 - g)) / 100, 'Gave the cost of the missing sales.', 'The sales price is asked.'), err(expected - cost, 'Gave the expected gross profit.', 'The question asks for the sales that are missing.')]).slice(0, 2),
    ];
    if (errors.some((e) => !Number.isInteger(Number(e.value)) || Number(e.value) <= 0) || new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `At ${rng.pick(COMPANIES)} Ltd. prices, costs and the mix of goods did not change. The auditor uses the usual gross profit to estimate the sales of the year. How much of the sales seems to be missing in the draft accounts?`,
      tables: [{ caption: 'Data', head: ['Point', 'Figure'], rows: [[SOLD, rupees(cost)], [RATIO, `${g}%`], [SALES, rupees(booked)]] }],
      hints: ['If the gross profit is a share of sales, which share is the cost?'],
      working: [
        { title: 'Expected sales', text: `The cost is ${100 - g}% of sales: ${rupees(cost)} ÷ ${100 - g}% = ${rupees(expected)}.` },
        { title: 'Missing', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(answer)}.` },
      ],
      explanation: `Sales of ${rupees(answer)} seem to be missing. The auditor now looks for dispatch notes without an invoice.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => (val(q, SOLD) * 100) / (100 - val(q, RATIO)) - val(q, SALES),
});

// ---------------------------------------------------------------- c7

const heading = classifyTemplate({
  id: 'U14.which-heading-in-schedule-iii',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    operations: { label: 'Revenue from operations', means: 'Revenue from operations holds sales of goods and services and other income of the ordinary business.' },
    other: { label: 'Other income', means: 'Other income holds interest, dividend and gains that do not come from the ordinary business.' },
    staff: { label: 'Employee benefits expense', means: 'Employee benefits expense holds wages, contributions to funds and staff welfare.' },
    finance: { label: 'Finance costs', means: 'Finance costs hold interest and other costs of borrowing.' },
    rest: { label: 'Other expenses', means: 'Other expenses hold costs without a heading of their own, such as power, rent and repairs.' },
  },
  ask: 'A manufacturing company draws up its statement of profit and loss under Schedule III. Under which heading does this belong?',
  hints: ['Is it earned by the ordinary business? Is it a cost of people, of borrowing, or something else?'],
  items: [
    item('Sale of the goods it makes', 'operations', 'other', 'This is its ordinary business.'),
    item('Sale of scrap from production', 'operations', 'other', 'Scrap arises from the ordinary business, so it is other operating revenue.'),
    item('Interest received on a fixed deposit', 'other', 'operations', 'It comes from spare money and not from making goods.'),
    item('Dividend received on shares', 'other', 'operations', 'It comes from an investment.'),
    item('Contribution of the employer to the provident fund', 'staff', 'rest', 'It is a cost of employing people.'),
    item('Free meals for the workers', 'staff', 'rest', 'Staff welfare belongs to this heading.'),
    item('Interest on debentures', 'finance', 'rest', 'It is a cost of borrowing.'),
    item('Interest on a bank loan', 'finance', 'other', 'It is a cost of borrowing.'),
    item('Power used in the factory', 'rest', 'finance', 'It has no heading of its own in the statement.'),
    item('Rent of the office', 'rest', 'staff', 'It has no heading of its own in the statement.'),
    item('Repairs to the building', 'rest', 'finance', 'They have no heading of their own in the statement.'),
  ],
});

const PAID = 'Paid during the year';
const PRE0 = 'Prepaid on 1 April 2025';
const PRE1 = 'Prepaid on 31 March 2026';
const OWE0 = 'Owed on 1 April 2025';
const OWE1 = 'Owed on 31 March 2026';
const charge = figureTemplate({
  id: 'U14.expense-of-the-year',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const name = rng.pick(['insurance', 'rent', 'software fees', 'maintenance contracts']);
    const [paid, p0, p1, o0, o1] = [rng.int(150, 480) * K, rng.int(10, 48) * K, rng.int(10, 48) * K, rng.int(10, 48) * K, rng.int(10, 48) * K];
    if (new Set([p0, p1, o0, o1]).size < 4) return null;
    const answer = paid + p0 - p1 - o0 + o1;
    const errors = [
      err(paid, 'Took the payments for the expense.', 'Payments of one year can belong to the year before or after.', true),
      ...rng.shuffle([err(paid - p0 + p1 - o0 + o1, 'Exchanged the two prepaid amounts.', 'What was prepaid at the start is used up this year. What is prepaid at the end belongs to the next.'), err(paid + p0 - p1 + o0 - o1, 'Exchanged the two amounts owed.', 'What was owed at the start is a cost of last year. What is owed at the end is a cost of this year.'), err(paid + p0 - p1, 'Left out the amounts owed.', 'They also shift costs between the years.')]).slice(0, 2),
    ];
    if (new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `The auditor of ${rng.pick(COMPANIES)} Ltd. works out what the expense for ${name} should be in the year ended 31 March 2026. Several contracts are paid at different dates. Which amount is right?`,
      tables: [money([[PAID, paid], [PRE0, p0], [PRE1, p1], [OWE0, o0], [OWE1, o1]], ['Point', '₹'])],
      hints: ['What was used in the year, whenever it was paid?'],
      working: [
        { title: 'Prepaid', text: `Add ${rupees(p0)}, which is used this year, and take off ${rupees(p1)}, which belongs to the next.` },
        { title: 'Owed', text: `Take off ${rupees(o0)}, a cost of last year, and add ${rupees(o1)}, a cost of this year.` },
        { title: 'Expense', text: `${rupees(paid)} + ${rupees(p0)} − ${rupees(p1)} − ${rupees(o0)} + ${rupees(o1)} = ${rupees(answer)}.` },
      ],
      explanation: `The expense of the year is ${rupees(answer)}.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => val(q, PAID) + val(q, PRE0) - val(q, PRE1) - val(q, OWE0) + val(q, OWE1),
});

const expenseStatements = statementsTemplate({ id: 'U14.statements-on-expenses', conceptId: 'c4', difficulty: 'complex', about: 'the audit of purchases, payroll and other expenses', facts: [...BUYING.slice(0, 7), ...PAY.slice(1)], hints: ['Ask of each statement which error it would prevent or find.'] });

export const expenseTemplates = asTwoMarks(buyingTrue, costs, payTrue, wages, payroll, links, interest, missingSales, heading, charge, expenseStatements);
