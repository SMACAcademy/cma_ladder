/** U21 templates, second part: the examination of advances (c4), whether a loan performs (c5), and interest and provisions (c6). Classes as in the Reserve Bank’s directions in force until 31 March 2027; from 1 April 2027 its directions on expected credit loss keep the test of 90 days and change the provisions. */
import { RUPEES, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './U01.shared';
import { BANKS, BORROWERS } from './U21.shared';

// ---------------------------------------------------------------- c4

const papers = matchTemplate({
  id: 'U21.match-paper-and-question',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each paper in a loan file with the question that it helps the auditor to answer.',
  heads: ['Paper', 'Question'],
  hints: ['A loan is asked for, sanctioned, secured, paid out and watched. At which stage does the paper arise?'],
  pairs: [
    ['Sanction letter', 'Whether a person with enough power approved the amount, and on what terms'],
    ['Papers on the charge over a building', 'Whether the bank could sell the security if the loan goes bad'],
    ['Report of an independent valuer', 'What the security would fetch today'],
    ['Monthly stock statement of the borrower', 'How much may be drawn on the cash credit this month'],
    ['Statement of the loan account', 'Whether interest and instalments have been paid in time'],
    ['Audited accounts of the borrower', 'Whether the business earns enough to repay'],
    ['Insurance policy on the stock pledged', 'Whether the bank is protected if the security burns'],
    ['Written confirmation of the balance by the borrower', 'Whether the borrower admits the debt and its amount'],
  ],
});

const FILE: Scene[] = [
  scene('A branch manager may sanction loans up to ₹ 50 lakh. On one day the manager sanctioned three loans of ₹ 40 lakh to one trader, under three account numbers. What should the auditor question?', 'Splitting of one loan of ₹ 1.2 crore to stay within the limit', 'The power is measured by the total lent to one borrower. The loan should have gone to a higher officer.', ['Nothing, as each loan is below the limit', 'Looked at each loan alone.', 'One borrower owes the total of all three.'], ['The use of three account numbers for one trader', 'Stopped at the outer form.', 'Several accounts are common. The total against the power is the point.'], ['The date, as loans should be sanctioned on different days', 'Took the date for the problem.', 'The same loans on three days would split it all the same.']),
  scene('A loan of ₹ 2 crore was paid out on 5 May. The papers that give the bank a charge over the factory were signed on 28 July. What is the weakness?', 'The bank was without security for nearly three months', 'The terms of the sanction are to be met before money leaves the bank.', ['The charge should have been signed by the auditor', 'Gave the auditor a task of the bank.', 'Borrower and bank sign, and the auditor examines.'], ['The factory should have been bought by the bank', 'Mixed up a charge and a purchase.', 'A charge gives a right over property that stays with the borrower.'], ['There is none, as the papers were signed in the same year', 'Judged by the year end alone.', 'If the borrower had failed in June, the money would have been unsecured.']),
  scene('The stock statement of a borrower shows ₹ 90 lakh of cloth in every month from June to December. The auditor has the stock inspected. Why?', 'Stock that never changes suggests figures copied from month to month', 'A working business buys and sells. The drawing power may rest on cloth that does not exist.', ['Cloth always loses value within three months', 'Stated a general rule that does not hold.', 'The unchanged figure is the warning.'], ['The bank has to own the cloth before it may lend', 'Mixed up security and ownership.', 'The borrower owns the stock, and the bank has a charge.'], ['Stock is inspected only when the loan has been repaid', 'Turned the order round.', 'After repayment the security no longer matters.']),
  scene('A term loan was given to buy a machine. The auditor finds that the money went on the same day to a firm that belongs to the borrower’s brother and trades in land. What is the main question?', 'Whether the money was used for the purpose of the loan', 'Money used for something else is a danger sign, and may point to fraud. The auditor asks for the invoice and wants to see the machine.', ['Whether the brother has an account with this bank', 'Asked something of little weight.', 'The missing machine is the point.'], ['Whether the machine is better than its older model', 'Asked a technical question.', 'First it has to be shown that there is a machine.'], ['Whether land prices in the district are rising', 'Looked at the market.', 'The loan was not for land.']),
  scene('Loans of ₹ 60 crore were given in March to borrowers who already had overdue loans, and were used to pay off these overdue loans. What does the auditor suspect?', 'Old bad loans are being kept alive with new money', 'Nothing was repaid from the borrowers’ own means. The old loans have to be classed by the true record of payment.', ['The borrowers have recovered and now repay early', 'Took a book movement for repayment.', 'The money came from the bank itself.'], ['The bank charges too little interest on new loans', 'Looked at the rate.', 'The purpose of the new loans is the issue.'], ['The new loans have been entered in the wrong year', 'Looked for an error of dates.', 'They were given in March, and stand in the right year.']),
  scene('Which loans of a branch does the auditor look at with the greatest care?', 'The large ones, those with irregular payments, and new ones that soon went bad', 'Size and danger signs decide. A loan that fails within months points to poor checks at the start.', ['The ones with the most papers in the file, as they are easiest to test', 'Chose by convenience.', 'Risk decides, not the ease of the work.'], ['The oldest ones, which have been repaid in time for many years', 'Chose the safest ones.', 'Risk is low where payments have been regular.'], ['The small ones to the staff, whose terms are known to everybody', 'Chose the least risky by amount.', 'They are a small part of the whole.']),
  scene('A guarantor signed for a loan of ₹ 80 lakh in 2019. The bank raised the loan to ₹ 1.4 crore in 2025 without asking the guarantor. What should the auditor point out?', 'The guarantee may not cover the enlarged loan', 'A guarantor promised for the terms of 2019. The bank may have to do without this security for the rest, or even for the whole.', ['The guarantor now owes ₹ 1.4 crore in any case', 'Bound a person to what was never agreed.', 'A new promise is needed for new terms.'], ['The loan may never be raised once it has a guarantor', 'Went too far.', 'It may be raised if the guarantor agrees.'], ['The guarantor should have audited the borrower', 'Gave the guarantor a strange duty.', 'A guarantor answers for a debt.']),
  scene('The file of a cash credit holds the sanction of 2023, valid for twelve months. There is no later review, and the account is used every day. What is the finding?', 'The limit has long expired and was never reviewed', 'A yearly review asks whether the borrower still deserves the limit. Without it the risk is unknown.', ['A sanction stays valid until the loan is recalled', 'Invented an endless sanction.', 'The sanction itself says twelve months.'], ['Daily use of the account replaces the review', 'Took activity for soundness.', 'Money can go in and out of a failing business.'], ['The auditor has to renew the limit at the visit', 'Gave the auditor a decision of the bank.', 'The auditor reports that the review is missing.']),
  scene('Papers show that a loan of ₹ 70 lakh was paid out against a flat. The auditor learns that another bank holds the title deeds of the same flat for a loan of its own. What is the danger?', 'The other bank may have the first right to the flat', 'One flat can be pledged twice if nobody searches the registers. The auditor asks for the search report and the original deeds.', ['The flat may be too small for the borrower', 'Looked at comfort.', 'Who may sell the flat after a failure is the point.'], ['The other bank may charge a lower interest', 'Looked at the price of the loan.', 'It does not touch the right to the flat.'], ['The loan may be repaid earlier than agreed', 'Named something that would do no harm.', 'The danger is a loan without real security.']),
  scene('A loan file holds a “letter of comfort” from the parent company of the borrower. It says that the parent “will take an interest in the affairs” of the borrower. The branch lists it as a guarantee. What does the auditor think of it?', 'It hardly binds anybody to pay the debt', 'A guarantee is a clear promise to pay if the borrower fails. A vague letter gives the bank nothing that it could claim.', ['It is as good as cash from a large company', 'Trusted the name of the sender.', 'What the sender has promised is what counts.'], ['It makes the parent the owner of the loan', 'Mixed up two roles.', 'The loan is still a claim of the bank on the borrower.'], ['It frees the borrower from paying interest', 'Read something that is not there.', 'The letter changes nothing for the borrower.']),
  scene('Two banks lend to the same textile mill. In its stock statement to each of them, the mill gives the whole of its stock of ₹ 5 crore as security. What should the auditor of one bank do?', 'Ask how the two banks share the stock as security', 'The same stock cannot cover two loans in full. Lenders exchange information, and agree on their shares in writing.', ['Count the stock for this bank in full', 'Looked at one bank only.', 'The other bank relies on the same bales.'], ['Leave the stock out for both banks', 'Went too far.', 'A share of it may well serve as security.'], ['Ask the mill to buy as much stock again', 'Gave the borrower business advice.', 'What stands behind the loan today is the question.']),
  scene('Three months after a loan of ₹ 90 lakh was paid out, not one instalment has come in. The report on the borrower was written by an officer who has since left. What does an early failure like this suggest?', 'The checks before the sanction were weak or untrue', 'A sound borrower does not fail at once. The auditor reads the report again and tests its figures against independent papers.', ['The instalments are too small to be noticed', 'Explained nothing.', 'No instalment has come in at all.'], ['The rate of interest was lower than usual', 'Looked at the price.', 'A low rate would make paying easier.'], ['The loan should have been given in cash', 'Looked at the way of payment.', 'Cash would leave even less of a trail.']),
];
const file = sceneTemplate({ id: 'U21.fault-in-a-loan-file', conceptId: 'c4', difficulty: 'medium', scenes: FILE, hints: ['Sanction, papers, payment, use of the money, watching: at which stage did it go wrong?'] });

const drawing = figureTemplate({
  id: 'U21.drawing-power-under-audit',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [stock, old] = [100_000 * rng.int(60, 140), 100_000 * rng.int(4, 16)];
    const owed = 100_000 * rng.int(10, 30);
    const [debtors, late] = [100_000 * rng.int(40, 90), 100_000 * rng.int(6, 20)];
    const [m1, m2] = rng.pick([[25, 40], [25, 50], [20, 40], [30, 50], [25, 30]] as const);
    const power = ((stock - old - owed) * (100 - m1) + (debtors - late) * (100 - m2)) / 100;
    if (!Number.isInteger(power / 1000)) return null;
    return {
      text: `${rng.pick(BORROWERS)} has a cash credit with ${rng.pick(BANKS)} The sanction allows drawings against good stock that has been paid for, and against debtors not older than 90 days, after the margins in the table. The auditor finds the facts below. What is the right drawing power?`,
      tables: [{ head: ['Fact on the date of the statement', 'Amount'], rows: [
        ['Stock in the borrower’s statement', rupees(stock)],
        ['Of this stock, unsaleable', rupees(old)],
        ['Owed to suppliers for the good stock', rupees(owed)],
        ['Debtors in the borrower’s statement', rupees(debtors)],
        ['Of these debtors, older than 90 days', rupees(late)],
        ['Margin on stock', `${m1}%`],
        ['Margin on debtors', `${m2}%`],
      ] }],
      conventions: ['The margin is the share that the bank does not lend.'],
      hints: ['Which stock and which debtors count under the sanction?', 'Take the margin off what is left.'],
      working: [
        { title: 'Stock', text: `${rupees(stock)} − ${rupees(old)} − ${rupees(owed)} = ${rupees(stock - old - owed)}. Less ${m1}%: ${rupees(((stock - old - owed) * (100 - m1)) / 100)}` },
        { title: 'Debtors', text: `${rupees(debtors)} − ${rupees(late)} = ${rupees(debtors - late)}. Less ${m2}%: ${rupees(((debtors - late) * (100 - m2)) / 100)}` },
        { title: 'Drawing power', text: rupees(power) },
      ],
      explanation: `Only good stock that has been paid for and debtors up to 90 days count. After the margins, the drawing power is ${rupees(power)}. Drawings above it need an explanation.`,
      answer: power,
      errors: [
        err(((stock - old) * (100 - m1) + (debtors - late) * (100 - m2)) / 100, 'Left in the stock that is not yet paid for.', 'The suppliers, and not the borrower, have paid for this stock.', true),
        err(((stock - old - owed) * (100 - m1) + debtors * (100 - m2)) / 100, 'Left in the old debtors.', 'Debtors older than 90 days do not count under the sanction.'),
        err(((stock - old) * (100 - m1)) / 100 - owed + ((debtors - late) * (100 - m2)) / 100, 'Took the margin off first and the suppliers afterwards.', 'The margin is taken off the stock that is left after unpaid goods.'),
        err(((stock - old - owed) * m1 + (debtors - late) * m2) / 100, 'Took the margin itself for the part that is lent.', 'The bank lends the rest, 100% less the margin.'),
        err(((stock - old - owed) * (100 - m2) + (debtors - late) * (100 - m1)) / 100, 'Exchanged the two margins.', 'Each margin belongs to its own kind of security.'),
      ],
    };
  },
  check: (q) => {
    const share = (label: string) => 1 - Number(/\d+/.exec(q.prompt.tables![0]!.rows.find((r) => r[0] === label)![1] as string)![0]) / 100;
    return (val(q, 'Stock in the borrower’s statement') - val(q, 'Of this stock, unsaleable') - val(q, 'Owed to suppliers for the good stock')) * share('Margin on stock') + (val(q, 'Debtors in the borrower’s statement') - val(q, 'Of these debtors, older than 90 days')) * share('Margin on debtors');
  },
});

