/**
 * M05 Communication, coordination and collaboration: the topic pack. How managers use communication,
 * its direction, barriers and cures; what coordination is and its principles; and what makes
 * collaboration work, with its four modes.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M05';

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

const TITLE = 'Communication, coordination and collaboration';
const SUMMARY =
  'How managers keep people informed, fit separate efforts together and work with others inside and outside the firm: the flow of messages, barriers and cures, principles of coordination and four modes of collaboration.';
const LEVEL_TITLES = ['Lesson: the wedding order', 'Cards: working as one', 'Spot the idea', 'First practice', 'Channels, cures and factors', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'Communication in management', 'A message is encoded, carried, decoded and answered; every function of management depends on it.', 'c2', 'c3'),
  concept('c2', 'Direction and channels', 'Down, up or across by official lines, or through the informal grapevine.', 'c1'),
  concept('c3', 'Barriers and remedies', 'Filtering, selective hearing, wording, emotions, overload, gestures and haste, each with its cure.', 'c1'),
  concept('c4', 'Nature of coordination', 'Fitting together the efforts of a group for one purpose; the essence of management.', 'c5', 'c1'),
  concept('c5', 'Principles of coordination', 'Start early, never stop, meet in person, weigh effects, inform well and state clear goals.', 'c4'),
  concept('c6', 'What makes collaboration work', 'Example from the top, freely given help, trained skills, trust, clear roles and able leaders.', 'c7', 'c4'),
  concept('c7', 'Four modes of collaboration', 'Open or closed entry, and one decider or many, give four modes.', 'c6'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A wedding order that nearly failed**',
      'Leela runs a catering firm. A wedding for 800 guests is booked for Sunday. Leela tells the kitchen, “Start early.” The kitchen hears 8 a.m.; Leela means 4 a.m. Nobody asks a question. That is a failure of **communication**.',
      '',
      'A sender puts an idea into words (**encoding**) and sends it through a **medium**. The receiver works out the meaning (**decoding**) and replies (**feedback**). Anything that disturbs the message is **noise**. Without feedback, Leela could not know that the kitchen had misunderstood.',
      '',
      'Managers need communication in every function: to share goals, explain duties, find people, lift spirits and report results. It flows **down**, **up** and **across**, and also through the informal **grapevine**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Barriers at the catering firm and their cures',
      head: ['Barrier', 'What happened', 'Cure'],
      rows: [
        ['Filtering', 'A cook hid the news of spoilt milk', 'Build trust so that bad news is safe to tell'],
        ['Semantic barrier', '“Early” meant two different hours', 'Use plain and exact words'],
        ['Information overload', '70 messages came in one morning', 'Send only what is needed'],
        ['Emotions', 'An angry driver misheard a request', 'Wait until feelings cool'],
        ['Mismatched cues', '“No problem,” said with a scowl', 'Match gestures with words'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Worked example: coordinating the wedding order',
    steps: [
      { title: 'State one clear objective', md: 'Hot lunch for 800 guests at 12.30 p.m. on Sunday.' },
      { title: 'Begin early', md: 'On Monday, while the menu is still being planned, buying, cooking and transport sit together.' },
      { title: 'Weigh the effect on others', md: 'If cooking ends at 11 a.m., vans must be free from 11 a.m. Any change by one section is checked with the others.' },
      { title: 'Meet in person and share facts', md: 'Leela talks to each section head face to face, and all get the same timetable.' },
      { title: 'Keep going', md: 'A ten-minute meeting is held every day until Sunday, and again for the next order.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is goodwill not enough?**',
      'Leela’s staff like one another and gladly help. That is **cooperation**. Yet if the vans come at 9 a.m. and the food is ready at 11, all that goodwill cannot serve lunch on time. Someone must fit the amount, timing and quality of the work together. That conscious effort is **coordination**. It is not a separate function. It runs through planning, organising, staffing, leading and controlling, and so it is called the essence of management.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Working with others**',
      'Large teams of experts do not work together by magic. It helps when the top people set an example, seniors mentor freely, relationship skills are taught, some members already trust one another, roles are clear and leaders are good at both task and people.',
      '',
      'When a firm works with outsiders, two questions fix the mode. **Who may join?** Anyone (open) or a chosen few (closed). **Who decides?** One firm (hierarchical) or all together (flat).',
      '',
      '- Open, one decides: **innovation mall**.',
      '- Open, all decide: **innovation community**.',
      '- Closed, one decides: **elite circle**.',
      '- Closed, all decide: **consortium**.',
    ].join('\n'),
  },
  {
    type: 'check',
    question: mcq('lesson:M05:01', 'c7', 'easy', 'Leela picks five known chefs, asks each for a new dessert and alone chooses one. Which mode of collaboration is this?', 'd', 'Elite circle', [
      ['Consortium', 'Took a chosen group for equal partners.', 'In a consortium the chefs would share the decision.'],
      ['Innovation mall', 'Took a closed group for an open call.', 'In a mall anyone could send a dessert.'],
      ['Innovation community', 'Got both questions wrong.', 'Entry is closed here, and one person decides.'],
    ], 'Who may join, and who decides?', 'Entry is by invitation and one party decides, which makes an elite circle.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'Elements of communication', 'Sender, encoding, message, medium, decoding, receiver, feedback, and noise that disturbs.', 'Choosing plain words is encoding; reading them is decoding.', 'Mixing up encoding and decoding.'),
  card('c1', 'Why managers communicate', 'To share goals, explain duties, find and train people, motivate, and report results.', '“We made 460 of 500 units” serves control.', 'Thinking that sending a message is the same as being understood.'),
  card('c2', 'Downward, upward, horizontal', 'Down: orders and policies. Up: reports and ideas. Across: between equals.', 'A suggestion box carries ideas upward.', 'Calling talk between two heads of equal rank upward.'),
  card('c2', 'Formal and informal communication', 'Formal: follows official lines and leaves a record. Informal: spreads through personal ties; quick but may distort.', 'A circular is formal; lunch talk is informal.', 'Trying to end rumours by punishment and not by facts.'),
  card('c3', 'Filtering and selective perception', 'Filtering: the sender hides or colours facts. Selective perception: the receiver notices only what is of interest.', 'Telling the boss only good news is filtering.', 'Blaming the receiver for filtering.'),
  card('c3', 'Overload, haste and mismatched cues', 'Too much at once; too little time; gestures that disagree with words.', '“I have time for you,” said while looking at the clock.', 'Calling every failure a language problem.'),
  card('c3', 'Overcoming barriers', 'Plain words, less but useful information, trust, calm, matching gestures, full listening and feedback.', 'Asking a worker to repeat the order in own words.', 'Sending the same unclear message again, only louder.'),
  card('c4', 'What is coordination?', 'Fitting together the efforts of a group in amount, timing and quality for one purpose.', 'Vans, cooks and buyers work to one timetable.', 'Thinking that busy people are always coordinated.'),
  card('c4', 'Coordination and cooperation', 'Coordination is conscious effort by managers. Cooperation is the willingness of people to help.', 'Willing staff may still arrive at the wrong time.', 'Using one word for the other.'),
  card('c4', 'Essence of management', 'Coordination is not a separate function; it is present in all of them.', 'It is needed in plans, posts, people, spirit and checks.', 'Listing it as a last step after controlling.'),
  card('c5', 'Early stage and continuity', 'Begin while plans are being made, and never stop.', 'All heads meet before the plan is final, and weekly after that.', 'Calling a late start a failure of continuity.'),
  card('c5', 'Direct contact and reciprocal relations', 'Direct contact: meet your people in person. Reciprocal relations: each decision touches others, so weigh the effect first.', 'Sales checks with production before promising a date.', 'Mixing up “meeting in person” and “weighing the effect”.'),
  card('c5', 'Clear objectives', 'Everyone should know the goals without doubt, so that efforts point the same way.', 'Two design units with two goals waste good work.', 'Adding people when the real gap is a common goal.'),
  card('c6', 'Leaders and collaboration', 'It helps when top people work together openly and when leaders are good at both task and people.', 'A leader sets targets first and then builds trust.', 'Choosing a leader for task skill alone.'),
  card('c6', 'Trust and collaboration', 'Freely given mentoring, taught skills, a sense of community and members who already know one another.', 'Five of twenty members worked together before.', 'Filling a team with strangers and hoping for the best.'),
  card('c6', 'Clear roles', 'Each member knows the part to play but may choose how to do it.', 'The tester tests, but picks the method.', 'Leaving roles vague in the name of freedom.'),
  card('c7', 'Two questions, four modes', 'Who may join? Who decides?', 'Open and one decides: a mall. Closed and all decide: a consortium.', 'Judging a mode by the number of members.'),
  card('c7', 'Choosing a mode', 'Open: many ideas, much sifting. Closed: known experts, fewer surprises. One decides: control, but the direction must be right. All decide: shared burden, but harder to agree.', 'An unknown field of expertise calls for an open mode.', 'Expecting control in a network of equals.'),
  card('c6', 'Signature practices and gift culture', 'A signature practice is a special, often costly custom of the firm itself that brings people together. In a gift culture, seniors give time and guidance without keeping count.', 'An open hall built so that all teams meet; free hours given to juniors.', 'Taking any staff party for a signature practice.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c2', 'easy', 'A nurse reports to the head of the ward that two monitors have failed. Which direction does this official message take?', 'b', 'Upward', [
    ['Downward', 'Reversed the direction.', 'Downward messages go from a superior to a subordinate.'],
    ['Horizontal', 'Took them for equals.', 'The head of the ward has a higher rank than the nurse.'],
    ['Outward', 'Took it for a message to the public.', 'Both people are inside the hospital.'],
  ], 'Who has the higher rank?', 'A subordinate is reporting to a superior, so the message moves upward.'),
  mcq(hw(2), 'c3', 'medium', 'A manager praises openness but scolds anyone who reports a problem. Soon only good news arrives. Which barrier has the manager created, and what is the cure?', 'c', 'Filtering; build trust', [
    ['Information overload; send less', 'Blamed the amount.', 'The trouble is that too little truth is sent, not too much news.'],
    ['Semantic barrier; use plain words', 'Blamed the wording.', 'The staff understand the words; they are afraid to speak.'],
    ['Time pressure; plan ahead', 'Blamed haste.', 'No deadline is mentioned.'],
  ], 'Why do the staff hold back bad news?', 'Fear makes people hide facts. Trust makes it safe to tell the truth.'),
  mcq(hw(3), 'c4', 'medium', 'In a relay race each runner is fast and eager to help the team, but the baton is dropped at every change. What does the team need most?', 'a', 'Coordination', [
    ['Cooperation', 'Took willingness for the gap.', 'The runners are already eager to help.'],
    ['Recruitment', 'Wanted different runners.', 'Each runner is fast enough.'],
    ['Competition', 'Wanted rivalry inside the team.', 'Rivalry would make the change of baton worse.'],
  ], 'What fails: the will or the fit?', 'The will is there. Efforts must be fitted together in timing, which is coordination.'),
  mcq(hw(4), 'c5', 'medium', 'A college shifts its exam dates and only later finds that the hostel closes in that week. Which principle of coordination was ignored?', 'd', 'Reciprocal relations', [
    ['Continuity', 'Looked at how long the effort lasted.', 'The fault lies in one decision, not in stopping.'],
    ['Clear objectives', 'Looked at the goal.', 'The goal of holding exams was clear.'],
    ['Direct contact', 'Looked at how people met.', 'Nothing is said about how the managers met.'],
  ], 'Whom did the decision affect?', 'The decision touched the hostel. Its effect should have been weighed first.'),
  mcq(hw(5), 'c7', 'complex', 'A drug firm posts a chemistry problem on a public site and promises a prize for the answer it likes best. It finds that it must read 5,000 answers. Which mode is this, and which drawback has appeared?', 'c', 'Innovation mall; many ideas to screen', [
    ['Innovation community; many ideas to screen', 'Missed who decides.', 'The firm alone chooses the best answer.'],
    ['Elite circle; choosing the right experts', 'Missed who may join.', 'Anyone can send an answer.'],
    ['Consortium; partners cannot agree', 'Missed both points.', 'There are no equal partners here.'],
  ], 'Who may answer, and who picks the winner?', 'Open entry with one decider is an innovation mall, and openness brings the burden of screening.'),
  mcq(hw(6), 'c6', 'complex', 'A firm forms a team of 60 top experts from ten countries. None has met before, roles are vague and the two directors who sponsor it openly quarrel. Which single step would NOT help the team to work together?', 'a', 'Adding forty more experts', [
    ['Defining the role of each member', 'Ruled out a useful step.', 'Clear roles stop members from guarding their ground.'],
    ['Getting the directors to work together openly', 'Ruled out a useful step.', 'People copy the behaviour of the top.'],
    ['Including some people who trust one another', 'Ruled out a useful step.', 'Old ties give a new team a base of trust.'],
  ], 'What happens to trust as a team of strangers grows?', 'Collaboration gets harder as size grows. More strangers would add to the problem.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Encoding', definition: 'Putting an idea into words or signs.' },
  { term: 'Decoding', definition: 'Working out the meaning of a message received.' },
  { term: 'Feedback', definition: 'The reply that shows whether a message was understood.' },
  { term: 'Grapevine', definition: 'The informal network through which news spreads by personal ties.' },
  { term: 'Filtering', definition: 'Hiding or colouring facts before passing them on.' },
  { term: 'Selective perception', definition: 'Noticing only the part of a message that is of interest.' },
  { term: 'Coordination', definition: 'Fitting together the efforts of a group to serve one purpose.' },
  { term: 'Cooperation', definition: 'The willingness of people to help one another.' },
  { term: 'Reciprocal relations', definition: 'The way in which each person’s or section’s decisions affect the others.' },
  { term: 'Ambidextrous leader', definition: 'A leader who is good at both tasks and relations.' },
  { term: 'Innovation mall', definition: 'Open collaboration in which one firm sets the problem and chooses the answer.' },
  { term: 'Consortium', definition: 'A closed group of partners who decide together.' },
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
