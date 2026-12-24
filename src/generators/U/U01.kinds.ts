/**
 * U01 templates, second half: the worth and the limits of an audit (c5), kinds of audit by law and by time (c6),
 * and kinds by scope and by subject (c7).
 */
import { asTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c5

const limits = classifyTemplate({
  id: 'U01.which-limit-of-an-audit',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    reporting: { label: 'Judgement and estimates in the accounts', means: 'Some figures rest on opinions about the future, so they cannot be proved right.' },
    evidence: { label: 'Evidence that persuades but does not prove', means: 'Papers and answers may be false or incomplete, and the auditor has no power to search.' },
    test: { label: 'Testing of samples only', means: 'Only a part of the items is examined, so a misstatement may lie in the part that is not.' },
    control: { label: 'Weak points of internal control', means: 'Controls can be got round by people who act together, or by those at the top.' },
    time: { label: 'Limits of time and cost', means: 'A report must come soon enough, and at a cost in keeping with its worth.' },
  },
  ask: 'Which limit of an audit does this show best?',
  hints: ['Is the cause in the accounts themselves, the evidence, the sample, the client’s controls, or the calendar?'],
  items: [
    item('The life of a new kind of machine can only be estimated, so nobody can prove its depreciation right.', 'reporting', 'evidence', 'The figure rests on a view of the future.'),
    item('How much will be lost on a lawsuit that is still in court is a matter of opinion.', 'reporting', 'time', 'The provision is a judgement and cannot be checked against a fact.'),
    item('Part of the debtors may never pay, and the allowance for them is the best guess of the management.', 'reporting', 'test', 'An allowance is an estimate by its nature.'),
    item('A supplier and a manager agreed to forge a contract, and it looks quite real.', 'evidence', 'control', 'A paper can persuade and still be false. Auditors are not trained to tell forged papers.'),
    item('The management did not tell the auditor that a warehouse had been pledged to a lender.', 'evidence', 'time', 'The auditor depends on being told, and cannot force open every drawer.'),
    item('An auditor can ask questions, but has no power of search like that of the police.', 'evidence', 'control', 'What may be collected as evidence is limited by law.'),
    item('Of 9,000 purchase invoices, 120 were examined, and a false one was among the others.', 'test', 'time', 'The false invoice was not in the part examined.'),
    item('The auditor wrote to 60 of 2,000 customers. One who was not asked disputes the whole balance.', 'test', 'evidence', 'The sample did not include this customer.'),
    item('The storekeeper and the gatekeeper worked together, so the check of one on the other had no effect.', 'control', 'evidence', 'Dividing the duties does not help when two people act as one.'),
    item('The managing director ordered the accounts staff to pass a payment without the usual papers.', 'control', 'reporting', 'Those at the top can override the rules that they have made.'),
    item('Checking all entries of a bank for the year would take until long after the members’ meeting.', 'time', 'test', 'A report that comes too late is of little use.'),
    item('Looking for a possible error of ₹ 200 would cost ₹ 50,000 in fees.', 'time', 'reporting', 'The cost would be out of all proportion to the benefit.'),
  ],
});

