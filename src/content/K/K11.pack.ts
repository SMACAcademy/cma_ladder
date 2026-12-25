/**
 * K11 Shut down, sell or process further, and product mix: the topic pack. What a line really earns, links between
 * products, a season against closing for good, further processing, whole joint batches, and mixes with duties.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'K11';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a line really earns', oneLiner: 'Its contribution less the fixed cost that would end with it. Shares of general cost stay out.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Links between products', oneLiner: 'Giving up one product may lower the sales of a second and raise those of a third.', links: ['c1', 'c8'] },
  { id: 'c3', title: 'Closed for a season, or for good', oneLiner: 'A season saves less but keeps the good months. Closing for good brings single sums and ends everything.', links: ['c4', 'c8'] },
  { id: 'c4', title: 'The shut-down point', oneLiner: 'The price, volume or length of slump at which closing costs as much as working on.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Sell now or process further', oneLiner: 'Compare the rise in sales with the further cost. Watch loss of weight and short finishing hours.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Decisions on a whole joint batch', oneLiner: 'A further batch brings all its products, wanted or not. Judge them together.', links: ['c5'] },
  { id: 'c7', title: 'The best mix with promises and sets', oneLiner: 'Set promises aside, join what is sold together, then rank by the scarce resource.', links: ['c5', 'c2'] },
  { id: 'c8', title: 'Where the answer turns, and the people', oneLiner: 'Say how far a figure may move, and name what the figures leave out.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked examples

/** Uphaar Crafts: masks show a loss. Contribution a year, own fixed cost of masks and frames, and the links. */
export const CRAFTS = { lamps: 480_000, masks: 96_000, mats: 320_000, masksOwn: 70_000, share: 50_000, rent: 30_000, frames: 150_000, framesOwn: 90_000 };
export const LAMPS_LOST = 0.05 * CRAFTS.lamps;
export const MATS_WON = 0.1 * CRAFTS.mats;
export const LINE_EARNS = CRAFTS.masks - CRAFTS.masksOwn;
export const CLOSE = -LINE_EARNS - LAMPS_LOST + MATS_WON;
export const LET = CLOSE + CRAFTS.rent;
export const FRAMES = CLOSE + CRAFTS.frames - CRAFTS.framesOwn;
/** First check: lamps lose 10% in place of 5%. */
export const FRAMES_10 = FRAMES - LAMPS_LOST;

/** Himkan Kulfi: seven good months and five slack ones. */
export const KULFI = { good: 40_000, slack: 6000, fixedAll: 270_000, fixedSeason: 210_000, restart: 20_000, saleNow: 196_000, leave: 60_000, saleLater: 70_000, years: 3 };
export const ALL_YEAR = 7 * KULFI.good + 5 * KULFI.slack - KULFI.fixedAll;
export const SEASON = 7 * KULFI.good - KULFI.fixedSeason - KULFI.restart;
export const SEASON_TOTAL = KULFI.years * SEASON + KULFI.saleLater;
export const FOR_GOOD = KULFI.saleNow - KULFI.leave;
export const MONTH_MAY_FALL = (SEASON_TOTAL - FOR_GOOD) / (7 * KULFI.years);

