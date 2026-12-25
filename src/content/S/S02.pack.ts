/**
 * S02 Vision, mission, objectives and culture: the topic pack. The chain from a picture of the future to a dated
 * result, what makes objectives good, the layers of culture and how they steer a strategy, and ethics.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { CULTURE_ALT, culturePicture } from './S02.drawing';

const T = 'S02';

const concepts: Concept[] = [
  { id: 'c1', title: 'Vision', oneLiner: 'A vivid, credible picture of what a firm wants to become, special to that firm and backed by deeds.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'Mission', oneLiner: 'What the firm does now, for whom, and why it exists; best worded by the need of the customer.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'From mission to objectives', oneLiner: 'Goals and objectives turn vision and mission into results that can be reached and checked.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Qualities of a good objective', oneLiner: 'Specific, understandable, measurable, attainable, relevant and time-bound.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Points to watch in setting objectives', oneLiner: 'Detail at each level, number, periods, proof, and whether the firm truly pursues what it professes.', links: ['c4'] },
  { id: 'c6', title: 'Culture in four layers', oneLiner: 'Values, beliefs and behaviours lie around a core of assumptions that nobody questions.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'Culture and strategy', oneLiner: 'Culture drives a strategy and can hold it captive; to manage it, make it visible first.', links: ['c6', 'c1'] },
  { id: 'c8', title: 'Ethics and governance', oneLiner: 'Right conduct asks for more than the law: stated values, leaders who live by them, and fitting rewards.', links: ['c6', 'c7'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'The sales head of Nirmal Filters proposes one more objective: “Become better known in the villages soon.” Which wording turns it into a good objective?',
    hints: ['A good objective has a yardstick and a date, and it can be reached.'],
    working: '“Better known” needs a yardstick, and “soon” needs a date. The figure must be within reach.',
    explanation: 'The survey gives a yardstick, 50% a level that can be reached, and March a date.',
    choices: [
      ['Become much better known in all villages very soon', 'Added strong words.', 'Strong words still give neither a yardstick nor a date.', 'key'],
      ['Be known to every person in the country by next week', 'Set an aim out of reach.', 'It can be checked, but nobody could reach it.'],
      'Be known to 50% of village homes in the March survey',
      ['Paint the office of the sales head by the end of March', 'Set an aim without a link.', 'It has a date, but it does not make the filters known.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Nirmal Filters now wants to rent out filters instead of selling them. Its sellers have always said: “A sale is done when the customer has paid.” Why may the plan fail although it is well worked out?',
    hints: ['What do the sellers take for granted, and what does renting need?'],
    working: 'Renting begins when the filter is installed. It needs care for years. The sellers’ habit is to stop after the payment.',
    explanation: 'The habit of the sellers does not fit a business that lives on care after the first day. The firm must deal with it openly.',
    choices: [
      'The sellers’ habit runs against what renting needs',
      ['The plan has no figures for the profit of the first year', 'Made up a gap in the plan.', 'The question says that the plan is well worked out.', 'key'],
      ['Customers in villages never rent anything from firms', 'Claimed something without proof.', 'Nothing in the scene says so.'],
      ['Renting is not a strategy but only a kind of contract', 'Quarrelled about a word.', 'To move from selling to renting changes the whole way of doing business.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Where to, and what for?**',
      'Imagine a bus. The **vision** is the place on the horizon that the passengers dream of. The **mission** tells who is on this bus today and why it runs at all. The **values** say how the passengers treat one another on the way. The **objectives** are the milestones: Nagpur by noon.',
      '',
      '**Vision**: a picture of the future that a firm wants to reach. A good one is vivid, ambitious but credible, and special to this firm. It inspires, gives people a common purpose and encourages long-term thinking and brave trials. It works best if',
      '- it speaks of what customers need,',
      '- people inside the firm have helped to shape it,',
      '- structure and pay fit it, and',
      '- the firm backs it with steps that are hard to take back, such as a new plant.',
      '',
      '**Mission**: the present business. Who are we, what do we do, for whom and why? It can be worded in two ways. A **product-oriented** line says “We make fountain pens”. A **customer-oriented** line says “We help people to put their thoughts on record”. The second leaves more freedom. If pens go out of use, the need is still there.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Nirmal Filters',
    md: [
      'Nirmal Filters makes water filters. The table shows the chain from the horizon to next March. Read it downwards: each line makes the one above it more concrete. Read it upwards: each line has its reason in the one above.',
      '',
      '**Goal or objective?** Writers do not agree on these two words, so you should know both usages.',
      '- **In this course**, a goal is broad, and an **objective** is concrete. It says what is to be reached, how it is measured and by when.',
      '- **Some texts for Indian exams** call goals **close-ended**: they are precise, and one can say when they are reached. They call objectives **open-ended**: they describe a future state for which the firm keeps working, such as “be the safest maker of filters”.',
      '',
      'Both usages agree on the rest. Both words follow from vision and mission. Objectives show how the goals are to be reached, tell the world outside what the firm stands for, guide decisions and are the yardstick for judging performance.',
      '',
      '**In the exam**: if you have to compare the two, say which usage you follow, give an example of each, and name the other usage. If a question with options speaks of “close-ended” or “open-ended”, it follows the second usage: goals are close-ended and objectives open-ended.',
    ].join('\n'),
    table: {
      caption: 'From vision to objective, in the words of this course',
      head: ['Step', 'At Nirmal Filters'],
      rows: [
        ['Vision', 'One day, no child in our state will fall ill from water'],
        ['Mission', 'We give homes without piped water a safe glass of water every day'],
        ['Values', 'We never sell a filter that we would not use at home'],
        ['Goal', 'Reach many more village homes'],
        ['Objective', 'Install 12,000 filters in village homes by 31 March 2028'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A good objective has six qualities**',
      '- **Specific:** it says exactly what, who and where.',
      '- **Understandable:** it is clear to those who must reach it.',
      '- **Measurable:** it has a yardstick, best a figure.',
      '- **Attainable:** it is hard, but within reach.',
      '- **Relevant:** it serves vision and mission.',
      '- **Time-bound:** it has a date.',
      '',
      '**Six points to watch when a firm sets its objectives**',
      '- **Specificity:** how much detail does each level need?',
      '- **Multiplicity:** how many aims, and in which areas?',
      '- **Periodicity:** which periods, and do they fit together?',
      '- **Verifiability:** how shall we know that an aim is met? If no figure fits, experts can judge.',
      '- **Reality:** is the **official** aim also the **operative** one? Look where the money goes.',
      '- **Quality:** does the aim give a direction and a basis for judging results?',
    ].join('\n'),
  },
  { type: 'diagram', svg: culturePicture(), alt: CULTURE_ALT },
  {
    type: 'text',
    md: [
      '**Culture: how things are done here**',
      'Culture is what the members of an organisation share and take for granted. The picture shows four layers. **Values** can be read in papers. **Beliefs** are heard when people discuss definite matters (“We do not trade with firms abroad”). **Behaviours** are seen: routines, doors, clothes, who eats with whom. The core, also called the **paradigm**, consists of assumptions so natural that nobody can explain them.',
      '',
      '**What does this have to do with strategy?**',
      '- **Culture drives strategy.** Under pressure, managers first look for answers that fit what they know. A maker of mechanical watches meets quartz with finer springs. A firm can thus become the captive of its culture.',
      '- **Culture is hard to manage**, because the core is hard to see. The first step is to make it visible: watch what people do, and ask what they never mention.',
      '- **Culture can be an advantage.** Machines can be bought. Habits that have grown over years cannot.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Three steps to ethical conduct',
    steps: [
      { title: 'State the values', md: 'Write down in a **code of ethics** what the firm holds to be right and what it will not do.' },
      { title: 'Live by them', md: 'Leaders speak of the values again and again and follow them in their own decisions, also when it costs money.' },
      { title: 'Reward and sanction', md: 'Pay and promotion go to those who act rightly. Those who do not must feel it. If tricks bring a bonus, the code is waste paper. As a further safeguard beside these three steps, some firms let an **independent firm** check their conduct.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is it not enough to obey the law?**',
      'The law is the least that is asked. A contract can be legal and yet hide something that the customer ought to know. **Business ethics** ask what society holds to be fair and honest in business. Many of these norms have become law, but not all. Ethical values work like guard rails: they keep a firm on the road while it chases its aims, and they protect the trust on which its advantage rests.',
      '',
      '**Corporate governance** belongs here too. It is the system by which a company is directed and controlled, with checks and balances, so that managers act for the owners and within the law. It works best together with a code and with upright leaders.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Vision', 'A picture of the future that a firm wants to reach.', '“One day, no child in our state will fall ill from water.”', 'Writing down the present business.'),
  card('c1', 'Marks of a good vision', 'Vivid, ambitious but credible, special to the firm, useful for decisions.', 'A valley that waits for its first train.', 'A line on “excellence” that fits any firm.'),
  card('c1', 'What makes a vision work', 'It speaks of customers, staff helped to shape it, pay and structure fit it, and hard-to-reverse steps back it.', 'A solar firm moves its works to the desert.', 'Hanging it on the wall and leaving it there.'),
  card('c2', 'Mission', 'What the firm does now, for whom, and why it exists.', '“We repair farm machines on the field.”', 'Mixing it up with the profit target of the year.'),
  card('c2', 'Product-oriented and customer-oriented mission', 'The first names the goods, the second the need. The second leaves room for new ways to meet the need.', '“We make trunks” against “We keep belongings safe on a journey”.', 'Thinking that naming the product is the safer way.'),
  card('c3', 'Objective', 'A concrete result, with a yardstick and usually a date.', '12,000 filters by 31 March 2028.', 'Calling “grow strongly” an objective.'),
  card('c3', 'From vision to objective', 'Vision, mission, goals, objectives: each step is more concrete than the one before.', 'Safe water for all; safe water for homes without pipes; more village homes; 12,000 filters.', 'Setting objectives that have no link with the mission.'),
  card('c3', 'Goal and objective: two usages', 'Here: a goal is broad, an objective concrete. Some texts: goals are close-ended and precise, objectives open-ended future states.', '“Reach more village homes” and “12,000 filters by 31 March 2028”.', 'Comparing the two without saying which usage you follow.'),
  card('c4', 'Six qualities of a good objective', 'Specific, understandable, measurable, attainable, relevant, time-bound.', 'Cut waste of cloth from 8% to 5% by 30 June.', 'Forgetting the date.'),
  card('c4', 'Attainable', 'Hard enough to call for effort, but within reach.', 'Two sewing machines cannot make 5,000 shirts a week.', 'Thinking that an impossible aim spurs people on.'),
  card('c5', 'Specificity and multiplicity of objectives', 'Specificity: how detailed at each level? Multiplicity: how many, and in which areas?', '“Be safe” for the group, “helmets on” for the furnace.', 'Setting 46 aims at once.'),
  card('c5', 'Periodicity and verifiability of objectives', 'Periodicity: long, medium and short term must fit together. Verifiability: how to see that the aim is met.', 'Experts assess “good name”, as no figure fits.', 'Dropping an aim because it has no figure.'),
  card('c5', 'Official and operative objectives', 'Official: what the firm professes. Operative: what it truly pursues, as its spending and rewards show.', '“Staff come first”, but nothing is spent on training.', 'Believing the brochure.'),
  card('c6', 'Four layers of culture', 'Values, beliefs, behaviours, and at the core taken-for-granted assumptions (the paradigm).', 'Handbook, talk, routines, and what nobody questions.', 'Taking the written values for the whole culture.'),
  card('c6', 'Paradigm of an organisation', 'The set of assumptions that its members share and hardly notice.', 'A newspaper never wonders why news must be on paper.', 'Expecting the members to describe it at once.'),
  card('c7', 'Captive of its culture', 'A firm looks for answers only within what it knows and values.', 'Finer springs as an answer to quartz watches.', 'Thinking that a strong culture always helps.'),
  card('c7', 'Managing culture', 'Make it visible first: watch conduct, and ask what is never mentioned.', 'Nobody ever speaks of selling abroad.', 'Trusting that a memo will change it.'),
  card('c8', 'Three steps to ethical conduct', 'State the values in a code, live by them at the top, reward and sanction.', 'A bribe refused is rewarded, though the order is lost.', 'Printing a code and changing nothing else.'),
  card('c8', 'Law and ethics', 'The law is the least that is asked. Ethics can ask for more.', 'A legal contract that hides a rise of the rate.', 'Taking “legal” for “right”.'),
  card('c8', 'Corporate governance', 'The system by which a company is directed and controlled, with checks and balances.', 'Directors question the bonus of the managers.', 'Confusing it with daily management.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which of these lines is the **vision** of a firm that makes artificial limbs?',
    hints: ['Which line paints a future?'],
    working: 'One line pictures a future. The others name a present task, a way of behaving and a dated result.',
    explanation: 'A land in which nobody is kept from work or play by a lost limb is a future that the firm wants to help bring about.',
    choices: [
      ['We fit limbs in small towns, within a week', 'Chose the mission.', 'It says what the firm does at present and for whom.', 'key'],
      'A land where a lost limb stops nobody from living fully',
      ['We tell each patient honestly what a limb can do', 'Chose a value.', 'It says how the staff should behave.'],
      ['Fit 3,000 limbs in the year that ends in March 2028', 'Chose an objective.', 'It names a result with a figure and a date.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The report of a mill calls clean air its “first objective”. This year the mill spent ₹ 2 lakh on filters and ₹ 90 lakh on faster looms, and managers get a bonus for metres of cloth only. How would you describe the clean air here?',
    hints: ['Compare what is professed with where money and rewards go.'],
    working: 'Report: clean air first. Money and bonus: output. The operative objective is output.',
    explanation: 'It is an official objective. What the mill truly pursues is output, as money and bonus show.',
    choices: [
      ['Its operative objective, as the report puts it first', 'Believed the report.', 'The operative objective is the one that is truly pursued. Money and bonus point to output.', 'key'],
      ['Its mission, as it stands in a report', 'Went by the place of the words.', 'The mission would say what the mill does and for whom.'],
      ['Not an aim at all, as nothing was spent on it', 'Read the figures too quickly.', '₹ 2 lakh were spent. It is an aim, but only in second place.'],
      'An official objective, while output is the operative one',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A visitor to a bank notes four things. Which of them points to the **core** of its culture, the taken-for-granted assumptions?',
    hints: ['Which of them do the staff themselves not notice?'],
    working: 'A printed principle is a value, a spoken view a belief, a daily custom a behaviour. The core works unnoticed.',
    explanation: 'That nobody has ever thought of a woman as head of the vault, and that all are surprised at the question, shows an assumption that was never put into words.',
    choices: [
      ['The wall bears the words “Safety before speed”', 'Chose a value.', 'It is a written principle.', 'key'],
      ['Clerks say: “Large borrowers are the riskiest”', 'Chose a belief.', 'It is a view on one matter, and people express it.'],
      'All are surprised when asked why no woman runs the vault',
      ['Every evening at six, all count the cash together', 'Chose a behaviour.', 'It is a routine that anyone can see.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Two firms want their buyers to stop taking gifts. Firm P puts up a code of ethics; its directors go on accepting holidays from suppliers. Firm Q has a code as well; its head sent back a watch and told the staff, and a buyer who took a phone was moved to another post. What explains why Q succeeds and P does not?',
    hints: ['Which of the three steps to ethical conduct has each firm taken?'],
    working: 'P: values stated, but not lived, and nothing follows from a breach. Q: stated, lived by the head, and enforced.',
    explanation: 'Q has taken all three steps. P has only stated its values, and its directors show that they do not mean them.',
    choices: [
      ['Q wrote a longer code with more examples', 'Looked at the text.', 'Nothing is said on its length. Both firms have a code.', 'key'],
      'Q’s leaders live by the code, and breaches have results',
      ['P’s buyers are worse people than Q’s buyers', 'Blamed character.', 'People learn from what leaders do and from what follows a breach.'],
      ['P acted against the law, and Q did not', 'Turned it into a question of law.', 'The scene does not speak of the law. The point is example and consequence.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A maker of printed road maps defines its business as “maps of the finest paper”. A young manager proposes “We help people to find their way”. The founder objects: “Then we could do anything!” What is the best judgement?',
    hints: ['What does each line allow and rule out if phones replace paper?'],
    working: 'The old line ends with paper. The new one allows phones, signs and guides, but still rules out what does not help people to find their way.',
    explanation: 'The new line is wider but not without limits. It names a need, and only what serves this need belongs to the firm.',
    choices: [
      ['The founder is right: a mission should name the product', 'Took the narrow line for the safe one.', 'It ties the firm to paper, which people may give up.', 'key'],
      ['Both lines say the same in other words', 'Overlooked the difference.', 'One names an article, the other a need.'],
      ['A mission is no use, as the market decides anyway', 'Threw out the idea of a mission.', 'The line decides which changes the firm sees as its own business.'],
      'The new line is better: it names a need and still sets limits',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A report says: “Our **objective** is to be the safest maker of stoves. Our **goal** is to bring burns down to six a year by March.” A student says that the two words have been mixed up. What is the best reply?',
    hints: ['Does every writer use the two words in the same way?'],
    working: 'The precise aim with a date is called a goal here, and the lasting aim an objective. Some texts use the words like this: close-ended goals, open-ended objectives.',
    explanation: 'The report follows the usage in which goals are close-ended and objectives open-ended. Others use the words the other way round, so one should say what one means.',
    choices: [
      ['The student is right, as a precise aim is never called a goal', 'Knew one usage only.', 'Writers differ. Some call exactly the precise, close-ended aim a goal.', 'key'],
      ['The words do not matter, as neither of the lines is an aim', 'Threw out both lines.', 'Both lines name something that the firm wants to reach.'],
      'The report follows a usage in which goals are the precise aims',
      ['The first line is a mission, as it has no figure and no date', 'Sorted by the lack of a figure.', 'A mission says what the firm does, for whom and why.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'from a dream to a date',
  cards: 'vision, objectives, culture and ethics',
  know: { title: 'Know the ideas', from: ['true-of-vision-and-mission', 'which-kind-of-statement', 'match-aims-and-culture', 'which-layer-of-culture', 'step-towards-ethical-conduct'] },
  easy: [1],
  guided: { title: 'Good objectives, step by step', from: ['pick-the-well-set-objective', 'which-quality-is-missing', 'objective-that-serves-the-mission', 'which-point-is-raised'], hw: [2] },
  first: { title: 'Mission and objectives', from: ['pick-customer-or-product-view', 'objective-that-serves-the-mission', 'which-quality-is-missing', 'which-point-is-raised', 'tf-objectives'], hw: [6] },
  second: { title: 'Culture and ethics', from: ['which-layer-of-culture', 'true-of-culture', 'true-of-ethics', 'step-towards-ethical-conduct', 'how-culture-steers'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Vision', definition: 'A picture of the future that a firm wants to reach.' },
  { term: 'Mission', definition: 'A statement of what a firm does, for whom, and why it exists.' },
  { term: 'Customer-oriented mission', definition: 'A mission that defines the business by the need it meets and not by the goods it makes.' },
  { term: 'Goal', definition: 'A broad aim, in the usage of this course. Some texts use the word for a precise, close-ended aim.' },
  { term: 'Objective', definition: 'A concrete result to be reached, with a yardstick and usually a date. Some texts use the word for an open-ended future state.' },
  { term: 'Official objective', definition: 'An objective that a firm professes in public.' },
  { term: 'Operative objective', definition: 'An objective that a firm truly pursues, as its spending and rewards show.' },
  { term: 'Organisational culture', definition: 'The values, beliefs, habits and assumptions that the members of an organisation share.' },
  { term: 'Paradigm', definition: 'The core of a culture: assumptions that its members take for granted.' },
  { term: 'Values', definition: 'Principles that say how people in a firm should conduct themselves.' },
  { term: 'Code of ethics', definition: 'A formal statement of what a firm holds to be right conduct.' },
  { term: 'Business ethics', definition: 'Norms of right conduct in business that society agrees on, such as honesty and fairness.' },
  { term: 'Corporate governance', definition: 'The system by which a company is directed and controlled in the interest of its owners and others with a stake in it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M8',
    unitTitle: 'Introduction to strategic management',
    title: 'Vision, mission, objectives and culture',
    summary:
      'What a vision and a mission are and what makes them useful; product and customer views of a business; goals and objectives in both usages; the qualities of a good objective and the points to watch in setting objectives; the four layers of culture and their pull on strategy; and how a firm fosters ethical conduct.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
