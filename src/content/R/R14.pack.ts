/**
 * R14 Cross rates and arbitrage in the spot market: the topic pack. A rate through a third currency by multiplying and by
 * dividing, two-point and three-point arbitrage, spreads and charges, and what arbitrage does to the rates.
 */
import { crossProduct, crossQuotient, viaDirect, viaThird } from '@/engine/markets/crossRates';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { triangle } from './R14.drawing';

const T = 'R14';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'One price through a third currency', oneLiner: 'Two rates that share a currency give a third rate: the cross rate.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Multiplying two quotations', oneLiner: 'The shared currency is once base and once price: bid × bid, ask × ask.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Dividing two quotations', oneLiner: 'The shared currency is the base both times: bid ÷ ask, ask ÷ bid.', links: ['c1', 'c2'] },
  { id: 'c4', title: 'Two-point arbitrage', oneLiner: 'Buy at the lower ask, sell at once at the higher bid.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'Three-point arbitrage', oneLiner: 'A round through three currencies when direct rate and cross rate do not fit.', links: ['c2', 'c4'] },
  { id: 'c6', title: 'Spreads and charges', oneLiner: 'A gap is worth something only if it is wider than all that the deals cost.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'What arbitrage does to the rates', oneLiner: 'Buyers push the cheap rate up, sellers push the dear one down, until the gap is gone.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

export const RUPEES_USD = { bid: 92, ask: 92.1 };
export const USD_GBP = { bid: 1.32, ask: 1.3215 };
export const RUPEES_GBP = { bid: 122, ask: 122.15 };
export const SGD_USD = { bid: 1.29, ask: 1.2925 };
export const CROSS = crossProduct(RUPEES_USD, USD_GBP);
export const SINGAPORE = crossQuotient(RUPEES_USD, SGD_USD);
export const MONEY = 50_00_000;
const round = { qPerV: RUPEES_USD, vPerB: USD_GBP, qPerB: RUPEES_GBP };
export const ENDS = { third: MONEY * viaThird(round), direct: MONEY * viaDirect(round) };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A bank quotes ₹ per US $: bid 90.0000, ask 90.2000, and CHF per US $: bid 0.8000, ask 0.8020. An exporter has Swiss francs to sell. What does the exporter get for one franc?',
    conventions: ['The quotations give the rupees and the Swiss francs for one US dollar. Bid and ask are the rates of the bank. Round to four decimal places.'],
    hints: ['The francs buy dollars first. At which rate does the bank sell dollars?'],
    working: 'One franc buys 1 ÷ 0.8020 dollars. Each dollar is sold at 90.00: 90.00 ÷ 0.8020 = 112.2195.',
    explanation: '₹ 112.2195. When dividing, bid and ask are crossed: the bid of the first over the ask of the second.',
    choices: [
      ['₹ 112.5000', 'Divided bid by bid.', 'The bank sells dollars for francs at 0.8020, and not at 0.8000.', 'key'],
      ['₹ 112.7500', 'Worked out the ask.', '90.20 ÷ 0.8000 is what a buyer of francs pays.'],
      '₹ 112.2195',
      ['₹ 72.0000', 'Multiplied the rates.', 'Both are prices of one US dollar.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Through the dollar, a euro is quoted at ₹ per €: bid 104.10, ask 104.30. A bank quotes it directly at bid 103.70, ask 103.90. How does a dealer gain?',
    conventions: ['The quotations give the rupees for one euro. Bid and ask are the rates of the banks. There are no other charges.'],
    hints: ['Where is the euro cheap?'],
    working: 'Directly a euro costs 103.90. Through the dollar it brings 104.10.',
    explanation: 'Rupees into euros directly, these into dollars, these into rupees: ₹ 0.20 for each euro. The two quotations do not overlap, so there is a gain.',
    choices: [
      ['Rupees into dollars, these into euros, these into rupees', 'Turned the direction round.', 'This buys euros at 104.30 and sells them at 103.70.', 'key'],
      'Rupees into euros, these into dollars, these into rupees',
      ['In both directions, as the gap is wider than the spreads', 'Expected two gains.', 'Buying dear and selling cheap loses.'],
      ['In neither direction, as each bank has a spread of ₹ 0.20', 'Expected the spreads to swallow the gap.', 'The spreads are in the figures already, and ₹ 0.20 is left.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A price that nobody quotes**',
      'Many pairs of currencies are seldom traded directly. A bank in Chennai that is asked for Singapore dollars looks up two other rates: rupees for a US dollar, and Singapore dollars for a US dollar. From both it works out a **cross rate**.',
      '',
      '**Multiply or divide?** Look at the currency that stands in both rates.',
      '- It is once the base and once the price, as in ₹ per US $ and US $ per £: **multiply**. The dollar drops out.',
      '- It is the base both times, as in ₹ per US $ and S $ per US $: **divide** the rate with rupees by the other one.',
      '',
      '**Which sides?** A customer deals twice and meets the worse side each time.',
      '- Multiplying: **bid × bid** and **ask × ask**. Who sells pounds sells dollars too.',
      '- Dividing: **bid ÷ ask** and **ask ÷ bid**. Who sells Singapore dollars must first **buy** US dollars.',
      '',
      'The spread of a cross quotation is about as wide as both spreads together. So a direct quotation is mostly better, unless it is out of line.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two cross quotations',
    md: [
      'The table shows three quotations of the same moment.',
      '',
      '**1. Pounds through the dollar.** Bid 92.0000 × 1.3200 = **121.4400**. Ask 92.1000 × 1.3215 = **121.7102**.',
      '**2. Singapore dollars through the US dollar.** Bid 92.0000 ÷ 1.2925 = **71.1799**. Ask 92.1000 ÷ 1.2900 = **71.3953**.',
      '**3. Check.** The bid is below the ask both times. If bid and ask come out the wrong way round, or nearly equal, the sides have been mixed up.',
      '**4. An importer pays £ 1,00,000.** Directly at 122.1500: ₹ 1,22,15,000. Through the dollar: 1,00,000 × 1.3215 × 92.1000 = ₹ 1,21,71,015. Today the way through the dollar saves **₹ 43,985**, so the direct quotation must be out of line.',
    ].join('\n'),
    table: {
      caption: 'Quotations of three banks at one moment',
      head: ['Quotation', 'Bid', 'Ask'],
      rows: [
        ['₹ per US $', '92.0000', '92.1000'],
        ['US $ per £', '1.3200', '1.3215'],
        ['S $ per US $', '1.2900', '1.2925'],
        ['₹ per £, directly', '122.0000', '122.1500'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Arbitrage in five steps',
    steps: [
      { title: 'Bring both prices into one form', md: 'Rupees for one unit of the same currency, each with bid and ask. A quotation the other way round is turned first, a pair of quotations becomes a cross quotation.' },
      { title: 'Compare the ask of one with the bid of the other', md: 'If the two quotations **overlap**, stop: there is no gain. If one lies wholly above the other, there is one.' },
      { title: 'Buy cheap, sell dear', md: '**Two-point:** buy at the place with the lower ask, sell at the place with the higher bid. **Three-point:** if the cross ask is below the direct bid, buy through the third currency and sell directly. If the direct ask is below the cross bid, buy directly and sell through the third currency.' },
      { title: 'Follow the money', md: 'Write down each step with its sum. The round ends in the currency in which it began. Gain = end − start.' },
      { title: 'Take off the charges', md: 'Fixed charges: gain − all charges, or charges ÷ gain on one unit = **smallest sum** that pays. Then decide.' },
    ],
  },
  { type: 'diagram', svg: triangle, alt: 'A triangle of three currencies. Rupees are divided by the ask of 92.1000 and become US dollars. These are divided by the ask of 1.3215 and become pounds. These are multiplied by the direct bid of 122.0000 and become rupees again. ₹ 50,00,000 comes back as ₹ 50,11,907.' },
  {
    type: 'example',
    title: 'Worked example: a round with ₹ 50,00,000',
    md: [
      'Through the dollar, a pound costs ₹ 121.7102. Directly, it brings ₹ 122.0000. The quotations do not overlap, so a dealer buys through the dollar and sells directly.',
      '',
      '**Step 1.** ₹ 50,00,000 ÷ 92.1000 = US $ 54,288.82',
      '**Step 2.** US $ 54,288.82 ÷ 1.3215 = £ 41,081.21',
      '**Step 3.** Sold at 122.0000. In one go: 50,00,000 ÷ 92.1000 ÷ 1.3215 × 122.0000 = ₹ 50,11,907',
      '**Gain:** ₹ 11,907, or 0.24%.',
      '',
      '**The other way round** buys pounds at 122.1500 and sells them through the dollar at 121.4400. ₹ 50,00,000 comes back as ₹ 49,70,937: a loss.',
      '**With charges** of ₹ 2,000 for each of the three deals, ₹ 5,907 is left. A round with less than about ₹ 25,20,000 would lose.',
      '**What follows?** Dealers buy dollars with rupees and pounds with dollars, and both become dearer. They sell pounds for rupees, and the direct rate falls. After a few seconds the quotations overlap again.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does it matter to a firm that is no arbitrageur?**',
      'Because others do this work for it. An importer in Pune does not have to compare London, Dubai and Singapore each morning. If one of them quoted the pound too cheaply, dealers would have bought there until the rate was in line. So a firm can ask two or three banks and be fairly sure that no far better rate hides elsewhere.',
      'It also shows what a gap means. A rate that looks much better than all others is seldom a gift. Perhaps the quotation is old, the sum is limited, the other side may not pay, or money cannot be moved freely between the two places.',
      'And it tells a firm when to ask. For a pair that is rarely traded, such as rupees and Swedish kronor, the direct quotation may be wide. Then the way through the dollar is worth two minutes of arithmetic.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Cross rate', 'The rate between two currencies, worked out from the rates of both against a third one, mostly the US dollar.', '₹ per US $ and S $ per US $ give ₹ per S $.', 'Thinking of an average of two rates.'),
  card('c1', 'Cross rate: when to multiply', 'When the shared currency is the base of one rate and the price in the other.', '₹ per US $ × US $ per £ = ₹ per £.', 'Multiplying two prices of the same dollar.'),
  card('c1', 'Cross rate: when to divide', 'When the shared currency is the base of both rates. The currency that is to be the price goes on top.', '₹ per US $ ÷ CHF per US $ = ₹ per CHF.', 'Dividing the wrong way round.'),
  card('c1', 'How to check a cross rate', 'Say the units aloud. Rupees for a dollar times dollars for a pound: the dollar drops out.', 'A pound that costs 1.32 dollars must cost more rupees than a dollar.', 'Trusting a figure without its units.'),
  card('c2', 'Cross quotation by multiplying', 'Bid = bid × bid. Ask = ask × ask.', '92.00 × 1.32 = 121.44 and 92.10 × 1.3215 = 121.7102.', 'Crossing bid and ask.'),
  card('c2', 'Spread of a cross quotation', 'In per cent about the sum of both spreads, as two deals are needed.', '0.11% and 0.11% give about 0.22%.', 'Expecting it to be as narrow as one of the two.'),
  card('c3', 'Cross quotation by dividing', 'Bid = bid of the first ÷ ask of the second. Ask = ask of the first ÷ bid of the second.', '92.00 ÷ 1.2925 = 71.1799 and 92.10 ÷ 1.29 = 71.3953.', 'Dividing bid by bid.'),
  card('c3', 'Cross rate for yen in rupees', '₹ per US $ ÷ ¥ per US $ × 100 gives the rupees for 100 yen.', '92 ÷ 150 × 100 = 61.33.', 'Forgetting the hundred.'),
  card('c4', 'Two-point arbitrage', 'Buying a currency at one place and selling it at once at another, at rates that are both known.', 'Ask 121.10 here, bid 121.25 there: ₹ 0.15 a pound.', 'Waiting between the two deals.'),
  card('c4', 'Condition for a gain between two banks', 'The bid of one bank must be above the ask of the other.', 'Bid 104.35 against ask 104.30.', 'Comparing bid with bid.'),
  card('c4', 'What to do if the two places quote the other way round', 'Turn one quotation first: 100 ÷ ask gives the bid in rupees, 100 ÷ bid the ask.', 'US $ 1.0850 for ₹ 100 is ₹ 92.17 for a dollar.', 'Comparing rates with different bases.'),
  card('c5', 'Three-point arbitrage', 'A round through three currencies that uses a gap between a direct quotation and the cross quotation.', 'Rupees, dollars, pounds, rupees.', 'Using it for three banks that quote the same currency.'),
  card('c5', 'Direction of a round of three', 'Cross ask below direct bid: buy through the third currency, sell directly. Direct ask below cross bid: buy directly, sell through the third currency.', '121.71 against 122.00: buy through the dollar.', 'Trying the dear way first.'),
  card('c5', 'Overlapping quotations', 'If direct and cross quotation overlap, each round loses.', '121.60 to 121.80 and 121.50 to 121.75: no gain.', 'Taking a gap between middle rates for a gain.'),
  card('c5', 'Gain of a round in per cent', 'Selling price ÷ buying price − 1, both for the same currency.', '122.0000 ÷ 121.7102 − 1 = 0.24%.', 'Reading a gap in rupees as per cent.'),
  card('c6', 'Smallest sum that pays for a deal', 'All fixed charges ÷ gain on one unit.', '₹ 14,500 ÷ ₹ 0.08 = 1,81,250 units.', 'Counting the charge of one bank only.'),
  card('c6', 'Why small gaps are left alone', 'Spreads, charges and the time between two deals can cost more than the gap brings.', 'A gap of 5 paise with spreads of 20 paise.', 'Calling every gap a free gain.'),
  card('c7', 'What arbitrage does to rates', 'Where dealers buy, the rate rises. Where they sell, it falls. The gap closes until the quotations overlap.', 'Pounds bought in Mumbai become dearer there.', 'Expecting both rates to rise.'),
  card('c7', 'Direct quotation that is safe', 'Its bid is not above the cross ask, and its ask is not below the cross bid.', 'Cross 121.44 to 121.71: bid 121.60, ask 121.80 is safe.', 'Thinking that it must be equal to the cross quotation.'),
  card('c7', 'Arbitrage and speculation', 'An arbitrageur knows all rates at the start. A speculator holds a currency and waits.', 'Two deals in the same minute against one deal today and one on Monday.', 'Calling a sale next week arbitrage.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'One US dollar costs ₹ 90 and CHF 0.80. One euro costs CHF 0.96. What does a euro cost in rupees?',
    conventions: ['Take the rates as single rates, without bid and ask.'],
    hints: ['First the rupees for one franc. Then the euro.'],
    working: 'One franc: 90 ÷ 0.80 = 112.50. One euro: 0.96 × 112.50 = 108.',
    explanation: '₹ 108. The first step divides, as both rates price a dollar. The second multiplies, as the franc is the price of a euro.',
    choices: [
      ['₹ 86.40', 'Took a franc for a dollar.', '0.96 × 90 would hold if the euro cost US $ 0.96.', 'key'],
      ['₹ 69.12', 'Multiplied all three figures.', 'A franc is worth more than a dollar here, as fewer francs are paid for it.'],
      ['₹ 112.50', 'Stopped at the franc.', 'This is the price of one Swiss franc.'],
      '₹ 108.00',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A bank quotes ₹ per US $: bid 92.4000, ask 92.6000, and ¥ per US $: bid 148.0000, ask 148.5000. An importer must pay ¥ 29,60,000. What does it cost by way of the dollar?',
    conventions: ['The quotations give the rupees and the yen for one US dollar. Bid and ask are the rates of the bank.'],
    hints: ['How many dollars must be given for the yen? The bank buys dollars here.'],
    working: 'The bank buys dollars for yen at its bid: 29,60,000 ÷ 148 = US $ 20,000. These cost 20,000 × 92.60 = ₹ 18,52,000.',
    explanation: '₹ 18,52,000. The importer sells dollars for yen, at the bid, and buys dollars with rupees, at the ask.',
    choices: [
      ['₹ 18,45,764', 'Took the ask for the yen as well.', 'The importer gives dollars and takes yen. The bank buys the dollars at its bid of 148.', 'key'],
      ['₹ 18,48,000', 'Took the bid for the rupees as well.', 'The dollars have to be bought with rupees, at 92.60.'],
      '₹ 18,52,000',
      ['₹ 18,41,778', 'Took the other side both times.', 'These are the sides for somebody who sells yen.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Bank P quotes ₹ per £: bid 121.20, ask 121.50. Bank Q quotes bid 121.45, ask 121.75. The middle rate of Q is 25 paise higher. What does a dealer earn on £ 1,00,000 with both banks?',
    conventions: ['The quotations give the rupees for one pound. Bid and ask are the rates of the banks. There are no other charges.'],
    hints: ['At which rate can the dealer buy, and at which sell?'],
    working: 'Buy at P: 121.50. Sell at Q: 121.45. 1,00,000 × (−0.05) = −5,000.',
    explanation: 'Nothing: the best pair of deals loses ₹ 5,000. The two quotations overlap by 5 paise.',
    choices: [
      ['A gain of ₹ 25,000', 'Compared the middle rates.', 'Nobody deals at a middle rate.', 'key'],
      'No gain, but a loss of ₹ 5,000 with the best pair of deals',
      ['A gain of ₹ 55,000', 'Bought at a bid and sold at an ask.', 'These are the prices of the banks, and not of their customers.'],
      ['Nothing at all, neither gain nor loss, as both spreads are equal', 'Compared the spreads.', 'Equal spreads say nothing about the gap between ask and bid.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Quotations: ₹ per US $: bid 90.0000, ask 90.1000; US $ per €: bid 1.1500, ask 1.1510; ₹ per €: bid 102.9000, ask 103.0000. A dealer begins with ₹ 1,03,00,000 and goes round in the direction that gains. How many rupees come back?',
    conventions: ['The quotations give the rupees for one US dollar, the US dollars for one euro and the rupees for one euro. Bid and ask are the rates of the banks. There are no other charges.'],
    hints: ['A euro through the dollar: what does it bring, what does it cost?'],
    working: 'Through the dollar a euro brings 90 × 1.15 = 103.50. Directly it costs 103.00. So: 1,03,00,000 ÷ 103 = € 1,00,000; × 1.15 = US $ 1,15,000; × 90 = ₹ 1,03,50,000.',
    explanation: '₹ 1,03,50,000. The euro is cheap directly, so it is bought there and sold through the dollar.',
    choices: [
      ['₹ 1,02,20,037', 'Went round the other way.', 'Buying a euro through the dollar costs 103.7051, and the direct bid is only 102.90.', 'key'],
      '₹ 1,03,50,000',
      ['₹ 1,03,70,510', 'Sold at both asks.', 'The banks buy euros and dollars at their bids.'],
      ['₹ 1,03,60,058', 'Bought the euros at the direct bid.', 'The bank sells euros at 103.00.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Through the dollar, a pound costs ₹ 121.71 and brings ₹ 121.44. Four banks quote the pound directly. Which one will be flooded with dealers who want to sell pounds to it?',
    conventions: ['The quotations are rupees for one pound. Bid and ask are the rates of the banks. There are no other charges.'],
    hints: ['Who sells pounds to a bank has bought them somewhere. For how much?'],
    working: 'Pounds can be bought through the dollar at 121.71. Only a bid above 121.71 brings a gain.',
    explanation: 'The bank with bid 121.75. It pays 4 paise more than a pound costs through the dollar. The bank with ask 121.40 has the reverse trouble: dealers buy from it.',
    choices: [
      ['The bank with bid 121.65, ask 121.85, as its bid is above 121.44', 'Compared bid with bid.', 'A dealer must buy the pounds first, and this costs 121.71.', 'key'],
      ['The bank with bid 121.20, ask 121.40, as both rates lie below 121.44', 'Mixed up buying and selling.', 'Dealers would buy pounds there, and not sell them.'],
      ['The bank with bid 121.50, ask 121.70, as its ask lies below 121.71', 'Compared ask with ask.', 'Its quotation overlaps the cross quotation, so nobody gains.'],
      'The bank with bid 121.75, ask 121.95, as its bid is above 121.71',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a rate through a third currency'),
  cardsLevel(T, 2, 'Cards: cross rates and rounds'),
  questionLevel(T, 3, 'recognition', 'Multiply, divide, or something else?', 10, 0.8, { templateIds: ['R14.multiply-or-divide', 'R14.which-kind-of-deal', 'R14.tf-cross-rates'] }),
  questionLevel(T, 4, 'practice', 'One step after the other', 10, 0.7, { templateIds: ['R14.one-rate-through-the-dollar', 'R14.rupees-by-way-of-two-quotations', 'R14.gain-between-two-places'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Cross quotations with both sides', 8, 0.7, { templateIds: ['R14.cross-quotation-by-multiplying', 'R14.cross-quotation-by-dividing', 'R14.direct-or-through-the-dollar', 'R14.a-chain-of-three-rates'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Two banks, one gap', 10, 0.7, { templateIds: ['R14.gain-between-two-banks', 'R14.smallest-sum-that-pays', 'R14.three-statements-on-spreads-and-charges', 'R14.true-of-arbitrage'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Which way round?', 10, 0.7, { templateIds: ['R14.which-way-round', 'R14.round-of-three-single-rates', 'R14.what-arbitrage-does-to-the-rate'] }),
  questionLevel(T, 8, 'complex', 'Rounds, charges and slips', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Cross rate', definition: 'The rate between two currencies that follows from their rates against a third one.' },
  { term: 'Vehicle currency', definition: 'The currency through which others are exchanged, mostly the US dollar.' },
  { term: 'Cross quotation', definition: 'A cross rate with a bid and an ask, each worked out from the sides that a customer would meet.' },
  { term: 'Direct rate of a pair', definition: 'A rate that a bank quotes for two currencies without the way through a third one.' },
  { term: 'Two-point arbitrage', definition: 'Buying a currency at one place and selling it at once at another place where the bid is higher. Also called locational or two-way arbitrage.' },
  { term: 'Three-point arbitrage', definition: 'A round of deals through three currencies that uses a gap between direct and cross quotation. Also called triangular arbitrage.' },
  { term: 'Overlapping quotations', definition: 'Two quotations of the same pair of which each ask is at least as high as the bid of the other. No gain is possible.' },
  { term: 'Smallest sum that pays', definition: 'Fixed charges divided by the gain on one unit of currency.' },
  { term: 'Arbitrageur', definition: 'A dealer who uses gaps between prices that are known at the same moment.' },
  { term: 'Quotation out of line', definition: 'A quotation that lies so far from the others that dealers can gain from it.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M15',
    unitTitle: 'Foreign exchange market',
    title: 'Cross rates and arbitrage in the spot market',
    summary: 'A rate through a third currency by multiplying or dividing, with bid and ask. Two-point and three-point arbitrage step by step, with the gain in figures, the effect of spreads and charges, and what arbitrage does to the rates.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
