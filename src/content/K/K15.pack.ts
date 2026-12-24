/**
 * K15 Transfer pricing: capacity, conflicts and goals of the group: the topic pack. Making room for a transfer,
 * outside offers with conditions, the output a transfer price leads to, several sellers or buyers, conflicts
 * between managers and their remedies, and a second set of figures where tax and good management pull apart.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K15';

const concepts: Concept[] = [
  { id: 'c1', title: 'Making room for a transfer', oneLiner: 'Use idle capacity first. Then take the cheapest way to make the rest: overtime, a shift or lost sales.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Short hours and several products', oneLiner: 'The product that earns least in an hour gives way first, and then the next one.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Outside offers with conditions', oneLiner: 'Minimum orders, lump-sum freight and other uses of the capacity change what a unit is worth.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'The output a price leads to', oneLiner: 'A manager stops where marginal revenue meets the transfer price. The group should stop at marginal cost.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Several sellers or buyers', oneLiner: 'Fill the seller with the lowest marginal cost first, and send scarce units where they are worth most.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Conflict and how to settle it', oneLiner: 'Find what is wrong first: the signal, the measure or the freedom. Each has its own remedy.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Tax, currency and fair measures', oneLiner: 'A price may be set to save tax. Judge managers on a second set of figures then.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Chinar Fans: the Fan Division needs 3,000 motors, and the Motor Division has idle capacity for 1,200. */
export const MOTOR = { mc: 800, wanted: 3000, idle: 1200, outside: 200, shift: 180_000, night: 50, offer: 940, small: 960, lorry: 60_000 } as const;
export const SHORT = MOTOR.wanted - MOTOR.idle;
export const LOST_SALES = SHORT * MOTOR.outside;
export const NIGHT_SHIFT = MOTOR.shift + SHORT * MOTOR.night;
export const BILL = MOTOR.wanted * MOTOR.offer + MOTOR.lorry;
export interface Plan { name: string; units: number; least: number; most: number }
export const PLANS: readonly Plan[] = [
  { name: 'All 3,000, outside sales given up', units: MOTOR.wanted, least: MOTOR.mc + LOST_SALES / MOTOR.wanted, most: BILL / MOTOR.wanted },
  { name: 'All 3,000, with a night shift', units: MOTOR.wanted, least: MOTOR.mc + NIGHT_SHIFT / MOTOR.wanted, most: BILL / MOTOR.wanted },
  { name: '1,200 from idle capacity only', units: MOTOR.idle, least: MOTOR.mc, most: (BILL - SHORT * MOTOR.small - MOTOR.lorry) / MOTOR.idle },
];
export const gainOf = (p: Plan) => p.units * (p.most - p.least);

