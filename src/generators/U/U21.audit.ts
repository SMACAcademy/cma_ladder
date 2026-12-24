/** U21 templates, first part: control in a bank and its many audits (c1), who appoints the auditors (c2), and their reports (c3). Rules as in the Reserve Bank’s directions of 31 July 2026. */
import { asTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, grab, item, scene, sceneTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';
import { BANKS } from './U21.shared';

// ---------------------------------------------------------------- c1

const CONTROL: Fact[] = [
  fact('In a bank, one person enters a payment and another person approves it.', 'In a bank, the person who enters a payment also approves it, to save time.', 'This rule of two persons, maker and checker, means that no single person can move money alone.'),
  fact('The strong room of a branch is kept under the joint custody of two officers.', 'The strong room of a branch is kept under the sole custody of the cashier.', 'With two keys in two hands, neither officer can get at the cash alone.'),
  fact('Staff of a bank are moved to other duties from time to time without long notice.', 'Staff of a bank stay in one seat for as long as they work there.', 'A fraud that needs daily care comes to light when somebody else takes over the seat.'),
  fact('Accounts between the branches of a bank have to be reconciled at short intervals.', 'Accounts between the branches of a bank need no reconciliation, as all branches are one bank.', 'An entry that one branch has made and the other has not may be an error or may hide a fraud.'),
  fact('Because a bank enters millions of transactions a day, its auditor relies much on tests of controls.', 'Because a bank enters millions of transactions a day, its auditor checks each of them.', 'Nobody could look at every entry. If the controls work, a sample of entries is enough.'),
  fact('The auditor of a bank examines the main computer system, since interest and overdue days are worked out by it.', 'The auditor of a bank may leave the computer system aside, since the ledger shows the interest.', 'A wrong rule in the system repeats the same mistake in every account.'),
  fact('An override by hand of the loan class shown by the system needs approval at two levels and leaves a trail.', 'A branch manager may alone change the loan class shown by the system.', 'Such changes are rare exceptions. They have to be written down and are examined by the auditors.'),
  fact('Unused cheque books and draft forms are kept in safe custody and are counted.', 'Unused cheque books and draft forms are kept at the counter, as they have no value yet.', 'A blank form in the wrong hands can be turned into money.'),
  fact('Entries that stay long in a suspense account need special attention.', 'Entries that stay long in a suspense account may be passed over, as they are temporary.', 'An amount that nobody can explain after months may be a loss or a fraud.'),
  fact('Accounts without any customer transaction for a long time are watched more closely than others.', 'Accounts without any customer transaction for a long time need no control.', 'Nobody complains when money leaves a forgotten account, so staff could misuse it.'),
];
const control = tfTemplate({ id: 'U21.tf-control-in-a-bank', conceptId: 'c1', difficulty: 'easy', facts: CONTROL, hints: ['Could one person alone take money and hide it?'] });

const AUDITS = {
  statutory: { label: 'Statutory audit', means: 'The statutory audit ends in an opinion on the yearly accounts.' },
  concurrent: { label: 'Concurrent audit', means: 'A concurrent audit examines transactions of a branch or unit soon after they take place.' },
  internal: { label: 'Internal audit', means: 'The internal audit department visits branches from time to time and reports to the audit committee on risks and controls.' },
  inspection: { label: 'Inspection by the Reserve Bank', means: 'The Reserve Bank inspects as the supervisor of all banks, not for the shareholders.' },
} as const;
const which = classifyTemplate({
  id: 'U21.which-audit-is-it',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: AUDITS,
  ask: 'Which kind of examination of a bank is this?',
  hints: ['Who sends the person, how often, and what comes out at the end?'],
  items: [
    item('A chartered accountant sits in a large branch and goes through the loans within days of their payment.', 'concurrent', 'internal', 'The work runs side by side with the business.'),
    item('Deposits, loans and foreign exchange of a unit are checked month after month, close to the date of the transaction.', 'concurrent', 'statutory', 'The aim is to find errors while they can still be put right quickly.'),
    item('A retired officer of the bank is engaged to test the cash and the new accounts of a branch all through the year. Small errors are set right on the spot.', 'concurrent', 'internal', 'Checking all through the year and putting errors right on the spot is the mark of it. Retired staff may be engaged for this.'),
    item('A firm approved by the Reserve Bank reports to the shareholders of a private bank on its balance sheet.', 'statutory', 'inspection', 'The opinion on the yearly accounts is the aim.'),
    item('Two firms sign one report on whether the yearly accounts of a bank give a true and fair view.', 'statutory', 'internal', 'It is a joint audit of the yearly accounts.'),
    item('A firm audits the year-end returns of a branch and sends its report to the central auditors of the bank.', 'statutory', 'concurrent', 'A branch auditor does a part of the audit of the yearly accounts.'),
    item('Officers of the bank’s own department visit a branch every year or two, grade its risks and report to the audit committee.', 'internal', 'concurrent', 'The bank examines itself, branch by branch and by risk.'),
    item('The head of a department inside the bank plans, by risk, which branches are visited this year, and how deeply.', 'internal', 'inspection', 'A plan by risk for the whole bank is the work of its own audit department.'),
    item('Staff of the head office test whether a branch follows the bank’s own loan policy. Their visit is one of many in a yearly plan.', 'internal', 'statutory', 'The bank wants to know whether its own rules are kept.'),
    item('Officers of the supervisor examine whether a bank has shown its bad loans in full, and tell the bank of any gap.', 'inspection', 'statutory', 'The supervisor compares the bank’s figures with its own assessment.'),
    item('The banking supervisor sends its own team to look into the capital, the loans and the management of a bank.', 'inspection', 'internal', 'It protects depositors and the system of banks as a whole.'),
    item('The authority that gives banks their licences examines the books of one of them under the banking law.', 'inspection', 'concurrent', 'The power comes from the Banking Regulation Act, 1949.'),
  ],
});

// ---------------------------------------------------------------- c2

const APPOINT: Fact[] = [
  fact('A bank needs the approval of the Reserve Bank before it appoints, re-appoints or removes its statutory auditor.', 'A bank informs the Reserve Bank of its statutory auditor only after the appointment.', 'The Banking Regulation Act, 1949 asks for approval beforehand, so that no bank can drop an auditor who asks hard questions.'),
  fact('The shareholders of a private-sector bank appoint its statutory auditor in general meeting, after the Reserve Bank has approved.', 'The managing director of a private-sector bank appoints its statutory auditor.', 'Such a bank is a company, so the general meeting appoints. The approval comes on top.'),
  fact('The Board of a nationalised bank appoints its auditors, after the Reserve Bank has approved.', 'The Comptroller and Auditor General signs the appointment of the auditors of a nationalised bank.', 'The Comptroller and Auditor General only prepares the list of firms from which the bank’s choice starts.'),
  fact('The State Bank of India appoints its auditors itself, with the earlier approval of the Reserve Bank.', 'The auditors of the State Bank of India are appointed by its shareholders without any approval.', 'Section 41 of its own Act says so, and asks for two auditors or more.'),
  fact('The auditors of a regional rural bank are appointed by the bank with the approval of the Central Government.', 'The auditors of a regional rural bank are appointed without the approval of anybody outside the bank.', 'These banks are set up under an Act of 1976, which names the Central Government here.'),
  fact('A bank with total assets of ₹ 15,000 crore or more needs at least two firms as joint auditors.', 'A bank with total assets of ₹ 15,000 crore or more must have one single firm as its auditor.', 'A large bank is too much for one firm, and two firms watch each other. Below this size one firm is the minimum.'),
  fact('Joint auditors of a bank may not have a partner in common.', 'Joint auditors of a bank must have at least one partner in common.', 'Two firms with common partners would be one firm in two coats.'),
  fact('A firm is appointed as statutory auditor of a bank for three years in a row, if it stays eligible each year.', 'A firm is appointed as statutory auditor of a bank for ten years in a row.', 'The time is long enough to know the bank and short enough to stay independent.'),
  fact('After its term in a bank, an audit firm has to stay away from the audit of that bank for six years.', 'After its term in a bank, an audit firm may be appointed again at once.', 'Six years are two terms of three years. The rest applies even when the firm served only a part of its term.'),
  fact('The concurrent auditor of a bank should not be taken as its statutory auditor.', 'The concurrent auditor of a bank is the best choice as its statutory auditor.', 'The firm would have to judge its own work.'),
  fact('Since 1 August 2025, a nationalised bank fixes the pay of its statutory auditors itself.', 'Since 1 August 2025, the Comptroller and Auditor General fixes the pay of a nationalised bank’s auditors.', 'The banking laws were changed in 2025. Until then the Reserve Bank fixed it in consultation with the Central Government.'),
];
const appointment = factTemplate({ id: 'U21.true-of-the-appointment', conceptId: 'c2', difficulty: 'easy', about: 'the statutory auditors of a commercial bank', facts: APPOINT, hints: ['Who owns the bank, who must agree, and what keeps the firm independent?'] });

const count = (n: number) => n.toLocaleString('en-IN');
const verdict = (joint: boolean, may: boolean) => `${joint ? 'At least two firms' : 'One firm is enough'}; this firm ${may ? 'may' : 'may not'} be considered`;
const year = (end: number) => `${end - 1}-${String(end).slice(2)}`;
const rotation = computedTextTemplate({
  id: 'U21.how-many-firms-and-may-this-one-return',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const assets = rng.pick([4200, 6800, 9500, 12_400, 14_600, 15_000, 15_800, 21_000, 38_000, 64_000, 120_000]);
    const rest = rng.pick([1, 2, 3, 4, 5, 7, 8, 9]);
    const served = rng.pick([1, 2, 3, 3]);
    const now = 2028;
    const last = now - rest - 1;
    const [joint, may] = [assets >= 15_000, rest >= 6];
    return {
      text: `${rng.pick(BANKS)} has total assets of ₹ ${count(assets)} crore at the end of the previous year. For the audit of ${year(now)}, an audit firm asks to be considered. The firm was statutory auditor of this bank for ${served === 1 ? 'one year' : `${served === 2 ? 'two' : 'three'} years in a row`}. The last year that it audited was ${year(last)}. It meets all other conditions of the Reserve Bank’s directions. How many firms does the bank need as a minimum, and may this firm be considered?`,
      hints: ['One limit is about the size of the bank, the other about the years of rest.', 'Count the full years between the last audit and the new one.'],
      working: [
        { title: 'Number of firms', text: `₹ ${count(assets)} crore is ${joint ? 'not below' : 'below'} ₹ 15,000 crore, so ${joint ? 'at least two firms are needed' : 'one firm is the minimum'}.` },
        { title: 'Years of rest', text: `Between ${year(last)} and ${year(now)} lie ${rest} full ${rest === 1 ? 'year' : 'years'}. Six are needed.` },
      ],
      explanation: `${verdict(joint, may)}. Joint audit starts at total assets of ₹ 15,000 crore, and a firm rests for six years after its term, whether it served the whole term or only a part.`,
      correct: verdict(joint, may),
      errors: [
        err(verdict(joint, !may), may ? 'Kept out a firm whose rest is over.' : 'Let the firm come back too early.', `The rest is six years, and ${rest} ${rest === 1 ? 'has' : 'have'} passed.`, true),
        err(verdict(!joint, may), 'Took the wrong side of the limit for joint audit.', 'Two firms are needed when total assets are ₹ 15,000 crore or more.'),
        err(verdict(!joint, !may), 'Got both rules wrong.', 'The limits are ₹ 15,000 crore of total assets and six years of rest.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const assets = grab(q, /total assets of ₹ ([\d,]+) crore/);
    const [now, last] = [/audit of (\d{4})-/, /audited was (\d{4})-/].map((re) => Number(re.exec(t)?.[1]));
    return verdict(assets >= 15_000, (now as number) - (last as number) - 1 >= 6);
  },
});

// ---------------------------------------------------------------- c3

const REPORTS: Fact[] = [
  fact('The auditor of a private-sector bank reports to its shareholders on the accounts.', 'The auditor of a private-sector bank reports on the accounts only to its management.', 'The bank is a company. Its owners receive the audit report.'),
  fact('The auditor of a nationalised bank makes a report on the accounts to the Central Government.', 'The auditor of a nationalised bank makes no report outside the bank.', 'The Act under which these banks were taken over names the Central Government as the one who receives the report.'),
  fact('The Companies (Auditor’s Report) Order, 2020 does not apply to a banking company.', 'The Companies (Auditor’s Report) Order, 2020 applies to banking companies above all.', 'Banks have their own detailed report in its place.'),
  fact('The long form audit report is written for the bank’s Board, and a copy goes to the Reserve Bank.', 'The long form audit report is written for the depositors, and a copy goes to each of them.', 'It points out weak spots in lending, controls and systems, so that the Board can act.'),
  fact('The long form audit report does not take the place of the main audit report.', 'A long form audit report makes the main audit report needless.', 'The opinion on the accounts stands in the main report. The long form report goes into details.'),
  fact('A matter that calls for a qualified opinion has to stand in the main audit report.', 'A matter that calls for a qualified opinion may be left to the long form audit report alone.', 'Shareholders do not see the long form report. They would be misled by a clean main report.'),
  fact('The auditors of branches send their long form reports to the central statutory auditors.', 'The auditors of branches send their long form reports to the shareholders of the bank.', 'The central auditors use them for their own long form report on the whole bank.'),
  fact('An auditor of a bank who comes upon signs of fraud brings them at once to the notice of the senior management.', 'An auditor of a bank who comes upon signs of fraud waits for the next yearly report.', 'If need be, the auditor goes on to the audit committee of the Board, for example when senior people are involved.'),
  fact('The long form audit report comments on the ages of unreconciled entries between branches.', 'The long form audit report leaves out entries between branches, as they cancel out.', 'Old entries that nobody can match are a known hiding place for fraud.'),
  fact('The long form audit report comments on whether loan classes are worked out by the system without interference by hand.', 'The long form audit report says nothing on how loans are classed.', 'If staff can change the class by hand, bad loans may be shown as good.'),
];
const reports = factTemplate({ id: 'U21.true-of-the-reports', conceptId: 'c3', difficulty: 'medium', about: 'the reports of a bank’s statutory auditors', facts: REPORTS, hints: ['Ask who reads the report: owners, Board, Government or Reserve Bank?'] });

const REPORT: Scene[] = [
  scene('A bank refuses to provide for bad loans, and its profit is materially too high. The management offers to let the auditor describe the matter in the long form audit report. What is right?', 'Modify the opinion in the main report as well', 'The accounts are materially misstated, and their readers do not see the long form report.', ['Describe it in the long form report alone', 'Put the matter where the owners cannot see it.', 'The long form report goes to the Board and the Reserve Bank.'], ['Describe it nowhere, as the bank knows of it', 'Kept a material misstatement silent.', 'The report is written for those who do not know.'], ['Mention it to the borrowers who caused it', 'Turned to the wrong people.', 'The report on the accounts goes to the owners of the bank.']),
  scene('While testing loans, the auditor finds that four firms with one address borrowed on false invoices. The branch manager says it will be looked into next year. What should the auditor do?', 'Tell the senior management at once, and the audit committee if needed', 'The Reserve Bank’s directions ask auditors to bring signs of fraud to notice immediately.', ['Accept the promise, and look at the matter again in the audit of next year', 'Waited where speed counts.', 'The money may be gone by then.'], ['Call the four firms, and ask them to repay before the balance sheet date', 'Took over a task of the bank.', 'It would also warn those who are suspected.'], ['Resign without a word, since a fraud has been found in this branch', 'Ran away from the duty to report.', 'Finding such things is a part of the work.']),
  scene('A branch auditor finds that the system leaves out the interest on one kind of loan. The amount in this branch is small. What is the best step?', 'Report it to the central auditors, as every branch may be affected', 'A fault in the common system repeats itself in all branches, and may be material for the bank.', ['Pass it over, as the amount in this one branch is not material', 'Judged by one branch only.', 'The same system serves the whole bank.'], ['Correct the program of the bank and tell nobody about the change', 'Did the work of the bank, in secret.', 'An auditor reports faults and does not repair the client’s system.'], ['Ask the borrowers of this branch to work out the interest themselves', 'Turned to the customers.', 'The fault lies in the bank’s system.']),
  scene('The central auditors want to know which weaknesses were found in the 1,800 branches that they did not visit. Where do they look first?', 'In the long form reports of the branch auditors', 'These reports are sent to the central auditors for exactly this purpose.', ['In the letters of representation of the bank', 'Took the word of the management for a finding.', 'Such letters state what the management believes. They report no tests.'], ['In the audit reports of the largest borrowers', 'Looked at other businesses.', 'Those reports are on the borrowers’ accounts.'], ['In the memorandum and articles of the bank', 'Chose a paper on the bank’s constitution.', 'It says nothing on the work of the branches.']),
  scene('The management of a bank keeps loan files from the statutory auditors. To whom should the auditors turn first, if the bank has an audit committee whose members are not involved?', 'To the audit committee, and inform the Reserve Bank’s supervisor', 'The directions name this way for cases in which the management hampers the audit.', ['To the press, so that depositors hear of it on the same day', 'Broke confidentiality and could cause a run on the bank.', 'There is an orderly way inside the bank and to its supervisor.'], ['To the borrowers, who can hand over their copies of the files', 'Went round the bank.', 'The bank’s own files are what has to be examined.'], ['To nobody, and give a clean opinion on what they have seen', 'Accepted a limit on the audit.', 'Without evidence there is no basis for a clean opinion.']),
  scene('A private bank asks its auditor to add the statement on the matters of CARO 2020 to the audit report. What is the position?', 'It is not required, as the Order does not apply to a banking company', 'The Order names banking companies among those to which it does not apply. The other matters of section 143 still have to be reported.', ['It is required, as the Order applies to each and every company', 'Forgot the list of exceptions.', 'Banking and insurance companies are on that list.'], ['It is required, but only if the bank made a loss in the year', 'Invented a condition.', 'Profit or loss plays no part.'], ['It is forbidden to report on any matter other than the profit', 'Went too far the other way.', 'Section 143 of the Companies Act asks for more than that.']),
  scene('In the long form report, the auditor writes: “The branch has old unmatched entries with other branches.” Which addition makes this most useful to the Board?', 'The ages and amounts of the entries, and what was cleared later', 'With ages and amounts, the Board sees how serious the matter is and where to act.', ['The names of all customers of the branch, in the order of the alphabet', 'Added a mass of facts without bearing.', 'Unmatched entries between branches are the point.'], ['A remark that such entries are found in most other banks as well', 'Made light of the matter.', 'The Board has to deal with its own bank.'], ['A statement that the auditor accepts no duty for this report', 'Put an excuse in place of facts.', 'It helps nobody to act.']),
  scene('Two firms audit a bank jointly. Before the work begins, what must be settled between the bank and the firms, and written down?', 'Which part of the work each firm will do', 'The directions ask for the division of work before the audit starts, so that no area is forgotten.', ['Which opinion the two firms will give', 'Fixed the result before the work.', 'The opinion depends on the evidence.'], ['Which borrowers will be warned of the audit', 'Mixed up audit and collection.', 'Borrowers are not told of the auditor’s plans.'], ['Which of the two firms will not sign the report', 'Left one firm out.', 'Joint auditors both sign.']),
  scene('The audit of a branch is over. The branch auditor sends the central auditors a list of changes: ₹ 40 lakh of interest to be taken back, and two loans to be moved to a lower class. The branch accounts have already been sent in. What happens to the list?', 'The central auditors see to it that the bank’s accounts take it in', 'Corrections of the branch auditors reach the accounts of the bank through such a list. The central auditors look at each item and at the total.', ['It is kept at the branch and entered in the next financial year', 'Left the accounts of this year wrong.', 'The errors belong to this year.'], ['It replaces the audit report that the branch auditor had to give', 'Took a list for a report.', 'The report on the branch is still needed.'], ['It goes to the two borrowers, who may object to it in writing', 'Asked those who failed to pay.', 'The class of a loan is no matter for a vote of the borrower.']),
  scene('A private-sector bank asks why its auditors comment on whether its transactions were within its powers. “We are a company and no nationalised bank,” it says. What is the answer?', 'The Banking Regulation Act asks for this in every banking company', 'Section 30 adds points to those of the Companies Act: information received, powers of the bank, returns from the branches, and true balances of the profit and loss account.', ['The auditors may leave it out if the bank so wishes', 'Let the client choose the content.', 'The law lays down what is reported.'], ['Only a bank that has made a loss needs such a comment', 'Invented a condition.', 'Profit or loss plays no part.'], ['The comment belongs to the report on the largest branch', 'Put it in the wrong place.', 'It concerns the bank as a whole.']),
  scene('In April the auditors of a bank learn that a borrower who owed ₹ 300 crore on 31 March, and was already in trouble then, has been declared insolvent. The accounts have not yet been signed. What does this mean?', 'The provision on 31 March has to be looked at again', 'The trouble existed on the date of the balance sheet, and the news of April only shows how deep it was.', ['The news belongs to the accounts of the next year', 'Went by the date of the news.', 'The loan was bad before the year ended.'], ['A line in the long form audit report is all that is needed', 'Kept it from the readers of the accounts.', 'If the provision is too small, the accounts are wrong.'], ['The auditors have to ask for an extra year of audit', 'Mixed up two questions.', 'The accounts of this year can and must be put right now.']),
  scene('A bank has 2,400 branches, and 300 of them have an auditor of their own this year. A shareholder asks how the central auditors can sign for the whole bank. What do they rely on?', 'Reports on these 300, tests of the central systems, and returns of the rest', 'Large branches, common systems and comparisons cover most of the risk. The main report says how many branches were left without an audit.', ['A letter in which each of the 2,400 managers promises honest work', 'Took promises for evidence.', 'Written statements support other evidence and do not replace it.'], ['The audit of the year before, in which the other branches had their turn', 'Used old evidence for a new year.', 'Loans and balances have changed since.'], ['The size of the bank, since a large bank cannot make material errors', 'Took size for safety.', 'A fault in one system can reach every branch.']),
];
const reportCase = sceneTemplate({ id: 'U21.where-and-how-to-report', conceptId: 'c3', difficulty: 'complex', scenes: REPORT, hints: ['Who has to know, and which report reaches them?', 'Is it a matter for this branch, or for the bank as a whole?'] });

export const auditTemplates = asTwoMarks(control, which, appointment, rotation, reports, reportCase);