const WORTH: Fact[] = [
  fact('Lenders often ask for audited accounts before they grant a loan.', 'Lenders are forbidden to look at audited accounts before they grant a loan.', 'An independent opinion makes the figures more reliable for somebody outside the business.'),
  fact('Knowing that an audit will come makes the staff more careful.', 'Knowing that an audit will come makes no difference to the staff.', 'This is the moral check of an audit. It works before the auditor has looked at anything.'),
  fact('Audited accounts help partners to settle the share of one who retires or dies.', 'Audited accounts cannot be used to settle the share of a partner who retires or dies.', 'Figures that an independent person has examined leave less room for a dispute.'),
  fact('A sole trader may have the accounts audited although no law asks for it.', 'A sole trader may have the accounts audited only if a law asks for it.', 'A voluntary audit can help with a loan, a sale of the business or the control of the staff.'),
  fact('A clean opinion does not say that the business is run efficiently.', 'A clean opinion says that the business is run efficiently.', 'The opinion is about the accounts. A badly run company can have accounts that show just that, truly and fairly.'),
  fact('A misstatement found years later does not by itself prove that the audit was badly done.', 'A misstatement found years later proves that the audit was badly done.', 'The question is whether the auditor followed the standards with skill and care, since some risk can never be removed.'),
  fact('An audit does not free the management from its duty for the accounts.', 'An audit moves the duty for the accounts from the management to the auditor.', 'The management keeps the records, chooses the policies and guards the assets, with or without an audit.'),
  fact('An audit may bring weaknesses of internal control to the notice of the management.', 'An audit has nothing to do with the internal controls of the client.', 'The auditor studies the controls in order to plan the tests, and tells the management about serious gaps.'),
  fact('The management cannot limit an audit in matters that the law requires.', 'The management may limit an audit in matters that the law requires, by the terms of engagement.', 'Terms agreed with the client can add to the work that the law sets. They cannot take away from it.'),
  fact('The difficulty or cost of a test is not by itself a good reason to leave out a necessary one.', 'The difficulty or cost of a test is always a good reason to leave it out.', 'Limits of time and cost are real, but they do not excuse an opinion without enough evidence.'),
];
const worth = factTemplate({ id: 'U01.worth-and-limits', conceptId: 'c5', difficulty: 'medium', about: 'the worth and the limits of an audit', facts: WORTH, hints: ['What does an opinion add, and what does it not promise?'] });

// ---------------------------------------------------------------- c6

const byTime = classifyTemplate({
  id: 'U01.kind-by-time',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    final: { label: 'Final (periodical) audit', means: 'A final audit begins after the books of the year have been closed and is finished in one stretch.' },
    interim: { label: 'Interim audit', means: 'An interim audit covers a part of the year, up to a date between two yearly audits.' },
    continuous: { label: 'Continuous audit', means: 'In a continuous audit the staff of the auditor examine the transactions all through the year.' },
    review: { label: 'Limited review', means: 'A limited review rests mainly on questions and comparisons, and gives less assurance than an audit.' },
  },
  ask: 'Which kind of engagement is this?',
  hints: ['When is the work done, for what period, and how deep does it go?'],
  items: [
    item('The auditor comes in May, when the books for the year to 31 March have been closed, and finishes in one visit.', 'final', 'interim', 'The work starts after the year end and runs without a break.'),
    item('A small trader closes the books, hands them over, and has them examined in a single visit.', 'final', 'continuous', 'One visit after the close of the year is enough for a small business.'),
    item('Since the figures of the year are already closed, nobody can change them while the audit goes on.', 'final', 'continuous', 'This advantage comes from starting after the books are closed.'),
    item('Accounts for the six months to 30 September are audited, because the directors want to pay a dividend during the year.', 'interim', 'review', 'A full audit is made up to a date within the year.'),
    item('A firm that admits a partner on 1 December has its accounts audited up to 30 November.', 'interim', 'final', 'The date falls between two yearly audits.'),
    item('Two companies will merge, and the accounts of nine months are audited to fix the value of the shares.', 'interim', 'continuous', 'It is an audit for a part of the year and for a special purpose.'),
    item('The auditor’s staff visit a large store every month, sometimes without notice, and check the entries made since the last visit.', 'continuous', 'interim', 'The checking goes on all through the year.'),
    item('Because the staff of the auditor come so often, figures already checked have to be protected from later changes.', 'continuous', 'final', 'Changing figures after they were checked is the danger of work spread over the year.'),
    item('A bank with weak controls and a vast number of entries has them examined week by week throughout the year.', 'continuous', 'interim', 'Large numbers and weak controls are the usual grounds for work all the year round.'),
    item('The auditor asks questions about the unaudited results of a quarter, compares them with earlier ones, and says that nothing has come to notice to suggest a material misstatement.', 'review', 'interim', 'Questions and comparisons lead to a conclusion in this negative form.'),
    item('A listed company publishes unaudited results of a quarter with a report by its auditor, who has made no full tests of them.', 'review', 'interim', 'The rules for listed companies ask for this lighter check when the results of the quarter are not audited.'),
    item('The engagement gives moderate and not high assurance, as it rests mainly on inquiry and analysis.', 'review', 'final', 'Less work can give only less assurance.'),
  ],
});

