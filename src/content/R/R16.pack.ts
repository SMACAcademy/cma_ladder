/**
 * R16 Parity relationships: the topic pack. Purchasing power parity in two forms, forecasts over several years, interest
 * rate parity as a link, the Fisher effect inside and between countries, the real rate of exchange, limits and evidence.
 */
import { basketRate, changePct, pacePath, paceRate, realIndex } from '@/engine/markets/parity';
import { moneyRate } from '@/engine/investment/inflation';
import { toDecimals } from '@/engine/math/round';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { square } from './R16.drawing';

const T = 'R16';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'One basket, one price', oneLiner: 'Absolute form: the rate at which a basket costs the same in both countries.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Inflation moves the rate', oneLiner: 'Relative form: the rate changes by the ratio of the two growths of prices.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'A forecast over several years', oneLiner: 'One factor for each year, multiplied. Never add the gaps up.', links: ['c2', 'c7'] },
  { id: 'c4', title: 'Interest and the forward rate', oneLiner: 'Interest rate parity: the forward premium makes up for the gap in interest.', links: ['c5', 'c6'] },
  { id: 'c5', title: 'The Fisher effect', oneLiner: 'Interest pays for the real gain and for expected inflation.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The international Fisher effect', oneLiner: 'The gap in interest is the change of the spot rate that is expected.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'The real rate of exchange', oneLiner: 'Nominal rate × prices abroad ÷ prices at home: who has become cheaper?', links: ['c2', 'c3'] },
  { id: 'c8', title: 'How well do the rules hold?', oneLiner: 'Covered parity almost always, prices only in the long run, forecasts badly.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

export const BASKET = { rate: basketRate(3_600, 50), rupee: changePct(90, 72) };
export const PRICES = { one: paceRate(90, 7, 3), four: paceRate(90, 7, 3, 4), path: pacePath(90, [7, 7, 7, 7], [3, 3, 3, 3]) };
export const NOMINAL = { india: moneyRate(2, 7), states: moneyRate(2, 3) };
export const INTEREST = paceRate(90, NOMINAL.india, NOMINAL.states);
export const REAL = { now: realIndex(90, 92.5, 7, 3), kept: PRICES.one };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Prices rise by 10% in India and by 5% abroad. The foreign currency costs ₹ 84 now. Which rate fits purchasing power parity after two years, if inflation stays the same?',
    conventions: ['The rate gives the rupees for one unit of foreign money. Round to two decimal places.'],
    hints: ['One factor for each year.'],
    working: '84 × 1.10 ÷ 1.05 = 88.00. 88.00 × 1.10 ÷ 1.05 = 92.19.',
    explanation: '₹ 92.19. The second year starts from ₹ 88 and not from ₹ 84.',
    choices: [
      ['₹ 92.40', 'Added 5% for each year.', '84 × 1.10 adds up the gaps. The growth factors must be divided and used twice.', 'key'],
      ['₹ 88.00', 'Stopped after one year.', 'Two years are asked for.'],
      '₹ 92.19',
      ['₹ 76.54', 'Turned the two countries round.', 'The rupee loses more of its worth, so the foreign currency costs more.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Prices rise by 6% in India and by 6% in the United Kingdom. The pound rises from ₹ 120 to ₹ 126. What has happened to Indian exporters?',
    conventions: ['Prices of each firm move with the inflation of its country.'],
    hints: ['Which part of the change is eaten up by prices?'],
    working: 'Real rate: 126 ÷ 120 × 1.06 ÷ 1.06 × 100 = 105.',
    explanation: 'Inflation is the same on both sides, so the whole rise of 5% is a real one. Indian goods have become cheaper in London, or exporters earn more on each sale.',
    choices: [
      'Their position is better by 5% in real terms',
      ['Nothing, as prices have risen on both sides', 'Overlooked the rate.', 'The two price rises cancel out. The pound has risen on top of this.', 'key'],
      ['Their position is worse by 1%, as costs have risen by 6%', 'Compared the rate with costs only.', 'Prices in London have risen by 6% too.'],
      ['Their position is better by 11% in real terms', 'Added 5% and 6%.', 'Inflation in India takes away what prices in London bring.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Four rules that link prices, interest and rates of exchange**',
      '**1. Purchasing power parity.** It looks at **prices**.',
      '- **Absolute form:** the rate is right when one basket costs the same in both countries. Rate = price in rupees ÷ price abroad.',
      '- **Relative form:** levels may differ, but **changes** must fit. New rate = old rate × growth of prices in India ÷ growth of prices abroad. The currency with more inflation loses.',
      '**2. Fisher effect.** It looks at **interest inside a country**. 1 + nominal rate = (1 + inflation that is expected) × (1 + real gain). With the same real rate everywhere, more inflation means more interest.',
      '**3. Interest rate parity.** It links **interest and the forward rate**, by way of covered deals. The proof stands in the topic on forward rates and covered interest arbitrage.',
      '**4. International Fisher effect.** It links **interest and the spot rate that is expected**. The currency with more interest is expected to fall by just as much as it brings more.',
      '',
      '**Mind the difference between 3 and 4.** A forward rate can be fixed with a bank today, so dealers can enforce rule 3 without risk. An expected rate cannot be fixed. Whoever trusts rule 4 may be wrong by a wide margin.',
      '',
      'In all formulas the rate gives **rupees for one unit of foreign money**. So the Indian figure always stands **on top**.',
    ].join('\n'),
  },
  { type: 'diagram', svg: square, alt: 'A square of four boxes. Inflation 7% and 3% is linked by the Fisher effect with interest of 9.14% and 5.06%, by purchasing power parity with an expected rate that rises from ₹ 90 to 93.50. Interest is linked by interest rate parity with a forward rate of 93.50, and by the international Fisher effect with the expected rate. Forward rate and expected rate are linked by the fair forecast.' },
  {
    type: 'example',
    title: 'Worked example: one set of figures through all four rules',
    md: [
      'A dollar costs ₹ 90. Prices are expected to rise by 7% in India and by 3% in the United States. Lenders want a real gain of 2% everywhere.',
      '',
      '**1. The basket.** A basket costs ₹ 3,600 in India and US $ 50 in the United States. Rate of the baskets: 3,600 ÷ 50 = **₹ 72**. In the market, a rupee buys only 72 ÷ 90 = 80% of what it buys at home. It is **undervalued by 20%** by this measure.',
      '**2. Prices.** After one year: 90 × 1.07 ÷ 1.03 = **₹ 93.4951**. After four years: 90 × (1.07 ÷ 1.03) to the power of 4 = **₹ 104.8163**.',
      '**3. Interest.** India: 1.02 × 1.07 − 1 = **9.14%**. United States: 1.02 × 1.03 − 1 = **5.06%**.',
      '**4. Forward rate.** 90 × 1.0914 ÷ 1.0506 = **₹ 93.4951**. This is also the spot rate that the international Fisher effect expects.',
      '**5. Real rate.** After one year, the dollar costs only ₹ 92.50. Index: 92.50 ÷ 90 × 1.03 ÷ 1.07 × 100 = **98.9**. In nominal terms the rupee has lost, in real terms it has **gained** 1.1%. Exporters have a harder time.',
      '',
      'Steps 2 and 4 agree only because the real rate is the same in both countries. If lenders in India wanted 3%, the forward rate would be higher, and purchasing power parity would not change.',
    ].join('\n'),
    table: {
      caption: 'Rate that keeps pace with prices, in ₹ per US $',
      head: ['End of year', 'Working', 'Rate'],
      rows: PRICES.path.map((x, i) => [String(i + 1), i === 0 ? '90 × 1.07 ÷ 1.03' : `90 × (1.07 ÷ 1.03) to the power of ${i + 1}`, toDecimals(x, 4)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'From a forecast to a decision',
    steps: [
      { title: 'Write down the direction of the rate', md: 'Rupees for one unit of foreign money? Then India goes on top. If the rate is given the other way round, turn it or change the places.' },
      { title: 'Take the right pair of figures', md: '**Inflation** for a rate that keeps pace with prices. **Interest** for the forward rate and for the rate that lenders expect. Do not mix them.' },
      { title: 'Go year by year', md: 'If the figures change, each year has a factor of its own. If they stay the same, use a power. Parts of a year follow the convention in the question.' },
      { title: 'Work out the real rate', md: 'Index = nominal rate × prices abroad ÷ prices at home. **Above 100:** goods of the country have become cheaper for others, exporters gain. **Below 100:** the reverse. Many published indices, that of the Reserve Bank among them, run the other way: there a **rise** means a dearer rupee. Read the note first.' },
      { title: 'Use the result with care', md: 'For a plan of many years, a rate that keeps pace with prices is better than the rate of today. For a payment in three months it is of no use: cover it, or look at the forward rate.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**What do the facts say?**',
      '- **Covered interest parity** holds closely between large free markets. Small gaps remain where rules, taxes or fear of a partner’s failure keep dealers away.',
      '- **Relative purchasing power parity** is weak over months and fairly good over decades. It works best where one country has very high inflation.',
      '- **Absolute purchasing power parity** seldom holds. Transport, duties and above all **services** stand in its way: a haircut cannot be shipped. In countries with lower wages, services are cheap, so their currencies look undervalued for a long time.',
      '- **The Fisher effect** shows clearly over long periods. In the short run, central banks set interest, and the real rate moves.',
      '- **The international Fisher effect** forecasts badly. Currencies with high interest have often fallen by less than the gap, or even risen, and then lost a lot within days. So an open loan abroad is not cheap, but risky.',
      '',
      '**Other forces on the rate:** flows of capital, the current account, growth, central banks that buy or sell, political news, and what the market believes about all of them.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why can a rupee that falls every year still become dearer for a foreign buyer?**',
      'Think of an Indian maker of shoes. A pair costs ₹ 1,800 to make and is sold for US $ 25. At ₹ 90 this brings ₹ 2,250.',
      'After one year the dollar costs ₹ 92.50. “The rupee has fallen, good for us”, says the maker. But leather, wages and power now cost 7% more: ₹ 1,926. The price in the shop abroad rises with prices there, by 3%, to US $ 25.75. This brings ₹ 2,381.88.',
      'The gain was ₹ 450 and is now ₹ 455.88. It has grown by 1.3%, while all prices have grown by 7%. In goods, the maker has lost. If the maker wants the old gain in goods, the price abroad must rise faster than those of others, and buyers will turn to a maker from another country.',
      'So the nominal rate tells you what a dollar costs. Only the **real rate** tells you whether you can still compete.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Law of one price', 'A traded good costs the same everywhere in one currency, but for transport and duties.', 'Gold in Mumbai and London.', 'Applying it to haircuts.'),
  card('c1', 'Purchasing power parity, absolute form', 'Rate = price of a basket at home ÷ price of the same basket abroad.', '₹ 3,600 ÷ US $ 50 = ₹ 72.', 'Taking it for the market rate.'),
  card('c1', 'Undervalued currency by the baskets', 'It buys more at home than abroad after a change at the market rate.', '₹ 72 against ₹ 90: rupee undervalued by 20%.', 'Giving the 25% by which the dollar is overvalued.'),
  card('c2', 'Purchasing power parity, relative form', 'New rate = old rate × growth of prices at home ÷ growth of prices abroad.', '90 × 1.07 ÷ 1.03 = 93.4951.', 'Turning the two countries round.'),
  card('c2', 'Which currency loses by inflation?', 'The one of the country with more inflation.', '7% against 3%: the rupee.', 'Expecting it to rise with its prices.'),
  card('c2', 'Missing inflation', 'Solve the rule: growth at home = later rate ÷ first rate × growth abroad.', '1.0388 × 1.03 = 1.07.', 'Adding the change of the rate where an exact figure is asked for.'),
  card('c3', 'Rate after n years of steady inflation', 'Spot × (growth at home ÷ growth abroad) to the power of n.', 'Four years: 104.8163.', 'Multiplying the gap by the years.'),
  card('c3', 'Rate if inflation changes each year', 'Use one factor for each year, one after the other.', '× 1.07 ÷ 1.03, then × 1.06 ÷ 1.02.', 'Adding up the rates of inflation.'),
  card('c3', 'Rise of the dollar and fall of the rupee', 'If the dollar rises by x, the rupee falls by x ÷ (1 + x).', '+25% and −20%.', 'Using the same figure for both.'),
  card('c4', 'Interest rate parity', 'Forward rate = spot × growth of the rupee ÷ growth of the foreign currency.', '90 × 1.0914 ÷ 1.0506 = 93.4951.', 'Putting inflation into it.'),
  card('c4', 'Why does interest rate parity hold so well?', 'Dealers can enforce it without risk by covered interest arbitrage.', 'Four deals at the same moment.', 'Taking it for a forecast.'),
  card('c5', 'Fisher effect', '1 + nominal rate = (1 + inflation that is expected) × (1 + real gain).', '1.07 × 1.02 = 1.0914.', 'Taking 7% + 2% where the exact form is asked for.'),
  card('c5', 'Real rate of interest', '(1 + nominal rate) ÷ (1 + inflation) − 1.', '1.0914 ÷ 1.07 − 1 = 2%.', 'Multiplying instead of dividing.'),
  card('c5', 'Fisher effect between two countries', 'With equal real rates, growth factors of interest have the same ratio as those of prices.', '1.0914 ÷ 1.0506 = 1.07 ÷ 1.03.', 'Expecting it where real rates differ.'),
  card('c6', 'International Fisher effect', 'Expected spot rate = spot × growth of the rupee ÷ growth of the foreign currency.', 'More interest, expected loss.', 'Thinking that this rate can be fixed today.'),
  card('c6', 'Cost of an open loan abroad', '(1 + foreign rate) × later rate ÷ first rate − 1.', '4% and a dollar that rises by 7%: 11.28%.', 'Adding both rates only.'),
  card('c6', 'Unbiased forecast', 'Right on average over many cases, not in each single one.', 'Forward ₹ 94, later spot ₹ 91: no contradiction.', 'Blaming the rule for one miss.'),
  card('c7', 'Real rate of exchange as an index', 'Nominal rate × prices abroad ÷ prices at home, start = 100.', '92.50 ÷ 90 × 1.03 ÷ 1.07: 98.9.', 'Leaving out one of the two price levels.'),
  card('c7', 'Real rate above 100', 'Rupee cheaper in real terms: exporters gain, foreign sellers lose.', '105: better by 5%.', 'Reading a published index that runs the other way.'),
  card('c7', 'Real rate that stays at 100', 'The nominal rate has moved just by purchasing power parity.', '₹ 93.4951 after one year.', 'Thinking that nothing has changed in nominal terms.'),
  card('c8', 'Why price levels differ for long', 'Services cannot be traded, and transport and duties cost money.', 'Rent, haircuts, cement.', 'Expecting the gap to close within a year.'),
  card('c8', 'How well do the parities hold?', 'Covered interest parity best, prices in the long run, forecasts from interest badly.', 'High-interest currencies often fall late, but fast.', 'Trusting all four alike.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A basket costs ₹ 8,000 in India and € 100 in the euro area. The market asks ₹ 100 for one euro. What does this say?',
    conventions: ['Both baskets hold the same goods. Measure the worth of a rupee in euros: market against parity.'],
    hints: ['What is the rate of the baskets?'],
    working: 'Rate of the baskets: ₹ 80. Worth of a rupee: 80 ÷ 100 = 80% of parity.',
    explanation: 'The rupee is undervalued by 20%. The euro is overvalued by 25%.',
    choices: [
      ['The rupee is undervalued by 25%', 'Took the figure of the euro.', '100 ÷ 80 = 1.25 measures the euro.', 'key'],
      ['The rupee is overvalued by 20%', 'Turned the direction round.', 'The market asks more rupees for a euro than the baskets do.'],
      'The rupee is undervalued by 20%',
      ['The rupee is fairly valued', 'Compared nothing.', 'The market rate differs from the rate of the baskets.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A firm borrows dollars for one year at 4%, while rupee loans cost 9%. It does not cover. The dollar rises from ₹ 90 to ₹ 96.30. What has the loan cost, reckoned in rupees?',
    conventions: ['Interest is paid at the end, together with the capital. Round to two decimal places.'],
    hints: ['Follow one dollar.'],
    working: 'Received ₹ 90. Paid back 1.04 × 96.30 = 100.152. 100.152 ÷ 90 − 1 = 11.28%.',
    explanation: '11.28%, more than a rupee loan. The dollar has risen by 7%, and this works on capital and interest.',
    choices: [
      ['11.00%', 'Added 4% and 7%.', 'The interest of 4% is paid at the higher rate too.', 'key'],
      '11.28%',
      ['4.00%', 'Took the rate in dollars.', 'The dollars had to be bought back at a higher price.'],
      ['−2.80%', 'Turned the change of the rate round.', 'The dollar has become dearer. This hurts a borrower.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Interest is 8% in India and 3.85% abroad. Real rates are equal. Inflation in India is 5%. Which inflation is expected abroad?',
    conventions: ['Use the exact form of the Fisher effect and round to two decimal places.'],
    hints: ['Growth factors of interest have the same ratio as growth factors of prices.'],
    working: '1.05 × 1.0385 ÷ 1.08 = 1.0097.',
    explanation: '0.97%. The gap of 4.15% in interest stands for a gap of about 4.03% in inflation.',
    choices: [
      ['0.85%', 'Took the gap in interest off Indian inflation.', 'This is a rule of thumb. The exact form divides growth factors.', 'key'],
      '0.97%',
      ['2.86%', 'Gave the real rate.', '1.08 ÷ 1.05 = 1.0286 is what lenders gain in goods.'],
      ['3.85%', 'Took interest for inflation.', 'Interest pays for the real gain as well.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Within three years, the dollar has risen from ₹ 80 to ₹ 92. Prices have risen by 21% in India and by 10% in the United States. A rival in another country sells in the United States too. Its currency has kept pace with prices. Who has gained ground?',
    conventions: ['All prices and costs of a country move with its inflation.'],
    hints: ['Which rate would have kept pace with prices in India?'],
    working: '80 × 1.21 ÷ 1.10 = 88. Actual rate: 92. Real index: 92 ÷ 88 × 100 = 104.5.',
    explanation: 'The Indian exporter. The dollar brings about 4.5% more than would have made up for costs, while the rival stands where it stood.',
    choices: [
      ['The rival, as Indian costs have risen by 21%', 'Looked at costs only.', 'A dollar brings 15% more, and prices in dollars have risen by 10%.', 'key'],
      ['Nobody, as 15% is less than 21%', 'Left out prices in the United States.', '1.15 × 1.10 = 1.265 is more than 1.21.'],
      ['The Indian exporter, by 15% in real terms', 'Took the nominal change.', 'Most of it was needed to make up for inflation.'],
      'The Indian exporter, by about 4.5% in real terms',
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A dollar costs ₹ 90, and the one-year forward rate is ₹ 93.50, just as the interest rates suggest. An economist expects ₹ 91 from a study of prices. A board member says: “One of the two must be wrong, so there is a sure gain.” What is right?',
    conventions: ['All rates give the rupees for one dollar.'],
    hints: ['Can both rates be dealt today?'],
    working: 'Only spot and forward can be dealt today, and they fit the interest rates. The ₹ 91 is a view.',
    explanation: 'Selling dollars forward at ₹ 93.50 and buying them later at ₹ 91 would gain, if the economist is right. This is a bet on a forecast, and it can go wrong.',
    choices: [
      ['There is a sure gain by covered interest arbitrage', 'Mixed up a forecast with a rate that can be dealt.', 'The forward rate fits the interest rates. Covered deals bring nothing.', 'key'],
      'There may be a gain, but only for one who bets on the forecast',
      ['The forward rate must fall to ₹ 91 at once', 'Let a forecast rule the forward rate.', 'The forward rate is held by interest. Otherwise dealers would gain without risk.'],
      ['The forecast must be wrong, as the forward rate is always right', 'Took the forward rate for a sure forecast.', 'It misses the later spot rate most of the time.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: four rules that link prices, interest and rates'),
  cardsLevel(T, 2, 'Cards: prices, interest, real rate'),
  questionLevel(T, 3, 'recognition', 'Which rule is at work?', 10, 0.8, { templateIds: ['R16.which-relationship', 'R16.match-parities', 'R16.who-gains-in-real-terms', 'R16.tf-prices-and-rates'] }),
  questionLevel(T, 4, 'practice', 'Baskets, prices and interest', 10, 0.7, { templateIds: ['R16.rate-from-two-baskets', 'R16.rate-after-one-year-of-inflation', 'R16.interest-that-pays-for-inflation'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Prices and rates, with hints', 8, 0.7, { templateIds: ['R16.too-dear-or-too-cheap', 'R16.inflation-behind-a-change-of-the-rate', 'R16.rate-after-several-years', 'R16.true-of-purchasing-power'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Interest and expectations', 10, 0.7, { templateIds: ['R16.interest-abroad-with-the-same-real-rate', 'R16.spot-rate-that-interest-lets-expect', 'R16.cost-of-an-open-loan-abroad', 'R16.interest-at-home-from-the-parity', 'R16.three-statements-on-forecasts'], handwrittenIds: hwIds(T, 2, 3) }),
  questionLevel(T, 7, 'medium', 'The real rate, and why rules fail', 10, 0.7, { templateIds: ['R16.index-of-the-real-rate', 'R16.fall-of-the-rupee-over-years', 'R16.why-the-rule-fails-here', 'R16.true-of-purchasing-power'] }),
  questionLevel(T, 8, 'complex', 'Rules combined', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Law of one price', definition: 'Rule that a traded good costs the same everywhere in one currency, apart from transport and duties.' },
  { term: 'Purchasing power parity', definition: 'Rule that links rates of exchange with prices. The absolute form compares levels of prices, the relative form their changes.' },
  { term: 'Interest rate parity', definition: 'Rule that the forward premium of a currency makes up for its lower interest.' },
  { term: 'Fisher effect', definition: 'Rule that nominal interest pays for a real gain and for expected inflation.' },
  { term: 'International Fisher effect', definition: 'Rule that the spot rate is expected to change by the ratio of the growth factors of interest in two currencies.' },
  { term: 'Nominal rate of interest', definition: 'Interest in money, as it stands in the contract.' },
  { term: 'Real rate of interest', definition: 'Gain of a lender in goods, after inflation.' },
  { term: 'Real rate of exchange', definition: 'Nominal rate corrected for prices in both countries. It shows how well a country can compete.' },
  { term: 'Undervalued currency', definition: 'A currency that buys more at home than abroad after a change at the market rate.' },
  { term: 'Unbiased forecast', definition: 'A forecast whose errors cancel out over many cases.' },
  { term: 'Open loan or deposit', definition: 'A loan or deposit in foreign money whose way back is not fixed by a forward deal.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M15',
    unitTitle: 'Foreign exchange market',
    title: 'Parity relationships',
    summary: 'Purchasing power parity in its absolute and relative form, forecasts of a rate over several years, interest rate parity, the Fisher effect at home and between countries, expected rates, the real rate of exchange and what it means for exporters, limits and evidence.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
