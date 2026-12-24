/**
 * U21 Audit of banks: the topic pack, a theory topic with a few figures. From the control system and the choice of
 * auditors to the loans, their class, interest and provisions, and the balances with banks and branches.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U21';

const concepts: Concept[] = [
  { id: 'c1', title: 'Control in a bank and its many audits', oneLiner: 'Maker and checker, two keys, moving staff, and four kinds of audit.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Who appoints the auditors', oneLiner: 'The owners or the Board choose, but the Reserve Bank has to approve first.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Reports of the bank auditor', oneLiner: 'A main report for the owners, a long form report for the Board and the Reserve Bank.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Advances: what to examine', oneLiner: 'Sanction, papers, payment, use of the money, watching.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Does the loan perform?', oneLiner: 'The record of payment decides. Security does not.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Interest and provisions', oneLiner: 'Interest on bad loans only when received, and a provision by class and security.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Balances, branches and bills', oneLiner: 'Count, confirm, reconcile, and look for what stands below the balance sheet.', links: ['c1', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The general meeting of a private-sector bank wants a new statutory auditor. What has to come first?',
    hints: ['Whose interest goes beyond that of the shareholders?'],
    working: 'A bank holds the money of the public. The Banking Regulation Act, 1949 therefore asks for the approval of the Reserve Bank before an auditor is appointed, re-appointed or removed.',
    explanation: 'The approval of the Reserve Bank comes first.',
    choices: [
      ['The approval of the largest borrowers', 'Asked those who are to be examined.', 'Borrowers have no say in the audit.'],
      ['The consent of the concurrent auditor', 'Took one audit for the boss of the other.', 'The concurrent auditor works for the management.'],
      'The approval of the Reserve Bank',
      ['Nothing, as the shareholders own the bank', 'Forgot the depositors.', 'For a bank, the approval of the Reserve Bank is needed beforehand.', 'key'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A trader is 140 days late with an instalment of a term loan. The loan is secured by a shop worth three times the balance. How is the loan classed?',
    hints: ['Which of the two facts decides the class?'],
    working: 'More than 90 days have passed, so the loan is non-performing. It has just become so, and the security is sound. It is sub-standard.',
    explanation: 'Sub-standard. The shop matters for the later provision, not for the class.',
    choices: [
      'Sub-standard',
      ['Standard', 'Let the good security decide.', 'The record of payment decides whether a loan performs.', 'key'],
      ['Doubtful', 'Went one class too far.', 'That follows after twelve months as sub-standard.'],
      ['Loss', 'Went two classes too far.', 'The security covers the loan three times over.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A business made of other people’s money**',
      'A shop sells goods and keeps the money. A bank takes money, promises to give it back, and lends it to others. Its stock is money, which everybody can use and which leaves no smell. It has thousands of transactions an hour and hundreds of branches that the auditor will never see. So the audit of a bank rests on its **control system**, and that system has features of its own:',
      '- **Maker and checker:** one person enters, another approves.',
      '- **Joint custody:** the strong room opens only with two keys in two hands.',
      '- **Moving staff:** people change seats, and must take leave. Whoever hides something is found out by the next one.',
      '- **Quick matching:** accounts with other branches and banks are reconciled at short intervals.',
      '- **A guarded system:** the computer works out interest and counts overdue days. Changes by hand need approval at two levels and leave a trail.',
      '',
      'Weak points deserve a special look: suspense accounts, accounts that nobody uses, unused cheque forms.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four examinations of one bank',
      head: ['Kind', 'Who', 'When', 'What comes out'],
      rows: [
        ['Concurrent audit', 'Own or retired staff, or a firm', 'All through the year, close to the transaction', 'Errors put right at once; larger ones to the controlling office'],
        ['Internal audit', 'The bank’s own department', 'Branch by branch, by a plan based on risk', 'A report to the audit committee'],
        ['Statutory audit', 'Firms approved by the Reserve Bank', 'For the yearly accounts', 'An opinion on the accounts'],
        ['Inspection', 'The Reserve Bank', 'As the supervisor decides', 'Findings that the bank has to deal with'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Who appoints?**',
      '- **Private-sector bank:** the shareholders in general meeting.',
      '- **Nationalised bank and State Bank of India:** the bank itself. A nationalised bank acts through its Board, and chooses from a list of firms put together by the Comptroller and Auditor General and checked by the Reserve Bank.',
      '- **Regional rural bank:** the bank, with the approval of the Central Government.',
      '',
      'Apart from the regional rural banks, the **Reserve Bank must approve beforehand**, each year. Without its approval no auditor may be removed either.',
      '',
      'The Reserve Bank’s directions on statutory audit of commercial banks (July 2026) add:',
      '- total assets of **₹ 15,000 crore or more: at least two firms**, without common partners, who divide the work in writing beforehand;',
      '- a term of **three years** in a row, if the firm stays eligible, and then **six years** of rest, even after a shorter term;',
      '- the concurrent auditor of a bank should not be taken as its statutory auditor.',
      '',
      '**Who fixes the pay?** In a private-sector bank, the general meeting or whom it empowers. Since 1 August 2025, a nationalised bank and the State Bank fix it themselves. Older books still name the Reserve Bank.',
      '',
      '**Which reports?**',
      'The **main report** gives the opinion on the accounts. In a private-sector bank it goes to the shareholders, and covers the matters of section 143 of the Companies Act, 2013. CARO 2020 does not apply to a banking company. Section 30 of the Banking Regulation Act adds points of its own: was the information satisfactory, were the transactions within the powers of the bank, were the returns from the branches adequate, and does the profit and loss account show a true balance? The auditor of a nationalised bank reports to the **Central Government**: is the view true and fair, were the transactions within the powers of the bank, were the returns from the branches adequate?',
      '',
      'The **long form audit report** goes into detail: lending, bad loans, investments, unmatched entries, frauds, computer systems. It is meant for the Board, is placed before the audit committee, and a copy goes to the Reserve Bank. Branch auditors send theirs to the central auditors. It **never replaces** a qualification that belongs in the main report.',
      '',
      '**Signs of fraud** are brought at once to the senior management and, if necessary, to the audit committee of the Board.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Advances: follow the life of a loan**',
      '- **Sanction:** did a person with enough power approve it? Was one large loan split into small ones? Was the borrower’s business studied?',
      '- **Papers:** agreement, charge over the security, guarantee, insurance, valuation by an independent person.',
      '- **Payment:** was money paid out only after the terms were met?',
      '- **Use:** did the money go where it was meant to go?',
      '- **Watching:** stock statements, visits, yearly review, drawings within the **drawing power**.',
      '',
      'Drawing power is what the security allows today. From stock and debtors, take off what does not count (goods not paid for, unsaleable goods, old debts) and then the margin. The auditor looks at all large loans, all irregular ones, and those that went bad soon after they were given.',
      '',
      '**Then the class**',
      'The rules are those of your lesson on the accounts of banks. In short: a term loan is non-performing when interest or principal is overdue for **more than 90 days**, and an overdraft when it is out of order for 90 days. Then it is sub-standard, after twelve months doubtful, and in the end a loss. Three points are often missed:',
      '- The class goes **by borrower**: one bad loan pulls the others with it.',
      '- **Security does not make a loan perform.**',
      '- A payment on 30 March that goes back on 3 April, or that comes from a new loan, cures nothing.',
      '',
      'A steep fall of the security moves a loan down at once: below half of its last assessed value it is doubtful, and below 10% of the balance it is a loss.',
      '',
      '**What changes on 1 April 2027**',
      '- **Up to 31 March 2027** the provision goes by class, at fixed minimum rates: 15% on a secured sub-standard loan, 25%, 40% or 100% on the secured part of a doubtful loan, 100% on the part without security and on a loss.',
      '- **From 1 April 2027** it follows the **expected credit loss** in three stages. **Stage 1**, a sound loan: losses expected from failures in the next twelve months. **Stage 2**, the risk has clearly risen: losses over the whole life. **Stage 3**, the loan has gone bad: losses over the whole life. The Reserve Bank sets a floor for each stage and kind of loan.',
      '- **What stays:** the test of more than 90 days, the class by borrower, the upgrade only after all arrears are paid, and interest on a bad loan only when it is received.',
      '',
      '**Which rules will your paper use?**',
      '- **Look at the date of the accounts in the question.** The year to 31 March 2027 and earlier years follow the rates by class. All questions of this topic with a class or a rate do so, unless they say otherwise.',
      '- A year that begins on **1 April 2027 or later** follows the three stages. A question on it has to give the stage and the rates, or ask only for the idea.',
      '- In June and in December 2027, a question may still be about the year to 31 March 2027. Learn its rates, and be able to explain the three stages in words.',
      '- Before each term, an official notice says up to which date changes in the rules count for that term. For December 2026 it was 31 May 2026. Read the notice for your own term.',
      '- If the question gives no date, write one line at the start: “By the rates in force up to 31 March 2027”.',
      '',
      'For the auditor, the new model brings new work: are the data complete, are the assumptions of the model sound, did the bank move loans to stage 2 in time, and was the floor kept?',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'Worked example: one loan, two corrections',
    md: [
      'Chitra Dyeing Works owes Malhar Bank Ltd. ₹ 80,00,000, not counting interest of this year. The branch says: sub-standard, provision 15%, which is ₹ 12,00,000. It has also booked ₹ 6,00,000 of interest for the year as income, of which only ₹ 1,00,000 came in.',
      '',
      'The auditor finds that the loan has been **doubtful for eight months**, and that the machines would fetch ₹ 50,00,000.',
      '',
      '- **Interest:** on a bad loan only what was received counts. ₹ 6,00,000 − ₹ 1,00,000 = **₹ 5,00,000** has to be taken back.',
      '- **Provision needed:** the part without security, ₹ 30,00,000, at 100%; the secured part, ₹ 50,00,000 at 25% = ₹ 12,50,000. Together ₹ 42,50,000.',
      '- **Provision missing:** ₹ 42,50,000 − ₹ 12,00,000 = **₹ 30,50,000**.',
      '',
      'The profit before tax was too high by **₹ 35,50,000**. One wrong class in one file did this. So the auditor asks: was it a slip of this branch, or does the system count the days wrongly everywhere?',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Other items, and the point to watch',
      head: ['Item', 'What the auditor does', 'Point to watch'],
      rows: [
        ['Cash', 'Counts it, also without notice', 'Slips in place of notes; foreign notes at the closing rate'],
        ['Balance with the Reserve Bank', 'Gets the certificate and the reconciliation', 'Entries that stay open'],
        ['Balances with other banks', 'Confirms, reconciles, translates at the closing rate', 'Old open debits; income or charges not yet entered'],
        ['Money at call and short notice', 'Looks at approval and term', 'Up to 14 days only; lent and borrowed money are not set off'],
        ['Accounts between branches', 'Studies the ages of open entries', 'Net debits older than six months: provision of 100%, kind by kind'],
        ['Bills for collection', 'Looks at bills in hand, registers and later receipts', 'The customer is credited after the money has come in'],
        ['Deposits', 'Agrees lists with the ledger, works out interest', 'Interest built up by 31 March; deposits blown up for the year end'],
        ['Borrowings', 'Confirms with lenders, reads the agreements', 'In India and outside India are shown apart'],
        ['Contingent liabilities', 'Reads registers of guarantees and letters of credit, court papers', 'Completeness: they leave no trace in the balance sheet itself'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why is good security not good enough?**',
      'A neighbour borrows ₹ 10,000 from you and leaves a gold ring. For half a year you get neither money nor a word. Is it a good loan? You will not lose much, thanks to the ring. But the loan does not do what a loan should do: it does not bring money back.',
      '',
      'These are two questions. **Does it perform?** Look at the payments. **How much may be lost?** Look at the ring, and at what a jeweller would really pay for it.',
      '',
      'A bank that mixes up the two shows interest that nobody pays, and finds out the truth years later. Keep the two questions apart, and most cases in this topic solve themselves.',
    ].join('\n'),
  },
];

/** Figures of the worked example, checked in the tests. */
export const LOAN = { balance: 8_000_000, held: 1_200_000, charged: 600_000, received: 100_000, security: 5_000_000, missing: 3_050_000, effect: 3_550_000 };

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Maker and checker', 'One person enters a transaction, another approves it.', 'A clerk enters a transfer of ₹ 5 lakh, and an officer releases it.', 'Letting two people use one password.'),
  card('c1', 'Concurrent audit', 'An examination close to the time of the transactions, all through the year, by staff, retired staff or a firm.', 'Loans of Monday are looked at on Wednesday.', 'Taking it for a part of the statutory audit.'),
  card('c1', 'Weak spots in a bank’s books', 'Suspense accounts, unused accounts, old entries between branches, overrides by hand.', 'Suspense: ₹ 4 lakh, “to be cleared”, for ten months.', 'Passing them over since each amount is small.'),
  card('c2', 'Who approves the auditor of a bank?', 'The Reserve Bank, before the appointment, re-appointment or removal.', 'The general meeting votes after the approval has come.', 'Thinking that the approval replaces the vote of the shareholders.'),
  card('c2', 'Joint audit of a bank', 'At least two firms when total assets are ₹ 15,000 crore or more.', '₹ 14,000 crore: one firm is the minimum.', 'Letting the two firms share a partner.'),
  card('c2', 'Term and rest of a bank’s auditors', 'Three years in a row, then six years away from this bank.', 'Audits of 2024-25 to 2026-27: the firm may be back for 2033-34.', 'Using the periods of the Companies Act, five and ten years, for a bank.'),
  card('c2', 'Pay of the auditors of a nationalised bank', 'Fixed by the bank itself since 1 August 2025.', 'Before that, by the Reserve Bank in consultation with the Central Government.', 'Quoting the old rule.'),
  card('c3', 'Long form audit report', 'A detailed report on lending, controls and systems, for the Board, with a copy to the Reserve Bank.', 'It lists open entries between branches by age.', 'Hiding a qualification there and leaving the main report clean.'),
  card('c3', 'CARO 2020 and banks', 'The Order does not apply to a banking company.', 'The matters of section 143 of the Act still have to be reported.', 'Adding the CARO statement to a bank’s audit report.'),
  card('c3', 'What the Banking Regulation Act adds to the report', 'Information satisfactory? Transactions within the powers of the bank? Returns from branches adequate? True balance of the profit and loss account?', 'A private-sector bank: these points, and those of section 143 of the Companies Act.', 'Thinking that only nationalised banks are asked about their powers.'),
  card('c4', 'Five stages of a loan', 'Sanction, papers, payment, use, watching.', 'Paid on 5 May, charge signed on 28 July: wrong order.', 'Looking only at whether the papers are complete today.'),
  card('c4', 'Drawing power', 'Good stock that has been paid for and recent debtors, less the margins.', 'Stock ₹ 50 lakh net, margin 25%: ₹ 37.5 lakh.', 'Taking the limit in the sanction letter for the drawing power.'),
  card('c4', 'Splitting of loans', 'One large loan is cut into small ones to stay within an officer’s power.', 'Three loans of ₹ 40 lakh to one trader on one day.', 'Comparing each loan with the limit, not the total.'),
  card('c5', 'When does a term loan stop performing?', 'When interest or an instalment is overdue for more than 90 days.', '100 days late: non-performing, whatever the security.', 'Starting the count on the day the branch notices.'),
  card('c5', 'Class by borrower', 'If one loan is non-performing, all loans to this borrower are.', 'Overdraft out of order: the car loan paid on time goes with it.', 'Classing account by account.'),
  card('c5', 'Payment just before the year end', 'Ask where the money came from and whether it stayed.', '₹ 9 lakh in on 30 March, out on 3 April: no cure.', 'Taking any credit for a repayment.'),
  card('c6', 'Interest on a non-performing loan', 'Income only when received. What was booked and not received is taken back.', 'Charged ₹ 6 lakh, received ₹ 1 lakh: income ₹ 1 lakh.', 'Leaving out even the amount received.'),
  card('c6', 'Value of the security in a provision', 'What can really be got for it today.', 'Bought for ₹ 90 lakh, now worth ₹ 50 lakh: use ₹ 50 lakh.', 'Using the value in the loan application.'),
  card('c6', 'What changes on 1 April 2027?', 'The provision: expected credit loss in three stages, with floors, in place of rates by class. The test of 90 days, the class by borrower and the rule on interest stay.', 'Risk has clearly risen, but the loan still performs: stage 2, losses over its whole life.', 'Using the new model for accounts to 31 March 2027.'),
  card('c7', 'Old entries between branches', 'Net debits older than six months need a provision of 100%, kind by kind.', 'Drafts net debit ₹ 3 lakh, clearing net credit ₹ 2 lakh: provide ₹ 3 lakh.', 'Setting off one kind against another.'),
  card('c7', 'Bills for collection', 'The bank acts as an agent. The customer is credited when the money has come in.', 'Received on 20 March, paid by the buyer on 9 April: credit in April.', 'Showing them as bills bought.'),
  card('c7', 'Window dressing', 'Making the balance sheet look better for one day.', 'Loans and deposits go up together on 31 March and down on 2 April.', 'Looking only at the balances of 31 March.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'In a branch, the head cashier has had both keys of the strong room since the joint custodian went on leave three weeks ago. What is the weakness?',
    hints: ['What can one person now do alone?'],
    working: 'Two keys in two hands mean that nobody can reach the cash alone. With both keys in one hand, the head cashier can take cash and cover it up until the next count.',
    explanation: 'One person alone can now get at the cash.',
    choices: [
      ['The keys may wear out if one person uses both', 'Named something of no weight.', 'The danger is a person alone with the cash.'],
      'One person alone can now get at the cash',
      ['The joint custodian should not have been given leave', 'Attacked a good practice.', 'Leave is useful. Another officer should have taken over the key.', 'key'],
      ['The auditor should have kept the second key', 'Gave the auditor a task of the bank.', 'The auditor would then have to judge the auditor’s own duty.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A firm audited a private-sector bank for two years and was then not appointed for the third. When may it be appointed in this bank again?',
    hints: ['Does a short term shorten the rest?'],
    working: 'The rest of six years applies after a full term of three years and also after a part of it. Otherwise a bank could change its auditors to and fro.',
    explanation: 'After six years, as for a full term.',
    choices: [
      ['In the next year, to finish its third year', 'Let the firm pick up where it stopped.', 'Once it was not appointed, the time of rest begins.', 'key'],
      ['After four years, twice the time it served', 'Shortened the rest in proportion.', 'The rest does not depend on the years served.'],
      ['Never, as a firm may audit a bank only once', 'Made the rest endless.', 'After six years the firm may come back.'],
      'After six years, as for a full term',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'An advance of ₹ 60 lakh has been doubtful for two years. The security would fetch ₹ 35 lakh. The rates are 100% on the part without security and 40% on the secured part. The bank has provided ₹ 24 lakh, “40% of ₹ 60 lakh”. How much is missing?',
    hints: ['Split the balance first.'],
    working: 'Without security: ₹ 60 lakh − ₹ 35 lakh = ₹ 25 lakh, at 100%. Secured: ₹ 35 lakh × 40% = ₹ 14 lakh. Needed: ₹ 39 lakh. Held: ₹ 24 lakh. Missing: ₹ 15 lakh.',
    explanation: '₹ 39 lakh is needed and ₹ 24 lakh is there, so ₹ 15 lakh is missing.',
    choices: [
      ['Nothing', 'Accepted one rate on the whole balance.', 'The part without security needs 100%.', 'key'],
      ['₹ 1 lakh', 'Provided only for the part without security.', 'The secured part needs 40%.'],
      '₹ 15 lakh',
      ['₹ 39 lakh', 'Forgot the provision that is there.', '₹ 24 lakh has been provided already.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Why does the auditor of a bank give so much time to the register of guarantees, although guarantees do not appear among the liabilities?',
    hints: ['What would tell you that one of them is missing?'],
    working: 'A guarantee is a promise to pay if a customer fails. No money moves when it is given, so nothing in the books shows that one is missing. Only the register, the copies and the replies of customers and others do.',
    explanation: 'A missing guarantee leaves no gap in the books, yet the bank may have to pay.',
    choices: [
      'A missing guarantee leaves no gap in the books, yet the bank may have to pay',
      ['A guarantee is an asset of the bank, and assets are often overstated', 'Took a promise to pay for an asset.', 'The bank may have to pay under it.', 'key'],
      ['A guarantee has to be renewed by the auditor at the end of each year', 'Gave the auditor a decision of the bank.', 'The auditor examines and does not renew.'],
      ['A guarantee brings in more income than all the loans of a branch', 'Stated something that is not so as a rule.', 'The risk and not the fee is the reason.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A nationalised bank opened a chain of hotels, which its Act does not allow. The accounts show the hotels correctly. Does this concern the auditor’s report to the Central Government?',
    hints: ['A true and fair view is one of the questions. What else is asked?'],
    working: 'The auditor of a nationalised bank also states whether the transactions that came to notice were within the powers of the bank. The hotels were not. So this has to be reported, although the figures are right.',
    explanation: 'Yes. The report also says whether transactions were within the bank’s powers.',
    choices: [
      ['No, as the accounts give a true and fair view of the hotels', 'Saw only the question of figures.', 'The powers of the bank are a question of their own.', 'key'],
      'Yes, as the report also covers whether transactions were within its powers',
      ['No, as such matters belong to the shareholders of the hotels only', 'Looked at other people.', 'The bank’s own powers are the point.'],
      ['Yes, but only if the hotels made a loss during the year', 'Invented a condition.', 'An act beyond the powers is reported whether it paid or not.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const glossary = [
  { term: 'Statutory central auditors', definition: 'The firms that audit the accounts of a bank as a whole, where branches have auditors of their own.' },
  { term: 'Concurrent audit', definition: 'The examination of a bank’s transactions close to the time at which they take place.' },
  { term: 'Long form audit report', definition: 'A detailed report of a bank’s statutory auditors on its lending, controls and systems, beside the main report.' },
  { term: 'Joint custody', definition: 'Keeping cash or valuables so that two officers are needed to reach them.' },
  { term: 'Drawing power', definition: 'The amount that a borrower may draw at present, worked out from the security less margins.' },
  { term: 'Margin (on a loan)', definition: 'The share of the value of a security that the bank does not lend.' },
  { term: 'Non-performing asset', definition: 'A loan that no longer brings in interest and principal as agreed, by the tests of the Reserve Bank.' },
  { term: 'Expected credit loss', definition: 'The loss that a lender expects on average on a loan, worked out in advance. For commercial banks it decides the provision from 1 April 2027.' },
  { term: 'Upgradation', definition: 'Moving a non-performing loan back to standard after all arrears have been paid.' },
  { term: 'Money at call and short notice', definition: 'Money lent in the money market for up to 14 days.' },
  { term: 'Inter-branch account', definition: 'An account in which a bank records what its branches owe each other.' },
  { term: 'Window dressing', definition: 'Steps taken just before the year end to make a balance sheet look better than it is on other days.' },
  { term: 'Suspense account', definition: 'An account for entries whose right place is not yet known.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M8',
    unitTitle: 'Auditing of different types of undertakings',
    title: 'Audit of banks',
    summary: 'The control system of a bank and its four kinds of audit, the approval of its auditors by the Reserve Bank, the main and the long form report, the examination of loans, their class, interest and provisions, and the balances with banks, branches and customers.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: theoryLadder(T, {
    lesson: 'Lesson: auditing a house full of money',
    cards: 'Cards: auditors, loans, balances',
    know: ['Controls, auditors and heads', ['tf-control-in-a-bank', 'which-audit-is-it', 'true-of-the-appointment', 'where-does-it-stand'], [1]],
    practise: ['Loans and their papers', ['match-paper-and-question', 'true-of-bad-loans', 'class-of-the-advance']],
    guided: ['Through a loan file', ['fault-in-a-loan-file', 'class-of-the-advance', 'interest-the-accounts-may-show']],
    medium: ['Firms, reports and evidence', ['how-many-firms-and-may-this-one-return', 'true-of-the-reports', 'match-balance-and-evidence'], [2, 4]],
    more: ['Interest and open entries', ['interest-the-accounts-may-show', 'provision-on-entries-between-branches', 'match-balance-and-evidence']],
    complexWritten: [3, 5],
  }),
  glossary,
});
