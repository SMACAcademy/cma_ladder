/** U03 templates, first half: taking on an audit and its letter (c1), strategy and programme (c2), note book and files (c3), and who owns the papers and how long they are kept (c4). */
import { asTwoMarks, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

// ---------------------------------------------------------------- c1

const TERMS: Fact[] = [
  fact('An engagement letter is agreed before the work of the audit begins.', 'An engagement letter is agreed after the audit report has been signed.', 'The letter prevents misunderstanding about the work, so it has to come first.'),
  fact('An engagement letter states that management is responsible for preparing the accounts.', 'An engagement letter states that the auditor is responsible for preparing the accounts.', 'The duties of both sides belong in the letter. Preparing the accounts and keeping sound controls falls to the management.'),
  fact('An engagement letter tells the client that some misstatements may stay undetected.', 'An engagement letter promises the client that all misstatements will be detected.', 'The limits of an audit are named in the letter, so that nobody expects a guarantee.'),
  fact('An engagement letter asks for access to all records and persons that the audit needs.', 'An engagement letter leaves the client free to keep some records from the auditor.', 'An auditor who cannot see what is needed cannot form an opinion.'),
  fact('Before taking on an audit, the auditor finds out whether an acceptable set of accounting rules will be used.', 'Before taking on an audit, the auditor need not ask which accounting rules will be used.', 'Without a yardstick there is nothing to audit against. This is one of the preconditions in SA 210.'),
  fact('For a yearly audit of the same client, a new letter is not needed each year if nothing has changed.', 'For a yearly audit of the same client, a new letter must be sent every month.', 'The auditor considers each year whether the terms need a change or a reminder.'),
  fact('A new letter is wise when the owners or the top management of the client have changed.', 'A new letter is out of place when the owners or the top management of the client have changed.', 'The new people have not agreed to the old terms and may not know them.'),
  fact('An engagement letter describes the form of the report that is expected.', 'An engagement letter states which opinion the auditor will give.', 'The form can be foreseen. The opinion depends on the evidence.'),
  fact('An auditor who is prevented from doing what is needed should not agree to the terms.', 'An auditor who is prevented from doing what is needed may agree if the fee is raised.', 'A limit placed on the work beforehand, which would lead to a disclaimer of opinion, is a reason to decline unless the law demands the audit.'),
];
const terms = factTemplate({ id: 'U03.true-of-the-letter', conceptId: 'c1', difficulty: 'easy', about: 'the engagement letter', facts: TERMS, hints: ['Who promises what, and when?'] });

const TAKE_ON: Scene[] = [
  scene(
    'A trust asks for an audit, but its manager writes, “You will not be allowed to see the donation receipts.” Donations are nearly all of its income. No law requires the audit. What should the auditor do?',
    'Decline, unless the limit on the work is taken away',
    'Without the receipts there can be no opinion on the main income. SA 210 tells the auditor not to accept such terms.',
    ['Accept, and leave out donations without mention', 'Hid a gap that readers must know of.', 'The report would mislead those who give money.'],
    ['Accept, since a trust does not aim at profit', 'Tied the evidence to the aim of the body.', 'Donors want accounts they can rely on.'],
    ['Accept, if the fee is raised to cover the risk', 'Sold what cannot be sold.', 'A higher fee brings no evidence.'],
  ),
  scene(
    'Half-way through an audit, the client asks to change it into a review, because the auditor cannot find support for debtors. What should the auditor do?',
    'Refuse, as there is no good reason for the change',
    'The change is asked for to escape the result of missing evidence. A good reason would be, for example, that the client had misunderstood what an audit is.',
    ['Agree, as the client pays and may choose the service', 'Let the client escape the finding.', 'The debtors would still be without support.'],
    ['Agree, but give the review report the title of an audit', 'Added a false title to a wrong step.', 'Readers would believe in an assurance that was not reached.'],
    ['Refuse, as a review may never be made by an auditor', 'Gave a wrong reason.', 'Auditors do make reviews.'],
  ),
  scene(
    'An auditor has audited the same company for six years on the terms of the first letter. This year the company was sold to a new group. What fits best?',
    'Send a fresh letter, as the new owners never agreed to the old terms',
    'A change of owners is one of the signs that the terms should be agreed again.',
    ['Go on with the old letter, as the company’s name is the same', 'Looked at the name only.', 'The people who read and accept the terms are new.'],
    ['Go on without any letter, as six years have proved the trust', 'Dropped a useful safeguard.', 'Trust was built with the former owners.'],
    ['Resign, as a change of owners always ends the work of an auditor', 'Saw a consequence that does not exist.', 'The appointment does not end by itself.'],
  ),
  scene(
    'The management of a dealer says, “We do not accept that preparing correct accounts is our job. That is what we hire you for.” What follows under SA 210?',
    'The precondition for an audit is missing, so the auditor should not go on',
    'An audit rests on the management’s acceptance of its duties for accounts and controls. If the auditor prepared the accounts, there would be no independent opinion.',
    ['The auditor prepares the accounts first, and audits them in the week after that', 'Let the auditor judge the auditor’s work.', 'Nobody can give an independent opinion on accounts of one’s own making.'],
    ['Nothing, as the duties of the two sides are the same', 'Mixed up the duties.', 'One side prepares, the other gives an opinion.'],
    ['The auditor may agree if the bank of the dealer knows', 'Asked somebody who cannot settle it.', 'The bank’s knowledge does not replace the duty of the management.'],
  ),
  scene(
    'A client signs the engagement letter and adds by hand, “The auditor guarantees to find every fraud.” What should the auditor do?',
    'Have the words removed, since an audit gives no such guarantee',
    'A letter is to state the limits of an audit and not to promise what cannot be done.',
    ['Leave them, since the client will never look at the letter again', 'Accepted a promise that cannot be kept.', 'The letter may be used against the auditor.'],
    ['Leave them, since finding every fraud is the main aim', 'Mistook the aim of an audit.', 'The aim is an opinion on the accounts.'],
    ['Leave them, and test every voucher of the last ten years', 'Tried to keep an impossible promise.', 'Even that would not reveal a forged voucher.'],
  ),
  scene(
    'A company is audited because the Companies Act orders it. Does an engagement letter still make sense?',
    'Yes, to record duties, access and practical points that both sides need',
    'The Act fixes the scope, but the letter confirms that the management knows its duties, and settles timing, staff and fees.',
    ['No, as the Act already covers every detail of the work', 'Expected too much of the Act.', 'The Act says nothing about dates of visits or lists to be prepared.'],
    ['No, as a letter would cut down the powers under the Act', 'Saw a danger that is not there.', 'A letter cannot take away powers given by law.'],
    ['Yes, as it lets the board leave out parts of the audit', 'Gave the right answer for a wrong reason.', 'The board cannot narrow an audit set by law.'],
  ),
  scene(
    'An auditor is asked to take over a new client. The outgoing auditor warns that the managers lied during the last audit. What should be done first?',
    'Weigh the integrity of the client before saying yes',
    'Taking on and keeping clients depends on their honesty, on the auditor’s skill and on independence. All evidence loses value if the managers lie.',
    ['Accept at once, as each audit starts with a clean sheet', 'Threw away a warning.', 'Known dishonesty raises the risk of the new audit.'],
    ['Accept, and tell the managers who gave the warning', 'Broke a confidence.', 'The point is whether to accept at all.'],
    ['Reject the warning, as auditors may not speak to each other', 'Saw a ban that does not exist.', 'Contact with the outgoing auditor is normal and useful.'],
  ),
  scene(
    'The branch of a company has its own auditor. When should that branch be given a separate engagement letter?',
    'When the auditors differ, the terms differ, or the law treats it apart',
    'The auditor of the whole considers who appoints the branch auditor, whether there is a separate report, and what the law says.',
    ['In no case, as one letter always covers all the branches of a company', 'Made a rule out of a habit.', 'A different auditor has not agreed to the letter of another.'],
    ['Only when the branch makes a loss in that year', 'Tied the letter to the result.', 'Profit or loss has no bearing on the terms.'],
    ['Only after the branch has been audited for a year', 'Put the letter after the work.', 'Terms are agreed before the work.'],
  ),
];
const takeOn = sceneTemplate({ id: 'U03.accept-refuse-or-write-again', conceptId: 'c1', difficulty: 'medium', scenes: TAKE_ON, hints: ['Do both sides accept their duties, and can the auditor get what is needed?'] });

// ---------------------------------------------------------------- c2

const paper = classifyTemplate({
  id: 'U03.which-paper',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    letter: { label: 'Engagement letter', means: 'The engagement letter records the terms agreed with the client.' },
    strategy: { label: 'Overall audit strategy', means: 'The overall strategy sets the scope, timing and direction of the audit.' },
    programme: { label: 'Audit programme', means: 'The audit programme lists the steps to be done, by whom and when.' },
    notes: { label: 'Audit note book', means: 'The note book keeps queries, explanations and points noticed during the work.' },
  },
  ask: 'In which paper of an audit does this belong?',
  hints: ['Agreed with the client, the broad direction, the list of steps, or the diary of the work?'],
  items: [
    item('The management accepts its responsibility for preparing the accounts.', 'letter', 'strategy', 'Both sides record what each of them has to do.'),
    item('How the fee will be worked out', 'letter', 'programme', 'Fees are agreed with the client.'),
    item('The client promises access to all records.', 'letter', 'notes', 'Access is one of the terms.'),
    item('Two experienced people will work on inventory, because the risk is highest there.', 'strategy', 'programme', 'Placing people where the risk is belongs to the broad direction of the audit.'),
    item('The main visit is in April, and six of the 20 branches are to be visited.', 'strategy', 'letter', 'Timing and extent of the whole audit are settled here.'),
    item('The level of materiality and the areas of high risk that shape the audit', 'strategy', 'notes', 'These decide the direction of all later work.'),
    item('“Trace 40 receipts of the cash book to the bank statement: Meera, 12 April.”', 'programme', 'notes', 'It is one step, with a person and a date.'),
    item('A list of steps on wages, with a column where the assistant signs for each finished step', 'programme', 'strategy', 'Steps and signatures are its typical contents.'),
    item('“Compare the rates on 25 purchase invoices with the approved price list.”', 'programme', 'strategy', 'It is a detailed instruction for one test.'),
    item('“Voucher 218 is missing. The cashier will look for it by Friday.”', 'notes', 'programme', 'It is an open query found during the work.'),
    item('Explanations given by the storekeeper for a difference, written down on the same day', 'notes', 'letter', 'Explanations met with during the work are collected here.'),
    item('Totals of the cash book on the last day of each visit, so that later changes show up', 'notes', 'strategy', 'Such running notes guard against figures being altered after the visit.'),
  ],
});