const n = (x: number) => (x < 0 ? `−${r(-x)}` : r(x)).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A survey now shows that lamps would lose 10% of their contribution of ₹ 4,80,000 without masks, and not 5%. The other figures stay. What is best for Uphaar Crafts, compared with keeping the masks?',
    hints: ['By how much do all three proposals get worse?'],
    working: 'A further ₹ 24,000 is lost in each proposal. Close: −₹ 42,000. Let: −₹ 12,000. Frames: ₹ 42,000 − ₹ 24,000 = ₹ 18,000.',
    explanation: 'Frames, for a gain of ₹ 18,000. Letting the floor is now worse than keeping the masks.',
    choices: [
      ['Let the floor, for a gain of ₹ 12,000', 'Kept the old figure for letting.', 'It has fallen to a loss of ₹ 12,000.'],
      ['Make frames, for a gain of ₹ 42,000', 'Left the frames as they were.', 'The lamps are lost without masks, whatever takes their place.', 'key'],
      'Make frames, for a gain of ₹ 18,000',
      ['Keep the masks, as no proposal gains', 'Took the further loss twice.', 'Frames still gain ₹ 18,000.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Each batch of a joint process gives 100 kg of A and 50 kg of B at a variable cost of ₹ 9,000. A new buyer offers ₹ 84 a kg for 200 kg more of A. B sells at ₹ 40 a kg, but that market is full, and further B would fetch only ₹ 10. What would the order do to profit?',
    hints: ['How many batches must be run? What do they bring in all?'],
    working: 'Two batches cost ₹ 18,000. A: 200 × ₹ 84 = ₹ 16,800. B: 100 × ₹ 10 = ₹ 1,000. In all ₹ 17,800.',
    explanation: 'Profit falls by ₹ 200. The order must bear both batches, less the little that B brings.',
    choices: [
      ['Profit rises by ₹ 2,800', 'Took ₹ 40 for the further B.', 'That market is full.', 'key'],
      ['Profit rises by ₹ 4,800', 'Charged A with two-thirds of the batches, by weight.', 'The batches are run for this order alone.'],
      ['Profit falls by ₹ 1,200', 'Left out B.', 'It still brings ₹ 1,000.'],
      'Profit falls by ₹ 200',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**“It makes a loss. Close it.”**',
      'A report shows a loss for one product, one shop or one season, and closing it sounds like common sense. Three questions come first:',
      '- What does it bring **after the cost that would really end**?',
      '- **What else changes** if it goes? Other products, the floor, the workers, the good months of next year.',
      '- **What would take its place?** The best use of the space may be a third one.',
      '',
      'You know shut-down points, joint products and limiting factors from earlier papers. Here they meet: products are linked, more than two proposals are open, and some hours or acres are promised already.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the masks of Uphaar Crafts',
    md: [
      `The firm makes lamps, masks and mats. In the books the masks lose ${r(CRAFTS.masksOwn + CRAFTS.share - CRAFTS.masks)}: contribution ${r(CRAFTS.masks)}, own fixed cost ${r(CRAFTS.masksOwn)}, and a share of general cost of ${r(CRAFTS.share)}.`,
      '',
      `General cost goes on. So the masks really earn ${r(CRAFTS.masks)} − ${r(CRAFTS.masksOwn)} = **${r(LINE_EARNS)}** a year.`,
      '',
      `Lamps bring ${r(CRAFTS.lamps)}, and 5% of this would go, as some buyers take lamps only with masks. Mats bring ${r(CRAFTS.mats)} and would gain 10%. There are three proposals:`,
      '- **A:** give up the masks and leave the floor empty',
      `- **B:** give them up and let the floor for ${r(CRAFTS.rent)}`,
      `- **C:** make picture frames there, with a contribution of ${r(CRAFTS.frames)} and own fixed cost of ${r(CRAFTS.framesOwn)}`,
      '',
      `**C is best**, ${r(FRAMES)} above today. Look at A: without a use for the floor, giving up the “loss-maker” would lower the profit.`,
      '',
      `**How safe is C?** It is ahead of B by ${r(FRAMES - LET)}. If the frames bring less than ${r(CRAFTS.frames - (FRAMES - LET))}, a fall of 20%, letting the floor is better.`,
    ].join('\n'),
    table: {
      caption: 'Change in yearly profit, compared with keeping the masks (₹)',
      head: ['Effect on profit', 'A: empty', 'B: let', 'C: frames'],
      rows: [
        ['Masks given up', n(-LINE_EARNS), n(-LINE_EARNS), n(-LINE_EARNS)],
        ['Lamps, 5% less', n(-LAMPS_LOST), n(-LAMPS_LOST), n(-LAMPS_LOST)],
        ['Mats, 10% more', n(MATS_WON), n(MATS_WON), n(MATS_WON)],
        ['New use of the floor', '0', n(CRAFTS.rent), n(CRAFTS.frames - CRAFTS.framesOwn)],
        ['**Change**', `**${n(CLOSE)}**`, `**${n(LET)}**`, `**${n(FRAMES)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: all year, for the season, or never again',
    md: [
      `Himkan Kulfi earns a contribution of ${r(KULFI.good)} in each of 7 good months and ${r(KULFI.slack)} in each of 5 slack ones. Fixed cost is ${r(KULFI.fixedAll)} a year. If the works closes in the slack months it is ${r(KULFI.fixedSeason)}, and starting again costs ${r(KULFI.restart)}. The owner will retire in ${KULFI.years} years. The plant would then bring ${r(KULFI.saleLater)}. Today it would bring ${r(KULFI.saleNow)}, but the workers would have to be paid ${r(KULFI.leave)} for leaving. At the end of ${KULFI.years} years nothing is due to them. Interest is left out.`,
      '',
      `- **Open all year:** ${r(ALL_YEAR)} a year.`,
      `- **Closed in the slack months:** 7 × ${r(KULFI.good)} − ${r(KULFI.fixedSeason)} − ${r(KULFI.restart)} = ${r(SEASON)} a year. This is the better way to run it.`,
      `- Over ${KULFI.years} years, with the plant sold at the end: ${KULFI.years} × ${r(SEASON)} + ${r(KULFI.saleLater)} = **${r(SEASON_TOTAL)}**.`,
      `- **Closed for good today:** ${r(KULFI.saleNow)} − ${r(KULFI.leave)} = **${r(FOR_GOOD)}**.`,
      '',
      `Work the seasons. The lead is ${r(SEASON_TOTAL - FOR_GOOD)}, spread over 21 good months: ${r(MONTH_MAY_FALL)} a month. If a good month brought 10% less than expected, the two would be equal. That is not much, so the forecast for the summer needs care. Interest would also make the lead smaller, because the sale today brings its money at once.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Joint products and mixes: which question, which rule',
      head: ['Question', 'Rule', 'Trap'],
      rows: [
        ['Finish a product or sell it now?', 'Rise in sales against further cost', 'Joint cost, and weight that is lost'],
        ['Too few finishing hours?', 'Rank by gain for each finishing hour', 'Ranking by gain for each kg'],
        ['One more batch?', 'All its products at what they will really fetch, against the cost of the batch', 'Usual price in a full market'],
        ['Order for one product?', 'Whole batch, less income from the others, plus removal', 'Sharing the batch by weight'],
        ['Promised quantities?', 'Set them aside first, then rank', 'Filling promises from what is left'],
        ['Goods sold in sets?', 'Contribution and hours of the set', 'Ranking the pieces'],
        ['Land or machines of two kinds?', 'Put what can go anywhere on the poorer kind', 'Using the better kind for it'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a “loss-maker” so often earn something?**',
      'General cost is shared out by a rule, such as floor area or sales. The rule decides which product shows a loss. If the product goes, its share moves to the others, and one of them may show a loss next. A firm that closes line after line on such figures can close itself.',
      'So look at the contribution less the cost that ends. This is also called the **segment margin**, or the contribution to general cost.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why must a report go beyond the figures?**',
      'A closure changes lives in a town, and the firm’s name with them. Workers with rare skills leave and do not come back. Buyers find other sellers. The law may ask for notice, pay on leaving or leave from the government. State the figure, say how sure it is, and then name these points one by one, tied to the firm in the case.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Segment margin', 'Contribution of a line or department less the fixed cost that would end with it.', '₹ 96,000 − ₹ 70,000 = ₹ 26,000.', 'Taking off a share of general cost as well.'),
  card('c1', 'What a new line on the same floor must earn', 'Segment margin of the old line + own cost of the new one + yearly part of the fitting.', '₹ 41,000 + ₹ 20,000 + ₹ 5,000 = ₹ 66,000.', 'Asking only that the new line covers its own cost.'),
  card('c2', 'Products bought together, and products that replace each other', 'Without one, sales of the first kind fall and sales of the second kind rise.', 'No masks: fewer lamps, more mats.', 'Looking at each product by itself.'),
  card('c2', 'How to value a change in the sales of another product', 'Change in sales × its contribution, not its price.', '5% of ₹ 4,80,000 contribution = ₹ 24,000.', 'Using the sales value.'),
  card('c3', 'Cost of a works closed for the season', 'What goes on, such as a manager, guards and licences, and the cost of starting again.', 'Guards ₹ 8,000 a month, restart ₹ 51,000.', 'Taking all fixed cost as saved.'),
  card('c3', 'Closing for good: single sums', 'Sale of plant and stock comes in. Pay on leaving and the charge for ending contracts go out.', '₹ 1,96,000 − ₹ 60,000.', 'Using book value for the plant.'),
  card('c3', 'Season or for good: how to compare', 'Yearly result of the season × years left + sale of plant at the end, against the net sum today.', '3 × ₹ 50,000 + ₹ 70,000 against ₹ 1,36,000.', 'Comparing one year with a sum that comes once.'),
  card('c4', 'Shut-down price', 'Variable cost + (fixed cost saved − cost of closing and starting again) ÷ units.', '₹ 86 + ₹ 49,000 ÷ 7,000 = ₹ 93.', 'Adding the cost of closing.'),
  card('c4', 'Length of slump at which closing pays', 'Cost of closing and starting again ÷ net saving in a closed month.', '₹ 85,000 ÷ ₹ 5,000 = 17 months.', 'Forgetting the contribution lost or the guards.'),
  card('c4', 'Closing in some quarters', 'Compare whole plans. Quarters that follow each other need one start, so a fair quarter between two poor ones may be closed too.', 'Close April to December: one start in place of two.', 'Closing every quarter that looks poor.'),
  card('c5', 'Further processing with loss of weight', 'Finished weight × new price against raw weight × (price now + further cost).', '750 × ₹ 56 against 1,000 × ₹ 46.', 'Using one weight on both sides.'),
  card('c5', 'Finishing hours are short', 'Gain on a kg ÷ hours for a kg. Finish in this order, and sell the rest as it is.', '₹ 48 for 4 hours loses to ₹ 15 for 1 hour.', 'Ranking by finished price or gain on a kg.'),
  card('c6', 'One more joint batch', 'Sum of what all products will really fetch, after further cost, less the variable cost of the batch.', 'A ₹ 12,400 + B ₹ 10,500 − ₹ 27,000 = −₹ 4,100.', 'Using the usual price for a product whose market is full.'),
  card('c6', 'Lowest price for an order of one joint product', '(Cost of the batches − income from the other products + cost of removing the rest) ÷ kg ordered + further cost.', '₹ 22,400 ÷ 400 + ₹ 8 = ₹ 64.', 'Charging the order with a share by weight.'),
  card('c7', 'Mix with promised quantities', 'Set the promises aside. Give the rest to the best product for each unit of the scarce resource.', '20 acres each first, free land to the best crop.', 'Forgetting that a crop may not grow on every kind of land.'),
  card('c7', 'Goods sold in sets', 'Add up hours and contribution of the whole set and rank the set.', 'Table + 6 chairs: ₹ 1,040 for 13 hours = ₹ 80.', 'Dropping a piece because it earns little by itself.'),
  card('c8', 'Loss of other sales that a closure can bear', 'Gain from the closure ÷ contribution of the other products.', '₹ 1,30,000 ÷ ₹ 5,00,000 = 26%.', 'Dividing by sales.'),
  card('c8', 'Points beyond the figures in a closure', 'Workers’ skills and livelihood, notice and pay under the law, customers who leave, the name of the firm, a slump shorter than expected.', 'Trained kulfi makers may not come back in March.', 'Listing points that do not fit the firm in the case.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A stationer’s three counters have these figures a year. Pens: contribution ₹ 50,000, own fixed cost ₹ 20,000. Toys: ₹ 45,000 and ₹ 48,000. Maps: ₹ 18,000 and ₹ 12,000. General cost of ₹ 60,000 is shared equally. Counters do not affect each other. Which should be given up?',
    hints: ['Take off only the cost that ends with each counter.'],
    working: 'Pens: ₹ 30,000. Toys: −₹ 3,000. Maps: ₹ 6,000.',
    explanation: 'Toys alone. Maps show a loss after their share of ₹ 20,000, but they bring ₹ 6,000 towards it.',
    choices: [
      'Toys alone',
      ['Maps alone', 'Picked the smallest contribution.', 'Maps bring ₹ 6,000 more than the cost that ends with them.'],
      ['Toys and maps', 'Took off the share of general cost.', 'The ₹ 60,000 goes on with one counter, two or three.', 'key'],
      ['None of them', 'Looked at contribution only.', 'The toys do not cover the ₹ 48,000 that would end with them.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Closing a works saves ₹ 12,000 a month, after the contribution lost. To close and start again costs ₹ 66,000. The slump is expected to last between 4 and 8 months. What should the report say?',
    hints: ['After how many months is the ₹ 66,000 earned back?'],
    working: '₹ 66,000 ÷ ₹ 12,000 = 5.5 months. Four months: ₹ 48,000 − ₹ 66,000 = −₹ 18,000. Eight months: ₹ 96,000 − ₹ 66,000 = ₹ 30,000.',
    explanation: 'It hangs on the length of the slump: closing pays only after five and a half months.',
    choices: [
      ['Close, as ₹ 12,000 is saved in each month', 'Left out the cost of closing and starting again.', 'It must be earned back first.', 'key'],
      ['Close, as the middle of the range is 6 months', 'Hid the range behind one figure.', 'At 6 months the gain is only ₹ 6,000, and at 4 months the firm loses ₹ 18,000.'],
      'It turns at 5.5 months, inside the expected range',
      ['Work on, as the slump may be over in 4 months', 'Looked at one end of the range.', 'If it lasts 8 months, working on costs ₹ 30,000 more.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A dairy gets 500 litres of skimmed milk as a joint product. It sells at ₹ 24 a litre. Made into curd, it brings ₹ 40 a kg, and 1 litre gives 0.9 kg. Making curd costs ₹ 8 a litre in material and power, and a cook would be engaged for ₹ 1,500 in all. What does making curd do to profit?',
    hints: ['Set what comes in from the curd against everything that is given up or paid.'],
    working: 'Curd: 450 × ₹ 40 = ₹ 18,000. Given up: 500 × ₹ 24 = ₹ 12,000. Paid: 500 × ₹ 8 + ₹ 1,500 = ₹ 5,500. ₹ 18,000 − ₹ 17,500 = ₹ 500.',
    explanation: 'It rises by ₹ 500. The cook’s pay is a fixed sum, but it comes only with the curd.',
    choices: [
      ['It rises by ₹ 2,500', 'Left out the loss of weight.', '500 litres give only 450 kg.', 'key'],
      ['It rises by ₹ 2,000', 'Left out the pay of the cook.', 'The cook is engaged for the curd alone.'],
      'It rises by ₹ 500',
      ['It falls by ₹ 500', 'Took a gain for a loss.', 'The curd brings ₹ 18,000 and costs ₹ 17,500 in all.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A press has 600 hours. Diaries earn ₹ 30 an hour, with 300 hours needed to meet the demand. Calendars earn ₹ 45 an hour, with 400 hours needed. Posters earn ₹ 20 an hour, and 100 hours of posters are promised to a school. What do the promised posters cost the press?',
    hints: ['What would be done with the 100 hours without the promise?'],
    working: 'Without the promise: 400 hours of calendars and 200 of diaries. With it: 400 of calendars, 100 of diaries, 100 of posters. 100 × (₹ 30 − ₹ 20) = ₹ 1,000.',
    explanation: '₹ 1,000. The posters take hours from diaries, the weaker of the two better products.',
    choices: [
      ['₹ 2,500', 'Took the hours from calendars.', 'The press gives up the hours that earn least, which are those of diaries.', 'key'],
      '₹ 1,000',
      ['₹ 3,000', 'Took all that the diaries would have earned.', 'The posters earn ₹ 20 an hour in the same time.'],
      ['Nothing, as posters earn a contribution', 'Looked at the posters by themselves.', 'The hours would have earned more on diaries.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Closing a workshop for good would bring ₹ 4,00,000 at once and save a loss of ₹ 50,000 a year. The plan forgets that the workshop repairs the firm’s own machines. Outside repairs would cost ₹ 1,40,000 a year. For how many years does closing still leave the firm better off?',
    hints: ['What does the firm lose or gain in each year after the closure?'],
    working: 'Each year: ₹ 50,000 saved − ₹ 1,40,000 for repairs = −₹ 90,000. ₹ 4,00,000 ÷ ₹ 90,000 = 4.44.',
    explanation: 'For 4 years. From the fifth year on, the money from the sale has been used up by dearer repairs.',
    choices: [
      ['For all years, as a loss is saved each year', 'Left out the repairs.', 'They cost more than the loss that is saved.', 'key'],
      ['For 2 years', 'Divided by the repairs and left out the loss saved.', 'The yearly gap is ₹ 90,000, and not ₹ 1,40,000.'],
      ['For 8 years', 'Divided by the loss that is saved.', 'Set the saving against the repairs first.'],
      'For 4 years',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: it makes a loss, so close it?'),
  cardsLevel(T, 2, 'Cards: closing, finishing and choosing a mix'),
  questionLevel(T, 3, 'recognition', 'What closing saves', 10, 0.8, {
    templateIds: ['K11.saved-by-which-closure', 'K11.true-closing', 'K11.true-further-and-mix', 'K11.tf-closing', 'K11.effect-of-dropping-a-line'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Closing: price, months and what comes next', 8, 0.7, {
    templateIds: ['K11.price-below-which-closing-is-cheaper', 'K11.months-after-which-closing-pays', 'K11.what-a-new-line-must-earn', 'K11.lost-sales-that-undo-a-closure'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Joint products and sets', 10, 0.7, {
    templateIds: ['K11.further-processing-with-loss-of-weight', 'K11.lowest-price-for-the-finished-product', 'K11.one-more-joint-batch', 'K11.goods-sold-in-sets'],
    handwrittenIds: hwIds(T, 3, 4),
  }),
  questionLevel(T, 7, 'medium', 'Reports to correct', 10, 0.7, {
    templateIds: ['K11.report-to-correct', 'K11.lost-sales-that-undo-a-closure', 'K11.what-a-new-line-must-earn', 'K11.dropping-one-of-three-linked-products'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Shut-down point', definition: 'The price or volume at which closing for a time costs as much as working on.' },
  { term: 'Segment margin', definition: 'Contribution of a line or department less the fixed cost that would end with it.' },
  { term: 'Shut-down cost', definition: 'Cost that a closed works still bears, and the cost of closing and starting again.' },
  { term: 'Discontinuance', definition: 'Giving up a product, department or works for good.' },
  { term: 'Complementary products', definition: 'Products that are bought together, so that losing one hurts the other.' },
  { term: 'Substitute products', definition: 'Products that serve the same need, so that losing one helps the other.' },
  { term: 'Joint products', definition: 'Products that come out of one process together, up to the split-off point.' },
  { term: 'Split-off point', definition: 'The point at which joint products can first be told apart and sold.' },
  { term: 'Further processing', definition: 'Work on a joint product after the split-off point to sell it at a higher price.' },
  { term: 'Joint cost', definition: 'Cost of the common process before the split-off point.' },
  { term: 'Product mix', definition: 'The quantities of each product that a firm plans to make and sell.' },
  { term: 'Displacement cost', definition: 'Contribution lost on the better product when a promised one takes its hours.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P16',
    unitId: 'P16-M3',
    unitTitle: 'Decision making techniques',
    title: 'Shut down, sell or process further, and product mix',
    summary:
      'What a loss-making line really earns, products that help or replace each other, closing for a season against closing for good, the shut-down point, further processing with loss of weight and short hours, decisions on whole joint batches, mixes with promises and sets, and how sure the advice is.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