// ---------------------------------------------------------------- c5

const CLASSES = {
  standard: { label: 'Standard', means: 'A standard asset performs, or its defects are small and short.' },
  sub: { label: 'Sub-standard', means: 'A sub-standard asset has been non-performing for not more than twelve months, and its security has not fallen steeply.' },
  doubtful: { label: 'Doubtful', means: 'An asset is doubtful after twelve months as sub-standard, or at once if the security is worth less than half of its last assessed value.' },
  loss: { label: 'Loss', means: 'A loss asset has been found to be lost by the bank, an auditor or the Reserve Bank, or has security of less than 10% of the balance.' },
} as const;
const classes = classifyTemplate({
  id: 'U21.class-of-the-advance',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: CLASSES,
  ask: 'In which class does the advance belong on the date of the balance sheet?',
  conventions: ['Accounts for the year to 31 March 2027. Unless the case says otherwise, the security still has its full value and there is no fraud.'],
  hints: ['Is it non-performing at all? If so, since when, and what is the security worth?'],
  items: [
    item('An instalment of a term loan has been overdue for 60 days.', 'standard', 'sub', 'A term loan becomes non-performing when an amount is overdue for more than 90 days.'),
    item('The stock statement of a cash credit came five weeks late. Money flows in every week and more than covers the interest.', 'standard', 'sub', 'A late paper is a short defect. The record of payment is good.'),
    item('A borrower was non-performing in June. In January all arrears of interest and principal were paid from the sale of the borrower’s own land.', 'standard', 'sub', 'When the borrower has cleared all arrears from own means, the loan may be upgraded.'),
    item('A loan for a crop of a short season has been overdue for one crop season.', 'standard', 'sub', 'For crops of a short season the limit is two crop seasons.'),
    item('An instalment of a term loan has been overdue for 120 days. The loan was regular before.', 'sub', 'standard', 'More than 90 days have passed, and the loan has only just become non-performing.'),
    item('In an overdraft there has been no credit for 130 days. Before that, it was in order.', 'sub', 'standard', 'An overdraft without any credit for 90 days is out of order.'),
    item('A loan has been non-performing for seven months. The house given as security is worth twice the balance.', 'sub', 'standard', 'Good security does not make a loan perform. Payment does.'),
    item('A borrower has two loans. One has been overdue for 150 days, the other is paid on time. Look at the second loan.', 'sub', 'standard', 'Classes go by the borrower. If one loan is non-performing, all loans to this borrower are.'),
    item('A loan became non-performing five months ago. Last week the borrower paid half of the arrears.', 'sub', 'standard', 'It may be upgraded only when all arrears of interest and principal have been paid.'),
    item('A loan has been non-performing for 16 months. The flat given as security covers it in full.', 'doubtful', 'sub', 'It was sub-standard for twelve months and has moved on, whatever the security.'),
    item('A loan has been non-performing for three years. The bank holds land that covers half of the balance.', 'doubtful', 'loss', 'Long after the first twelve months it is doubtful. Half of the balance is still covered, so it is not a loss.'),
    item('A loan has been non-performing for four months. The machines given as security are now worth 40% of the value that the bank accepted at the last review, and still cover a third of the balance.', 'doubtful', 'sub', 'The security has lost more than half of its assessed value, so the loan goes straight to this class.'),
    item('A loan has been non-performing for six months. The stock given as security has vanished, and what is left is worth 4% of the balance.', 'loss', 'doubtful', 'Security below 10% of the balance is ignored, and the loan goes straight to this class.'),
    item('The inspectors of the Reserve Bank have found that a loan cannot be recovered. The bank has not yet written it off.', 'loss', 'doubtful', 'It has been identified as lost, although it still stands in the books.'),
    item('The auditor has established that nothing can be got from a borrower who left the country. The loan still stands in the books.', 'loss', 'doubtful', 'An auditor, too, may identify a loan as lost.'),
  ],
});

