/**
 * C29 Management accounting and the management accountant: the topic pack, a theory topic. What it is, its
 * scope, how it stands beside financial and cost accounting, four stages of its history, older and newer
 * techniques, and the functions and changing role of the management accountant.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C29';

const concepts: Concept[] = [
  { id: 'c1', title: 'What management accounting is', oneLiner: 'Information and advice, in money or not, that helps managers to plan, control and decide.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Scope and useful information', oneLiner: 'From budgets to tax and internal control: whatever bears on the decision, and in time.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Beside financial accounting', oneLiner: 'One looks back and reports to outsiders by rule. The other looks ahead and serves managers.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Beside cost accounting', oneLiner: 'Cost accounting finds and controls cost. Management accounting uses this and much else to advise.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Four stages of its history', oneLiner: 'Cost, then information for planning and control, then less waste, then value.', links: ['c6', 'c8'] },
  { id: 'c6', title: 'Older and newer techniques', oneLiner: 'Older tools look at cost and budgets. Newer ones add quality, time, customers and rivals.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'What the management accountant does', oneLiner: 'Plans, controls, reports, coordinates, explains, and guards assets. Managers decide.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'How the role is changing', oneLiner: 'World markets, short product lives, computers and care for nature turn a record keeper into a partner.', links: ['c7', 'c5'] },
];

// ---------------------------------------------------------------- the worked example

/** Rukmini Bakery: a special order of 1,000 cakes. */
export const CAKE = { material: 110, wages: 40, variable: 20, fixed: 60, offer: 200, order: 1000 };
export const FULL = CAKE.material + CAKE.wages + CAKE.variable + CAKE.fixed;
export const EXTRA = CAKE.material + CAKE.wages + CAKE.variable;
export const GAIN = (CAKE.offer - EXTRA) * CAKE.order;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Which question of the owners of Rukmini Bakery can its yearly financial accounts answer?',
    hints: ['Which one is about the past of the whole firm?'],
    working: 'Yearly accounts show the past result and position of the whole firm. The other three questions are about the future or about one part of the bakery.',
    explanation: 'What profit the whole bakery made last year.',
    choices: [
      ['Whether a second oven should be bought', 'Expected past figures to answer a question about the future.', 'That needs estimates of the extra sales and costs.', 'key'],
      'What profit the whole bakery made last year',
      ['Which of the three shops wastes the most cream', 'Expected detail from accounts of the whole firm.', 'Yearly accounts do not show the waste of each shop.'],
      ['How many cakes will be ordered at the next festival', 'Took a record for a forecast.', 'Orders of the future are estimated, not recorded.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `The owners of Rukmini Bakery accept the order. A week later the price of butter goes up by a third. What should the management accountant do first?`,
    hints: ['Which figure in the study has changed, and who should know?'],
    working: 'The order was accepted on an extra cost of ₹ 170 a cake. Dearer butter raises this cost. The owners need the new figure while they can still act.',
    explanation: 'Work out the effect on the order, and tell the owners at once what can be done.',
    choices: [
      ['Wait for the actual cost of the order, so as to be exact', 'Put exactness before usefulness.', 'When the cakes are baked, nothing can be changed.', 'key'],
      ['Cancel the order on behalf of the owners', 'Took over the decision.', 'The accountant advises. The owners decide.'],
      ['Leave the study as it is, since it was right when it was made', 'Took advice as finished once it was given.', 'A change outside the firm can turn a good decision into a bad one.'],
      'Work out the new gain from the order, and tell the owners now',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Accounting for the people who run the firm**',
      'Banks, owners and the tax office want to know how a firm has done. The people who run it ask other things. What will this order cost us? Which shop needs help? Can we pay the wages in March?',
      '',
      '**Management accounting** gives managers the information they need to **plan**, to **control** and to **decide**. Its main features are:',
      '- It looks **ahead**. The past is used as a guide.',
      '- It uses **money figures and others**: hours, returns, customers lost.',
      '- It has **no form set by law**. A useful report is a good report.',
      '- It looks for **causes and effects**, not only results.',
      '- It gives advice. **The managers decide.**',
      '',
      'Its scope is wide. It includes budgets, cost control, reports, tax, internal checks and the meaning of the figures. Its limits are plain too: it is no better than the records on which it rests, and many of its figures are estimates.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one order, three kinds of accounting',
    md: [
      `Rukmini Bakery sells cakes at ₹ 280. A school offers ${r(CAKE.offer)} each for ${CAKE.order.toLocaleString('en-IN')} cakes. The bakery has time and room to spare, and its other sales would not change. Should it agree?`,
      '',
      `The financial accountant can say that the bakery made a profit of ₹ 6,00,000 last year. The cost accountant can say that a cake costs ${r(FULL)}, with a share of fixed cost. On that figure the order seems to lose ₹ 30 a cake.`,
      '',
      `The management accountant asks what would **change**. Fixed cost would stay the same. The extra cost is ${r(EXTRA)} a cake, so the order adds ${r(CAKE.offer)} − ${r(EXTRA)} = ₹ 30 a cake, or ${r(GAIN)} in all.`,
      '',
      'The report also names a risk that has no figure: other customers may hear of the price and ask for it. Then the owners decide.',
    ].join('\n'),
    table: {
      caption: 'Cost of one cake',
      head: ['Cost', 'Full cost (₹)', 'Extra cost of the order (₹)'],
      rows: [
        ['Material', String(CAKE.material), String(CAKE.material)],
        ['Wages paid by the cake', String(CAKE.wages), String(CAKE.wages)],
        ['Gas and packing', String(CAKE.variable), String(CAKE.variable)],
        ['Share of fixed cost', String(CAKE.fixed), '0'],
        ['Total', String(FULL), String(EXTRA)],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Three branches of accounting',
      head: ['Point', 'Financial', 'Cost', 'Management'],
      rows: [
        ['Main question', 'How did the firm do?', 'What does it cost?', 'What should be done?'],
        ['Main users', 'Owners, lenders, the state', 'Managers', 'Managers'],
        ['Looks at', 'The whole firm', 'Products, jobs, departments', 'Any part, and the world outside'],
        ['Time', 'The past', 'Past and present, with standards', 'Mainly the future'],
        ['Data', 'Money', 'Money and quantities', 'Money, quantities and opinion'],
        ['Law', 'Needed for every company', 'Cost records and audit for some companies', 'None'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Four stages of management accounting',
      head: ['Stage', 'Main aim', 'What was new'],
      rows: [
        ['Up to 1950', 'Find product cost, control money', 'Costing of simple products made by hand work'],
        ['1950 to 1965', 'Information for planning and control', 'Reports by responsibility, profit analysis'],
        ['1965 to 1985', 'Less waste in the work', 'Quality and cost improved together, under pressure from abroad'],
        ['From 1985', 'Create value with the resources used', 'Customers, rivals and strategy come into view'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Contemporary techniques',
      head: ['Technique', 'What it does', 'Use it when'],
      rows: [
        ['Target costing', 'Takes the desired profit from the price buyers will pay, and designs to the cost that is left', 'The market sets the price of a new product'],
        ['Life cycle costing', 'Adds up all costs of a product from design to withdrawal', 'Much is spent before the first sale or after the last'],
        ['Just in time', 'Buys and makes goods only when they are needed', 'Stocks are large and suppliers can be relied upon'],
        ['Total quality management', 'Makes everybody answer for doing the work right the first time', 'Faults and repeat work are common'],
        ['Kaizen', 'Makes small improvements all the time', 'The product and its process are settled'],
        ['Theory of constraints', 'Raises the output of the slowest step first', 'Work piles up at one point'],
        ['Benchmarking', 'Compares the firm with the best performer', 'Others do the same work better'],
        ['Value chain analysis', 'Follows value from the supplier to the customer', 'The firm asks where in the chain it could earn more'],
        ['SWOT analysis', 'Sets strengths and weaknesses beside chances and dangers outside', 'A strategy is to be chosen'],
        ['Balanced scorecard', 'Measures customers, processes and learning beside money', 'Money figures alone hide what is going wrong'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Tools and people**',
      'A new stage does not end the old one. Firms still use the **traditional** tools: budgets, standard costs, marginal and absorption costing, cost-volume-profit analysis, ratios. To these they add the **contemporary** ones in the table above.',
      '',
      'Tools do not fall neatly into stages. Just in time, for example, grew up in Japan during the third stage and spread to the rest of the world in the fourth.',
      '',
      'The **management accountant** plans, controls, reports, coordinates departments, explains figures in plain words, judges the effect of changes outside and guards assets.',
      '',
      '**Why the role changes**',
      '- **World markets** bring in strong rivals. Customers look at cost, quality, reliability, delivery and new products.',
      '- **Short product lives** mean that cost must be right at the design stage.',
      '- **Computers** give managers the figures at once. They need help with the meaning.',
      '- **Care for nature** calls for figures on waste, water and energy.',
      '- **Free markets** end protected prices. Each firm must know what earns money.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why did the subject have to change?**',
      'By the 1980s many firms used costing methods worked out some sixty years before. Those methods suited factories with a few simple products and much hand work. Machines had since taken over, products had multiplied and good firms abroad sold better goods for less.',
      '',
      'Reports came too late, covered too much at once and said nothing about customers or rivals. Critics said that, by the end of the third stage, management accounting had **lost its relevance**. The answer was not to drop the old tools, but to look wider. **Strategic management accounting** adds facts about markets and competitors, so that figures help a firm to choose where it is going.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Management accounting', 'Finding, preparing and explaining information that helps managers to plan, control and decide.', 'A study of whether to take a special order.', 'Thinking that it must follow a form set by law.'),
  card('c1', 'Who decides: the accountant or the manager?', 'The manager. The accountant gives information, explains it and advises.', 'The bakery’s owners accept the order after reading the study.', 'Letting the figures, or the accountant, take the decision.'),
  card('c1', 'Limits of management accounting', 'It depends on the records behind it, uses estimates and opinion, and works only if managers use it.', 'Wrong stock records make a study of product profit wrong.', 'Treating a forecast as a fact.'),
  card('c2', 'Scope of management accounting', 'Financial and cost data, budgets, cost control, reports, tax, internal checks and the meaning of figures.', 'Cash forecast, variance report, tax plan, internal audit.', 'Limiting it to cost.'),
  card('c2', 'What makes information useful?', 'It bears on the decision, comes in time, is clear, and is exact enough for its purpose.', 'A sound estimate by Friday for a choice on Friday.', 'Exact figures that come after the decision.'),
  card('c3', 'Financial against management accounting', 'Past, whole firm, outside users and rules; against future, any part, managers and no set form.', 'Yearly balance sheet; weekly list of hours lost.', 'Thinking that they rest on different records.'),
  card('c3', 'Why is management accounting harder to verify?', 'Much of it is about the future, and there is no voucher for a forecast.', 'Next year’s sales can only be estimated.', 'Calling it useless because it cannot be audited.'),
  card('c4', 'Cost against management accounting', 'The first finds and controls cost. The second uses cost and much else to advise on what to do.', '₹ 230 is the cost of a cake; ₹ 170 is what the order would add.', 'Drawing a sharp line. The two share many techniques.'),
  card('c4', 'What does the law ask for?', 'Financial accounts from every company, cost records from some, and management accounts from none.', 'Section 148 of the Companies Act, 2013 and the rules under it say which companies must keep cost records.', 'Saying that cost accounting is never required by law.'),
  card('c5', 'Four stages in order', 'Cost and financial control; information for planning and control; less waste; creating value.', 'The turning points are 1950, 1965 and 1985.', 'Thinking that each stage ended the one before.'),
  card('c5', 'Loss of relevance', 'The criticism, made in the 1980s at the end of the third stage, that old methods no longer fitted new ways of making and selling.', 'Overhead charged by labour hours in a plant run by robots.', 'Taking it to mean that costing is no longer needed.'),
  card('c6', 'Traditional techniques', 'Budgets, standard costs, marginal and absorption costing, ratios and cash flow analysis.', 'A monthly variance report.', 'Calling them out of date. Firms still use them every day.'),
  card('c6', 'Contemporary techniques', 'Target costing, just in time, total quality, benchmarking, value chain analysis, balanced scorecard.', 'Benchmarking shows how the best firm delivers in one day.', 'Using one because it is new and not because it fits the problem.'),
  card('c7', 'Functions of the management accountant', 'Planning, controlling, reporting, coordinating, explaining, tax, judging outside effects, guarding assets.', 'Bringing the sales plan and the production plan together.', 'Seeing only the keeper of records.'),
  card('c7', 'Reporting an adverse result', 'Find the cause with the people concerned, and tell those who can act, together with what may be done.', '₹ 3 lakh over: dearer paint, or more output?', 'Sending the bare figure.'),
  card('c8', 'How computers changed the role', 'Managers see the data themselves. The accountant explains, asks the right questions and supports decisions.', 'Less time on tables, more in teams with designers and sellers.', 'Thinking that the accountant is no longer needed.'),
  card('c8', 'Strategic management accounting', 'Management accounting that also looks at markets, customers and competitors to support strategy.', 'Comparing own costs and prices with those of the main rival.', 'Looking only inside the firm.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A weaving co-operative receives four papers on one day. Which of them is most clearly the work of management accounting?',
    hints: ['Which one is meant to help somebody inside to choose?'],
    working: 'A study that compares two courses for the future, made for those who will choose, is management accounting.',
    explanation: 'The study of two looms compares courses of action for the people who will choose.',
    choices: [
      ['The audited accounts for last year, sent to all members', 'Chose a report on the past for the owners as a body.', 'That is financial accounting.', 'key'],
      ['A receipt from the yarn dealer for goods paid in cash', 'Chose a voucher.', 'It is a record of one payment, not a help to a decision.'],
      'A study of two looms, with the extra sales and costs of each',
      ['A letter from the bank with the balance of the loan', 'Chose a paper from outside.', 'It confirms a past fact and offers no choice.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A cost sheet shows that making a gear costs ₹ 90, of which ₹ 25 is a share of fixed cost that will not change. A supplier offers the gear at ₹ 75. How would the cost accountant and the management accountant see this?',
    hints: ['Which cost would the firm in fact save if it bought the gear?'],
    working: 'Cost of making: ₹ 90. Cost saved by buying: ₹ 90 − ₹ 25 = ₹ 65. Buying at ₹ 75 would cost ₹ 10 more for each gear.',
    explanation: 'The cost accountant reports ₹ 90. The management accountant sets ₹ 65 against ₹ 75 and advises making the gear.',
    choices: [
      ['Both advise buying, since ₹ 75 is less than ₹ 90', 'Compared the price with a cost that includes fixed cost.', 'The ₹ 25 would go on if the gear were bought.', 'key'],
      'One reports a cost of ₹ 90; the other sets ₹ 65 against ₹ 75 and advises making',
      ['One reports a cost of ₹ 65; the other sets ₹ 90 against ₹ 75 and advises buying', 'Exchanged the two views.', 'Finding the full cost is cost accounting. Choosing the cost that matters is management accounting.'],
      ['Neither can say anything until the gear has been bought for a year', 'Waited for past figures.', 'The decision has to be taken before.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A firm finds the cost of its products, sets budgets and follows variances. It has never asked which of its activities are wasteful, or what its customers value. Up to which stage has its management accounting come?',
    hints: ['What was added at each of the four stages?'],
    working: 'Finding cost is the first stage. Budgets and variances give information for planning and control, the second. Waste is the subject of the third and value of the fourth.',
    explanation: 'The second stage. It plans and controls, but has yet to look at waste and value.',
    choices: [
      ['The first stage, 1950 or earlier', 'Overlooked the budgets and variances.', 'They belong to planning and control.'],
      ['The third stage, 1965 to 1985', 'Took cost control for cutting waste.', 'Following variances does not ask whether an activity is needed at all.', 'key'],
      ['The fourth stage, since it works today', 'Went by the calendar.', 'A firm of today can still work with the ideas of an earlier stage.'],
      'The second stage, 1950 to 1965',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A maker of routers sells each model for about a year. Its accountant sends a full cost report on every model eleven months after the launch. The reports are exact, but nobody reads them. What is the best change?',
    hints: ['When can the cost of such a product still be changed?'],
    working: 'With a life of about a year, the model is almost off the market when the report arrives. Most of its cost was settled by its design.',
    explanation: 'The work has to move to the design stage, where the cost can still be changed.',
    choices: [
      'Estimate and shape the cost while each model is being designed',
      ['Send the reports one month earlier, with the same content', 'Improved the timing by too little.', 'After ten months it is still too late to change the model.', 'key'],
      ['Add more detail to the reports, so that they are read', 'Took length for usefulness.', 'Nobody needs more facts on a model that is about to go.'],
      ['Stop all cost work, since models change too fast', 'Gave up where help is needed most.', 'With so short a life, a wrong cost can never be earned back.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm brings in a balanced scorecard. The finance head says that budgets and variance reports can now be dropped. What is the best reply?',
    hints: ['Does the new tool answer the questions that the old ones answer?'],
    working: 'A scorecard adds customers, processes and learning to the money measures. Spending still has to be planned and controlled.',
    explanation: 'The scorecard adds other measures. Spending must still be planned and controlled.',
    choices: [
      ['That is right: a new tool takes the place of the old ones', 'Took development for replacement.', 'Newer techniques were added to the older ones.', 'key'],
      ['The scorecard should be dropped, as budgets are enough', 'Went back to money alone.', 'Budgets do not show unhappy customers or slow processes.'],
      'Keep both: the scorecard adds measures, and spending still needs control',
      ['Use each of them in turn, one year the scorecard and the next the budgets', 'Made a compromise without a reason.', 'Neither would then show a trend.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: figures for the people in charge'),
  cardsLevel(T, 2, 'Cards: nature, history and role'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['C29.true-of-management-accounting', 'C29.tf-management-accounting', 'C29.pick-the-report'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'Areas, stages and tools', 10, 0.7, {
    templateIds: ['C29.which-area-of-its-scope', 'C29.which-stage', 'C29.older-or-newer-technique', 'C29.function-of-the-accountant'],
  }),
  questionLevel(T, 5, 'guided', 'Three branches side by side', 8, 0.7, {
    templateIds: ['C29.pick-the-report', 'C29.beside-financial-accounting', 'C29.beside-cost-accounting'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The accountant at work', 10, 0.7, {
    templateIds: ['C29.what-information-helps', 'C29.what-the-accountant-should-do', 'C29.which-change-outside'],
  }),
  questionLevel(T, 7, 'medium', 'History and techniques', 10, 0.7, {
    templateIds: ['C29.true-of-its-history', 'C29.match-technique-and-idea', 'C29.which-change-outside', 'C29.beside-cost-accounting'],
    handwrittenIds: hwIds(T, 3, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Management accounting', definition: 'Preparing and explaining information that helps managers to plan, control and decide.' },
  { term: 'Management accountant', definition: 'The person who runs the management accounting system and advises managers with its help.' },
  { term: 'Strategic management accounting', definition: 'Management accounting that also uses facts about markets, customers and competitors.' },
  { term: 'Contemporary technique', definition: 'A newer tool that looks at quality, time, customers or strategy as well as at cost.' },
  { term: 'Benchmarking', definition: 'Comparing the firm’s work with that of the best performer, to learn from it.' },
  { term: 'Value chain', definition: 'The series of steps, from supplies to service after sale, by which value reaches the customer.' },
  { term: 'Balanced scorecard', definition: 'A set of measures for money, customers, internal processes, and learning and growth.' },
  { term: 'Coordination', definition: 'Bringing the plans and work of departments into line with each other.' },
  { term: 'Deregulation', definition: 'Removing the rules by which the state fixes prices or limits entry in an industry.' },
  { term: 'Cost records', definition: 'Records of material, labour and other costs that the law asks certain companies to keep.' },
  { term: 'Environmental cost', definition: 'Cost of the use of nature and of harm to it, such as waste treatment, water, energy and fines.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M1',
    unitTitle: 'Introduction to management accounting',
    title: 'Management accounting and the management accountant',
    summary:
      'What management accounting is, its scope and limits, how it differs from financial and cost accounting, four stages of its history, traditional and contemporary techniques, and the functions and changing role of the management accountant.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
