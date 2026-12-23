/**
 * L24 Crossing of cheques: the topic pack. Open and crossed cheques, general and special crossing, "not negotiable",
 * account payee, who may cross, and the duties and protection of the paying and collecting banks (Sections 123 to 131A).
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L24';
const FRAME = 'Answer under the Negotiable Instruments Act, 1881, as in force now.';
const PAYEE_NOTE = 'For an account payee crossing, take the directions of the Reserve Bank of India to banks as applying.';

const concepts: Concept[] = [
  { id: 'c1', title: 'Open cheques and general crossing', oneLiner: 'Two parallel lines across the face: pay only through a bank, not in cash at the counter (Section 123).', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Special crossing', oneLiner: 'The name of a bank across the face: pay only that bank or its agent for collection (Section 124).', links: ['c1', 'c5'] },
  { id: 'c3', title: '“Not negotiable” crossing', oneLiner: 'The cheque can still be transferred, but nobody gets a better title than the giver had (Section 130).', links: ['c4'] },
  { id: 'c4', title: 'Account payee crossing', oneLiner: 'Banking practice, not the Act: credit only the account of the named payee.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Who may cross', oneLiner: 'The drawer; a holder, who may only make it stricter; and the named bank, for its agent (Section 125).', links: ['c1', 'c2'] },
  { id: 'c6', title: 'The paying bank', oneLiner: 'Follow the crossing and be protected; pay against it and answer to the true owner (Sections 126 to 129).', links: ['c7'] },
  { id: 'c7', title: 'The collecting bank', oneLiner: 'Protected if it collects a crossed cheque for a customer, in good faith and without negligence (Section 131).', links: ['c6'] },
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
    md: 'Charu posts a bearer cheque to a supplier. If a thief takes it from the letter box, the thief can walk up to the counter and leave with cash. Two strokes of a pen would have made that much harder.\n\nA cheque with no such mark is an **open cheque** and may be paid at the counter. **Crossing** is a direction on the face of the cheque to the bank that has to pay: do not hand over cash; pay through a bank.\n\nTwo banks take part. The **paying bank** (drawee) is the one on which the cheque is drawn. The **collecting bank** receives the money for its customer.',
  },
  { type: 'why', md: 'Crossing does not make theft impossible. It makes the money leave a trail: it has to land in someone’s bank account. The law then divides the risk. A bank that follows the crossing and takes care is safe. A bank that ignores it answers to the true owner.' },
  {
    type: 'table',
    table: {
      caption: 'Reading the face of a cheque',
      head: ['Mark on the face', 'Name', 'Effect'],
      rows: [
        ['Two parallel lines, with or without “& Co.”', 'General crossing (Section 123)', 'Paid only to a banker; any bank may collect'],
        ['Name of a bank, with or without lines', 'Special crossing (Section 124)', 'Paid only to that bank or its agent for collection'],
        ['“Not negotiable” added to either', 'Section 130', 'Can be transferred, but the taker gets only the title of the giver'],
        ['“Account payee” added', 'Restrictive crossing: practice and Reserve Bank directions, not the Act', 'Collecting bank credits only the named payee'],
        ['“Not negotiable” alone, no lines, no bank', 'Not a crossing', 'Still an open cheque'],
      ],
    },
  },
  {
    type: 'check',
    question: ask('lesson:L24:01', 'c2', 'easy', 'The name “Lotus Bank” is written across the face of a cheque. There are no lines. What is it?', [
      ['A special crossing to Lotus Bank'],
      ['An open cheque', 'Thought a crossing always needs lines.', 'The name of a bank across the face is enough.'],
      ['A general crossing', 'Mixed up the two kinds.', 'A general crossing has lines and names no bank.'],
      ['A cheque drawn on Lotus Bank', 'Mixed up the paying bank with the collecting bank.', 'The name in a crossing is that of the bank which is to collect.'],
    ], '1203', 'What does Section 124 ask for?', 'Under Section 124 the name of a banker across the face is itself a crossing; lines are not needed.'),
  },
  {
    type: 'text',
    md: '**Who may cross? (Section 125)**\n\n- The **drawer**, when drawing the cheque, in any way.\n- The **holder**: an open cheque, generally or specially; a general crossing may be made special; “not negotiable” may be added to either.\n- The **bank named** in a special crossing may cross the cheque again to another bank as its **agent for collection**. That is the only second special crossing allowed.\n\nNotice the direction. A holder can make a crossing **stricter, never looser**. A holder cannot rub out the lines or change the bank.\n\n**“Not negotiable” is not “not transferable”.** The holder can still pass the cheque on. But the chain of title is only as strong as its weakest link: after a theft, even an honest taker who paid value gets nothing.',
  },
  {
    type: 'example',
    title: 'One theft, two endings',
    md: 'Ekta Traders issues a bearer cheque to Balan. A thief steals it and buys goods with it from Naina, who is honest and suspects nothing.\n\n**Case 1: two lines and “not negotiable”.** The thief had no title. By Section 130 Naina gets no better title than the thief. **Balan is still the owner**, and Naina must give up the cheque or its money.\n\n**Case 2: two lines only.** A bearer cheque passes by delivery. Naina took it for value, before it was overdue and without suspicion, so Naina is a holder in due course. **Naina has a good title.** The lines controlled only how the cheque would be paid.\n\nThe two words moved the loss from Balan to Naina. That is why a careful drawer adds them.',
  },
  {
    type: 'table',
    table: {
      caption: 'The two banks',
      head: ['Point', 'Paying bank', 'Collecting bank'],
      rows: [
        ['Duty', 'General: pay only a banker. Special: pay only the bank named or its agent. Crossed specially to two unconnected banks: refuse', 'Know the customer; look at the cheque; ask when something is odd; obey “account payee”'],
        ['Protected when', 'It pays in due course as the crossing directs (Section 128), or the crossing had been erased without trace and it paid in good faith and without negligence', 'Good faith, no negligence, for a customer, and a cheque crossed generally or specially to itself (Section 131)'],
        ['Not protected when', 'It pays cash or the wrong bank (Section 129), or the drawer’s signature was forged', 'The cheque was open, the person was not a customer, or the bank was careless'],
      ],
    },
  },
  {
    type: 'check',
    question: ask('lesson:L24:02', 'c7', 'easy', 'A bank opens an account for a stranger without checking identity and collects a stolen crossed cheque for that person. Does Section 131 protect it?', [
      ['No, as it was negligent'],
      ['Yes, as the stranger is now a customer', 'Stopped at one condition.', 'The bank must also be free of negligence.'],
      ['Yes, as it acted honestly', 'Thought good faith is enough.', 'Good faith and care are both needed.'],
      ['No, as a stolen cheque can never be collected safely', 'Went too far.', 'A bank that meets every condition is protected even if the cheque was stolen.'],
    ], '2103', 'Which condition of Section 131 is missing?', 'Care begins with opening the account. Without it the bank is negligent and loses the protection.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Open cheque', 'A cheque with no crossing. It may be paid in cash at the counter.', 'A bearer cheque with a clean face.', 'Thinking that it is invalid.'),
  card(2, 'c1', 'General crossing (Section 123)', 'Two parallel lines across the face, with or without “& Co.” or “not negotiable”. Paid only to a banker.', 'Two slanting lines and nothing else.', 'Thinking words are needed between the lines.'),
  card(3, 'c1', 'Does a general crossing stop transfer?', 'No. It controls how the cheque is paid, not whether it can be passed on.', 'A payee endorses a crossed cheque to a supplier.', 'Mixing up payment with transfer.'),
  card(4, 'c2', 'Special crossing (Section 124)', 'The name of a banker across the face, with or without lines. Paid only to that banker or its agent for collection.', '“Indus Bank” across the face.', 'Insisting on two lines.'),
  card(5, 'c2', 'Crossed specially to two banks', 'The drawee bank refuses payment, unless the second is the agent of the first for collection (Section 127).', 'Indus Bank and Lotus Bank, with no link between them: refuse.', 'Paying whichever bank comes first.'),
  card(6, 'c3', '“Not negotiable” (Section 130)', 'The taker gets no better title than the giver had, however honest the taker is.', 'Goods given for a stolen cheque: the taker loses.', 'Protecting the taker as a holder in due course.'),
  card(7, 'c3', 'Not negotiable or not transferable?', 'The cheque can still be transferred. Only the special protection of the taker is lost.', 'The true owner endorses it for a debt: the taker gets a good title.', 'Reading it as a ban on transfer.'),
  card(8, 'c3', '“Not negotiable” without lines', 'Not a crossing at all. The words are only an addition to a general or special crossing.', 'The words in a corner, no lines and no bank: an open cheque.', 'Treating the words as a crossing.'),
  card(9, 'c4', 'Account payee crossing', 'A direction to credit only the named payee’s account. It comes from banking practice and Reserve Bank directions, not from the Act.', '“A/c payee only” between two lines.', 'Searching the Act for a definition.'),
  card(10, 'c4', 'Collecting an account payee cheque for someone else', 'Banks are directed not to. A bank that does so will find it hard to deny negligence.', 'A friend of the payee pays the cheque into the friend’s own account.', 'Thinking a letter from the payee makes it safe.'),
  card(11, 'c5', 'What a holder may do (Section 125)', 'Cross an open cheque generally or specially; make a general crossing special; add “not negotiable”.', 'Adding “Lotus Bank” between two lines.', 'Thinking only the drawer can cross.'),
  card(12, 'c5', 'What a holder may not do', 'Rub out a crossing, change the bank named, or turn a special crossing back into a general one.', 'Striking out the lines to get cash.', 'Thinking the owner of a cheque can loosen its crossing.'),
  card(13, 'c5', 'When may a bank cross again?', 'The bank named in a special crossing may cross it to another bank as its agent for collection.', 'Indus Bank has no branch in the town and names Lotus Bank as its agent.', 'Allowing any bank to do so.'),
  card(14, 'c6', 'Payment in due course of a crossed cheque (Section 128)', 'The bank, and a drawer whose cheque had reached the payee, stand as if the true owner had been paid.', 'Paid to a bank that presented a generally crossed cheque.', 'Making the bank pay twice.'),
  card(15, 'c6', 'Payment against the crossing (Section 129)', 'The bank is liable to the true owner for the loss caused.', 'Cash paid on a crossed cheque to a thief.', 'Excusing the bank because it was honest.'),
  card(16, 'c6', 'Crossing erased without trace', 'A bank that pays in good faith and without negligence is protected if the crossing did not appear at presentment.', 'The lines were removed by a chemical and left no mark.', 'Holding the bank liable for what nobody could see.'),
  card(17, 'c6', 'Forged signature of the drawer', 'The bank has no order from its customer and cannot charge the account. The crossing makes no difference.', 'A stolen blank leaf, forged and crossed.', 'Thinking the crossing protects the bank.'),
  card(18, 'c7', 'Four conditions of Section 131', 'A crossed cheque, collected for a customer, in good faith, and without negligence.', 'A checked customer pays in a crossed cheque with nothing odd on it.', 'Stopping at good faith.'),
  card(19, 'c7', 'Examples of negligence by a collecting bank', 'Opening an account without checking identity; ignoring “account payee”; taking a company’s cheques into an employee’s private account without a question.', 'An employee pays the firm’s cheques into a savings account.', 'Thinking a bank need not look at the payee’s name.'),
  card(20, 'c7', 'Crossed bank drafts (Section 131A)', 'The rules on crossed cheques apply to drafts too, including the protection of the collecting bank.', 'A crossed draft for an examination fee.', 'Thinking only cheques can be crossed.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L24:01', 'c1', 'easy', 'Hemant, the payee, takes a cheque with two parallel lines on it to the drawee bank. Hemant shows proof of identity and asks for cash. What should the bank do?', [
    ['Refuse cash, as it may pay only a banker'],
    ['Pay cash, as Hemant is the payee', 'Looked at the person and not at the crossing.', 'Even the payee must collect through a bank.'],
    ['Pay cash, as nothing is written between the lines', 'Thought words are needed between the lines.', 'The two lines alone are a general crossing.'],
    ['Refuse, as a crossed cheque is no longer valid', 'Took a crossing for a cancellation.', 'It is valid and can be collected through any bank.'],
  ], '2013', 'What do two lines alone tell the bank?', 'Two parallel lines are a general crossing, and Section 126 allows payment only to a banker.'),
  ask('hw:L24:02', 'c5', 'medium', 'Gauri holds a cheque crossed specially to Amrit Bank but has an account only with Jyoti Bank. Gauri strikes out “Amrit Bank” and writes “Jyoti Bank”. Is this good?', [
    ['No, as a holder cannot change the bank named'],
    ['Yes, as the cheque belongs to Gauri', 'Thought ownership gives the power to change a crossing.', 'Section 125 gives a holder no such power.'],
    ['Yes, as the crossing stays special', 'Looked at the kind of crossing and not at the change.', 'Replacing the named bank is not among the steps allowed.'],
    ['No, as a holder can never cross a cheque', 'Went too far.', 'A holder may cross an open cheque and may make a crossing stricter.'],
  ], '1230', 'Is Gauri making the crossing stricter?', 'A holder may add to a crossing in the ways that Section 125 lists. Changing the bank named is not one of them; Gauri should ask the drawer for another cheque.'),
  ask('hw:L24:03', 'c6', 'medium', 'A cheque is crossed specially to Kalpana Bank. Kalpana Bank crosses it again to Bhoomi Bank “as agent for collection”. Bhoomi Bank presents it. What should the drawee bank do?', [
    ['Pay Bhoomi Bank'],
    ['Refuse, as two banks are named', 'Forgot the exception for an agent.', 'Section 127 does not apply where the second bank is the agent of the first for collection.'],
    ['Refuse, as only the holder could add a second bank', 'Gave the power to the wrong person.', 'It is the bank named, not the holder, that may do this.'],
    ['Pay half to each bank', 'Split the payment.', 'The agent collects the whole amount.'],
  ], '3102', 'Why was the second bank named, and by whom?', 'Section 125 lets the bank named in the crossing cross the cheque again to its agent for collection, and Section 126 allows payment to that agent.'),
  ask('hw:L24:04', 'c3', 'complex', 'A bearer cheque for ₹ 84,000 crossed “not negotiable” is stolen from Ila. The thief buys a laptop with it from Omkar, who is honest. Omkar’s bank, careful in every way, collects the money for Omkar, its customer of ten years. From whom can Ila recover?', [
    ['Omkar, but not Omkar’s bank'],
    ['Omkar’s bank, but not Omkar', 'Swapped the two results.', 'The bank meets Section 131; Omkar has no title because of Section 130.'],
    ['Neither, as both were honest', 'Thought honesty is enough for Omkar.', 'Section 130 gives Omkar no better title than the thief had.'],
    ['The drawee bank, as the cheque was stolen', 'Blamed the paying bank.', 'It paid a banker as the crossing directed, so Section 128 protects it.'],
  ], '2301', 'Take each person in turn: which section speaks of that person?', 'Omkar took the cheque from a thief, so by Section 130 has no title and must answer to Ila. The collecting bank acted in good faith, without negligence and for a customer, so Section 131 protects it.'),
  ask('hw:L24:05', 'c4', 'complex', 'A cheque in favour of Dhruva Limited is crossed “account payee”. A manager of the company pays it into a personal account with another bank, which asks no question. The manager disappears. How does the law stand between Dhruva Limited and that bank?', [
    ['The bank is likely to be liable, as it was negligent'],
    ['The bank is safe, as the manager was its customer', 'Stopped at one condition.', 'Section 131 also asks for the absence of negligence.'],
    ['The bank is safe, as the Act does not mention “account payee”', 'Took silence in the Act for freedom.', 'The words are a plain warning, and banks are directed to obey them.'],
    ['The bank is liable only if it knew of the fraud', 'Thought good faith is the only test.', 'Carelessness is enough to lose the protection.'],
  ], '3120', 'Two warnings were on the face of the cheque. What were they?', 'The payee was a company and the crossing said “account payee”. Crediting a manager’s own account without a question is negligence, so Section 131 gives no protection.', [PAYEE_NOTE]),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M4',
    unitTitle: 'Negotiable Instruments Act, 1881',
    title: 'Crossing of cheques',
    summary: 'Open and crossed cheques, general and special crossing, what “not negotiable” and “account payee” really do, who may cross a cheque, and when the paying bank and the collecting bank are protected.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: two lines on a cheque'),
    cardsLevel(T, 2, 'Cards: crossings and the two banks'),
    questionLevel(T, 3, 'recognition', 'Read the face of the cheque', 8, 0.8, { kinds: ['mcq', 'tf'], difficulty: ['easy'], conceptIds: ['c1', 'c2'], handwrittenIds: hw(1) }),
    questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy'] }),
    questionLevel(T, 5, 'guided', 'Who may cross, and how', 8, 0.7, { templateIds: ['L24.mcq-who-right', 'L24.mcq-cross-wrong', 'L24.mcq-steps-allowed'], handwrittenIds: hw(2) }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Title and the payee’s account', 8, 0.7, { templateIds: ['L24.mcq-title', 'L24.mcq-notneg-wrong', 'L24.mcq-account-payee'], handwrittenIds: hw(5) }),
    questionLevel(T, 7, 'medium', 'The paying and the collecting bank', 8, 0.7, { templateIds: ['L24.mcq-pay-or-refuse', 'L24.mcq-collecting-bank', 'L24.tf-paying', 'L24.tf-collecting'], handwrittenIds: hw(3) }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(4) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Crossing', definition: 'A mark on the face of a cheque telling the drawee bank to pay only through a bank.' },
    { term: 'Open cheque', definition: 'A cheque that is not crossed and may be paid in cash at the counter.' },
    { term: 'General crossing', definition: 'Two parallel lines across the face of a cheque, with no name of a bank.' },
    { term: 'Special crossing', definition: 'The name of a bank across the face of a cheque.' },
    { term: 'Not negotiable', definition: 'Words added to a crossing so that a taker gets no better title than the giver had.' },
    { term: 'Account payee', definition: 'Words directing the collecting bank to credit only the named payee; also called restrictive crossing.' },
    { term: 'Paying bank', definition: 'The bank on which a cheque is drawn; the drawee.' },
    { term: 'Collecting bank', definition: 'The bank that receives the money of a cheque for its customer.' },
    { term: 'Agent for collection', definition: 'A bank that collects a cheque on behalf of the bank named in the crossing.' },
    { term: 'True owner', definition: 'The person who has the right to a cheque, whoever may be holding it.' },
    { term: 'Payment in due course', definition: 'Payment as the instrument directs, in good faith and without negligence, to a person in possession who gives no cause for suspicion.' },
  ],
});