const LAW: Fact[] = [
  fact('A company must have its yearly accounts audited, whatever its size.', 'A company needs an audit of its yearly accounts only if it is large.', 'The Companies Act, 2013 asks this of every company, a small company included.'),
  fact('In a statutory audit the law fixes the scope, the powers and the duties of the auditor.', 'In a statutory audit the management fixes the scope, the powers and the duties of the auditor.', 'The members and the public are protected only if the management cannot bargain the audit away.'),
  fact('In a voluntary audit the agreement with the client decides what is to be examined.', 'In a voluntary audit the Companies Act decides what is to be examined.', 'No law orders the work, so its limits come from what the two sides agree.'),
  fact('The statutory audit of a company has to be made by a chartered accountant in practice or a firm of them.', 'The statutory audit of a company may be made by anybody whom the directors trust.', 'The Companies Act lays down the qualification. It does not do so for an audit that is voluntary.'),
  fact('An interim audit does not take the place of the audit at the end of the year.', 'An interim audit takes the place of the audit at the end of the year.', 'It covers only a part of the year. The accounts of the whole year still need an opinion.'),
  fact('A continuous audit costs more than a final audit, but finds errors sooner.', 'A continuous audit costs less than a final audit, but finds errors later.', 'Many visits cost time and money. In return a mistake can be put right in the month in which it was made.'),
  fact('In a continuous audit, notes of balances already checked help to show later changes.', 'In a continuous audit there is no danger that figures are changed after they were checked.', 'The books stay open between the visits. Marks, notes and a comparison at the next visit guard against changes.'),
  fact('A limited review gives less assurance than an audit.', 'A limited review gives the same assurance as an audit.', 'It rests mainly on inquiry and analysis, and does not include the full range of tests.'),
  fact('A partnership firm may choose to have an audit even where no law asks for one.', 'A partnership firm is not allowed to have an audit unless a law asks for one.', 'Partners often want one, to settle accounts among themselves or to borrow.'),
  fact('A final audit is easier to carry out in one stretch than a continuous audit.', 'A continuous audit is easier to carry out in one stretch than a final audit.', 'Work after the close of the books need not be broken off, while work spread over the year must be taken up again and again.'),
];
const law = factTemplate({ id: 'U01.law-and-time', conceptId: 'c6', difficulty: 'medium', about: 'kinds of audit by law and by time', facts: LAW, hints: ['Who orders the audit, and when is it done?'] });

