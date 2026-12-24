/**
 * C38 Transfer prices: methods and goal congruence: the topic pack. What a transfer price does, prices
 * built on cost, on the market and on agreement, dual prices and two-part charges, and whether a price
 * leads managers to choices that suit the company.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C38';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a transfer price does', oneLiner: 'It is income to one division and cost to another. By itself it moves profit and does not make any.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Prices built on cost', oneLiner: 'Variable, full or standard cost, with or without a mark-up. Standard cost keeps waste where it arose.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Prices taken from the market', oneLiner: 'The fairest measure where a real market exists, less any selling cost that a transfer saves.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Prices agreed by the managers', oneLiner: 'Bargaining keeps managers free, but takes time and may reward the better talker.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Two prices, or a price and a fee', oneLiner: 'Dual prices and two-part charges give the buyer a low price per unit and still reward the supplier.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Goal congruence', oneLiner: 'A good price makes the choice that pays the division also the one that pays the company.', links: ['c1', 'c5', 'c7'] },
  { id: 'c7', title: 'Freedom and a fair measure', oneLiner: 'Managers should be judged on what they control, so prices ordered from above do harm if they become a habit.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Revati Cycles: 10,000 frames a year, 6,000 sold outside and 4,000 sent to the Cycle Division. */
export const FRAME = { price: 1000, variable: 600, fixed: 2_000_000, made: 10_000, inside: 4000 } as const;
export const CYCLE = { price: 3000, variable: 1500, fixed: 1_200_000 } as const;
export const profits = (t: number): [number, number] => [
  (FRAME.made - FRAME.inside) * (FRAME.price - FRAME.variable) + FRAME.inside * (t - FRAME.variable) - FRAME.fixed,
  FRAME.inside * (CYCLE.price - CYCLE.variable - t) - CYCLE.fixed,
];
export const PRICES = [600, 800, 920, 1000] as const;
const NAMES = ['Variable cost', 'Full cost', 'Full cost plus 15%', 'Market price'];

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Revati Cycles changes its transfer price for frames from ₹ 800 to ₹ 1,000. The same frames and cycles are made and sold. What happens to profit?',
    conventions: ['4,000 frames a year are transferred.'],
    hints: ['Who pays the extra ₹ 200, and who gets it?'],
    working: '4,000 × ₹ 200 = ₹ 8,00,000 is extra income to the Frame Division and extra cost to the Cycle Division.',
    explanation: '₹ 8,00,000 moves from the Cycle Division to the Frame Division. The company earns ₹ 28,00,000 as before.',
    choices: [
      ['The company earns ₹ 8,00,000 more', 'Counted the gain of one division only.', 'The other division pays the same sum.', 'key'],
      '₹ 8,00,000 moves to the Frame Division',
      ['₹ 8,00,000 moves to the Cycle Division', 'Turned the direction round.', 'A higher price is a higher cost to the division that buys.'],
      ['Nothing changes in either division', 'Took what is true of the company as true of each division.', 'Only the total stays the same.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'It is the slack season, and the Frame Division has idle capacity. An exporter offers ₹ 2,300 a cycle. The transfer price is ₹ 1,000. What does the manager of the Cycle Division do, and is it right for the company?',
    conventions: ['Variable cost: ₹ 600 for a frame, and ₹ 1,500 more for the rest of the cycle.'],
    hints: ['Work out the gain on a cycle twice: once with ₹ 1,000 for the frame, and once with ₹ 600.'],
    working: 'Division: ₹ 2,300 − ₹ 1,500 − ₹ 1,000 = a loss of ₹ 200. Company: ₹ 2,300 − ₹ 1,500 − ₹ 600 = a gain of ₹ 200.',
    explanation: 'The manager refuses, and the company loses ₹ 200 on every cycle that could have been sold. The price does not give goal congruence here.',
    choices: [
      ['Refuses, and it is right for the company', 'Judged the company by the figures of the division.', 'With idle capacity a frame costs the company only ₹ 600.', 'key'],
      ['Accepts, and it is right for the company', 'Expected the manager to look past the transfer price.', 'The division would lose ₹ 200 a cycle.'],
      'Refuses, though the company would gain',
      ['Accepts, though the company would lose', 'Turned both results round.', 'It is the division that would lose, not the company.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A sale inside the company**',
      'Revati Cycles has two divisions. The Frame Division makes frames, sells some to other cycle makers and sends the rest to the Cycle Division. Each manager answers for the profit of one division. So when frames pass from one to the other, a price has to be put on them. That is a **transfer price**.',
      '',
      'It does two jobs at once:',
      '- It **shares out profit**. It is income to the division that supplies and cost to the division that receives.',
      '- It **sends a signal**. The receiving manager decides how much to buy, and at what price to sell, by looking at it.',
      '',
      'A good transfer price therefore has four aims. It leads managers to choices that suit the whole company (**goal congruence**). It gives a **fair measure** of each division. It leaves managers **free** to run their divisions. And it gives everybody a reason to keep cost down.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four prices, one company profit',
    md: [
      'The Frame Division makes 10,000 frames a year at a variable cost of ₹ 600 and a fixed cost of ₹ 20,00,000, which is ₹ 200 a frame. It sells 6,000 outside at ₹ 1,000 and transfers 4,000. The Cycle Division adds ₹ 1,500 to each frame and sells the cycle at ₹ 3,000. Its fixed cost is ₹ 12,00,000.',
      '',
      `At a transfer price of ₹ 800, the Frame Division earns 6,000 × ₹ 400 + 4,000 × ₹ 200 − ₹ 20,00,000 = ${r(profits(800)[0])}. The Cycle Division earns 4,000 × (₹ 3,000 − ₹ 1,500 − ₹ 800) − ₹ 12,00,000 = ${r(profits(800)[1])}.`,
      '',
      'Read down the last column. As long as the same goods are made and sold, the price only moves profit about. It changes the total **when it changes what a manager does**.',
    ].join('\n'),
    table: {
      caption: 'Profit of the year at four transfer prices',
      head: ['Transfer price', 'Per frame (₹)', 'Frame Division (₹)', 'Cycle Division (₹)', 'Company (₹)'],
      rows: PRICES.map((t, i) => [NAMES[i] as string, n(t), ...profits(t).map(n), n(profits(t)[0] + profits(t)[1])]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Six ways to set the price',
    steps: [
      { title: 'Variable cost', md: 'The Cycle Division pays ₹ 600. If the Frame Division has idle capacity, that is just what a further frame costs the company, so the signal is right. But the Frame Division is left with all its fixed cost and no reason to try harder.' },
      { title: 'Full cost, with or without a mark-up', md: 'At ₹ 800 the fixed cost is covered, and a mark-up or a return on capital adds a profit. The danger is that the receiving manager now sees fixed cost as if it moved with each frame, and may buy too few. Use **standard** cost and not actual cost. If actual cost is charged, the waste of the Frame Division is paid for by the Cycle Division.' },
      { title: 'Market price', md: 'At ₹ 1,000 both divisions are treated as if they were separate firms. This works best where the part has a competitive market and the supplier can sell all it makes. If a transfer saves ₹ 60 of commission and packing, a price of ₹ 940 leaves the supplier as well off as an outside sale.' },
      { title: 'A negotiated price', md: 'The two managers settle it. Both stay free, and it suits a part with no clear market price. But talks take time, and the better bargainer may win. If they cannot agree, the head office can act as a go-between.' },
      { title: 'Dual prices', md: `The Frame Division is credited with ₹ 1,000 and the Cycle Division charged ₹ 600. Both signals are pleasant, but ${r(4000 * 400)} of profit has been counted twice over the year. The head office takes it out. With both looking good on paper, neither may watch cost closely.` },
      { title: 'A two-part charge', md: 'The Cycle Division pays ₹ 600 a frame and a fixed fee for the year. Say the fee is 40% of the fixed cost of the Frame Division, ₹ 8,00,000, plus 10% on capital of ₹ 30,00,000: ₹ 11,00,000 in all. The next frame still costs ₹ 600, so the signal is right, and the Frame Division can show a profit.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**When a price leads the wrong way**',
      'Three things go wrong most often. Each time, compare what the manager sees with what the company really pays.',
      '- **Buying outside.** An outsider offers frames at ₹ 850 in the slack season. Against a transfer price of ₹ 1,000 the manager saves ₹ 150. But the company pays ₹ 850 for a frame it could make for ₹ 600, and loses ₹ 250.',
      '- **Refusing an order.** The exporter’s ₹ 2,300 looks like a loss at a transfer price of ₹ 1,000, and is a gain at ₹ 600.',
      '- **Selling too few.** If the part looks dear, the receiving manager sets a high selling price and is content with a small quantity.',
      '',
      'Now change one fact: the Frame Division is **busy**, and outsiders take every frame at ₹ 1,000. A frame sent inside gives up ₹ 1,000. The market price is then the true cost to the company. Buying outside at ₹ 850 now pays, and so does refusing the exporter. So look at **capacity** before you judge a price.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The methods side by side',
      head: ['Method', 'Suits', 'Main weakness'],
      rows: [
        ['Variable cost', 'A supplier with idle capacity', 'The supplier shows a loss'],
        ['Actual full cost', 'Few cases; simple to work out', 'Waste is passed on'],
        ['Standard full cost, or cost plus a mark-up', 'Parts with no outside market; cost centres', 'Fixed cost looks variable to the buyer'],
        ['Market price, adjusted', 'A competitive market and a busy supplier', 'There may be no such market, or an unsteady one'],
        ['Negotiated price', 'Few transfers, free managers, no clear market price', 'Time, and unequal bargaining power'],
        ['Dual prices', 'Both divisions need a good signal', 'Profits add up to too much; cost control weakens'],
        ['Two-part charge', 'Capacity kept ready for one buyer', 'The fee must be agreed, and single units earn the supplier nothing'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why can one price not do every job?**',
      'The best signal is the cost of **one more** unit to the company. With idle capacity that is variable cost. The best measure of a division is a price that **an outsider would pay**. With idle capacity the two are far apart. So a price that guides choices well may leave a good division with a loss, and a price that measures well may mislead the buyer. Dual prices and two-part charges are attempts to have both.',
      'Why not let the head office simply order the right quantity? It can, now and then. But a manager who is told what to buy, and at what price, is no longer running a division, and the profit reported says nothing about the manager.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Transfer price', 'The price at which one division of a company supplies goods or services to another. Income to one, cost to the other.', 'Frames charged to the Cycle Division at ₹ 800.', 'Adding transfers to the company’s sales.'),
  card('c1', 'Effect of a transfer price on company profit', 'None by itself: it moves profit between divisions. It matters when it changes what a manager decides.', '₹ 200 more on 4,000 units moves ₹ 8,00,000.', 'Saying that a higher price raises company profit.'),
  card('c1', 'Four aims of a transfer price', 'Goal congruence, a fair measure of each division, freedom of managers, and a reason to keep cost down.', 'A price ordered from above misses the third aim.', 'Naming only the measuring of profit.'),
  card('c2', 'Full cost plus a mark-up', 'Variable cost + share of fixed cost at normal output, then the mark-up on the total.', '(₹ 600 + ₹ 200) × 115% = ₹ 920.', 'Putting the mark-up on variable cost only.'),
  card('c2', 'Transfer price for a return on capital', 'Cost per unit + (capital × rate ÷ units).', '18% on ₹ 50,00,000 over 10,000 units adds ₹ 90 a unit.', 'Adding 18% to cost.'),
  card('c2', 'Why standard and not actual cost?', 'Actual cost passes waste and idle capacity on to the buyer. Standard cost leaves them with the supplier.', 'Extra scrap stays in the books of the division that made it.', 'Thinking that standard cost leaves out fixed cost.'),
  card('c3', 'When does market price suit?', 'A competitive outside market, a supplier that can sell all it makes, and managers free to deal outside.', 'Frames that other cycle makers buy at ₹ 1,000.', 'Using a clearance price that will not last.'),
  card('c3', 'Adjusted market price', 'Market price less the costs that a transfer saves, such as commission, packing and part of carriage.', '₹ 1,000 − ₹ 60 = ₹ 940.', 'Deducting a cost that is still paid on transfers.'),
  card('c4', 'Negotiated transfer price', 'Settled by the two managers. Suits few transfers and parts with no clear market price.', '₹ 640 asked, ₹ 560 offered, ₹ 595 agreed.', 'Forgetting that it takes time and rewards the better bargainer.'),
  card('c5', 'Dual pricing', 'The supplier is credited with a high price and the buyer charged a low one, often variable cost.', 'Credit ₹ 1,000, charge ₹ 600.', 'Adding the two profits to get the company’s profit.'),
  card('c5', 'Company profit under dual prices', 'Sum of the divisional profits − units × (credit price − charge price).', '4,000 × ₹ 400 = ₹ 16,00,000 comes out.', 'Taking out the whole market value of the transfers.'),
  card('c5', 'Two-part charge', 'Variable cost for each unit, plus a fixed yearly fee for capacity and a return on capital.', '₹ 600 a frame and ₹ 11,00,000 a year.', 'Letting the fee move with the units taken.'),
  card('c6', 'Goal congruence', 'What is best for the division is also best for the company.', 'With idle capacity, a price near variable cost leads the buyer the right way.', 'Taking it to mean equal profits for all divisions.'),
  card('c6', 'Testing a transfer price', 'Work out the choice twice: with the transfer price for the manager, and with what the company really gives up.', 'Order at ₹ 2,300: −₹ 200 for the division, +₹ 200 for the company.', 'Using the transfer price for the company as well.'),
  card('c7', 'Price ordered by the head office', 'It may mend one choice. As a habit it takes away freedom and makes divisional profit meaningless.', 'A busy division forced to supply below the market price.', 'Offering it as the first remedy for every dispute.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A tannery supplies all its leather to the shoe division at actual full cost. Orders from the shoe division fall by a third. What happens to the cost of leather per sheet charged to the shoe division, and what may follow?',
    hints: ['What happens to fixed cost per sheet when fewer sheets are made?'],
    working: 'The tannery’s fixed cost is spread over fewer sheets, so the charge per sheet goes up. Dearer leather gives the shoe division a reason to buy still less.',
    explanation: 'It rises, and the shoe division may cut its orders again. This spiral is a danger of charging actual full cost.',
    choices: [
      ['It falls, and the shoe division may order more', 'Expected cost per sheet to follow the quantity down.', 'Fixed cost does not fall with output, so each sheet carries more of it.', 'key'],
      ['It stays the same, since the tannery’s methods are unchanged', 'Looked at variable cost only.', 'Full cost includes fixed cost, which is now shared by fewer sheets.'],
      'It rises, and the shoe division may order even less',
      ['It rises, but the shoe division has no way to respond', 'Forgot that the manager can choose.', 'It can use less leather or look for another supplier.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Which fact makes the outside market price a poor choice for a transfer price?',
    hints: ['Could the supplier really sell its goods at that price?'],
    working: 'A market price is a sound measure only if both divisions could deal at it for as long as they like. A price that holds for a single small lot is not such a price.',
    explanation: 'If only small lots can be sold at that price, it does not show what the whole transfer is worth outside.',
    choices: [
      'Only a few units could be sold outside at that price',
      ['Many firms make the same product and sell it daily', 'Took competition as a weakness.', 'That is the market in which the method works best.', 'key'],
      ['Both managers are free to deal with outside firms', 'Took freedom to deal outside as a weakness.', 'It is one of the conditions for using a market price.'],
      ['The supplier could sell its whole output to others', 'Took full demand as a weakness.', 'It means that each transfer really gives up the market price.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A supplying division has idle capacity and one buyer inside the company. Under a two-part charge the buyer pays variable cost and a yearly fee. The supplier’s manager now wants the fee dropped and a higher price per unit instead, set to bring in the same total. Why should the company refuse?',
    hints: ['What would the buyer then see as the cost of one more unit?'],
    working: 'The total charge would be the same at the present quantity. But each further unit would seem to cost the buyer more than it costs the company, so units worth making might be given up.',
    explanation: 'The buyer would see a cost per unit above what a unit costs the company, and might buy too few.',
    choices: [
      ['The supplier would no longer cover its fixed cost', 'Looked for harm to the supplier.', 'The price is set to bring in the same total, so the cost is still covered.', 'key'],
      ['The profits of the divisions would no longer add up', 'Confused a two-part charge with dual pricing.', 'There is one price on both sides, so the profits still add up.'],
      ['The supplier would have to give up its idle capacity', 'Linked the price to the capacity.', 'How the charge is made does not change what the plant can do.'],
      'The buyer would see too high a cost for each extra unit',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A bonus is paid to division managers on divisional profit. A transfer price is raised by order of the head office, and one manager’s bonus is halved though nothing else has changed. What is the fairest criticism?',
    hints: ['Could the manager have done anything about it?'],
    working: 'The change in profit comes from the price ordered from above. The division worked as well as before.',
    explanation: 'The manager is punished for something outside the manager’s control.',
    choices: [
      ['The company has lost what the manager has lost', 'Took a fall in one division as a loss to the company.', 'The other division’s profit has risen by the same sum.', 'key'],
      'The bonus now depends on what the manager cannot control',
      ['Transfer prices should never be changed once they are set', 'Drew too wide a rule.', 'Prices need review as markets and capacity change. The trouble is how the bonus is measured.'],
      ['A bonus should be paid on the sales of a division instead', 'Changed the measure without mending the fault.', 'Sales include transfers, so the ordered price would still decide the bonus.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'At a transfer price equal to variable cost, the buying division chooses the output that is best for the company. The supplier then receives an outside enquiry that would use its entire spare capacity at a good price. What should happen to the transfer price?',
    hints: ['What does the company give up now when a unit goes inside?'],
    working: 'With idle capacity a transfer cost the company only variable cost. If the outside order can fill the plant, each transfer pushes out an outside sale and its contribution.',
    explanation: 'It should rise to take in the contribution lost outside. Then the buyer goes on buying only if its product earns more than the outside sale.',
    choices: [
      ['It should stay, since it has led to the best output so far', 'Took a price that suited one state of capacity as right for all.', 'The cost of a transfer to the company has changed.', 'key'],
      ['It should fall, so that the buyer does not go outside', 'Protected the transfer instead of the company’s profit.', 'If the outside sale earns more, the units should go outside.'],
      'It should rise by the contribution lost on outside sales',
      ['It should rise to full cost, since the plant is now full', 'Took full capacity as a reason to charge fixed cost.', 'The fixed cost is the same. What has changed is the sale given up.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a price inside the company'),
  cardsLevel(T, 2, 'Cards: methods and aims'),
  questionLevel(T, 3, 'recognition', 'Know the methods', 10, 0.8, {
    templateIds: ['C38.name-the-method', 'C38.true-aims', 'C38.true-negotiation', 'C38.tf-methods'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Building a price', 8, 0.7, {
    templateIds: ['C38.full-cost-plus-a-mark-up', 'C38.price-for-a-return-on-capital', 'C38.adjusted-market-price', 'C38.price-that-shares-the-gain'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Which method, and why', 10, 0.7, {
    templateIds: ['C38.method-that-suits', 'C38.match-method-and-weakness', 'C38.true-methods', 'C38.aim-that-is-missed', 'C38.two-part-charge-for-a-year', 'C38.company-profit-under-dual-prices'],
    handwrittenIds: hwIds(T, 1, 4),
  }),
  questionLevel(T, 7, 'medium', 'What the managers will do', 10, 0.7, {
    templateIds: ['C38.when-the-buyer-goes-outside', 'C38.price-the-buying-manager-sets', 'C38.order-judged-at-the-transfer-price', 'C38.division-profit-at-market-price'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Transfer price', definition: 'The price charged by one division of a company to another for goods or services.' },
  { term: 'Division', definition: 'A part of a company with a manager who answers for its results.' },
  { term: 'Goal congruence', definition: 'The state in which choices that are best for a division are also best for the company.' },
  { term: 'Divisional autonomy', definition: 'The freedom of a division’s manager to make decisions for it.' },
  { term: 'Intermediate product', definition: 'A part or material that one division makes and another works on further.' },
  { term: 'Mark-up', definition: 'A percentage or sum added to cost to give a profit.' },
  { term: 'Adjusted market price', definition: 'The outside price less the costs that are saved by selling inside.' },
  { term: 'Negotiated price', definition: 'A transfer price settled between the managers of the two divisions.' },
  { term: 'Dual pricing', definition: 'Recording one transfer at two prices: a higher one for the supplier and a lower one for the buyer.' },
  { term: 'Two-part charge', definition: 'A transfer price made up of variable cost per unit and a fixed fee for the period; also called a two-part tariff.' },
  { term: 'Profit centre', definition: 'A part of a company whose manager answers for both its income and its cost.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M5',
    unitTitle: 'Transfer pricing',
    title: 'Transfer prices: methods and goal congruence',
    summary:
      'What a transfer price does to the profit of each division and of the company, prices built on variable, full and standard cost, on the market and on negotiation, dual prices and two-part charges, and how a price can lead managers towards or away from what is best for the company.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
