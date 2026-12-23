/**
 * B03 Writing and drafting for business: the topic pack. Conventions taught: "Dear Sir or Madam" goes with
 * "Yours faithfully" and a greeting by name with "Yours sincerely"; the place of the date and the subject
 * line is said to vary, so no question turns on it.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock } from '../types';
import { packTools } from './B01.kit';

const T = 'B03';
const { card, hand, check, hwIds } = packTools(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'The parts of a business letter', oneLiner: 'Letterhead, inside address, salutation, body, complimentary close, signature, enclosure note, in that order down the page.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Kinds of business letter', oneLiner: 'Buyers enquire, order and complain; sellers quote and recover what is due.', links: ['c1'] },
  { id: 'c3', title: 'Layouts and forms of address', oneLiner: 'Full block, modified block, semi-block and simplified; “faithfully” for an unnamed reader, “sincerely” for a named one.', links: ['c1'] },
  { id: 'c4', title: 'Memos, notices, circulars and minutes', oneLiner: 'A memo is short and internal, a notice announces, a circular tells many, an agenda plans and minutes record.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Business emails', oneLiner: 'A definite subject, the right address line (To, Cc, Bcc), one clear request, a signature block and a last check.', links: ['c4', 'c7'] },
  { id: 'c6', title: 'Reports, formal and informal', oneLiner: 'Six kinds by content, law and timing; formal reports are structured, impersonal and end with recommendations.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Readers, drafting and proposals', oneLiner: 'Know the reader, plan, draft, edit, proofread, send; a proposal starts from the client’s problem.', links: ['c5', 'c6'] },
];

const lessonChecks = [
  check({
    n: 1, concept: 'c3', difficulty: 'easy', at: 'b',
    text: 'Pooja starts a letter with “Dear Mr Khanna”. How should the letter end, by the usual convention?',
    answer: '“Yours sincerely”',
    wrong: [
      ['“Yours faithfully”', 'Used the close for an unnamed reader.', '“Yours faithfully” goes with “Dear Sir or Madam”.'],
      ['“Dear Sir”', 'Took a greeting for a close.', 'It opens a letter.'],
      ['“Minutes by Pooja”', 'Mixed up a letter with minutes.', 'A letter has a complimentary close.'],
    ],
    hint: 'Is the reader named?',
    why: 'The reader is greeted by name, so the usual close is “Yours sincerely”.',
  }),
  check({
    n: 2, concept: 'c4', difficulty: 'easy', at: 'd',
    text: 'After a meeting, a paper is needed that proves what was decided and who has to act. Which paper is it?',
    answer: 'The minutes',
    wrong: [
      ['The agenda', 'Took the plan for the record.', 'The agenda is written before the meeting.'],
      ['The notice', 'Took the call for the record.', 'The notice says when and where the meeting will be.'],
      ['A circular', 'Took general news for a record.', 'A circular gives the same information to many people.'],
    ],
    hint: 'Before the meeting or after it?',
    why: 'Minutes are the written record of the decisions and of who is to carry them out.',
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A letter, from top to bottom**',
      'The letterhead says who is writing. The inside address says to whom. The salutation greets the reader, the body carries the message, the complimentary close ends it politely, and the signature follows. If papers go with the letter, an enclosure note (“Encl.”) at the foot lists them. The date and the subject line are also needed, but good layouts place them a little differently.',
      '',
      'Letters in a purchase follow a story. The buyer sends an enquiry. The seller replies with a quotation. The buyer places an order. If the goods are faulty, the buyer complains. If the buyer does not pay, the seller writes a recovery letter, politely at first.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four layouts of a letter',
      head: ['Layout', 'Date and close', 'Paragraphs', 'Greeting and close?'],
      rows: [
        ['Full block', 'At the left margin', 'Not indented', 'Yes'],
        ['Modified block', 'Near the centre or right', 'Not indented', 'Yes'],
        ['Semi-block', 'Near the centre or right', 'Indented', 'Yes'],
        ['Simplified', 'Date at the left margin', 'Not indented', 'No'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0]! },
  {
    type: 'text',
    md: [
      '**Papers that stay inside**',
      'A memorandum has four headings, To, From, Date and Re, and then the message. It has no greeting and no “Yours faithfully”. A circular gives one message to many people. For a meeting, three papers come in turn: the notice (when and where), the agenda (what will be taken up, in order) and the minutes (what was decided).',
      '',
      '**Reports**',
      'A report may give facts only (information), explain them (analytical) or set out a study (research). It may be required by law (statutory), come at fixed intervals (routine) or be asked for once (special). A formal report is long, structured and impersonal, and ends with recommendations. An informal report is short, direct and mostly stays inside.',
      '',
      'The usual order of a formal report is cover page, a short executive summary near the start, main sections, conclusions and recommendations, and the appendix with supporting papers.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: mending a weak email',
    steps: [
      { title: 'The draft', md: 'Subject: “hi”. Text: “We r waiting since long. do the needful asap!!!” It goes to forty dealers in Cc.' },
      { title: 'Subject', md: '“June stock figures needed by 4 July.” Now the reader knows the topic, the action and the date.' },
      { title: 'Address line', md: 'The dealers do not know one another, so their addresses move to Bcc. In Cc each dealer would see all forty.' },
      { title: 'Body', md: '“Dear Dealer, Please send your closing stock for 30 June by 4 July, in the attached form.” One request, stated definitely.' },
      { title: 'Ending', md: '“Yours faithfully, Imran Sheikh, Sales Officer, Malwa Ceramics”, with a phone number. The dealer knows whom to ask.' },
      { title: 'Last check', md: 'Is the form attached? Are the date and the spelling right? Only then is it sent.' },
    ],
  },
  { type: 'check', question: lessonChecks[1]! },
  {
    type: 'why',
    md: [
      '**Why draft first and correct later?**',
      'Finding ideas and finding faults are two different jobs. If you stop at each spelling slip, the thought gets away. So plan the purpose and the reader, write the draft in one go, and then edit: cut, reorder, correct. Proofread last, on the final text, because editing itself brings in new slips.',
      '',
      'Knowing the reader comes first for a reason too. A friendly reader needs only a reminder. An uninformed one needs the facts explained. An apathetic one must be shown why it matters. A hostile one will not listen until the objection has been heard. The same facts need four different letters.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'A proposal that starts in the right place',
    md: '“Your canteen throws away 30 plates of food a day. We can cut that to ten within three months. We did so at two factories last year; their figures are attached.” The opening names the client’s problem, the second line gives the solution and the benefit, and the third gives proof. A proposal that opens with the age of the firm and the number of its branches makes the client wait for all of that.',
  },
];

const cards = [
  card(1, 'c1', 'Parts of a business letter in order', 'Letterhead, inside address, salutation, body, complimentary close, signature, enclosure note. The date and the subject line are also needed; their place varies with the layout.', '“Dear Ms Iyer” (salutation) comes after the name and address of the reader (inside address).', 'Putting the signature above the complimentary close.'),
  card(2, 'c1', 'Inside address', 'The name, post and address of the receiver, written in the letter itself.', '“To: The Purchase Manager, Nilgiri Foods, Ooty.”', 'Thinking it is the sender’s address. That is the letterhead.'),
  card(3, 'c1', '“Encl.” and “cc”', '“Encl.” lists papers sent with the letter. “cc” names others who have been sent a copy.', '“Encl.: invoice no. 77. cc: The Accounts Manager.”', 'Swapping the two.'),
  card(4, 'c2', 'Letters written by a buyer', 'Enquiry (asks for price and terms), order (asks for supply), complaint (reports a fault and asks for a remedy).', '“Please supply 50 desks by 5 July” is an order.', 'Calling a request for prices an order. Nothing has been bought yet.'),
  card(5, 'c2', 'Letters written by a seller', 'Quotation (answers an enquiry with prices and terms) and recovery or collection (asks for money that is due).', '“Your bill of ₹ 48,000 has been due since May” is a recovery letter.', 'Calling a claim for damaged goods a recovery letter. That is a complaint.'),
  card(6, 'c3', 'Full block and modified block', 'Full block: everything starts at the left margin. Modified block: the date and the close move towards the right, but paragraphs are not indented.', 'If “Yours faithfully” is in line with the paragraphs, it is full block.', 'Saying that modified block indents its paragraphs.'),
  card(7, 'c3', 'Semi-block and simplified layouts', 'Semi-block: like modified block, with the first line of each paragraph indented. Simplified: no salutation and no complimentary close.', 'A letter that starts with a subject in capitals and has no “Dear Sir” is in the simplified layout.', 'Looking for “Yours faithfully” in the simplified layout.'),
  card(8, 'c3', '“Yours faithfully” or “Yours sincerely”?', 'Faithfully goes with “Dear Sir or Madam”. Sincerely goes with a greeting by name.', '“Dear Mr Khanna … Yours sincerely”.', 'Ending a letter to a named person with “Yours faithfully”.'),
  card(9, 'c4', 'Memorandum', 'A short written note inside an organisation, headed To, From, Date and Re. It has no salutation and no complimentary close. Plural: memoranda or memorandums.', 'The managing director writes to the sales manager about late reports.', 'Sending a memo to a customer.'),
  card(10, 'c4', 'Notice, agenda and minutes', 'Notice: when and where the meeting is. Agenda: the items, in order. Minutes: the record of what was decided.', '“Item 3: new warehouse” is agenda; “It was resolved to rent a warehouse” is minutes.', 'Mixing up the agenda (before) with the minutes (after).'),
  card(11, 'c4', 'Circular', 'The same written information sent to a large number of people.', 'A new price list sent to all 700 dealers.', 'Writing it as if to one person.'),
  card(12, 'c5', 'To, Cc and Bcc', 'To: those who must act. Cc: those who should know, seen by all. Bcc: a copy hidden from the others.', 'A notice to 60 customers who do not know one another goes in Bcc.', 'Putting a customer list in Cc and so revealing every address.'),
  card(13, 'c5', 'A good email subject line', 'It gives the topic, the action wanted and the date, in a few words.', '“Approval needed by 5 July: hire of a van.”', 'Writing “Hello” or “Urgent” and no topic.'),
  card(14, 'c6', 'Information and analytical reports', 'An information report gives facts only. An analytical report explains what the facts mean.', 'A list of rents is information; saying which shop is the best value, and why, is analysis.', 'Calling any report with figures analytical.'),
  card(15, 'c6', 'Statutory, routine and special reports', 'Statutory: required by law. Routine: at regular intervals. Special: called for once, on one matter.', 'A report on a fire is special; a weekly attendance report is routine.', 'Thinking a statutory report is one that comes at regular intervals.'),
  card(16, 'c6', 'Formal and informal reports', 'Formal: long, set structure, impersonal, recommendations, may go outside. Informal: short, direct, mostly internal, recommendations optional.', '“It was found that …” is formal; “I checked the lock at 9 p.m.” is informal.', 'Thinking informal means careless.'),
  card(17, 'c6', 'Executive summary and appendix', 'The summary, near the start, gives the purpose, findings and recommendations in brief. The appendix, at the end, holds supporting papers.', 'Survey forms go in the appendix; the main result goes in the summary.', 'Putting supporting papers in the summary.'),
  card(18, 'c7', 'Four kinds of audience', 'Friendly (reinforce), uninformed (explain), apathetic (show why it matters), hostile (meet the objection first).', 'Dealers who have refused a price rise are hostile.', 'Confusing uninformed (does not know) with apathetic (does not care).'),
  card(19, 'c7', 'Steps in writing', 'Decide the purpose and reader, draft, revise and edit, proofread, send.', 'Cut a paragraph while editing; catch a wrong date while proofreading.', 'Proofreading before editing.'),
  card(20, 'c7', 'Business proposal', 'A written offer to a possible client: the client’s problem, the solution, the benefits and proof that the firm can deliver.', '“Your pump failed nine times last year. We can end that.”', 'Opening with the history of one’s own firm.'),
];

const handwritten = [
  hand({
    n: 1, concept: 'c2', difficulty: 'medium', at: 'c',
    text: 'Chilika Exports received 60 torn sacks out of 400. It has already paid the full bill. It writes to the seller asking for 60 good sacks. A learner calls this a recovery letter “because something is to be recovered”. What is it?',
    answer: 'A complaint letter, because a buyer reports a fault',
    wrong: [
      ['A recovery letter, because the buyer wants its loss made good', 'Took “recovery” in its everyday sense.', 'A recovery letter is written by a seller to collect money due.'],
      ['An order letter, because 60 sacks are asked for', 'Took a replacement for a new order.', 'The buyer wants the first order put right; nothing new is being bought.'],
      ['A quotation letter, because figures are stated', 'Judged by the presence of figures.', 'A quotation gives a seller’s prices and terms.'],
    ],
    hint: 'Who writes a recovery letter, and for what?',
    why: 'The buyer reports damaged goods and asks for a remedy: a complaint. A recovery letter is the seller’s request for unpaid money.',
  }),
  hand({
    n: 2, concept: 'c4', difficulty: 'medium', at: 'a',
    text: 'Read this line: “Item 4. The committee agreed to buy two sewing machines. Gurpreet will get three quotations by 15 June.” Where does it belong?',
    answer: 'In the minutes, because it records a decision',
    wrong: [
      ['In the agenda, because it has an item number', 'Judged by the number.', 'Minutes use item numbers too. The words “agreed to buy” report a decision.'],
      ['In the notice, because it has a date', 'Judged by the date.', 'The date is for a task, not for the meeting.'],
      ['In a quotation, because prices are to be found', 'Judged by one word.', 'A quotation is a seller’s letter with prices.'],
    ],
    hint: 'Has the matter been decided or is it still to be taken up?',
    why: '“Agreed to buy” is in the past tense and names a person to act. That is a record of a decision, so it belongs in the minutes.',
  }),
  hand({
    n: 3, concept: 'c3', difficulty: 'complex', at: 'd',
    text: 'In a letter the date stands at the right, the first line of each paragraph is flush with the left margin, and “Yours sincerely” stands at the right below “Dear Sir or Madam”. Which layout is it, and what is wrong by the usual convention?',
    answer: 'Modified block; the close should be “Yours faithfully”',
    wrong: [
      ['Semi-block; the close should be “Yours faithfully”', 'Missed that the paragraphs are not indented.', 'Semi-block indents each paragraph.'],
      ['Modified block; the greeting and close match', 'Missed the mismatch.', '“Dear Sir or Madam” does not name the reader, so “faithfully” is needed.'],
      ['Full block; the date should be on the left', 'Took a different layout for an error.', 'The date and the close at the right are proper in modified block.'],
    ],
    hint: 'Settle the layout from the date and the paragraphs. Then compare the greeting with the close.',
    why: 'The date and close are at the right with no indents: modified block. An unnamed reader takes “Yours faithfully”.',
  }),
  hand({
    n: 4, concept: 'c6', difficulty: 'complex', at: 'b',
    text: 'Venkat is asked once, after a theft, to report on it. The report lists what was taken, reasons out how the thief got in and suggests a new lock. No law requires it. Which description fits?',
    answer: 'A special report that is also analytical',
    wrong: [
      ['A routine report that is also analytical', 'Overlooked the word “once”.', 'A routine report comes at regular intervals.'],
      ['A special report that gives information only', 'Overlooked the reasoning and the suggestion.', 'An information report stops at the facts.'],
      ['A statutory report that gives information only', 'Added a legal duty.', 'The facts say that no law requires it.'],
    ],
    hint: 'Ask two questions: how often, and does it explain?',
    why: 'It is called for once, so it is special. It explains how the theft took place and advises, so it is analytical. The two groupings can apply together.',
  }),
  hand({
    n: 5, concept: 'c5', difficulty: 'medium', at: 'c',
    text: 'Fatima emails a price rise to 200 dealers with all their addresses in Cc. One dealer replies to all with an angry note. Which single change would have prevented the angry note from reaching the other dealers?',
    answer: 'Putting the dealers in Bcc',
    wrong: [
      ['Putting the dealers in To', 'Moved them to another open line.', 'A reply to all goes to everyone in To as well.'],
      ['Marking the email as important', 'Added a flag.', 'A flag does not limit who gets a reply.'],
      ['Attaching the new price list', 'Added a file.', 'An attachment does not limit who gets a reply.'],
    ],
    hint: 'Which line keeps the readers from seeing or reaching one another?',
    why: 'A reply to all does not reach people who were in Bcc, because the replying dealer’s copy does not show them.',
  }),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: letters, papers and reports'),
  cardsLevel(T, 2, 'Cards: parts, kinds and layouts'),
  questionLevel(T, 3, 'recognition', 'Which document is it?', 8, 0.8, { templateIds: ['B03.letter-next', 'B03.letter-kind', 'B03.paper-kind', 'B03.report-kind'] }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(1, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Layouts, emails and reports', 10, 0.7, { templateIds: ['B03.letter-layout', 'B03.letter-conventions', 'B03.email-facts', 'B03.report-facts', 'B03.writing-choices'], handwrittenIds: hwIds(5) }),
  questionLevel(T, 7, 'complex', 'Order, match and judge', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(3, 4) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(2, 5) }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Letterhead', definition: 'The sender’s name and address at the top of a letter.' },
  { term: 'Inside address', definition: 'The receiver’s name and address as written in the letter.' },
  { term: 'Salutation', definition: 'The greeting that opens a letter, such as “Dear Sir or Madam”.' },
  { term: 'Complimentary close', definition: 'The polite ending above the signature, such as “Yours faithfully”.' },
  { term: 'Enclosure', definition: 'A paper sent along with a letter, listed after “Encl.”' },
  { term: 'Quotation', definition: 'A seller’s statement of price and terms in answer to an enquiry.' },
  { term: 'Memorandum', definition: 'A short written note used inside an organisation; plural memoranda or memorandums.' },
  { term: 'Circular', definition: 'One written message sent to a large number of people.' },
  { term: 'Agenda', definition: 'The list of items to be taken up at a meeting, in order.' },
  { term: 'Minutes', definition: 'The written record of a meeting and its decisions.' },
  { term: 'Bcc', definition: 'Blind carbon copy: an email copy hidden from the other readers.' },
  { term: 'Statutory report', definition: 'A report that the law requires.' },
  { term: 'Executive summary', definition: 'A short account, near the start of a report, of its purpose, findings and recommendations.' },
  { term: 'Appendix', definition: 'The part at the end of a report that holds supporting papers.' },
  { term: 'Proofreading', definition: 'The last check of the final text for slips.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M5',
    unitTitle: 'Business communication',
    title: 'Writing and drafting for business',
    summary: 'The parts, kinds and layouts of business letters, memos, notices, circulars, agendas and minutes, business emails, formal and informal reports, and how to plan, draft and edit for a reader.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
