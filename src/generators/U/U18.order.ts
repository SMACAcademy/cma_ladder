/** U18 templates, second part: the clauses of CARO 2020 on assets and loans given (c4), on dues and money raised (c5), on conduct and survival (c6), and what the answers mean for the report (c7). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';
import { TENTH } from './U18.law';

const LAKH = 1_00_000;

// ---------------------------------------------------------------- c4

const clause = classifyTemplate({
  id: 'U18.which-asset-clause',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    ppe: { label: 'Clause (i): property, plant, equipment and intangibles', means: 'Clause (i) asks about records, physical checks, title deeds, revaluation and benami property.' },
    stock: { label: 'Clause (ii): inventory and working capital limits', means: 'Clause (ii) asks about stock checks, differences of 10% or more, and statements given to banks.' },
    given: { label: 'Clause (iii): investments made, loans and guarantees given', means: 'Clause (iii) asks about money and security that the company has given to others.' },
    deposits: { label: 'Clause (v): deposits accepted', means: 'Clause (v) asks whether the rules on deposits were kept.' },
    cost: { label: 'Clause (vi): cost records', means: 'Clause (vi) asks whether cost records had to be kept, and whether they were.' },
  },
  ask: 'Under which clause of CARO 2020 does this matter fall?',
  hints: ['Is it something the company owns, has lent, or has taken from the public?'],
  items: [
    item('The factory land is still registered in the name of the founder.', 'ppe', 'given', 'Title deeds of immovable property belong here.'),
    item('Machines have not been checked against the register for six years.', 'ppe', 'stock', 'Physical checks of plant at reasonable intervals belong here.'),
    item('A building was revalued without the report of a registered valuer.', 'ppe', 'cost', 'The clause asks who made the valuation.'),
    item('Proceedings are pending over a house held in the name of another person.', 'ppe', 'given', 'Benami property is the last part of this clause.'),
    item('The count of finished goods showed 14% less than the books.', 'stock', 'cost', 'Differences of 10% or more in a class of inventory are dealt with here.'),
    item('The quarterly statement to the bank showed more stock than the books, with a cash credit limit of ₹ 9 crore.', 'stock', 'deposits', 'Such statements are compared with the books if the limits are above ₹ 5 crore.'),
    item('A loan to another firm that fell due was settled by giving a fresh loan.', 'given', 'deposits', 'Loans renewed to hide an overdue amount are reported here.'),
    item('Interest on a loan to an associate has been overdue for five months.', 'given', 'stock', 'The clause asks for amounts overdue for more than ninety days.'),
    item('A guarantee was given for a supplier on terms that harm the company.', 'given', 'deposits', 'The clause asks whether the terms are against the interest of the company.'),
    item('The company took money from the public without following sections 73 to 76.', 'deposits', 'given', 'These sections are the law on deposits.'),
    item('An order of the Tribunal to repay depositors was not followed.', 'deposits', 'cost', 'The clause asks whether such orders were obeyed.'),
    item('A steel maker that has to keep cost records under section 148 kept none.', 'cost', 'stock', 'The clause asks whether they were specified, and then made and maintained.'),
  ],
});

const ASSETS: Scene[] = [
  scene('The books of a company show a warehouse of ₹ 4 crore. Its title deed is in the name of a director, and no dispute is pending. What does clause (i) ask for?', 'Details of the property, its holder and the reason', 'The Order gives a table for it: description, value, holder, whether a promoter or director or one of their relatives or an employee, period, and reason.', ['Nothing, since no dispute is pending', 'Added a condition.', 'A dispute is mentioned in addition. The statement is due without one.'], ['An adverse opinion on the accounts as a whole', 'Took a legal answer for the opinion.', 'If the company controls the property, the accounts can be right.'], ['A transfer of the warehouse to the auditor in trust', 'Gave the auditor property of the client.', 'The auditor only reports.']),
  scene('A company holds an office on a lease that was properly signed in its favour. Must the auditor list it among properties not held in the company’s name?', 'No, properly signed leases are left out here', 'Clause (i) leaves out properties of which the company is the lessee, if the lease agreement is duly executed in its favour.', ['Yes, as the landlord’s name is on the title deed', 'Overlooked the exception.', 'It would otherwise cover each rented office.'], ['Yes, as a lease is a kind of benami holding', 'Mixed up two matters.', 'A lease in the company’s own name hides nothing.'], ['No, as the clause is about machines only', 'Read the clause too narrowly.', 'Title deeds concern land and buildings.']),
  scene('In the year a company revalued its land by a registered valuer. The value of the class went up by 34%. What does the auditor state?', 'That a registered valuer made it, and the change', 'The amount is stated if the change is 10% or more of the net carrying value of the class.', ['Nothing, as a registered valuer was used', 'Stopped at the first question.', 'The amount of a large change is asked for as well.'], ['That revaluation is forbidden by the Order', 'Invented a ban.', 'The accounting standards allow it. The Order asks for facts.'], ['The name and the fee of the valuer in each case', 'Gave details that are not asked for.', 'The Order wants the basis and the amount.']),
  scene('The management counted stock only at the two largest of its seven depots. The others hold half of the stock. What does clause (ii) ask of the auditor?', 'A view on whether coverage and procedure are fit', 'It is not enough that a count took place. The auditor judges how far it went and how it was done.', ['A count of all the depots by the auditor alone', 'Moved the duty of the management to the auditor.', 'The management counts. The auditor attends and reports.'], ['A statement that a count took place, and no more', 'Left out half of the clause.', 'The Order asks for an opinion on coverage and procedure.'], ['An estimate of the stock at the five other depots', 'Put a guess in place of a report.', 'The gap in the coverage has to be reported.']),
  scene('A company has a cash credit limit of ₹ 8 crore on the security of its stock and debtors. The statement for June showed the bank debtors of ₹ 6 crore, the books ₹ 4 crore. What follows?', 'The difference is reported with its details', 'The limit is above ₹ 5 crore, so clause (ii)(b) asks whether the quarterly statements agree with the books.', ['Nothing, as the bank can look after itself', 'Left the readers without a warning.', 'The clause was written for just this case.'], ['Nothing, as only the statement of March counts', 'Limited the clause to the year end.', 'All quarterly statements of the year count.'], ['The auditor corrects the statement and sends it to the bank', 'Did the work of the management.', 'The auditor reports the difference.']),
  scene('A company granted a loan without any terms of repayment to a firm of its promoter. What does clause (iii) ask for?', 'The amount and the share of such loans, also to related parties', 'Loans on demand, or without terms, are stated with their total, their percentage and the part that went to promoters and related parties.', ['A letter to the promoter asking for repayment', 'Let the auditor collect debts.', 'The company collects. The auditor reports.'], ['The entry of the whole loan as an expense of the year', 'Changed the accounts.', 'A loan is an asset, unless it is lost.'], ['The consent of all of the members before the report is signed', 'Invented a condition.', 'The report informs the members.']),
  scene('A loan of ₹ 2 crore to a customer fell due in May. In June the company gave the customer a new loan of ₹ 2 crore, with which the old one was paid. Why does the Order ask for this?', 'Because a fresh loan can hide that the old one is bad', 'Such dealing keeps a bad loan looking good. The clause asks for the amount and for its share in the loans of the year.', ['Because the Act does not let a company give two loans to one person', 'Invented a ban.', 'Two loans are allowed. What counts is the purpose.'], ['Because the new loan has to be treated as sales', 'Took a loan for income.', 'Nothing was sold.'], ['Because the customer has to be reported to the police', 'Drew the wrong conclusion.', 'The auditor informs the members of the facts.']),
  scene('A sugar mill has to keep cost records under section 148. What does the auditor of the yearly accounts report about them?', 'Whether they were specified, and were kept', 'Clause (vi) asks no more. A detailed check of the cost records is the task of a cost auditor, where one is needed.', ['A full opinion on the cost of each product', 'Took over the cost audit.', 'That is a separate audit by a cost accountant.'], ['Nothing, as cost records are not books of account', 'Overlooked a clause of the Order.', 'It names them expressly.'], ['The fee that was paid to the cost auditor', 'Reported on something else.', 'The clause is about the records.']),
  scene('At the physical check of its machines, a company found that eleven of them are missing, which is a material amount. What does clause (i) ask the auditor to say?', 'Whether this was dealt with properly in the books', 'The clause asks whether checks are made at reasonable intervals, whether material differences were found, and what the books show of them.', ['Whether the persons who took them were punished', 'Asked about persons.', 'The clause is about checks and books.'], ['Whether the machines were insured for their full value', 'Asked for something else.', 'Insurance is not in this clause.'], ['Whether new machines were ordered before 31 March', 'Asked about plans.', 'The question is what the accounts show.']),
  scene('The count of raw cotton showed 14% less than the records. The company corrected the books. Does clause (ii) of the Order still ask for a word on it?', 'Yes, as the gap in this class is 10% or more', 'The auditor says whether such differences were noticed, and whether the books deal with them properly.', ['No, as the books have been corrected', 'Took the correction for silence.', 'That it was dealt with is a part of the answer.'], ['No, as the clause starts at a gap of 25%', 'Named a wrong limit.', 'It is 10% in the aggregate for a class of stock.'], ['Yes, as every gap has to be named', 'Overlooked the limit.', 'Smaller gaps are not asked for.']),
  scene('Instalments of a loan that a company gave to a supplier have been overdue for five months. What does clause (iii) ask for?', 'The amount overdue, and whether steps to recover it were taken', 'Amounts overdue for more than ninety days are stated in total, with a view on the steps of the company.', ['Only the name of the supplier who has not paid', 'Named a person in place of the facts.', 'The clause asks for the total and the steps.'], ['Only the interest that the company has lost so far', 'Looked at one part.', 'The loan itself is overdue.'], ['Nothing, as less than a year has passed', 'Invented a limit.', 'The clause speaks of ninety days.']),
  scene('A public company that is no finance company took deposits from the public without following sections 73 to 76. What does the auditor report under clause (v)?', 'The nature of the breaches, and any order that was not followed', 'The clause covers deposits and amounts treated as deposits, and orders of the tribunals, courts or the Reserve Bank.', ['The names of the persons who gave the money', 'Told the names in place of the breach.', 'The clause asks what was done wrong.'], ['The rate of interest that other companies pay', 'Compared rates.', 'The law on deposits is in question.'], ['Nothing, if all the deposits were repaid in time', 'Took repayment for compliance.', 'The rules hold for taking the money too.']),
];
const assets = sceneTemplate({ id: 'U18.assets-and-loans-given', conceptId: 'c4', difficulty: 'medium', scenes: ASSETS, hints: ['The Order asks for facts and amounts, and the auditor does not act for the management.'] });

const CLASSES = ['Raw materials', 'Finished goods', 'Stores and spares'] as const;

const say = (xs: readonly string[]): string => (xs.length === 0 ? 'None of the three classes' : xs.length === 3 ? 'All three of the classes' : xs.length === 2 ? `${xs[0]} and ${(xs[1] as string).toLowerCase()} only` : `${xs[0]} only`);
const discrepancy = computedTextTemplate({
  id: 'U18.ten-percent-discrepancy',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const rows = CLASSES.map((c) => {
      const book = rng.int(4, 40) * 5 * LAKH;
      const pct = rng.pick([4, 6, 7, 8, 12, 13, 14, 16]);
      const short = rng.int(0, 3) > 0;
      return { c, book, pct, gap: (book * pct) / 100, short };
    });
    const hit = rows.filter((r) => r.pct >= TENTH);
    if (hit.length === 0 || hit.length === 3) return null;
    const total = rows.reduce((s, r) => s + r.gap, 0);
    const book = rows.reduce((s, r) => s + r.book, 0);
    const largest = [...rows].sort((a, b) => b.gap - a.gap)[0]!;
    const low = rows.find((r) => r.pct < TENTH)!;
    const slip = rng.int(0, 1);
    const right = say(hit.map((r) => r.c));
    const whole = total / book >= TENTH / 100 ? say(CLASSES) : say([]);
    const shorts = say(rows.filter((r) => r.pct >= TENTH && r.short).map((r) => r.c));
    const pool = [
      err(whole, 'Tested the inventory as one sum.', `The test is made for each class. In total the differences are ${rupees(total)} on ${rupees(book)}.`, true),
      ...(hit.length === 2 ? [err(say(rows.filter((r) => r.pct < TENTH || r === hit[slip]).map((r) => r.c)), 'Miscounted one of the classes.', `${low.c} is at ${low.pct}%, below the limit, and ${hit[1 - slip]!.c.toLowerCase()} at ${hit[1 - slip]!.pct}%.`)] : []),
      err(say([largest.c]), 'Picked the largest amount.', `The share in the books of the class decides: for ${largest.c.toLowerCase()} it is ${largest.pct}%.`),
      err(shorts, 'Looked at shortages only.', 'An excess is a discrepancy too.'),
      err(say(rows.filter((r) => r.pct < TENTH).map((r) => r.c)), 'Named the classes below the limit.', 'The limit is 10% or more.'),
      err(say(rows.filter((r) => r !== rows.find((x) => x.pct < TENTH)).map((r) => r.c)), 'Miscounted one of the classes.', 'Work out the percentage of each class.'),
      err(whole === say(CLASSES) ? say([]) : say(CLASSES), 'Gave one answer for the whole inventory.', 'Each class is tested on its own.'),
    ];
    const seen = new Set([right]);
    const errors = pool.filter((e) => !seen.has(String(e.value)) && seen.add(String(e.value))).slice(0, 3);
    if (errors.length < 3) return null;
    return {
      text: `At ${rng.pick(COMPANIES)} Ltd. the management counted the stock and compared it with the books. For which classes was there a discrepancy of 10% or more, so that clause (ii) of CARO 2020 asks how it was dealt with in the books?`,
      tables: [{ caption: 'Result of the count', head: ['Class', 'Books ₹', 'Count ₹'], rows: rows.map((r) => [r.c, rupees(r.book), rupees(r.short ? r.book - r.gap : r.book + r.gap)]) }],
      conventions: ['Measure each difference as a percentage of the value in the books. Within a class all differences run in the same direction.'],
      hints: ['Find the difference of each class and divide it by the value in the books.'],
      working: rows.map((r) => ({ title: r.c, text: `${r.short ? 'Shortage' : 'Excess'} ${rupees(r.gap)} on ${rupees(r.book)} = ${r.pct}%.` })),
      explanation: `${right}. The other differences are below 10% of their class.`,
      correct: right,
      errors,
    };
  },
  check(q: McqQuestion) {
    return say(CLASSES.filter((c) => { const [b, n] = [val(q, c), val(q, c, 2)]; return Math.abs(b - n) * 100 >= TENTH * b; }));
  },
});

// ---------------------------------------------------------------- c5

const MONEY: Scene[] = [
  scene('A company took a term loan of ₹ 10 crore for a new machine and used ₹ 3 crore of it to pay dividend. What does clause (ix) ask the auditor to report?', 'The amount used otherwise, and the purpose it was used for', 'The clause asks whether a term loan was used for what it was taken for.', ['Only the total of the loan and the name of the bank', 'Left out what matters.', 'The clause is about the diversion.'], ['Nothing, as long as the interest is paid in time', 'Took punctual interest for proper use.', 'Default and use are separate questions of the clause.'], ['The names of the members who received the dividend', 'Followed the money too far.', 'The amount and its use are enough.']),
  scene('A cash credit of a mill, meant for daily working, has paid for a new building. The instalments to the bank are all in time. What does the auditor report?', 'That short-term funds were used for a long-term purpose', 'Clause (ix)(d) asks for the nature and the amount. Such use can leave a company short of cash.', ['That the mill has defaulted in repaying the bank', 'Saw a default where there is none.', 'All instalments were paid in time.'], ['That the building must be sold within the year', 'Gave an order to the company.', 'The auditor reports and does not manage.'], ['Nothing, as a bank may lend for any purpose', 'Overlooked a part of the clause.', 'The question is how the company has used the money.']),
  scene('A company disputes a demand for customs duty of ₹ 40 lakh. It has only written to the department to protest. No appeal was filed. How is the amount treated under clause (vii)?', 'As undisputed, since a mere letter is no dispute here', 'The Order says that a representation to the department alone is not to be treated as a dispute.', ['As disputed, since the company does not agree', 'Took a protest for a dispute.', 'An appeal or a case before a forum is needed.'], ['As paid, since a letter stops the duty', 'Took a letter for a payment.', 'The duty is still owed.'], ['As a loan, since the state is waiting for its money', 'Changed the nature of the debt.', 'It is a statutory due.']),
  scene('A company has appealed to a tribunal against a tax demand of ₹ 75 lakh and has paid nothing so far. What does clause (vii) ask for?', 'The amount and the forum where the dispute is pending', 'Clause (vii)(b) wants both, so that readers can judge the risk.', ['Only a sentence that all dues are paid', 'Hid an open demand.', 'The amount has not been deposited.'], ['The opinion of the auditor on who will win the case', 'Asked for a prophecy.', 'The Order wants facts.'], ['An entry of ₹ 75 lakh among the arrears not in dispute', 'Used the wrong part of the clause.', 'An appeal has been filed, so it is in dispute.']),
  scene('Eighteen months ago a company made a public offer of shares for a new plant. This year it raised no money. A colleague wants to report under clause (x)(a). What is right?', 'The clause asks about money raised during the year', 'Nothing was raised this year, so the answer says that the clause does not apply.', ['The clause asks about all offers since the company was formed', 'Stretched the clause.', 'It speaks of money raised during the year.'], ['The clause asks about private loans of the promoters', 'Read something else into it.', 'It is about public offers, including debt instruments.'], ['The clause asks about the market price of the shares', 'Mixed up use and price.', 'The use of the money is the point.']),
  scene('A company made a private placement of debentures that can be converted into shares. What does clause (x)(b) ask?', 'Whether sections 42 and 62 were followed and the money used as stated', 'The clause covers preferential allotment and private placement of shares or convertible debentures.', ['Whether the investors are satisfied with the interest', 'Asked about feelings.', 'The clause is about the law and the use of the money.'], ['Whether the debentures have been listed on an exchange', 'Asked for something that is not needed.', 'A private placement need not be listed.'], ['Whether the money lies untouched in a bank account', 'Asked for the opposite of use.', 'The money is there to be used for its purpose.']),
  scene('In a tax assessment a trading company admitted income of ₹ 30 lakh that was never in its books. What does clause (viii) ask next?', 'Whether this income has now been recorded in the books', 'Income surrendered in a tax case has to be brought into the accounts during the year.', ['Whether the tax officer has kept it secret', 'Turned the purpose round.', 'The clause wants openness towards the members.'], ['Whether it is above the turnover of the year', 'Invented a comparison.', 'No such limit is named.'], ['Whether the auditor of the past has paid a share of the tax', 'Moved the tax to someone else.', 'The company owes the tax.']),
  scene('A company paid a bank instalment 47 days late. Before the year ended, all was settled. What does the auditor do under clause (ix)?', 'Reports the default with the lender, the amount and the days of delay', 'The table in the Order has a column for amounts not paid on the due date and one for the days of delay or unpaid.', ['Leaves it out, since nothing is owed at the year end', 'Looked at the last day only.', 'A delay in the year is a default too.'], ['Calls the company a wilful defaulter', 'Took a delay for a declaration by a lender.', 'Only a lender declares this, and the clause asks about it separately.'], ['Asks the bank to give up its claim to interest', 'Bargained for the client.', 'The auditor reports.']),
  scene('Provident fund dues for August were payable by 15 September. On 31 March they are still unpaid, and nobody disputes them. What does clause (vii)(a) ask for?', 'The amount, as it is more than six months in arrears', 'Undisputed dues that are open on the last day of the year for more than six months from the day on which they became payable are stated.', ['Nothing, as the dues belong to the same year', 'Looked at the year and not at the months.', 'More than six months have passed since 15 September.'], ['The amount, with the forum where the dispute is pending', 'Used the part on disputes.', 'Nobody disputes the dues.'], ['The names of the workers whose money is missing', 'Asked for too much.', 'The clause wants the amount of the arrears.']),
  scene('A company borrowed ₹ 5 crore in order to repay the loan of its subsidiary, which had run out of cash. What does clause (ix) ask for?', 'Details, with the nature of the dealing and the amount', 'The clause asks for funds taken to meet the obligations of subsidiaries, associates or joint ventures. They can pull down the parent.', ['A new balance sheet in which both are one company', 'Moved to group accounts.', 'The clause is about the separate report.'], ['A word on it only if the subsidiary is abroad', 'Added a condition.', 'The country does not matter.'], ['Nothing, as parents are bound to pay for subsidiaries', 'Invented a duty.', 'Each company answers for its own debts as a rule.']),
  scene('In November a bank declared a company a wilful defaulter. The company has since made an offer to the bank. What does the auditor state under clause (ix)?', 'That a lender has made this declaration', 'The clause asks whether a bank, a financial institution or another lender has declared the company a wilful defaulter.', ['That the offer to the bank is a fair one', 'Judged the offer.', 'The clause asks for the fact of the declaration.'], ['Nothing, as an offer takes the declaration back', 'Took an offer for a settlement.', 'The declaration stands until the lender changes it.'], ['That the auditor regards the bank as mistaken', 'Took sides.', 'The Order asks for a fact.']),
  scene('This year a company raised ₹ 50 crore from the public for a new plant. It used ₹ 12 crore of it to repay a loan of its promoter. What does clause (x)(a) call for?', 'The details of the other use, and whether it was put right', 'The clause asks whether money raised by a public offer went to its stated purpose.', ['The date on which the plant will start to work', 'Asked about the future.', 'The clause is about the use of the money.'], ['A statement that promoters may be repaid first', 'Defended the company.', 'The offer named another purpose.'], ['A refund of ₹ 12 crore by the auditor’s order', 'Gave the auditor powers of a court.', 'The auditor reports the facts.']),
];
const money = sceneTemplate({ id: 'U18.dues-and-money-raised', conceptId: 'c5', difficulty: 'medium', scenes: MONEY, hints: ['Ask what the reader wants to know: was it paid, was it used as promised, is it in dispute?'] });

const DUE = [
  ['Provident fund', '15', ['June 2025', 'July 2025', 'August 2025', 'November 2025', 'December 2025', 'January 2026']],
  ['GST', '20', ['June 2025', 'July 2025', 'August 2025', 'November 2025', 'December 2025', 'January 2026']],
  ['Tax deducted at source', '7', ['June 2025', 'July 2025', 'August 2025', 'November 2025', 'December 2025', 'January 2026']],
] as const;
const OLD: readonly string[] = ['June 2025', 'July 2025', 'August 2025'];
const FORUM = 'in appeal before the Tribunal';
const arrears = figureTemplate({
  id: 'U18.arrears-of-more-than-six-months',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const t = 10_000;
    const kinds = rng.shuffle(DUE).slice(0, 3);
    const [oldA, oldB, fresh] = [rng.pick(kinds[0]![2].slice(0, 3)), rng.pick(kinds[1]![2].slice(0, 3)), rng.pick(kinds[2]![2].slice(3))];
    const [a, b, c, d] = [rng.int(8, 60) * t, rng.int(8, 60) * t, rng.int(8, 60) * t, rng.int(90, 240) * t];
    if (new Set([a, b, c, d]).size < 4 || a + b === d || a + b + d === a + b + c || a + b === c) return null;
    const rows = rng.shuffle([[kinds[0]![0], `${kinds[0]![1]} ${oldA}`, '–', a], [kinds[1]![0], `${kinds[1]![1]} ${oldB}`, '–', b], [kinds[2]![0], `${kinds[2]![1]} ${fresh}`, '–', c], ['Income tax demand', `30 ${rng.pick(['June 2025', 'April 2025'])}`, FORUM, d]] as [string, string, string, number][]);
    return {
      text: 'These statutory dues of a company are unpaid on 31 March 2026, the last day of its financial year. Which amount does the auditor state under clause (vii)(a) of CARO 2020 as arrears of undisputed dues for more than six months?',
      tables: [{ caption: 'Unpaid on 31 March 2026', head: ['Due', 'Payable on', 'Dispute', '₹'], rows: rows.map((r) => [r[0], r[1], r[2], rupees(r[3])]) }],
      hints: ['Count six months from the day on which each amount became payable.', 'A demand that is under appeal goes to clause (vii)(b).'],
      working: [
        { title: 'More than six months, not disputed', text: `${kinds[0]![0]} ${rupees(a)} and ${kinds[1]![0]} ${rupees(b)}: payable before 30 September 2025.` },
        { title: 'Not more than six months', text: `${kinds[2]![0]} ${rupees(c)}, payable on ${kinds[2]![1]} ${fresh}.` },
        { title: 'In dispute', text: `Income tax ${rupees(d)}: stated under clause (vii)(b), with the forum.` },
        { title: 'Amount', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}.` },
      ],
      explanation: `The arrears to be stated are ${rupees(a + b)}.`,
      answer: a + b,
      errors: [
        err(a + b + c, 'Included a due that is not yet six months old.', `${kinds[2]![0]} was payable on ${kinds[2]![1]} ${fresh}, less than six months before the year end.`, true),
        ...rng.shuffle([
          err(a + b + d, 'Included the demand under appeal.', 'It is in dispute and goes to clause (vii)(b).'),
          err(Math.max(a, b), 'Took the larger of the two old dues.', 'All undisputed dues of more than six months are added.'),
          err(c, 'Took the due that is not yet six months old.', 'The clause asks for the older ones.'),
        ]).slice(0, 2),
      ],
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (r[2] === '–' && OLD.some((m) => (r[1] as string).endsWith(m)) ? Number((r[3] as string).replace(/\D/g, '')) : 0), 0),
});

// ---------------------------------------------------------------- c6

const conduct = matchTemplate({
  id: 'U18.match-later-clauses',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each clause of CARO 2020 with what it asks.',
  heads: ['Clause', 'What it asks'],
  hints: ['The subject in the left column is a key word of the question on the right.'],
  pairs: [
    ['(xi) Fraud', 'Was any fraud by or on the company noticed, and were complaints of whistle-blowers considered?'],
    ['(xiii) Related parties', 'Do these dealings comply with sections 177 and 188, and are they disclosed?'],
    ['(xiv) Internal audit', 'Does the system fit the size and nature of the business, and were its reports considered?'],
    ['(xv) Non-cash dealings', 'Did directors exchange assets with the company, and was section 192 followed?'],
    ['(xvii) Cash losses', 'Were there any this year and in the year before, and how much?'],
    ['(xviii) Resignation', 'Did a statutory auditor leave during the year, and were the concerns considered?'],
    ['(xix) Ability to pay', 'Can liabilities on the balance sheet date be met within one year?'],
    ['(xx) Social responsibility', 'Was the unspent amount moved to the right fund or account in time?'],
    ['(xxi) Group accounts', 'Which companies of the group have adverse remarks in their own CARO reports?'],
  ],
});

const LATE: Scene[] = [
  scene('The auditor of a company resigned in October and wrote of doubts about its sales figures. A new auditor reports in May. What does clause (xviii) ask?', 'Whether the new auditor has considered these concerns', 'A resignation in the middle of a term can be a warning, and the reasons must not be lost.', ['Whether the old auditor has found another client', 'Asked about the person.', 'The issues raised are the point.'], ['Whether the company has paid a fine for the change', 'Invented a fine.', 'The clause is about concerns.'], ['Whether the new auditor agrees to a lower fee', 'Thought of the price.', 'Readers want to know about the doubts.']),
  scene('The cashier of a company stole ₹ 3 lakh. The amount was found out and recovered in the same year. Must clause (xi) mention it?', 'Yes, with its nature and the amount', 'The clause asks for any fraud on the company that was noticed during the year. No lower limit is named, and recovery does not undo it.', ['No, as the money has come back', 'Took recovery for an excuse.', 'The fraud was still noticed in the year.'], ['No, as the amount is below ₹ 1 crore', 'Carried over a limit of section 143(12).', 'That limit decides whether the Central Government is informed.'], ['No, as the company was the victim', 'Read half of the clause.', 'It covers fraud by the company and fraud on the company.']),
  scene('A company sells its old car to a director, who gives a plot of land in return. No money is paid. Which clause of the Order is touched first of all?', 'Clause (xv), on non-cash dealings with directors', 'It asks whether section 192 was complied with, which needs the approval of the members for such an exchange.', ['Clause (vi), on cost records of the company', 'Took a random clause.', 'No product is being made here.'], ['Clause (xii), on the rules for Nidhi companies', 'Took a random clause.', 'Nidhi companies take deposits from their members.'], ['Clause (x), on money raised by public offers', 'Saw an issue of shares.', 'Nothing was issued to the public.']),
  scene('On the balance sheet date a company owes ₹ 12 crore, payable by December. It has cash and sound debtors of ₹ 4 crore, and no plan to raise more. What does clause (xix) call for?', 'A statement that paying in time is materially uncertain', 'The auditor looks at ratios, ageing, expected receipts and payments, and the plans of the board.', ['A clean answer, as the accounts show all the debts', 'Took disclosure for ability to pay.', 'The clause asks whether the debts can be met.'], ['An answer only after December, when all is known', 'Waited too long.', 'The judgement is made on the date of the report.'], ['No answer, as the future is never a matter for auditors', 'Overlooked what the clause asks.', 'It asks about the debts that fall due in the next year.']),
  scene('In its yearly accounts a group combines nine companies. In two of them the auditors gave adverse remarks under CARO. What stands in the report on the group accounts?', 'The names of the two and the paragraphs concerned', 'Clause (xxi) sends the reader to the right place in the separate reports.', ['All the CARO answers of all nine companies in full', 'Asked for far too much.', 'Only qualifications and adverse remarks are pointed out.'], ['Nothing, as the holding company has a clean report', 'Hid the remarks.', 'The clause is there to bring them up.'], ['A fresh CARO report on the group as one company', 'Made the group a company.', 'Only clause (xxi) applies to group accounts.']),
  scene('A large company has an internal audit with one junior clerk for forty factories. What does the auditor report under clause (xiv)?', 'That the system does not fit the size and nature of the business', 'The clause asks for this judgement, and not only whether an internal audit exists.', ['That an internal audit exists, which is all that is asked', 'Left out the judgement.', 'The clause speaks of size and nature of the business.'], ['That the clerk should be paid a higher salary', 'Gave advice in place of an answer.', 'Advice may go into a letter to the board.'], ['That the accounts cannot be true and fair', 'Went too far.', 'Weak internal audit does not prove wrong accounts.']),
  scene('A finance company gives loans to the public, but has no registration from the Reserve Bank of India. Which question of the Order does this answer with “no”?', 'Whether it has the registration it needs', 'Clause (xvi) asks whether registration is required, and whether the company has it.', ['Whether the cost records have been maintained', 'Took a clause for makers of goods.', 'Lending needs no cost records.'], ['Whether the title deeds are held in its name', 'Took a clause on land.', 'The matter is a licence, not a title.'], ['Whether the statutory dues were paid regularly', 'Took a registration for a tax.', 'Nothing is said about dues.']),
  scene('A company had a net loss of ₹ 20 lakh after charging depreciation of ₹ 65 lakh. All else was in cash. Has it a cash loss for clause (xvii)?', 'No, since it earned cash of ₹ 45 lakh', 'Depreciation takes no cash. Loss of ₹ 20 lakh and depreciation of ₹ 65 lakh give a cash profit of ₹ 45 lakh.', ['Yes, a cash loss of ₹ 20 lakh', 'Took the net loss for the cash loss.', 'Depreciation was charged without a payment.'], ['Yes, a much larger cash loss of ₹ 85 lakh', 'Added depreciation to the loss.', 'It is taken out of the loss.'], ['Yes, a cash loss of ₹ 65 lakh', 'Took the depreciation for the loss.', 'It is the item that needs no cash.']),
  scene('During the year a company received three complaints from whistle-blowers about its purchase department. What does clause (xi) ask?', 'Whether the auditor has considered these complaints', 'Such complaints are often the first sign of a fraud, and the auditor uses them in planning the tests.', ['Whether the names of the three have been published', 'Endangered those who speak up.', 'Their identity is protected.'], ['Whether the purchase department has been closed', 'Asked for a business decision.', 'The clause is about the work of the auditor.'], ['Whether the three have left the company since then', 'Followed the persons.', 'What they report is the point.']),
  scene('A company bought goods for ₹ 9 crore from a firm of its director’s spouse. What does clause (xiii) ask the auditor?', 'Whether sections 177 and 188 were kept, and the notes are complete', 'Dealings with related parties need the approvals that the Act lays down, and disclosure under the accounting standard.', ['Whether the goods were cheaper than in the year before', 'Asked about the price of another year.', 'The clause is about law and disclosure.'], ['Whether the spouse has a share in the company too', 'Asked for a detail that decides nothing here.', 'The firm is a related party in any case.'], ['Whether such dealings have been given up for good', 'Took them for forbidden.', 'They are allowed with approval and disclosure.']),
  scene('On 31 March ₹ 30 lakh meant for an ongoing project under corporate social responsibility is unspent. What does clause (xx) ask?', 'Whether it was moved to a special bank account', 'For ongoing projects section 135(6) asks for a transfer to a separate account. Other unspent amounts go to a fund named in Schedule VII.', ['Whether it was shared out among the members', 'Gave the money to the owners.', 'It is meant for social purposes.'], ['Whether it was added to the general reserve', 'Kept the money in the business.', 'It has to stay apart until it is spent.'], ['Whether it was paid to the auditor as a deposit', 'Gave the auditor a role in the project.', 'The auditor only reports.']),
  scene('A Nidhi company has net owned funds of ₹ 1 crore and deposits of ₹ 24 crore. Which answer does clause (xii) call for?', 'The ratio of 1 to 20 is not kept', 'With net owned funds of ₹ 1 crore, deposits may reach ₹ 20 crore. The clause also asks about 10% of deposits in safe, unencumbered form.', ['The ratio of 1 to 25 is kept', 'Used a wrong ratio.', 'The clause names 1 to 20.'], ['The ratio is kept, as deposits are above the funds', 'Took it for a lower limit.', 'It is an upper limit for the deposits.'], ['The ratio does not matter to a Nidhi company', 'Overlooked the clause.', 'It was written for Nidhi companies.']),
];
const late = sceneTemplate({ id: 'U18.conduct-and-survival', conceptId: 'c6', difficulty: 'medium', scenes: LATE, hints: ['Which subject does the case touch: fraud, directors, licence, cash, or the group?'] });

const LOSS = 'Net loss after tax';
const FREE = ['Depreciation', 'Goodwill written down for impairment', 'Amortisation of a patent'] as const;
const PAID = ['Interest paid to the bank', 'Rent paid'] as const;
const cashLoss = figureTemplate({
  id: 'U18.cash-loss',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [x, y] = rng.shuffle(FREE).slice(0, 2) as [string, string];
    const paid = rng.pick(PAID);
    const [a, b, c] = [rng.int(12, 40) * LAKH, rng.int(4, 11) * LAKH, rng.int(5, 30) * LAKH];
    const loss = a + b + rng.int(9, 60) * LAKH;
    const answer = loss - a - b;
    if (c === a || c === b || loss - a - b - c <= 0 || answer === a || answer === b || answer === a + b || loss - a - b - c === a + b) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. made a loss in the year. What cash loss does the auditor state under clause (xvii) of CARO 2020?`,
      tables: [{ caption: 'From the statement of profit and loss', head: ['Item', '₹'], rows: [[LOSS, rupees(loss)], ...rng.shuffle([[x, rupees(a)], [y, rupees(b)], [paid, rupees(c)]])] }],
      conventions: ['The three items below the loss were charged as expenses before it was found. Cash loss means the net loss before depreciation, amortisation and impairment.'],
      hints: ['Which expenses did not take any money out of the company?'],
      working: [{ title: 'Expenses without a payment', text: `${x} ${rupees(a)} + ${y} ${rupees(b)} = ${rupees(a + b)}.` }, { title: 'Cash loss', text: `${rupees(loss)} − ${rupees(a + b)} = ${rupees(answer)}. “${paid}” stays in, as it was paid.` }],
      explanation: `The cash loss is ${rupees(answer)}.`,
      answer,
      errors: [err(loss, 'Took the net loss for the cash loss.', 'It contains expenses that need no cash.', true), ...rng.shuffle([err(loss + a + b, 'Added the expenses that need no cash.', 'They made the loss larger, so they are taken out.'), err(loss - a - b - c, `Took out “${paid}” as well.`, 'This amount was really paid.'), err(a + b, 'Gave the expenses that need no cash.', 'They are taken out of the loss, and the rest is the cash loss.')]).slice(0, 2)],
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).slice(1).reduce((s, r) => s - (FREE.some((f) => f === r[0]) ? val(q, r[0] as string) : 0), val(q, LOSS)),
});

const DUTY = 'To be spent under section 135 for 2025-26';
const SPENT = 'Spent by 31 March 2026';
const ONGOING = 'Left over from an approved ongoing project';
const csr = figureTemplate({
  id: 'U18.unspent-social-money',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const duty = rng.int(60, 160) * LAKH;
    const spent = Math.round((duty * rng.int(30, 60)) / 100 / LAKH) * LAKH;
    const left = duty - spent;
    const ongoing = Math.round((left * rng.int(25, 70)) / 100 / LAKH) * LAKH;
    const answer = left - ongoing;
    if (answer === ongoing || answer === spent || spent === left) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. has not spent all that it must spend on social responsibility. Which amount has to be in a fund named in Schedule VII by 30 September 2026, so that the auditor can answer clause (xx)(a) of CARO 2020 favourably?`,
      tables: [{ caption: 'Social responsibility for the year ended 31 March 2026', head: ['Point', '₹'], rows: [[DUTY, rupees(duty)], [SPENT, rupees(spent)], [ONGOING, rupees(ongoing)]] }],
      conventions: ['The amount left over from the ongoing project is a part of the total not spent.'],
      hints: ['What was not spent has two parts, and each goes to another place.'],
      working: [{ title: 'Not spent', text: `${rupees(duty)} − ${rupees(spent)} = ${rupees(left)}.` }, { title: 'Ongoing project', text: `${rupees(ongoing)} goes to a special bank account within 30 days of the year end: clause (xx)(b).` }, { title: 'The rest', text: `${rupees(left)} − ${rupees(ongoing)} = ${rupees(answer)}, to a fund within six months of the year end.` }],
      explanation: `${rupees(answer)} has to go to a fund named in Schedule VII.`,
      answer,
      errors: [err(left, 'Sent the whole unspent amount to the fund.', 'The part for the ongoing project goes to a special account.', true), err(ongoing, 'Took the part for the ongoing project.', 'That part goes to the special account.'), err(duty - ongoing, 'Forgot what has been spent.', 'Only money that was not spent has to be moved.')],
    };
  },
  check: (q: McqQuestion) => val(q, DUTY) - val(q, SPENT) - val(q, ONGOING),
});

// ---------------------------------------------------------------- c7

const LINK: Fact[] = [
  fact('An unfavourable answer under CARO is given with its basis.', 'An unfavourable answer under CARO is given without a basis, to protect the company.', 'Paragraph 4 of the Order asks for the reasons.'),
  fact('An unfavourable answer under CARO does not by itself modify the opinion on the accounts.', 'An unfavourable answer under CARO always turns the opinion on the accounts into an adverse one.', 'A title deed in a wrong name or a late payment of dues can go with accounts that are true and fair.'),
  fact('A matter under CARO that also misstates the accounts in a material way affects the opinion too.', 'A matter reported under CARO can never affect the opinion on the accounts.', 'Stock differences that were not booked, for instance, belong in both places.'),
  fact('CARO adds to the report under section 143 and does not replace it.', 'CARO replaces the report under section 143 for large companies.', 'The answers are given in addition to those of section 143(3) and rule 11.'),
  fact('The auditor’s answers under CARO are part of a report to the members.', 'The auditor’s answers under CARO are a secret letter to the Central Government.', 'They stand in the audit report or in an annexure to it.'),
  fact('CARO 2020 applies to audits of years that begin on or after 1 April 2021.', 'CARO 2020 applies to audits of all years since the Companies Act was passed.', 'It was issued in February 2020, and its start was put off twice.'),
  fact('The small company exception holds even if the company has large bank loans.', 'The small company exception ends as soon as the company takes a bank loan.', 'The Act defines a small company by paid-up capital and turnover, not by loans.'),
  fact('A fraud of ₹ 1 crore or more by officers or employees is also reported to the Central Government.', 'A fraud of ₹ 1 crore or more by officers or employees is reported nowhere but under CARO.', 'Section 143(12) with rule 13 asks for this report in Form ADT-4.'),
];
const link = statementsTemplate({ id: 'U18.statements-on-the-answers', conceptId: 'c7', difficulty: 'complex', about: 'CARO 2020 and the audit report', facts: LINK, hints: ['CARO gives information on single matters. The opinion is about the accounts as a whole.'] });
const linkTrue = factTemplate({ id: 'U18.true-of-the-answers', conceptId: 'c7', difficulty: 'easy', about: 'answers under CARO 2020', facts: LINK, hints: ['What does CARO add to the audit report?'] });

const effect = classifyTemplate({
  id: 'U18.where-in-the-report',
  conceptId: 'c7',
  difficulty: 'complex',
  cats: {
    caro: { label: 'Under CARO only', means: 'A matter that CARO asks for, but that leaves the accounts right, is stated under CARO only.' },
    both: { label: 'Under CARO, and the opinion is modified', means: 'A matter goes to both places if CARO asks for it and it also makes the accounts materially wrong.' },
    rule: { label: 'Under section 143(3) or rule 11 only', means: 'Section 143(3) and rule 11 have questions of their own that CARO does not repeat.' },
    opinion: { label: 'The opinion is modified, and no clause of CARO asks for it', means: 'A material misstatement changes the opinion even where no clause of CARO deals with it.' },
  },
  ask: 'CARO 2020 applies to this company. Where in the audit report does the matter have to appear?',
  hints: ['Two questions: does a clause of the Order ask for it, and are the accounts wrong because of it?'],
  items: [
    item('The company owns its factory and shows it properly. Only the title deed is still in the name of the founder.', 'caro', 'both', 'Clause (i) asks for it, and the accounts are right.'),
    item('Provident fund dues of eight months are unpaid. They are shown in full among the liabilities.', 'caro', 'both', 'Clause (vii) asks for it, and the liability is in the accounts.'),
    item('A bank instalment was paid 40 days late. The accounts show and disclose all of it correctly.', 'caro', 'rule', 'Clause (ix) asks for it, and the accounts are right.'),
    item('The internal audit is far too small for the business. All other tests show that the accounts are right.', 'caro', 'opinion', 'Clause (xiv) asks for it, and no figure is wrong.'),
    item('The count showed a material shortage of 18% in finished goods. The books were not corrected, and the directors refuse to do so.', 'both', 'caro', 'Clause (ii) asks how it was dealt with, and the stock is overstated.'),
    item('Income admitted in a tax case is material and was not recorded in the books. The directors refuse to record it.', 'both', 'caro', 'Clause (viii) asks for it, and the profit is misstated.'),
    item('A material related party transaction breaks section 188, and the notes hide it although the accounting standard asks for it.', 'both', 'caro', 'Clause (xiii) asks for both, and a missing disclosure is a misstatement.'),
    item('The edit log of the accounting software was switched off for two months. All entries were proved in another way.', 'rule', 'caro', 'Rule 11 asks about the audit trail.'),
    item('One director is disqualified under section 164(2). The accounts are right.', 'rule', 'caro', 'Section 143(3)(g) asks for it in every report.'),
    item('An unclaimed amount was paid to the investor fund two months late. The accounts are right.', 'rule', 'caro', 'Rule 11 asks about delays in this transfer.'),
    item('A material doubtful debt of an ordinary customer, due for goods sold, was not provided for. The directors refuse to provide.', 'opinion', 'both', 'It is a misstatement. The clause on loans does not cover trade debts for goods sold.'),
    item('Goods delivered in April were recorded as sales of March. The amount is material, and the directors will not correct it.', 'opinion', 'caro', 'Sales and debtors are overstated, and no clause deals with cut-off.'),
  ],
});

export const orderTemplates = asTwoMarks(clause, assets, discrepancy, money, arrears, conduct, late, cashLoss, csr, link, linkTrue, effect);
