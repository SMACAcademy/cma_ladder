/**
 * C39 Setting a transfer price, at home and abroad: the topic pack. The least price a supplier can
 * accept, the most a buyer can pay, the range between them, scarce hours, the best plan for the whole
 * company, and transfers between two countries with tax and duty at rates given in the question.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C39';

const concepts: Concept[] = [
  { id: 'c1', title: 'The least price: cost plus what is given up', oneLiner: 'Variable cost of the transfer plus the contribution lost elsewhere because of it.', links: ['c2', 'c4', 'c5'] },
  { id: 'c2', title: 'Idle, full and partly idle capacity', oneLiner: 'Idle capacity gives up nothing, a full plant gives up a sale on each unit, and many cases lie between.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'The most a buyer can pay', oneLiner: 'The lower of two figures: the cost of buying outside, and what the final product can bear.', links: ['c4'] },
  { id: 'c4', title: 'The range and the gain', oneLiner: 'Transfer if the most is above the least. The price in between only shares the gain.', links: ['c1', 'c3', 'c6'] },
  { id: 'c5', title: 'When hours are short', oneLiner: 'The hours a transfer takes are worth what they earn on the product that is pushed out.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'The best plan for the whole company', oneLiner: 'Send each unit where it earns the most for the company, and count what happens to every division.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'Two countries: tax and duty', oneLiner: 'A price across a border moves profit between tax rates, and may carry import duty.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'The arm’s length price and other aims', oneLiner: 'Tax offices test a price against what firms with no link would agree. Money, currency and markets matter too.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Revati Cycles, one frame. */