/** The tower fan: price 2,000 less 1 for every 5 fans, own cost 400, motor at 800, transfer price 1,000. */
export const FAN = { a: 2000, b: 5, own: 400, transfer: 1000 } as const;
export const fanRow = (q: number) => {
  const price = FAN.a - q / FAN.b;
  const motor = q * (FAN.transfer - MOTOR.mc);
  const fan = q * (price - FAN.own - FAN.transfer);
  return { q, price, motor, fan, company: motor + fan };
};
export const FAN_ROWS = [1000, 1500, 2000, 2500].map(fanRow);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Outside customers now pay less, and the contribution on an outside motor falls from ₹ 200 to ₹ 100. The Fan Division still wants all 3,000 motors. What is the least transfer price?',
    conventions: ['Marginal cost is ₹ 800. Idle capacity covers 1,200 motors. A night shift costs ₹ 1,80,000 a year and ₹ 50 a motor.'],
    hints: ['Cost both ways of making room for 1,800 motors.'],
    working: 'Outside sales: 1,800 × ₹ 100 = ₹ 1,80,000. Night shift: ₹ 2,70,000. The first is cheaper: ₹ 1,80,000 ÷ 3,000 = ₹ 60.',
    explanation: '₹ 800 + ₹ 60 = ₹ 860. The cheaper way of making room has changed.',
    choices: [
      ['₹ 890, as the night shift is still used', 'Kept the old plan.', 'Lost sales now cost ₹ 1,80,000, which is less than the shift.', 'key'],
      '₹ 860, as outside sales are given up',
      ['₹ 900, with a lost sale on each motor', 'Charged a lost sale on idle capacity too.', 'Only 1,800 motors push out an outside sale.'],
      ['₹ 800, as the division has idle capacity', 'Took the idle part for the whole.', 'Idle capacity covers 1,200 of the 3,000 motors.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The Fan Division is charged ₹ 800 for a motor and a yearly fee of ₹ 3,20,000. How many tower fans will its manager choose to make?',
    conventions: ['The figures of the tower fan are those of the table. The best output is one of the four shown.'],
    hints: ['Does the fee change from one line to the next?'],
    working: 'At ₹ 800 a motor, the division’s contribution before the fee is the company column: highest at 2,000 fans. The fee is the same on every line.',
    explanation: '2,000 fans, which is also best for the company. ₹ 8,00,000 − ₹ 3,20,000 = ₹ 4,80,000 is more than the ₹ 4,50,000 it earns now.',
    choices: [
      ['1,500, as before', 'Kept the output chosen at ₹ 1,000 a motor.', 'One more motor now costs the manager only ₹ 800.', 'key'],
      ['2,500, to spread the fee over more fans', 'Tried to lower the fee per fan.', 'The fee is the same in total. Beyond 2,000 fans the contribution falls.'],
      ['1,000, as the fee makes fans dearer', 'Took the fee as a cost of each fan.', 'It is paid whatever the output is.'],
      '2,000, just as the company would',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The seller rarely stands idle or full**',
      'The topic “Transfer pricing: methods and the general rule” gives the range: from marginal cost plus what is given up, to the buyer’s best alternative. Real cases are less tidy:',
      '- the seller has room for a part of the order;',
      '- the outside offer has strings attached;',
      '- the quantity itself depends on the price;',
      '- two sellers or two buyers compete;',
      '- the managers quarrel, or the tax office has a say.',
      '',
      'One question leads through all of them: **what changes for the group as a whole?** Find the plan that is best for the group first. Only then look for a price at which both managers will want that plan. This is **goal congruence**: each manager, working for a division, does what is right for the group.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: three plans for 3,000 motors',
    md: [
      `The Fan Division of Chinar Fans needs ${n(MOTOR.wanted)} motors a year. An outside firm asks ${r(MOTOR.offer)} each, but ${r(MOTOR.small)} on orders below 3,000. A lorry hired for ${r(MOTOR.lorry)} a year fetches them, few or many. So buying outside costs ${r(BILL)}.`,
      '',
      `The Motor Division has a marginal cost of ${r(MOTOR.mc)} and idle capacity for ${n(MOTOR.idle)} motors. The other ${n(SHORT)} can be made in two ways:`,
      `- give up outside sales with a contribution of ₹ 200 each: ${r(LOST_SALES)};`,
      `- run a night shift for ₹ 1,80,000 a year and ₹ 50 more a motor: ${r(NIGHT_SHIFT)}.`,
      '',
      'The night shift is cheaper. It adds ₹ 2,70,000 ÷ 3,000 = ₹ 90 to each motor, so the least price is **₹ 890**. With nothing bought outside, the lorry goes too. The most is ₹ 28,80,000 ÷ 3,000 = **₹ 960**.',
      '',
      'For 1,200 motors only, the least price is ₹ 800. But the other 1,800 then cost ₹ 960 each, and the lorry stays. The most the Fan Division can pay is (₹ 28,80,000 − ₹ 17,28,000 − ₹ 60,000) ÷ 1,200 = ₹ 910.',
      '',
      `The full supply with a night shift is best: the group gains ${r(gainOf(PLANS[1] as Plan))} a year.`,
    ].join('\n'),
    table: {
      caption: 'Range and gain under each plan',
      head: ['Plan', 'Least price (₹)', 'Most price (₹)', 'Gain of the group (₹)'],
      rows: PLANS.map((p, i) => (i === 1 ? [`**${p.name}**`, `**${n(p.least)}**`, `**${n(p.most)}**`, `**${n(gainOf(p))}**`] : [p.name, n(p.least), n(p.most), n(gainOf(p))])),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the price decides the output',
    md: [
      'The Fan Division also makes a tower fan. To sell more it must lower the price: P = 2,000 − Q ÷ 5. Its own marginal cost is ₹ 400 a fan. Its motors come from another line of the Motor Division, which has idle capacity. They cost ₹ 800 each there, and the charge is ₹ 1,000.',
      '',
      '**What the manager does.** One more fan costs the division ₹ 1,000 + ₹ 400 = ₹ 1,400. Marginal revenue is 2,000 − 2Q ÷ 5: it falls twice as fast as the price. The two are equal at **1,500 fans**.',
      '**What the group wants.** One more fan costs the group ₹ 800 + ₹ 400 = ₹ 1,200. Marginal revenue equals that at **2,000 fans**.',
      '',
      'The price of ₹ 1,000 loses the group ₹ 8,00,000 − ₹ 7,50,000 = ₹ 50,000 a year. Marginal revenue less the buyer’s own marginal cost is called **net marginal revenue**. The group’s best output is where it equals the seller’s marginal cost.',
      '',
      'If the motor were charged at ₹ 800, the manager would choose 2,000. A yearly fee can make good the Motor Division’s loss of ₹ 3,00,000. The Fan Division can pay up to ₹ 8,00,000 − ₹ 4,50,000 = ₹ 3,50,000.',
    ].join('\n'),
    table: {
      caption: 'Contribution at a transfer price of ₹ 1,000 a motor',
      head: ['Tower fans', 'Selling price (₹)', 'Motor Division (₹)', 'Fan Division (₹)', 'Company (₹)'],
      rows: FAN_ROWS.map((x) => [n(x.q), n(x.price), n(x.motor), x.q === 1500 ? `**${n(x.fan)}**` : n(x.fan), x.q === 2000 ? `**${n(x.company)}**` : n(x.company)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'More products, sellers and buyers',
    steps: [
      { title: 'Two products give way', md: 'All hours are used, on model A (₹ 50 an hour) and model B (₹ 20 an hour, 2,000 hours in all). A transfer needs 3,000 hours. It takes all 2,000 hours of B and 1,000 of A: ₹ 40,000 + ₹ 50,000 = ₹ 90,000 is given up. Rank by contribution per **hour**, never per unit.' },
      { title: 'Move only some units', md: 'If a transfer saves the group ₹ 35 an hour, use the hours of B (₹ 20) and leave those of A (₹ 50). The right answer may be to make some units and buy the rest.' },
      { title: 'Two sellers', md: 'Plant one makes a part at ₹ 60 and charges ₹ 90. Plant two makes it at ₹ 75 and charges ₹ 80. The buyer goes to plant two, and the group pays ₹ 15 too much on each. Let charges follow marginal cost.' },
      { title: 'Two buyers, scarce output', md: 'Three lots can be made. East values its first two at ₹ 300 and ₹ 220, West at ₹ 280 and ₹ 250. A price of ₹ 250 sells just three lots: one to East and two to West, where they are worth most. An equal share or a price at marginal cost would not do this.' },
      { title: 'Freed capacity', md: 'If the buyer goes outside, ask what the seller’s capacity will do. If it earns more on new work than the transfers save, the buyer should be allowed to go.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Conflicts between divisions, and what helps',
      head: ['What is wrong', 'How it shows', 'What helps'],
      rows: [
        ['The signal', 'The buyer takes too little, or goes to an outsider who costs the group more', 'Marginal cost for each unit, with a fee. Or dual prices'],
        ['The measure', 'Quantities are right, but one manager always looks weak', 'A fee, or a line in the report for the contribution given up'],
        ['The freedom', 'The head office fixes prices and quantities', 'Talks with a go-between, and the right to deal outside'],
        ['The bonus', 'Months of talk over a price that changes no quantity', 'A part of the bonus on the profit of the group'],
        ['The facts', 'The seller claims lost sales that nobody has seen', 'Proof from the order book'],
        ['Tax against management', 'A price set to save tax makes a good manager look poor', 'A second set of figures for judging managers'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**When two countries or two tax rates are involved**',
      'Suppose the Motor Division pays tax at 15% and the Fan Division at 30%. Raising the price of 1,500 motors from ₹ 1,000 to ₹ 1,100 moves ₹ 1,50,000 of profit to the lower rate. The group saves 15% of it, ₹ 22,500. What prices the law allows is taught in the paper on international taxation.',
      '',
      'But the Fan Division now shows ₹ 1,50,000 less profit, and its manager may order fewer motors or lose a bonus. One way out is **two sets of figures**: the formal price for the accounts and tax, and an inside price for decisions and bonuses. It costs time, and tax officers may ask why the two differ.',
      'Exchange rates do the same kind of harm. If the price is fixed in the seller’s currency and that currency gets dearer, the buyer’s profit falls though nobody works any worse. Judge managers at the budgeted rate and show the rest apart.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why not just order the divisions to do what suits the group?**',
      'It works once. But the head office seldom knows the order books, machines and customers as well as the managers do. And a manager who is told what to sell, to whom and at what price can no longer be judged on the profit.',
      'So the head office should set the **rule**, not each price: free talks, a go-between when talks fail, and the right to deal outside after a sister division has had the chance to match an offer. It should step in only when a large sum for the group is at stake.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Order larger than idle capacity: least price', 'Marginal cost + cheapest way of making the rest ÷ all units of the order.', '₹ 800 + ₹ 2,70,000 ÷ 3,000 = ₹ 890.', 'Adding the cost of lost sales and of a new shift together.'),
  card('c1', 'Does a new fixed cost belong in the least transfer price?', 'Yes, if it starts only because of the transfer. Present fixed cost stays out.', 'A night shift at ₹ 1,80,000 a year.', 'Leaving it out because it is called fixed.'),
  card('c1', 'Idle space that could be let', 'The rent forgone, less what letting would cost, is a part of the least price.', 'Rent ₹ 40,000 less a watchman at ₹ 6,000: ₹ 34,000 a month.', 'Treating idle space as free.'),
  card('c2', 'Hours are short: which product gives way?', 'The one with the lowest contribution per hour. When its hours are used up, the next one.', '2,000 hours at ₹ 20 and then 1,000 at ₹ 50.', 'Ranking by contribution per unit.'),
  card('c2', 'How many units to make inside when hours are short', 'Go on as long as an hour saves more on the part than it earns on the product that gives way.', 'Saves ₹ 35 an hour: use hours that earn ₹ 20, not those that earn ₹ 50.', 'Deciding for all units or none.'),
  card('c3', 'Outside price that needs a minimum order', 'Most the buyer can pay for some units inside = (bill for all outside − new bill for the rest) ÷ units taken inside.', '(₹ 28,80,000 − ₹ 17,88,000) ÷ 1,200 = ₹ 910.', 'Taking the outside price as the limit.'),
  card('c3', 'Lump-sum freight in an outside offer', 'It is saved only if nothing is bought outside. Then it adds to the most price.', '₹ 940 + ₹ 60,000 ÷ 3,000 = ₹ 960.', 'Saving a share of it for each unit moved inside.'),
  card('c3', 'Should the buyer be allowed to leave?', 'Yes, if the freed capacity earns more than outside units cost beyond marginal cost.', 'New work ₹ 7,30,000 against ₹ 2,80,000.', 'Looking at the buyer’s saving alone.'),
  card('c4', 'Net marginal revenue', 'Marginal revenue of the final product − the buyer’s own marginal cost.', 'At 1,500 fans: ₹ 1,400 − ₹ 400 = ₹ 1,000.', 'Taking off the seller’s marginal cost as well.'),
  card('c4', 'Best output for the group, with an idle seller', 'Where net marginal revenue equals the seller’s marginal cost.', '2,000 fans at ₹ 800 a motor.', 'Using the transfer price in place of marginal cost.'),
  card('c4', 'Marginal revenue when P = a − Q ÷ b', 'a − 2Q ÷ b. It falls twice as fast as the price.', 'P = 2,000 − Q ÷ 5 gives 2,000 − 2Q ÷ 5.', 'Setting the price equal to cost.'),
  card('c4', 'Limits of a fee for buying at marginal cost', 'At least the margin the seller loses. At most what the buyer gains at the new output.', '₹ 3,00,000 to ₹ 3,50,000.', 'Counting the buyer’s saving on present units only.'),
  card('c5', 'Two sister sellers of one part', 'Fill the one with the lower marginal cost first.', '₹ 60 before ₹ 75, whatever each charges.', 'Choosing by the charge, or by full cost.'),
  card('c5', 'One price for scarce output and several buyers', 'The worth of the last lot that can be made, with all lots put in order of worth.', 'Three lots: ₹ 300, ₹ 280, ₹ 250. The price is ₹ 250.', 'Sharing equally.'),
  card('c6', 'Goal congruence', 'Managers who work for the good of their own division also do what is best for the group.', 'At ₹ 800 a motor the Fan Division itself chooses 2,000 fans.', 'Taking it to mean orders from above.'),
  card('c6', 'Three kinds of transfer price conflict', 'A wrong signal, an unfair measure, or no freedom to decide.', 'Tool room at marginal cost: right signal, unfair measure.', 'Using one remedy for all of them.'),
  card('c7', 'Two sets of transfer prices', 'A formal price for the accounts and tax, and an inside price for decisions and bonuses.', '₹ 1,100 for tax and ₹ 800 with a fee for the managers.', 'Judging managers on a price set to save tax.'),
  card('c7', 'Tax saved by moving profit', 'Profit moved × difference of the two rates.', '₹ 1,50,000 × (30% − 15%) = ₹ 22,500.', 'Using the higher rate alone.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'All hours of a plant are used on two models. P earns ₹ 90 a unit and takes 3 hours. R earns ₹ 60 a unit and takes 1 hour. There are 1,500 hours on P and 2,500 on R. An inside order of 1,000 units needs 2 hours each and has a marginal cost of ₹ 200. What is the least transfer price?',
    conventions: ['No more hours can be had.'],
    hints: ['Which model earns less in an hour?'],
    working: 'P earns ₹ 30 an hour, R ₹ 60. The order needs 2,000 hours: 1,500 from P (₹ 45,000) and 500 from R (₹ 30,000). ₹ 75,000 ÷ 1,000 = ₹ 75.',
    explanation: '₹ 200 + ₹ 75 = ₹ 275.',
    choices: [
      ['₹ 260', 'Took all 2,000 hours from P.', 'P uses only 1,500 hours. The other 500 come from R.', 'key'],
      '₹ 275',
      ['₹ 320', 'Took all hours from R, as it earns less on a unit.', 'Hours are short, so the rate per hour decides, and P has the lower one.'],
      ['₹ 200', 'Left out what is given up.', 'All hours are in use.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dye division can make two more lots a week. The shirt division would pay up to ₹ 80 a kg for one lot and ₹ 65 for a second. The towel division would pay ₹ 72 for one lot and ₹ 50 for a second. Which single price sends the two lots where they are worth most?',
    hints: ['Put the four figures in order.'],
    working: 'In order: ₹ 80, ₹ 72, ₹ 65, ₹ 50. Two lots can be made, so the price must be above ₹ 65 and not above ₹ 72.',
    explanation: '₹ 70. Each division then takes one lot.',
    choices: [
      ['₹ 60, below what three lots are worth', 'Set the price too low.', 'Three lots are worth ₹ 60 or more, and only two can be made.', 'key'],
      ['₹ 75, close to the highest offer', 'Set the price too high.', 'Only one lot is worth ₹ 75, so the other would be left.'],
      '₹ 70, between the second and the third figure',
      ['₹ 50, so that everyone can afford it', 'Took the lowest figure.', 'All four lots would be asked for.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A buyer needs 6,000 parts. An outside firm charges ₹ 100 each on orders of 5,000 or more and ₹ 104 on smaller ones. A sister division can make 2,000 parts at a marginal cost of ₹ 90 from idle capacity, in one run of 2,000 or not at all. Should the group use this capacity?',
    conventions: ['The rest of the need would be bought outside. The idle capacity has no other use.'],
    hints: ['Compare the total cost of the two plans to the group.'],
    working: 'All outside: ₹ 6,00,000. With 2,000 inside: 2,000 × ₹ 90 + 4,000 × ₹ 104 = ₹ 1,80,000 + ₹ 4,16,000 = ₹ 5,96,000.',
    explanation: 'Yes, but the gain is only ₹ 4,000. The lost discount takes ₹ 16,000 of the ₹ 20,000 saved. If a run of 1,000 were possible, the outside order would stay at 5,000 and the gain would be ₹ 10,000.',
    choices: [
      ['Yes, and it gains ₹ 20,000', 'Left out the lost discount.', 'The other 4,000 parts become ₹ 4 dearer each.', 'key'],
      ['No, as it would lose ₹ 4,000', 'Charged the ₹ 4 on all 6,000 parts.', 'Only the 4,000 parts bought outside cost more.'],
      'Yes, but it gains only ₹ 4,000',
      ['No, as ₹ 104 is more than ₹ 100', 'Looked at one price and not at the total.', 'The saving on the inside parts is a little larger than the discount lost.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'easy',
    text: 'Two divisions agree on the best quantity for the group. The seller has idle capacity, is paid marginal cost, and shows a loss each year. Its manager wants to be treated fairly. Which step solves this without changing the quantity?',
    hints: ['What can be paid without changing the cost of one more unit?'],
    working: 'A fee for the year does not depend on units, so the buyer’s choice stays the same.',
    explanation: 'A yearly fee. The price for each unit remains at marginal cost.',
    choices: [
      ['Raise the price for each unit to full cost', 'Mended the measure and spoiled the signal.', 'One more unit would look dearer to the buyer, and it would take fewer.', 'key'],
      'Add a yearly fee paid by the buyer',
      ['Let the buyer look for an outside supplier', 'Gave freedom where it is not the trouble.', 'The seller is already the cheapest source for the group.'],
      ['Order the seller to go on as before', 'Left the complaint where it was.', 'The quantity is right, but the report on the seller is not fair.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A division bought 5,000 parts from a sister division abroad at 10 dollars each. The budget took a dollar at ₹ 84. The parts were paid for at ₹ 90. The division reports a profit of ₹ 12,00,000. Which profit should its manager be judged on?',
    conventions: ['Quantities were as planned. The group carries the risk of exchange rates.'],
    hints: ['What did the change in the rate cost the division?'],
    working: '5,000 × 10 dollars × (₹ 90 − ₹ 84) = ₹ 3,00,000. ₹ 12,00,000 + ₹ 3,00,000 = ₹ 15,00,000.',
    explanation: '₹ 15,00,000. The dearer dollar is shown apart, since the manager could not change it.',
    choices: [
      ['₹ 12,00,000', 'Judged the manager on the exchange rate.', 'The dearer dollar took ₹ 3,00,000 of profit, and the group carries that risk.', 'key'],
      ['₹ 9,00,000', 'Took the cost of the dearer dollar off a second time.', 'The reported profit has already borne it, so it is added back.'],
      ['₹ 12,30,000', 'Counted the difference once for each part.', 'A part costs 10 dollars, so ₹ 6 a dollar is ₹ 60 a part.'],
      '₹ 15,00,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the best plan to the price'),
  cardsLevel(T, 2, 'Cards: room, offers and outputs'),
  questionLevel(T, 3, 'recognition', 'Conflicts, remedies and tax', 10, 0.8, {
    templateIds: ['K15.what-the-conflict-is-about', 'K15.true-tax-and-measures', 'K15.match-conflict-and-remedy', 'K15.tf-output'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K15.least-price-with-overtime', 'K15.least-price-with-rent-forgone', 'K15.output-the-buyer-chooses', 'K15.profit-for-the-bonus'],
  }),
  questionLevel(T, 5, 'guided', 'Hours, offers and demand', 8, 0.7, {
    templateIds: ['K15.least-price-when-two-products-give-way', 'K15.most-for-a-part-of-the-need', 'K15.output-from-a-demand-function', 'K15.cost-of-the-wrong-supplier'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What the group gains or loses', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 7, 'complex', 'The best plan for the group', 10, 0.7, {
    templateIds: ['K15.cheaper-way-to-make-room', 'K15.gain-when-only-some-units-should-move', 'K15.most-fee-for-buying-at-marginal-cost', 'K15.price-that-shares-out-the-output', 'K15.three-statements-outside-offers', 'K15.three-statements-output'],
    handwrittenIds: hwIds(T, 1, 3),
  }),
  questionLevel(T, 8, 'complex', 'Settling a conflict', 10, 0.7, { templateIds: ['K15.settling-a-conflict', 'K15.three-statements-outside-offers', 'K15.three-statements-output'] }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 200 }),
];

const glossary = [
  { term: 'Goal congruence', definition: 'The state in which managers who work for their own division also do what is best for the group.' },
  { term: 'Idle capacity', definition: 'Capacity that no order uses at present. It may still have another use, such as being let.' },
  { term: 'Stepped fixed cost', definition: 'A fixed cost that starts or rises when output passes a limit, such as the cost of a new shift.' },
  { term: 'Contribution per hour', definition: 'Contribution of a unit divided by the hours it takes. It ranks products when hours are short.' },
  { term: 'Minimum order', definition: 'The least quantity on which a supplier gives a stated price.' },
  { term: 'Demand function', definition: 'A formula that gives the price at which each quantity can be sold, such as P = 2,000 − Q ÷ 5.' },
  { term: 'Marginal revenue', definition: 'What one more unit adds to sales value, after the lower price on all other units.' },
  { term: 'Net marginal revenue', definition: 'Marginal revenue of the final product less the buying division’s own marginal cost.' },
  { term: 'Go-between (mediator)', definition: 'A person who helps two managers to agree on a price but does not decide for them.' },
  { term: 'Two sets of figures', definition: 'A formal transfer price for the accounts and tax, and an inside price for decisions and bonuses.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Transfer pricing: capacity, conflicts and goals of the group',
    summary:
      'How to find the plan that suits the group and a price that leads managers to it: partly idle capacity, short hours with several products, outside offers with conditions, the output that a transfer price leads to, several sellers or buyers, and what to do when managers or tax aims pull apart.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
