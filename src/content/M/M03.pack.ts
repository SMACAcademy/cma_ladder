/**
 * M03 Organising: structure, authority and delegation: the topic pack. The steps and principles of
 * organising, formal and informal organisation, forms of organisation, authority, responsibility and
 * accountability, delegation, decentralisation and the span of management.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M03';

const concept = (id: string, title: string, oneLiner: string, ...links: string[]): Concept => ({ id, title, oneLiner, links });

let cardNo = 0;
function card(conceptId: string, front: string, back: string, example: string, usualMistake: string): Card {
  cardNo += 1;
  return { id: `${T}.card.${String(cardNo).padStart(2, '0')}`, conceptId, front, back, example, usualMistake };
}

const IDS: readonly OptionId[] = ['a', 'b', 'c', 'd'];
type Slip = readonly [text: string, mistake: string, why: string];

/** A four-option question. `slips` are in option order with the answer put in at `answer`; the first slip is the key mistake. */
function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, answer: OptionId, correct: string, slips: readonly [Slip, Slip, Slip], hint: string, explanation: string): McqQuestion {
  const at = IDS.indexOf(answer);
  const places = IDS.filter((x) => x !== answer);
  const texts = slips.map((s) => s[0]);
  return {
    id,
    templateId: id.startsWith('lesson') ? 'lesson' : 'hw',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [],
    hints: [hint],
    working: [{ title: 'Reasoning', text: explanation }],
    explanation,
    options: [...texts.slice(0, at), correct, ...texts.slice(at)].map((t, i) => ({ id: IDS[i] as OptionId, text: t })),
    answer,
    errors: slips.map(([, mistake, why], i) => ({ value: places[i] as OptionId, mistake, why, ...(i === 0 ? { key: true as const } : {}) })),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;

const TITLE = 'Organising: structure, authority and delegation';
const SUMMARY =
  'How work, people and power are arranged: the principles of a sound structure, line, staff, functional and committee forms, authority and answerability, passing power down, and how many people one superior can direct.';
const LEVEL_TITLES = ['Lesson: from one tailor to sixty', 'Cards: structure and authority', 'Spot the idea', 'First practice', 'Principles, staff and span', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'Organising and its principles', 'Find the work, group it, link the posts and give power, following principles such as one boss for each person.', 'c3', 'c7'),
  concept('c2', 'Formal and informal organisation', 'One is planned by management; the other grows from personal ties.', 'c1'),
  concept('c3', 'Forms of organisation', 'Line, line and staff, functional and committee forms differ in who may command.', 'c1', 'c4'),
  concept('c4', 'Authority, responsibility, accountability', 'The right to decide, the duty to perform and the need to answer for results.', 'c5'),
  concept('c5', 'Delegation', 'Settle the result, assign duties, grant authority and make the person answerable.', 'c4', 'c6'),
  concept('c6', 'Centralisation and decentralisation', 'Whether the right to decide stays at the top or is spread through all levels.', 'c5'),
  concept('c7', 'Span of management', 'How many people one superior can direct; narrow spans make tall structures.', 'c1', 'c6'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From one tailor to sixty**',
      'Meera begins with one sewing machine and no need for a structure. Five years later there are sixty workers. Who cuts? Who buys cloth? Whom does a worker ask? **Organising** answers these questions.',
      '',
      'The steps are: identify the work, group it, fix who reports to whom, provide for measurement and control, delegate authority, and coordinate the parts.',
      '',
      'Some principles keep the structure sound. **Unity of command**: one person, one boss. **Scalar chain**: an unbroken line of authority from top to bottom. **Parity**: power equal to duty. **Specialisation**: one kind of work for each person or group. **Span**: only as many subordinates as one superior can handle.',
      '',
      'This planned structure is the **formal** organisation. Friends who drink tea together form an **informal** one. No chart shows it, yet news travels fast through it.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four forms of organisation',
      head: ['Form', 'Who commands?', 'Strength', 'Weakness'],
      rows: [
        ['Line', 'One superior at each level', 'Simple and clear', 'Heads are overloaded'],
        ['Line and staff', 'The line; staff only advise', 'Expert advice with one boss', 'Line and staff may clash'],
        ['Functional', 'Each specialist, on one function', 'Expert guidance for workers', 'A worker has many bosses'],
        ['Committee', 'A group, together', 'Pooled knowledge', 'Slow, and no one is clearly to blame'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Worked example: handing over the purchase of cloth',
    steps: [
      { title: 'Settle the result expected', md: 'Meera wants cloth to arrive on time and at 5% less cost than last year.' },
      { title: 'Assign the duties', md: 'Anwar will find sellers, compare prices and place orders.' },
      { title: 'Grant authority', md: 'Anwar may sign orders up to ₹ 2,00,000 and choose the seller.' },
      { title: 'Create accountability', md: 'Anwar will report to Meera each month and answer for the result.' },
      { title: 'See what stays with Meera', md: 'Meera still answers to the family that owns the business. Authority has moved; final responsibility has not.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why can responsibility not be handed over?**',
      'Suppose it could. A manager would pass on every hard task along with the blame, the next person would do the same, and in the end nobody would answer to the owners. So the rule is simple: authority moves **down**, and each person goes on answering **up** for the work, whoever does it.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**How far to spread power, and how many to direct**',
      'If one manager lets one clerk sign receipts, that is delegation. If the whole firm, as a policy, lets every level decide its own matters, that is **decentralisation**. Opening branches in ten cities is not decentralisation if head office still decides everything.',
      '',
      'The **span of management** is the number of people one superior directs. A narrow span gives close guidance but many levels. A wide span gives few levels but a heavy load.',
      '',
      'Graicunas showed why the load grows so fast. With n subordinates there are n direct single relationships, n × (n − 1) cross relationships and n × (2 to the power n − 1, less 1) direct group relationships. With 4 subordinates: 4 + 12 + 28 = 44. Add just one more person and the total jumps to 100.',
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson:M03:01', 'c4', 'easy', 'Meera lets Anwar buy cloth. A batch arrives late, and the owners ask who answers to them. Who does?', 'b', 'Meera, who delegated the work', [
      ['Anwar, as the power was passed on', 'Thought responsibility moved with authority.', 'Anwar answers to Meera; Meera still answers to the owners.'],
      ['The seller of the cloth', 'Went outside the structure.', 'The seller has a contract, not a place in the chain of authority.'],
      ['Nobody, as it was delegated', 'Let delegation wipe out the duty.', 'Delegation never removes responsibility.'],
    ], 'Which way does responsibility flow?', 'Authority can be delegated, but the one who delegates still answers upward.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'Steps of organising', 'Identify the work, group it, fix reporting lines, provide for control, delegate authority, coordinate.', 'Placing hiring, training and pay in one department is grouping.', 'Naming departments before listing the work.'),
  card('c1', 'Unity of command and scalar chain', 'Unity of command: each person has one boss. Scalar chain: authority runs down link by link without a gap.', 'Three bosses for one typist breaks the first; skipping the foreman breaks the second.', 'Using the two names for the same thing.'),
  card('c1', 'Parity of authority and responsibility', 'The power given should equal the duty given.', 'One who answers for quality may stop a faulty batch.', 'Giving a target without the power to reach it.'),
  card('c2', 'Formal organisation', 'Planned by management, with set posts, duties, powers and rules.', 'The purchase department on the chart.', 'Thinking that authority belongs to the person and not to the post.'),
  card('c2', 'Informal organisation', 'Grows by itself from personal ties and is not on the chart.', 'A tea group with members from four departments.', 'Thinking that a good manager can or should wipe it out.'),
  card('c3', 'Line organisation', 'One vertical chain of command with no specialists.', 'Owner to manager to foreman to worker.', 'Forgetting that it overloads department heads.'),
  card('c3', 'Line and staff organisation', 'The line commands; specialists advise.', 'A legal adviser suggests; the works manager decides.', 'Letting staff give orders, which is the functional form.'),
  card('c3', 'Functional organisation', 'Each specialist commands workers on one function. Taylor split the foreman’s work among eight specialists.', 'One boss for speed, another for repairs, a third for discipline.', 'Forgetting that it breaks unity of command.'),
  card('c3', 'Taylor’s eight specialists', 'Planning room: route clerk, instruction card clerk, time and cost clerk, shop disciplinarian. Shop floor: gang boss, speed boss, repair boss, inspector.', 'The repair boss keeps machines oiled and working.', 'Placing the disciplinarian on the shop-floor side.'),
  card('c3', 'Kinds of committees', 'Line: decides. Staff: advises. Standing: permanent. Ad hoc: ends with its task.', 'A group formed to study one fire is ad hoc.', 'Thinking that every committee can take binding decisions.'),
  card('c4', 'Authority', 'The official right to decide and give orders. It belongs to the post and flows down.', 'A branch manager may approve loans up to ₹ 2,00,000.', 'Mixing it up with personal charm.'),
  card('c4', 'Responsibility and accountability', 'Responsibility is the duty to do the task. Accountability is answering to a superior for the results.', 'Packing 500 boxes a day is a duty; explaining a shortfall is answering for it.', 'Thinking either of them starts only when things go wrong.'),
  card('c5', 'Steps of delegation', 'Settle the results expected, assign duties, grant authority, create accountability.', '“You may spend up to ₹ 30,000” grants authority.', 'Assigning a task and forgetting the power to do it.'),
  card('c5', 'Why delegation fails', 'Managers may love power, doubt the team, fear being outshone or lack controls. Subordinates may fear mistakes, be overloaded or see no reward.', 'A clerk who asks about every small bill is playing safe.', 'Blaming only the manager.'),
  card('c6', 'Centralisation and decentralisation', 'The right to decide is kept at the top, or spread through all levels.', 'If the director chooses even the envelopes, the firm is centralised.', 'Taking many branches as proof of decentralisation.'),
  card('c6', 'Delegation and decentralisation', 'Delegation: between two people, necessary, a process. Decentralisation: across the firm, optional, an end result.', 'One clerk may sign receipts; or every level decides its own matters.', 'Treating them as two names for one thing.'),
  card('c7', 'Narrow and wide spans', 'Narrow: close guidance, more levels, slower messages. Wide: fewer levels, heavier load.', 'Sixty clerks under one head on hard work is too wide.', 'Thinking that a narrow span gives a flat structure.'),
  card('c7', 'Graicunas’s formula', 'Total = n × (2 to the power n − 1, plus n − 1). It adds direct single, cross and direct group relationships.', '4 subordinates: 4 × (8 + 3) = 44.', 'Using n as the power in place of n − 1.'),
  card('c3', 'Kinds of staff', 'Personal staff help one manager. Specialised staff give expert help in one field to every department. General staff are experts from several fields who advise the top.', 'A private secretary; a personnel section; a panel of finance, legal and technical advisers.', 'Calling a head who commands workers a staff officer.'),
  card('c5', 'Principles of delegation', 'Match power with duty. Give one superior for one task. Settle at your own level what you have the power to settle (authority level principle). Final responsibility stays with the one who delegates (absoluteness of responsibility).', 'With power up to ₹ 10,000, a bill of ₹ 4,000 is settled and not sent up.', 'Sending small matters up to avoid blame.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c3', 'easy', 'A quality expert tells a machine operator, “Stop the machine.” The operator says, “You may advise my foreman, but only the foreman can order me.” Which form of organisation is this?', 'c', 'Line and staff organisation', [
    ['Functional organisation', 'Gave the expert the power to command.', 'In that form the expert could order the operator on quality.'],
    ['Line organisation', 'Missed the expert.', 'A pure line structure has no specialists.'],
    ['Committee organisation', 'Saw a group deciding.', 'Nobody is deciding in a meeting.'],
  ], 'May the expert give orders?', 'The expert advises while the line commands.'),
  mcq(hw(2), 'c1', 'medium', 'A warehouse supervisor must answer for every theft but may not lock the gates, choose the guards or check bags. Which principle is broken?', 'a', 'Parity of authority and responsibility', [
    ['Unity of command', 'Looked for a second boss.', 'Only the lack of power is described.'],
    ['Span of management', 'Looked for too many subordinates.', 'No number of people is mentioned.'],
    ['Specialisation', 'Looked for mixed kinds of work.', 'The job is of one kind: guarding the store.'],
  ], 'Compare the duty with the power.', 'The duty is heavy but the power to carry it out is missing.'),
  mcq(hw(3), 'c6', 'medium', 'A bank opens forty branches. Every loan, however small, is still decided at its head office. Which description is right?', 'd', 'Spread out in place, centralised in authority', [
    ['Decentralised, as it has forty branches', 'Took places for powers.', 'What counts is where decisions are made.'],
    ['Delegated, as each branch has its own manager', 'Took a post for a power.', 'The branch managers have no right to decide on loans.'],
    ['Decentralised, as customers are served locally', 'Took service for decisions.', 'Local service can go with central decisions.'],
  ], 'Where are loans decided?', 'Branches are spread out, but the right to decide has stayed at the head office.'),
  mcq(hw(4), 'c7', 'medium', 'A firm cuts the number of workers under each supervisor from 20 to 5 but keeps the same number of workers. What is the most likely effect?', 'b', 'More supervisors and more levels', [
    ['Fewer supervisors and fewer levels', 'Reversed the effect.', 'If each directs fewer people, more supervisors are needed.'],
    ['No change in cost or levels', 'Missed that supervisors are paid.', 'Extra supervisors add cost and need managers above them.'],
    ['Faster messages from top to bottom', 'Forgot the extra levels.', 'More levels usually slow messages down.'],
  ], 'How many supervisors are now needed?', 'A narrow span makes the structure taller: more superiors, more levels and more cost.'),
  mcq(hw(5), 'c5', 'complex', 'A manager lets an assistant plan staff training, names the result wanted and gives a budget. But the assistant is never asked to report on it, and money is wasted. Which part of delegation was left out?', 'c', 'Creating accountability', [
    ['Granting authority', 'Missed the budget.', 'The assistant was given money to use.'],
    ['Assigning duties', 'Missed the task.', 'The duty was clear: plan staff training.'],
    ['Settling the results expected', 'Missed the stated result.', 'The manager named the result wanted.'],
  ], 'Tick off the four steps one by one.', 'Result, duty and power were given, but the assistant was never made to answer for the performance.'),
  mcq(hw(6), 'c7', 'complex', 'A superior with 4 direct subordinates is given 1 more. By the formula of Graicunas, by how much does the total number of relationships rise?', 'a', '56', [
    ['1', 'Counted only the new direct relationship.', 'Cross and group relationships grow as well.'],
    ['8', 'Counted only the new cross relationships.', 'These rise from 12 to 20, but direct and group ones also grow.'],
    ['100', 'Gave the new total.', 'The question asks for the rise, so take away the old total.'],
  ], 'Work out the total for 4 and for 5.', 'For 4: 4 × (8 + 3) = 44. For 5: 5 × (16 + 4) = 100. The rise is 56.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Organising', definition: 'Arranging work, people and authority so that goals can be reached.' },
  { term: 'Unity of command', definition: 'Each person takes orders from only one superior.' },
  { term: 'Scalar chain', definition: 'The unbroken line of authority from the top to the lowest level.' },
  { term: 'Staff', definition: 'Specialists who advise and help the line but do not command it.' },
  { term: 'Authority', definition: 'The official right of a post to decide and give orders.' },
  { term: 'Responsibility', definition: 'The duty to carry out the work assigned.' },
  { term: 'Accountability', definition: 'Having to answer to a superior for the results of the work.' },
  { term: 'Delegation', definition: 'Passing part of one’s authority to a subordinate while still answering for the work.' },
  { term: 'Decentralisation', definition: 'Spreading the right to decide through all levels as a policy.' },
  { term: 'Span of management', definition: 'The number of subordinates whom one superior directs.' },
  { term: 'Ad hoc committee', definition: 'A temporary group formed for one task and closed when it is done.' },
  { term: 'Informal organisation', definition: 'The network of personal ties that grows among people at work.' },
];

// ---------------------------------------------------------------- ladder

const idsAt = (...levels: Difficulty[]) => handwritten.filter((q) => levels.includes(q.difficulty)).map((q) => q.id);

const ladder = [
  lessonLevel(T, 1, LEVEL_TITLES[0]),
  cardsLevel(T, 2, LEVEL_TITLES[1]),
  questionLevel(T, 3, 'recognition', LEVEL_TITLES[2], 10, 0.8, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 4, 'practice', LEVEL_TITLES[3], 8, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium'], handwrittenIds: idsAt('easy') }),
  questionLevel(T, 5, 'guided', 'Guided practice', 6, 0.7, { kinds: ['mcq'], difficulty: ['medium'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', LEVEL_TITLES[4], 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: idsAt('medium') }),
  questionLevel(T, 7, 'complex', LEVEL_TITLES[5], 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: idsAt('complex') }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  // The Foundation exam gives 50 questions an hour: 72 seconds each.
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

export const pack = definePack({
  topic: { id: T, courseId: 'P04', unitId: 'P04-M5', unitTitle: 'Fundamentals of management', title: TITLE, summary: SUMMARY, theory: true },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
