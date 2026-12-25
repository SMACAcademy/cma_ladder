/**
 * K14 Transfer pricing: methods and the general rule: the topic pack. Prices built on cost with a part-variable
 * cost sheet, the market on like terms, the least and the most price when the outside price moves with quantity,
 * a shared profit, two-part charges and dual prices, and a price that keeps a return or a residual income.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K14';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a group wants from the price', oneLiner: 'Right choices, a fair measure, free managers and low cost. One price seldom gives all four.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Prices built on cost', oneLiner: 'Find the truly variable part first. Then see what the price leaves the seller above it.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'The market price on like terms', oneLiner: 'Adjust for selling cost, freight, credit and quality, and review the price when the market moves.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The general rule', oneLiner: 'Least price: marginal cost plus contribution given up. Most price: the buyer’s best alternative.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Sharing the profit', oneLiner: 'Profit can be shared equally or in the ratio of cost. The price follows from the share.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Two-part charges and dual prices', oneLiner: 'Marginal cost guides the buyer. A fee or a second price rewards the seller.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'A price for a return', oneLiner: 'A price can be set to earn a return on capital or keep a residual income, at a stated volume.', links: ['c2', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Himadri Chillers: the Cabinet Division makes 10,000 cabinets at most, and the Freezer Division wants 4,000. */