const PERFORM: Fact[] = [
  fact('Whether a loan is non-performing is judged by the record of payment and not by the security.', 'A loan with good security can never be non-performing.', 'Security helps after a failure. It does not pay interest.'),
  fact('A term loan is non-performing when interest or an instalment is overdue for more than 90 days.', 'A term loan is non-performing as soon as one instalment is a single day late.', 'Short delays are common. More than 90 days show that something is wrong.'),
  fact('If one loan to a borrower is non-performing, all loans of the bank to that borrower are treated so.', 'If one loan to a borrower is non-performing, the borrower’s other loans keep their good class.', 'The means of the borrower are the point, and they are the same for all the loans.'),
  fact('Interest on a non-performing loan is taken to income only when it has been received.', 'Interest on a non-performing loan is taken to income as time passes.', 'Income that is unlikely to come in would raise the profit without any money.'),
  fact('When a loan becomes non-performing, interest taken to income but not received is taken back.', 'When a loan becomes non-performing, interest taken to income earlier is left as it is.', 'That interest was counted as income although it never came in.'),
  fact('A non-performing loan may be upgraded only when all arrears of interest and principal have been paid.', 'A non-performing loan may be upgraded as soon as any amount has been paid.', 'One payment at the year end does not make a sound borrower.'),
  fact('A single payment just before the balance sheet date is examined with special care.', 'A single payment just before the balance sheet date settles that a loan performs.', 'The money may have come from another loan of the same bank, or may go back in April.'),
  fact('A loan is doubtful after it has been sub-standard for twelve months.', 'A loan is doubtful only after it has been sub-standard for five years.', 'The longer payments fail, the smaller the hope of getting the money.'),
  fact('The auditor tests whether the system counts the overdue days correctly.', 'The auditor takes the overdue days of the system as given, since a machine cannot err.', 'A wrong start date in the program would show many bad loans as good.'),
  fact('An instalment of a loan is overdue if it is not paid on the due date fixed by the bank.', 'An instalment of a loan is overdue only after the borrower has been sued.', 'The 90 days are counted from the due date, and no court is needed.'),
];
const perform = factTemplate({ id: 'U21.true-of-bad-loans', conceptId: 'c5', difficulty: 'easy', about: 'performing and non-performing loans', facts: PERFORM, hints: ['Has the borrower paid, in time and from own means?'] });

