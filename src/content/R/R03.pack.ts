/**
 * R03 Hedging with futures: the topic pack. Long and short hedge, the result of a hedge, basis risk and the choice of a
 * contract, the ratio of least variance, number of lots, hedges by beta in full and in part, a new beta, and rolling over.
 */
import { leastVarianceRatio, lotsFor, lotsForBeta, priceAfterHedge, priceAfterRolling } from '@/engine/markets/hedging';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { goodsAndFutures } from './R03.drawing';

const T = 'R03';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Long and short hedge', oneLiner: 'Owners fear a fall and sell futures. Users fear a rise and buy them.', links: ['c2'] },
  { id: 'c2', title: 'The result of a hedge', oneLiner: 'Last spot price plus first futures price less last futures price.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Basis risk and the choice of a contract', oneLiner: 'The basis at the end is not known. Take a contract that fits closely.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Hedge ratio of least variance', oneLiner: 'Correlation × spread of the goods ÷ spread of the futures.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Number of lots', oneLiner: 'Quantity × ratio ÷ size of one lot.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Hedging a portfolio by its beta', oneLiner: 'Beta × value of the shares ÷ value of one lot, in full or in part.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Changing the beta', oneLiner: 'Buy index futures to raise it, sell them to lower it.', links: ['c6'] },
  { id: 'c8', title: 'Rolling over, cash and judgement', oneLiner: 'A long hedge out of short contracts needs cash, care and a plan.', links: ['c2', 'c3'] },
];

// ---------------------------------------------------------------- the worked figures

