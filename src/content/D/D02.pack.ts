/**
 * D02 Doubting data, and using it ethically: the topic pack, a theory topic. Professional scepticism, five ways in which
 * figures mislead, false alarms and the price of doubt, five principles of data ethics, safeguards for privacy, and who
 * is who under the Digital Personal Data Protection Act, 2023 (position of December 2026).
 */
import { toDecimals } from '@/engine/math/round';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'D02';

const concepts: Concept[] = [
  { id: 'c1', title: 'Professional scepticism', oneLiner: 'A questioning mind that lets evidence decide, for good news as well as bad.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'How figures mislead', oneLiner: 'Wrong cases, few cases, averages, changed measures, and links taken for causes.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'False alarms and misses', oneLiner: 'When frauds are rare, most flags may be honest cases, even with a good program.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The price of doubt', oneLiner: 'Checks cost time and goodwill. Put them where a miss would hurt most.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Five principles of data ethics', oneLiner: 'Ownership, transparency, privacy, intention and outcomes.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Guarding privacy', oneLiner: 'Take less, hide who it is, lock it, limit who reads it, and keep a copy.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'The data protection Act', oneLiner: 'Whose data are they, who decides on their use, and who works to order?', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Kaveri Bank: one month of payments run through a program that looks for fraud. */
export const RUN = { all: 20_000, bad: 100, caught: 90, wrong: 2, saved: 12_000, check: 400 };
export const hits = (RUN.bad * RUN.caught) / 100;
export const falseFlags = ((RUN.all - RUN.bad) * RUN.wrong) / 100;
export const flags = hits + falseFlags;
export const share = (hits / flags) * 100;
export const gain = hits * RUN.saved - flags * RUN.check;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Kaveri Bank makes its rule stricter. The program now flags 95 of the 100 frauds, and 4% of the honest payments. What happens to the share of flags that are really fraud?',
    hints: ['Work out the new number of false alarms.'],
    working: 'False alarms: 19,900 × 4% = 796. Flags: 95 + 796 = 891. Share: 95 ÷ 891 = 10.7%, against 18.4% before.',
    explanation: 'It falls to about 11%. Five more frauds are caught, at the price of 398 more false alarms.',
    choices: [
      ['It rises to 95%', 'Took the share of frauds caught for the share of flags that are right.', 'The two are measured on different groups.', 'key'],
      'It falls to about 11%',
      ['It stays at about 18%', 'Took no notice of the false alarms.', 'They have doubled, while the frauds caught have hardly risen.'],
      ['It rises to about 23%', 'Added the five more frauds to the old 18%.', 'A stricter rule also flags more honest payments, and these pull the share down.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'Kaveri Bank wants to sell a list of customers who travel often to an airline. Customers were told that their data are used “to run your account and keep it safe”. What does data ethics ask for?',
    hints: ['For which use was permission given?'],
    working: 'Selling the list is a new use. The customers agreed only to the running and safety of their accounts.',
    explanation: 'The customers must be asked first, in clear words, whether they agree to this new use.',
    choices: [
      ['Nothing, since the data are already held by the bank', 'Took holding the data for owning them.', 'The bank holds them for the customers’ purpose.', 'key'],
      ['A lower price for the list, to be fair', 'Took a price for permission.', 'The amount does not matter to people who never agreed.'],
      ['A strong password on the list', 'Answered with security.', 'A well-locked list can still be used wrongly.'],
      'The customers’ agreement to this new use',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A questioning mind**',
      '**Professional scepticism** is not distrust. It means that evidence is asked for before a figure is accepted. A sceptic asks:',
      '- Where do the data come from, and who gathered them?',
      '- Is anything missing? Is the result too good to be true?',
      '- What else could give the same figures?',
      '- What would show that I am wrong?',
      '',
      'Good news needs the same care as bad news. An odd figure is a **red flag**: a reason to look, not a proof. And doubt must end in work: a check, a second source, or a question to the right person.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Five ways in which figures mislead',
      head: ['Trap', 'Example', 'Ask'],
      rows: [
        ['The cases do not stand for the whole', 'Loan rules judged only by loans that were granted', 'Who is missing?'],
        ['A link is taken for a cause', 'Ice cream sales and power bills rise together', 'Does a third thing move both?'],
        ['An average hides differences', '“3 days” for delivery: 1 in cities, 11 in the hills', 'How far apart are the groups?'],
        ['Too few cases', 'Two customers like the new pack', 'Could this be chance?'],
        ['The measure has changed', '“Active user” now means something else', 'Do both figures count the same thing?'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: most of the flags are honest',
    md: [
      `Kaveri Bank runs a program over ${n(RUN.all)} payments, of which ${RUN.bad} are frauds. The program flags ${RUN.caught}% of the frauds. It also flags ${RUN.wrong}% of the honest payments by mistake.`,
      '',
      `**Frauds flagged:** ${RUN.bad} × ${RUN.caught}% = ${hits}. **Honest payments flagged:** ${n(RUN.all - RUN.bad)} × ${RUN.wrong}% = ${falseFlags}. **All flags:** ${flags}.`,
      '',
      `Only ${hits} ÷ ${flags} = **${toDecimals(share, 1)}%** of the flags are frauds. The program is good, but honest payments are so many that 2% of them outnumber the frauds.`,
      '',
      `**Is the work worth it?** Each fraud found saves ${r(RUN.saved)}, and each flag costs ${r(RUN.check)} to look into. ${hits} × ${r(RUN.saved)} − ${flags} × ${r(RUN.check)} = ${r(hits * RUN.saved)} − ${r(flags * RUN.check)} = **${r(gain)}**. Yes: false alarms are a price, not a reason to stop.`,
    ].join('\n'),
    table: {
      caption: 'What became of the payments',
      head: ['', 'Flagged', 'Not flagged', 'Total'],
      rows: [
        ['Fraud', `${hits} (true positives)`, `${RUN.bad - hits} (false negatives)`, n(RUN.bad)],
        ['Honest', `${falseFlags} (false positives)`, `${n(RUN.all - RUN.bad - falseFlags)} (true negatives)`, n(RUN.all - RUN.bad)],
        ['Total', n(flags), n(RUN.all - flags), n(RUN.all)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The price of doubt**',
      'Every check takes hours and fees, and honest clients do not like to be suspected. A **stricter** rule catches more frauds and troubles more honest people. A **looser** rule does the opposite. So the depth of a check follows the risk: where a miss would cost much, more false alarms are worth bearing. What became of earlier flags helps to set a better rule.',
      '',
      '**Five principles of data ethics**',
      '- **Ownership.** Personal data belong to the person. Ask before you collect them.',
      '- **Transparency.** Say what is collected, how, why and for how long, in plain words.',
      '- **Privacy.** Permission to store is not permission to publish. Keep others out.',
      '- **Intention.** Do not aim to harm or to profit from weakness. Take only what is needed.',
      '- **Outcomes.** A well-meant analysis can still hurt one group. This is called **disparate impact**. Look for it, and put it right.',
      '',
      'Publishing yearly accounts, as companies must, does not make the rest of a firm’s data public.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Guarding privacy**',
      '- **Collect less**: what is not held cannot leak.',
      '- **De-identify**: take out or replace what points to a person. Names alone are not enough, since post, age and PIN code together may name one person.',
      '- **Encrypt**: a stolen disk cannot be read without the key.',
      '- **Limit access** by duty, and ask for **two-factor authentication**: a password and a second proof.',
      '- **Back up**: this brings data back, but keeps nobody out.',
      '- **Delete** data when the purpose is over and no law asks for them to be kept.',
      '- **Report a leak** at once, so that people can protect themselves.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The law in India**',
      'The **Digital Personal Data Protection Act, 2023** protects data about individuals, held in digital form. Its main terms are:',
      '- **Data Principal**: the individual to whom the data relate. For a child, this includes the parents or the lawful guardian, and for a person with disability the lawful guardian who acts for that person.',
      '- **Data Fiduciary**: the one who decides why and how the data are processed.',
      '- **Data Processor**: one who processes them on behalf of a Data Fiduciary.',
      '- **Consent Manager**: a body registered with the Data Protection Board, through which people give, review and withdraw consent in one place.',
      '',
      'The Act comes into force in stages, and this is the position in December 2026. The definitions and the provisions that set up the Board apply since November 2025, and those on registering Consent Managers since November 2026. The main duties and rights begin in **May 2027**:',
      '- A **Data Fiduciary** must give notice, obtain consent, keep the data secure and report a breach.',
      '- A **Data Principal** may ask what is held, have it corrected or erased, complain, and name somebody to act after death or incapacity.',
      '',
      'Under these provisions personal data may be processed with consent, or for certain legitimate uses that the Act lists. So consent is the main ground, but not the only one.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why is more data no cure for doubt?**',
      'With more records there are more chances to learn. There are also more odd entries that mean nothing, because unusual things happen now and then among honest cases too. A list of 5,000 flags is not evidence of 5,000 frauds.',
      '',
      'So keep a balance. A firm that checks everything drowns in cost, and a firm that checks nothing wastes its data. The sceptic ranks the flags by risk, looks at the worst, and learns from the result.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Professional scepticism', 'A questioning mind that asks for evidence before it accepts a figure, and does not decide beforehand.', '“No breakage in a glass store all year? How is it recorded?”', 'Taking it to mean distrust of everybody.'),
  card('c1', 'Red flag', 'A sign that something may be wrong. It is a reason to look, not a proof.', 'Bills of one supplier doubled in March.', 'Accusing people on the strength of a signal.'),
  card('c1', 'Should good news be questioned?', 'Yes, with the same care as bad news. Mistakes hide in results that everybody likes.', 'A forecast of ₹ 40 lakh for a new shop.', 'Checking only what is unwelcome.'),
  card('c2', 'Correlation and cause', 'Two things that move together need not be cause and effect. A third may move both.', 'Hot weather raises ice cream sales and power bills.', 'Closing bank branches to reduce theft.'),
  card('c2', 'Cases that do not stand for the whole', 'If some cases can never enter the data, conclusions hold only for those that did.', 'Failed firms are missing from a study of old firms.', 'Thinking that a large sample cures this.'),
  card('c2', 'What can an average hide?', 'Groups that are far apart, and changes in who belongs to the group.', 'Delivery in 3 days: 1 in cities, 11 in the hills.', 'Reading an average as if it held for everybody.'),
  card('c3', 'False positive and false negative', 'False positive: flagged, but in order. False negative: wrong, but not flagged.', 'An honest payment stopped; a forged bill let through.', 'Mixing up the two.'),
  card('c3', 'Why are most flags often honest cases?', 'Frauds are rare, so even a small rate of mistakes on the many honest cases gives a long list.', '90 frauds and 398 honest payments among 488 flags.', 'Reading “finds 90% of frauds” as “90% of flags are frauds”.'),
  card('c4', 'What does doubt cost?', 'Time, fees and the goodwill of honest clients.', '₹ 400 for each flag that is looked into.', 'Checking everything to the same depth.'),
  card('c4', 'Stricter or looser rule?', 'Stricter: more frauds caught, more false alarms. Looser: the reverse. The cost of a miss decides.', 'Aircraft parts call for a strict rule.', 'Expecting a rule that improves both at no cost.'),
  card('c5', 'Five principles of data ethics', 'Ownership, transparency, privacy, intention, outcomes.', 'Ask; explain; protect; mean well; check the effect.', 'Stopping at the law. Ethics may ask for more.'),
  card('c5', 'Ownership or transparency?', 'Ownership: was permission asked? Transparency: were the use and the method made plain?', 'Numbers copied without asking; data sold without saying so.', 'Thinking that a permission covers uses that were never named.'),
  card('c5', 'Disparate impact', 'Harm to one group from an analysis that was not meant to harm.', 'A hiring tool that learned from old choices turns down women.', 'Judging by intention alone.'),
  card('c6', 'De-identification', 'Taking out or replacing what points to a person, so that groups can be studied.', 'Numbers for names, years for birth dates.', 'Thinking that removing names is always enough.'),
  card('c6', 'Encryption and access rights', 'Encryption makes data unreadable without a key. Access rights let each person open only what the work needs.', 'A scrambled disk; kitchen staff see the diet list only.', 'Relying on one safeguard.'),
  card('c7', 'Data Principal, Data Fiduciary, Data Processor', 'The individual the data relate to; the one who decides why and how they are processed; one who processes on the Fiduciary’s behalf.', 'Employee; employer; payroll agency.', 'Calling the agency the Fiduciary because it holds the file.'),
  card('c7', 'Rights of a Data Principal', 'To know what is held and how it is used, to have it corrected or erased, to have complaints dealt with, and to name somebody to act after death or incapacity.', 'A customer asks a shop to erase an old address.', 'Thinking that they apply already. They begin in May 2027.'),
  card('c7', 'Is the data protection Act fully in force?', 'In December 2026 not yet. It comes in stages, and the main duties and rights begin in May 2027.', 'Definitions and Board: since November 2025.', 'Quoting all its duties as if they applied already.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which remark shows professional scepticism?',
    hints: ['Which one asks for evidence?'],
    working: 'The sceptic neither accepts nor condemns. The remark that asks to see the basis of the figure does this.',
    explanation: 'It asks for the evidence behind the figure and does not decide beforehand.',
    choices: [
      ['“The figure must be false, as all sales heads exaggerate.”', 'Took scepticism for distrust.', 'This decides before looking.', 'key'],
      ['“The figure must be right, as it comes from the system.”', 'Trusted the machine.', 'A system can add up wrong entries.'],
      '“How was the figure reached, and can I see the orders?”',
      ['“The figure is not my business.”', 'Turned away from the question.', 'The reader has to rely on the figure and should look into it.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A dealer rewards the salesperson with the best month. For three years the winner has nearly always sold less in the month after the prize. The dealer concludes that prizes make people lazy. What is the best objection?',
    hints: ['Why was the winner picked just then?'],
    working: 'The prize goes to an unusually good month, which is partly luck. The next month is likely to be nearer to the usual, prize or no prize.',
    explanation: 'An unusually good month is likely to be followed by a more usual one, whether there is a prize or not.',
    choices: [
      ['Three years are too short to say anything', 'Asked for more of the same evidence.', 'Thirty years would show the same fall, for the same reason.', 'key'],
      'A best month is partly luck, so the next is likely to be lower in any case',
      ['The prize should be larger, so that the effort lasts', 'Accepted that the prize is the cause.', 'That is just what has not been shown.'],
      ['Sales cannot be compared between months', 'Went too far.', 'They can be compared, if chance is kept in mind.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A maker of brake parts and a maker of paper cups both use a program that flags faulty pieces. Who should accept more false alarms, and why?',
    hints: ['What happens when a faulty piece slips through?'],
    working: 'A faulty brake part may cost a life. A faulty cup costs a few rupees. The dearer the miss, the more needless checks are worth bearing.',
    explanation: 'The maker of brake parts, since a fault that slips through does far more harm.',
    choices: [
      ['The maker of cups, as cups are cheap to check', 'Looked at the cost of the check only.', 'The harm of a miss counts as well, and with cups it is slight.', 'key'],
      ['Both alike, as they use the same program', 'Went by the tool.', 'The right rule depends on what a miss costs.'],
      ['Neither, as a good program gives no false alarms', 'Expected a perfect program.', 'A rule that never troubles a sound piece lets more faulty ones through.'],
      'The maker of brake parts, as a miss may cost lives',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A company’s wellness app asks staff for their weight and sleep “to give health tips”. The manager later uses the data to decide on promotions. Which two principles are broken first of all?',
    hints: ['Did the staff know the real use? Was the aim fair to them?'],
    working: 'The staff were told of one use and met another, so there was no transparency. Using health facts against them is not a fair intention.',
    explanation: 'Transparency, since the real use was hidden, and intention, since the data are turned against the staff.',
    choices: [
      'Transparency and intention',
      ['Accuracy and completeness', 'Named qualities of data.', 'The data may be exact. The trouble is their use.'],
      ['Transparency only, as permission was given', 'Stopped at the hidden use.', 'Judging people by their health data is also an unfair aim.', 'key'],
      ['None, as the app belongs to the company', 'Took the tool for the data.', 'The data are about the staff, whoever owns the app.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Asha Textiles gives the salary file of its staff to PayQuick, which prepares salary slips as told and does nothing else with the file. PayQuick also keeps a file of its own staff. Under the Digital Personal Data Protection Act, 2023, what is PayQuick?',
    hints: ['For each file, who decides why and how it is processed?'],
    working: 'For the file of Asha Textiles, PayQuick works to order: Data Processor. For its own staff file it decides itself: Data Fiduciary.',
    explanation: 'It is a Data Processor for the file of Asha Textiles and a Data Fiduciary for that of its own staff.',
    choices: [
      ['A Data Processor for both files', 'Went by the trade of PayQuick.', 'For its own staff file nobody else decides.', 'key'],
      ['A Data Fiduciary for both files, as it holds both', 'Took holding for deciding.', 'The purpose of the client’s file is set by the client.'],
      'A Data Processor for one file and a Data Fiduciary for the other',
      ['A Data Principal for both files', 'Took the firm for the person described.', 'The Data Principals are the staff to whom the data relate.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: ask before you believe, ask before you use'),
  cardsLevel(T, 2, 'Cards: doubt, alarms and ethics'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['D02.true-of-scepticism', 'D02.tf-scepticism', 'D02.right-or-wrong-alarm', 'D02.which-principle-is-broken', 'D02.true-of-data-ethics'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Alarms and principles', 10, 0.7, {
    templateIds: ['D02.honest-cases-flagged', 'D02.right-or-wrong-alarm', 'D02.which-principle-is-broken', 'D02.what-a-sceptic-does'],
  }),
  questionLevel(T, 5, 'guided', 'How figures mislead', 8, 0.7, { templateIds: ['D02.how-the-figures-mislead', 'D02.what-a-sceptic-does'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The price of doubt, and fairness', 10, 0.7, {
    templateIds: ['D02.true-of-the-price-of-doubt', 'D02.gap-between-two-groups', 'D02.what-is-right-to-do', 'D02.how-the-figures-mislead'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'Privacy and the Act', 10, 0.7, { templateIds: ['D02.which-safeguard', 'D02.who-is-who-under-the-act', 'D02.true-of-the-act'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Professional scepticism', definition: 'A questioning mind that asks for evidence before accepting a figure.' },
  { term: 'Red flag', definition: 'A sign that something may be wrong and should be looked into.' },
  { term: 'False positive', definition: 'A case that is flagged although nothing is wrong with it.' },
  { term: 'False negative', definition: 'A case that is wrong but is not flagged.' },
  { term: 'Data ethics', definition: 'The moral duties of those who collect, keep and use data, above all personal data.' },
  { term: 'Personal data', definition: 'Data about an individual who can be identified by them or in relation to them.' },
  { term: 'Disparate impact', definition: 'Unfair harm to one group from an analysis or a rule that was not meant to harm.' },
  { term: 'Encryption', definition: 'Turning data into a code that can be read only with a key.' },
  { term: 'Two-factor authentication', definition: 'Asking for a second proof of who a user is, besides the password.' },
  { term: 'De-identification', definition: 'Taking out or replacing whatever points to a person in a set of data.' },
  { term: 'Data Principal', definition: 'The individual to whom personal data relate.' },
  { term: 'Data Fiduciary', definition: 'The person or body that decides why and how personal data are processed.' },
  { term: 'Data Processor', definition: 'One who processes personal data on behalf of a Data Fiduciary.' },
  { term: 'Consent Manager', definition: 'A body registered with the Data Protection Board through which people give, review and withdraw consent.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M8',
    unitTitle: 'Introduction to data science for business decision-making',
    title: 'Doubting data, and using it ethically',
    summary:
      'Professional scepticism towards data, five ways in which figures mislead, false positives and what they cost, five principles of data ethics, safeguards for privacy, and the main terms and stages of the Digital Personal Data Protection Act, 2023.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