const NPA: Scene[] = [
  scene('An overdraft had no credit from October to 29 March. On 30 March one large credit came in, and on 3 April the same amount was paid out again. The branch calls the loan standard. What does the auditor conclude?', 'It is non-performing, as the credit was made to dress up the year end', 'The account shows an inherent weakness. One credit that goes back in April changes nothing.', ['It is standard, as there was a credit before 31 March', 'Took the show for the fact.', 'A solitary credit before the year end is handled with care.'], ['It is standard, as the credit covers all interest', 'Looked at the size of the credit only.', 'The money left again within days, so nothing was repaid.'], ['Nothing can be concluded before the next year end', 'Put off the question.', 'The accounts of this year need the class now.']),
  scene('A borrower is 200 days overdue on a term loan. The branch keeps the loan as standard and writes: “Fully secured by a house in the city.” What is the auditor’s answer?', 'The loan is non-performing. The house matters only for the provision', 'The class follows the record of payment. The security counts when the bank works out how much may be lost.', ['The loan is standard, if the house is worth more than the balance', 'Let the security decide the class.', 'A house does not pay the instalments.'], ['The loan is standard, if the borrower promises to pay next year', 'Let a promise decide the class.', 'What has been paid counts, not what is promised.'], ['The loan is a loss, as nothing has been paid for 200 days', 'Jumped to the last class.', 'With good security much of it can be got back.']),
  scene('A bank’s system shows 480 loans as overdue by 85 to 90 days on 31 March, but only 12 as overdue by 91 to 96 days. What should the auditor examine?', 'Whether dates or entries were changed to keep loans within 90 days', 'Such a heap just below the limit is unlikely by chance. The trail of changes shows who did what.', ['Whether the 12 loans should be moved down to 90 days', 'Would hide what is right.', 'These loans are the ones that the system treats as it should.'], ['Whether borrowers prefer to pay on the 91st day', 'Looked for an innocent habit without evidence.', 'The unusual pattern has to be tested, not explained away.'], ['Whether the limit of 90 days should be made longer', 'Wanted to change the rule.', 'The limit is set by the Reserve Bank.']),
  scene('In December a new loan of ₹ 30 lakh was given to a borrower, and ₹ 6 lakh of it paid the overdue interest on an old loan. May the bank take the ₹ 6 lakh to income?', 'No, as the interest was paid out of fresh money of the bank', 'Interest on a bad loan counts only if it does not come from a new loan of the same bank.', ['Yes, as the interest has now been received', 'Overlooked where the money came from.', 'The bank has paid itself.'], ['Yes, but only half of it in this year', 'Invented a compromise.', 'There was no payment by the borrower at all.'], ['No, as interest is never income of a bank', 'Went too far.', 'Interest is the main income of a bank.']),
  scene('The branch shows a loan as sub-standard since July 2026. The auditor finds that instalments have been unpaid since January 2025. Accounts are made up to 31 March 2027. Which class is right?', 'Doubtful, as it has been non-performing for well over a year', 'Instalments of January 2025 were more than 90 days overdue in spring 2025. After twelve months as sub-standard the loan moves on.', ['Sub-standard, since the branch found the fault in July 2026', 'Started the clock on the day of discovery.', 'The first failure to pay starts it.'], ['Standard, since the branch has already reported the fault', 'Took the report for a cure.', 'Reporting does not bring the money in.'], ['Loss, since two years have passed without any payment', 'Took the time alone for a loss.', 'A loss needs more: hardly any security, or a finding that it is lost.']),
  scene('A borrower has a housing loan paid on time and a cash credit that has been out of order for five months. The branch classes only the cash credit as sub-standard. What does the auditor ask for?', 'Both loans to be classed as non-performing', 'Classification goes by borrower. One bad account pulls the others with it.', ['Both loans to be classed as standard, as one is paid on time', 'Let the good loan decide.', 'The bad account shows that the borrower lacks the means.'], ['Nothing, as each loan has its own record of payment', 'Classed account by account.', 'The rule looks at the borrower as a whole.'], ['The housing loan to be repaid at once by the borrower', 'Mixed up class and recall.', 'The class is a matter for the accounts of the bank.']),
  scene('On the last day of the year a non-performing loan of a trader was moved to “standard” by hand. The officer noted: “Trader is a good customer.” What does the auditor need to see?', 'Approval at two levels, and proof that all arrears were paid', 'Overrides are rare exceptions with approval and a trail, and an upgrade needs full payment of arrears.', ['A second note by the same officer, with the same words', 'Accepted the same source twice.', 'One person’s opinion proves neither payment nor approval.'], ['A list of other good customers of the branch', 'Looked at other people.', 'The class of this loan is in question.'], ['The profit of the branch for the last ten years', 'Looked at the wrong figure.', 'Profit of the branch says nothing on this borrower.']),
  scene('A loan has been non-performing since May. In November the borrower paid all arrears by selling a car, and has paid each instalment since. The bank upgraded the loan in November. Is this right?', 'Yes, all arrears were paid from the borrower’s own means', 'With interest and principal up to date, the loan may be standard again.', ['No, a loan stays non-performing until it has been fully repaid', 'Went beyond the rule.', 'The arrears must be paid, not the whole loan.'], ['No, an upgrade is possible only on the 31st of March', 'Invented a date.', 'The payment of the arrears counts, whenever it takes place.'], ['Yes, as any payment in the year is enough for an upgrade', 'Gave the wrong reason.', 'All arrears must be paid. A part of them would not do.']),
  scene('A bank restructured a loan in June, as the borrower could no longer pay: the time was made longer and the interest lower. The branch says: “With the new dates nothing is overdue, so the loan is standard.” How does the auditor see this?', 'As a weak argument, since new dates alone cure nothing', 'Easier terms for a borrower in trouble are a sign of weakness in themselves. The rules on such loans ask for a time of proven payment first.', ['As a sound one, since a bank may move each due date', 'Let the bank hide any failure.', 'Then no loan would ever be non-performing.'], ['As a sound one, if the borrower has signed the new agreement', 'Took a signature for a payment.', 'The borrower will gladly sign easier terms.'], ['As one that concerns only the next statutory audit', 'Put off the question.', 'The class is needed for the accounts of this year.']),
  scene('On 31 March an instalment of 5 December is unpaid. The branch counts from 31 December, “as the month was not over”, and finds exactly 90 days. What is the right count?', 'It starts at the due date, so the loan is non-performing', 'From 5 December to 31 March more than 90 days have passed. Neither the end of the month nor the day of a reminder starts the count.', ['It starts at the end of the month, so the loan is standard', 'Moved the starting point.', 'The amount was due on 5 December.'], ['It starts on 1 January, so there is no need to worry', 'Moved the starting point even further.', 'No rule begins the count with the new year.'], ['It starts with the first reminder, whenever this was sent', 'Let the bank’s own delay help the borrower.', 'The due date is what counts.']),
  scene('A credit card, a car loan and a cash credit of one customer are with three branches of the same bank. The cash credit has been out of order for seven months. The auditor finds the other two shown as standard. What went wrong?', 'The system does not bring together the accounts of a customer', 'All loans to one borrower share one class. If the branches do not know of each other, the fault may lie in many other files too.', ['Nothing, since each branch answers for its own customers', 'Took a branch for a bank.', 'The three branches belong to one bank.'], ['The customer should have borrowed from one branch only', 'Blamed the customer.', 'It is for the bank to know what it has lent.'], ['The cash credit should have been shown as standard as well', 'Levelled in the wrong direction.', 'Seven months out of order is far beyond the limit.']),
  scene('The accounts of a bank for the year to 31 March 2028 are examined. A loan has been unpaid for 130 days. The accountant says that with the model of expected credit loss there are no non-performing loans any more. Is this so?', 'No, the test of 90 days stays, and only the provision is new', 'Since 1 April 2027 the provision follows three stages. Whether a loan performs is still judged by the days overdue, and this loan stands in stage 3.', ['Yes, as the model looks to the future and not at days overdue', 'Threw out the test together with the old rates.', 'The directions keep both the test and the classes.'], ['Yes, if the bank expects that the loan will be paid some day', 'Let a hope decide.', 'More than 90 days overdue is a fact.'], ['No, as the old rates by class still apply to this year', 'Gave a wrong reason.', 'The old rates ended with the accounts to 31 March 2027.']),
];
const npa = sceneTemplate({ id: 'U21.is-the-class-right', conceptId: 'c5', difficulty: 'complex', scenes: NPA, hints: ['When did payments really fail, and where did later payments come from?'] });

