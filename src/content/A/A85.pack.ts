/**
 * A85 Events after the reporting period, Ind AS 10 and AS 4: the topic pack. The time between the year-end and the approval, adjusting and
 * non-adjusting events, dividends, going concern, a broken loan covenant, disclosure, and the differences between the two standards.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A85';

const concepts: Concept[] = [
  { id: 'c1', title: 'The time that is looked at', oneLiner: 'From the last day of the year to the day on which the board approves the accounts.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Adjusting events', oneLiner: 'The cause existed at the year-end. News of it changes the figures.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Non-adjusting events', oneLiner: 'The cause arose later. The figures stay, and a material event is disclosed.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Dividends after the year-end', oneLiner: 'No liability before the dividend is declared. A note tells readers of it.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Going concern', oneLiner: 'If the company cannot or will not go on, the whole basis of the accounts changes.', links: ['c3', 'c8'] },
  { id: 'c6', title: 'A broken loan covenant', oneLiner: 'The right to put off payment must exist on the last day of the year.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'What is disclosed', oneLiner: 'Date of approval, who approved, and the nature and effect of material events.', links: ['c3', 'c4'] },
  { id: 'c8', title: 'Ind AS 10 and AS 4 compared', oneLiner: 'The sorting is the same. The place of disclosure and going concern differ.', links: ['c5', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Betwa Ltd, year ended 31 March 2027, accounts approved on 28 May 2027. */