export const STOCK = { units: 10_000, spot: 800, futures: 812, down: [740, 746], up: [870, 878] } as const;
export const PRICES = { down: priceAfterHedge(STOCK.down[0], STOCK.futures, STOCK.down[1]), up: priceAfterHedge(STOCK.up[0], STOCK.futures, STOCK.up[1]) };
export const BEST = { ratio: leastVarianceRatio(0.9, 5, 6), lots: lotsFor(30_000, 500, leastVarianceRatio(0.9, 5, 6)) };
export const FUND = { value: 50e7, beta: 1.2, futures: 20_000, point: 50 } as const;
const LOT = FUND.futures * FUND.point;
export const LOTS = { full: lotsForBeta(FUND.value, FUND.beta, LOT), half: lotsForBeta(FUND.value, FUND.beta, LOT, 0.6), up: lotsForBeta(FUND.value, FUND.beta, LOT, 1.5) };
export const ROLLED = priceAfterRolling(740, [[812, 790], [798, 746]]);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A mill needs cotton in two months and buys futures at ₹ 7,000 per quintal. In two months it pays ₹ 7,400 in the spot market and closes the futures at ₹ 7,430. What does a quintal cost in effect?',
    hints: ['What did the bought futures bring?'],
    working: 'Futures: 7,430 − 7,000 = gain of ₹ 430. Cost: 7,400 − 430 = ₹ 6,970.',
    explanation: '₹ 6,970. The mill ends close to ₹ 7,000, although cotton got dearer.',
    choices: [
      ['₹ 7,400', 'Left out the futures.', 'They brought a gain of ₹ 430 per quintal.', 'key'],
      ['₹ 7,830', 'Added the gain.', 'A gain on bought futures lowers the cost.'],
      '₹ 6,970',
      ['₹ 7,000', 'Took the first futures price.', 'On the last day, futures and spot price were still ₹ 30 apart.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Shares worth ₹ 30 crore have a beta of 0.8. One lot of index futures is worth ₹ 6 lakh. Which trade takes away half of the market risk?',
    hints: ['Whole market risk first, then half of it.'],
    working: '0.8 × ₹ 30 crore ÷ ₹ 6 lakh = 400 lots for the whole. Half of it: 200 lots.',
    explanation: 'Sell 200 lots. The beta falls from 0.8 to 0.4.',
    choices: [
      ['Sell 400 lots', 'Covered the whole market risk.', 'Only half is to go.', 'key'],
      ['Sell 250 lots', 'Left out the beta.', 'The shares move only 0.8 times as much as the index.'],
      ['Buy 200 lots', 'Took the wrong side.', 'Bought futures add to the market risk.'],
      'Sell 200 lots',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two sides that cancel out**',
      'A **hedge** adds a second position that gains when the first one loses.',
      '- **Short hedge:** you own goods or will sell them. A fall hurts. You **sell** futures.',
      '- **Long hedge:** you need goods later. A rise hurts. You **buy** futures.',
      '- **No hedge:** purchase and sale are both fixed, or your customers bear the price. Then futures would create a risk.',
      '',
      'When the goods are sold or bought, the futures are closed on the same day. The goods go their usual way. Only the result of the futures counts.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a hedge and its result',
    md: [
      'A dealer owns 10,000 kg of copper. Today it costs ₹ 800 per kg, and futures stand at ₹ 812. The dealer sells futures for 10,000 kg. In two months the copper is sold and the futures are bought back.',
      '**Price in effect = last spot price + first futures price − last futures price.** This holds for buyers as well.',
      'Without the hedge the dealer would get ₹ 740 or ₹ 870. With it the price is about the same in both cases. The rest comes from the **basis** (futures − spot): it was ₹ 12 at the start and ₹ 6 or ₹ 8 at the end. Nobody knows this last basis in advance. This is the **basis risk**.',
    ].join('\n'),
    table: {
      caption: 'Result per kg (₹)',
      head: ['', 'Copper falls', 'Copper climbs'],
      rows: [
        ['Spot price at the end', '740', '870'],
        ['Futures at the end', '746', '878'],
        ['Result of the futures', '812 − 746 = +66', '812 − 878 = −66'],
        ['**Price in effect**', '**806**', '**804**'],
      ],
    },
  },
  { type: 'diagram', svg: goodsAndFutures, alt: 'Gain or loss against the price at the end. The line of the goods climbs, the line of the sold futures falls. Both together make a level line just above nil.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'How many lots?',
    steps: [
      { title: 'Choose the contract', md: 'Take an expiry soon **after** the day of the need, and a contract that is traded well. If there are no futures on your goods, take those with the closest tie to them. This is a **cross hedge**.' },
      { title: 'Find the ratio', md: 'If both prices do not move in step, use the **ratio of least variance**: correlation × spread of the goods ÷ spread of the futures.\nWith a correlation of 0.9 and spreads of ₹ 5 and ₹ 6: 0.9 × 5 ÷ 6 = **0.75**.' },
      { title: 'Divide by the lot', md: '30,000 kg, lots of 500 kg: 30,000 × 0.75 ÷ 500 = **45 lots**. Round to whole lots.' },
      { title: 'See what is left', md: 'The hedge takes away correlation² of the variance: 0.9² = 81%. The standard deviation falls to √(1 − 0.81) = 44% of what it was.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: shares and index futures',
    md: [
      'A fund holds shares worth ₹ 50 crore with a **beta** of 1.2. Index futures stand at 20,000, and one lot stands for ₹ 50 a point. So one lot is worth ₹ 10 lakh.',
      '**Lots = (wished beta − beta) × value of the shares ÷ value of one lot.** Minus means sell, plus means buy. The value of a lot is taken at the futures price here. Some books take the level of the index, so look at what the question says.',
      '**A test:** index and futures fall by 5%. The shares lose 1.2 × 5% = 6%, or ₹ 3 crore. 600 sold lots gain 1,000 points × ₹ 50 × 600 = ₹ 3 crore.',
      'What stays is the risk of the single companies. And if the market climbs, a full hedge takes this gain away too. That is why many funds cover only a part.',
    ].join('\n'),
    table: {
      caption: 'Lots for ₹ 50 crore',
      head: ['Aim', 'Change of beta', 'Trade'],
      rows: [
        ['No market risk: beta 0', '−1.2', 'Sell 600 lots'],
        ['Half of it: beta 0.6', '−0.6', 'Sell 300 lots'],
        ['More of it: beta 1.5', '+0.3', 'Buy 150 lots'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Rolling over, and other traps**',
      '- **Rolling over:** if the need lies far ahead, close the contract before it expires and open the next one on the same day. Copper futures sold at ₹ 812 and bought back at ₹ 790, sold again at ₹ 798 and bought back at ₹ 746, with a last spot price of ₹ 740: 740 + 22 + 52 = ₹ 814. The jump from one contract to the next is a new uncertainty.',
      '- **Cash:** losses on futures fall due every evening, while the gain on the goods comes at the end. Plan a credit line.',
      '- **Quantity:** if the harvest or the order is unsure, cover only what is nearly certain.',
      '- **Tailing:** daily sums earn or cost interest until the end. In large hedges, the number of futures is therefore made a little smaller.',
      '- **The rest of the firm:** if selling prices follow the raw material, the profit is steady already. A hedge would upset it.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why hedge at all, if it brings no gain on average?**',
      'Futures do not make a firm richer on average. They make its result steadier. This is worth something: a bank lends more readily, wages and suppliers are safe in a bad year, and the managers can care about the work and not about copper.',
      'So judge a hedge by one question: was the result close to what had been planned? The futures alone tell nothing. If they lost, the goods have most likely gained.',
      'And if a firm closes its hedge because it “feels” a rise, it has stopped hedging. It bets.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Short hedge', 'Selling futures against goods that are owned or will be sold.', 'A farmer before the harvest.', 'Thinking that “short” means a short time.'),
  card('c1', 'Long hedge', 'Buying futures for goods that are needed later.', 'A maker of cables that will buy copper.', 'Selling futures because one fears a high price.'),
  card('c1', 'When is no hedge needed?', 'If purchase and sale are fixed, or customers bear the price.', 'Bought and sold on the same morning.', 'Hedging everything that has a price.'),
  card('c2', 'Price in effect after a hedge', 'Last spot price + first futures price − last futures price.', '740 + 812 − 746 = ₹ 806.', 'Leaving out the futures.'),
  card('c2', 'Which price does a hedge fix?', 'About the futures price of the first day, not the spot price.', 'Futures at 812: 804 to 806.', 'Expecting ₹ 800.'),
  card('c2', 'The futures lost money. Was the hedge bad?', 'Look at goods and futures together. The goods have most likely gained.', '−66 on futures, +70 on copper.', 'Judging one side alone.'),
  card('c3', 'Basis risk', 'Goods and futures do not move by the same sum.', 'Another quality, place or day.', 'Calling a hedge free of risk.'),
  card('c3', 'Who gains if futures less spot shrinks?', 'An owner with sold futures. A user with bought futures loses.', 'From ₹ 12 to ₹ 6: +₹ 6 for the owner.', 'Mixing up the two sides.'),
  card('c3', 'Which expiry?', 'Soon after the day of the need.', 'Sale in mid-July: July contract.', 'A contract that expires before the need.'),
  card('c3', 'Cross hedge', 'Futures on other goods with a closely tied price.', 'Jet fuel with heating oil.', 'Choosing by name and not by correlation.'),
  card('c4', 'Ratio of least variance', 'Correlation × spread of the goods ÷ spread of the futures.', '0.9 × 5 ÷ 6 = 0.75.', 'Turning the two spreads round.'),
  card('c4', 'Effectiveness of a hedge', 'Correlation². This part of the variance goes.', '0.9² = 81%.', 'Taking the correlation itself.'),
  card('c4', 'Risk left after the best hedge', 'Spread of the goods × √(1 − correlation²).', '₹ 5 × 0.436 = ₹ 2.18.', 'Using 1 − correlation.'),
  card('c5', 'Number of lots for goods', 'Quantity × ratio ÷ units of one lot.', '30,000 × 0.75 ÷ 500 = 45.', 'Leaving out the ratio.'),
  card('c5', 'Part cover', 'Quantity × part ÷ units of one lot.', '60% of 10,000 kg in lots of 500: 12 lots.', 'Covering a harvest that is not sure.'),
  card('c6', 'Lots for a whole portfolio', 'Beta × value of the shares ÷ value of one lot. Sell.', '1.2 × 50 crore ÷ 10 lakh = 600.', 'Leaving out the beta.'),
  card('c6', 'Value of one lot of index futures', 'Futures level × rupees per point.', '20,000 × ₹ 50 = ₹ 10 lakh.', 'Using the rupees per point alone.'),
  card('c6', 'What does a hedge by beta not cover?', 'The risk of the single companies, and a beta that was estimated wrongly.', 'A fire in one factory.', 'Calling it a full cover.'),
  card('c7', 'Lots for another beta', '(Wished beta − beta) × value ÷ value of one lot.', '(1.5 − 1.2) × 50 crore ÷ 10 lakh = +150: buy.', 'Taking the wished beta for the change.'),
  card('c7', 'Beta after a trade', 'Beta ± lots × value of one lot ÷ value of the shares.', '1.2 − 300 × 10 lakh ÷ 50 crore = 0.6.', 'Multiplying the old beta.'),
  card('c8', 'Rolling over', 'Close the old contract and open the next one at the same time.', 'Results of all contracts add up.', 'Leaving days open in between.'),
  card('c8', 'Why does a sound hedge need cash?', 'Losses on futures fall due daily. The goods gain only when they are sold.', 'A long promise, hedged with short contracts.', 'Looking at values only.'),
  card('c8', 'Tailing the hedge', 'A little fewer futures, as daily sums bear interest until the end.', '98 in place of 100.', 'Taking it for a part cover.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A dealer has sold 80 tonnes of zinc to a builder at a fixed price for delivery in June. The dealer does not own the zinc yet. What fits?',
    hints: ['Which price is still open?'],
    working: 'The sale is fixed. The purchase is open, and a rise would hurt.',
    explanation: 'Buy futures for 80 tonnes and sell them when the zinc is bought: a long hedge.',
    choices: [
      ['Sell futures for 80 tonnes', 'Looked at the sale.', 'Its price is fixed. The danger lies in the purchase.', 'key'],
      'Buy futures for 80 tonnes',
      ['Do nothing, as a price is fixed', 'Saw one side only.', 'The purchase is still open.'],
      ['Buy futures for 160 tonnes, to be safe', 'Doubled the cover.', 'The second half would be a bet on dearer zinc.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A producer sold futures at ₹ 420 when the spot price was ₹ 410. At the end the spot price is ₹ 380. At which futures price does the hedge turn out best for the producer?',
    hints: ['Price in effect = 380 + 420 − last futures price.'],
    working: '380 + 420 − 378 = 422; with 384: 416; with 390: 410; with 395: 405.',
    explanation: 'At ₹ 378. The lower the futures are at the end, the more sold futures bring.',
    choices: [
      ['₹ 390, as the gap of ₹ 10 is the same as before', 'Looked for a steady basis.', 'It gives ₹ 410, just the spot price of the start.', 'key'],
      ['₹ 395, as futures should stand high', 'Took the side of a buyer.', 'The producer has to buy the futures back.'],
      ['₹ 384, as futures should stay just above the spot price', 'Took the usual state for the best one.', 'It gives ₹ 416, and one of the four gives more.'],
      '₹ 378',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Goods and futures have the same standard deviation, and their correlation is +0.8. A manager says: “I sell futures one to one, then nothing can happen.” What is right?',
    hints: ['Work out the ratio of least variance and the part that stays.'],
    working: 'Ratio: 0.8 × 1 = 0.8. One to one leaves √(1 + 1 − 1.6) = 63% of the spread, the best ratio √(1 − 0.64) = 60%.',
    explanation: 'The best ratio is 0.8, and even then 60% of the standard deviation stays.',
    choices: [
      ['The manager is right, as both spreads are equal', 'Left out the correlation.', 'Equal spreads do not mean equal moves.', 'key'],
      ['The best ratio is 0.8, and 20% of the spread stays', 'Took 1 less the correlation.', '√(1 − 0.8²) = 0.6.'],
      'The best ratio is 0.8, and 60% of the spread stays',
      ['The best ratio is 1.25, and nothing stays', 'Divided by the correlation.', 'A loose tie calls for fewer futures.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A fund of ₹ 40 crore has a beta of 0.9. The manager sold 900 lots of index futures worth ₹ 5 lakh each and calls it a full hedge. What is it really?',
    hints: ['How many lots would bring the beta to nil?'],
    working: '900 × 5 lakh = ₹ 45 crore. 45 ÷ 40 = 1.125. 0.9 − 1.125 = −0.225.',
    explanation: 'Full cover needs 0.9 × 40 crore ÷ 5 lakh = 720 lots. With 900 the fund loses if the market climbs.',
    choices: [
      ['A full hedge with a beta of nil', 'Trusted the word of the manager.', '720 lots would be enough for that.', 'key'],
      ['A part cover with a beta of 0.225', 'Lost the sign.', 'More was sold than the shares can offset.'],
      ['A beta of 0.9, as the shares are the same', 'Left out the futures.', 'They move with the index as well.'],
      'A bet on a falling market with a beta of −0.225',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A firm sold copper futures at ₹ 700, rolled them over at ₹ 730 (bought back) and ₹ 736 (sold again), and closed them at ₹ 690. It sold the copper at ₹ 685. What did it get per kg in effect?',
    hints: ['Two contracts, two results.'],
    working: '700 − 730 = −30. 736 − 690 = +46. 685 − 30 + 46 = ₹ 701.',
    explanation: '₹ 701. The first contract lost, the second one gained.',
    choices: [
      ['₹ 695', 'Took 700 less 690 only.', 'The step from ₹ 730 to ₹ 736 is missing: the new contract was sold ₹ 6 higher.', 'key'],
      ['₹ 731', 'Left out the first contract.', 'Its loss of ₹ 30 belongs to the hedge.'],
      '₹ 701',
      ['₹ 669', 'Took both results the wrong way round.', 'Sold futures gain if the price falls.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: two sides that cancel out'),
  cardsLevel(T, 2, 'Cards: hedges, ratios, lots'),
  questionLevel(T, 3, 'recognition', 'Which side, which risk', 10, 0.8, { templateIds: ['R03.which-side-to-take', 'R03.match-the-term', 'R03.true-of-the-basis-risk'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['R03.price-after-the-hedge', 'R03.lots-for-the-whole-quantity', 'R03.ratio-of-least-variance'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Lots for goods and shares', 8, 0.7, { templateIds: ['R03.lots-with-the-best-ratio', 'R03.lots-for-a-whole-portfolio', 'R03.lots-for-a-part-cover'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'What a hedge does', 10, 0.7, { templateIds: ['R03.tf-what-a-hedge-does', 'R03.three-statements-on-beta', 'R03.which-contract-to-choose'] }),
  questionLevel(T, 7, 'medium', 'Results and what is left', 8, 0.7, { templateIds: ['R03.result-of-goods-and-futures', 'R03.how-much-of-the-variance-goes'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Another beta, rolling over, judgement', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Hedge', definition: 'A second position that gains when the first one loses.' },
  { term: 'Short hedge', definition: 'Selling futures to protect something that is owned or will be sold.' },
  { term: 'Long hedge', definition: 'Buying futures to protect the price of something that is needed later.' },
  { term: 'Price in effect', definition: 'What was paid or received after counting the result of the futures.' },
  { term: 'Basis risk', definition: 'The danger that goods and futures do not move by the same sum.' },
  { term: 'Cross hedge', definition: 'A hedge with futures on other goods whose price moves closely with that of the goods to be covered.' },
  { term: 'Hedge ratio', definition: 'Units of futures per unit of the goods.' },
  { term: 'Ratio of least variance', definition: 'The hedge ratio that makes the result vary least: correlation × spread of the goods ÷ spread of the futures.' },
  { term: 'Effectiveness of a hedge', definition: 'The part of the variance that the hedge takes away. For the best ratio, it is the correlation squared.' },
  { term: 'Hedge by beta', definition: 'Selling index futures worth beta times the value of the shares.' },
  { term: 'Part cover', definition: 'A hedge of only some of the quantity or of the market risk.' },
  { term: 'Rolling over', definition: 'Closing a contract before it expires and opening a later one at the same time.' },
  { term: 'Tailing the hedge', definition: 'Taking slightly fewer futures, because gains and losses are settled daily and bear interest.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M13',
    unitTitle: 'Financial derivatives for risk management',
    title: 'Hedging with futures',
    summary: 'Long and short hedges and their results worked through, basis risk and the choice of a contract, cross hedges, the hedge ratio of least variance, the number of lots, hedging a portfolio by its beta in full and in part, raising and lowering the beta, and rolling over.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
