/**
 * M04 Staffing and leading; leadership and motivation: the topic pack. The staffing process, sources
 * of recruits and selection, training, leadership styles and views, the Managerial Grid and Likert’s
 * systems, and theories of motivation.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'M04';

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

const TITLE = 'Staffing and leading; leadership and motivation';
const SUMMARY =
  'How managers fill posts with the right people and win their willing effort: recruitment, selection and training, styles and models of leadership, and what moves people to work, from needs to fairness and expectation.';
const LEVEL_TITLES = ['Lesson: the new hotel', 'Cards: people at work', 'Spot the idea', 'First practice', 'Selection, grids and theories', 'Harder cases'] as const;

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  concept('c1', 'The staffing process', 'Plan the need for people, draw them in, choose, train, place and welcome them.', 'c2', 'c3'),
  concept('c2', 'Sources of recruits and selection', 'Fill posts from within or outside, then choose by forms, talks, tests and checks.', 'c1'),
  concept('c3', 'Training', 'On the job, in real work; or off the job, away from it.', 'c1'),
  concept('c4', 'Leadership styles and views', 'Autocratic, democratic, free-rein and servant leaders; traits, behaviour or the situation.', 'c5'),
  concept('c5', 'Managerial Grid and Likert’s systems', 'Two concerns, production and people; and four systems from exploitative to democratic.', 'c4', 'c7'),
  concept('c6', 'Needs and motivation', 'Maslow, Herzberg, Alderfer and McClelland ask which needs move people.', 'c7'),
  concept('c7', 'Beliefs, fairness and expectation', 'McGregor on beliefs, Adams on fair ratios and Vroom on expected rewards.', 'c6', 'c4'),
];

// ---------------------------------------------------------------- lesson

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Filling the posts**',
      'A new hotel opens in Mysuru in six months. Kavya must find 40 people. First comes **manpower planning**: how many cooks, clerks and cleaners, with which skills? Then **recruitment** draws people to apply, and **selection** picks the suitable. Recruitment is called positive because it widens the pool. Selection is called negative because most applicants are turned away.',
      '',
      'People can come from **inside** (promotion, transfer) or **outside** (advertisements, colleges, employment exchanges). Inside is cheaper and lifts morale. Outside brings new ideas.',
      '',
      'Next, new staff are trained, placed on the right job and welcomed through **induction**. Training may be **on the job** (coaching, apprenticeship, job rotation) or **off the job** (lectures, role play, case studies).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Kavya’s four shift heads on the Managerial Grid',
      head: ['Shift head', 'Concern for production', 'Concern for people', 'Style'],
      rows: [
        ['Arun', '9', '1', 'Produce or perish'],
        ['Bina', '1', '9', 'Country club'],
        ['Chetan', '1', '1', 'Impoverished'],
        ['Divya', '9', '9', 'Team'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Leading them**',
      'An **autocratic** leader decides alone. A **democratic** leader decides with the group. A **free-rein** leader leaves the group to decide. No style is always best. In a kitchen fire, orders work. With twelve expert chefs, freedom works. This is the **contingency** view: the style must fit the leader, the followers and the situation.',
      '',
      '**What moves people?** Maslow says that needs rise in levels: body, safety, belonging, esteem, full potential. Herzberg says that good pay and conditions only stop unhappiness, while achievement and responsibility motivate. McClelland looks at three drives: achievement, power and affiliation. Alderfer groups needs as existence, relatedness and growth (ERG). McGregor contrasts two beliefs: people avoid work (Theory X) or can direct themselves (Theory Y).',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does Vroom multiply and not add?**',
      'Kavya offers a bonus for full occupancy. A clerk wants the bonus a great deal, but is certain that no effort will fill the rooms in the rains. Will the clerk try harder? No. If any one belief is zero, the effort is zero. Addition would still leave some motivation; multiplication does not. That is why motivation is **valence × expectancy × instrumentality**.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Worked example: is the pay fair, and will the bonus work?',
    steps: [
      { title: 'Set out the two ratios', md: 'Farida earns ₹ 24,000 for 120 hours, or ₹ 200 an hour. Gopal earns ₹ 27,000 for 108 hours, or ₹ 250 an hour.' },
      { title: 'Compare ratios, not pay', md: 'In equity theory Farida feels under-rewarded, because 200 is less than 250.' },
      { title: 'Find the fair pay', md: 'At ₹ 250 an hour, 120 hours call for ₹ 30,000.' },
      { title: 'Score the bonus', md: 'Farida values the bonus at 0.9, believes at 0.5 that effort will reach the target, and at 0.8 that the bonus will then be paid.' },
      { title: 'Multiply', md: '0.9 × 0.5 × 0.8 = 0.36. The weak link is expectancy, so Kavya should give training or an easier target.' },
    ],
  },
  {
    type: 'check',
    question: mcq('lesson:M04:01', 'c6', 'easy', 'The hotel repairs the noisy staff room. Complaints stop, but nobody works harder. What was the staff room in Herzberg’s theory?', 'c', 'A hygiene factor', [
      ['A motivator', 'Gave it the power to motivate.', 'A motivator would have raised effort.'],
      ['An esteem need', 'Used a term of Maslow.', 'Esteem needs are about respect and belong to another theory.'],
      ['An input', 'Used a term of equity theory.', 'Inputs are what a worker gives, such as effort.'],
    ], 'It removed unhappiness but did not add drive.', 'Working conditions prevent dissatisfaction but do not motivate, so they are a hygiene factor.'),
  },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  card('c1', 'Manpower planning, recruitment, selection', 'Work out the need; draw people to apply; choose the suitable.', '40 posts, 900 applicants, 40 chosen.', 'Using “recruitment” for the whole process of hiring.'),
  card('c1', 'Placement and induction', 'Placement puts the person on the right job. Induction introduces the person to the job, the team and the firm.', 'A welcome morning is induction; giving a quiet person the records desk is placement.', 'Taking induction for training in a skill.'),
  card('c2', 'Internal and external sources', 'Internal: promotion and transfer; cheap and good for morale. External: advertisements, campuses, exchanges; wider choice and new ideas.', 'A cashier moved from another branch is an internal recruit.', 'Forgetting that a referral by an employee brings in an outsider.'),
  card('c2', 'Peter Principle', 'People may be promoted until they reach a post they cannot handle.', 'A brilliant seller becomes a poor sales manager.', 'Thinking that good work in one post proves fitness for the next.'),
  card('c2', 'Steps of selection', 'Application form, short early interview, tests, detailed interview, background check, medical examination, appointment.', 'Calling a past employer is the background check.', 'Mixing up the short early interview and the detailed final one.'),
  card('c3', 'On-the-job training', 'Learning in real work: coaching, apprenticeship, job rotation.', 'A clerk moves through three departments in a year.', 'Forgetting that mistakes made while learning can cost real output.'),
  card('c3', 'Off-the-job training', 'Learning away from real work: lectures, conferences, role play, case study, sensitivity training.', 'Two trainees act out a quarrel with a guest.', 'Calling a case study on-the-job because it describes real events.'),
  card('c4', 'Three styles based on authority', 'Autocratic: decides alone. Democratic: decides with the group. Free-rein: the group decides.', '“Do it because I say so” is autocratic.', 'Thinking that free-rein and democratic mean the same.'),
  card('c4', 'Servant leadership', 'The leader serves first and puts the growth and needs of others ahead of power.', 'A head who spends the day removing hurdles for the team.', 'Reading it as weakness or lack of goals.'),
  card('c4', 'Trait, behavioural and contingency views', 'Who the leader is; what the leader does; what the situation needs.', 'Strict in a fire, easy with experts: the contingency view.', 'Looking for one style that is always best.'),
  card('c4', 'Leadership continuum', 'A line of styles from boss-centred to subordinate-centred. The choice depends on forces in the manager, the subordinates and the situation.', 'A one-hour deadline is a force in the situation.', 'Seeing only the two ends of the line.'),
  card('c5', 'Managerial Grid', 'First number: concern for production. Second: concern for people. 9,1 task only; 1,9 country club; 1,1 impoverished; 5,5 middle; 9,9 team.', 'Happy staff and missed targets: 1,9.', 'Reading the numbers in the wrong order.'),
  card('c5', 'Likert’s four systems', '1 exploitative autocratic, 2 benevolent autocratic, 3 consultative, 4 democratic.', 'A kindly boss who still decides alone is System 2.', 'Taking kindness (System 2) for consultation (System 3).'),
  card('c6', 'Maslow’s hierarchy', 'Physiological, safety, social, esteem, self-actualisation. A met need no longer motivates.', 'Once the job is secure, friendship starts to matter.', 'Placing esteem before belonging.'),
  card('c6', 'Herzberg’s two factors', 'Hygiene factors (pay, policy, conditions, supervision) prevent dissatisfaction. Motivators (achievement, recognition, responsibility, growth) satisfy.', 'New fans stop complaints; a challenging project brings drive.', 'Calling salary a motivator in this theory.'),
  card('c6', 'ERG and acquired needs', 'Alderfer: existence, relatedness, growth, several at once. McClelland: achievement, power, affiliation.', 'Quick feedback on a hard task suits a person high in achievement.', 'Giving one thinker’s list to the other.'),
  card('c7', 'Theory X and Theory Y', 'X: people avoid work and must be pushed. Y: people can direct themselves and seek responsibility.', 'Wide delegation points to Theory Y.', 'Taking them for two kinds of workers; they are two sets of beliefs held by managers.'),
  card('c7', 'Equity theory', 'People compare their own ratio of reward to effort with that of others.', 'Same pay for half the work makes a colleague unhappy.', 'Comparing pay alone.'),
  card('c7', 'Expectancy theory', 'Motivation = valence × expectancy × instrumentality.', '0.9 × 0.5 × 0.8 = 0.36.', 'Adding or averaging the three.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c5', 'easy', 'A supervisor is rated 1 for concern for production and 9 for concern for people. How does this supervisor most likely behave?', 'c', 'Keeps staff happy and lets targets slip', [
    ['Drives staff hard and ignores their feelings', 'Read the numbers in the wrong order.', 'That is 9,1: high for production and low for people.'],
    ['Avoids both the work and the staff', 'Took it for 1,1.', 'A score of 9 for people shows strong concern for them.'],
    ['Wins high output from a trusted team', 'Took it for 9,9.', 'A score of 1 for production shows little concern for output.'],
  ], 'Which number comes first on the grid?', 'The first number is concern for production, so output gets little attention and people get a great deal.'),
  mcq(hw(2), 'c2', 'medium', 'A family firm needs a data analyst. No one on its staff knows the subject, and the work cannot wait for a year of training. How should it fill the post?', 'a', 'By recruiting from outside', [
    ['By promoting its most loyal clerk', 'Rewarded loyalty without the skill.', 'Loyalty does not supply the missing skill.'],
    ['By transferring an officer from another branch', 'Moved the same skills around.', 'No one on the staff knows the subject.'],
    ['By rotating staff through the post', 'Used a training method to fill a skilled post.', 'Rotation takes time and no one can teach the work.'],
  ], 'Do present staff have the skill?', 'When present staff lack the skill and time is short, an external source is the answer.'),
  mcq(hw(3), 'c7', 'medium', 'A firm promises a prize for zero errors. The staff want the prize and trust the firm to give it, but believe that zero errors is impossible. Which factor in Vroom’s theory is weak?', 'b', 'Expectancy', [
    ['Valence', 'Took it for the value of the prize.', 'The staff want the prize.'],
    ['Instrumentality', 'Took it for trust in the promise.', 'The staff trust that the prize will be given.'],
    ['Hygiene', 'Used a term from another theory.', 'Hygiene factors belong to Herzberg.'],
  ], 'Which link is broken: effort to performance, or performance to reward?', 'The staff doubt that effort will lead to the performance wanted, and this belief is called expectancy.'),
  mcq(hw(4), 'c5', 'medium', 'A plant head discusses targets with the staff, listens carefully, decides the major matters personally and leaves routine matters to the staff. Which of Likert’s systems is this?', 'd', 'System 3', [
    ['System 1', 'Missed the discussion.', 'In System 1 the staff have no say.'],
    ['System 2', 'Took consultation for kindness.', 'In System 2 the manager is kind but does not consult in this way.'],
    ['System 4', 'Went one step too far.', 'In System 4 the staff themselves set goals and take work decisions.'],
  ], 'Who takes the major decisions, and after what?', 'Consultation with major decisions kept by the manager is System 3.'),
  mcq(hw(5), 'c6', 'complex', 'A hospital raises pay, repairs its canteen and makes its rules fairer. Complaints fall, but nurses still show little drive. By the two-factor theory, what should it do next?', 'a', 'Give nurses more responsibility and recognition', [
    ['Raise pay once more', 'Added more of a hygiene factor.', 'Pay can remove unhappiness but is not a motivator in this theory.'],
    ['Add new furniture to the staff room', 'Added more of a hygiene factor.', 'Conditions around the work do not create drive.'],
    ['Bring back the old rules', 'Undid a gain.', 'Unfair rules would only bring back dissatisfaction.'],
  ], 'Which factors create satisfaction?', 'Hygiene has been improved. Motivators such as responsibility and recognition must now be added.'),
  mcq(hw(6), 'c4', 'complex', 'A head is strict with a team of raw trainees. A year later, when the same team is skilled and keen, the head hands most decisions to them. Which statement fits best?', 'b', 'The style was changed to suit the followers', [
    ['The head has no leadership qualities', 'Read change as weakness.', 'Fitting the style to the situation is a strength.'],
    ['The head should have stayed strict', 'Looked for one best style.', 'Skilled and keen people need less direction.'],
    ['The head moved from Theory Y to Theory X', 'Turned the change around.', 'Handing over decisions shows more trust, which points to Theory Y.'],
  ], 'What changed between the two years?', 'The followers became able and willing, so more freedom suits them. This is the contingency view.'),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Manpower planning', definition: 'Working out the number and kind of people an organisation will need.' },
  { term: 'Recruitment', definition: 'Finding people and drawing them to apply for jobs.' },
  { term: 'Selection', definition: 'Choosing the suitable applicants and rejecting the rest.' },
  { term: 'Induction', definition: 'Introducing a new person to the job, the team and the organisation.' },
  { term: 'Job rotation', definition: 'Moving a learner from job to job to give wide experience.' },
  { term: 'Autocratic leader', definition: 'A leader who decides alone and expects obedience.' },
  { term: 'Free-rein leader', definition: 'A leader who leaves decisions to the group.' },
  { term: 'Managerial Grid', definition: 'A chart of leadership styles by concern for production and concern for people.' },
  { term: 'Hygiene factor', definition: 'Something around the work, such as pay or conditions, that prevents dissatisfaction.' },
  { term: 'Motivator', definition: 'Something in the work itself, such as achievement, that brings satisfaction.' },
  { term: 'Valence', definition: 'How much a person values a reward.' },
  { term: 'Expectancy', definition: 'The belief that effort will lead to good performance.' },
  { term: 'Instrumentality', definition: 'The belief that good performance will bring the reward.' },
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