export const FRAME = { market: 1000, variable: 600, selling: 60, offer: 980, freight: 30, bears: 1500 } as const;
export const LOST = FRAME.market - FRAME.variable - FRAME.selling;
export const MOST = Math.min(FRAME.offer + FRAME.freight, FRAME.bears);
export const LEAST = { idle: FRAME.variable, part: FRAME.variable + (600 * LOST) / 1000, full: FRAME.variable + LOST, special: 700 + (3 * LOST) / 2 } as const;
/** 2,000 frames a year to a company abroad, ₹ 100 more on each; tax 25% at home and 35% abroad. */
export const MOVED = 2000 * 100;
export const afterDuty = (duty: number): number => (MOVED * (35 - 25)) / 100 - (MOVED * duty * 65) / 10_000;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The Frame Division is full. The outside maker now cuts its offer to the Cycle Division from ₹ 980 to ₹ 900 a frame. Should frames still be transferred?',
    conventions: ['Freight on an outside purchase stays at ₹ 30 a frame.'],
    hints: ['Work out the most the Cycle Division would now pay.'],
    working: 'Most price: ₹ 900 + ₹ 30 = ₹ 930. Least price of a full Frame Division: ₹ 1,000 − ₹ 60 = ₹ 940.',
    explanation: 'No. The least price of ₹ 940 is above the most price of ₹ 930. The company gains ₹ 10 a frame if one division sells outside and the other buys outside.',
    choices: [
      ['Yes, since the variable cost is only ₹ 600', 'Forgot that the plant is full.', 'Each frame sent inside gives up an outside sale.', 'key'],
      'No, since ₹ 940 is above ₹ 930',
      ['Yes, at the outside price of ₹ 1,000', 'Set a price that the buyer would refuse.', 'The Cycle Division can get frames for ₹ 930.'],
      ['No, since frames should never be made inside', 'Turned one result into a rule.', 'With idle capacity the range would be ₹ 600 to ₹ 930, and the transfer would pay.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Revati Cycles raises its price to the company abroad by ₹ 100 a frame. Import duty there is 20%, not 10%. What happens to group profit after tax?',
    conventions: ['2,000 frames a year. Tax is 25% at home and 35% abroad. Duty is deducted before tax is worked out abroad.', 'Both tax offices accept the price, and both companies make a profit.'],
    hints: ['Tax saved on the profit moved is still ₹ 20,000.'],
    working: 'Extra duty: 20% of ₹ 2,00,000 = ₹ 40,000, or ₹ 26,000 after 35% tax relief. Tax saved: ₹ 20,000.',
    explanation: 'It falls by ₹ 6,000. At this rate of duty a lower price is better, though tax alone would favour a higher one.',
    choices: [
      ['It rises by ₹ 20,000', 'Left out the duty.', 'A higher price also means more duty.', 'key'],
      ['It falls by ₹ 20,000', 'Took the duty without its tax relief.', 'Duty is a cost abroad and saves tax at 35% there.'],
      ['It rises by ₹ 7,000', 'Worked with duty of 10%.', 'The question gives a rate of 20%.'],
      'It falls by ₹ 6,000',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two questions fix the limits**',
      'Revati Cycles makes frames in one division and cycles in another. Each manager is judged on the profit of a division. To find a price that both can accept, ask two questions.',
      '',
      '**What is the least the supplier can accept?** The transfer must return all that it costs the supplier:',
      '- the **variable cost** of the unit, with any extra cost of the transfer and without any cost it saves;',
      '- the **opportunity cost**: contribution given up because the capacity went to this unit.',
      '',
      '**What is the most the buyer can pay?** The lower of:',
      '- the cost of the part **outside**, with freight, testing and other buying costs;',
      '- what the **final product can bear**: its selling price less the buyer’s own variable cost.',
      '',
      'If the most is above the least, a transfer pays the company, and any price between them suits both managers. If not, there should be no transfer: the company does better when each deals outside, or leaves the unit unmade if there is no outside deal worth having.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one frame, four states of capacity',
    md: [
      `A frame costs ₹ 600 to make. Outside it sells at ₹ 1,000, less ₹ 60 of selling cost that a transfer does not need. So an outside sale brings a contribution of ${r(LOST)}. The Cycle Division can buy a like frame at ₹ 980 plus ₹ 30 freight. A cycle leaves ₹ 1,500 for the frame, so the outside cost of ${r(MOST)} is the lower of the two and so **the most** it will pay.`,
      '',
      'The least price depends on what the Frame Division would do with its capacity:',
      '- **Partly idle.** The Cycle Division wants 1,000 frames, and only 400 fit the idle capacity. The other 600 push out sales: 600 × ₹ 340 ÷ 1,000 = ₹ 204 on each frame.',
      '- **Short of hours.** A special frame costs ₹ 700 and takes 3 hours. An ordinary one takes 2 hours, so an hour earns ₹ 170. Three hours give up ₹ 510.',
    ].join('\n'),
    table: {
      caption: 'The least price and the room to agree',
      head: ['Frame Division', 'Variable cost (₹)', 'Given up (₹)', 'Least price (₹)', 'Most price (₹)', 'Gain to the company (₹)'],
      rows: [
        ['Idle capacity for all', '600', 'Nil', n(LEAST.idle), n(MOST), n(MOST - LEAST.idle)],
        ['Idle capacity for some', '600', n(LEAST.part - 600), n(LEAST.part), n(MOST), n(MOST - LEAST.part)],
        ['Full, all sold outside', '600', n(LOST), n(LEAST.full), n(MOST), n(MOST - LEAST.full)],
        ['Special frame, hours short', '700', n(LEAST.special - 700), n(LEAST.special), 'No outside source', 'Compare with what the cycle can bear'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'From the range to the best plan',
    steps: [
      { title: 'The gain does not depend on the price', md: `With idle capacity, each frame made inside saves the company ₹ 1,010 − ₹ 600 = ${r(MOST - LEAST.idle)}. At a transfer price of ₹ 700, ₹ 100 of it goes to the Frame Division and ₹ 310 to the Cycle Division. At ₹ 900 the shares are ₹ 300 and ₹ 110. The total is the same.` },
      { title: 'A market that takes only so much', md: 'Suppose the Frame Division can make 10,000 frames, and outsiders take only 7,000 at ₹ 1,000. To sell all outside, the price of every frame would have to come down. List the plans: all inside, some outside and the rest inside, or all outside at the lower price. Work out the contribution of the **company** under each.' },
      { title: 'Which product gives way?', md: 'If hours are short and the supplier has several products, rank them by contribution per hour. The transfer takes its hours from the **last product being made**, not from the best one, and not from one that is not made at all.' },
      { title: 'Look for a third division', md: 'An outside supplier may also be a customer. If it buys goods from another division only because it sells parts to this one, a transfer loses that contribution too. The whole company decides, not the two divisions that bargain.' },
      { title: 'Set it, then review it', md: 'The range moves when capacity fills, when outside prices change or when costs change. A price fixed for years will be wrong for some of them. Agree on a date to look at it again.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: a company in another country',
    md: [
      'Revati Cycles also sells 2,000 frames a year to a company it owns abroad. Profit is taxed at 25% at home and at 35% abroad. It thinks of raising the transfer price by ₹ 100. Suppose that both tax offices accept this.',
      '',
      `Profit of ${r(MOVED)} moves from abroad to home. It is now taxed at 25% and not at 35%, which saves ₹ 20,000. But if the country abroad charges **import duty** on the price, more duty is paid. Duty is a cost there, so it saves tax at 35%, and 65% of it remains.`,
    ].join('\n'),
    table: {
      caption: 'Effect of ₹ 100 more on each frame, for a year (₹)',
      head: ['Import duty', 'Tax saved on profit moved', 'Extra duty', 'Extra duty after tax relief', 'Change in group profit'],
      rows: [0, 10, 20].map((d) => [d === 0 ? 'None' : `${d}%`, '20,000', d === 0 ? 'Nil' : n((MOVED * d) / 100), d === 0 ? 'Nil' : n((MOVED * d * 65) / 10_000), afterDuty(d) < 0 ? `(${n(-afterDuty(d))})` : n(afterDuty(d))]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**A new supply across a border**',
      'The company abroad may ask to be supplied from home and not by a local maker. Work out the change in each company’s profit, with any outside sales that are pushed out at home. Tax each change at the rate of its own country, and only then add the two. A plan that pays before tax may not pay after it.',
      '',
      '**What limits a price across a border?**',
      'A group is not free to choose any price. The usual test is the **arm’s length** price: what two firms with no link would have agreed for the same deal. Suppose that other cycle makers abroad pay ₹ 1,150 for a frame, with ₹ 40 of freight and ₹ 30 of warranty in it. A group company that gets neither should pay about ₹ 1,080. If it was charged ₹ 1,000, the tax office at home may add ₹ 80 a frame to the profit it taxes. How each country applies the test is a matter for its tax law.',
      '',
      'Tax and duty are not the only aims. A group also thinks of:',
      '- **limits on taking money out** of a country, when a payment for goods may be allowed and a dividend not;',
      '- **exchange rates**, as a price fixed in a weak currency loses value;',
      '- **a new company abroad**, which may need cheap supplies to win a place in its market;',
      '- **fair reports**: a manager abroad should not be judged on a profit that was set for tax. Many groups keep a second price for their own reports.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the general rule work?**',
      'Variable cost plus opportunity cost is not just what the supplier wants. It is what the unit **really costs the company**. When the buyer sees that figure, and buys only if its product is worth more, the manager’s choice is the company’s best choice as well. That is why the rule gives goal congruence in every state of capacity.',
      'Its weak side is information. Only the supplier knows its costs and orders, and has a reason to overstate them. With idle capacity, the rule also leaves the supplier nothing for its fixed cost. So the rule gives the **floor**, and the managers settle on a price above it.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'General rule for the least transfer price', 'Variable cost of the unit + contribution given up because of the transfer.', '₹ 600 + ₹ 340 = ₹ 940 for a full plant.', 'Adding a share of fixed cost.'),
  card('c1', 'Quick form for a full supplier', 'Outside price less the selling cost that a transfer saves.', '₹ 1,000 − ₹ 60 = ₹ 940.', 'Taking the full outside price.'),
  card('c1', 'Finding variable cost inside a cost-plus price', 'Divide the price by 1 + the mark-up to reach full cost. Then take the variable part of full cost.', '₹ 900 at cost plus 25%, with 60% of cost variable: ₹ 900 ÷ 1.25 = ₹ 720, and 60% of it is ₹ 432.', 'Taking 60% of the price itself.'),
  card('c2', 'Least price with idle capacity', 'Variable cost, with any extra cost of the transfer. Nothing is given up.', 'A frame made in idle time: ₹ 600.', 'Adding the contribution of an outside sale that is not lost.'),
  card('c2', 'Least price when only part of the order fits', 'Variable cost + (outside sales lost × contribution of each) ÷ units transferred.', '₹ 600 + 600 × ₹ 340 ÷ 1,000 = ₹ 804.', 'Charging every unit with a lost sale.'),
  card('c3', 'The most a buying division can pay', 'The lower of the outside price with all buying costs, and the final selling price less the buyer’s own variable cost.', 'Lower of ₹ 980 + ₹ 30 and ₹ 1,500: ₹ 1,010.', 'Leaving out freight and testing.'),
  card('c4', 'When should a transfer take place?', 'When the most price is above the least price. If it is below, the company does better without the transfer.', 'Least ₹ 940, most ₹ 930: no transfer.', 'Ordering a transfer to “keep the work inside”.'),
  card('c4', 'Gain to the company from one transfer', 'Most price − least price. The transfer price only shares it.', '₹ 1,010 − ₹ 600 = ₹ 410.', 'Thinking that a price in the middle earns more.'),
  card('c5', 'Opportunity cost when hours are short', 'Hours the part takes × contribution per hour on the product that gives way.', '3 h × ₹ 170 = ₹ 510.', 'Adding the contribution of one unit of the other product.'),
  card('c5', 'Which product gives way to a transfer?', 'The last one being made in the ranking by contribution per hour.', 'A at ₹ 24, B at ₹ 21 and part of C at ₹ 16 an hour: C gives way.', 'Taking the hours from the best product.'),
  card('c6', 'Outside market takes only a part of the output', 'Compare plans by the contribution of the company: all inside, some outside and the rest inside, all outside at a lower price.', '7,000 outside at the full price and 3,000 inside.', 'Forgetting that a price cut applies to every unit sold.'),
  card('c6', 'Effect on a third division', 'Count business that another division loses when an outside supplier is dropped.', 'A supplier that also buys bolts from the company.', 'Adding up only the two divisions that bargain.'),
  card('c7', 'Tax saved by moving profit', 'Units × change in price × difference between the two tax rates.', '₹ 2,00,000 × (35% − 25%) = ₹ 20,000.', 'Taking the whole tax at one rate as saved.'),
  card('c7', 'Duty against tax', 'A higher price raises duty. Its net cost is duty × (1 − tax rate of the importing country).', '₹ 20,000 of duty costs ₹ 13,000 after 35% tax.', 'Forgetting that duty is deducted before tax.'),
  card('c7', 'High or low price abroad?', 'Without duty: high if the buyer’s tax rate is higher, low if the seller’s is higher. Duty pulls towards a low price.', 'Home 30%, abroad 20%: low price.', 'Looking at tax and not at duty.'),
  card('c8', 'Arm’s length price', 'The price that firms with no link would agree for the same deal, after adjusting for terms such as freight and warranty.', '₹ 1,150 − ₹ 40 − ₹ 30 = ₹ 1,080.', 'Comparing prices whose terms differ.'),
  card('c8', 'Other aims of a price across borders', 'Bringing money home, exchange risk, help for a new company, and fair reports on managers.', 'Dividends are blocked, but payments for parts are allowed.', 'Naming income tax only.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A supplying division is full. A manager says: “The least transfer price is the outside price, because that is what we lose.” When is this not quite right?',
    hints: ['Does an outside sale cost anything that a transfer does not?'],
    working: 'If an outside sale needs commission or packing and a transfer does not, the division keeps less than the outside price from an outside sale.',
    explanation: 'When a transfer saves selling cost. The division is as well off at the outside price less that saving.',
    choices: [
      ['When fixed cost is higher than usual', 'Brought fixed cost into the least price.', 'It is the same whether units go inside or outside.', 'key'],
      ['When the buying division is making a loss', 'Looked at the buyer.', 'The least price depends on the supplier.'],
      ['When the outside price is above full cost', 'Compared price with full cost.', 'What counts is what an outside sale leaves, and not how it compares with full cost.'],
      'When outside sales have a selling cost that transfers save',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A division is short of oven hours. It bakes tiles, bricks and pots, which earn ₹ 40, ₹ 30 and ₹ 20 an oven hour. All tiles that can be sold are made. Bricks take the hours left, and demand for them is not met. No pots are made. At what rate should an oven hour for a transfer be valued?',
    conventions: ['The transfer needs fewer hours than bricks now take.'],
    hints: ['Which product would lose the hours?'],
    working: 'Tiles rank first and stay. Pots are not made, so they have no hours to lose. The hours come from bricks.',
    explanation: 'At ₹ 30, the earning of an hour on bricks. The transfer takes hours from the last product being made.',
    choices: [
      ['₹ 20, as pots rank last', 'Took the last product in the ranking.', 'No pots are being made, so no hours can come from them.', 'key'],
      '₹ 30, as the hours would come from bricks',
      ['₹ 40, as an hour can earn that much', 'Took the best product.', 'All the tiles that can be sold are made already, and they keep their hours.'],
      ['₹ 90, as three products use the oven', 'Added the three rates.', 'One hour can be used for one product only.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A yarn division can sell at most 60% of its output outside at the present price. A cloth division of the same company can use any amount, though each kg earns less there than outside at that price. What is the best plan, if a price cut to sell more yarn outside would earn less?',
    hints: ['Which units earn the most, and how many of them are there?'],
    working: 'Outside sales earn more on each kg, but only 60% can be sold. The rest earns something inside and nothing if it is not made.',
    explanation: 'Sell 60% outside and send the rest to the cloth division, as long as each kg there earns more than its variable cost.',
    choices: [
      ['Sell 60% outside and leave the rest unmade', 'Stopped at the better market.', 'The other 40% still earns a contribution inside.', 'key'],
      ['Send all the yarn to the cloth division', 'Kept all the work inside.', 'The first 60% earns more outside.'],
      'Sell 60% outside and send the rest inside',
      ['Share the output equally between the two', 'Split the output without a reason.', 'Outside sales come first, up to what the market takes.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A group’s company abroad pays ₹ 5,000 for a machine part. An unconnected firm in the same country pays ₹ 5,800 for it, with fitting and one year of free repairs, which the group company does not get. What does this show about the price of ₹ 5,000?',
    hints: ['Are the two buyers paying for the same thing?'],
    working: 'Part of the ₹ 800 pays for fitting and repairs. Until these are valued, the two prices cannot be compared.',
    explanation: 'Nothing yet. The value of fitting and repairs has to be taken out of ₹ 5,800 first.',
    choices: [
      ['It is ₹ 800 below the arm’s length price', 'Compared two prices whose terms differ.', 'The outside buyer gets fitting and repairs as well.', 'key'],
      ['It is right, since a group may charge itself less', 'Took a lower price inside a group as normal.', 'The test is what unconnected firms would agree for the same thing.'],
      'No conclusion can be drawn until the terms are made alike',
      ['It is right, since every outside price includes a profit', 'Took profit as the reason for the gap.', 'An arm’s length price has a profit in it too.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A group sells parts from a country with a high tax rate to one with a low rate. There is no duty. To save tax, it wants the lowest transfer price that the rules allow. The home manager is paid a bonus on the profit of the home company. What problem should the group expect?',
    hints: ['What does the low price do to the home company’s profit?'],
    working: 'The low price moves profit abroad. The home profit falls, and the bonus with it, though the manager has done nothing wrong. The manager may then prefer to sell to outsiders.',
    explanation: 'The home manager may resist transfers that the group wants. The bonus should rest on figures at a fair inside price.',
    choices: [
      'The manager loses bonus and may hold back transfers',
      ['The group pays more tax, as the parts are cheap', 'Turned the effect of the low price round.', 'Less profit is then taxed at the high rate.', 'key'],
      ['The company abroad makes a loss on the parts', 'Moved the loss to the buyer.', 'It buys cheaply, so its profit goes up.'],
      ['The home company’s variable cost per part goes up', 'Linked the price to the cost of making.', 'The transfer price does not change what a part costs to make.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the floor to the ceiling'),
  cardsLevel(T, 2, 'Cards: limits, plans and borders'),
  questionLevel(T, 3, 'recognition', 'Know what is given up', 10, 0.8, {
    templateIds: ['C39.what-the-supplier-gives-up', 'C39.true-most-price', 'C39.aim-behind-a-price-abroad', 'C39.tf-least-price'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The least and the most', 8, 0.7, {
    templateIds: ['C39.least-price-for-the-supplier', 'C39.least-price-with-some-idle-capacity', 'C39.least-price-behind-a-cost-plus-price', 'C39.most-the-buyer-can-pay', 'C39.room-to-agree'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Hours, plans and other divisions', 10, 0.7, {
    templateIds: ['C39.price-when-hours-are-short', 'C39.effect-on-a-third-division', 'C39.room-to-agree', 'C39.company-gain-when-the-supplier-is-full'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Across a border', 10, 0.7, {
    templateIds: ['C39.tax-saved-by-a-new-price', 'C39.high-or-low-price-abroad', 'C39.supply-from-home-after-tax', 'C39.extra-tax-at-arms-length', 'C39.true-abroad'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Opportunity cost', definition: 'The contribution given up because capacity or material is used for one thing and not for the next best.' },
  { term: 'Least transfer price', definition: 'The lowest price that leaves the supplying division no worse off; also called the floor or minimum price.' },
  { term: 'Most transfer price', definition: 'The highest price that leaves the buying division no worse off; also called the ceiling or maximum price.' },
  { term: 'Idle capacity', definition: 'Capacity that present sales do not use.' },
  { term: 'Net revenue of a part', definition: 'The selling price of the final product less the buying division’s own variable cost.' },
  { term: 'Imperfect market', definition: 'A market that takes only a limited quantity at the present price.' },
  { term: 'Arm’s length price', definition: 'The price that firms with no link between them would agree for the same deal.' },
  { term: 'Import duty', definition: 'A charge by a country on goods that come in, often a percentage of their price.' },
  { term: 'Tax relief', definition: 'The tax saved because a cost is deducted before tax is worked out.' },
  { term: 'Repatriation', definition: 'Bringing money earned in another country back home.' },
  { term: 'Subsidiary', definition: 'A company that another company owns or controls.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M5',
    unitTitle: 'Transfer pricing',
    title: 'Setting a transfer price, at home and abroad',
    summary:
      'Finding the least price a supplying division can accept and the most a buying division can pay, with idle, full and partly idle capacity and with scarce hours; choosing the best plan for the whole company; and prices between companies in two countries, with tax, import duty and the arm’s length test.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