const CHOICE: Scene[] = [
  scene(
    'A chain of 40 grocery shops has thousands of small sales a day. Errors come to light only in June, when nobody remembers them. Which arrangement would help most?',
    'A continuous audit, so that errors are found soon after they are made',
    'Many transactions and the need to find mistakes early are the classic grounds for an audit that goes on through the year.',
    ['A final audit in May, so that the books are closed first', 'Kept the arrangement that causes the trouble.', 'Mistakes of April would again be found a year later.'],
    ['A single interim audit of one shop, so that the cost is low', 'Looked at one shop and one date.', 'The other shops and months would stay unchecked.'],
    ['A limited review of the year, so that less has to be tested', 'Cut the testing where more is needed.', 'Questions and comparisons do not find small daily errors.'],
  ),
  scene(
    'A tailor with one shop and 300 entries a month wants audited accounts for a loan. Money is short. Which arrangement suits best?',
    'A final audit, made in one visit after the books are closed',
    'For a small business one visit after the year end costs the least and gives the bank what it needs.',
    ['A continuous audit, with a visit in every week of the year', 'Chose the arrangement for large businesses.', 'Its cost would be out of proportion for 300 entries a month.'],
    ['A limited review, as a bank would take it for an audit', 'Took a review for an audit.', 'It gives less assurance, and the bank asked for audited accounts.'],
    ['An audit of every quarter, as a listed company has it', 'Followed rules made for others.', 'A tailor has no duty to report by the quarter.'],
  ),
  scene(
    'In a continuous audit, a clerk raises a purchase figure for August after the auditor’s staff have checked that month. What would best bring this to light?',
    'Comparing the August totals with those noted at the last visit',
    'A note of the totals already checked shows at once if one of them has been changed.',
    ['Asking the clerk in March whether anything was changed', 'Relied on the person who made the change.', 'The clerk has every reason to say no.'],
    ['Checking the entries of September with greater care', 'Looked in the wrong month.', 'The change is in a month that has already been checked.'],
    ['Leaving August alone, since it was checked in full', 'Trusted the past check too far.', 'The books stayed open after the visit.'],
  ),
  scene(
    'The directors of a company tell the statutory auditor to leave out the branch in Surat, “as it is only small”. What should the auditor do?',
    'Refuse, since the management cannot narrow an audit set by law',
    'The scope of a statutory audit comes from the law and the standards. How much work a small branch needs is for the auditor to judge.',
    ['Agree, since the company pays the fee and sets the terms', 'Treated a statutory audit as a private one.', 'Terms of engagement cannot take away what the law requires.'],
    ['Agree, but only if the branch makes less than 5% of the sales', 'Made up a limit and let the client decide.', 'The auditor judges what is material, without orders from the directors.'],
    ['Refuse, and audit nothing but the branch in Surat this year', 'Went from one extreme to the other.', 'The opinion is on the accounts of the whole company.'],
  ),
  scene(
    'A partnership firm asks an auditor to check only its cash sales for the month of the festival. May the auditor accept?',
    'Yes, as the partners may order a partial audit, and the report will say so',
    'Nothing in law forces this work, so the agreement decides its extent. The report must not look like one on the whole accounts.',
    ['No, as every audit must cover the accounts of a full year', 'Applied the rule for companies.', 'A voluntary audit may cover what the client wants.'],
    ['Yes, and the report may say that the year’s accounts are true and fair', 'Said more than was examined.', 'Nothing but the cash sales of one month was checked.'],
    ['No, as an auditor may never work for a partnership firm', 'Saw a ban that does not exist.', 'Firms of partners often have their accounts audited.'],
  ),
  scene(
    'The auditor of a listed company has made a limited review of the results for the quarter. A newspaper writes that the results “have been audited”. What is wrong?',
    'A review gives less assurance than an audit, and should not be called one',
    'The auditor made inquiries and comparisons, not the full range of tests. The words of the report are different, too.',
    ['Nothing, as a review by the auditor is just another name for an audit', 'Took the two for the same.', 'They differ in the work done and in the assurance given.'],
    ['The results of a quarter can never be audited by anybody', 'Saw a ban that does not exist.', 'A listed company may publish audited results for a quarter if it wishes.'],
    ['A review gives more assurance than an audit, and should be praised', 'Turned the order round.', 'Less work gives less assurance.'],
  ),
  scene(
    'A company plans to pay an interim dividend in November. It wants to be sure of the profit made up to 30 September. What should it ask for?',
    'An interim audit of the accounts for the first half of the year',
    'An audit up to a date within the year supports a decision that cannot wait for the final accounts.',
    ['The final audit of the year, which will be ready in July', 'Chose an audit that comes too late.', 'The dividend is to be paid in November.'],
    ['A cost audit of the main product for the last year', 'Mixed up the subject.', 'The question is the profit of six months, not the cost of a product.'],
    ['A secretarial audit of the board’s minutes for the half-year', 'Mixed up the subject.', 'That audit deals with compliance with company law.'],
  ),
  scene(
    'An auditor who comes every fortnight has become a friend of the client’s accountant. They plan holidays together, and some errors were settled “between friends”. Which weakness of a continuous audit is this?',
    'Frequent contact may lead to ties that harm independence',
    'Staff who meet all the year round can become too close. Changing the people on the work now and then helps.',
    ['Frequent visits make the books of the client close later', 'Named an effect that does not follow.', 'Accounts are usually ready sooner, as errors are settled early.'],
    ['Frequent visits leave no time to check all the entries', 'Turned an advantage round.', 'A continuous audit leaves more time for detailed checking.'],
    ['Frequent contact makes the staff of the client careless', 'Turned an advantage round.', 'Regular visits usually keep the staff alert.'],
  ),
];
const choice = sceneTemplate({ id: 'U01.which-arrangement', conceptId: 'c6', difficulty: 'complex', scenes: CHOICE, hints: ['Does a law set the audit? How many transactions are there, and by when is the answer needed?'] });