export const B = {
  draft: 6_400_000,
  provided: 500_000, damages: 750_000,
  debt: 400_000, pays: 25,
  stock: 320_000, net: 250_000,
  fire: 900_000, dividend: 1_000_000,
  loan: 5_000_000, instalment: 500_000,
} as const;
export const more = B.damages - B.provided;
export const badDebt = (B.debt * (100 - B.pays)) / 100;
export const writeDown = B.stock - B.net;
export const correct = B.draft - more - badDebt - writeDown;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Suppose the court had fixed the damages of Betwa Ltd at ₹ 3,80,000, and all else were the same. What would the correct profit before tax be?',
    hints: ['Does good news count as well?', 'The draft holds a provision of ₹ 5,00,000.'],
    working: 'Provision taken back: ₹ 5,00,000 − ₹ 3,80,000 = ₹ 1,20,000. Profit: ₹ 64,00,000 + ₹ 1,20,000 − ₹ 3,00,000 − ₹ 70,000 = ₹ 61,50,000.',
    explanation: 'An adjusting event may be good news. The ruling shows that less was owed on 31 March than the draft says.',
    choices: [
      ['₹ 59,10,000', 'Turned the sign of the change round.', 'The damages are lower than the provision, so profit rises.', 'key'],
      ['₹ 60,30,000', 'Left out the good news.', 'Favourable events count as well.'],
      '₹ 61,50,000',
      ['₹ 56,50,000', 'Charged the whole of the damages.', '₹ 5,00,000 has been charged in the draft already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Suppose the bank had agreed on 28 March 2027, and not in May, to give Betwa Ltd until 30 June 2028 to put the breach right, without asking for the loan before that day. An instalment of ₹ 5,00,000 is due in January 2028. How much of the loan of ₹ 50,00,000 is current on 31 March 2027?',
    hints: ['On 31 March 2027, could the bank ask for the whole loan within twelve months?'],
    working: 'The bank gave more than twelve months from the year-end, and did so by the year-end. Current: the instalment of ₹ 5,00,000.',
    explanation: 'The company had the right on 31 March 2027 to put off payment of the rest for at least twelve months.',
    choices: [
      ['₹ 50,00,000', 'Took the whole loan as current because of the breach.', 'The time given by the bank came before the year-end and is long enough.', 'key'],
      ['Nothing', 'Left out the instalment.', 'It falls due within twelve months.'],
      '₹ 5,00,000',
      ['₹ 45,00,000', 'Took the part that is due later.', 'This is the non-current part.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**News after the year-end**',
      'A year ends on 31 March. The board approves the accounts some weeks later. What a company learns in between may have to go into the accounts of the old year.',
      '',
      'The time runs from the year-end to the day on which the **board** approves the accounts for issue. The day on which profit is announced does not end it. The meeting of the shareholders comes too late.',
      '',
      '**One question decides:** did the cause exist on the last day of the year?',
      '- **Yes: an adjusting event.** The figures are changed.',
      '- **No: a non-adjusting event.** The figures stay. If the event is material, the notes give its nature and an estimate of its effect, or say that no estimate can be made.',
      '',
      'Good news and bad news are treated alike. Companies under Ind AS follow **Ind AS 10**. Others follow **AS 4**, which sorts events in the same way.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Examples, with the year ended on 31 March',
      head: ['Event before the approval', 'Kind', 'Reason'],
      rows: [
        ['A court rules on an accident of January', 'Adjusting', 'The duty existed on 31 March'],
        ['A customer in trouble for months goes bankrupt', 'Adjusting', 'The debt was worth less on 31 March'],
        ['Old stock is sold below cost in April', 'Adjusting', 'The sale shows its net realisable value'],
        ['Fraud or an error of the year is found', 'Adjusting', 'The draft was wrong'],
        ['A fire destroys a plant in April', 'Non-adjusting', 'The plant was there on 31 March'],
        ['Prices of shares or currencies move', 'Non-adjusting', 'The prices of 31 March count'],
        ['A business is bought, or a restructuring is announced', 'Non-adjusting', 'A decision of the new year'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: six events in two months',
    md: [
      `The draft accounts of Betwa Ltd for the year ended 31 March 2027 show a profit before tax of ${r(B.draft)}. The company follows Ind AS. The board approves the accounts on 28 May 2027. Before that day:`,
      `- 14 April: a court fixes damages for an accident of November 2026 at ${r(B.damages)}. The draft provides ${r(B.provided)}.`,
      `- 20 April: a fire destroys one of four stores. Loss ${r(B.fire)}, not insured.`,
      `- 2 May: a customer who owed ${r(B.debt)} on 31 March goes bankrupt after a long crisis. It will pay ${B.pays}%.`,
      `- 8 May: a lot of stock that cost ${r(B.stock)} brings only ${r(B.net)} after selling costs. Its price had been low since February.`,
      `- 20 May: the board recommends a final dividend of ${r(B.dividend)}.`,
      `- 25 May: the bank gives up its right to ask for a loan of ${r(B.loan)}. It had this right since a covenant was broken in February.`,
    ].join('\n'),
    table: {
      caption: 'Correct profit before tax of Betwa Ltd',
      head: ['Event', 'Kind', '₹'],
      rows: [
        ['Draft profit', '—', n(B.draft)],
        ['Damages: 7,50,000 − 5,00,000', 'Adjusting', `(${n(more)})`],
        ['Fire', 'Non-adjusting, disclosed', 'Nil'],
        ['Customer: 4,00,000 × 75%', 'Adjusting', `(${n(badDebt)})`],
        ['Stock: 3,20,000 − 2,50,000', 'Adjusting', `(${n(writeDown)})`],
        ['Dividend', 'Non-adjusting, disclosed', 'Nil'],
        ['Waiver by the bank', 'Non-adjusting, disclosed', 'Nil'],
        ['**Correct profit**', '—', `**${n(correct)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Dividends**',
      'The board can only recommend a final dividend. The company owes it once the shareholders have declared it. So a dividend for 2026-27 that is declared in August 2027 is no liability on 31 March 2027. The notes tell of it, and it lowers retained earnings in 2027-28.',
      '',
      '**Going concern**',
      'Suppose that after the year-end management decides to liquidate the company or to cease trading, or sees no realistic other way. Then the accounts are not prepared as a going concern, even if the cause arose after the year-end. The effect is too wide for a change in one or two figures. If the company goes on but its future is in serious doubt, the basis stays and the doubt is disclosed.',
      '',
      '**A broken loan covenant**',
      'A loan is non-current only if, on the last day of the year, the company has the **right** to put off payment for at least twelve months. For years that begin on or after 1 April 2026:',
      '- A covenant was broken by the year-end and the bank may ask for the money: **current**, even if the bank gives a waiver in April or May.',
      '- By the year-end the bank gave time of at least twelve months: **non-current**.',
      '- The covenant has to be met only after the year-end: the class does not change, and the notes describe the risk.',
      '',
      '**In accounts for 2025-26 and before**, the loan stayed non-current if the bank agreed between the year-end and the approval not to ask for the money because of the breach. Older books still say so. So look at the year first: the same waiver leads to a non-current loan on 31 March 2026 and to a current one on 31 March 2027.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is a fire in April not charged to the old year?**',
      'The loss is real, and the readers will learn of it from the notes. But a balance sheet is a picture of one day. On 31 March the store stood there, full of goods. A picture without it would be false.',
      'The bankrupt customer is different. The debt was in the books on 31 March, but it was already worth little. Nobody knew how little. The news of May makes the picture of 31 March sharper. It does not add anything that was not there.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ind AS 10 and AS 4 compared',
      head: ['Point', 'Ind AS 10', 'AS 4'],
      rows: [
        ['Material non-adjusting event', 'Disclosed in the notes', 'Disclosed in the report of the board'],
        ['Company is no going concern', 'Another basis for the whole of the accounts', 'Assets and liabilities are adjusted'],
        ['Dividend declared after the year-end', 'No liability, disclosed in the notes', 'The same, unless a law asks for a liability'],
        ['Date of approval, and who approved', 'Disclosed', 'No rule of its own'],
        ['Contingencies', 'Left to Ind AS 37 and other standards', 'Covered as far as no other standard does, such as doubtful trade debts'],
        ['Dividends paid in assets other than cash', 'Rules in an appendix', 'No rule'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Events after the reporting period', 'Good or bad events between the year-end and the approval of the accounts by the board.', '31 March to 28 May.', 'Looking up to the meeting of the shareholders.'),
  card('c1', 'Profit announced before the approval', 'Events still count up to the approval.', 'Profit announced on 10 May, approval on 28 May: news of 20 May counts.', 'Closing the books on the day of the announcement.'),
  card('c2', 'Adjusting event', 'It tells something about conditions that existed at the year-end. Figures are changed.', 'Court ruling of April on an accident of January.', 'Going by the date of the news.'),
  card('c2', 'Bankruptcy of a customer in May', 'Usually adjusting: the customer was in trouble by the year-end.', 'Debt 4,00,000, 25% expected: loss ₹ 3,00,000.', 'Applying it when a new cause, such as an earthquake in April, ruined a sound customer.'),
  card('c2', 'Stock sold below cost in April', 'Evidence of net realisable value on 31 March. The stock is written down.', 'Cost 3,20,000, net 2,50,000: ₹ 70,000 off.', 'Leaving it for the next year.'),
  card('c2', 'Fraud or error of the year, found in May', 'The draft was wrong, so it is corrected.', 'Invented sales of March are taken back.', 'Disclosing it in a note only.'),
  card('c3', 'Non-adjusting event', 'Its cause arose after the year-end. Figures stay. Disclosed if material.', 'Fire in April.', 'Charging the loss to be careful.'),
  card('c3', 'Fall in market prices after the year-end', 'Non-adjusting. Investments and foreign debts stay at the prices of the last day.', 'Shares at the price of 31 March.', 'Using the price on the day of approval.'),
  card('c4', 'Dividend declared after the year-end', 'No liability at the year-end. Disclosed in the notes.', 'Recommended in May, declared in August.', 'Deducting it from the retained earnings of 31 March.'),
  card('c4', 'Who declares a final dividend?', 'The shareholders. The board recommends it.', 'Last year’s final dividend, declared in August 2026, belongs to 2026-27.', 'Taking the recommendation for the declaration.'),
  card('c5', 'When does the going concern basis end?', 'Management means to liquidate or to stop trading, or has no realistic other choice.', 'Decision of 10 May, approval on 28 May.', 'Ending it because of one bad month or one closed plant.'),
  card('c5', 'Serious doubt about the future', 'The basis stays, and material uncertainties are disclosed.', 'Talks with lenders are still open.', 'Saying nothing, as the cause arose in April.'),
  card('c6', 'Covenant broken by the year-end, waiver before the approval', 'Ind AS, years from 1 April 2026: the loan is current. Years before that: non-current.', 'Waiver of April 2027: loan of ₹ 50,00,000 current on 31 March 2027, waiver disclosed.', 'Using the old rule, by which the waiver adjusted the accounts.'),
  card('c6', 'Time given by the lender', 'Keeps a loan non-current if it was given by the year-end and runs for at least twelve months after it.', 'On 28 March 2027, until 30 June 2028.', 'Accepting a period of six months.'),
  card('c7', 'Note on a material non-adjusting event', 'Its nature, and an estimate of its effect, or a statement that none can be made.', 'Fire of 20 April: ₹ 9,00,000.', 'Giving the nature without the amount.'),
  card('c7', 'Date of approval', 'Disclosed under Ind AS 10, with the person or body that gave it.', 'Approved by the board on 28 May 2027.', 'Giving the date of the shareholders’ meeting.'),
  card('c8', 'AS 4: place of disclosure', 'Material events that do not adjust the figures go into the report of the board.', 'Fire in April under AS 4.', 'Writing that both standards ask for a note.'),
  card('c8', 'AS 4 and going concern', 'Assets and liabilities are adjusted if an event shows that the company is no going concern.', 'The only mine is lost in April.', 'Saying that AS 4 has no rule on it.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The year of a company ended on 31 March 2027. It announced its profit on 8 May, the board approved the accounts on 25 May, they went to the registered shareholders on 20 June, and the shareholders adopted them on 5 August. Up to which day are events looked at under Ind AS 10?',
    hints: ['Who approves the accounts for issue?'],
    working: 'The time ends when the board approves the accounts for issue: 25 May 2027.',
    explanation: 'The announcement of profit does not end the time, and later steps do not make it longer.',
    choices: [
      ['5 August 2027', 'Took the meeting of the shareholders.', 'For a company the approval of the board counts.', 'key'],
      ['8 May 2027', 'Took the announcement of profit.', 'The accounts were still open on that day.'],
      '25 May 2027',
      ['20 June 2027', 'Took the day on which the accounts were sent out.', 'By then they had been approved.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'On 9 April 2027 a storm destroyed a warehouse of a company under Ind AS. The loss of ₹ 80,00,000 is material, but the company will go on. The board approved the accounts for the year ended 31 March 2027 on 28 May. What is right?',
    hints: ['Was the warehouse there on 31 March?'],
    working: 'Cause: a storm after the year-end. So the figures stay, and nature and effect are disclosed.',
    explanation: 'It is a non-adjusting event. Readers learn of it from the notes.',
    choices: [
      ['The loss is charged in 2026-27, as it is known before the approval', 'Went by the date of the news.', 'The cause arose after the year-end.', 'key'],
      ['Nothing is said until the accounts for 2027-28', 'Left out the disclosure.', 'A material event is disclosed.'],
      'The figures stay, and the storm and its effect are disclosed',
      ['Half of the loss is charged in each of the two years', 'Looked for a middle way.', 'The whole loss belongs to 2027-28.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company had retained earnings of ₹ 42,00,000 on 1 April 2026 and earned ₹ 18,00,000 after tax in 2026-27. In September 2026 its shareholders declared a final dividend of ₹ 6,00,000 for 2025-26, of which ₹ 50,000 was still unpaid on 31 March 2027. In May 2027 the board recommended ₹ 7,00,000 for 2026-27. What are the retained earnings on 31 March 2027?',
    hints: ['What was declared by 31 March 2027?', 'Does it matter whether it has been paid?'],
    working: '₹ 42,00,000 + ₹ 18,00,000 − ₹ 6,00,000 = ₹ 54,00,000. The unpaid ₹ 50,000 is a current liability.',
    explanation: 'A dividend leaves equity when it is declared. Payment only settles the liability.',
    choices: [
      ['₹ 47,00,000', 'Deducted the dividend recommended in May.', 'It was not declared by 31 March.', 'key'],
      ['₹ 54,50,000', 'Deducted only what was paid.', 'The unpaid part is a liability and has left equity.'],
      '₹ 54,00,000',
      ['₹ 53,00,000', 'Deducted the new dividend and not the old one.', 'The dividend declared in September 2026 belongs to this year.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company under Ind AS owes a bank ₹ 90,00,000, due in 2031. By its covenant, current assets on 31 March 2027 must be at least equal to current liabilities. They were not. The bank gets the figures in June 2027 and may then ask for the loan. The board approved the accounts on 28 May 2027. How is the loan shown on 31 March 2027?',
    hints: ['On which day did the covenant have to be met?'],
    working: 'The covenant had to be met on 31 March 2027. It was not, so the company had no right to put off payment on that day. The date on which the bank checks it does not matter.',
    explanation: 'A covenant that has to be met on or before the year-end affects the class of the loan, even if it is checked later.',
    choices: [
      ['Non-current, as the bank checks the covenant only in June', 'Took the day of the check for the day of the covenant.', 'It had to be met on 31 March.', 'key'],
      ['Non-current, as the loan is due in 2031', 'Overlooked the covenant.', 'The breach gives the bank the right to ask for the money earlier.'],
      'Current, as the covenant was not met on 31 March',
      ['Current, as every loan with a covenant is current', 'Made a rule for all loans.', 'A loan whose covenants are met stays non-current.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'In April 2027 a fire destroyed one of five plants of two companies. The first follows Ind AS, the second AS. Both will go on, and the loss is material for both. The accounts for 2026-27 were approved in June 2027. Where is the fire mentioned?',
    hints: ['Neither changes its figures. Think of the place of the disclosure.'],
    working: 'Ind AS 10: in the notes. AS 4: in the report of the board.',
    explanation: 'Both treat the fire as an event of the new year. They differ in the place where readers are told of it.',
    choices: [
      ['By both in the notes to the accounts', 'Used Ind AS 10 for both.', 'AS 4 asks for disclosure in the report of the approving authority.', 'key'],
      ['By the first in profit or loss, by the second in the notes', 'Charged a loss of the next year.', 'Neither charges the fire to 2026-27.'],
      'By the first in the notes, by the second in the report of the board',
      ['By the first in the report of the board, by the second in the notes', 'Turned the two standards round.', 'It is Ind AS 10 that asks for the note.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from year-end to approval'),
  cardsLevel(T, 2, 'Cards: events, dividends, covenants'),
  questionLevel(T, 3, 'recognition', 'Adjust, disclose, or leave', 10, 0.8, { templateIds: ['A85.match-terms', 'A85.kind-of-event', 'A85.true-of-dividends', 'A85.tf-after-the-year-end'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A85.claim-settled-before-approval', 'A85.customer-who-went-bankrupt', 'A85.price-that-moved-in-april', 'A85.true-of-going-concern'] }),
  questionLevel(T, 5, 'guided', 'Dates and dividends, step by step', 8, 0.7, { templateIds: ['A85.before-or-after-approval', 'A85.retained-earnings-and-dividends', 'A85.stock-sold-and-stock-lost'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Several events at once', 10, 0.7, { templateIds: ['A85.effects-that-are-only-disclosed', 'A85.stock-sold-and-stock-lost', 'A85.pick-the-event', 'A85.retained-earnings-and-dividends'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Going concern, notes, and AS 4', 10, 0.7, { templateIds: ['A85.going-concern-or-not', 'A85.true-of-disclosure', 'A85.compared-with-as-4', 'A85.pick-the-event'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Events after the reporting period', definition: 'Good and bad events between the last day of the year and the day on which the accounts are approved for issue.' },
  { term: 'Adjusting event', definition: 'An event that gives evidence of conditions which existed on the last day of the year. The figures are changed.' },
  { term: 'Non-adjusting event', definition: 'An event that points to conditions which arose after the year-end. The figures stay, and it is disclosed if material.' },
  { term: 'Approval for issue', definition: 'The decision of the board that the accounts are final and may be sent out.' },
  { term: 'Going concern', definition: 'A business that will go on for the foreseeable future and neither plans nor has to close.' },
  { term: 'Covenant', definition: 'A promise in a loan agreement, for example to keep a ratio above a limit. If it is broken, the lender may ask for the money.' },
  { term: 'Waiver', definition: 'The step of a lender who gives up the right to act on a breach.' },
  { term: 'Final dividend', definition: 'A dividend for a finished year. The board recommends it, and the shareholders declare it.' },
  { term: 'Material uncertainty', definition: 'A doubt about the future that is large enough to matter to readers of the accounts.' },
  { term: 'Approving authority', definition: 'The body that approves the accounts. In a company it is the board of directors.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Events after the reporting period: Ind AS 10 and AS 4',
    summary:
      'What a company learns between the year-end and the approval of its accounts. Events that change the figures, and events that are only disclosed. Dividends, going concern, and a loan whose covenant was broken. Where Ind AS 10 and AS 4 differ.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
