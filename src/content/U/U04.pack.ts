/**
 * U04 Audit risk, internal control and internal check: the topic pack, a theory topic with a little arithmetic on
 * the risk model. What the auditor can change, what controls can do, and how work is divided so that it checks itself.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './U01.kit';

const T = 'U04';

const concepts: Concept[] = [
  { id: 'c1', title: 'Audit risk and its three parts', oneLiner: 'Inherent and control risk lie with the client. Only detection risk is in the auditor’s hands.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The risk model in figures', oneLiner: 'Audit risk = inherent risk × control risk × detection risk.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Internal control and its parts', oneLiner: 'Environment, risk assessment, information, control activities, monitoring.', links: ['c4', 'c6'] },
  { id: 'c4', title: 'Limits of internal control', oneLiner: 'Collusion, override, human error, cost, and controls that have gone out of date.', links: ['c3', 'c1'] },
  { id: 'c5', title: 'How the auditor judges controls', oneLiner: 'Narrative, check list, questionnaire, flow chart; then tests; then a report on weak points.', links: ['c3', 'c2'] },
  { id: 'c6', title: 'Internal check', oneLiner: 'Work is divided so that each person’s work is checked by another in the normal course.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Check, control and audit side by side', oneLiner: 'A way to share work, the whole system, and a review of the system.', links: ['c6', 'c3'] },
];

/** The worked example: risks in per cent. */
export const RISKS = { accept: 4, inherent: 80, controlPlanned: 25, detectionPlanned: 20, controlFound: 50, detectionFound: 10 };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which part of audit risk can the auditor of Kosi Mills Ltd. change by the choice of tests?',
    hints: ['Which of the parts would exist without any audit?'],
    working: 'Inherent risk lies in the items and control risk in the client’s controls. Both are there with or without an audit. Detection risk is the risk that the auditor’s own tests miss a misstatement.',
    explanation: 'Detection risk depends on the kind, the time and the extent of the auditor’s tests.',
    choices: [
      ['Inherent risk', 'Named a part that lies in the items themselves.', 'The auditor can assess it, but not change it.', 'key'],
      ['Control risk', 'Named a part that lies with the client.', 'The management runs the controls.'],
      'Detection risk',
      ['All of the three parts', 'Gave the auditor too much power.', 'Two of the three lie with the client.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'At Kosi Mills Ltd. one person receives cheques, writes the cash book and makes the bank reconciliation. Which single change helps most?',
    hints: ['Which of these tasks is a check on the other two?'],
    working: 'The reconciliation is meant to show errors and theft in the cash book. If the same person makes it, it shows nothing. Giving it to another person makes it a real check.',
    explanation: 'Give the bank reconciliation to another person.',
    choices: [
      ['Make the bank reconciliation twice a month', 'Asked the same person to do more.', 'The check still lies with the person to be checked.', 'key'],
      ['Write the cash book by computer', 'Changed the tool and not the duties.', 'A false entry can be typed too.'],
      ['Bank the cheques in another bank', 'Changed something that plays no part.', 'The duties stay in one hand.'],
      'Give the bank reconciliation to another person',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three sieves**',
      'Think of misstatements as grains of sand. **Inherent risk** is how much sand there is at the start. The first sieve is the client’s **control**: some grains fall through, and that is the **control risk**. The second sieve is the auditor’s own testing. What falls through here is the **detection risk**. What reaches the bottom is a wrong figure in accounts that carry a clean report. The chance of this is the **audit risk**.',
      '',
      '- **Inherent risk**: high for cash, gems, estimates and complex contracts, before any control is considered.',
      '- **Control risk**: high where duties are not divided or checks are not made.',
      '- **Detection risk**: high where samples are small, tests are weak or staff are careless.',
      '',
      'The first two are the client’s. Together they make the **risk of material misstatement**. The auditor finds and assesses them, but cannot change them. The auditor **can** change the third: by the kind, the time and the extent of the tests. So if the first two are high, the third must be made low, and that means **more work**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the sieve gets a hole',
    md: [
      'For sales, the auditor of Kosi Mills Ltd. can accept an audit risk of 4%. Inherent risk is 80%. The controls look good, so control risk is planned at 25%.',
      '',
      '**Plan.** Risk of material misstatement = 80% × 25% = 20%. Detection risk = 4% ÷ 20% = **20%**.',
      '',
      '**Finding.** Tests in August show that approvals are often missing. Control risk is now 50%. Risk of material misstatement = 80% × 50% = 40%. Detection risk = 4% ÷ 40% = **10%**.',
      '',
      'The detection risk must be halved. The auditor takes a larger sample, tests nearer to the year end and writes to more customers. The figures are judgements and not measurements. Many auditors use the words high, medium and low in their place. The logic is the same.',
    ].join('\n'),
    table: { caption: 'The two plans', head: ['Risk', 'First plan', 'After the tests'], rows: [['Inherent risk', '80%', '80%'], ['Control risk', '25%', '50%'], ['Detection risk that can be accepted', '20%', '10%'], ['Audit risk', '4%', '4%']] },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Internal control**',
      'Internal control is the **whole system** that the management sets up to have orderly work, safe assets, obeyed laws and reliable accounts. It has five parts:',
      '1. **Control environment**: honesty, skill and clear duties, starting at the top.',
      '2. **Risk assessment**: what could go wrong, and what is to be done about it?',
      '3. **Information system**: how transactions are recorded and duties made known.',
      '4. **Control activities**: approvals, locks, counts, comparisons, divided duties.',
      '5. **Monitoring**: do the controls still work?',
      '',
      'A control may **prevent** an error (a password), **detect** it (a bank reconciliation) or **correct** it (data restored from a copy).',
      '',
      '**Limits.** No system is perfect. People act together (**collusion**), a manager sets the rule aside (**override**), people make **mistakes**, some controls would **cost** more than they save, and old controls may not fit **new** ways of working. So controls give reasonable assurance and not certainty.',
      '',
      '**What the auditor does.** The auditor records the system (narrative, check list, questionnaire or flow chart), tests whether the controls work, and then fixes the other tests. Good controls allow fewer. Weak ones call for more, and serious weaknesses are reported in writing to the board (SA 265).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Internal check: duties that lie in different hands',
      head: ['Area', 'Keep apart', 'What could happen otherwise'],
      rows: [
        ['Cash receipts', 'Opening the post, cash book, customers’ accounts', 'A receipt is kept back and hidden in the ledger'],
        ['Cash payments', 'Approving, signing the cheque, bank reconciliation', 'A false payment that nobody notices'],
        ['Wages', 'Time records, pay sheet, handing out the pay', 'Wages drawn for workers who do not exist'],
        ['Purchases', 'Ordering, receiving, checking the invoice, paying', 'Payment for goods that never came'],
        ['Sales on credit', 'Taking orders, granting credit, sending goods, billing', 'Goods sent to customers who will not pay'],
        ['Stock', 'Holding the goods, keeping the stock ledger', 'Goods taken and written off as lost'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Three ideas that are often mixed up',
      head: ['Point', 'Internal check', 'Internal control', 'Internal audit'],
      rows: [
        ['What it is', 'A way to divide daily work', 'The whole system', 'A review of the system'],
        ['Time', 'While the work is done', 'All the time', 'Afterwards, through the year'],
        ['Staff', 'The usual staff', 'Everybody, led by the management', 'Separate people'],
        ['Main use', 'Stops errors as they arise', 'Orderly work, safe assets, reliable accounts', 'Finds weak points and suggests better ways'],
        ['Relation', 'A part of internal control', 'Contains the other two', 'A part that looks at all other parts'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**A theft that needs one pair of hands**',
      'A cashier who takes the money and also writes the customers’ accounts can keep ₹ 5,000 paid by Asha. When Bala pays ₹ 5,000, it is entered for Asha. Carl’s money is then entered for Bala, and so on. Each customer’s account is wrong for a few days only. This is called **teeming and lading**, or lapping.',
      '',
      'The same person can also hide a theft by writing the debt off as bad, or by entering a discount that was never given. **Signs**: receipts entered later than they were banked, many small part payments, and a cashier who never takes leave. **Remedy**: one person opens the post and lists the receipts, another banks them, a third keeps the accounts, and statements are sent to customers by somebody else.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why divide work that one person could do faster?**',
      'One person who orders, receives and pays is quick. But nobody would ever learn of a mistake, or of a theft. If three people do it, each sees the paper of the one before. An honest mistake is noticed on the same day. A thief would need two helpers, and each helper is a person who may talk.',
      '',
      'Good internal check costs little, because the same work is done by the same number of people. Only its **order** is different. Two habits complete it: people **change posts** from time to time, and everybody **takes leave**. A fraud that needs its author every day does not survive a holiday.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Audit risk', 'The risk of an unsuitable opinion, such as a clean one, when the accounts are materially misstated.', 'False sales are missed, and the report is clean.', 'Taking it for the risk that the client loses money.'),
  card('c1', 'Inherent risk', 'The chance of a material misstatement in an item before any control is considered.', 'High for gems, cash and estimates.', 'Lowering it because the client’s controls are good.'),
  card('c1', 'Control risk', 'The chance that the client’s controls neither prevent nor find a material misstatement in time.', 'No bank reconciliation since June.', 'Thinking that the auditor can lower it by more tests.'),
  card('c1', 'Detection risk', 'The chance that the auditor’s procedures miss a material misstatement. The only part that the auditor can change.', 'A larger sample lowers it.', 'Reading a low detection risk as “less work”.'),
  card('c2', 'The risk model', 'Audit risk = inherent risk × control risk × detection risk.', '80% × 25% × 20% = 4%.', 'Adding the risks, or taking their average.'),
  card('c2', 'Finding the detection risk', 'Audit risk ÷ (inherent risk × control risk).', '4% ÷ (80% × 50%) = 10%.', 'Dividing by only one of the two risks.'),
  card('c3', 'Five parts of internal control', 'Control environment, risk assessment, information system, control activities, monitoring.', 'Tone at the top, a list of threats, the ledger system, approvals, internal audit.', 'Thinking of approvals and signatures only.'),
  card('c3', 'Preventive, detective, corrective', 'Stops it before; finds it after; puts it right.', 'Password; bank reconciliation; restoring data from a copy.', 'Calling a reconciliation preventive.'),
  card('c4', 'Limits of internal control', 'Collusion, override by management, human error, cost, and changes that leave a control out of date.', 'Two people who sign share a false payment.', 'Thinking that good controls make accounts certain.'),
  card('c4', 'Override', 'Someone in charge sets a control aside.', 'A director has sales entered without papers.', 'Relying on good controls for entries made at the top.'),
  card('c5', 'Four tools for recording controls', 'Narrative record, check list, internal control questionnaire, flow chart.', 'A flow chart shows a copy that goes nowhere.', 'Taking a check list (instructions) for a questionnaire (questions).'),
  card('c5', 'What follows from weak controls?', 'More substantive tests, and a written report of serious weaknesses to the board.', 'Approvals are missing, so more payments are tested.', 'Reporting the weakness and leaving the tests as they were.'),
  card('c6', 'Internal check', 'Daily work is divided so that one person’s work is checked by another, and nobody handles a transaction alone.', 'One bills, one takes the money, one gives out the goods.', 'Taking it for a check at the year end.'),
  card('c6', 'Four duties to keep apart', 'Approving, holding the asset, recording it, and checking the record.', 'The cashier does not write the customers’ accounts.', 'Dividing the work, but letting people check their own records.'),
  card('c6', 'Teeming and lading (lapping)', 'A stolen receipt is covered with the money of the next customer, and so on.', 'Asha’s payment is kept, and Bala’s is entered for Asha.', 'Taking late entries for mere slowness.'),
  card('c6', 'Rotation and leave', 'Changing posts and taking leave bring hidden things to light.', 'An accountant who has refused leave for six years is a warning sign.', 'Seeing it as loyalty and nothing else.'),
  card('c7', 'Internal check or internal audit?', 'Check: part of the daily work, by the usual staff. Audit: a separate review afterwards.', 'A second clerk checks the prices; a department tests the branches.', 'Letting internal auditors do daily bookkeeping.'),
  card('c7', 'Control, the widest idea', 'Internal control is the whole system. Internal check and internal audit are parts of it.', 'Policies, approvals, reviews and the tone at the top.', 'Using control and check for the same thing.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The gatekeeper and the storekeeper of a mill divide the money from cloth that leaves at night. Each had to check the other. Which limit of internal control is this?',
    hints: ['How many people act?'],
    working: 'The control rests on each watching the other. When both act together, it fails. This is collusion.',
    explanation: 'Collusion, as two people who should check each other act together.',
    choices: [
      ['Override by management', 'Looked for somebody at the top.', 'Neither of the two is in charge of the rules.', 'key'],
      'Collusion of two people',
      ['Human error by tired staff', 'Took a plan for a slip.', 'They act on purpose.'],
      ['Cost of the control', 'Named a limit that plays no part.', 'The control was in place.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Inherent risk is 100%, control risk 50% and the acceptable audit risk 5%. The auditor plans tests that leave a detection risk of 20%. Is this enough?',
    conventions: ['Audit risk = inherent risk × control risk × detection risk.'],
    hints: ['Work out the audit risk that this plan leaves.'],
    working: '100% × 50% × 20% = 10%, which is above 5%. The detection risk that can be accepted is 5% ÷ 50% = 10%. The tests have to be strengthened.',
    explanation: 'The plan leaves 10%, so the detection risk has to come down to 10%.',
    choices: [
      ['Yes, since 20% is far below 50%', 'Compared two parts with each other.', 'What counts is their product.', 'key'],
      ['Yes, since the plan leaves an audit risk of 5%', 'Worked out the product wrongly.', '100% × 50% × 20% is 10%.'],
      ['No, the detection risk may be at most 2.5%', 'Multiplied 5% by 50%.', 'The audit risk is divided by the risk of misstatement.'],
      'No, the detection risk may be at most 10%',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A questionnaire filled in by a client’s staff has only “yes” answers. The auditor then looks at 30 payments and finds nine without approval. What should follow?',
    hints: ['Which is worth more: what was said or what was seen?', 'Which risk goes up?'],
    working: 'Nine of 30 show that the control does not work, whatever the form says. Control risk is high. So detection risk must be lowered by more tests of payments. The weakness is serious and has to be reported in writing.',
    explanation: 'Control risk is set high, more payments are tested, and the board is told in writing.',
    choices: [
      ['The answers stand, since they were given in writing by several people', 'Set words above facts.', 'The test shows that the rule is not followed.', 'key'],
      ['Control risk is set high, and fewer payments are tested, to save time', 'Drew the wrong conclusion for the tests.', 'A higher control risk calls for more tests.'],
      'Control risk is set high, more payments are tested, and the board is told',
      ['The 21 good payments are taken as the sample, and the nine are left out', 'Removed what does not fit.', 'The nine are the finding.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company makes its internal auditor approve every payment, “so that errors are stopped at once”. What is the main objection?',
    hints: ['Who will review the approvals later?'],
    working: 'Approving payments is a control activity, part of the daily work. If the internal auditor does it, the auditor later reviews work done by the same person. The review loses its independence.',
    explanation: 'The internal auditor would have to review decisions taken by the same person.',
    choices: [
      'The internal auditor would later review decisions taken by the same person',
      ['Payments need no approval at all in a company with an internal auditor', 'Dropped a control.', 'Internal audit does not replace approvals.', 'key'],
      ['Only the statutory auditor may approve the payments of a company', 'Gave a daily task to the outsider.', 'Payments are approved by the management.'],
      ['Errors should be stopped once a year, and not at once', 'Turned the use of a preventive control round.', 'It is good to stop errors early, but by other people.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Which arrangement is an example of internal check?',
    hints: ['Look for a check inside the daily work.'],
    working: 'Under internal check, the daily work is shared so that the work of one person is seen by another. The store signs for goods ordered by the buyer, and the accounts office compares both papers with the invoice.',
    explanation: 'The accounts office compares order, receipt and invoice, which come from different people.',
    choices: [
      ['An outside firm gives an opinion on the accounts of the year', 'Named the statutory audit.', 'It takes place after the year has ended.', 'key'],
      ['A separate department reviews the branches twice a year', 'Named internal audit.', 'It is no part of the daily work.'],
      'The accounts office compares order, receipt note and invoice before it pays',
      ['The owner trusts one able clerk with all purchases and payments', 'Chose the opposite.', 'One person handles everything.'],
    ],
  },
];

const glossary = [
  { term: 'Audit risk', definition: 'The risk that the auditor gives an unsuitable opinion on materially misstated accounts.' },
  { term: 'Inherent risk', definition: 'The likelihood of a material misstatement before controls are considered.' },
  { term: 'Control risk', definition: 'The risk that the client’s controls do not prevent, or find and correct in time, a material misstatement.' },
  { term: 'Detection risk', definition: 'The risk that the auditor’s procedures do not find a material misstatement that exists.' },
  { term: 'Risk of material misstatement', definition: 'Inherent risk and control risk taken together.' },
  { term: 'Internal control', definition: 'The whole system by which the management pursues orderly work, safe assets, compliance and reliable accounts.' },
  { term: 'Control environment', definition: 'The attitudes, values and structure at the top, on which all other controls rest.' },
  { term: 'Collusion', definition: 'Secret acting together of people who should check each other.' },
  { term: 'Management override', definition: 'The setting aside of a control by those in charge.' },
  { term: 'Internal check', definition: 'A division of daily work under which the work of one person is checked by another.' },
  { term: 'Segregation of duties', definition: 'Placing approval, custody, recording and checking with different people.' },
  { term: 'Internal control questionnaire', definition: 'A set of questions on controls whose answers point to strong and weak places.' },
  { term: 'Flow chart', definition: 'A drawing in symbols that shows the path of papers and duties.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M6',
    unitTitle: 'Basic concepts of auditing',
    title: 'Audit risk, internal control and internal check',
    summary: 'Inherent, control and detection risk and the model that joins them, the parts and limits of internal control, how the auditor judges controls, and how work is divided so that it checks itself.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten: writtenOf(T, written),
  ladder: theoryLadder(T, {
    lesson: 'Lesson: three sieves',
    cards: 'Cards: risks, controls, duties',
    know: ['Name the risk and the control', ['which-risk', 'true-of-audit-risk', 'which-part-of-control'], [1]],
    practise: ['Limits, checks and audits', ['which-limit-of-control', 'check-control-or-audit', 'tf-internal-check']],
    guided: ['Duties and controls at work', ['duties-to-keep-apart', 'prevent-find-or-correct', 'what-can-the-auditor-change'], [5]],
    medium: ['The risk model in figures', ['detection-risk-to-accept', 'audit-risk-from-its-parts', 'what-can-the-auditor-change'], [2]],
    more: ['Judging the client’s system', ['which-tool', 'match-check-control-audit', 'duties-to-keep-apart']],
    complexWritten: [3, 4],
  }),
  glossary,
});
