/**
 * S13 Business process re-engineering: the topic pack. What it is, how it differs from small improvements, when it is
 * called for, rules for a new design, figures of a process, and dangers.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { LOAN_ALT, loanPicture } from './S13.drawing';

const T = 'S13';

const concepts: Concept[] = [
  { id: 'c1', title: 'The idea of re-engineering', oneLiner: 'Ask why a process exists and design it anew, for a leap in cost, quality, service or speed.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Leap or small steps', oneLiner: 'Improvement polishes the old way, and software may only speed it up; re-engineering replaces it.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'When to re-engineer', oneLiner: 'In deep trouble, with trouble in sight, or from strength to move further ahead.', links: ['c2', 'c6'] },
  { id: 'c4', title: 'Rules for a new process', oneLiner: 'Join jobs, let workers decide, keep the natural order, drop needless checks, give one contact.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'A process in figures', oneLiner: 'Working time against total time, average time for a case, and the amount from which a check pays.', links: ['c4'] },
  { id: 'c6', title: 'Dangers', oneLiner: 'Hidden knowledge gets lost, people fear for their posts, and the work proves harder than planned.', links: ['c3', 'c4'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'In the example, a manager suggests giving each of the five desks a faster computer, so that the 90 minutes of work fall to 60. The waits between the desks stay as they are. How much of the six days (48 working hours) would be saved?',
    hints: ['Only the working time gets shorter.'],
    working: '90 − 60 = 30 minutes, that is half an hour of 48.',
    explanation: 'Half an hour of 48 is about 1%. The time lies in the waits.',
    choices: [
      ['A third, as the work is a third faster', 'Applied the saving to the whole time.', 'Only 90 of 2,880 minutes are work.', 'key'],
      'Half an hour, so almost nothing',
      ['Two days, one for each hand-over', 'Took the waits away.', 'The five desks and the waits between them stay.'],
      ['Nothing at all, as computers cannot save time', 'Went too far.', 'Half an hour is saved. It is only very little.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the new design, plain loans go to one adviser and difficult ones to an adviser with an expert. Which rule of process design is behind this split?',
    hints: ['Do all cases take the same way?'],
    working: 'Two kinds of cases take two different ways.',
    explanation: 'A process may have several versions. The many plain cases need not wait for experts.',
    choices: [
      'A process may have several versions',
      ['Every check must be made twice', 'Named the opposite of a good rule.', 'Checks are kept only where they pay.', 'key'],
      ['All cases must take the same way', 'Turned the rule round.', 'It was so before, and plain cases waited.'],
      ['Decisions belong to the head office', 'Turned another rule round.', 'The adviser decides on the spot.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Why does a loan need six days?**',
      'Follow one application through the office. It is picked up, typed in, checked, priced and written out. The people work on it for 90 minutes. For the rest of six days it lies in trays.',
      '',
      '**Business process re-engineering (BPR)** asks: If we opened tomorrow and had no desks yet, how would we do it? The idea was made known by Michael Hammer and James Champy. Four words hold it together.',
      '- **Fundamental**: Why do we do this at all?',
      '- **Radical**: Do not mend the old way. Draw a new one.',
      '- **Dramatic**: Aim at a leap in cost, quality, service or speed, and not at three per cent.',
      '- **Process**: Look at the whole way to the customer and not at one department.',
    ].join('\n'),
  },
  { type: 'diagram', svg: loanPicture(), alt: LOAN_ALT },
  {
    type: 'example',
    title: 'Worked example: loans in 90 minutes',
    md: [
      '**1. Measure.** Working time: 10 + 15 + 30 + 20 + 15 = **90 minutes**. Total time: 6 days × 8 hours = 48 hours = **2,880 minutes**. Share of work: 90 ÷ 2,880 = **3.1%**.',
      '',
      '**2. Ask why.** Why five desks? Because once only specialists had the right files. Today all data are on one screen. Why experts for all cases? In truth only one case in ten is difficult.',
      '',
      '**3. Draw anew.** One trained adviser does the whole case. For the difficult tenth, an expert is called.',
      '',
      '**4. Work out the gain.** Plain cases now take 2 hours with a short wait, difficult ones 20 hours. Average: 0.9 × 2 + 0.1 × 20 = 1.8 + 2 = **3.8 hours** instead of 48.',
      '',
      'Nobody works faster than before. The gain comes from the waits that fall away.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Improve in small steps, or design anew?',
      head: ['Question', 'Continuous improvement', 'Re-engineering'],
      rows: [
        ['Starting point', 'The present process', 'A clean sheet'],
        ['Size of the gain', 'Small, again and again', 'A leap'],
        ['Reach', 'Often one desk or team', 'The whole process, across departments'],
        ['Who drives it?', 'Everyone in daily work', 'The top, with a team'],
        ['Risk', 'Low', 'High'],
        ['Suits', 'A sound process', 'Deep trouble, trouble in sight, or a wish for a larger lead'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Rules for the new way**',
      '- **Join jobs.** One person does what used to pass through many hands.',
      '- **Let those decide who do the work.** No waiting for a superior.',
      '- **Keep the natural order.** A step starts when its input is there, side by side with others.',
      '- **Allow several versions.** Plain cases do not take the way of difficult ones.',
      '- **Work where it makes the most sense**, even at a supplier’s or a customer’s.',
      '- **Keep only checks that pay**, and those that the law demands. Enter each thing once, so that nothing has to be compared.',
      '- **Give the customer one contact**: a case manager.',
      '- **Share data.** Branches decide, and the centre still sees the whole.',
      '',
      '**Take care: a computer is not yet a new process.** If twelve signatures are now collected by screen, twelve needless steps have become faster, and they are still needless.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'How to go about it, and what can go wrong',
    steps: [
      { title: 'Choose one process', md: 'Take the one that matters most to customers. Several at once overtax the firm.' },
      { title: 'Understand the old way', md: 'Follow real cases. Even buying paper turns out to be complex, and many **routines work without anyone knowing them fully**. If you sweep them away unseen, you may lose abilities that took years to grow.' },
      { title: 'Speak with the people', md: 'Whoever fears for a post keeps silent. Say early what will change, and offer training.' },
      { title: 'Draw, try, switch', md: 'Test the new way with a part of the cases. Then change **skills and pay** too, as someone who handles whole cases must not be paid by the number of forms.' },
      { title: 'Keep going', md: 'After the leap, improve in small steps. The top must stand behind the change to the end, as disputes between departments will come.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why did nobody notice the six days?**',
      'Because each desk was quick. Every head could prove it: “With us, a file takes half an hour at most.” The waiting took place **between** the desks, and nobody was in charge of that.',
      '',
      'Processes grow like this: a fault happens, so someone adds a check. A form is lost, so someone adds a list. Each step had a good reason once. Hardly ever does anyone ask whether the reason still holds. Re-engineering is above all this question.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Business process re-engineering (BPR)', 'Rethinking a process from its purpose and designing it anew, for a leap in results.', 'A loan in hours instead of days.', 'Using the word for any change in the office.'),
  card('c1', 'Four words of BPR (Hammer and Champy)', 'Fundamental, radical, dramatic, process.', 'Why at all? New design. A leap. The whole way.', 'Thinking of one department only.'),
  card('c1', 'Business process', 'A chain of steps that ends in something of value to a customer.', 'From the first call to the money in the account.', 'Mixing it up with a department.'),
  card('c1', 'Aims of BPR', 'A leap in cost, quality, service and speed.', 'Repairs in 2 days instead of 20.', 'Aiming at a gain of 3%.'),
  card('c2', 'BPR and continuous improvement', 'One replaces the old way in a leap; the other polishes it in many small steps.', 'New way of claims; then a second saved each week.', 'Thinking that one rules out the other.'),
  card('c2', 'BPR and automation', 'Software can make a new way possible. On its own it only speeds up the old one.', 'Twelve signatures by screen are still twelve.', 'Taking a new computer for a new process.'),
  card('c2', 'BPR and structure', 'BPR changes how work flows. It is not a type of structure.', 'It can serve a turnaround strategy.', 'Listing it beside functional and matrix.'),
  card('c3', 'Three reasons for BPR', 'Deep trouble now; trouble in sight; strength that is to grow.', 'Losses; a new law in 18 months; a leader who wants a larger lead.', 'Thinking that only failing firms do it.'),
  card('c4', 'Joining jobs', 'One person does what several did before, so hand-overs fall away.', 'Order, stock and bill at one desk.', 'Leaving out the training for the wider task.'),
  card('c4', 'Several versions of a process', 'Plain and difficult cases take different ways.', 'A gate of its own for hand baggage.', 'Building one way for the most difficult case.'),
  card('c4', 'Checks in a new process', 'Keep a check if it saves more than it costs or if the law demands it.', 'A ₹ 300 check on a ₹ 500 bill goes.', 'Dropping a check that is a legal duty.'),
  card('c4', 'Case manager', 'The single contact for a customer in a complex process.', 'One adviser speaks for 14 offices.', 'Thinking that this person does all the work.'),
  card('c5', 'Share of working time', 'Working time ÷ total time × 100', '90 ÷ 2,880 = 3.1%', 'Counting days of 24 hours when working days are meant.'),
  card('c5', 'Average time with two paths', 'Share × time of each path, added up.', '0.9 × 2 + 0.1 × 20 = 3.8 hours', 'Taking the plain average, (2 + 20) ÷ 2.'),
  card('c5', 'Amount from which a check pays', 'Cost of a check ÷ (share faulty × share of excess)', '₹ 100 ÷ (5% × 20%) = ₹ 10,000', 'Taking every paper to be faulty.'),
  card('c6', 'Hidden routines', 'Ways of working that nobody has written down and nobody knows in full.', 'The old blender’s pinch of wet leaves.', 'Drawing a new way without watching the old one.'),
  card('c6', 'Dangers of BPR', 'Complexity, fear among staff, lost abilities, too many processes at once, no support from the top.', '17 people take part in buying screws.', 'Expecting quick savings.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The team that is to re-engineer the repairs at a bicycle works meets for the first time. Which question should be on the board?',
    hints: ['It asks for the purpose and not for the speed.'],
    working: 'Re-engineering starts with the purpose of the process.',
    explanation: 'Only when it is clear what the customer needs can one judge which steps are needed.',
    choices: [
      ['How can the third desk write its form in half the time?', 'Kept the old way.', 'Perhaps neither the desk nor the form is needed.', 'key'],
      ['Which colour should the repair form have in future?', 'Turned to a trifle.', 'It has no effect on the result.'],
      'What does a customer with a broken bicycle need from us?',
      ['Which department is to blame for the long wait?', 'Looked for someone to blame.', 'The wait arises between the departments.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A visa needs four steps of 12, 8, 25 and 15 minutes. From start to end it takes 5 working days of 8 hours. What percentage of the time is it being worked on?',
    hints: ['Add up the steps and turn the days into minutes.'],
    working: '12 + 8 + 25 + 15 = 60 minutes. 5 × 8 × 60 = 2,400 minutes. 60 ÷ 2,400 = 2.5%',
    explanation: 'For 97.5% of the time the application is waiting.',
    choices: [
      ['0.83%', 'Reckoned with days of 24 hours.', '60 ÷ 7,200 = 0.83%. The question speaks of working days of 8 hours.', 'key'],
      ['1.04%', 'Took the longest step only.', '25 ÷ 2,400 = 1.04%. All four steps count.'],
      '2.5%',
      ['12.5%', 'Compared 60 minutes with one day.', '60 ÷ 480 = 12.5%. The case takes five days.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A cold store earns well. In two years, a rule will ask for a temperature record of every single box, which its paper lists cannot give. Its head wants to design the whole way of a box anew now. Which reason for re-engineering is this?',
    hints: ['Does the damage exist already?'],
    working: 'Today all is well. The danger is known and lies two years ahead.',
    explanation: 'The firm acts because it sees trouble coming.',
    choices: [
      ['It is in deep trouble already', 'Took the future for the present.', 'At present it earns well.', 'key'],
      ['It is strong and has nothing to fear', 'Overlooked the rule.', 'The rule would hit the present way of working.'],
      ['There is no reason to do anything', 'Waited too long.', 'The paper lists cannot meet the rule.'],
      'It sees trouble coming',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'An office checks every refund at a cost of ₹ 90. Four per cent of the refunds are too high, and then by 30% of their amount. A check finds every excess, which is then saved. A check saves on average: amount × share of refunds too high × share of excess. From which amount upwards does it save at least what it costs?',
    hints: ['What does a check save on average per rupee?'],
    working: 'Of each rupee checked, 4% × 30% = 1.2% is saved on average. ₹ 90 ÷ 1.2% = ₹ 7,500',
    explanation: 'Refunds below ₹ 7,500 are better paid at once, with a check of a small sample only.',
    choices: [
      ['₹ 300', 'Took every refund to be too high.', '₹ 90 ÷ 30% = ₹ 300. Only 4 of 100 are too high.', 'key'],
      ['₹ 2,250', 'Took the whole refund as saved.', '₹ 90 ÷ 4% = ₹ 2,250. Only the excess of 30% is saved.'],
      '₹ 7,500',
      ['₹ 3,214', 'Took the sound part of the refund for the excess.', '₹ 90 ÷ (4% × 70%). What is saved is the 30% that are too much and not the rest.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A hospital has its discharge of patients designed anew by a team from outside in three weeks. On paper the time falls from 9 to 2 hours. In practice it rises to 11. The nurses say: “Nobody asked us why we wait for the pharmacy.” What would have been the best remedy beforehand?',
    hints: ['Who knew the cause of the wait?'],
    working: 'The team did not know a cause that the nurses knew. It should have watched the old way with them and tried the new one on a ward.',
    explanation: 'Those who do the work know what stands in no rule. A trial would have shown the gap early.',
    choices: [
      ['A new software for the drawing of processes', 'Looked to a tool.', 'The drawing was fine. It lacked knowledge.', 'key'],
      'Watch the old way with the nurses and try the new one on a ward',
      ['An order that nurses must finish within 2 hours', 'Gave orders instead of removing the cause.', 'The wait for the pharmacy would remain.'],
      ['A second team from outside to check the first', 'Asked again those who cannot know.', 'It would not have known about the pharmacy either.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'why a loan needs six days',
  cards: 'idea, rules, figures and dangers',
  know: { title: 'Know the idea', from: ['true-of-reengineering', 'which-mark-of-the-idea', 'pick-leap-or-small-steps', 'which-reason-to-reengineer', 'match-process-words'] },
  easy: [1],
  guided: { title: 'Rules and figures, step by step', from: ['which-rule-jobs-and-order', 'share-of-time-worked', 'which-rule-place-and-checks', 'average-time-after-redesign'], hw: [2] },
  first: { title: 'A new design for a process', from: ['which-rule-jobs-and-order', 'which-rule-place-and-checks', 'new-way-or-old-way-faster', 'true-of-process-design', 'choose-the-new-design'] },
  second: { title: 'Reasons, figures and dangers', from: ['true-of-the-dangers', 'what-went-wrong', 'average-time-after-redesign', 'amount-from-which-a-check-pays', 'tf-reengineering'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Business process', definition: 'A chain of steps that ends in something of value to a customer.' },
  { term: 'Business process re-engineering (BPR)', definition: 'Rethinking a process from its purpose and designing it anew, for a leap in cost, quality, service or speed.' },
  { term: 'Continuous improvement', definition: 'Making a present process better in many small steps.' },
  { term: 'Clean sheet', definition: 'A design that starts as if nothing existed yet.' },
  { term: 'Process map', definition: 'A drawing of all steps, hand-overs and waits.' },
  { term: 'Hand-over', definition: 'The point at which work passes from one person to another.' },
  { term: 'Case manager', definition: 'The one person to whom a customer turns in a complex process.' },
  { term: 'Reconciliation', definition: 'Comparing two records of the same thing.' },
  { term: 'Routine', definition: 'A way of working that people follow without thinking about it.' },
  { term: 'Turnaround strategy', definition: 'A plan to lead a failing firm back to profit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M10',
    unitTitle: 'Formulation and implementation of strategy',
    title: 'Business process re-engineering',
    summary:
      'Designing a process anew instead of polishing it: the idea, the difference from continuous improvement and from automation, when it is called for, rules for a new process, working time against waiting time, checks that pay, and the dangers.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