const PROGRAMME: Scene[] = [
  scene(
    'An assistant follows the programme to the letter and signs each step. While doing so, the assistant sees two suppliers with the same bank account, but no step mentions this. What went wrong if nothing is said?',
    'The programme was treated as a limit on thinking',
    'A programme is a minimum. Anything unusual has to be passed on, and the programme changed if needed.',
    ['Nothing, as all the steps on the list were done', 'Took the list for the whole audit.', 'A list cannot foresee everything.'],
    ['The assistant should have worked without a list', 'Threw out the tool with the fault.', 'A programme helps to cover the ground.'],
    ['The suppliers should have been paid in cash', 'Missed the warning sign.', 'The same account may point to a false supplier.'],
  ),
  scene(
    'A firm uses the same printed programme for a hospital, a hotel and a steel mill. What is the main objection?',
    'A programme must fit the business and its risks',
    'A hospital has other risks than a steel mill. A standard form is only a starting point.',
    ['Printed programmes are forbidden by the Companies Act', 'Saw a ban that does not exist.', 'The form is free; the contents have to fit.'],
    ['A programme is needed for steel mills and not for others', 'Left two clients without one.', 'Each audit needs a plan of its steps.'],
    ['The client should write the programme for its own audit', 'Gave the choice of tests to the client.', 'The side that is audited must not choose the tests.'],
  ),
  scene(
    'The cashier of a client asks for a copy of the audit programme “to have the papers ready in time”. What is the best answer?',
    'Give a list of the papers needed, but not the tests',
    'Someone who knows the tests, their dates and their size can prepare for them.',
    ['Give the full programme, as it saves time for both', 'Told the client which items will be tested.', 'Surprise is lost, and wrong entries can be hidden elsewhere.'],
    ['Give nothing, not even a list of papers', 'Went too far.', 'Asking for papers in time is good planning.'],
    ['Give the programme to the cashier in the next year', 'Only moved the danger.', 'Tests are often alike from year to year.'],
  ),
  scene(
    'Partner Ishaan reviews an audit by looking only at the signed programme. What can Ishaan learn from it?',
    'Which steps were done, by whom and when, but not how well',
    'A signature shows that somebody claims to have done the step. The papers behind it show the work and the findings.',
    ['That the accounts give a true and fair view in every respect', 'Drew the opinion from a list.', 'The opinion comes from the evidence.'],
    ['That no fraud can have happened in the areas that are signed', 'Took a signature for a proof.', 'A step can be done and still miss a fraud.'],
    ['Nothing at all, as signatures on a programme have no use', 'Threw away useful information.', 'They fix who answers for each step.'],
  ),
  scene(
    'After five years of one unchanged programme, the staff of a client know that the auditor never looks at cheques below ₹ 5,000. What should the auditor do?',
    'Vary the tests from year to year, small cheques included',
    'A known pattern invites people to work round it. SA 240 also asks for some tests that cannot be foreseen.',
    ['Keep the limit, as small cheques cannot matter in any case', 'Overlooked how many there may be.', 'Many small cheques can add up to a large sum.'],
    ['Tell the staff that the limit will go up to ₹ 10,000', 'Gave the pattern away once more.', 'They would then have more room.'],
    ['Drop the programme, as it has become known to them', 'Threw out the tool instead of changing it.', 'The work still needs an order.'],
  ),
  scene(
    'In the middle of the audit, controls over purchases prove much weaker than expected. What happens to the audit programme?',
    'It is changed, with more or other tests on purchases',
    'The programme follows the risks. A change and the reason for it are written down.',
    ['It stays, as a programme signed by the partner is final', 'Took a plan for a law.', 'New facts call for new tests.'],
    ['It stays, but the report will mention the weak controls', 'Reported a weakness and left the figures untested.', 'The auditor still needs evidence on purchases.'],
    ['It is sent to the client, who decides on the new tests', 'Gave the decision to the wrong side.', 'The choice of tests is the auditor’s.'],
  ),
  scene(
    'An auditor starts testing on the first day without any strategy, “to save a week”. Which danger is the greatest?',
    'Time goes into safe areas, and risky ones are missed',
    'A strategy points people and hours to the places where misstatements are likely.',
    ['The client may feel that it has not been asked', 'Thought of manners and not of risk.', 'The strategy is made for the auditor’s own use.'],
    ['The report has to be sent to the government late', 'Named a possible result and not the main danger.', 'Work in the wrong place is worse than work that ends late.'],
    ['The fee has to be paid back when a year is over', 'Invented a rule.', 'No such rule exists.'],
  ),
  scene(
    'Leela leaves the audit team in the middle of the work, and Farhan takes over. Which paper helps Farhan most to see what is still to be done?',
    'The audit programme, with the signed and the open steps',
    'It shows at a glance which steps are finished, by whom, and which are left.',
    ['The engagement letter, with the terms of the audit', 'Chose the paper on the terms.', 'It does not show how far the tests have gone.'],
    ['The letter of representation from the management', 'Chose a piece of evidence from the end of the audit.', 'It says nothing about the steps of the team.'],
    ['The audit report of last year, with its opinion', 'Chose the result of an older audit.', 'Farhan needs the state of the work of this year.'],
  ),
];
const programme = sceneTemplate({ id: 'U03.programme-at-work', conceptId: 'c2', difficulty: 'medium', scenes: PROGRAMME, hints: ['A programme is a tool. What is it good for, and where does it stop?'] });

