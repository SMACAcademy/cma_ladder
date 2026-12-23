/**
 * L25 Dishonour of cheques, Section 138: the topic pack. Ingredients, the chain of time limits, punishment and interim
 * compensation, the presumption and the defences, companies and firms, and the complaint. The validity of a cheque is a
 * dated fact; every other figure is fixed by the Act.
 */
import { factEntry } from '../facts';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L25';
const FRAME = 'Answer under the Negotiable Instruments Act, 1881, as in force now.';

/** The validity of a cheque is set by the Reserve Bank, so it is read as a dated fact. */
const validity = factEntry('chequeValidityMonths', '2027-01-03');
const VALID = `${validity.value} months`;
const PERIODS = `Take the periods as: a cheque is valid for ${VALID} from its date; notice of demand within 30 days of the information from the bank; payment within 15 days of receipt of the notice; complaint within 1 month of the date the cause of action arises.`;
const COUNTING = 'Leave out the day a period starts from. A period in months ends on the same date of the final month, or on its last day if it has no such date. The cause of action arises on the day after the days allowed for payment end. Take every date as a day on which the step can be done.';

const concepts: Concept[] = [
  { id: 'c1', title: 'The ingredients of the offence', oneLiner: 'A cheque on the drawer’s own account, for an enforceable debt, returned for want of funds, then a notice and no payment.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'The chain of time limits', oneLiner: `Present within ${VALID}; notice within 30 days; 15 days to pay; complaint within one month.`, links: ['c1', 'c6'] },
  { id: 'c3', title: 'Punishment and compensation', oneLiner: 'Up to two years, a fine up to twice the cheque, or both; interim compensation up to 20% of the cheque.', links: ['c6'] },
  { id: 'c4', title: 'Presumption and defences', oneLiner: 'The court presumes a debt (Section 139); the drawer may rebut it, but honest belief is no defence (Section 140).', links: ['c1'] },
  { id: 'c5', title: 'Companies and firms', oneLiner: 'The company and those in charge of its business are liable, and so are officers at fault (Section 141).', links: ['c4'] },
  { id: 'c6', title: 'Complaint, court and settlement', oneLiner: 'A written complaint by the payee or holder in due course, before the right Magistrate; the parties may settle.', links: ['c2', 'c3'] },
];

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(id: string, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string, conventions: string[] = []): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    id,
    templateId: id.startsWith('hw') ? 'handwritten' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [FRAME, ...conventions],
    hints: [hint],
    working: [{ title: 'Apply the rule', text: working }],
    explanation: `${opts[0]?.[0]}. ${working}`,
    options: at.map((k, i) => ({ id: ids[i] as OptionId, text: opts[k]?.[0] ?? '' })),
    answer: ids[at.indexOf(0)] as OptionId,
    errors: opts.slice(1).map((o, i) => ({ value: ids[at.indexOf(i + 1)] as OptionId, mistake: o[1] ?? '', why: o[2] ?? '', ...(i === 0 ? { key: true as const } : {}) })),
  };
}

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: 'Mohan supplies tiles to a builder and receives a cheque. The bank sends it back: “funds insufficient”. Mohan could file a civil suit for the money. Section 138 of the Negotiable Instruments Act, 1881 gives a second road: an unpaid cheque can be an **offence**.\n\nBut the return of the cheque is only the start. **Every link of this chain must be there:**\n\n- a **cheque** drawn by a person on that person’s own account;\n- given for a **legally enforceable debt or other liability**, whole or part (not a gift, not a bribe);\n- **presented while valid** and returned because the account cannot cover it (stopping payment or closing the account does not help the drawer);\n- a **written notice** demanding payment;\n- **no payment** within 15 days of receiving the notice.\n\nThe offence is complete only at the last link.',
  },
  { type: 'why', md: 'A cheque is useful only if people trust it. The law therefore puts real weight behind it. It also gives the drawer a fair chance, because a cheque can bounce through a slip. That is the purpose of the notice and the 15 days: an honest drawer pays, and there is no offence at all.' },
  {
    type: 'table',
    table: {
      caption: 'Four periods, four starting points',
      head: ['Step', 'Period', 'Runs from'],
      rows: [
        ['Present the cheque', VALID, 'The date on the cheque'],
        ['Send the written notice', '30 days', 'The day the payee hears from the bank that it was returned'],
        ['Drawer pays', '15 days', 'The day the drawer receives the notice'],
        ['File the complaint', '1 month', 'The day the cause of action arises: when the 15 days have ended without payment'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Following the chain',
    md: 'Mohan hears from the bank on **3 June 2026**. Notice is sent on 20 June and the drawer receives it on **24 June**. The drawer does not pay.\n\n**Last day for the notice:** 3 June + 30 days = 3 July. It was sent on 20 June, so it is in time.\n\n**Last day to pay:** 24 June + 15 days = 9 July.\n\n**Cause of action:** 10 July. **Last day for the complaint:** 10 August.\n\nA complaint on 1 July would be too early, because the drawer still had time to pay. A complaint on 20 August would be late, though the court may excuse the delay for good cause.',
  },
  {
    type: 'check',
    question: ask('lesson:L25:01', 'c2', 'easy', 'From which day do the drawer’s 15 days for payment run?', [
      ['The day the drawer receives the notice'],
      ['The day the notice is sent', 'Counted from sending.', 'The 15 days run from receipt.'],
      ['The day the bank returns the cheque', 'Counted from the return.', 'That day matters for the notice, not for payment.'],
      ['The date on the cheque', 'Counted from the date of the cheque.', 'That day matters for presentation.'],
    ], '2103', 'The drawer must first know of the demand.', 'Section 138 gives the drawer 15 days from receipt of the notice.'),
  },
  {
    type: 'text',
    md: '**What can the court order?** Imprisonment up to **two years**, or a fine up to **twice the amount of the cheque**, or both. While the case is going on it **may** order **interim compensation** of up to **20% of the cheque** (Section 143A), payable within 60 days, or up to 30 more for good cause. It is set against the final fine or compensation. If the drawer is acquitted, it goes back with interest at the bank rate. If a convicted drawer appeals, the appeal court may order a deposit of **at least 20% of the fine or compensation** awarded (Section 148).\n\n**Presumption.** The holder need not begin by proving the debt. Section 139 **presumes** it. The drawer may rebut this by showing that no debt probably existed. Two pleas do not work: “I did not know the balance was low” (Section 140), and “I refused the letter”, for a notice refused is treated as served.',
  },
  {
    type: 'table',
    table: {
      caption: 'Companies, complaint and court',
      head: ['Question', 'Answer'],
      rows: [
        ['A company’s cheque: who is liable? (Section 141)', 'The company, and every person in charge of and responsible for its business at the time; also any officer whose consent, connivance or neglect led to the offence. A firm is treated as a company and a partner as a director'],
        ['Who is not?', 'A director merely as a director; a shareholder; a person in charge who proves lack of knowledge or all due care; a nominee of the Government on the board'],
        ['Who complains, and how?', 'The payee or the holder in due course, in writing, to the court. Not the police'],
        ['Which court?', 'A Judicial Magistrate of the first class, where the payee keeps the account through which the cheque was collected; if no account was used, where the drawer’s branch is'],
        ['Can the parties settle?', 'Yes. The offence is compoundable (Section 147)'],
      ],
    },
  },
  {
    type: 'check',
    question: ask('lesson:L25:02', 'c3', 'easy', 'A cheque for ₹ 1,50,000, given towards a debt of ₹ 4,00,000, is dishonoured. What is the highest fine under Section 138?', [
      ['₹ 3,00,000'],
      ['₹ 8,00,000', 'Worked on the debt instead of the cheque.', 'The limit is twice the amount of the cheque.'],
      ['₹ 1,50,000', 'Took the amount of the cheque as the limit.', 'The fine may go up to twice that amount.'],
      ['₹ 30,000', 'Used the limit for interim compensation.', '20% is the limit under Section 143A.'],
    ], '3201', 'Twice which amount?', 'The fine may go up to twice the amount of the cheque: 2 × ₹ 1,50,000 = ₹ 3,00,000.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Five ingredients of Section 138', 'A cheque for an enforceable debt; presented while valid; returned for want of funds; written notice in time; no payment within 15 days of receiving it.', 'If the notice is missing, there is no offence.', 'Stopping at the return of the cheque.'),
  card(2, 'c1', 'Debt or other liability', 'It must be legally enforceable. A cheque for a gift, a donation or an unlawful payment is outside the section.', 'A wedding gift by cheque that is returned: no offence.', 'Thinking every returned cheque is an offence.'),
  card(3, 'c1', '“Payment stopped” and “account closed”', 'A drawer cannot escape simply by stopping payment or closing the account.', 'Account closed the day after the cheque was given.', 'Going only by the words on the bank’s slip.'),
  card(4, 'c1', 'Does the drawer’s intention matter?', 'No. Section 138 does not ask for proof of dishonest intention.', 'A drawer who simply miscalculated can still be liable after the notice.', 'Mixing it up with cheating.'),
  card(5, 'c2', 'How long is a cheque valid?', `${VALID} from its date, under a direction of the Reserve Bank. It may be presented more than once in that time.`, 'Dated 5 May 2026: present it by 5 August 2026.', 'Thinking a cheque can be presented only once.'),
  card(6, 'c2', 'Notice of demand', 'In writing, within 30 days of the bank’s information that the cheque was returned.', 'Information on 3 June: by 3 July.', 'Counting from the date of the cheque.'),
  card(7, 'c2', 'Time for the drawer to pay', '15 days from the day the drawer receives the notice.', 'Received on 24 June: pay by 9 July.', 'Counting from the day it was sent.'),
  card(8, 'c2', 'Time for the complaint', 'One month from the date the cause of action arises. The court may excuse delay for sufficient cause.', 'Cause of action on 10 July: file by 10 August.', 'Counting the month from the notice.'),
  card(9, 'c3', 'Punishment under Section 138', 'Imprisonment up to two years, or a fine up to twice the amount of the cheque, or both.', 'Cheque of ₹ 90,000: fine up to ₹ 1,80,000.', 'Working on the total debt.'),
  card(10, 'c3', 'Interim compensation (Section 143A)', 'The court may order up to 20% of the amount of the cheque, payable within 60 days, or up to 30 more for good cause.', 'Cheque of ₹ 5,00,000: up to ₹ 1,00,000.', 'Reading “may” as “must”.'),
  card(11, 'c3', 'What becomes of interim compensation?', 'Convicted: it is set against the fine or compensation. Acquitted: the complainant repays it with interest at the bank rate.', 'Award ₹ 6,00,000, interim ₹ 1,00,000 paid: ₹ 5,00,000 remains.', 'Adding it to the award.'),
  card(12, 'c3', 'Deposit on appeal (Section 148)', 'The appeal court may order a convicted drawer to deposit at least 20% of the fine or compensation, in addition to interim compensation paid.', 'Award ₹ 6,00,000: at least ₹ 1,20,000.', 'Taking 20% of the cheque.'),
  card(13, 'c4', 'Presumption of a debt (Section 139)', 'The court presumes that the holder received the cheque for a debt or liability, until the contrary is proved.', 'A bare “I owed nothing” is not enough.', 'Asking the holder to prove the debt first.'),
  card(14, 'c4', 'Rebutting the presumption', 'The drawer shows that no debt probably existed. The drawer’s own evidence or the holder’s papers may be used.', 'Letters showing that the goods never came.', 'Asking the drawer for proof beyond reasonable doubt.'),
  card(15, 'c4', 'A plea that never works (Section 140)', '“I had no reason to believe that the cheque might be dishonoured.”', 'A drawer who forgot a recent withdrawal.', 'Treating honest belief as a defence.'),
  card(16, 'c5', 'Company’s cheque (Section 141)', 'The company and those in charge of and responsible for its business at the time are liable; so are officers whose consent, connivance or neglect caused the offence.', 'A managing director who ran the business.', 'Holding every director liable.'),
  card(17, 'c5', 'Defences under Section 141', 'No knowledge of the offence, or all due care to prevent it; the person in charge must prove it. Government nominees on the board are exempt.', 'A director in charge proves that it happened without any knowledge of it.', 'Thinking the company is freed as well.'),
  card(18, 'c5', 'Does Section 141 cover a firm?', 'Yes. “Company” includes a firm and “director” includes a partner. A sole owner is simply the drawer.', 'A partner who runs the firm is liable with it.', 'Reading “company” too narrowly.'),
  card(19, 'c6', 'Who complains, and to whom?', 'The payee or the holder in due course, in writing, to a court not below a Judicial Magistrate of the first class.', 'A complaint at a police station does not start the case.', 'Expecting the bank or the police to act.'),
  card(20, 'c6', 'Which place?', 'Cheque collected through an account: the court of the payee’s home branch. Otherwise: the court of the branch where the drawer has the account.', 'Payee’s account in Kochi, drawer in Jaipur: Kochi.', 'Going to the place where the drawer lives.'),
  card(21, 'c6', 'Can the case be settled?', 'Yes, every offence under the Act is compoundable (Section 147). A civil suit for the money is also open.', 'The drawer pays the cheque and costs during the trial.', 'Thinking that a criminal case can never be settled.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L25:01', 'c1', 'easy', 'Naina promises a donation of ₹ 60,000 to a music club and gives a cheque. The club has spent nothing on the strength of the promise. The cheque is returned for insufficient funds. The club sends a notice in time and Naina does not pay. Is this an offence under Section 138?', [
    ['No, as a promised donation is not an enforceable debt'],
    ['Yes, as the cheque was returned and notice was given', 'Left out the debt.', 'The cheque must also be for a legally enforceable debt or liability.'],
    ['Yes, as a club depends on its donors', 'Decided by sympathy.', 'The need of the club does not create a debt.'],
    ['No, as a club can never be a payee', 'Reached the result for a wrong reason.', 'A club can be a payee, and could complain if it were owed a real debt.'],
  ], '1032', 'What was the cheque given for?', 'A donation is a gift. Nothing was owed, so the first ingredient is missing.'),
  ask('hw:L25:02', 'c2', 'medium', 'A drawer receives the notice of demand on 6 October 2026 and does not pay. What is the last date for the complaint?', [
    ['22 November 2026'],
    ['6 November 2026', 'Counted the month from receipt of the notice.', 'The month starts when the cause of action arises.'],
    ['21 October 2026', 'Stopped at the last day for payment.', 'The time for the complaint begins after that day.'],
    ['21 November 2026', 'Started the month on the last day for payment.', 'The cause of action arises on the next day, 22 October.'],
  ], '2031', 'First find the last day for payment, then the day the cause of action arises.', '6 October and 15 days give 21 October. The cause of action arises on 22 October, and one month more gives 22 November 2026.', [PERIODS, COUNTING]),
  ask('hw:L25:03', 'c4', 'medium', 'Dilip admits the signature on a cheque given to Faiz. In court Dilip says only: “I do not remember owing anything. Let Faiz prove the debt.” What will the court do on this point?', [
    ['Presume the debt, as Dilip has shown nothing against it'],
    ['Dismiss the complaint, as Faiz must prove the debt first', 'Put the first burden on the holder.', 'Section 139 presumes the debt.'],
    ['Dismiss the complaint, as Dilip has denied the debt', 'Took a bare denial for proof.', 'The presumption is rebutted by showing that no debt probably existed.'],
    ['Convict without hearing Dilip, as the presumption is final', 'Thought the presumption is final.', 'Dilip may rebut it, but has to show something.'],
  ], '3201', 'Where does Section 139 put the first burden?', 'Section 139 presumes that the holder received the cheque for a debt or liability. A bare denial does not rebut it.'),
  ask('hw:L25:04', 'c3', 'complex', 'On a dishonoured cheque of ₹ 7,50,000 the drawer pays the highest interim compensation. The court then convicts the drawer and awards compensation of ₹ 9,00,000. How much of the award is still payable?', [
    ['₹ 7,50,000'],
    ['₹ 9,00,000', 'Forgot to take away the interim compensation.', 'It is set against the award.'],
    ['₹ 7,20,000', 'Took 20% of the award as the sum already paid.', 'The interim compensation was 20% of the cheque: ₹ 1,50,000.'],
    ['₹ 6,00,000', 'Worked on the cheque instead of the award.', 'The award of ₹ 9,00,000 is the starting point.'],
  ], '1302', 'What is 20% of the cheque?', 'Interim compensation was 20% of ₹ 7,50,000 = ₹ 1,50,000. The balance is ₹ 9,00,000 − ₹ 1,50,000 = ₹ 7,50,000.', ['No fine was imposed. Ignore interest.']),
  ask('hw:L25:05', 'c5', 'complex', 'Jyoti Limited’s cheque is dishonoured and stays unpaid after notice. Three persons are named with the company: Balan, the managing director who ran the business; Charu, a director who had resigned a year before the cheque; and Esha, the secretary, who knew there was no money and agreed to the cheque. Who can be liable?', [
    ['The company, Balan and Esha'],
    ['The company and Balan only', 'Looked only at those in charge.', 'An officer who consents or connives is also covered.'],
    ['The company, Balan, Charu and Esha', 'Overlooked the time of the offence.', 'Charu had left long before.'],
    ['Balan and Esha only', 'Left out the company.', 'The company is the drawer.'],
  ], '2103', 'Use both parts of Section 141: charge of the business, and consent, connivance or neglect.', 'The company is the drawer. Balan was in charge of the business, and Esha connived at the offence. Charu was no longer a director.'),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M4',
    unitTitle: 'Negotiable Instruments Act, 1881',
    title: 'Dishonour of cheques: Section 138',
    summary: 'When a returned cheque becomes an offence: the ingredients, the four time limits, punishment and interim compensation, the presumption of a debt and the defences, companies and their officers, and how and where to complain.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: when a cheque comes back'),
    cardsLevel(T, 2, 'Cards: ingredients, periods and penalties'),
    questionLevel(T, 3, 'recognition', 'Does Section 138 apply?', 8, 0.8, { kinds: ['mcq', 'tf'], difficulty: ['easy'], conceptIds: ['c1', 'c2'], handwrittenIds: hw(1) }),
    questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy'] }),
    questionLevel(T, 5, 'guided', 'Count the days', 8, 0.7, { templateIds: ['L25.mcq-match-periods', 'L25.mcq-times-wrong', 'L25.mcq-last-date'], handwrittenIds: hw(2) }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Defences and money', 8, 0.7, { templateIds: ['L25.mcq-defence', 'L25.mcq-presume-wrong', 'L25.mcq-limit-amount', 'L25.tf-penalty'], handwrittenIds: hw(3) }),
    questionLevel(T, 7, 'medium', 'Companies and complaints', 8, 0.7, { templateIds: ['L25.mcq-officer', 'L25.mcq-complaint', 'L25.tf-presume'] }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(4, 5) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Dishonour', definition: 'The return of a cheque unpaid by the bank on which it is drawn.' },
    { term: 'Drawer', definition: 'The person who signs a cheque and on whose account it is drawn.' },
    { term: 'Payee', definition: 'The person to whom a cheque is made payable.' },
    { term: 'Holder in due course', definition: 'A person who takes a cheque for value, before it is overdue and with no reason to suspect a defect in the giver’s title.' },
    { term: 'Notice of demand', definition: 'The written demand for the amount of a returned cheque.' },
    { term: 'Cause of action', definition: 'Here, the drawer’s failure to pay within the 15 days, which allows a complaint.' },
    { term: 'Interim compensation', definition: 'A sum of up to 20% of the cheque that the court may order the drawer to pay while the case goes on.' },
    { term: 'Presumption', definition: 'Something the court takes as true until the contrary is proved.' },
    { term: 'Compounding', definition: 'Ending a criminal case by a settlement between the parties that the law allows.' },
    { term: 'Connivance', definition: 'Knowingly letting a wrong take place.' },
    { term: 'Premature complaint', definition: 'A complaint filed before the drawer’s 15 days have ended.' },
  ],
});