// ---------------------------------------------------------------- c6

const ACCOUNTS = ['P', 'Q', 'R', 'S'] as const;
const interest = figureTemplate({
  id: 'U21.interest-the-accounts-may-show',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const bad = new Set(rng.shuffle([0, 1, 2, 3]).slice(0, rng.pick([1, 2, 2, 3])));
    const rows = ACCOUNTS.map((a, i) => {
      const charged = 10_000 * rng.int(20, 95);
      const got = bad.has(i) ? 10_000 * rng.int(2, Math.floor(charged / 20_000)) : charged - 10_000 * rng.int(1, 6);
      return { a, bad: bad.has(i), charged, got };
    });
    const income = rows.reduce((t, r) => t + (r.bad ? r.got : r.charged), 0);
    const [all, cash, good] = [rows.reduce((t, r) => t + r.charged, 0), rows.reduce((t, r) => t + r.got, 0), rows.reduce((t, r) => t + (r.bad ? 0 : r.charged), 0)];
    const turned = rows.reduce((t, r) => t + (r.bad ? r.charged : r.got), 0);
    if (new Set([income, all, cash, good, turned]).size < 5) return null;
    return {
      text: `A branch of ${rng.pick(BANKS)} charged interest for the year on four advances, as the table shows. What is the interest income that the accounts may show on these advances?`,
      tables: [{ head: ['Advance', 'Class on 31 March', 'Interest charged', 'Of this, received by 31 March'], rows: rows.map((r) => [r.a, r.bad ? 'Non-performing' : 'Standard', rupees(r.charged), rupees(r.got)]) }],
      conventions: ['All receipts came from the borrowers’ own means and were for interest of this year.'],
      hints: ['On which advances may interest count before it comes in?'],
      working: [
        ...rows.map((r) => ({ title: `Advance ${r.a}`, text: r.bad ? `Non-performing, so only what was received: ${rupees(r.got)}` : `Standard, so the interest charged: ${rupees(r.charged)}` })),
        { title: 'Interest income', text: rupees(income) },
      ],
      explanation: `Standard advances give income as time passes, non-performing ones only when money comes in. Together: ${rupees(income)}. If the branch has booked ${rupees(all)}, then ${rupees(all - income)} has to be taken back.`,
      answer: income,
      errors: [
        err(all, 'Took the interest charged on all advances.', 'On a non-performing advance only interest received counts.', true),
        err(cash, 'Took only what was received on all advances.', 'On a standard advance the interest charged for the year is income, even if a part is still due.'),
        err(good, 'Left out the interest received on non-performing advances.', 'What has really come in is income.'),
        err(turned, 'Exchanged the two rules.', 'Standard: as charged. Non-performing: as received.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables![0]!.rows).reduce((t, r) => t + Number((r[1] === 'Standard' ? r[2] : r[3])!.replace(/[^\d]/g, '')), 0),
});

const short = figureTemplate({
  id: 'U21.provision-that-is-missing',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const balance = 100_000 * rng.int(40, 160);
    const told = Math.round((balance * rng.pick([0.7, 0.8, 0.9])) / 100_000) * 100_000;
    const real = Math.round((balance * rng.pick([0.4, 0.5, 0.6])) / 100_000) * 100_000;
    const [months, rate] = rng.pick([[8, 25], [10, 25], [20, 40], [30, 40]] as const);
    const need = balance - real + (real * rate) / 100;
    const held = (balance * 15) / 100;
    const answer = need - held;
    if (answer <= 0 || real >= told || real * 2 < told) return null;
    const other = rate === 25 ? 40 : 25;
    return {
      text: `A branch of ${rng.pick(BANKS)} treats, on 31 March 2027, an advance of ${rupees(balance)} to ${rng.pick(BORROWERS)} as sub-standard and has provided 15% of it. The auditor finds that the advance has been doubtful for ${months} months. The branch puts the security at ${rupees(told)}. A new valuation, which the auditor accepts, gives ${rupees(real)} as the amount that can be realised. How much more must be provided?`,
      tables: [{ head: ['Doubtful advance', 'Provision'], rows: [['Part without security', '100%'], ['Secured part, doubtful up to one year', '25%'], ['Secured part, doubtful for more than one and up to three years', '40%']] }],
      hints: ['Split the balance by what the security can really fetch.', 'Do not forget what has already been provided.'],
      working: [
        { title: 'Part without security', text: `${rupees(balance)} − ${rupees(real)} = ${rupees(balance - real)}, at 100%` },
        { title: 'Secured part', text: `${rupees(real)} × ${rate}% = ${rupees((real * rate) / 100)}` },
        { title: 'Needed, less held', text: `${rupees(need)} − ${rupees(balance)} × 15% = ${rupees(need)} − ${rupees(held)} = ${rupees(answer)}` },
      ],
      explanation: `The class and the value of the security were both wrong. The advance needs ${rupees(need)}, and ${rupees(held)} is there. The profit of the bank is too high by ${rupees(answer)}, before tax.`,
      answer,
      errors: [
        err(need, 'Left out the provision that is already there.', 'The question asks how much more is needed.', true),
        err(balance - told + (told * rate) / 100 - held, 'Used the branch’s figure for the security.', 'What the security can really fetch decides.'),
        err(balance - real + (real * other) / 100 - held, 'Took the rate of the other period.', `Doubtful for ${months} months means ${rate}% on the secured part.`),
        err((balance * rate) / 100 - held, 'Took one rate on the whole balance.', 'The part without security needs 100%.'),
        err(balance - held, 'Provided for the whole balance, as for a loss.', 'The security can still be realised, so the secured part needs only the rate in the table.'),
      ],
    };
  },
  check(q) {
    const [balance, real] = [grab(q, /advance of ₹ ([\d,]+) to/), grab(q, /auditor accepts, gives ₹ ([\d,]+)/)];
    const months = Number(/doubtful for (\d+) months/.exec(q.prompt.text)?.[1]);
    return balance - real + real * (months <= 12 ? 0.25 : 0.4) - balance * 0.15;
  },
});

const PROVIDE: Fact[] = [
  fact('Provisions on bad loans are a duty of the management, and the auditor examines whether they are enough.', 'Provisions on bad loans are fixed by the auditor, and the management examines them.', 'The accounts belong to the management. The auditor gives an opinion on them.'),
  fact('The rates of provision set by the Reserve Bank are a minimum.', 'The rates of provision set by the Reserve Bank are a maximum.', 'A bank that expects a larger loss should provide more, by a policy of its Board.'),
  fact('A doubtful loan needs a provision of 100% on the part that the security does not cover.', 'A doubtful loan needs no provision on the part that the security does not cover.', 'Nothing stands behind this part, and the borrower does not pay.'),
  fact('The value of the security for a provision is the amount that can really be got for it.', 'The value of the security for a provision is the price at which the borrower bought it.', 'After a failure the bank has only what a buyer will pay.'),
  fact('A loss asset that stays in the books needs a provision of 100%.', 'A loss asset that stays in the books needs a provision of 15%.', 'Nothing is expected to come back from it.'),
  fact('An amount lost by a fraud is provided for in full, as a rule at once.', 'An amount lost by a fraud needs a provision only after the court has decided.', 'The loss is known when the fraud is found. The Reserve Bank lets a bank spread it over four quarters at most.'),
  fact('Even standard loans need a small general provision.', 'Standard loans need no provision of any kind.', 'Some of the loans that are good today will fail, although nobody knows which.'),
  fact('Too small a provision makes the profit and the assets of a bank look too high.', 'Too small a provision makes the profit of a bank look too low.', 'The cost is missing in the profit, and the loan stands at more than it will bring.'),
  fact('Under the model of expected credit loss, a loan overdue for more than 90 days is still non-performing.', 'Under the model of expected credit loss, a loan is non-performing only when a court says so.', 'The model changes how much is provided. The test of 90 days and the classes stay.'),
  fact('Under the model of expected credit loss, a bank provides for the whole life of a loan once its risk has clearly risen.', 'Under the model of expected credit loss, a bank provides nothing until a loan is non-performing.', 'Such a loan stands in stage 2. For a sound loan in stage 1, the losses expected from failures in the next twelve months are enough.'),
  fact('Under the model of expected credit loss, the Reserve Bank still sets minimum rates of provision.', 'Under the model of expected credit loss, a bank may provide as little as its own model shows.', 'There is a floor for each stage and kind of loan. The model starts with the year that begins on 1 April 2027.'),
];
const provide = statementsTemplate({ id: 'U21.statements-on-provisions', conceptId: 'c6', difficulty: 'complex', about: 'a bank’s provisions on loans, with the rates in force up to 31 March 2027', facts: PROVIDE, hints: ['Who sets up the accounts, and what can the bank still expect to get?'] });

export const loanTemplates = asTwoMarks(papers, file, drawing, classes, perform, npa, interest, short, provide);