const PLAN: Fact[] = [
  fact('A programme helps to share out the work and to see how far it has gone.', 'A programme makes it harder to see how far the work has gone.', 'Each step has a person, a date and a signature.'),
  fact('A programme can make work mechanical if nobody looks beyond it.', 'A programme makes mechanical work impossible.', 'An assistant may tick the steps without asking what they mean. Review and an open mind guard against this.'),
  fact('A programme may be changed as the audit goes on.', 'A programme may not be changed once the audit has begun.', 'Planning goes on until the audit ends.'),
  fact('A signed programme gives some support to an auditor who is charged with negligence.', 'A signed programme is of no use to an auditor who is charged with negligence.', 'It shows which steps were done and when, together with the papers behind them.'),
  fact('The overall strategy comes before the detailed programme.', 'The detailed programme comes before the overall strategy.', 'The broad direction decides which detailed steps are needed.'),
  fact('A good programme for a small business can be short.', 'A programme for a small business must be as long as one for a bank.', 'Its size follows the size and the risks of the client.'),
  fact('Last year’s papers help in drawing up this year’s programme.', 'Last year’s papers may not be used in drawing up this year’s programme.', 'They show where errors were found and how long the work took.'),
  fact('The programme belongs to the auditor and is not handed to the client.', 'The programme belongs to the client and is handed over before the audit.', 'A client that knows the tests can prepare for them.'),
];
const planStatements = statementsTemplate({ id: 'U03.statements-on-the-programme', conceptId: 'c2', difficulty: 'complex', about: 'the audit programme', facts: PLAN, hints: ['Think of the merits, the dangers and the owner of the programme.'] });

