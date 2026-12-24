/**
 * S01 Strategy and strategic management: the topic pack. What a strategy is and what makes one good, advantage over
 * others, the three levels, the directions of corporate strategy, the four elements of strategic management and its purpose, and red and blue oceans.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';

const T = 'S01';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a strategy is', oneLiner: 'A strategy sets the long-term direction and scope of a firm so that it gains an advantage in a changing world.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What makes a strategy good', oneLiner: 'It explains the challenge, chooses an approach and takes steps that fit together; it also says what will not be done.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Competitive advantage', oneLiner: 'Better results than rivals or than the average of the industry; sustained if the lead lasts for years.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Three levels of strategy', oneLiner: 'Corporate: which businesses, and grow, hold or cut back? Business: how to compete? Functional: how does each department help?', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Four elements of strategic management', oneLiner: 'Scan the surroundings, formulate, implement, evaluate, and begin again.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'What strategic management is for', oneLiner: 'It looks at the whole firm and at open questions, to win and keep an advantage.', links: ['c5', 'c3'] },
  { id: 'c7', title: 'Red and blue oceans', oneLiner: 'Fight for known buyers in a crowded market, or open a market that nobody serves yet.', links: ['c3', 'c2'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Suppose the cooks of Annapurna Canteens propose a fine dining room for evening guests. The room would use the best cooks for four hours each day. What does the strategy of the firm say?',
    hints: ['Which approach has the firm chosen? Do the new plans help or hinder it?'],
    working: 'The approach is speed for people with a short lunch break. The best cooks would be missing there.',
    explanation: 'It says no. The dining room draws the best cooks away from what sets the firm apart.',
    choices: [
      ['Yes, since evening guests bring extra income', 'Counted the income and forgot what it costs.', 'The best cooks would no longer work for the lunch trade, on which the advantage rests.', 'key'],
      'No, since it takes cooks from the chosen approach',
      ['Yes, since a strategy should leave all doors open', 'Took indecision for freedom.', 'A strategy chooses. What does not fit is left to others.'],
      ['No, since a canteen may never serve in the evening', 'Made up a rule.', 'An evening service could fit, if it served the same approach.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Annapurna’s return on capital fell from 16% to 14% this year. In the same year the average of its industry fell from 13% to 9%. What is true of its competitive advantage?',
    hints: ['Compare the firm with its industry, in both years.'],
    working: 'Last year the lead was 16 − 13 = 3 points. This year it is 14 − 9 = 5 points.',
    explanation: 'The lead has grown from 3 to 5 points, although the firm’s own return has fallen.',
    choices: [
      ['It has shrunk, as the return fell by 2 points', 'Looked at the firm alone.', 'An advantage is a comparison. The others fell by 4 points.', 'key'],
      ['It is lost, as a falling return means a disadvantage', 'Took any fall for a disadvantage.', 'The firm still earns more than the average.'],
      'It has grown, as the industry fell by more',
      ['It is unchanged, as both returns fell', 'Looked at the direction only.', 'Both fell, but not by the same number of points.'],
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**More than a plan**',
      'You can plan a birthday party. Nobody would call that a strategy. The word goes back to a Greek term for the art of the general, and it still has to do with winning. A **strategy** settles where a firm wants to go in the long run, in which fields it will work, and how it will use its means so as to do better than others in a world that keeps changing.',
      '',
      'Strategic decisions can be known by these marks:',
      '- They look **years ahead**, so nobody can be sure how they will turn out.',
      '- They settle the **scope** of the firm: which goods, which buyers, which regions, and which not.',
      '- They seek an **advantage** over rivals.',
      '- They **fit** the firm to its surroundings, or **stretch** a strength that it has into a new field.',
      '- They may call for large changes in **money, people and plant**, and they shape daily work afterwards.',
      '- They reflect the **values** of those with power, such as owners or founders.',
      '',
      'It follows that they are complex, touch several departments at once, and often bring change inside the firm and in its ties with others.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Annapurna Canteens',
    md: [
      'Annapurna Canteens serves lunch in twenty office blocks. Guests are leaving. The owner could write: “We want to be the best canteen in the country.” That is a **wish**, not a strategy. A good strategy has three parts, shown in the table.',
      '',
      'Note what the approach **rules out**: a long menu. Speed and a long menu pull against each other, and this is called a **trade-off**. A firm that wants to please everyone ends up in the middle of nowhere. Note also that the steps **support one another**. A rival could copy the counters in a week, but to copy the whole system is much harder.',
    ].join('\n'),
    table: {
      caption: 'The three parts of a good strategy',
      head: ['Part', 'What it does', 'At Annapurna Canteens'],
      rows: [
        ['Diagnosis', 'Explains the challenge', 'Guests have 30 minutes for lunch and spend 18 of them in the queue'],
        ['Guiding policy', 'Sets the approach', 'Win by speed: lunch in hand within three minutes, even if the menu is short'],
        ['Coherent actions', 'Carry the approach out', 'Five dishes in place of twenty; orders by phone; dishes packed before noon; cooks trained on these five'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Ahead of whom?**',
      'An advantage is always relative. Hold the firm’s results against those of a rival or against the average of the industry:',
      '- better: **competitive advantage**',
      '- better over many years: **sustained** competitive advantage',
      '- level: **competitive parity**',
      '- worse: **competitive disadvantage**, even if the firm makes a profit',
      '',
      '**Three levels**',
      '- **Corporate strategy**: in which businesses should the group be, and who gets how much money?',
      '- **Business strategy**: how does one unit win in its own market, by competing or with the help of partners?',
      '- **Functional strategy**: how do purchasing, production, staff or finance support the unit, and get the most out of their resources?',
      '',
      'A group uses all three at once. They nest in one another, and so people speak of a **hierarchy of strategy**. If the unit competes by low prices, a purchase department that insists on the finest wood works against it.',
      '',
      '**Three directions of corporate strategy**',
      '- **Growth**. With **diversification** the group goes into a new field, with other products for other buyers: a tea company builds hotels. With **vertical integration** it takes over another stage of its own trade: backward, towards the inputs (a weaving mill buys a spinning mill), or forward, towards the buyer (the mill opens its own shops). An **acquisition**, the purchase of another firm, is a quick means to either.',
      '- **Stability**. The group keeps its fields and its size, because it is content or because the times are unsure.',
      '- **Retrenchment**. The group cuts back. It closes something or sells it (a **divestment**) to stop losses or to free money.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Strategic management: four elements',
    steps: [
      { title: 'Environmental scanning', md: 'Gather news from outside (buyers, rivals, laws, technology) and from inside (strengths and weaknesses), and pass it to those who decide. Series of figures can be extended, and experts can be asked.' },
      { title: 'Strategy formulation', md: 'Settle the mission and the objectives. Weigh strengths and weaknesses against opportunities and threats, choose a strategy and lay down policies.' },
      { title: 'Strategy implementation', md: 'Put it into practice with programmes, budgets and procedures. Much of this is done by middle and lower managers, and the top reviews it.' },
      { title: 'Evaluation and control', md: 'Compare results with aims, find the reasons for the gaps and correct them. If the plan itself was wrong, the process starts anew. It is a cycle.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why is it not enough to run every department well?**',
      'An operational manager keeps goods, sales and services in good order. That is important, but rivals can learn it too. Strategic management asks questions that no department can answer alone and that have no ready rule: Where shall we compete? What will buyers want in ten years? Its aims are to see opportunities and create new ones, to know the few things in which the firm must excel (**critical success factors**), to listen to important stakeholders, to learn from the best, and to overcome **inertia**, the pull of old habits. An advantage is built from four blocks: better **efficiency**, **quality**, **innovation** and **response to customers**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Red ocean and blue ocean: two pictures of a market',
      head: ['Question', 'Red ocean', 'Blue ocean'],
      rows: [
        ['Which market?', 'One that exists and is crowded', 'One that nobody serves yet'],
        ['Which buyers?', 'Those whom the industry has', 'Those who do not buy so far'],
        ['What about rivals?', 'Beat them', 'Make them unimportant'],
        ['What about demand?', 'Fight for what is there', 'Create something new'],
        ['Value or cost?', 'Choose: differentiation (something special) or low cost', 'Seek both at once, by leaving some things out and adding others'],
        ['The danger', 'Prices and profits are pressed down', 'Demand may not come, or imitators may come soon'],
      ],
    },
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Strategy', 'The long-term direction and scope of a firm, chosen to gain an advantage with its resources in a changing world.', 'A hotel group gives up cities and turns to hill resorts.', 'Calling every plan a strategy.'),
  card('c1', 'Marks of a strategic decision', 'Long term, whole firm, scope, advantage, fit with the surroundings, large changes in resources, uncertain outcome.', 'To sell abroad for the first time.', 'Judging by the sum of money alone.'),
  card('c1', 'Fit and stretch', 'Fit: answer a change outside. Stretch: put a strength of the firm to a new use.', 'Paper bags after a ban on plastic: fit. A bell maker casts parts for ships: stretch.', 'Thinking that a firm can only react.'),
  card('c2', 'Three parts of a good strategy', 'Diagnosis of the challenge, guiding policy, coherent actions.', 'Queues are too long; win by speed; five dishes in place of twenty.', 'Writing a target and calling it a strategy.'),
  card('c2', 'Trade-off', 'More of one good thing costs some of another, so a firm has to choose.', 'A long menu or a quick lunch.', 'Promising lowest price and best of everything.'),
  card('c3', 'Competitive advantage', 'Better results than rivals or than the average of the industry.', 'Return of 14% where others earn 9%.', 'Judging a firm by its own profit alone.'),
  card('c3', 'Sustained competitive advantage', 'A lead that lasts over a long period.', 'Ahead of the industry in each of many years.', 'Taking one brilliant year for a lasting lead.'),
  card('c3', 'Competitive parity and disadvantage', 'Parity: level with others. Disadvantage: behind them, even with a profit.', '8% where others earn 12% is a disadvantage.', 'Thinking that a profit rules out a disadvantage.'),
  card('c4', 'Corporate strategy', 'In which businesses should the group be, and how is money shared among them?', 'A group sells its hotels and goes into solar power.', 'Confusing it with how one product competes.'),
  card('c4', 'Business strategy', 'How does one unit win buyers in its own market?', 'A ten-year guarantee that no rival gives.', 'Placing the purchase of another company here.'),
  card('c4', 'Functional strategy', 'How does a department support its unit and get the most out of resources?', 'A two-year school for receptionists.', 'Making it without a look at the business strategy.'),
  card('c4', 'Growth, stability, retrenchment', 'The three directions of corporate strategy: enlarge the group, keep it as it is, or cut it back.', 'Buying a rival; adding nothing for three years; selling the airline.', 'Taking stability for the lack of a strategy.'),
  card('c4', 'Diversification and vertical integration', 'Diversification: a new field, with other products for other buyers. Vertical integration: another stage of the same trade.', 'A dairy opens a cinema; a dairy buys a cattle farm.', 'Calling the purchase of a supplier diversification.'),
  card('c4', 'Acquisition', 'The purchase of another firm: a quick means of growth, in a new field or in the firm’s own trade.', 'A biscuit maker buys a flour mill.', 'Naming it as a direction of its own. Ask what the purchase is for.'),
  card('c5', 'Environmental scanning', 'Gathering news from outside and inside the firm and passing it to those who decide.', 'Birth rates, leather prices and rivals, for a maker of school shoes.', 'Looking outside only.'),
  card('c5', 'Formulation and implementation', 'Formulation chooses mission, objectives, strategy and policies. Implementation carries them out by programmes, budgets and procedures.', 'Choosing hospital paints; then training the salespeople.', 'Placing the budget for a chosen strategy under formulation.'),
  card('c5', 'Evaluation and control', 'Compare results with aims, correct, and start the cycle again if the plan was wrong.', 'Share of the market against the planned share, each quarter.', 'Taking it for the end of the process.'),
  card('c6', 'Strategic and operational management', 'Strategic: whole firm, open questions, long view. Operational: one area, known tasks, daily control.', 'Where to compete; which loom to oil.', 'Thinking that the better foreman is always the better strategist.'),
  card('c6', 'Four building blocks of advantage', 'Superior efficiency, quality, innovation and response to customers.', 'Less coal for the same bricks: efficiency.', 'Mixing up quality (fewer faults) and innovation (something new).'),
  card('c7', 'Red ocean', 'A known, crowded market in which firms fight for the same buyers.', 'Twelve sellers of the same bottled water.', 'Thinking that nobody can earn money there.'),
  card('c7', 'Blue ocean', 'A new market space, with new demand and at first no rivals.', 'Gentle exercise for people who never went to a gym.', 'Taking any product without rivals for a blue ocean.'),
  card('c7', 'Differentiation or low cost?', 'Red ocean: choose one of the two. Blue ocean: seek both at the same time.', 'No beds and no meals, but a quiet cabin for an hour at the station.', 'Thinking that something special must always cost more.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A spice firm makes four decisions on one day. Which of them is **strategic**?',
    hints: ['Which one will still bind the whole firm years from now?'],
    working: 'Three of them deal with the work of the week. One changes the field in which the firm works.',
    explanation: 'To give up whole spices and make only ready mixes changes the scope of the firm for years.',
    choices: [
      ['To buy chillies early, as rain is forecast', 'Took foresight for strategy.', 'It is a purchase for the coming weeks, even if it is a clever one.', 'key'],
      ['To pay the grinders a bonus for clean work', 'Took a matter of staff for strategy.', 'It improves today’s work in one department.'],
      'To give up whole spices and make only ready mixes',
      ['To print next month’s calendar on better paper', 'Took anything for buyers as strategy.', 'It is a detail of advertising.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Sahyadri Group owns a tea company that competes by **low prices**. Which functional strategy fits this business strategy?',
    hints: ['A functional strategy should make the way of competing possible.'],
    working: 'Low prices need low costs. Long runs of a few packs keep the cost of packing low.',
    explanation: 'Production in long runs of a few packs, as it lowers the cost of each pack.',
    choices: [
      ['Marketing: a new hand-painted tin each month', 'Chose what looks good by itself.', 'Hand-painted tins would raise the costs of a tea that is sold by price.', 'key'],
      ['Purchasing: only first leaves from old bushes', 'Chose the finest input.', 'It fits a firm that sells the finest tea, not the cheapest.'],
      ['The group: sell the tea company to a rival', 'Left the functional level.', 'That is a corporate decision, and it ends the business instead of helping it.'],
      'Production: long runs of a few kinds of packs',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A chain of bookshops chose a new strategy last year: reading rooms with coffee. The rooms were built on time and within the budget. They are full, but hardly anyone buys a book. The board now meets. In which element is it at work, and what is its proper task?',
    hints: ['The strategy has been chosen and carried out. What comes next?'],
    working: 'Results are compared with aims. The gap does not come from bad work but from the idea that readers in the rooms would buy.',
    explanation: 'It evaluates. Full rooms without sales put the idea itself in doubt, so the board has to look again at what brings buyers.',
    choices: [
      'Evaluation: find out whether the idea itself holds',
      ['Implementation: build more rooms of the same kind', 'Repeated what has not worked.', 'The rooms were built as planned. More of them would bring more coffee drinkers.', 'key'],
      ['Evaluation: praise the builders and close the matter', 'Checked the budget and not the aim.', 'Time and cost were kept. But the aim was to sell books.'],
      ['Scanning: collect news and leave the rooms aside', 'Went back to the start without using the result.', 'The result of the rooms is the most useful news that the board has.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Four plans lie before a maker of sewing machines. Which one shows the thinking of a blue ocean strategy?',
    hints: ['Which plan aims at people who own no sewing machine and would never buy a usual one?'],
    working: 'Three plans fight for people who sew already. One solves a problem of people who do not sew.',
    explanation: 'The small machine for mending aims at people who do not sew at all. It leaves out most stitches (less cost) and adds ease (more value).',
    choices: [
      ['A machine with 60 stitches, as the leader has 50', 'Added a little more of the same.', 'It fights for the buyers of the leader.', 'key'],
      ['The present machine at a price 10% below all others', 'Took a price war for a new market.', 'It wins present buyers from rivals, until they cut their prices too.'],
      ['A larger share of the shops that sell such machines', 'Took more outlets for new demand.', 'The buyers in these shops are the known ones.'],
      'A palm-sized machine that mends a tear at one touch',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Ravi has run the dye house of a mill for twenty years without a single late order. The board wants Ravi to work out the strategy of the whole mill. Which difficulty should the board expect first?',
    hints: ['How do the tasks of a dye house differ from strategic questions?'],
    working: 'In the dye house, tasks are known and repeat. Strategic questions are open, concern all departments and look years ahead.',
    explanation: 'Ravi is used to clear tasks in one area. Strategy asks open questions that touch the whole mill.',
    choices: [
      ['None, as good operations make a good strategy', 'Took one skill for the other.', 'Good operations are needed, but they do not say where the mill should compete.', 'key'],
      'The questions will be open and concern the whole mill',
      ['The dye house will close without its old head', 'Looked at the wrong place.', 'Somebody else can learn to run it. The question is about the new task.'],
      ['A strategy may be written only by outsiders', 'Made up a rule.', 'People from inside know the firm well and can learn to think in this way.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'how a firm chooses its way',
  cards: 'strategy, levels, process and oceans',
  know: { title: 'Know the ideas', from: ['true-nature-of-strategy', 'pick-the-strategic-decision', 'which-level', 'which-element', 'what-it-is-for'] },
  easy: [1],
  guided: { title: 'Parts of a strategy, step by step', from: ['part-of-a-strategy', 'what-drives-the-decision', 'firm-against-its-industry', 'building-block-of-advantage', 'which-direction'], hw: [2] },
  first: { title: 'Strategy, advantage and levels', from: ['part-of-a-strategy', 'true-of-advantage', 'firm-against-its-industry', 'true-of-the-levels', 'which-direction', 'tf-nature-of-strategy'] },
  second: { title: 'The process, its purpose and the oceans', from: ['true-of-the-process', 'building-block-of-advantage', 'pick-red-or-blue', 'match-strategy-words', 'what-drives-the-decision'], hw: [5] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Strategy', definition: 'The long-term direction and scope of a firm, chosen to gain an advantage with its resources in changing surroundings.' },
  { term: 'Scope', definition: 'The goods, buyers, regions and stages of the trade that a firm takes on.' },
  { term: 'Guiding policy', definition: 'The general approach by which a firm means to meet its main challenge.' },
  { term: 'Trade-off', definition: 'A choice in which more of one good thing means less of another.' },
  { term: 'Competitive advantage', definition: 'Better performance than rivals or than the average of the industry.' },
  { term: 'Competitive parity', definition: 'Performance level with that of rivals.' },
  { term: 'Corporate strategy', definition: 'The choice of the businesses of a group and of how its resources are shared among them.' },
  { term: 'Diversification', definition: 'Growth of a group into a new field, with other products for other buyers.' },
  { term: 'Vertical integration', definition: 'Taking over an earlier or a later stage of the firm’s own trade, such as its supply or its shops.' },
  { term: 'Acquisition', definition: 'The purchase of another firm.' },
  { term: 'Stability strategy', definition: 'The choice of a group to keep its businesses and its size as they are.' },
  { term: 'Retrenchment', definition: 'Cutting a group back by closing or selling parts of it.' },
  { term: 'Business strategy', definition: 'The way in which one business unit competes in its market.' },
  { term: 'Functional strategy', definition: 'The way in which a department supports the strategy of its unit.' },
  { term: 'Environmental scanning', definition: 'Gathering news on the outside world and on the firm itself, and passing it to those who decide.' },
  { term: 'Critical success factors', definition: 'The few things that a firm must do well in order to succeed in its market.' },
  { term: 'Inertia', definition: 'The tendency of a firm to stay with old habits although its surroundings change.' },
  { term: 'Differentiation', definition: 'Standing out by something special that buyers prize and pay for.' },
  { term: 'Red ocean', definition: 'A crowded market in which firms fight for existing demand.' },
  { term: 'Blue ocean', definition: 'A new market space in which demand is created and rivals do not yet matter.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M8',
    unitTitle: 'Introduction to strategic management',
    title: 'Strategy and strategic management',
    summary:
      'What a strategy is and how it differs from a plan; diagnosis, guiding policy and coherent actions; competitive advantage, parity and disadvantage; corporate, business and functional strategy; growth by diversification, vertical integration or acquisition, stability and retrenchment; the four elements of strategic management and what it is for; and red and blue oceans.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