// ---------------------------------------------------------------- c7

const subjects = matchTemplate({
  id: 'U01.match-kind-and-subject',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each kind of audit with what it examines.',
  heads: ['Kind of audit', 'What it examines'],
  hints: ['Begin with the kind whose name says most about its subject.'],
  pairs: [
    ['Cost audit', 'Cost records and the cost of what is made'],
    ['Tax audit', 'Whether taxable income and claims follow the income-tax law'],
    ['Secretarial audit', 'Compliance with company law and other corporate laws'],
    ['Management audit', 'The quality of planning, organising and control at the top'],
    ['Propriety audit', 'Whether spending was wise and in the interest of the owners or the public'],
    ['Forensic audit', 'Signs of fraud, with evidence that can stand in a court'],
    ['Information systems audit', 'Whether computers keep data safe and correct'],
    ['Environmental audit', 'Use of nature, waste and the harm done to air and water'],
    ['Human resource audit', 'Policies and practice for hiring, training and keeping people'],
    ['Social audit', 'What the organisation does for the society around it'],
  ],
});

const SUBJECT_CATS = {
  operational: { label: 'Operational audit', means: 'An operational audit examines how well the daily work of departments is done.' },
  propriety: { label: 'Propriety audit', means: 'A propriety audit asks whether a decision to spend was wise and proper, beyond being lawful and recorded.' },
  forensic: { label: 'Forensic audit', means: 'A forensic audit follows a suspicion of fraud and gathers evidence for legal use.' },
  performance: { label: 'Performance audit', means: 'A performance audit asks whether a programme, often of the government, reached its goals.' },
  secretarial: { label: 'Secretarial audit', means: 'A secretarial audit checks compliance with corporate laws.' },
  cost: { label: 'Cost audit', means: 'A cost audit examines cost records and the statement of cost.' },
};
const subject = classifyTemplate({
  id: 'U01.kind-by-subject',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: SUBJECT_CATS,
  ask: 'Which kind of audit is this?',
  hints: ['What is the question: efficiency, good sense in spending, fraud, goals, compliance or cost?'],
  items: [
    item('A team studies why machines of a dye works stand idle for a third of the day, and proposes better schedules.', 'operational', 'performance', 'The efficiency of the daily work of a department is being examined.'),
    item('The way in which the purchase and store departments work together is reviewed, to save time and stock.', 'operational', 'cost', 'The subject is how operations are run.'),
    item('A public company bought gold watches for its directors. The bills are in order. The auditor asks whether the money should have been spent at all.', 'propriety', 'forensic', 'The papers are correct. In question is the wisdom of the spending.'),
    item('A town council approved a costly hall that nobody needs. The examiner reports that this was not a proper use of public money.', 'propriety', 'operational', 'The decision is judged by the public interest.'),
    item('Suppliers who do not exist seem to have been paid. An expert traces the money and prepares evidence for a court.', 'forensic', 'propriety', 'A suspicion of fraud is followed up for use in law.'),
    item('Computers of an accountant who has fled are examined, to show how the books were falsified and who gained.', 'forensic', 'operational', 'The aim is to prove a fraud.'),
    item('Reviewers ask whether a scheme to give clean water to 500 villages did in fact reach them, and at what cost for each.', 'performance', 'propriety', 'The test is whether the programme achieved its goal.'),
    item('A government skill programme is measured against its own targets for people trained and employed.', 'performance', 'operational', 'Results are set against the stated goals.'),
    item('A professional checks whether board meetings were held, registers kept and returns filed as company law requires.', 'secretarial', 'propriety', 'The subject is compliance with corporate laws.'),
    item('Before a company offers shares to the public, its minutes, registers and filings under the Companies Act are examined.', 'secretarial', 'forensic', 'Compliance with company law is being verified.'),
    item('A cost accountant examines the records of material, labour and overheads of a cement plant and reports on the cost of a tonne.', 'cost', 'operational', 'The records and the statement of cost are the subject.'),
    item('The report covers the capacity used, the material used for each unit and the cost of each product, as the rules on cost records ask.', 'cost', 'performance', 'These are the contents of a report on cost records.'),
  ],
});