// ---------------------------------------------------------------- c3

const files = classifyTemplate({
  id: 'U03.permanent-or-current',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    permanent: { label: 'Permanent file of the auditor', means: 'The permanent file holds papers that are of use year after year.' },
    current: { label: 'Current file of the auditor', means: 'The current file holds the papers that belong to the audit of one year.' },
    books: { label: 'Records of the client', means: 'The books and vouchers belong to the client and stay with it.' },
    published: { label: 'Annual report of the client', means: 'The annual report is what the company sends to its members and others.' },
  },
  ask: 'The audit is a yearly one. Where does this paper have its proper place?',
  hints: ['Will the paper be of use next year too, or only for this year?', 'Is it the auditor’s paper at all?'],
  items: [
    item('A copy of the memorandum and articles of association, kept for the audit', 'permanent', 'current', 'They change seldom and are needed each year.'),
    item('Notes on how the client is organised and how its sales are recorded, brought up to date when something changes', 'permanent', 'current', 'The notes serve several audits.'),
    item('Copies of long-term lease and loan agreements that run for many years', 'permanent', 'books', 'The auditor will need these terms in each of the coming audits.'),
    item('Key ratios of the client over the last ten years, with one line added each year', 'permanent', 'current', 'A long series is of use year after year.'),
    item('Replies of customers who confirmed their balances on 31 March of this year', 'current', 'permanent', 'They prove the debtors of this year only.'),
    item('A copy of the letter in which the auditor told the management of weak controls found this year', 'current', 'permanent', 'It belongs to the findings of one year.'),
    item('The signed programme for this year’s tests of purchases', 'current', 'permanent', 'It shows the work of one year.'),
    item('The auditor’s list of misstatements found this year, with their total', 'current', 'published', 'It leads to the opinion of this year.'),
    item('The letter of representation signed by the management for this year’s audit', 'current', 'permanent', 'Such a letter is needed anew for each audit.'),
    item('The original purchase invoices of the year', 'books', 'current', 'The auditor examines them and may take copies. The originals stay with the business.'),
    item('The stock register that the storekeeper writes up', 'books', 'permanent', 'It is a record of the business itself.'),
    item('The board’s report to the members on the year', 'published', 'current', 'It goes out to the members together with the accounts.'),
    item('The audited balance sheet as sent to the members, with the auditor’s report', 'published', 'books', 'It is the finished product that readers receive.'),
  ],
});

