/**
 * S12 Structure, and strategic business units: the topic pack. Five types of structure with their gains and costs,
 * business units for which a strategy is made, and tests for a design.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { STRUCTURE_ALT, structurePicture } from './S12.drawing';

const T = 'S12';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a structure does', oneLiner: 'It says who answers for what, shapes who talks to whom, and should follow the strategy.', links: ['c2', 'c3', 'c7'] },
  { id: 'c2', title: 'Functional structure', oneLiner: 'Departments by kind of work: expert and lean, but slow and inward-looking when variety grows.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Multidivisional structure', oneLiner: 'Nearly complete businesses for products or regions: close to the market, but work is done twice.', links: ['c2', 'c4', 'c6'] },
  { id: 'c4', title: 'Matrix and transnational structures', oneLiner: 'Two dimensions at once: knowledge meets, but decisions take time and need cooperative managers.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Project-based structure', oneLiner: 'Teams are formed for a task and then dissolved: flexible, but knowledge scatters.', links: ['c4'] },
  { id: 'c6', title: 'Strategic business units', oneLiner: 'Parts of a firm with markets of their own, each of which gets its own strategy.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Tests for a structure', oneLiner: 'Does it fit strategy, centre, people and bounds? Is it clear, lean and open to change?', links: ['c1', 'c6'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Gulmohar Foods has departments for buying, works, sales and accounts. It has always made tea. Now it adds spices and dairy goods, and sales keeps neglecting the new goods. Which structure would give each kind of goods its own team?',
    hints: ['Who should answer for spices as a whole?'],
    working: 'Three kinds of goods, three markets. Each needs its own sales and its own head.',
    explanation: 'In a multidivisional structure, tea, spices and dairy each become a nearly complete business.',
    choices: [
      ['A functional one with a larger sales department', 'Kept the cause.', 'The same department would go on neglecting the new goods.', 'key'],
      'A multidivisional one with three divisions',
      ['A project-based one with teams for one season', 'Took lasting goods for a task with an end.', 'Spices will be sold year after year.'],
      ['A holding company without any goods', 'Went too far.', 'Nobody wants to give up steering the three.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Gulmohar Foods sells its tea under its own brand. It also packs the same tea for a supermarket chain, in whose shops both stand side by side. Why may these be two strategic business units?',
    hints: ['The customers are the same. Are the needed strengths the same too?'],
    working: 'Customers and channel: the same. Capabilities: building a brand against packing at the lowest cost.',
    explanation: 'What makes each of them succeed is different, so each needs its own strategy.',
    choices: [
      ['They are not: same tea and same shoppers, so one unit', 'Stopped at the market.', 'Capabilities count as well.', 'key'],
      ['Because the bags have different sizes', 'Named something without weight.', 'Size calls for no strategy of its own.'],
      'Because brand and house label need different strengths',
      ['Because the law asks for a unit for each buyer', 'Invented a rule.', 'Units are a tool of strategy and not a duty.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Whom do you ask when something goes wrong?**',
      'Every firm has an answer, and it stands in its **structure**: who answers for what, and who reports to whom. A structure does more than the chart shows.',
      '- It shapes **who talks to whom**. People seldom talk past their own line.',
      '- It shows **which experience counts**. Where heads of special fields sit at the top, one rises by special knowledge.',
      '- It helps or hinders the **strategy**. So first comes the way to win and then the structure that fits it: “structure follows strategy”, as Alfred Chandler put it.',
      '',
      'There are five basic types: functional, multidivisional, matrix, transnational and project-based. None of them is the best for all, and many firms blend them.',
    ].join('\n'),
  },
  { type: 'diagram', svg: structurePicture(), alt: STRUCTURE_ALT },
  {
    type: 'example',
    title: 'Worked example: Gulmohar Foods grows',
    md: [
      '**Year 1: only tea.** Four departments under a director. Experts sit together, nothing is done twice, and the director knows everything. A **functional** structure.',
      '',
      '**Year 8: tea, spices, dairy.** Sales thinks only of tea. Every quarrel between sales and works lands on the director’s desk. The firm forms three **divisions**, each with its own works, sales and accounts. Each now cares for its market. The price: three accounts offices, and tea keeps its good ideas to itself.',
      '',
      '**Year 15: nine countries.** Buyers in each country have their own taste, but the group wants to blend tea in two large plants. It tries a **matrix** of products and countries. Knowledge meets, but each price now needs two signatures.',
      '',
      '**And for the new plant?** For two years a **project** team of 20 people from all departments builds it. Then it is dissolved.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Five types: what they give and what they cost',
      head: ['Type', 'Fits', 'Gives', 'Costs'],
      rows: [
        ['Functional', 'Small firms with a narrow range', 'Control from the top, clear roles, expert knowledge', 'Overloaded top, inward-looking “silos”, poor with variety'],
        ['Multidivisional', 'Several products or regions', 'Close to the market, units can be added or closed, trains general managers', 'Work done twice, knowledge kept back, units may drift away'],
        ['Matrix', 'Two dimensions of equal weight', 'Joins knowledge, mixes local and global', 'Slow decisions, two superiors, unclear responsibility'],
        ['Transnational', 'Many countries', 'Local fit, scale and shared ideas at once', 'Very demanding for managers, hard to control'],
        ['Project-based', 'Large tasks with an end', 'Flexible, clear task and date', 'Too many projects, knowledge scatters'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Strategic business units**',
      'An SBU, or **strategic business unit**, is a part of a firm with an outside market of its own, different from that of the other units. For each unit a strategy of its own is made. Two sets of criteria help to find the units:',
      '- **Market**: Do they serve the same kind of customers, through the same channels, against the same rivals?',
      '- **Capabilities**: Do they need the same strengths?',
      '',
      'Only if both answers are yes do two businesses belong to one unit. Take care: a market can be split in a hundred ways. Too many units make the strategy of the whole firm unwieldy. And a unit need not be a box on the chart: one division can hold two units.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Is the new chart any good? The nine tests of Goold and Campbell',
    steps: [
      { title: 'Four tests of fit', md: '**Market advantage**: does it serve the way we want to win? **Parenting advantage**: does it help the centre to add value? **People**: do we have the people for it? **Feasibility**: do law, owners and unions allow it?' },
      { title: 'Two tests on working together', md: '**Specialised cultures**: do experts who need one another stay together? **Difficult links**: which vital contacts will be strained, and what is the remedy?' },
      { title: 'Three tests on order', md: '**Redundant hierarchy**: is there a level that adds nothing? **Accountability**: does each result have one name? **Flexibility**: is there room for what comes next?' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does no firm find the perfect structure?**',
      'Because each structure cuts the firm along one line, and every cut separates people who also have something to say to each other. Cut by function, and the makers of tea lose sight of the buyers of tea. Cut by product, and the accountants of the three divisions lose sight of one another.',
      '',
      'So do not ask “Which structure has no drawback?” Ask “Which contact matters most for our strategy?” Put these people together, and build bridges for the rest: meetings, shared targets, go-betweens.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Formal structure', 'Posts, levels and reporting lines of an organisation.', 'A chart with a director and four departments.', 'Thinking that the chart has no effect on daily talk.'),
  card('c1', 'Structure follows strategy (Alfred Chandler)', 'First choose the way to win, then the structure that supports it.', 'Speed as the aim: design and sampling in one department.', 'Copying the chart of a rival with another strategy.'),
  card('c2', 'Functional structure', 'Departments by kind of work, such as buying, works, sales and accounts.', 'A small firm that makes only ladders.', 'Using it for ten quite different products.'),
  card('c2', 'Functional silo', 'A department that sees only its own task.', 'Marketing and works each blame the other for a late order.', 'Thinking that experts under one roof will also talk to other departments.'),
  card('c2', 'Weak points of a functional structure', 'The top is overloaded with routine and quarrels; it copes poorly with variety; it reacts slowly.', 'Each clash of sales and works lands with the director.', 'Seeing only the expert knowledge.'),
  card('c3', 'Multidivisional structure', 'Largely independent divisions for products, services or regions, each with its own functions.', 'Tractors, pumps and paints, each with works and sellers.', 'Calling the departments of one firm “divisions”.'),
  card('c3', 'Weak points of divisions', 'Work is done twice, knowledge is not shared, units may drift away, short-term targets rule.', 'Five payroll offices in one company.', 'Overlooking the cost of independence.'),
  card('c4', 'Matrix structure', 'Two dimensions, for example product and region, with two superiors for one person.', 'A chemist reports to research and to the region East.', 'Expecting quick decisions.'),
  card('c4', 'Transnational structure', 'Seeks local fit and world-wide coordination; country units specialise and share ideas.', 'Vietnam makes the zips for the whole group.', 'Taking it for a firm that sells the same thing everywhere.'),
  card('c4', 'Four roles in a transnational firm', 'Global business, country, functional and corporate managers.', 'The country manager reports local wishes; the corporate manager keeps the net together.', 'Leaving local needs to the head office.'),
  card('c5', 'Project-based structure', 'Teams are formed for a task and dissolved when it is done.', 'A crew for each film.', 'Forgetting to keep what each team has learnt.'),
  card('c5', 'Weak points of project structures', 'Without central steering, projects multiply and overlap; knowledge scatters.', '63 task groups, three with the same task.', 'Thinking that projects steer themselves.'),
  card('c6', 'Strategic business unit (SBU)', 'A part of a firm with an outside market of its own, for which a strategy of its own is made.', 'School shoes for the state; hand-made shoes for weddings.', 'Taking it for a company in law.'),
  card('c6', 'Criteria for business units', 'Market: customers, channels, rivals. Capability: the strengths that are needed.', 'Own brand and house label: same shoppers, different strengths.', 'Making a unit of each product.'),
  card('c6', 'Too many business units', 'Corporate strategy becomes unwieldy, as the centre must weigh each unit.', '48 hotels, 48 plans, most of them alike.', 'Thinking that finer splits are always better.'),
  card('c7', 'Four tests of fit (Goold and Campbell)', 'Market advantage, parenting advantage, people, feasibility.', 'Eight divisions need eight general managers.', 'Testing only against the chart of a rival.'),
  card('c7', 'Five tests of good design (Goold and Campbell)', 'Specialised cultures, difficult links, redundant hierarchy, accountability, flexibility.', 'What does the regional head add?', 'Mixing up a needless level with a strained contact.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A firm digs metro tunnels. Each contract lasts four years and needs surveyors, miners and lawyers in a different mix. The teams are formed anew each time. What is this structure called?',
    hints: ['What happens to the team after four years?'],
    working: 'Teams are formed for one task and dissolved at its end.',
    explanation: 'It is a project-based structure.',
    choices: [
      ['A functional structure, as there are miners and lawyers', 'Looked at the trades.', 'They do not sit in departments of their own but work together on one task.', 'key'],
      ['A multidivisional structure, as there are several tunnels', 'Took a task for a division.', 'A division is meant to last and has its own market.'],
      'A project-based structure',
      ['A transnational structure, as tunnels are large', 'Looked at the size.', 'Nothing is said of several countries.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Since a seed company introduced a matrix, each new packet needs the consent of the product head and of the country head. Launches take five months instead of two. The director still wants to keep both views. What helps most?',
    hints: ['Both views are wanted. What is open is who has the last word on what.'],
    working: 'The delay comes from bargaining over everything. If it is settled who decides on which matter, less is left to bargain about.',
    explanation: 'Clear rules on who decides what keep both views and shorten the bargaining.',
    choices: [
      ['Two more heads who also have to agree', 'Added to the cause.', 'Each further consent takes more time.', 'key'],
      'Settle who has the last word on which matter',
      ['Do away with the country heads', 'Gave up one of the two views.', 'The director wants to keep both.'],
      ['Launch fewer packets, so that less has to be agreed', 'Cut the business instead of the delay.', 'Each launch would still take five months.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A chain of 300 shops has these levels: shop, area, district, region, zone, head office. The district heads collect the reports of the areas and pass them on to the region without a change. Which test does the structure fail most clearly?',
    hints: ['What do the district heads add?'],
    working: 'They add nothing. A level without a task of its own is surplus.',
    explanation: 'It fails the redundant hierarchy test. The district level could go.',
    choices: [
      ['The people test, as the district heads are lazy', 'Blamed the people.', 'The post has no task of its own. Another person would do no more.', 'key'],
      ['The specialised cultures test, as reports are written', 'Picked a test without a link.', 'No group of experts is torn apart here.'],
      ['The feasibility test, as six levels are forbidden', 'Invented a rule.', 'No law sets a number of levels.'],
      'The redundant hierarchy test',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Aravalli Lock makes padlocks. (1) It sells them to homes through hardware shops, where three cheap brands compete. (2) It sells the same padlocks to homes in the neighbouring state, through hardware shops against the same three brands. (3) It fits locking systems in prisons after long talks with engineers, against one rival from abroad. How many strategic business units are there?',
    hints: ['Compare customers, channels, rivals and needed strengths of each pair.'],
    working: '(1) and (2) agree in all points; only the place differs. (3) differs in all points.',
    explanation: 'Two units: padlocks for homes, and systems for prisons.',
    choices: [
      ['Three, as there are three businesses in the list', 'Counted the lines.', 'Another place alone does not call for another strategy here.', 'key'],
      ['One, as locks are locks', 'Went by the goods.', 'Prisons choose in another way than homes.'],
      'Two: padlocks for homes, systems for prisons',
      ['Two: one for each state', 'Split by place.', 'The two states have the same customers, channel and rivals, and the prisons would be left out.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company has divisions for fertiliser and for paint. Both divisions are paid by their own yearly profit. The fertiliser division has found a way to cut the cost of a chemical by a third. The paint division uses the same chemical and hears of it two years later by chance. What would have prevented this best, with the divisions kept?',
    hints: ['Why did the fertiliser division have no reason to speak?'],
    working: 'The pay rewards only the division’s own profit. Sharing costs time and brings nothing. So the reward has to be changed and a place for exchange created.',
    explanation: 'If a part of the pay depends on the result of the whole company, and the engineers meet, sharing becomes worthwhile.',
    choices: [
      ['Higher bonuses on the yearly profit of each division', 'Strengthened the cause.', 'Each division would think even more of itself.', 'key'],
      ['A ban on new methods in a single division', 'Stopped the good with the bad.', 'Then nothing would be found that could be shared.'],
      ['A third division that makes the chemical in secret', 'Added another wall.', 'The trouble is that knowledge is not shared.'],
      'Pay that also counts the whole company, and regular meetings of engineers',
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'who answers for what',
  cards: 'five structures, business units and tests',
  know: { title: 'Know the structures', from: ['which-structure', 'true-of-structures', 'match-structure-words', 'pick-the-advantage', 'true-of-business-units'] },
  easy: [1],
  guided: { title: 'Gains and costs, step by step', from: ['which-structure-causes-it', 'true-of-mixed-structures', 'pick-the-advantage', 'which-transnational-manager'], hw: [2] },
  first: { title: 'Structures at work', from: ['which-structure-causes-it', 'which-transnational-manager', 'true-of-mixed-structures', 'structure-for-the-case', 'tf-structures'] },
  second: { title: 'Business units and tests', from: ['one-unit-or-two', 'pick-the-criterion', 'which-test-of-fit', 'how-many-business-units', 'true-of-testing-a-structure'], hw: [3] },
  hard: [4, 5],
});

const glossary = [
  { term: 'Organisational structure', definition: 'The posts, levels and reporting lines of an organisation.' },
  { term: 'Functional structure', definition: 'A structure with departments by kind of work.' },
  { term: 'Multidivisional structure', definition: 'A structure with largely independent divisions for products, services or regions.' },
  { term: 'Matrix structure', definition: 'A structure in which two dimensions cross, so that people report to two managers.' },
  { term: 'Transnational structure', definition: 'A structure that seeks closeness to each country and world-wide coordination at once.' },
  { term: 'Project-based structure', definition: 'A structure of teams that are formed for a task and then dissolved.' },
  { term: 'Functional silo', definition: 'A department that looks only at its own task.' },
  { term: 'Strategic business unit (SBU)', definition: 'A part of a firm with an outside market of its own, for which a strategy of its own is made.' },
  { term: 'Holding company', definition: 'Here: a centre that owns businesses but hardly steers them.' },
  { term: 'Delayering', definition: 'Taking levels of management out of a structure.' },
  { term: 'Accountability', definition: 'The duty to answer for a result.' },
  { term: 'Parenting advantage', definition: 'What a corporate centre adds to the value of its units.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M10',
    unitTitle: 'Formulation and implementation of strategy',
    title: 'Structure, and strategic business units',
    summary:
      'Functional, multidivisional, matrix, transnational and project-based structures with what they give and what they cost; how strategic business units are found by market and capability; and nine tests by which a structure can be judged.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