const EXTENT: Fact[] = [
  fact('A partial audit covers only what the client asks for, such as the cash sales.', 'A partial audit covers all books, but only for a listed company.', 'Its extent comes from the agreement. The report should make clear that the rest was not examined.'),
  fact('The statutory audit of a company cannot be turned into a partial audit by the directors.', 'The directors can turn the statutory audit of a company into a partial audit.', 'The law sets its scope, for the good of the members.'),
  fact('An audit in depth follows chosen transactions from their beginning to their end.', 'An audit in depth checks the totals of all books and nothing else.', 'Every step is examined: the order, the delivery, the invoice, the entry and the payment.'),
  fact('A complete audit looks at every side of the business, so it is rare in practice.', 'A complete audit is what every small trader has each year.', 'Examining all operations, records and procedures costs more than most would pay.'),
  fact('An operational audit looks at production, marketing and other work, and not at the accounts alone.', 'An operational audit looks at the accounts alone.', 'It grew out of internal audit and widened its subject to all operations.'),
  fact('A management audit looks ahead and suggests how to manage better.', 'A management audit only says whether last year’s accounts are true and fair.', 'It is a tool for those at the top, and its subject is the management itself.'),
  fact('A payment can be lawful and well recorded, and still fail a propriety audit.', 'A payment that is lawful and well recorded always passes a propriety audit.', 'This audit asks a further question: was the money spent with prudence and for the right purpose?'),
  fact('A tax audit is separate from the audit of the financial statements.', 'A tax audit takes the place of the audit of the financial statements.', 'Taxable income differs from profit in the books, and the income-tax law has rules of its own for this check.'),
  fact('An audit may be made by the client’s own staff, as is often the case with an internal audit.', 'An audit can never be made by the client’s own staff, whatever its kind.', 'An internal auditor may be an employee. The statutory auditor may not.'),
  fact('A forensic audit is called for when there is reason to suspect a fraud.', 'A forensic audit is the yearly audit that every company must have.', 'It answers a special question and is not part of the yearly routine.'),
];
const extent = statementsTemplate({ id: 'U01.statements-on-kinds', conceptId: 'c7', difficulty: 'complex', about: 'kinds of audit', facts: EXTENT, hints: ['Ask of each kind: who orders it, how far does it go, and what is its subject?'] });
const limitStatements = statementsTemplate({ id: 'U01.statements-on-limits', conceptId: 'c5', difficulty: 'complex', about: 'what an audit can and cannot do', facts: [...WORTH.slice(4), ...LAW.slice(1, 4)], hints: ['Does the statement promise too much, or move a duty to the wrong person?'] });