const FILES: Scene[] = [
  scene(
    'A working paper says: “Debtors checked. All right.” It has no date, no name and no list of the accounts that were tested. What is its main fault?',
    'Nobody else can see what was done, by whom and with what result',
    'SA 230 asks for papers from which an experienced auditor with no link to the audit can follow the work.',
    ['It is too short, as each paper must fill a page', 'Measured by length.', 'A short paper can be complete.'],
    ['It should have been written by the client’s accountant', 'Gave the paper to the wrong side.', 'It is a record of the auditor’s work.'],
    ['It has none, as the result is stated in clear words', 'Took a result for a record.', 'Without the items tested, the result cannot be checked.'],
  ),
  scene(
    'After the report has been signed, a partner wants to “tidy up” the file by taking out a note in which an assistant had doubted the value of stock. May this be done?',
    'No, and the file should show how the doubt was settled',
    'Findings that do not fit the final conclusion must stay, with a note on how they were dealt with.',
    ['Yes, as the report has been signed and cannot change', 'Took the report for the end of the duty.', 'The file is the support of the report.'],
    ['Yes, as doubts of assistants have no weight', 'Looked at rank and not at the point.', 'A good reason counts, whoever raises it.'],
    ['No, and the report must be withdrawn at once', 'Went too far.', 'The doubt may have been cleared up by further tests.'],
  ),
  scene(
    'The final file of an audit is still a heap of loose papers five months after the report. What does SQC 1 say about the time?',
    'The file should be put together within about 60 days of the report',
    'Assembling the final file is office work and should be done soon, ordinarily within 60 days after the date of the auditor’s report.',
    ['There is no time limit, as long as nothing has been lost', 'Overlooked the limit.', 'The longer it takes, the more is lost or forgotten.'],
    ['The file must be finished before the first day of the audit', 'Asked for the impossible.', 'Papers arise during the work.'],
    ['Seven years are allowed for putting the file together', 'Mixed up two periods.', 'Seven years is the time for keeping the file.'],
  ),
  scene(
    'An auditor puts copies of all 6,000 sales invoices into the file, “to be safe”. What is the best comment?',
    'Too much: a note of the items tested and the results would do',
    'The file records the work and its results. It is not a second set of the client’s records.',
    ['Good: a file can never have too many papers in it', 'Took bulk for quality.', 'What matters is lost in the heap.'],
    ['Good: the client no longer has to keep its invoices', 'Moved the client’s duty to the auditor.', 'The client has to keep its own books and vouchers.'],
    ['Too much: copies of invoices are never allowed in a file', 'Saw a ban that does not exist.', 'A copy of an important paper can be useful.'],
  ),
  scene(
    'For the first audit of a new client, which paper belongs in the permanent file?',
    'Notes on the owners, the business and its main contracts',
    'They will be of use in every later audit.',
    ['The count sheets for the stock of this 31 March', 'Chose a paper of one year.', 'Next year there will be another count.'],
    ['The bank’s letter on the balance of this 31 March', 'Chose a paper of one year.', 'It proves only this balance.'],
    ['The team’s list of open questions for this week', 'Chose a paper of a few days.', 'It loses its use when the questions are answered.'],
  ),
  scene(
    'The totals of the cash book were noted at the end of a visit in July. In October the July total is ₹ 40,000 lower. What is the use of the note?',
    'It shows that entries were changed after they were checked',
    'In a continuous audit such notes guard against changes behind the auditor’s back.',
    ['None, as the client may change its books as it likes', 'Missed the warning.', 'A change after the check needs an explanation.'],
    ['It proves that the auditor made an adding mistake', 'Jumped to a conclusion.', 'The note makes it possible to look into the matter.'],
    ['It lets the auditor correct the cash book in July', 'Gave the auditor the work of the cashier.', 'The auditor does not write in the books.'],
  ),
  scene(
    'Why are working papers reviewed by a more experienced member of the team?',
    'To see that the work was done and supports the conclusions',
    'Review also shows where more evidence is needed and helps to train the staff.',
    ['To make the file look the same as last year’s file', 'Took likeness for quality.', 'A new year may need other work.'],
    ['To move the duty for the opinion to the assistants', 'Turned the duty round.', 'The engagement partner answers for the audit.'],
    ['To let the client correct what it does not like', 'Brought in the wrong side.', 'The review takes place within the audit firm.'],
  ),
  scene(
    'The auditor explained orally to a reviewer why a risky area had not been tested. The file is silent on it. Is this enough under SA 230?',
    'No, a talk may clear up a paper but cannot stand in for one',
    'Important judgements and the reasons for them must be in the file.',
    ['Yes, as the auditor is a person of good standing', 'Relied on reputation.', 'The standard is the same for all.'],
    ['Yes, as reviewers are bound to believe the auditor', 'Mistook what a review is.', 'A reviewer looks for support.'],
    ['No, and oral explanations are forbidden in a review', 'Went too far.', 'They may explain what the papers contain.'],
  ),
];
const fileScenes = sceneTemplate({ id: 'U03.is-the-file-in-order', conceptId: 'c3', difficulty: 'medium', scenes: FILES, hints: ['Could an experienced auditor from outside follow the work from these papers?'] });

