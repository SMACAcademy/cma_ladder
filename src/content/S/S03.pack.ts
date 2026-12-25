/**
 * S03 Organisational genomics, and goals of people and firm: the topic pack. How people and groups act on one
 * another, how leaders guide them, how change is led, and how the goals of one person serve those of the firm.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';

const T = 'S03';

const concepts: Concept[] = [
  { id: 'c1', title: 'Genomics and people at work', oneLiner: 'Like genes, the parts of an organisation act on one another and with their surroundings.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Contact and communication', oneLiner: 'Boundary-spanning departments keep up contact with stakeholders; barriers inside must be found and removed.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Strategic leaders', oneLiner: 'Vision, a clear business model, commitment, good sources, delegation and consent.', links: ['c4', 'c5'] },
  { id: 'c4', title: 'Emotional intelligence', oneLiner: 'Self-awareness, self-regulation, motivation, empathy and social skills.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Models of change', oneLiner: 'Lewin, Kotter, 7-S and others: ways to lead an organisation from an old state to a new one.', links: ['c6', 'c3'] },
  { id: 'c6', title: 'People in a change', oneLiner: 'A change succeeds only if people see why, want it, learn it, can do it and are supported.', links: ['c5', 'c2'] },
  { id: 'c7', title: 'Goals of one person', oneLiner: 'A handful of goals that mix activity and outcome, are reviewed often and serve the aim of the firm.', links: ['c8', 'c3'] },
  { id: 'c8', title: 'SMART, FAST and objectives by agreement', oneLiner: 'SMART words a goal well; FAST keeps goals alive; management by objectives rests on agreement.', links: ['c7'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Vasundhara Dairy brings in a new order system. The drivers know why it is needed, and they are looking forward to it. On the first day they stand before the screen and do not know which button to press. What is missing, in terms of ADKAR?',
    hints: ['Awareness, desire, knowledge, ability, reinforcement: go through them in order.'],
    working: 'Awareness is there (they know why). Desire is there (they look forward to it). Knowledge is not: nobody has taught them.',
    explanation: 'The drivers have not been taught how to use the system. Practice comes after that.',
    choices: [
      ['Desire: they must first be won over', 'Took a lack of skill for a lack of will.', 'They are looking forward to the system.', 'key'],
      ['Awareness: they must learn why it is needed', 'Overlooked a fact of the case.', 'They know why it is needed.'],
      ['Reinforcement: they must be praised for its use', 'Jumped to the last step.', 'There is nothing to reinforce yet, as they cannot use it.'],
      'Knowledge: they must be shown how it works',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Vasundhara Dairy wants to waste less milk. The only goal of its drivers is to finish the tour as early as possible, so they drive fast and jars break. Which change ties the goal of the drivers to the goal of the firm?',
    hints: ['Which goal would make a driver do what the firm needs?'],
    working: 'Aim of the firm: less waste. Present goal: speed. It leads to broken jars. A goal on unbroken jars brings both together.',
    explanation: 'Now a driver who reaches this goal also serves the goal of the firm.',
    choices: [
      ['A prize for the driver who is back first', 'Strengthened the wrong goal.', 'Still more speed would break still more jars.', 'key'],
      'A goal for jars delivered whole, beside the one for time',
      ['A notice at the gate: “Less waste, please!”', 'Trusted in a sign.', 'As long as only speed counts, the sign changes little.'],
      ['No goals at all, so that nobody is in a hurry', 'Threw out goals with the wrong goal.', 'Then nothing would guide the drivers any more.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A firm as a living thing**',
      '**Genomics** studies all genes of a living being: how they act on one another and how they respond to the surroundings. **Organisational genomics** borrows the picture. A firm too is more than the sum of its parts. What it does results from the interplay of people, groups, leaders and the world outside.',
      '',
      '**Outside**: a firm has many **stakeholders**, such as buyers, investors, neighbours and the state. **Boundary-spanning departments** keep up the contact: customer relations, investor relations, community relations, public affairs.',
      '',
      '**Inside**: each workgroup has an **outer system**, laid down by organisation and technology, and an **inner system**: the relations that grow among its members. What a person does depends on **cognitive** processes (knowing), **emotional** ones (feeling) and **conative** ones (the will to act). People also compare themselves with others all the time, and may think too much or too little of themselves.',
      '',
      '**Communication** ties all this together. It can be formal or informal, and it flows downwards, upwards and sideways. Barriers are, for example, difficult words, a wrong channel, too many messages, or bad news that nobody dares to pass upwards.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Strategic leaders and their emotional intelligence',
      head: ['A strategic leader…', 'In daily life', 'Emotional intelligence (Goleman)', 'In daily life'],
      rows: [
        ['has a vision and makes it known', 'tells the same picture again and again', 'Self-awareness', 'knows one’s own moods and their effect on others'],
        ['spells out the business model', 'shows how the parts together reach the vision', 'Self-regulation', 'thinks before acting'],
        ['is committed', 'does first what others are asked to do', 'Motivation', 'loves the work beyond money and rank'],
        ['keeps well informed', 'has formal and informal sources', 'Empathy', 'considers the feelings of others in decisions'],
        ['delegates and seeks consent', 'hands on much, but not what is critical', 'Social skills', 'is friendly with a purpose'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Models of change',
      head: ['Model', 'Steps or elements', 'Good for'],
      rows: [
        ['Lewin', 'Unfreeze, change, refreeze', 'The simplest picture of a change'],
        ['Kotter', 'Create urgency, build a coalition, form a vision, enlist volunteers, enable action, generate early wins, sustain, institute', 'Leading a large change step by step'],
        ['ADKAR', 'Awareness, desire, knowledge, ability, reinforcement', 'Finding out what one person still lacks'],
        ['Satir', 'The late status quo meets resistance; after chaos comes integration, and then a new status quo', 'Being prepared for the low point'],
        ['Bridges', 'Ending, neutral zone, new beginning', 'Helping people to let go'],
        ['Kübler-Ross', 'Shock, anger, bargaining, depression, acceptance (other versions name denial too)', 'Understanding feelings after a loss'],
        ['7-S', 'Strategy, structure, systems, staff, skills, style, around shared values', 'Checking the fit. These are elements and **not** steps'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Vasundhara Dairy',
    md: [
      'Vasundhara Dairy takes orders on paper. Shops complain of mistakes. The head wants an app.',
      '- **Unfreeze.** The head shows the drivers last month’s list of wrong deliveries. “We lose three shops a month.”',
      '- **Change.** Two drivers help to choose the app. All learn it for a week. One route starts first, and its success is shown to the others.',
      '- **Refreeze.** The paper pads are taken away. Correct orders count in the yearly talk.',
      '',
      '**What could go wrong?** If the head had simply handed out the phones, many would have asked “Why?”. A change needs people who support it from start to finish. It also needs prepared leaders and a staff department that can train. Before planning, ask: who is affected, how much, and how ready are they?',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**From the aim of the firm to the goal of one person**',
      '- **How many?** A handful, usually five to seven for each person.',
      '- **Of what kind?** A mix: **activity-based** (40 calls a week) and **outcome-based** (sales of ₹ 6 lakh a month). Goals can deal with productivity, with quality and efficiency, or with learning.',
      '- **How?** Agreed on, written down, signed and reviewed at regular times. This is the idea of **management by objectives**, made known by Peter Drucker in 1954.',
      '',
      '**SMART** is a check for the wording of one goal: specific, measurable, attainable, relevant, time-bound.',
      '**FAST** is a rule for living with goals: **f**requently discussed, **a**mbitious, **s**pecific, **t**ransparent. It is meant for firms in which goals set in January are forgotten by March, or are kept low to be safe. Open goals also reveal double work.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must personal goals fit the aim of the firm?**',
      'People do what they are measured by. If a seller is judged by new buyers only, old buyers are neglected, whatever the strategy says. If the goals fit,',
      '- people see what their work contributes, and stay motivated,',
      '- they know which task comes first, and',
      '- they work with each other and not against each other.',
      '',
      'A strategy becomes real only when it reaches the goals on each desk.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Organisational genomics', 'A picture from biology: the parts of a firm act on one another and with their surroundings, like genes.', 'A new pay plan changes how teams talk to each other.', 'Looking at each department as if it stood alone.'),
  card('c1', 'Outer and inner system of a workgroup', 'Outer: laid down by organisation and technology. Inner: relations that grow among the members.', 'Belt speed is outer. Lunch together is inner.', 'Mixing up the two.'),
  card('c1', 'Cognitive, emotional, conative', 'Knowing, feeling, and the will to act.', 'Seeing a mistake, being ashamed of it, being set on putting it right.', 'Taking “conative” for another word for feeling.'),
  card('c2', 'Boundary-spanning departments', 'Offices that keep up contact between the firm and its stakeholders.', 'Investor relations, customer relations, community relations, public affairs.', 'Sending neighbours to customer relations.'),
  card('c2', 'Barriers to communication', 'Hard words, wrong channel, overload, fear of passing on bad news, no feedback.', 'A legal text of 14 pages for shop assistants.', 'Asking “Any questions?” and trusting the silence.'),
  card('c3', 'What a strategic leader delegates', 'Much, as this motivates others and saves time. What is critical for the whole firm is not delegated.', 'Shop managers choose goods. The head decides on new cities.', 'Delegating everything or nothing.'),
  card('c3', 'Authority or consent', 'A strategic leader tries to win people over instead of forcing ideas through.', 'Talking with the foremen until they agree.', 'Giving an order because it is quicker.'),
  card('c4', 'Emotional intelligence', 'Self-awareness, self-regulation, motivation, empathy, social skills.', 'Sleeping over an angry letter: self-regulation.', 'Thinking that it replaces knowledge of the trade.'),
  card('c4', 'Empathy or social skills', 'Empathy: understanding how others feel. Social skills: winning people for an aim.', 'Asking about school exams; bringing three departments to one table.', 'Taking empathy for giving way.'),
  card('c5', 'Lewin’s model of change', 'Unfreeze, change, refreeze.', 'Show why, train and try, then make it the rule.', 'Stopping after the second stage.'),
  card('c5', 'Kotter’s eight steps', 'Create, build, form, enlist, enable, generate, sustain, institute.', 'Urgency first, anchoring last.', 'Resting after the first win.'),
  card('c5', '7-S framework', 'Strategy, structure, systems, staff, skills, style, and shared values in the centre. They must fit.', 'New strategy, but old skills and old bonus.', 'Taking the seven elements for seven steps.'),
  card('c5', 'Satir and Bridges', 'Satir: old status quo, resistance, chaos, integration, new status quo. Bridges: ending, neutral zone, new beginning.', 'Output falls in the third week: chaos and not failure.', 'Going back to the old system at the low point.'),
  card('c6', 'ADKAR', 'Awareness, desire, knowledge, ability, reinforcement. Look for the first gap.', 'They want it but have had no training: knowledge.', 'Offering training to people who do not see why.'),
  card('c6', 'Why changes fail', 'People were not involved, leaders were not prepared, or the staff department could not help.', 'News on Friday, change on Monday.', 'Blaming resistance alone.'),
  card('c7', 'Activity-based and outcome-based goals', 'Activity: what a person does. Outcome: what comes of it. Mix both.', '40 calls a week; sales of ₹ 6 lakh a month.', 'Counting effort only.'),
  card('c7', 'How many goals for one person?', 'A handful, usually five to seven, reviewed at regular times.', 'Seven goals, a talk each quarter.', 'Listing 23 goals.'),
  card('c8', 'SMART', 'Specific, measurable, attainable, relevant, time-bound.', 'Cut wrong bills from 5 to 2 in a hundred by June.', 'Taking the T for “transparent”.'),
  card('c8', 'FAST', 'Frequently discussed, ambitious, specific, transparent.', 'Goals of all teams on a board, a talk each week.', 'Taking the F for “fair” or the S for “simple”.'),
  card('c8', 'Management by objectives', 'Superior and employee agree on goals, and results are judged by them.', 'Goals worked out together in January and reviewed in June.', 'Handing down orders and calling them agreed.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'The head of Malhar Buses is drowning in work: spare parts, rosters, colours of seats, and the purchase of a rival firm all land on one desk. What should the head hand on, and what not?',
    hints: ['Which of these can decide the fate of the whole firm?'],
    working: 'Spare parts, rosters and seats can be decided by others. The purchase of a rival firm is critical for the whole.',
    explanation: 'To delegate relieves the head and motivates others. What is critical for the success of the firm stays with the head.',
    choices: [
      ['All four, as a good leader decides nothing alone', 'Delegated without limit.', 'The purchase of a rival can make or break the firm.', 'key'],
      ['Nothing, as the head is responsible for everything', 'Delegated nothing.', 'The overload would go on, and nobody else would learn to decide.'],
      'Parts, rosters and seats, but not the purchase',
      ['The purchase, but not parts, rosters and seats', 'Turned it around.', 'The head would keep the small things and give away the one that counts.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A manager says: “We are now on step four of the 7-S framework.” What is wrong with this sentence?',
    hints: ['What do the seven S stand for?'],
    working: 'Strategy, structure, systems, staff, skills, style, shared values: these are elements that exist side by side.',
    explanation: 'The framework names seven elements that should fit together. It has no first or fourth step.',
    choices: [
      ['Step four is the last one in the 7-S framework', 'Mixed up the number.', 'It would have seven, but they are not steps at all.', 'key'],
      ['The framework deals with machines and not people', 'Mixed up the subject.', 'Staff, skills, style and shared values are all about people.'],
      ['The framework is only meant for firms with seven units', 'Took the number for the size of the firm.', 'Any organisation can be looked at in this way.'],
      'Its seven S are elements that must fit, not steps',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Before a hard meeting, a leader thinks: “I am afraid of this talk, and when I am afraid I become loud.” In the meeting, the leader feels the voice rise, stops and drinks some water. Which two parts of emotional intelligence follow one another here?',
    hints: ['First the leader notices something. Then the leader masters it.'],
    working: 'To know the own fear and its effect: self-awareness. To stop before becoming loud: self-regulation.',
    explanation: 'The thought before the meeting is self-awareness. The pause in the meeting is self-regulation.',
    choices: [
      'Self-awareness, then self-regulation',
      ['Empathy, then social skills', 'Looked at others instead of oneself.', 'The leader deals with a personal feeling and not with those of others.', 'key'],
      ['Self-regulation, then motivation', 'Took the second for the first.', 'The regulation comes in the meeting. Before it, the leader only notices.'],
      ['Social skills, then self-awareness', 'Turned to ties with others.', 'Nobody is being won for an aim here.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Two mills bring in the same new loom. Mill A trains everyone for three weeks and starts. Mill B first shows why the old looms lose orders, lets weavers help to choose the place of each loom, then trains for two weeks and starts. After a year, the looms run well in B and stand idle in A, although the weavers there passed the test. What is the best explanation?',
    hints: ['Which of awareness, desire, knowledge, ability and reinforcement did each mill take care of?'],
    working: 'A: knowledge only. B: awareness (why), desire (taking part), then knowledge.',
    explanation: 'The weavers in A know how to use the looms, but never saw why, nor wanted them. B dealt with reason and will first.',
    choices: [
      ['Training in A was one week too short', 'Looked at the length of training.', 'It was longer than in B, and the weavers passed the test.', 'key'],
      ['Weavers in A have less skill than those in B', 'Looked at ability.', 'They passed the test. Skill is not the trouble.'],
      'A taught people how, but never dealt with why and will',
      ['Weavers should never be asked for their views', 'Drew the opposite lesson.', 'Taking part is just what helped in B.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'All goals at Pinaki Software are SMART. They are set in January, kept in a closed file, and set low, since the bonus is lost if a goal is missed. In December nearly all goals are met, but two teams have built the same tool, and nobody dared anything new. Which advice does the FAST view give?',
    hints: ['Go through the four letters. Which of them are missing at this firm?'],
    working: 'Frequently discussed: no. Ambitious: no, goals are set low. Specific: yes, as they are SMART. Transparent: no, closed file.',
    explanation: 'Three of the four letters are missing: regular talks, ambition and openness.',
    choices: [
      ['Word the goals more precisely than before', 'Improved what is already there.', 'The goals are specific and measurable already.', 'key'],
      'Talk about goals often, aim higher and open them to all',
      ['Set the goals lower still, so that all are met', 'Went further in the wrong direction.', 'Low goals are the reason why nobody dared anything new.'],
      ['Give up goals, as they led to double work', 'Blamed goals as such.', 'The double work came from keeping them secret.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'people, change and goals',
  cards: 'people, leaders, change and goals',
  know: { title: 'Know the ideas', from: ['true-of-people-at-work', 'which-boundary-department', 'which-quality-of-a-leader', 'which-stage-of-lewin', 'match-the-models', 'pick-activity-or-outcome'] },
  easy: [1],
  guided: { title: 'Leaders and change, step by step', from: ['which-part-of-emotional-intelligence', 'which-step-of-kotter', 'steps-in-the-right-order', 'what-the-person-still-lacks'], hw: [2] },
  first: { title: 'People and leaders', from: ['thinking-feeling-or-will', 'which-quality-of-a-leader', 'true-of-leaders', 'which-part-of-emotional-intelligence', 'where-communication-fails'], hw: [3] },
  second: { title: 'Change and goals', from: ['what-the-person-still-lacks', 'which-step-of-kotter', 'which-letter-of-fast', 'tf-goals', 'goals-of-one-person'] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Organisational genomics', definition: 'A picture taken from biology: an organisation is understood through the interplay of its parts with one another and with their surroundings.' },
  { term: 'Stakeholder', definition: 'A person or group with an interest in what an organisation does.' },
  { term: 'Boundary-spanning department', definition: 'An office that keeps up the contact between an organisation and one group of stakeholders.' },
  { term: 'Organisational behaviour', definition: 'The study of how people act in organisations and how they can work together well.' },
  { term: 'Conative process', definition: 'A process of the will: the drive to begin, to go on or to refuse.' },
  { term: 'Strategic leadership', definition: 'Guiding the making of a strategy so that the organisation gains an advantage.' },
  { term: 'Emotional intelligence', definition: 'The ability to know and steer one’s own feelings and to deal well with those of others.' },
  { term: 'Organisational change management', definition: 'A planned way to prepare and support people and organisation in a change.' },
  { term: 'Unfreeze', definition: 'The first stage of Lewin’s model: the old state is loosened.' },
  { term: 'ADKAR', definition: 'Awareness, desire, knowledge, ability and reinforcement: what a person needs in a change.' },
  { term: 'Management by objectives', definition: 'An approach in which superior and employee agree on goals, and results are judged by them.' },
  { term: 'SMART', definition: 'Specific, measurable, attainable, relevant and time-bound: a check for the wording of a goal.' },
  { term: 'FAST', definition: 'Frequently discussed, ambitious, specific and transparent: four principles for living with goals.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M8',
    unitTitle: 'Introduction to strategic management',
    title: 'Organisational genomics, and goals of people and firm',
    summary:
      'How people and groups in a firm act on one another and with stakeholders; communication and its barriers; strategic leaders and emotional intelligence; the common models of change; and goals for one person that serve the firm: activity and outcome, SMART, FAST and management by objectives.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
