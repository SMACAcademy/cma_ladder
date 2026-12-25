/**
 * K22 Activity based budgeting, customers and responsibility: the topic pack. A budget built from drivers with stepped cost, the budget
 * flexed to the work done, customers ranked by profit after the cost to serve them, what to do about them, and who answers for a cost.
 */
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K22';

const concepts: Concept[] = [
  { id: 'c1', title: 'A budget from the plan', oneLiner: 'Output gives drivers, drivers give hours, and hours give money.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Cost that moves in steps', oneLiner: 'People come whole. Name the spare hours, or fill the gap with overtime.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'The budget for the work done', oneLiner: 'Flex the cost of an activity on its own driver, not on units.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Customers from best to worst', oneLiner: 'Add up their profits: the curve climbs above the total and falls back.', links: ['c5', 'c2'] },
  { id: 'c5', title: 'Mend, keep or let go', oneLiner: 'Change the work a customer causes before you give the customer up.', links: ['c4', 'c2'] },
  { id: 'c6', title: 'Who answers for the cost?', oneLiner: 'The one who decides: one office on how often, another on how dear.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Goals that keep moving', oneLiner: 'Build the improvement into the budget, and follow the trend.', links: ['c6', 'c1'] },
];

// ---------------------------------------------------------------- the worked examples

/** Sundar Kettles: one crew sets up, inspects and packs. */
export const CREW = { hoursEach: 1600, pay: 320_000, jobs: [['Set-ups', 300, 6], ['Inspections', 600, 2], ['Pallets packed', 1500, 1]] as const, materials: 500 } as const;
export const NEED = CREW.jobs.reduce((t, [, n, h]) => t + n * h, 0);
export const POSTS = Math.ceil(NEED / CREW.hoursEach);
export const BUDGET = POSTS * CREW.pay + CREW.jobs[0][1] * CREW.materials;
/** Its customers: contribution and cost to serve, in ₹ thousand. */
export const CUSTOMERS = [['Amar Hotels', 640, 180], ['Bela Stores', 410, 150], ['City Canteens', 230, 140], ['Durga Bazaar', 150, 190], ['Elite Homes', 260, 430]] as const;
export const PROFITS = CUSTOMERS.map(([, c, s]) => c - s);
export const CURVE = PROFITS.map((_, i) => PROFITS.slice(0, i + 1).reduce((a, b) => a + b, 0));

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The sales office of Sundar Kettles wants half as many kettles in each lot. This would mean 300 more set-ups, each with one more inspection, at the same output. Pallets stay as they are. By how much does the budget rise?',
    hints: ['Work out the hours again. How many people does the crew need then?'],
    working: 'Hours: 4,500 + 300 × 6 + 300 × 2 = 6,900. 6,900 ÷ 1,600 = 4.3, so 5 people. Rise: 2 × ₹ 3,20,000 + 300 × ₹ 500 = ₹ 7,90,000.',
    explanation: 'By ₹ 7,90,000: two more people and the materials for 300 set-ups. Not one kettle more is sold. The sales office should say what the smaller lots are worth to the buyers.',
    choices: [
      ['By ₹ 1,50,000', 'Counted the materials only.', 'Three people have 4,800 hours, and 6,900 are needed.', 'key'],
      ['By ₹ 6,30,000', 'Took a part of a person.', '2,400 hours at ₹ 200 and the materials would give this, but people come whole.'],
      'By ₹ 7,90,000',
      ['By nothing, as the output is the same', 'Followed the units.', 'The crew works for lots, not for single kettles.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Of the ₹ 4,30,000 to serve Elite Homes, ₹ 1,20,000 is freight and would end if this customer left. The rest is time of people who stay. What would the farewell do to the yearly profit of Sundar Kettles?',
    hints: ['What goes with the customer: income, and which cost?'],
    working: 'Lost: ₹ 2,60,000 of contribution. Saved: ₹ 1,20,000 of freight. Change: −₹ 1,40,000.',
    explanation: 'It would fall by ₹ 1,40,000. The loss of ₹ 1,70,000 in the ranking holds ₹ 3,10,000 for people who would still be paid. The figure is a reason to talk to Elite Homes, not to say goodbye.',
    choices: [
      ['It would rise by ₹ 1,70,000', 'Took the loss in the ranking as saved.', 'Most of the cost to serve would go on.', 'key'],
      ['It would fall by ₹ 2,60,000', 'Forgot that the freight ends.', '₹ 1,20,000 is paid only for goods sent to Elite Homes.'],
      ['It would rise by ₹ 1,20,000', 'Saw only the freight that is saved.', 'The contribution of ₹ 2,60,000 leaves with the customer.'],
      'It would fall by ₹ 1,40,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

/** The curve of added-up profits: ₹ 100 thousand is 17 px high, and a customer 56 px wide. Labels stand clear of the line on its outer side. */
const X = [40, 96, 152, 208, 264, 320] as const;
const heights = [0, ...CURVE].map((v) => 178 - (v * 17) / 100);
const aside = [-16, -16, 0, 0, 10] as const;
const curveSvg =
  '<svg viewBox="0 0 360 212" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor">' +
  '<path d="M40 178H336M40 178V22" stroke-width="1"/>' +
  `<path d="M${X.map((x, i) => `${x} ${heights[i]}`).join('L')}" stroke-width="2.5"/></g>` +
  `<g fill="currentColor">${X.slice(1).map((x, i) => `<circle cx="${x}" cy="${heights[i + 1]}" r="3.5"/>`).join('')}</g>` +
  '<g font-family="sans-serif" font-size="12" fill="currentColor" text-anchor="middle">' +
  X.slice(1).map((x, i) => `<text x="${x}" y="196">${'ABCDE'[i]}</text><text x="${x + (aside[i] as number)}" y="${(heights[i + 1] as number) - 10}">${CURVE[i]}</text>`).join('') +
  '</g></svg>';

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What you know, and what is new**',
      'You can already work out the cost to serve a customer and the budget of a single office (Activity based costing in decisions). Here the pieces are joined: a budget for a crew that does several kinds of work, a report that is fair to each office, and a ranking of all customers that leads to a decision.',
      '',
      '**Activity based budgeting** runs backwards through activity based costing. Costing goes from money to activities to products. The budget goes from products to activities to money. It has three steps:',
      '- **Name the drivers** of each activity.',
      '- **Estimate their number** from the output planned, lot by lot and order by order.',
      '- **Estimate the cost of each unit**, and turn hours into people.',
      '',
      'Last year’s cost with a percentage on top (**incremental budgeting**) carries last year’s waste along. A budget from drivers asks of each activity whether the plan needs it. That also links the aims of the firm to the daily work.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the crew of Sundar Kettles',
    md: [
      'One crew sets up the machines, inspects and packs. A person works 1,600 hours and costs ₹ 3,20,000 a year. A set-up also uses materials for ₹ 500.',
      '',
      'Hours needed: 4,500. 4,500 ÷ 1,600 = 2.8, so **3 people** are planned. They have 4,800 hours.',
      '',
      'Budget: 3 × ₹ 3,20,000 + 300 × ₹ 500 = **₹ 11,10,000**. The budget also says that **300 hours are spare**. More work can use them at no further pay.',
    ].join('\n'),
    table: {
      caption: 'From the plan to the hours',
      head: ['Activity', 'Number in the plan', 'Hours each', 'Hours'],
      rows: [
        ['Set-ups', '300', '6', '1,800'],
        ['Inspections', '600', '2', '1,200'],
        ['Pallets packed', '1,500', '1', '1,500'],
        ['**Total**', '—', '—', '**4,500**'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Steps and spare hours**',
      'The pay of the crew is a **stepped cost**. It stays the same from 3,201 to 4,800 hours and then jumps. So three questions belong to every budget of this kind:',
      '- Would **overtime** be cheaper than one more person? Compare the pay of a year with the missing hours at overtime rates.',
      '- How much must be saved until a **whole post** is free? Anything less saves hours, not money.',
      '- Who can **share** people? Three offices that need 1.2, 1.3 and 1.4 persons need six when each plans alone, and four together.',
      '',
      '**When the year is over**, compare the spending with the budget for the driver units that really occurred: fixed part + actual number × flexible rate. Do not flex on units made. If output rises by 10% and lots double in size, there are fewer set-ups and not more.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'diagram',
    svg: curveSvg,
    alt: 'Profits of five customers added up in ₹ thousand. The line climbs from 460 with customer A to 720 with B and 810 with C, then falls to 770 with D and 600 with E.',
  },
  {
    type: 'text',
    md: [
      '**Customers from best to worst**',
      'The drawing adds up the profits of five customers of Sundar Kettles, in ₹ thousand. A, B and C bring 460, 260 and 90. D loses 40 and E loses 170. The sum climbs to 810 and falls back to **600**, the total. At its peak it stands at 810 ÷ 600 = 135% of the profit. From its shape it is called the **whale curve**.',
      '',
      '**The hump is not a promise.** It does not say that the firm would earn 810 without D and E. The cost to serve holds pay that goes on. So take these steps in turn:',
      '- **Mend.** Change what causes the work: one order a week in place of ten, orders by app, a charge for rush deliveries, a visit every second month.',
      '- **Keep for a reason.** A new customer may still have to pay back the cost of winning it. Another brings ideas or a good name. Write the reason down, with a date.',
      '- **Let go** only if more cost ends than contribution is lost. Look at customers together: two of them may free a post that neither frees alone.',
      '- **Guard the best.** Rivals want them too.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Responsibility accounting: its four elements, the old way and by activities',
      head: ['Element', 'By departments', 'By activities'],
      rows: [
        ['Assign responsibility', 'A person answers for the cost of a department', 'A team answers for a process across departments'],
        ['Set measures', 'Budget and standard cost', 'Cost, time and quality, with goals that move each year'],
        ['Judge performance', 'Actual cost against the budget', 'Trend of the process, against the budget for the work done'],
        ['Give rewards', 'To the person who stays below the budget', 'To the team, for results that the customer notices'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why split one overrun among several offices?**',
      'Because an activity costs **how often** × **how much each**, and different people decide on the two. The sales office accepts rush orders, and set-ups rise. The purchase office takes cheap steel, and inspections rise. The team decides only how long each set-up takes. If the whole overrun lands on the team, it learns to refuse work or to look for excuses, and the two offices learn nothing.',
      '',
      'So charge the additional driver units, at the **budgeted** rate, to the office that caused them, and leave the difference in the rate with the team. Then show the gain beside the cost: the rush orders may have been worth every set-up.',
      '',
      '**Why goals that move?** In a firm that improves all the time, a fixed standard is soon too easy. With 5% less time in each quarter, the money falls quarter by quarter in the budget too. But a goal that nobody can reach makes people hide problems. Let the team help to set it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Three steps of activity based budgeting', 'Name the drivers, estimate their number from the plan, estimate the cost of each unit.', '12,000 units in lots of 400: 30 set-ups.', 'Beginning with last year’s cost.'),
  card('c1', 'From sales to set-ups', 'Sales + rise in stock = units to make. ÷ lot size = lots. Do this for each product.', '(11,200 + 1,600) ÷ 800 = 16.', 'Dividing all units by an average lot.'),
  card('c1', 'Features of an activity based budget', 'It ties cost to activities, shows where cost can fall, and links the aims of the firm to daily work.', 'Needless work gets no money.', 'Taking it for a more exact copy of the old budget.'),
  card('c2', 'People needed for a plan', 'Add the hours of all work that the crew shares, ÷ hours of one person, and round up.', '4,500 ÷ 1,600 = 2.8: 3 people.', 'Rounding up for each kind of work.'),
  card('c2', 'One more person or overtime?', 'Compare the pay of a year with missing hours × overtime rate.', '₹ 3,00,000 ÷ ₹ 250 = 1,200 hours is the turning point.', 'Rounding up although overtime is possible.'),
  card('c2', 'Lot size that frees a post', 'Units ÷ [(hours of the smaller crew − other work) ÷ hours for a set-up].', '1,26,000 ÷ (3,600 ÷ 4) = 140.', 'Thinking that any larger lot saves pay.'),
  card('c3', 'Budget for the work done', 'Fixed part + actual driver units × flexible rate.', '₹ 1,40,000 + 680 × ₹ 720.', 'Flexing the whole budget, or flexing it on units made.'),
  card('c4', 'Whale curve', 'Profits of customers added up from the best to the worst. Peak ÷ total shows how much weak customers take away.', '810 ÷ 600 = 135%.', 'Reading the peak as the profit without weak customers.'),
  card('c4', 'Four levels of customer cost', 'Single order, single customer, sales channel, whole firm.', 'A parcel, a monthly visit, the web shop, the audit.', 'Spreading the cost of the firm over customers.'),
  card('c4', 'When has a new customer paid back?', 'Cost of winning it ÷ what an order leaves, with the early discount taken into account.', '24 orders, and the shop leaves after 15: a loss.', 'Forgetting how long such customers stay.'),
  card('c5', 'Largest discount for ordering by app', 'Cost that really ends for each order ÷ value of an order.', '₹ 210 ÷ ₹ 12,000 = 1.75%.', 'Counting the pay of staff who stay.'),
  card('c5', 'Gain or loss if customers leave', 'Pay of whole posts and other cost that ends − contribution lost. Test them together too.', 'Two free 1,850 hours, one post.', 'Taking the loss in the ranking as saved.'),
  card('c6', 'Splitting an overrun', 'Additional units × budgeted rate to the office that caused them. Actual units × difference in rate to the team.', '35 rush set-ups × ₹ 500 to sales.', 'Laying all of it on the team that does the work.'),
  card('c6', 'Four elements of responsibility accounting', 'Assign responsibility, set measures, judge performance, give rewards.', 'The buyer answers for the price of steel, and for its faults.', 'Holding people to costs that they cannot change.'),
  card('c7', 'Budget for continuous improvement', 'The agreed cut is built in, period by period, on the figure before.', '100, 90, 81, 72.9 for 10% a quarter.', 'Taking each cut from the first figure.'),
  card('c7', 'What a team’s measures should hold', 'Cost, time and quality of the process, shown as a trend.', 'Cost for each repair, hours until the machine runs, repeat calls.', 'One measure that can be met at the expense of the others.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A firm expects to sell the same number of units as last year. Its new web shop will bring 6,000 small orders in place of 900 large ones. Which budget changes most if it is built from drivers?',
    hints: ['Which activity follows the number of orders?'],
    working: 'Units are the same, so material and machine time stay. Orders rise from 900 to 6,000: picking and sending follow them.',
    explanation: 'Picking, packing and sending follow the orders. A budget with a percentage on last year’s cost would miss this completely.',
    choices: [
      ['Direct material, as each order needs goods', 'Mixed up orders and units.', 'The number of units is the same.', 'key'],
      'Picking, packing and sending',
      ['Machine set-ups for each product', 'Took orders for lots.', 'Lots are planned by the works and need not change.'],
      ['None, as the sales are the same', 'Followed the units.', 'Many activities follow orders.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A dispatch team had ₹ 5,00,000 for 1,000 deliveries: ₹ 2,00,000 for drivers on yearly pay and the rest for diesel and tolls. It made 1,300 deliveries and spent ₹ 5,70,000. Its head is blamed for ₹ 70,000 too much. Which reply is right?',
    hints: ['What may 1,300 deliveries cost?'],
    working: '2,00,000 + 1,300 × ₹ 300 = ₹ 5,90,000. Spent: ₹ 5,70,000. It is ₹ 20,000 less.',
    explanation: 'For 1,300 deliveries ₹ 5,90,000 were allowed. The team stayed ₹ 20,000 below this. The rise of ₹ 90,000 in the budget is a question for those who agreed to the extra deliveries.',
    choices: [
      ['The team saved ₹ 80,000, as 1,300 deliveries may cost ₹ 6,50,000', 'Let the pay of the drivers rise with the deliveries.', 'They are on yearly pay.', 'key'],
      ['The blame is fair, as a budget is a limit', 'Held the team to a budget for other work.', 'The number of deliveries was not its choice.'],
      'The team spent ₹ 20,000 less than its work allowed',
      ['The team spent ₹ 90,000 too much, as 300 more deliveries cost ₹ 300 each', 'Took the allowance for more work for an overrun.', 'The ₹ 90,000 are added to what the team may spend.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two customers are served by one adviser, who has no other work and costs ₹ 3,60,000 a year. The first brings ₹ 2,10,000 after all other cost, and the second ₹ 1,30,000. The adviser would leave only if both customers were given up. If the second were served by phone, at ₹ 40,000 a year, the adviser would still be needed for the first. The first cannot be served by phone. What is best for the yearly profit?',
    conventions: ['Nothing else changes.'],
    hints: ['Work out the profit for each plan: both, one, none, and the second by phone.'],
    working: 'Both as now: 2,10,000 + 1,30,000 − 3,60,000 = −₹ 20,000. First only: −₹ 1,50,000. Second only, by phone: 1,30,000 − 40,000 = ₹ 90,000. None: ₹ 0. Both, second by phone: −₹ 60,000.',
    explanation: 'Give up the first customer, who brings most, and serve the second by phone: ₹ 90,000. Only then does the post of ₹ 3,60,000 end. The first alone cannot carry the adviser.',
    choices: [
      ['Keep both as they are, as each brings a contribution', 'Looked at each customer alone.', 'Together they bring ₹ 3,40,000 and the adviser costs ₹ 3,60,000.', 'key'],
      ['Give up both, as together they show a loss of ₹ 20,000', 'Stopped before the last plan.', 'By phone the second still brings ₹ 90,000.'],
      ['Give up the second, as it brings less than the first', 'Ranked by contribution.', 'The adviser would stay for the first alone, with a loss of ₹ 1,50,000.'],
      'Give up the first, and serve the second by phone',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The purchase office saved ₹ 80,000 with a cheaper paint. The paint shop then needed 240 more test pieces than planned, at a budgeted ₹ 250 each, and in fact paid ₹ 270 for each of its 1,240 test pieces. What should the report of the purchase office show as the result of its choice?',
    hints: ['Charge the additional test pieces to the office that caused them. At which rate?'],
    working: '80,000 − 240 × ₹ 250 = ₹ 20,000. The ₹ 20 above the rate, for all 1,240 pieces, stays with the paint shop.',
    explanation: 'A gain of ₹ 20,000. The choice was right for the firm, but only just. The paint shop answers for ₹ 24,800, the dearer test pieces.',
    choices: [
      ['A gain of ₹ 80,000', 'Left out the test pieces.', 'They came with the cheaper paint.', 'key'],
      'A gain of ₹ 20,000',
      ['A gain of ₹ 15,200', 'Used the actual rate of ₹ 270.', 'The purchase office has no say in what a test piece costs.'],
      ['A loss of ₹ 4,800', 'Charged the dearer test pieces to the purchase office as well.', '80,000 − 60,000 − 24,800. The last sum belongs to the paint shop.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A call desk is praised for the shortest calls in the group. Customers now ring 1.8 times for each problem, up from 1.2. Which measure would show the real result best?',
    hints: ['What does the customer want from the call?'],
    working: 'Short calls, but more of them. What counts is the problem that is solved.',
    explanation: 'Cost for each problem solved holds both the length and the number of calls. The customer cares about one thing: that the problem is gone.',
    choices: [
      ['Minutes for each call, measured every day', 'Measured the same thing more often.', 'This is the measure that led the desk the wrong way.', 'key'],
      ['Calls that each person takes in an hour', 'Rewarded short calls once more.', 'A quick call without an answer brings the next one.'],
      ['Pay of the desk as a percentage of sales', 'Moved to a figure that the desk cannot change.', 'Sales depend on many other things.'],
      'Cost for each problem that is solved',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the plan to the money, and back to people'),
  cardsLevel(T, 2, 'Cards: budgets, customers, responsibility'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['K22.level-of-a-customer-cost', 'K22.match-the-term', 'K22.true-budgets-from-drivers'],
    handwrittenIds: hwIds(T, 1, 5),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K22.set-up-budget-from-the-sales-plan', 'K22.budget-that-falls-each-quarter', 'K22.largest-discount-for-orders-by-app', 'K22.cost-that-the-manager-answers-for'],
  }),
  questionLevel(T, 5, 'guided', 'People, budgets and customers', 8, 0.7, {
    templateIds: ['K22.posts-that-the-plan-needs', 'K22.spent-against-the-work-done', 'K22.peak-of-the-profit-curve', 'K22.orders-until-a-customer-has-paid-back'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Who answers for it?', 10, 0.7, {
    templateIds: ['K22.whom-to-ask-about-the-overrun', 'K22.part-of-the-overrun-that-sales-caused', 'K22.tf-who-answers', 'K22.true-goals-that-move', 'K22.true-flexing-a-budget'],
    handwrittenIds: hwIds(T, 2, 4),
  }),
  questionLevel(T, 7, 'medium', 'Plans and customers', 10, 0.7, {
    templateIds: ['K22.delivery-charge-that-mends-a-customer', 'K22.orders-until-a-customer-has-paid-back', 'K22.posts-that-the-plan-needs', 'K22.cheapest-way-to-fill-the-hours', 'K22.advice-on-customers-and-reports'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Activity based budgeting (ABB)', definition: 'Planning cost from the activities, and from the resources, that the output planned will need.' },
  { term: 'Incremental budgeting', definition: 'Setting a budget by adding a percentage to the figures of last year.' },
  { term: 'Stepped cost', definition: 'Cost that stays the same over a range of work and jumps when one more person or machine is needed.' },
  { term: 'Spare hours', definition: 'Hours that are paid for in the budget and not needed by the plan.' },
  { term: 'Flexed activity budget', definition: 'What the driver units that really occurred should have cost.' },
  { term: 'Customer profitability analysis', definition: 'Working out what each customer brings after discounts and the cost to serve it.' },
  { term: 'Whale curve', definition: 'The profits of customers added up from the best to the worst.' },
  { term: 'Responsibility accounting', definition: 'Reporting to each person the results on which this person decides.' },
  { term: 'Responsibility centre', definition: 'A part of the firm for whose results one person or team answers.' },
  { term: 'Controllable cost', definition: 'Cost that a certain manager can influence in the period of the report.' },
  { term: 'Activity based responsibility accounting', definition: 'Holding teams to the cost, time and quality of processes, with goals that move.' },
  { term: 'Benchmark', definition: 'A standard, from inside or outside the firm, with which a process is compared.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M4',
    unitTitle: 'Activity based management and just in time (JIT)',
    title: 'Activity based budgeting, customers and responsibility',
    summary:
      'A budget built from drivers, people who come whole and spare hours, the budget for the work done, customers ranked by profit after the cost to serve them, mending or giving up a customer, who answers for the cost of an activity, and goals that move.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