// ---------------------------------------------------------------- c4

const OWNER: Fact[] = [
  fact('Working papers of an audit are the property of the auditor.', 'Working papers of an audit are the property of the client.', 'The auditor prepared or obtained them for the audit. Courts have taken the same view.'),
  fact('The auditor may let the client have extracts of working papers, but need not.', 'The auditor must hand over the working papers whenever the client asks.', 'It is for the auditor to decide, as long as the audit and its independence are not harmed.'),
  fact('Audit files are ordinarily kept for at least seven years from the date of the auditor’s report.', 'Audit files are ordinarily destroyed as soon as the auditor’s report has been signed.', 'SQC 1 names this period. The file may be needed to show that the work was done.'),
  fact('The auditor must keep the contents of working papers confidential.', 'The auditor may show working papers to anybody, because they are the auditor’s property.', 'Owning the paper does not give a right to spread what a client has told in confidence.'),
  fact('Working papers do not take the place of the client’s own accounting records.', 'Working papers take the place of the client’s own accounting records.', 'The client has its own duty to keep books.'),
  fact('Books and vouchers of the client stay the property of the client.', 'Books and vouchers of the client become the property of the auditor during the audit.', 'The auditor has a right to see them, not to own them.'),
  fact('Working papers may be kept in electronic form.', 'Working papers are valid only if they are written on paper by hand.', 'What counts is that they are safe, complete and can be read when needed.'),
  fact('A court or a law can require the auditor to produce working papers.', 'Neither a court nor a law can require the auditor to produce working papers.', 'Confidentiality gives way where the law demands it.'),
  fact('Unpaid fees do not free the auditor from the duty of confidentiality.', 'Unpaid fees free the auditor from the duty of confidentiality.', 'The duty protects information and does not depend on payment.'),
];
const ownerTf = tfTemplate({ id: 'U03.tf-owner-and-keeper', conceptId: 'c4', difficulty: 'easy', facts: OWNER, hints: ['Who made the paper, and whose secrets does it hold?'] });
const ownerStatements = statementsTemplate({ id: 'U03.statements-on-owner-and-keeper', conceptId: 'c4', difficulty: 'complex', about: 'working papers and the client’s books', facts: OWNER, hints: ['Property, confidentiality and time are three separate questions.'] });

