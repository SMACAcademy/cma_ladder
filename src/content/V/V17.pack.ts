/** V17 Fundamental analysis: the topic pack. From the economy to the industry to the company, and from a forecast of earnings to an estimated value. */
import { equityReturn, forecastEps, sustainableGrowth } from '@/engine/investment/fundamental';
import { formatRupees } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { lifeCyclePicture } from './V17.drawing';

const T = 'V17';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Three steps to an estimated value', oneLiner: 'Economy, industry, company. The aim is an estimate to set beside the price.', links: ['c2', 'c7'] },
  { id: 'c2', title: 'What the economy does to a share', oneLiner: 'It moves the profits of firms and the return that holders ask for.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Indicators and forecasts', oneLiner: 'Some figures turn before the economy, some with it, some after it.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'The life cycle of an industry', oneLiner: 'Pioneers, rapid growth, mature growth, stable maturity, decline.', links: ['c5', 'c7'] },
  { id: 'c5', title: 'How an industry swings and competes', oneLiner: 'Demand, fixed cost and five forces decide how much profit is left.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'The company: quality and figures', oneLiner: 'Who runs it, what the profit is made of, and whether it will last.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'From earnings to an estimated value', oneLiner: 'Expected earnings per share times a fitting multiple.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in crore of rupees

/** The tractor industry follows the economy at one and a half times its growth; the firm's share of it is expected to stay. */
export const CHAIN = { economy: 6, pull: 1.5, industry: 10_000, share: 20, marginPct: 10, interest: 18, taxPct: 25, shares: 5, multiple: 16, price: 432 };
export const industryGrowth = CHAIN.economy * CHAIN.pull;
export const salesNow = (CHAIN.industry * CHAIN.share) / 100;
export const EPS = forecastEps({ sales: salesNow, growthPct: industryGrowth, marginPct: CHAIN.marginPct, interest: CHAIN.interest, taxPct: CHAIN.taxPct, shares: CHAIN.shares });
export const VALUE = EPS * CHAIN.multiple;
export const SLOW_EPS = forecastEps({ sales: salesNow, growthPct: 2 * CHAIN.pull, marginPct: 9, interest: CHAIN.interest, taxPct: CHAIN.taxPct, shares: CHAIN.shares });
const salesNext = salesNow * (1 + industryGrowth / 100);
const pbit = (salesNext * CHAIN.marginPct) / 100;
const n = (x: number) => x.toLocaleString('en-IN');
const r = (x: number) => formatRupees(x);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'The central bank raises its rate by one point, and the yields of long bonds follow. Which two effects can lower the estimated value of the tractor maker’s share?',
    hints: ['One effect works through profit, the other through what holders ask for.'],
    working: 'Farmers buy tractors on loan, so dearer loans cut sales, and with them earnings per share. A safe bond now pays more, so buyers of shares ask for more too and pay a lower multiple.',
    explanation: 'Lower expected earnings and a lower multiple. Both factors of the value shrink at once, which is why shares react strongly to interest rates.',
    choices: [
      ['Lower earnings and a higher multiple, which partly offset each other', 'Let the multiple move the wrong way.', 'When safe bonds pay more, buyers pay less for each rupee of earnings.', 'key'],
      ['Higher interest received by the firm and a lower price of steel', 'Looked for effects that are not in the story.', 'The firm is a borrower, with interest of ₹ 18 crore to pay.'],
      'Lower earnings, as loans cost more, and a lower multiple',
      ['Only a lower multiple, as a firm’s sales do not depend on rates', 'Overlooked how the goods are bought.', 'Tractors are mostly bought on loan.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `The estimate for the tractor maker is ${r(VALUE)}, with earnings of ${r(EPS)} and a multiple of ${CHAIN.multiple}. The price is ${r(CHAIN.price)}. Down to which multiple would the price still not lie above the estimate?`,
    hints: ['Divide the price by the expected earnings.'],
    working: `${r(CHAIN.price)} ÷ ${r(EPS)} = ${toDecimals(CHAIN.price / EPS, 1)}.`,
    explanation: `At ${toDecimals(CHAIN.price / EPS, 1)} times the expected earnings, estimate and price are equal. The whole gap rests on 1.6 points of the multiple. An analyst has to defend these points, and not only name them.`,
    choices: [
      ['16.0', 'Gave the multiple of the estimate.', 'At 16 there is still a gap between estimate and price.', 'key'],
      ['17.6', 'Divided the estimate by last year’s earnings.', 'Set the price against the earnings that are expected.'],
      ['12.8', 'Took the same share off twice.', 'The price is 10% below the estimate, so the multiple may be 10% lower: 16 × 0.9.'],
      '14.4',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**An estimate to set beside the price**',
      'The price of a share is what the last buyer paid. Its **intrinsic value** is what it is worth by an estimate from the business behind it. Fundamental analysis looks for this estimate.',
      '- **Top-down:** first the economy, then the industry, then the company.',
      '- **Bottom-up:** first the company. The analyst looks for strong firms wherever they are, and asks about the economy last.',
      '',
      'Both ways need all three questions. A well-run firm in a shrinking trade can be a poor holding, and a fine company can be priced too high. An estimate is an **opinion with reasons**. It can be wrong, and the price need not follow it soon.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from the harvest to one share',
    md: [
      `Haritima Tractors Ltd sells one-fifth of all tractors in the country. An analyst goes down the steps.`,
      '',
      `**Economy:** after a good monsoon, growth of ${CHAIN.economy}% is expected.`,
      `**Industry:** for twenty years, tractor sales have moved 1.5 times as much as the economy. So the forecast is ${industryGrowth}%, on sales of ₹ ${n(CHAIN.industry)} crore. The trade is in stable maturity. Three rivals keep prices tight.`,
      `**Company:** the share of the market stays at ${CHAIN.share}%, as nobody plans new works. The profit before interest and tax is ${CHAIN.marginPct}% of sales, without one-off items.`,
      `**Value:** like firms trade at ${CHAIN.multiple} times expected earnings. ${r(EPS)} × ${CHAIN.multiple} = **${r(VALUE)}**. The share trades at ${r(CHAIN.price)}, which is ${r(VALUE - CHAIN.price)} below the estimate.`,
      '',
      `**Then turn it round:** if the monsoon fails, growth may be 2% and the margin 9%. Earnings fall to ${formatRupees(SLOW_EPS, { paise: true })}. Buyers would then also pay less for each rupee of them. The gap says little until the reader knows how sure the forecast is.`,
    ].join('\n'),
    table: {
      caption: 'Forecast for next year (₹ crore)',
      head: ['Line', 'Sum', 'Figure'],
      rows: [
        ['Industry sales', `${n(CHAIN.industry)} × 1.09`, n(CHAIN.industry * 1.09)],
        ['Sales of the company', `× ${CHAIN.share}%`, n(salesNext)],
        ['Profit before interest and tax', `× ${CHAIN.marginPct}%`, n(pbit)],
        ['Profit before tax', `− ${CHAIN.interest}`, n(pbit - CHAIN.interest)],
        ['Profit after tax', `× ${100 - CHAIN.taxPct}%`, n((pbit - CHAIN.interest) * 0.75)],
        ['Earnings per share', `÷ ${CHAIN.shares} crore shares`, r(EPS)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The economy and its signs**',
      'The economy reaches a share in two ways: through **profits** and through the **return that holders ask for**. Growth, the budget, the exchange rate and the monsoon mostly work through profits. Interest rates and inflation work through both.',
      '- **Leading indicators** turn first: orders, building permits, weekly hours, share prices, the gap between long and short interest rates.',
      '- **Coincident indicators** turn with the economy: industrial output, sales, incomes, numbers at work.',
      '- **Lagging indicators** turn late: how long people look for work, stocks beside sales, rates on bank loans, labour cost for a unit.',
      '',
      '**Diffusion index:** the share of indicators that rose, with half a count for each that did not move. If 6 of 10 rose and 1 stood still, it is 65%.',
      '**Forecast from parts:** consumption + investment + government + exports − imports. Work out each part, add up, and compare the total with forecasts of others.',
      '**Regression** links the sales of an industry to the income of the country, as in the topic “Regression: estimate, fit and tests”. An **input-output table** shows which industries feel it when one of them grows.',
    ].join('\n'),
  },
  {
    type: 'diagram',
    svg: lifeCyclePicture(),
    alt: 'Sales and profit margin of an industry over five stages. Sales start low, rise steeply in rapid growth, more slowly in mature growth, level off in stable maturity and fall in decline. The margin peaks early, between rapid and mature growth, and then falls.',
  },
  {
    type: 'text',
    md: [
      '**The industry: age, swings and rivals**',
      '- **Pioneers:** hardly any sales, high cost, many failures.',
      '- **Rapid growth:** demand outruns capacity, growth speeds up, margins are high, payout is low.',
      '- **Mature growth:** still faster than the economy, but slowing. Rivals arrive and margins shrink.',
      '- **Stable maturity:** growth like that of the economy. Goods are alike, and cost decides. It is often the longest stage.',
      '- **Decline:** a substitute or a new taste takes customers away.',
      '',
      'Then ask how the trade **swings**. **Cyclical** trades such as trucks, steel and homes move more than the economy. **Defensive** ones such as medicines, salt and soap hardly move. Where fixed cost is high, profit swings far more than sales.',
      '',
      'Last, ask **who takes the margin**. Five forces press on it: new entrants, rivals, substitutes, buyers and suppliers. You know them from the topic “Five forces and the value chain”. Here they answer one question: can today’s margin last?',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'The company: seven questions',
    steps: [
      { title: 'Who runs it?', md: 'Compare past promises with results. Look at changes at the top, at deals with the owners’ other firms, and at pledged shares.' },
      { title: 'What makes it strong?', md: 'Brand, patents, cost, location, access to customers. Ask how long each will hold.' },
      { title: 'Will the profit last?', md: 'Take out gains and losses that will not come again, after tax. Compare profit with cash from operations.' },
      { title: 'What drives the return on equity?', md: 'Margin × turnover of assets × assets for each rupee of equity. A rise that comes from the third driver alone is bought with risk.' },
      { title: 'What growth can it pay for?', md: 'Kept share of profit × return on equity. With 40% kept and a return of 20%, growth from own means is 8%.' },
      { title: 'What will a share earn?', md: 'Sales, margin, interest, tax, and then the number of shares of next year, new ones included.' },
      { title: 'Which multiple fits?', md: 'Take it from firms of like growth and risk. If it is a multiple of next year’s earnings, use it on next year’s earnings. For a trade that swings, use earnings of an average year.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is a good company not always a good holding?**',
      'The market can read as well. If everybody knows that a firm is excellent, its price already holds many years of good news. A holder gains only if the firm does **better than the price takes for granted**.',
      '',
      'So turn the question round. Work out which growth justifies today’s price, and ask whether it is likely. Where growth is high in the price, even good results can bring the share down, if they are a little less good than hoped.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Intrinsic value', 'What a share is worth by an estimate from the business behind it. It is set beside the price.', 'Estimate ₹ 480, price ₹ 432.', 'Taking it for a fact, or for the book value.'),
  card('c1', 'Top-down and bottom-up', 'Top-down: economy, industry, company. Bottom-up: company first, wherever it is.', 'Rates fall, so home builders, so one builder. Or: one strong firm first.', 'Thinking that bottom-up ignores the industry altogether.'),
  card('c2', 'Two ways from the economy to a share', 'Through expected profits, and through the return that holders ask for.', 'Higher bond yields: dearer loans for customers, and a lower multiple.', 'Looking at profits only.'),
  card('c2', 'Weaker rupee: who gains?', 'Firms that earn abroad and pay their costs at home.', 'A software exporter gains, an oil importer loses.', 'Calling a weak rupee good or bad for all.'),
  card('c2', 'Gross domestic product from its parts', 'Consumption + investment + government + exports − imports.', '165 + 70 + 40 + 55 − 70 = 260.', 'Adding imports.'),
  card('c3', 'Leading indicators', 'Orders, building permits, weekly hours, share prices, plans of buyers, long less short interest rates.', 'Orders for machines fall months before output does.', 'Putting the length of unemployment here. It lags.'),
  card('c3', 'Lagging indicators', 'Length of unemployment, stocks beside sales, average bank lending rate, labour cost for a unit.', 'Banks cut their rates after the market.', 'Using them to foresee a turn.'),
  card('c3', 'Diffusion index', '(Indicators that rose + half of those that did not move) ÷ all indicators.', '(6 + ½) ÷ 10 = 65%.', 'Reading it as the strength of the rise. It shows the spread.'),
  card('c4', 'Five stages of an industry', 'Pioneers, rapid growth, mature growth, stable maturity, decline.', 'Hydrogen boats; home batteries; air coolers; cement; envelopes.', 'Calling slower growth above the economy a decline.'),
  card('c4', 'When does the margin peak?', 'Early, in rapid growth, before sales do. High margins draw rivals.', 'Sales still grow by 18%, the margin slips from 19% to 15%.', 'Expecting margin and sales to peak together.'),
  card('c5', 'Cyclical and defensive', 'Cyclical sales swing more than the economy. Defensive sales hardly move.', 'Trucks against medicines.', 'Calling a seasonal trade cyclical. Umbrellas follow the calendar.'),
  card('c5', 'Fall in profit from a fall in sales', 'Fall in sales × contribution ÷ profit before interest and tax.', '4% × 360 ÷ 120 = 12%.', 'Letting profit fall by the same percentage as sales.'),
  card('c5', 'Five forces, seen by an investor', 'Entrants, rivals, substitutes, buyers, suppliers: which of them will take today’s margin?', 'Three car makers buy 80% of all car seats.', 'Listing the forces without a word on the margin.'),
  card('c6', 'Return on equity in three drivers', 'Margin × turnover of assets × assets for each rupee of equity.', '9% × 1.4 × 2 = 25.2%.', 'Praising a rise that comes only from more debt.'),
  card('c6', 'Sustainable growth rate', 'Share of profit kept × return on equity.', '40% × 20% = 8%.', 'Using the share that is paid out.'),
  card('c6', 'Earnings that last', 'Reported profit less one-off gains and plus one-off losses, both after tax.', '340 − 52 × 70% + 28 × 70% = ₹ 323.2 crore.', 'Clearing the gain and leaving the loss.'),
  card('c6', 'Warning signs in the accounts', 'Debtors run ahead of sales, cash runs behind profit, auditors leave, policies change in a bad year.', 'Sales + 25%, debtors + 70%.', 'Taking a warning for proof.'),
  card('c7', 'Estimated value by earnings', 'Expected earnings per share × a multiple from like firms.', '₹ 30 × 16 = ₹ 480.', 'Putting a multiple of last year’s earnings on next year’s.'),
  card('c7', 'Value over several outlooks', 'Work out earnings × multiple for each outlook, then weigh by probability.', '0.4 × 960 + 0.4 × 585 + 0.2 × 280 = ₹ 674.', 'Multiplying the two averages.'),
  card('c7', 'Growth that a price takes for granted', '(Price × (1 + required return)^n ÷ later multiple ÷ earnings)^(1 ÷ n) − 1, with no dividend until then.', '₹ 797, 13%, 18 times, ₹ 38, 2 years: 22%.', 'Dividing the whole growth by n.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Firm A and firm B both sell goods for ₹ 500 crore and earn ₹ 50 crore before interest and tax. A has fixed cost of ₹ 250 crore, B of ₹ 50 crore. A’s trade moves as much as the economy, B’s trade three times as much. The economy shrinks by 2%, and sales volume follows. Which firm loses the larger part of its profit?',
    hints: ['Find the fall in sales and the contribution of each firm.'],
    working: 'A: sales −2%, contribution 300, loss 6, or 12% of 50. B: sales −6%, contribution 100, loss 6, or 12% of 50.',
    explanation: 'Neither: both lose 12%. A calm trade with high fixed cost can be as risky as a trade that swings and has low fixed cost. Both have to be looked at together.',
    choices: [
      ['Firm A, as its fixed cost is five times as high', 'Looked at fixed cost alone.', 'Its sales fall by only 2%, and those of B by 6%.', 'key'],
      ['Firm B, as its sales fall three times as much', 'Looked at the trade alone.', 'Its contribution is only a third of A’s, so each lost sale costs less.'],
      'Neither, as both lose 12% of their profit',
      ['Neither, as both have the same sales and the same profit', 'Gave the right word for a wrong reason.', 'Equal sales and profit do not make the losses equal. Here two effects happen to balance.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'In April the diffusion index of a set of leading indicators was 80%, in May 65%, in June 55%. What do the three figures say?',
    hints: ['What does a figure above 50% mean, whatever it was in the month before?'],
    working: 'Above 50%, more indicators rise than fall. All three figures lie above 50%, but fewer indicators rise each month.',
    explanation: 'The upswing goes on, but it rests on fewer and fewer indicators. This is a warning, and not yet a downturn.',
    choices: [
      ['The economy has been shrinking since May', 'Took a lower index for a fall in the indicators.', 'At 65% and 55%, more indicators still rise than fall.', 'key'],
      'More indicators rise than fall, but the rise is less widely spread',
      ['The economy grew by 80%, then by 65%, then by 55%', 'Took the index for a growth rate.', 'It counts indicators. It says nothing on the size of their moves.'],
      ['The indicators are of no use, as they do not agree', 'Asked all indicators to move together.', 'They never do. The index was made to show how many of them do.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'The economy grows by 7% a year. Sales of an industry grew by 24%, 19% and 15% in the last three years, and its margin fell from 18% to 14%. Analyst P calls it an industry in decline, analyst Q one in rapid growth. Who is right?',
    hints: ['Compare the growth with that of the economy, and with that of the year before.'],
    working: '15% is still about twice the growth of the economy, so there is no decline. Growth slows and margins shrink, so rapid growth is over.',
    explanation: 'Neither. This is mature growth: faster than the economy, no longer speeding up, with rivals that press prices.',
    choices: [
      ['P, as growth and margin both fall year after year', 'Took slower growth for decline.', 'In decline, sales shrink or fall behind the economy.', 'key'],
      ['Q, as 15% is far above the 7% of the economy', 'Looked at the last year alone.', 'In rapid growth, growth speeds up and margins hold or rise.'],
      ['Neither: it is in stable maturity, as rivals press prices', 'Moved one stage too far.', 'In stable maturity, sales grow about as fast as the economy.'],
      'Neither: it is in mature growth, above the economy but slowing',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company keeps 60% of its profit and earns 15% on equity. Its report promises growth in earnings of 14% a year for ten years, “from our own strength”, with no new shares and with the same assets for each rupee of equity. Margin and turnover of assets are to stay as they are. What does an analyst write?',
    hints: ['Which growth do kept profits allow?'],
    working: '60% × 15% = 9% a year. For 14%, the return on equity would have to be 14 ÷ 0.6 = 23.3%.',
    explanation: 'The promise contradicts itself. With all drivers unchanged, own means pay for 9% a year. For 14%, something has to give: the payout, the return or the source of funds.',
    choices: [
      ['The promise holds, as 14% lies below the return of 15%', 'Compared growth with the return on equity.', 'Only 60% of this return stays in the company.', 'key'],
      'The promise does not hold: its own figures allow only 9% a year',
      ['The promise does not hold: its own figures allow only 6% a year', 'Used the part paid out.', '40% × 15% = 6% is what holders receive on equity, and not what is kept.'],
      ['The promise holds if the company sells enough', 'Forgot the funds.', 'More sales need more assets, and none of the sources is to grow faster than equity.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A steel maker earned ₹ 12, ₹ 20, ₹ 64, ₹ 28 and ₹ 26 a share in five years. The third year was a boom. This year, the boom is back, and it earns ₹ 66. In ordinary years, the market pays 10 times earnings for it. The price is ₹ 390. How does the price stand against an estimate on earnings of an average year?',
    conventions: ['Take the plain average of the five past years.'],
    hints: ['Which earnings can a buyer count on through good and bad years?'],
    working: '(12 + 20 + 64 + 28 + 26) ÷ 5 = 30. 30 × 10 = ₹ 300.',
    explanation: 'The price lies ₹ 90 above the estimate. At 5.9 times this year’s earnings, the share looks cheap, but only because the earnings are those of a boom. Trades that swing often look cheapest at the top.',
    choices: [
      ['₹ 270 below: 66 × 10 = ₹ 660', 'Put the ordinary multiple on boom earnings.', 'The boom will end. The multiple belongs to an average year.', 'key'],
      ['₹ 130 above: 26 × 10 = ₹ 260', 'Took the latest past year.', 'The question asks for an average over good and bad years.'],
      '₹ 90 above: 30 × 10 = ₹ 300',
      ['₹ 90 below: 30 × 10 = ₹ 300', 'Named the wrong side.', 'The price of ₹ 390 is higher than ₹ 300.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from the harvest to one share'),
  cardsLevel(T, 2, 'Cards: steps, signs, stages, drivers'),
  questionLevel(T, 3, 'recognition', 'Which step, sign or stage?', 10, 0.8, { templateIds: ['V17.which-step-is-this', 'V17.leading-or-lagging', 'V17.stage-of-an-industry', 'V17.match-the-term'] }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Forecasts for economy and industry', 8, 0.7, { templateIds: ['V17.diffusion-index-of-the-month', 'V17.growth-from-its-parts', 'V17.sales-that-follow-the-economy', 'V17.profit-in-a-downturn'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Industries: age, swings, forces', 10, 0.7, { templateIds: ['V17.true-of-the-life-cycle', 'V17.how-the-industry-moves', 'V17.force-behind-the-margin', 'V17.true-of-the-economy'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'The company and its earnings', 10, 0.7, { templateIds: ['V17.return-without-more-borrowing', 'V17.growth-that-kept-profit-allows', 'V17.forecast-of-earnings-per-share', 'V17.what-the-accounts-tell', 'V17.earnings-that-will-last'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Fundamental analysis', definition: 'The study of economy, industry and company in order to estimate what a share is worth.' },
  { term: 'Intrinsic value of a share', definition: 'The estimated worth of a share, based on the earnings and cash flows expected from the business.' },
  { term: 'Business cycle', definition: 'The irregular change of expansion and contraction in the activity of an economy.' },
  { term: 'Leading indicator', definition: 'A figure that tends to turn before the economy as a whole.' },
  { term: 'Coincident indicator', definition: 'A figure that turns at about the same time as the economy.' },
  { term: 'Lagging indicator', definition: 'A figure that turns only after the economy has turned.' },
  { term: 'Diffusion index', definition: 'The percentage of a set of indicators that rose, with half a count for those that did not move.' },
  { term: 'Industry life cycle', definition: 'The path of an industry from pioneers through rapid growth, mature growth and stable maturity to decline.' },
  { term: 'Cyclical industry', definition: 'An industry whose sales swing more strongly than the economy.' },
  { term: 'Defensive industry', definition: 'An industry whose sales hold up well when the economy shrinks.' },
  { term: 'Five forces', definition: 'New entrants, rivals, substitutes, buyers and suppliers: they decide how much profit an industry can keep.' },
  { term: 'Sustainable growth rate', definition: 'The growth that kept profit can pay for while margin, asset turnover, payout and borrowing for each rupee of equity stay the same.' },
  { term: 'Equity multiplier', definition: 'Total assets divided by equity. It rises with borrowing.' },
  { term: 'Growth share', definition: 'A share whose price rests on earnings that are expected to grow much faster than average.' },
  { term: 'Value share', definition: 'A share whose price is low beside its earnings, dividends or assets.' },
];

export const PROOF = { roe: equityReturn({ margin: 0.09, turnover: 1.4, multiplier: 2 }), growth: sustainableGrowth(20, 12, 100) };

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M5',
    unitTitle: 'Introduction to security analysis',
    title: 'Fundamental analysis: economy, industry and company',
    summary: 'From the economy to one share: growth, rates and inflation; leading, coincident and lagging indicators, the diffusion index and forecasts from parts; the five stages of an industry, its swings and the forces on its margin; the quality of a company, the drivers of its return, lasting earnings and the growth it can pay for; earnings per share times a multiple as an estimated value.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