const WHICH: Scene[] = [
  scene(
    'The board of a trust wants to know whether its three hospitals use their beds, staff and machines well. Its accounts have already been audited. What should it order?',
    'An operational audit of the hospitals',
    'The question is how well the daily work is done. The audit of the accounts has not answered it.',
    ['Another audit of the same accounts', 'Repeated work that is already done.', 'It would again say whether the accounts are true and fair.'],
    ['A secretarial audit of the trust', 'Chose the check on corporate laws.', 'The use of beds and staff is not its subject.'],
    ['A forensic audit of the hospitals', 'Assumed a fraud.', 'Nothing in the question points to one.'],
  ),
  scene(
    'The auditor of a public body finds that ₹ 40 lakh was spent on a farewell party. The budget allowed it and each bill is there. Which kind of audit would still question the payment?',
    'A propriety audit',
    'It goes beyond papers and permission, and asks whether public money was spent with prudence.',
    ['A cost audit', 'Thought of cost because money was spent.', 'A cost audit deals with cost records of production.'],
    ['A tax audit', 'Chose the check on taxable income.', 'The question is not one of tax.'],
    ['An information systems audit', 'Chose the check on computers.', 'No computer is involved.'],
  ),
  scene(
    'Commission was paid to 18 agents, but only 11 of them can be found. The company wants proof that it can use in court. What does it need?',
    'A forensic audit',
    'There is good reason to suspect a fraud, and evidence is wanted that will stand in law.',
    ['A limited review', 'Chose the lightest engagement.', 'Questions and comparisons would not prove who took the money.'],
    ['A management audit', 'Looked at how the top manages.', 'The need is to prove a fraud and trace the money.'],
    ['A human resource audit', 'Thought of the agents as staff.', 'Policies for people are not the question.'],
  ),
  scene(
    'A company sells power to the public, and rules made under the Companies Act ask it to keep cost records and have them examined. Which audit is meant?',
    'A cost audit',
    'Certain industries have to keep cost records, and above set limits these are audited by a cost accountant in practice.',
    ['A tax audit', 'Mixed up two audits set by law.', 'A tax audit deals with taxable income.'],
    ['A social audit', 'Thought of the service to the public.', 'The records in question are those of cost.'],
    ['An operational audit', 'Chose a voluntary study of the daily work.', 'The one meant here is ordered by rules on cost records.'],
  ),
  scene(
    'An airline moves all bookings to a new computer system. It fears that data may be lost or read by strangers. Which audit fits its worry?',
    'An information systems audit',
    'It examines whether the system keeps data safe, complete and correct.',
    ['An environmental audit', 'Chose the check on the harm to nature.', 'The worry is about data.'],
    ['A cost audit', 'Chose the check on cost records.', 'The cost of the system is not in question.'],
    ['A propriety audit', 'Asked if the money was well spent.', 'The airline asks if the system is safe.'],
  ),
  scene(
    'A state paid for 200 new classrooms. Citizens ask whether children now have a place to learn. Which audit answers them best?',
    'A performance audit',
    'It holds the programme against its goals. Money can be spent lawfully on rooms that stand empty.',
    ['An audit of the accounts', 'Took lawful spending for success.', 'It shows what was spent, not what was achieved.'],
    ['A secretarial audit', 'Chose the check on corporate laws.', 'The state is not asking about company law.'],
    ['A tax audit', 'Chose the check on taxable income.', 'The question is about results.'],
  ),
  scene(
    'New directors take over an old company. They want an independent view on how well it is planned, organised and controlled at the top, with advice for the future. What fits best?',
    'A management audit',
    'Its subject is the management process itself, and it looks forward.',
    ['A financial audit', 'Expected advice on managing from an opinion on accounts.', 'It deals with the statements of a past year.'],
    ['An environmental audit', 'Chose a narrow subject.', 'The directors ask about the management as a whole.'],
    ['An audit in depth of the purchases', 'Went into one kind of transaction.', 'It would show little about planning at the top.'],
  ),
  scene(
    'A dyeing unit needs a permit for the water that it lets out. It has its use of water, its waste and its costs of treatment examined each year. What is this called?',
    'An environmental audit',
    'It sets the output of the unit beside the harm to nature and the rules on it.',
    ['A cost audit', 'Saw only the costs of treatment.', 'The subject is water and waste, with their cost as one part.'],
    ['A performance audit', 'Thought of the output of the unit.', 'No programme is being held against its goals.'],
    ['A secretarial audit', 'Took any permit for a matter of company law.', 'Permits for water belong to the laws on pollution.'],
  ),
  scene(
    'An auditor takes 15 purchases of a mill. For each, the request, the order, the note of goods received, the invoice, the entry and the payment are examined. What is this way of working called?',
    'An audit in depth',
    'Each chosen transaction is followed through all its stages.',
    ['A complete audit', 'Took all stages for all transactions.', 'Only 15 purchases were examined.'],
    ['A limited review', 'Chose the opposite of deep testing.', 'A review rests mainly on questions and comparisons.'],
    ['An interim audit', 'Named a kind by time.', 'Nothing is said about a period within the year.'],
  ),
];
const which = sceneTemplate({ id: 'U01.which-audit-to-order', conceptId: 'c7', difficulty: 'complex', scenes: WHICH, hints: ['Put the real question of the client into one sentence, then find the audit that answers it.'] });

export const kindsTemplates = asTwoMarks(limits, worth, byTime, law, choice, subjects, subject, extent, limitStatements, which);