const WHO: Scene[] = [
  scene(
    'A client changes its auditor and orders the old auditor to hand over all working papers, “as we have paid for them”. What is the position?',
    'The papers belong to the auditor, who need not hand them over',
    'The fee pays for the opinion and not for the papers. The auditor may give extracts, but this is the auditor’s own choice.',
    ['The papers belong to the client, as the client has paid', 'Let the fee decide the ownership.', 'What the client bought was the audit report.'],
    ['The papers go to the new auditor as soon as one is appointed', 'Passed them on without a right.', 'A change of auditors does not change the owner.'],
    ['The papers must be destroyed when the auditor is changed', 'Forgot how long files are kept.', 'They may be needed for years.'],
  ),
  scene(
    'A competitor of the client offers money for a look at the audit file. The auditor says, “The papers are mine.” What is right?',
    'They are the auditor’s, but their contents must stay confidential',
    'Ownership and confidentiality are two separate questions.',
    ['An owner may show papers to anybody, even for money', 'Drew too much from ownership.', 'The information was given in confidence.'],
    ['They may be shown if the names of customers are blacked out', 'Tried a half measure.', 'The rest is confidential as well.'],
    ['They may be shown as soon as the audit report is out', 'Let the duty end with the report.', 'It goes on after the audit, and after the client has left.'],
  ),
  scene(
    'An audit report is dated 20 August 2026. A trainee wants to shred the file in August 2028 to gain space. What does SQC 1 say?',
    'Keep it, ordinarily until August 2033 at least',
    'The period is ordinarily not less than seven years from the date of the auditor’s report.',
    ['Shred it, as two years are the usual period', 'Took too short a period.', 'The usual minimum is seven years.', ],
    ['Shred it, as the next audit is complete', 'Tied the period to the next audit.', 'The file supports its own report.'],
    ['Keep it, but only until August 2029', 'Counted three years.', 'The usual minimum is seven years.'],
  ),
  scene(
    'During the audit, the auditor finds a contract that proves the client’s case in a lawsuit. The client asks for a copy from the audit file. May the auditor give it?',
    'Yes, the auditor may give extracts, but it is the auditor’s own choice',
    'Giving a copy to the client itself breaks no confidence and does not harm the audit.',
    ['No, as nothing from an audit file may ever leave the firm', 'Made the rule too strict.', 'Extracts may be given at the auditor’s discretion.'],
    ['Yes, as the auditor is bound to help the client in lawsuits', 'Gave a wrong reason.', 'There is no such duty.'],
    ['No, as the contract became the auditor’s when it was copied', 'Mixed up the copy with the contract.', 'The contract itself is still the client’s.'],
  ),
  scene(
    'The fee of last year has not been paid. The auditor plans to post the client’s customer list on the internet until it is. Which comment is right?',
    'The unpaid fee gives no right to reveal what is confidential',
    'The auditor may claim the fee in court. The duty to keep silent stays.',
    ['It is allowed, as the customer list is in the auditor’s file', 'Let ownership of the file decide.', 'The information belongs to the client’s business.'],
    ['It is allowed after a written warning to the client', 'Thought that a warning would cure it.', 'A breach that was announced is still a breach.'],
    ['It is allowed if the list was found to be correct', 'Asked about truth and not about secrecy.', 'True information can be confidential.'],
  ),
  scene(
    'A court orders the auditor to produce the working papers of an audit. The client objects. What should the auditor do?',
    'Produce them, as the law overrides confidentiality here',
    'Confidentiality ends where the law requires disclosure.',
    ['Refuse, as the client has to agree in every case', 'Put the client’s wish above the law.', 'An order of a court has to be obeyed.'],
    ['Refuse, as the papers are the auditor’s property', 'Drew too much from ownership.', 'An owner can also be ordered to produce papers.'],
    ['Send the court last year’s file in their place', 'Misled the court.', 'The order names the papers that are wanted.'],
  ),
  scene(
    'At the end of the audit, the auditor still has the client’s original cash book. Who owns it, and what should happen?',
    'It is the client’s, and it has to be given back',
    'The auditor may examine the books at any time that the law allows, but does not become their owner.',
    ['It is the auditor’s now, as it was used for the audit', 'Took use for ownership.', 'Only what the auditor prepares becomes the auditor’s.'],
    ['It is the auditor’s after seven years in the file', 'Mixed up keeping and owning.', 'The seven years are for the auditor’s own files.'],
    ['It belongs to both, and is to be kept in turns', 'Invented joint ownership.', 'The company has to keep its own books.'],
  ),
  scene(
    'An auditor keeps files only on a laptop, without a password or a copy. The laptop is stolen from a train. Which duty was neglected?',
    'Safe custody of the files, so that they stay secret and can be found',
    'SQC 1 asks a firm for safeguards: confidentiality, safe custody, integrity, access and retrieval.',
    ['The duty to keep files on paper, as electronic files are not allowed', 'Blamed the form.', 'Electronic files are allowed if they are safe.'],
    ['The duty to leave the files with the client after each day', 'Gave the papers to the wrong side.', 'The client must not be able to change them.'],
    ['None, as a theft cannot be laid at the door of the auditor', 'Excused what could be prevented.', 'A password and a copy cost little.'],
  ),
];
const who = sceneTemplate({ id: 'U03.whose-papers', conceptId: 'c4', difficulty: 'medium', scenes: WHO, hints: ['Ask two questions: who owns the paper, and who may see what is in it?'] });

export const paperTemplates = asTwoMarks(terms, takeOn, paper, programme, planStatements, files, fileScenes, ownerTf, ownerStatements, who);
