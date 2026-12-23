/**
 * M01 Introduction to management; stewardship and agency theory: the topic pack. The nature, functions,
 * levels and scope of management, the science, art and profession debate, the two theories of how
 * owners and managers relate, and the costs that arise when their interests differ.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M01';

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

const TITLE = 'Introduction to management; stewardship and agency theory';
const SUMMARY =
  'What management is and what managers do, whether it is a science, an art or a profession, and two views of the manager: the trusted steward and the agent who must be watched, with the costs that follow.';
const LEVEL_TITLES = ['Lesson: who runs the business?', 'Cards: management and its two theories', 'Spot the idea', 'First practice', 'Owners and managers', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'Meaning and nature of management', 'Getting group goals reached with and through people: goal-oriented, universal, dynamic, continuous and intangible.', 'c2', 'c3'),
  concept('c2', 'Science, art and profession', 'Organised knowledge makes it a science, skill in using it makes it an art; it is not yet a full profession.', 'c1'),
  concept('c3', 'Functions, levels and scope', 'Plan, organise, staff, lead and control, at the top, middle and lower levels.', 'c1', 'c4'),
  concept('c4', 'Stewardship theory', 'The manager shares the owners’ goals, is moved from within and works best when trusted.', 'c7', 'c5'),
  concept('c5', 'Agency theory and its problems', 'Owners are principals and managers are agents whose interests may differ: Type I and Type II problems.', 'c6', 'c7'),
  concept('c6', 'Agency costs and remedies', 'Monitoring cost, bonding cost and residual loss, and the ways to bring the two interests closer.', 'c5'),
  concept('c7', 'Stewardship and agency compared', 'Trust against distrust, advice against monitoring, inner against outer motives.', 'c4', 'c5'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Who makes forty people pull together?**',
      'Lata starts a snack business alone. Lata buys, cooks, packs and sells, and nobody has to be managed. Orders grow and forty people join. Now someone must set a target, share out the work, find the right people, keep up their spirits and check the results. That work is **management**: reaching the goals of a group with and through people.',
      '',
      'It is needed wherever people work together, in a school or a temple trust as much as in a factory, so it is **universal**. It aims at fixed results, so it is **goal-oriented**. It never stops, so it is a **continuous process**. It changes with the times, so it is **dynamic**. You cannot touch it, only notice its effects, so it is **intangible**. It works through the efforts of many people, so it is a **group activity**. And it borrows from economics, psychology, statistics and other subjects, so it is **multidisciplinary**.',
      '',
      'Is it a science or an art? Both. The science is the organised knowledge; the art is the personal skill in using it, which grows with practice. It is moving towards a profession but is not a full one: nobody needs a licence to manage, and no single code binds every manager.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The five functions in one week at the snack business',
      head: ['Function', 'Question it answers', 'At the snack business'],
      rows: [
        ['Planning', 'What shall we do, and how?', 'Aim for 2,000 packets a day by June'],
        ['Organising', 'Who does which work?', 'Form a kitchen team, a packing team and a sales team'],
        ['Staffing', 'Who fills each post?', 'Select and train two new cooks'],
        ['Leading', 'How do we win willing effort?', 'Listen to a tired night shift and lift its spirits'],
        ['Controlling', 'Are we getting there?', 'Compare packets made with 2,000 and fix the slow sealer'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Three levels**',
      'The **top** level (board, chief executive) sets goals and policy for the whole. The **middle** level (heads of departments and regions) turns policy into plans. The **lower** level (supervisors, foremen) directs the workers each day. Every level uses all five functions, in different amounts.',
      '',
      '**Two pictures of the manager**',
      'In a company the shareholders own and paid managers run. Will the managers look after the owners’ money?',
      '',
      '**Stewardship theory** says yes. A steward is proud of the work, shares the owners’ goals and gains satisfaction when the organisation does well. So trust the manager, give wide freedom, and let the board mainly advise.',
      '',
      '**Agency theory** is less sure. The owners are the **principals** and the managers are their **agents**. An agent may prefer personal comfort, may avoid a risk the owners would take, and knows more about the business than the owners do. So watch the manager, and join the manager’s reward to the owners’ gain.',
      '',
      'A clash between owners and managers is a **Type I** agency problem. A clash between majority and minority shareholders is a **Type II** problem.',
      '',
      'Three things feed the problem. The agent knows more than the principal (**information asymmetry**). The two sides accept different amounts of risk. And nobody can write a contract that covers every event (**incomplete contract**).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does agency cost never fall to zero in practice?**',
      'Owners could spend more and more on checks, but no contract can foresee every event and no audit sees every choice. At some point an extra rupee of checking saves less than a rupee of loss. So owners check up to a sensible point and bear the **residual loss** that is left. That is why agency cost has three parts and not one.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: counting agency cost',
    md: 'The owners of a tile company live abroad and hire a manager. They pay ₹ 80,000 for an independent audit (monitoring). The manager pays ₹ 20,000 for a guarantee bond to assure them (bonding). Even so, the manager turns down a safe but tiring order, and the owners lose ₹ 50,000 (residual loss). Clay for the tiles costs ₹ 3,00,000, which has nothing to do with the clash of interest. Agency cost = 80,000 + 20,000 + 50,000 = ₹ 1,50,000.',
  },
  {
    type: 'check',
    question: mcq('lesson:M01:01', 'c5', 'easy', 'The family that owns 60% of a company makes it rent the family’s own building at twice the market rent. Other shareholders lose. What is this?', 'c', 'A Type II agency problem', [
      ['A Type I agency problem', 'Looked for a clash with the managers.', 'Type I is between owners and managers; here both sides are shareholders.'],
      ['A bonding cost', 'Took a loss to one group for an assurance.', 'Bonding is a cost the agent bears to assure the principal.'],
      ['Good stewardship', 'Missed the harm to the others.', 'A steward serves the whole group, not one family.'],
    ], 'Who gains, and who loses?', 'Majority shareholders gain at the cost of the minority, which is the Type II problem.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'What is management?', 'The process of reaching the goals of a group with and through people, using resources well.', 'One potter needs no manager; a pottery with thirty workers does.', 'Thinking that management means doing all the work yourself.'),
  card('c1', 'Management is universal', 'It is needed in every organisation where people work together, whether or not it seeks profit.', 'A blood bank plans, organises and controls just as a bank does.', 'Limiting management to business.'),
  card('c1', 'Management is dynamic and continuous', 'Dynamic: it changes with its surroundings. Continuous: its functions are repeated without end.', 'A shop that moves online changes how it manages staff (dynamic) and still plans every month (continuous).', 'Using the two words as if they meant the same thing.'),
  card('c2', 'Management as a science', 'It has organised knowledge: general principles, links of cause and effect, and ideas tested by observation. It is an inexact science because people differ.', 'Records in many firms show that unclear duties lead to delay.', 'Expecting results as exact as in physics.'),
  card('c2', 'Management as an art', 'It is skill in using knowledge: practical, personal, creative and better with practice.', 'Two captains know the same rules, yet each wins in a different style.', 'Thinking that a degree alone makes a good manager.'),
  card('c2', 'Is management a profession?', 'Only partly. A full profession has a body of knowledge, formal training, an association, a code of conduct and a readiness to serve society. Management has much of this, but entry is open and no single code binds all managers.', 'A farmer’s child may run the family mill with no degree in management.', 'Ranking it with medicine or law as a fully regulated profession.'),
  card('c3', 'The functions of management', 'Planning, organising, staffing, leading and controlling.', 'Set the target, split the work, fill the posts, inspire the team, check the result.', 'Mixing planning, which sets the target, with controlling, which checks it.'),
  card('c3', 'Levels of management', 'Top: goals and policy for the whole. Middle: plans for departments. Lower or supervisory: daily direction of workers.', 'Board, then sales head, then sales supervisor.', 'Counting operating workers as a level of management.'),
  card('c3', 'Scope: three views of management', 'An economic resource that makes other factors productive, a system of authority with rules, and a class of people with its own values.', 'The same managers can be seen as a resource, as rule-makers or as a social group.', 'Reading “class” as a classroom.'),
  card('c4', 'Stewardship theory', 'Managers share the owners’ goals, are moved from within and protect the owners’ wealth by making the organisation succeed.', 'A manager stays late to save an order out of pride, not for overtime pay.', 'Saying that a steward needs close watching.'),
  card('c4', 'What a steward needs', 'Trust, wide discretion and a board that mainly advises. Joining the posts of chairperson and chief executive is acceptable.', 'Owners let a proven manager choose the product range.', 'Giving a steward the remedies meant for an agent.'),
  card('c5', 'Principal and agent', 'The principal gives the task; the agent acts for the principal. In a company: shareholders and managers.', 'A flat owner is the principal; the letting broker is the agent.', 'Calling the manager the principal because the manager gives orders at work.'),
  card('c5', 'Type I and Type II problems', 'Type I: owners against managers. Type II: majority against minority shareholders.', 'A lavish office for the manager is Type I; a cheap loan to the ruling family’s firm is Type II.', 'Calling every clash in a company Type I.'),
  card('c5', 'Information asymmetry', 'The agent is close to the work and knows facts that the principal does not.', 'Only the manager knows that a big buyer is unhappy.', 'Thinking the owner always knows more because the owner is senior.'),
  card('c6', 'The three agency costs', 'Monitoring cost (principal watches), bonding cost (agent assures) and residual loss (what is still lost).', '₹ 80,000 + ₹ 20,000 + ₹ 50,000 = ₹ 1,50,000.', 'Stopping at monitoring cost.'),
  card('c6', 'Reducing the agency problem', 'An active board, pay tied to the owners’ gain, open information and the pressure of the market.', 'Shares that can be sold only after five years make a manager care about the long run.', 'Rewarding size, such as staff numbers, in place of value.'),
  card('c7', 'Two pictures of the manager', 'Steward: self-actualising, serves the group. Agent: economic person, serves the self.', 'One is thrilled by the firm’s award; the other asks what it adds to pay.', 'Swapping the two pictures.'),
  card('c7', 'Two roles for the board', 'Stewardship: advise. Agency: monitor.', 'A board that offers contacts and ideas advises; one that questions each payment monitors.', 'Saying that both theories want the board mainly to monitor.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c1', 'easy', 'A village library run by volunteers asks for help to set goals, share out duties and check progress. Which statement fits?', 'b', 'It needs management, though it seeks no profit', [
    ['It needs no management, as it seeks no profit', 'Tied management to profit.', 'Management is needed wherever a group has a common goal.'],
    ['It needs management only if it starts paying staff', 'Tied management to wages.', 'Volunteers working together also need direction.'],
    ['It needs a machine, not management', 'Missed what was asked for.', 'Goals, duties and checks are the work of managing.'],
  ], 'Think about the word “universal”.', 'Setting goals, sharing duties and checking progress are management, and management is universal.'),
  mcq(hw(2), 'c2', 'medium', 'Two managers learn the same rules of motivation. One lifts a tired team in a day; the other fails with the same rules. What does the difference show?', 'd', 'The art side: skill in applying knowledge', [
    ['The science side: the rules were untested', 'Blamed the knowledge.', 'Both used the same rules, so the rules cannot explain the difference.'],
    ['The profession side: one has no licence', 'Brought in entry rules.', 'Managers need no licence.'],
    ['The authority side: one is senior', 'Added a fact.', 'Nothing is said about rank; the skill in use differs.'],
  ], 'What is the same for both, and what is different?', 'The knowledge is equal, so the difference is the personal skill in using it, which is the mark of an art.'),
  mcq(hw(3), 'c4', 'medium', 'The owners of a hospital group want to follow stewardship theory with a chief executive they trust. Which step fits it best?', 'a', 'Widen the powers of the chief executive', [
    ['Appoint more auditors to follow each decision', 'Chose the remedy for an agent.', 'Close monitoring belongs to agency theory.'],
    ['Cut the salary whenever costs rise', 'Relied on penalties.', 'A steward is moved from within, not by threats.'],
    ['Let the owners approve every small purchase', 'Took freedom away.', 'Stewards are given wide discretion.'],
  ], 'Would you trust or watch a steward?', 'Stewardship theory relies on trust, so it gives the manager more room to act.'),
  mcq(hw(4), 'c6', 'medium', 'Which plan would do most to join the interest of a manager with that of the shareholders?', 'c', 'Shares that can be sold only after some years', [
    ['A bonus for each new person hired', 'Rewarded size.', 'More staff may only raise cost.'],
    ['A fixed salary whatever the result', 'Rewarded nothing.', 'The manager’s gain does not move with the owners’ gain.'],
    ['A new car on joining the company', 'Rewarded joining.', 'A joining gift has no link with later results.'],
  ], 'Look for a reward that moves with the owners’ gain.', 'A manager who holds shares for years gains only if the owners gain over those years.'),
  mcq(hw(5), 'c6', 'complex', 'Owners raise their yearly spending on audit from ₹ 40,000 to ₹ 70,000. The loss from the manager’s poor choices falls from ₹ 90,000 to ₹ 50,000. Bonding cost stays at ₹ 10,000. What happens to total agency cost?', 'b', 'It falls by ₹ 10,000', [
    ['It rises by ₹ 30,000', 'Counted only the extra audit fee.', 'The fall in the residual loss must also be counted.'],
    ['It falls by ₹ 40,000', 'Counted only the fall in the loss.', 'The extra audit fee of ₹ 30,000 must be set against it.'],
    ['It does not change', 'Assumed the two always cancel.', 'The loss fell by ₹ 40,000 but the fee rose by only ₹ 30,000.'],
  ], 'Add the three parts before and after.', 'Before: 40,000 + 10,000 + 90,000 = ₹ 1,40,000. After: 70,000 + 10,000 + 50,000 = ₹ 1,30,000. It falls by ₹ 10,000.'),
  mcq(hw(6), 'c7', 'complex', 'A board splits the posts of chairperson and chief executive so that one can watch the other. What does this step assume?', 'd', 'That the manager’s goals may differ from the owners’', [
    ['That the manager is a steward', 'Took a check for a sign of trust.', 'A trusted steward would not need someone to keep watch.'],
    ['That the board’s main role is to advise', 'Mixed up watching with advising.', 'One post is meant to watch the other, which is monitoring.'],
    ['That the manager owns the company', 'Mixed up ownership and control.', 'If the manager were the owner, there would be nothing to guard against.'],
  ], 'Why would anyone set up a watcher?', 'A separate watcher is useful only if the manager may follow a different goal, as agency theory assumes.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Management', definition: 'The process of reaching the goals of a group with and through people.' },
  { term: 'Universal', definition: 'Needed in every kind of organisation.' },
  { term: 'Middle management', definition: 'Heads of departments and regions who turn policy into plans and link the top with supervisors.' },
  { term: 'Principal', definition: 'The person for whom an agent acts; in a company, the shareholders.' },
  { term: 'Agent', definition: 'The person who acts for a principal; in a company, the managers.' },
  { term: 'Steward', definition: 'A manager who looks after what belongs to others as a trust and is proud to do it well.' },
  { term: 'Agency problem', definition: 'A clash of interest between those who own and those who act for them, or between groups of owners.' },
  { term: 'Information asymmetry', definition: 'A state in which one side knows facts that the other does not.' },
  { term: 'Monitoring cost', definition: 'What the principal spends to watch and check the agent.' },
  { term: 'Bonding cost', definition: 'What the agent bears to assure the principal of good conduct.' },
  { term: 'Residual loss', definition: 'What the principal still loses because decisions differ, even after checks and assurances.' },
  { term: 'Intrinsic motivation', definition: 'A drive that comes from the work itself and from within the person.' },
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