export const CABINET = { material: 400, labour: 200, labourVar: 60, overhead: 300, overheadVar: 40, capacity: 10_000, wanted: 4000, capital: 6_500_000 } as const;
export const MC = CABINET.material + (CABINET.labour * CABINET.labourVar) / 100 + (CABINET.overhead * CABINET.overheadVar) / 100;
export const FULL = CABINET.material + CABINET.labour + CABINET.overhead;
export const FIXED = (FULL - MC) * CABINET.capacity;
/** A freezer sells at 3,000 and the Freezer Division adds cost of 1,600. */
export const FREEZER = { price: 3000, own: 1600 } as const;
export const SHARED = FULL + ((FREEZER.price - FULL - FREEZER.own) * FULL) / (FULL + FREEZER.own);
export const FOR_RETURN = FULL + (CABINET.capital * 0.2) / CABINET.capacity;
/** The Freezer Division can buy a like cabinet at 850 and pay 50 for freight. */
export const MOST = 850 + 50;
export const OUTSIDE = [[1100, 5000], [1040, 7000], [1000, 8000], [940, 9000]] as const;
export const contribution = (room: number) => OUTSIDE.map(([p, u]) => (p - MC) * Math.min(u, room));
const left = CABINET.capacity - CABINET.wanted;
export const GIVEN_UP = Math.max(...contribution(CABINET.capacity)) - Math.max(...contribution(left));
export const LEAST = MC + GIVEN_UP / CABINET.wanted;
export const PRICES: readonly (readonly [string, number])[] = [
  ['Marginal cost', MC],
  ['Marginal cost plus 25%', MC * 1.25],
  ['Full cost', FULL],
  ['Outside price of ₹ 1,000 less ₹ 40 saved', 960],
  ['Full cost plus 20% on capital', FOR_RETURN],
  ['Cost plus a share of profit, by cost', SHARED],
];
/** Return on capital when only 8,000 cabinets are taken at the price that aims at 20%. */
export const RETURN_AT_8000 = ((8000 * (FOR_RETURN - MC) - FIXED) / CABINET.capital) * 100;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'The Cabinet Division has idle capacity and supplies 4,000 cabinets at marginal cost plus 25%, which is ₹ 800. What does this do to its yearly profit?',
    conventions: ['Marginal cost is ₹ 640 and full cost is ₹ 900. Fixed cost does not change in total.'],
    hints: ['What does one more cabinet really cost the division?'],
    working: 'Each cabinet brings ₹ 800 and adds cost of ₹ 640. 4,000 × ₹ 160 = ₹ 6,40,000.',
    explanation: 'Profit rises by ₹ 6,40,000. The fixed cost of ₹ 260 a cabinet is paid in any case.',
    choices: [
      ['It falls by ₹ 4,00,000', 'Compared the price with full cost.', 'The fixed part of ₹ 900 is spent with or without this supply.', 'key'],
      'It rises by ₹ 6,40,000',
      ['It rises by ₹ 32,00,000', 'Counted the whole price as gain.', 'Each cabinet also costs ₹ 640 to make.'],
      ['It does not change', 'Took every inside price as neutral for the seller.', 'Only a price equal to marginal cost leaves the seller’s profit as it was.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'The outside demand for cabinets stays as in the table, and the Freezer Division now wants only 2,000 cabinets. What is the least transfer price?',
    conventions: ['Capacity is 10,000 cabinets and marginal cost is ₹ 640. Without transfers the best plan is 8,000 cabinets at ₹ 1,000.'],
    hints: ['How many cabinets are left for outsiders?'],
    working: '10,000 − 2,000 = 8,000 cabinets are left, just what the best outside plan needs. No contribution is given up.',
    explanation: '₹ 640. The order fits into capacity that the best outside plan leaves idle.',
    choices: [
      ['₹ 760, as for the order of 4,000', 'Took the least price as the same for every quantity.', 'The smaller order pushes out no outside sale.', 'key'],
      ['₹ 1,000, as outsiders pay that much', 'Charged a lost sale on every cabinet.', 'All 8,000 outside sales can still be made.'],
      ['₹ 900, so that the fixed cost is covered', 'Brought in present fixed cost.', 'It is the same with or without the order.'],
      '₹ 640, as no outside sale is lost',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From a price to a policy**',
      'You have met transfer prices in “Transfer prices: methods and goal congruence” and “Setting a transfer price, at home and abroad”. In short: the price is income to one division and cost to the other, so by itself it only moves profit. It changes the group’s profit when it changes what a manager does.',
      '',
      'At this level you are asked to **choose and defend a policy**. A group wants four things from it:',
      '- managers who make the choice that pays the group;',
      '- a fair measure of each division, often with a bonus resting on it;',
      '- managers who stay free to decide;',
      '- a reason for everyone to keep cost down.',
      '',
      'A sound policy brings more. It shows which divisions to expand or close, it is a check on outside prices, and it lets top management look only at results that are off the plan. Between countries it also affects tax, which has law of its own in the paper on international taxation.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: six rules, one cabinet',
    md: [
      `At Himadri Chillers the Cabinet Division can make ${n(CABINET.capacity)} cabinets a year. One costs ₹ 400 of material, ₹ 200 of labour (60% variable) and ₹ 300 of overhead (40% variable). So marginal cost is ₹ 400 + ₹ 120 + ₹ 120 = ${r(MC)}, full cost is ${r(FULL)}, and fixed cost is ${r(FIXED)} a year.`,
      '',
      `The Freezer Division wants ${n(CABINET.wanted)} cabinets a year, all from one maker. It adds cost of ${r(FREEZER.own)} to each and sells the freezer at ${r(FREEZER.price)}. Suppose first that the Cabinet Division has idle capacity for the whole order.`,
      '',
      `**The return.** 20% on capital of ${r(CABINET.capital)} is ₹ 13,00,000, or ₹ 130 a cabinet at full output: ₹ 900 + ₹ 130 = ${r(FOR_RETURN)}.`,
      `**The shared profit.** A freezer leaves ₹ 3,000 − ₹ 900 − ₹ 1,600 = ₹ 500. The cabinet’s share is ₹ 500 × 900/2,500 = ₹ 180: ₹ 900 + ₹ 180 = ${r(SHARED)}.`,
      '',
      'Every price above marginal cost adds to the seller’s profit. But the Freezer Division can get a like cabinet outside for ₹ 850 plus ₹ 50 freight. It will not pay the last three prices. A formula knows nothing about the buyer’s other choices.',
    ].join('\n'),
    table: {
      caption: 'What each rule does to the Cabinet Division, for 4,000 cabinets from idle capacity',
      head: ['Rule', 'Price (₹)', 'Gain per cabinet (₹)', 'Gain in a year (₹)'],
      rows: PRICES.map(([name, p]) => [name, n(p), p === MC ? 'Nil' : n(p - MC), p === MC ? 'Nil' : n((p - MC) * CABINET.wanted)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the general rule when the outside price moves',
    md: [
      '**Least price** = marginal cost + contribution given up, per unit transferred. **Most price** = the lower of the buyer’s outside cost and what its product can bear.',
      '',
      'In practice a seller can sell more outside only at a lower price. The table shows what outsiders buy at the four prices of its list. No other price is charged. Alone, the Cabinet Division would sell 8,000 at ₹ 1,000. If 4,000 go inside, 6,000 are left. The seller then **chooses again**: 6,000 at ₹ 1,040 is now best.',
      '',
      `Contribution given up: ₹ 28,80,000 − ₹ 24,00,000 = ${r(GIVEN_UP)}, or ₹ 120 on each cabinet sent inside. The least price is ₹ 640 + ₹ 120 = **${r(LEAST)}**. The most is **${r(MOST)}**.`,
      '',
      `So the group gains ₹ 140 a cabinet, ${r((MOST - LEAST) * CABINET.wanted)} a year, at **any** price between the two. Shared equally, the price is ${r((MOST + LEAST) / 2)}.`,
    ].join('\n'),
    table: {
      caption: 'Outside contribution, without and with the transfer',
      head: ['Outside price (₹)', 'Units wanted', 'Contribution, 10,000 free (₹)', 'Contribution, 6,000 left (₹)'],
      rows: OUTSIDE.map(([p, u], i) => {
        const [a, b] = [contribution(CABINET.capacity)[i] as number, contribution(left)[i] as number];
        return [n(p), n(u), p === 1000 ? `**${n(a)}**` : n(a), p === 1040 ? `**${n(b)}**` : n(b)];
      }),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Making a policy work',
    steps: [
      { title: 'Put both offers on like terms', md: 'An outside price of ₹ 800 with two months of credit is worth less than ₹ 800. At 1% a month, the credit is worth ₹ 16. Add freight and testing, take off credit and discounts, and allow for any work the inside part still needs.' },
      { title: 'Give the rule a review date', md: 'If the market falls to ₹ 940 in September and the inside price stays at the April figure, the buyer’s results suffer for seven months, and it may turn good orders away.' },
      { title: 'Two-part charge', md: `Charge ${r(MC)} a cabinet and a yearly fee. The seller needs a fee of at least ${r(GIVEN_UP)}, what it gives up outside. The buyer can pay at most 4,000 × (₹ 900 − ₹ 640) = ₹ 10,40,000. As long as capacity is idle, each further cabinet then costs the buyer what it costs the group. If several divisions share the seller’s capacity, share the fee on capacity **booked**, at budgeted cost.` },
      { title: 'Dual prices', md: `Credit the seller with ₹ 900 and charge the buyer ₹ 640. With idle capacity both decide well, but 4,000 × ₹ 260 = ₹ 10,40,000 is in the divisions’ profits and not in the group’s. The head office takes it out, for every cabinet sent, even those the buyer still has in stock.` },
      { title: 'A price for a return', md: `The price of ${r(FOR_RETURN)} earns 20% only at 10,000 cabinets. If 8,000 are taken, the Cabinet Division earns 8,000 × ₹ 390 − ₹ 26,00,000 = ₹ 5,20,000, which is ${RETURN_AT_8000}% on capital. A fall of 20% in units cuts the return by more than half.` },
      { title: 'Keeping residual income', md: 'Residual income is profit less a charge for capital. If an order needs a new tool, the least price must also cover its depreciation and the capital charge on it, besides any outside contribution lost.' },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'Which rule for which case',
      head: ['Rule', 'Use it when', 'Watch for'],
      rows: [
        ['Marginal cost', 'The seller has idle capacity', 'The seller shows a loss equal to its fixed cost'],
        ['Actual cost, or actual cost plus a percentage', 'Seldom', 'The more the seller spends, the more it is paid'],
        ['Standard cost plus a return', 'There is no outside market', 'The return is right at one volume only'],
        ['Market price on like terms', 'The seller is full and the market is active', 'Credit, freight, grade, and a price that has moved'],
        ['Negotiated price', 'Both managers may deal outside', 'Delay, and the better talker'],
        ['Opportunity cost (the general rule)', 'You need the range, whatever the capacity', 'The seller may overstate the sales it would lose'],
        ['Shared profit', 'Both divisions work on one final product', 'Share on standard cost, or waste is rewarded'],
        ['Two-part charge', 'Capacity is kept ready for inside users', 'A fee so high that the buyer leaves'],
        ['Dual prices', 'Seller and buyer need different signals', 'Profits that add up to too much, and slack control'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why does the seller’s own choice of outside price matter?**',
      'A common slip is to say: “2,000 outside sales are lost, at ₹ 360 each. That is ₹ 7,20,000, or ₹ 180 on each cabinet.” It makes the least price ₹ 820. But with fewer cabinets to sell, the division can ask outsiders for more. It gets back a part of what it lost, and really gives up only ₹ 4,80,000.',
      'The rule is always the same: compare the **best** the seller can do without the transfer with the **best** it can do with it. A least price that is too high can stop a transfer that would pay the group.',
      '',
      '**What if the order could be split?** Then look at each quantity. With 3,000 cabinets sent inside, 7,000 are left to sell at ₹ 1,040. The division gives up only ₹ 80,000. The group gains 3,000 × ₹ 260 − ₹ 80,000 = ₹ 7,00,000, more than the ₹ 5,60,000 of the full order. So always ask whether part supply is possible.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Four aims of a transfer pricing policy', 'Choices that pay the group, a fair measure of divisions, free managers, and a reason to keep cost down.', 'A price at marginal cost serves the first and fails the second.', 'Naming only the sharing of profit.'),
  card('c1', 'What a sound transfer pricing policy adds for top management', 'It shows where to expand or close, checks outside prices, and allows management by exception.', 'A power house whose inside price is above the grid price needs a look.', 'Saying that it raises the group’s profit by itself.'),
  card('c2', 'Marginal cost from a part-variable cost sheet', 'Take only the variable part of each cost: material, some labour, some overhead.', '₹ 400 + 60% of ₹ 200 + 40% of ₹ 300 = ₹ 640.', 'Taking all labour as variable.'),
  card('c2', 'Seller’s gain on a transfer from idle capacity', 'Units × (transfer price − marginal cost).', '4,000 × (₹ 800 − ₹ 640) = ₹ 6,40,000.', 'Comparing the price with full cost.'),
  card('c2', 'Mark-up on marginal cost that equals full cost plus a profit', '(Price − marginal cost) ÷ marginal cost.', '₹ 1,080 against ₹ 640: 68.75%.', 'Using the profit percentage as the mark-up.'),
  card('c3', 'Outside offer on like terms', 'Price after discount − worth of credit + freight and testing − extra work the inside part needs.', '₹ 800 − 2% for two months + ₹ 50 = ₹ 834.', 'Adding the worth of credit to the price.'),
  card('c3', 'Why review a market-based transfer price?', 'When the market moves, an old price misleads the buyer and gives the seller profit it has not earned.', '₹ 40 too much on 500 units a month for 7 months: ₹ 1,40,000.', 'Counting the months before the change.'),
  card('c4', 'Least price when the outside price moves with quantity', 'Marginal cost + (best outside contribution without the transfer − best with the units left) ÷ units transferred.', '₹ 640 + (₹ 28,80,000 − ₹ 24,00,000) ÷ 4,000 = ₹ 760.', 'Keeping the old outside price for the units left.'),
  card('c4', 'Most price a buying division will pay', 'The lower of its outside cost on like terms and what its product can bear.', 'Lower of ₹ 850 + ₹ 50 and ₹ 3,000 less its own cost.', 'Taking the outside price without freight.'),
  card('c4', 'Group’s gain from a transfer', 'Units × (most price − least price), whatever price is chosen between them.', '4,000 × (₹ 900 − ₹ 760) = ₹ 5,60,000.', 'Thinking that the price decides the size of the gain.'),
  card('c5', 'Transfer price that shares profit in the ratio of cost', 'Seller’s cost + total profit × seller’s cost ÷ cost of both.', '₹ 900 + ₹ 500 × 900/2,500 = ₹ 1,080.', 'Sharing the profit equally.'),
  card('c5', 'Weak point of sharing profit on actual cost', 'The division that spends more gets more. Use standard cost in the ratio.', 'Costlier paper raises a bag plant’s share.', 'Calling the rule fair because it looks at cost.'),
  card('c6', 'Limits of the fee in a two-part charge', 'At least the contribution the seller gives up. At most the buyer’s saving with the part at marginal cost.', 'Between ₹ 4,80,000 and ₹ 10,40,000.', 'Setting it at the seller’s whole fixed cost without a check.'),
  card('c6', 'Sharing fixed cost among inside users', 'On capacity booked, at budgeted cost.', 'North booked 600 of 1,000 units, so it pays 60% of the budgeted fixed cost.', 'Sharing on use, so that one user’s bill moves with another’s use.'),
  card('c6', 'Group profit under dual prices', 'Sum of the divisions’ profits − units sent × (credit − charge).', '4,000 × ₹ 260 = ₹ 10,40,000 comes out.', 'Leaving out units that the buyer still has in stock.'),
  card('c7', 'Return earned when volume differs from the budget', '(Units taken × margin over marginal cost − fixed cost) ÷ capital.', '8,000 × ₹ 390 − ₹ 26,00,000 = ₹ 5,20,000, or 8% on ₹ 65,00,000.', 'Cutting the return in proportion to the units.'),
  card('c7', 'Transfer price that keeps residual income', 'Variable cost + (contribution lost + depreciation + capital charge) ÷ units.', 'Tool of ₹ 2,00,000 over 5 years at 12%: ₹ 64,000 a year.', 'Leaving out the capital charge.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A full division sells 6,000 units outside at ₹ 500 with a marginal cost of ₹ 300. A sister division wants 2,000 of them. The remaining 4,000 could be sold outside at ₹ 540. What is the least transfer price?',
    conventions: ['Marginal cost is the same inside and outside, and fixed cost does not change.'],
    hints: ['Compare the whole outside contribution before and after.'],
    working: 'Before: 6,000 × ₹ 200 = ₹ 12,00,000. After: 4,000 × ₹ 240 = ₹ 9,60,000. Given up: ₹ 2,40,000 ÷ 2,000 = ₹ 120.',
    explanation: '₹ 300 + ₹ 120 = ₹ 420.',
    choices: [
      ['₹ 500, the price that outsiders pay now', 'Kept the outside price as it was.', 'The other 4,000 units bring ₹ 40 more each once fewer are for sale.', 'key'],
      ['₹ 540, the price outsiders will pay', 'Took the new outside price as the loss.', 'The division still gets ₹ 540 on the units left. It gives up only the fall in total contribution.'],
      '₹ 420, after the higher outside price is counted',
      ['₹ 300, as the plant and its fixed cost stay the same', 'Treated a full plant as idle.', 'Outside contribution falls by ₹ 2,40,000.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A data centre serves two divisions. Its fixed cost is shared each month in the ratio of actual use. In June, North uses as much as in May, but South uses far less. North’s bill goes up. North’s manager objects. Is the objection sound?',
    hints: ['Has North done anything that costs the company more?'],
    working: 'The fixed cost is the same. South’s smaller use leaves a bigger part of it on North, though North did nothing new.',
    explanation: 'Yes. Share the budgeted fixed cost on capacity booked, and one user’s bill no longer depends on the other.',
    choices: [
      ['No, as North now uses a larger part of the total', 'Took the rule for a reason.', 'North’s larger part comes only from South’s smaller use. It costs the company nothing.', 'key'],
      ['No, as the fixed cost has to be paid by someone', 'Answered another question.', 'It must be paid, but the way of sharing it should not move North’s bill with South’s use.'],
      ['Yes, as fixed cost should never be charged to users', 'Went too far.', 'Users should pay for the capacity they ask to be kept ready.'],
      'Yes, as its bill moves with what South does',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Two divisions share the profit on a product in the ratio of cost, ₹ 300 to ₹ 700, both at standard. The selling price is ₹ 1,200. The first division then overspends, and its actual cost is ₹ 330. The transfer price stays on standard cost. What does the first division earn on a unit?',
    hints: ['Find the transfer price from the standard figures.', 'Then use the actual cost.'],
    working: 'Profit ₹ 200, share 300/1,000: ₹ 60. Transfer price ₹ 360. Less actual cost ₹ 330 = ₹ 30.',
    explanation: '₹ 30. The whole overspending of ₹ 30 stays with the division that caused it.',
    choices: [
      '₹ 30',
      ['₹ 60', 'Took the share as earned whatever the actual cost.', 'The price is fixed at ₹ 360, so an overspending of ₹ 30 comes out of the share.', 'key'],
      ['₹ 54.47', 'Worked the ratio on actual cost.', 'The rule uses standard cost. On actual cost, the other division would bear a part of the waste.'],
      ['₹ 90', 'Added the overspending to the share.', 'It lowers what the division earns.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'An outside firm quotes ₹ 500 a unit with three months of credit. The inside price is ₹ 490, to be settled at once. For the buying division, a month of credit is worth 1% of the price. Which offer is better for the buying division, and by how much?',
    conventions: ['All other terms are the same.'],
    hints: ['What is ₹ 500 in three months worth today?'],
    working: 'Credit: 3 × 1% of ₹ 500 = ₹ 15. ₹ 500 − ₹ 15 = ₹ 485, against ₹ 490.',
    explanation: 'The outside offer, by ₹ 5 a unit.',
    choices: [
      ['The inside offer, by ₹ 10 a unit', 'Compared the two prices as quoted.', 'Three months of credit are worth ₹ 15.', 'key'],
      'The outside offer, by ₹ 5 a unit',
      ['The inside offer, by ₹ 25 a unit', 'Added the worth of credit to the outside price.', 'Credit makes the outside offer cheaper.'],
      ['The outside offer, by ₹ 15 a unit', 'Gave the worth of the credit alone.', 'The inside price is ₹ 10 lower, which has to be set against it.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A division is the only maker of a part and sells it to one sister division. The buyer may not go outside. The two managers are told to negotiate. Why is the agreed price a weak measure of the seller’s success?',
    hints: ['What can the buyer do if the price asked is too high?'],
    working: 'A bargain shows something only if each side could walk away. Here the buyer cannot, so the price reflects power and patience.',
    explanation: 'Neither side has another choice, so the price shows who bargains better and not what the part is worth.',
    choices: [
      ['A negotiated price is always below the cost of the part', 'Made up a rule.', 'It may be above or below cost. That is what the talks decide.', 'key'],
      ['A negotiated price leaves out the variable cost of the part', 'Mixed two methods.', 'The managers may use any figure in their talks, variable cost included.'],
      'The buyer cannot walk away, so the price shows only power',
      ['The seller makes one part only, so it needs no measure', 'Took a single product as a reason not to measure.', 'A division with one product can work well or badly like any other.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: choosing and defending a price'),
  cardsLevel(T, 2, 'Cards: rules, limits and fees'),
  questionLevel(T, 3, 'recognition', 'Aims, methods and effects', 10, 0.8, {
    templateIds: ['K14.true-aims', 'K14.true-methods', 'K14.match-price-and-effect', 'K14.tf-general-rule'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['K14.gain-at-marginal-cost-plus', 'K14.profit-shared-in-the-ratio-of-cost', 'K14.contract-price-left-behind', 'K14.monthly-bill-with-booked-capacity'],
  }),
  questionLevel(T, 5, 'guided', 'Working a price out', 8, 0.7, {
    templateIds: ['K14.mark-up-on-marginal-cost', 'K14.outside-offer-on-like-terms', 'K14.price-behind-the-results', 'K14.return-when-volume-differs'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Arguments and results', 10, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'complex', 'The general rule and two prices', 10, 0.7, {
    templateIds: ['K14.least-price-when-the-outside-price-moves', 'K14.fee-that-shares-the-gain', 'K14.price-that-keeps-residual-income', 'K14.from-market-price-to-shared-profit', 'K14.three-statements-general-rule', 'K14.three-statements-two-prices'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 8, 'complex', 'Advice to the group', 10, 0.7, { templateIds: ['K14.advice-on-a-policy', 'K14.flaw-in-the-argument', 'K14.three-statements-general-rule'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 200 }),
];

const glossary = [
  { term: 'Transfer price', definition: 'The price put on goods or services that one division of a group supplies to another.' },
  { term: 'General rule (opportunity cost method)', definition: 'Least transfer price = marginal cost + contribution given up because of the transfer, per unit.' },
  { term: 'Marginal cost', definition: 'The cost added by one more unit: the variable parts of material, labour and overhead.' },
  { term: 'Standard cost', definition: 'The cost a unit should have, fixed before the period begins.' },
  { term: 'Like terms', definition: 'The state of two offers after allowing for credit, freight, quality and extra work.' },
  { term: 'Shared-profit price', definition: 'A transfer price equal to the seller’s cost and its agreed share of the profit on the final product.' },
  { term: 'Two-part charge (two-part tariff)', definition: 'Marginal cost for each unit, and a fixed fee for the period.' },
  { term: 'Dual prices', definition: 'One transfer recorded at two prices: a higher one for the seller and a lower one for the buyer.' },
  { term: 'Capacity booked', definition: 'The amount of a service that a user asks to be kept ready for it, used or not.' },
  { term: 'Residual income', definition: 'Profit of a division less a charge for the capital it uses.' },
  { term: 'Negotiated price', definition: 'A transfer price settled by the two managers themselves.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Transfer pricing: methods and the general rule',
    summary:
      'How to choose and defend a transfer pricing policy: what each cost-based rule does to the seller, the market price on like terms, the least and the most price when the outside price moves with quantity, sharing the profit, two-part charges and dual prices, and prices that keep a return or a residual income.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
