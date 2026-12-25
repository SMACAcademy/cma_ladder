/**
 * F22 Working capital: policy, operating cycle and cash cycle: the topic pack. Kinds of working capital, what decides the
 * need, the periods of the cycle each on its own base, the cash cycle, and policies on the level of current assets and
 * on their finance, with return and risk.
 */
import { periodOf } from '@/engine/finance/workingCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F22';

const concepts: Concept[] = [
  { id: 'c1', title: 'Kinds of working capital', oneLiner: 'Gross is all current assets. Net is what is left after current liabilities. Part of it is permanent, part comes and goes.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'What decides the need', oneLiner: 'How much is spent, and for how long it is out: trade, process, season, credit given and credit received.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'The operating cycle', oneLiner: 'Material, production, finished goods and debtors, each period measured on its own base.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'The cash cycle', oneLiner: 'The operating cycle less the credit of suppliers: the days for which the company’s own cash is out.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'How much to keep', oneLiner: 'A conservative level is safe and earns less. An aggressive level earns more and risks shortage.', links: ['c6', 'c2'] },
  { id: 'c6', title: 'How to pay for it', oneLiner: 'Match each source with the life of the need, or lean towards long-term or short-term funds.', links: ['c5', 'c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Gomati Ltd, a year of 360 days. */
export const YEAR = { used: 18_00_000, production: 28_80_000, sold: 32_40_000, sales: 43_20_000, bought: 18_00_000 };
export const HELD = { material: 1_50_000, progress: 80_000, finished: 1_80_000, debtors: 5_40_000, creditors: 2_25_000 };
export const DAYS_OF = {
  material: periodOf(HELD.material, YEAR.used, 360),
  progress: periodOf(HELD.progress, YEAR.production, 360),
  finished: periodOf(HELD.finished, YEAR.sold, 360),
  debtors: periodOf(HELD.debtors, YEAR.sales, 360),
  creditors: periodOf(HELD.creditors, YEAR.bought, 360),
};
export const CYCLE = DAYS_OF.material + DAYS_OF.progress + DAYS_OF.finished + DAYS_OF.debtors;
export const CASH = CYCLE - DAYS_OF.creditors;

/** Two levels of current assets for the same profit, in lakh. */
export const LEVELS = { fixed: 60, low: 20, high: 40, profit: 12 };

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Gomati Ltd gets its customers to pay 5 days sooner. Its suppliers agree to wait 3 days longer. What does its cash cycle become?',
    hints: ['Both changes work in the same direction.'],
    working: '60 − 5 − 3 = 52 days.',
    explanation: 'Money comes in 5 days sooner and goes out 3 days later, so the 60 days become 52.',
    choices: [
      ['58 days', 'Took the longer credit of suppliers for a longer cycle.', 'When suppliers wait longer, the company’s own cash is out for fewer days.', 'key'],
      ['68 days', 'Added both changes.', 'Both changes shorten the cycle.'],
      ['97 days', 'Started from the operating cycle.', 'The cash cycle is 60 days to begin with, and not 105.'],
      '52 days',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A manager says: “We halved our stock, and return on assets went up. So a lower stock is better.” What has the manager left out?',
    hints: ['What can happen when the store is nearly empty?'],
    working: 'With less stock, a late delivery or a large order can stop the works or lose a customer. Those costs do not show in the first weeks.',
    explanation: 'The manager looked at return only. A thin stock also brings a higher risk of shortage.',
    choices: [
      ['That a lower stock costs more to insure', 'Turned a carrying cost round.', 'Less stock costs less to insure.', 'key'],
      ['That fixed assets have to be halved as well', 'Tied fixed assets to stock.', 'Fixed assets follow capacity, not the stock policy.'],
      'That the risk of running short has gone up',
      ['That return on assets leaves out all current assets', 'Got the ratio wrong.', 'Total assets have current assets in them, which is why the return went up.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Money that goes round**',
      'Gomati Ltd makes school shoes. It pays for leather, turns it into shoes, sells them to shops on credit, and waits. At last the shops pay, and the money buys leather again. **Working capital** is the money that is out on this round.',
      '- **Gross working capital** is the total of current assets.',
      '- **Net working capital** is current assets less current liabilities. It is the part of current assets that long-term funds pay for. It can be negative, as in a shop that sells for cash and pays its suppliers a month later.',
      '- **Permanent working capital** is the level that is needed even in the quietest month. The items change every day, but the level stays, and it grows with the business.',
      '- **Temporary working capital** is the extra need of a season, or of an unusual event.',
      '',
      'Too much of it leaves money idle in stock and cash, at a cost. Too little leads to stopped machines, lost orders and late payments. A firm whose sales outgrow its long-term funds is **overtrading**: it may make a profit and still run out of cash.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What decides the need',
      head: ['Cause', 'Need is larger when', 'Need is smaller when'],
      rows: [
        ['Nature of the trade', 'Goods take months to make or sell', 'Goods or services are sold at once for cash'],
        ['Production', 'The process is long, or output is even and sales are seasonal', 'The process is short, or output follows sales'],
        ['Credit', 'Customers get long credit', 'Suppliers give long credit'],
        ['Supply of material', 'Deliveries are rare or uncertain', 'Suppliers are near and reliable'],
        ['Growth and booms', 'Sales are rising fast', 'Sales are steady'],
        ['Prices', 'Costs are rising', 'Costs are falling'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'The operating cycle: divide each balance by one day of its own flow',
    steps: [
      { title: 'Raw material', md: 'Average stock of material ÷ **material used** in a day.' },
      { title: 'Work in progress', md: 'Average work in progress ÷ **cost of production** of a day.' },
      { title: 'Finished goods', md: 'Average stock of finished goods ÷ **cost of goods sold** in a day.' },
      { title: 'Debtors', md: 'Average debtors ÷ **credit sales** of a day. If debtors are given at cost, use cost of sales.' },
      { title: 'Creditors', md: 'Average creditors ÷ **credit purchases** of a day.' },
      { title: 'Put them together', md: 'The first four periods make the **operating cycle**, or gross cycle. Take off the creditors’ period, and the **cash cycle**, or net cycle, is left. It is also called the cash conversion cycle. Some questions call the net figure the operating cycle, so read what is asked.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: the two cycles of Gomati Ltd',
    md: 'The table gives average balances and the figures of a year of 360 days. All purchases and sales are on credit. Cost of goods sold includes office overheads.',
    table: {
      caption: 'Periods of the cycle',
      head: ['Stage', 'Balance (₹)', 'Flow of the year (₹)', 'Flow of a day (₹)', 'Days'],
      rows: [
        ['Raw material', n(HELD.material), `Material used ${n(YEAR.used)}`, n(YEAR.used / 360), String(DAYS_OF.material)],
        ['Work in progress', n(HELD.progress), `Cost of production ${n(YEAR.production)}`, n(YEAR.production / 360), String(DAYS_OF.progress)],
        ['Finished goods', n(HELD.finished), `Cost of goods sold ${n(YEAR.sold)}`, n(YEAR.sold / 360), String(DAYS_OF.finished)],
        ['Debtors', n(HELD.debtors), `Sales ${n(YEAR.sales)}`, n(YEAR.sales / 360), String(DAYS_OF.debtors)],
        ['Operating cycle', '—', '—', '—', String(CYCLE)],
        ['Creditors', n(HELD.creditors), `Purchases ${n(YEAR.bought)}`, n(YEAR.bought / 360), String(DAYS_OF.creditors)],
        ['Cash cycle', '—', '—', '—', String(CASH)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**From days to rupees**',
      `The cash of Gomati Ltd is out for ${CASH} days, so it goes round 360 ÷ ${CASH} = ${360 / CASH} times a year. If the year’s operating costs paid in cash are ${r(YEAR.sold)}, a day costs ${r(YEAR.sold / 360)}. A quick estimate of working capital is ${r(YEAR.sold / 360)} × ${CASH} = ${r((YEAR.sold / 360) * CASH)}, plus any cash to be kept.`,
      `Each day cut from the cycle frees about ${r(YEAR.sold / 360)}. That can be done by holding less stock, making goods faster, collecting sooner, or paying suppliers later within the agreed terms.`,
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Two separate choices, three attitudes',
      head: ['Attitude', 'Level of current assets', 'Finance of current assets', 'Return', 'Risk'],
      rows: [
        ['Conservative', 'High for the sales', 'Long-term funds pay for all the permanent part and some of the temporary part', 'Usually lower', 'Lower'],
        ['Moderate or matching', 'In between', 'Long-term funds pay for the permanent part, short-term loans for the temporary part', 'In between', 'In between'],
        ['Aggressive', 'Low for the sales', 'Short-term loans pay for the temporary part and some of the permanent part', 'Usually higher', 'Higher'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does more safety mean less return?**',
      `Suppose a company earns ₹ ${LEVELS.profit} lakh with fixed assets of ₹ ${LEVELS.fixed} lakh. With current assets of ₹ ${LEVELS.low} lakh it earns ${LEVELS.profit} ÷ ${LEVELS.fixed + LEVELS.low} = ${(LEVELS.profit / (LEVELS.fixed + LEVELS.low)) * 100}% on its assets. With ₹ ${LEVELS.high} lakh it earns ${LEVELS.profit} ÷ ${LEVELS.fixed + LEVELS.high} = ${(LEVELS.profit / (LEVELS.fixed + LEVELS.high)) * 100}%. The extra stock and cash bring safety, but no extra profit.`,
      'Finance works in the same way. Short-term loans are often cheaper, and are paid only while they are needed. But they must be **renewed**, and the bank may refuse or raise the rate. Long-term funds remove that risk, and leave idle money in the quiet months. When short-term rates are above long-term rates, the aggressive plan has the risk without the saving.',
      'The best level of current assets is where the **carrying cost** of holding them and the **shortage cost** of not having them are lowest together.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Gross and net working capital', 'Gross: all current assets. Net: current assets less current liabilities.', 'Current assets ₹ 9 lakh, current liabilities ₹ 5 lakh: gross ₹ 9 lakh, net ₹ 4 lakh.', 'Giving the net figure when gross is asked.'),
  card('c1', 'Permanent working capital', 'The level that is needed all through the year. Its items change, but the level stays.', 'Needs of ₹ 6, 8 and 11 lakh: ₹ 6 lakh is permanent.', 'Taking the average of the months.'),
  card('c1', 'Can net working capital be negative?', 'Yes, when current liabilities exceed current assets. It can be healthy in a cash trade.', 'A canteen that sells for cash and pays monthly.', 'Taking it as a sure sign of failure.'),
  card('c1', 'Zero working capital', 'Stock + debtors − creditors. A firm that brings it near nil lets suppliers pay for its stock and debtors.', 'Stock ₹ 4 lakh, debtors ₹ 6 lakh, creditors ₹ 9 lakh: ₹ 1 lakh.', 'Counting cash and bank loans in it.'),
  card('c2', 'Two questions that decide the need for working capital', 'How much is spent in a day? For how many days is it out?', 'A shipyard has both: large sums and a long process.', 'Looking at sales alone.'),
  card('c2', 'Overtrading', 'Doing more business than the long-term funds can carry. Profit is earned, but cash runs out.', 'Sales double on 90-day loans.', 'Mixing it up with making a loss.'),
  card('c2', 'Seasonal sales with even production', 'Stock builds up before the season, so the need for working capital is higher then.', 'Umbrellas made from January for June.', 'Spreading the need evenly over the year.'),
  card('c3', 'Bases for the periods of the operating cycle', 'Material: material used. Work in progress: cost of production. Finished goods: cost of goods sold. Debtors: credit sales.', '₹ 1,50,000 ÷ ₹ 5,000 a day = 30 days.', 'Dividing every balance by sales.'),
  card('c3', 'Material storage period: which base?', 'Material used in a day, not purchases.', 'Opening stock + purchases − closing stock = material used.', 'Using purchases when stock has changed.'),
  card('c3', 'Operating cycle', 'The four periods from buying material to collecting cash, added together.', '30 + 10 + 20 + 45 = 105 days.', 'Taking off the credit of suppliers.'),
  card('c4', 'Cash cycle', 'Operating cycle less the period of credit from suppliers.', '105 − 45 = 60 days.', 'Adding the suppliers’ credit.'),
  card('c4', 'Four ways to shorten the cash cycle', 'Hold less stock, make goods faster, collect sooner, and pay later within the agreed terms.', 'Billing on the day of dispatch.', 'Paying late against the terms, which harms credit and supplies.'),
  card('c4', 'Working capital from the cash cycle', 'Cash operating cost of a day × days of the cash cycle, plus cash to be kept.', '₹ 9,000 × 60 = ₹ 5,40,000.', 'Counting depreciation in the cost of a day.'),
  card('c5', 'Aggressive and conservative level of current assets', 'Aggressive: few current assets, higher return, higher risk. Conservative: many, lower return, lower risk.', '₹ 12 lakh on ₹ 80 lakh is 15%, on ₹ 100 lakh 12%.', 'Calling the policy with most stock aggressive.'),
  card('c5', 'Best level of current assets', 'Where carrying cost and shortage cost together are lowest.', 'More stock: more rent, fewer lost sales.', 'Cutting shortage cost to nothing at any price.'),
  card('c6', 'Matching, or hedging, plan of finance', 'Long-term funds for fixed and permanent current assets. Short-term loans for the temporary part.', 'A 4-month loan for a 4-month season.', 'Paying for all current assets with short-term loans.'),
  card('c6', 'Risks of short-term finance', 'It may not be renewed, and the rate may rise.', 'A 90-day loan is open to refusal four times a year.', 'Looking only at today’s lower rate.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Current assets are ₹ 12 lakh and current liabilities ₹ 8 lakh. The company pays creditors ₹ 2 lakh in cash. What happens to net working capital and to the current ratio?',
    hints: ['Take ₹ 2 lakh off both figures.'],
    working: 'Net: ₹ 12 lakh − ₹ 8 lakh = ₹ 4 lakh, and then ₹ 10 lakh − ₹ 6 lakh = ₹ 4 lakh. Ratio: 12 ÷ 8 = 1.5, and then 10 ÷ 6 = 1.67.',
    explanation: 'Net working capital stays at ₹ 4 lakh. The ratio rises from 1.5 to 1.67, as the same sum leaves both sides of a ratio above 1.',
    choices: [
      ['Both fall', 'Looked only at the cash that went out.', 'The debt fell by the same sum.', 'key'],
      ['Net working capital falls, and the ratio stays', 'Exchanged the two effects.', 'An equal fall on both sides keeps the difference and changes the ratio.'],
      ['Both stay the same', 'Expected the ratio to follow the difference.', '12 ÷ 8 is 1.5, but 10 ÷ 6 is 1.67.'],
      'Net working capital stays, and the ratio rises',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Two students find the finished goods period of the same company. One divides the stock by the sales of a day and gets 18 days. The other divides it by the cost of goods sold in a day and gets 24 days. Whose method fits, and why?',
    hints: ['At what value do goods stand in the warehouse?'],
    working: 'Finished goods are held at cost. Dividing a figure at cost by a figure at the selling price makes the period look too short.',
    explanation: 'Stock is held at cost, so cost of goods sold is the base, and 24 days is right.',
    choices: [
      ['The first, as finished goods end up as sales', 'Followed the goods but not their value.', 'Sales have profit in them, and the stock has none.', 'key'],
      'The second, as stock is held at cost',
      ['Neither, as the base should be purchases', 'Chose the base for creditors.', 'Goods leave the warehouse when they are sold.'],
      ['Both, as the two answers can be averaged', 'Avoided the choice.', 'An average of a right and a wrong figure is still wrong.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A company’s cash cycle fell from 70 to 50 days last year. Stock and collection periods did not change. Suppliers now complain, two of them ask for cash before delivery, and one charges a higher price. What is the soundest view of the shorter cycle?',
    hints: ['Which period must have changed, and was that agreed?'],
    working: 'Only the credit period can explain the fall. The complaints show that the company pays late, against the terms.',
    explanation: 'The cycle is shorter only because suppliers are paid late. The gain is being paid for in higher prices and lost goodwill.',
    choices: [
      ['A clear success, as any fall in the cycle frees cash', 'Judged by the figure alone.', 'Look at how the days were saved. Here the saving is turning into a cost.', 'key'],
      ['A mistake in the sums, as stock did not change', 'Expected stock to be the only cause.', 'Suppliers’ credit is part of the cash cycle too.'],
      'A doubtful gain, as it comes from paying late',
      ['A sign that customers are paying much sooner', 'Did not use the facts.', 'The question says that the collection period did not change.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company needs ₹ 30 lakh of current assets in its quietest month and ₹ 50 lakh in its busiest. Suppliers’ credit is steady at ₹ 10 lakh. It wants a matching plan. How should the rest be financed?',
    hints: ['What do suppliers already pay for, all the year round?', 'What is needed even in the quietest month?'],
    working: 'Permanent need: ₹ 30 lakh − ₹ 10 lakh = ₹ 20 lakh. Seasonal need at the peak: ₹ 50 lakh − ₹ 30 lakh = ₹ 20 lakh.',
    explanation: 'Suppliers carry ₹ 10 lakh at all times. Long-term funds should carry the other ₹ 20 lakh of the permanent need, and short-term loans up to ₹ 20 lakh in the season.',
    choices: [
      ['₹ 30 lakh long-term, and up to ₹ 10 lakh short-term', 'Set the suppliers’ credit against the season.', 'It is there in the quietest month too, so it pays for part of the permanent need.', 'key'],
      ['₹ 40 lakh long-term, and no short-term loan at all', 'Chose the conservative plan.', 'Money would lie idle in the quiet months.'],
      '₹ 20 lakh long-term, and up to ₹ 20 lakh short-term',
      ['No long-term funds, and up to ₹ 40 lakh short-term', 'Took all current assets for a short-term need.', '₹ 20 lakh is needed even in the quietest month.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A maker of woollens sells mostly from November to January. Which change would cut its peak need for working capital without cutting its sales?',
    hints: ['At the peak, money is in stock. What would keep the stock smaller?'],
    working: 'If shops take and pay for part of their goods in summer, in return for a discount, stock leaves earlier and cash comes in earlier.',
    explanation: 'Early orders at a discount move stock and cash forward. The discount has to be weighed against the money saved.',
    choices: [
      ['Making the whole year’s goods by the end of March', 'Hoped that an early start would help.', 'The goods would then wait for more than seven months.', 'key'],
      ['Giving the shops two more months of credit in winter', 'Mixed up help for customers and help for the company.', 'Longer credit adds to the money that is out.'],
      ['Buying the year’s wool in one lot when prices are low', 'Looked at price only.', 'A year’s stock of wool ties up more money.'],
      'Giving shops a discount to buy and pay in summer',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: money that goes round'),
  cardsLevel(T, 2, 'Cards: kinds, periods and policies'),
  questionLevel(T, 3, 'recognition', 'Terms and causes', 10, 0.8, { templateIds: ['F22.match-terms', 'F22.true-need', 'F22.tf-kinds', 'F22.period-that-changes'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Days, stage by stage', 8, 0.7, { templateIds: ['F22.days-in-the-material-store', 'F22.days-in-one-stage', 'F22.cash-cycle-in-days', 'F22.cash-cycles-in-a-year'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The cycle and the cash it needs', 10, 0.7, {
    templateIds: ['F22.working-capital-from-the-cycle', 'F22.cash-freed-by-a-shorter-cycle', 'F22.supplier-credit-for-a-target', 'F22.operating-cycle-from-balances', 'F22.need-in-different-trades'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'medium', 'Policies and their finance', 10, 0.7, {
    templateIds: ['F22.return-under-a-policy', 'F22.current-ratio-after-new-finance', 'F22.yearly-interest-of-a-matched-plan', 'F22.short-term-loan-in-the-season', 'F22.which-plan-of-finance'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Gross working capital', definition: 'The total of current assets.' },
  { term: 'Net working capital', definition: 'Current assets less current liabilities.' },
  { term: 'Permanent working capital', definition: 'The level of working capital that is needed all through the year.' },
  { term: 'Temporary working capital', definition: 'Working capital needed on top of the permanent level, for a season or an unusual event.' },
  { term: 'Operating cycle', definition: 'The time from buying material to collecting cash from customers; also called the gross cycle.' },
  { term: 'Cash cycle', definition: 'The operating cycle less the credit period of suppliers; also called the net cycle or cash conversion cycle.' },
  { term: 'Zero working capital', definition: 'A measure and an aim: stock plus debtors less creditors, brought as near to nil as is safe.' },
  { term: 'Overtrading', definition: 'Doing more business than the long-term funds of a firm can carry.' },
  { term: 'Matching plan', definition: 'A plan of finance in which each source lasts as long as the need it pays for.' },
  { term: 'Carrying cost', definition: 'The cost of holding current assets: finance, space, insurance and loss of value.' },
  { term: 'Shortage cost', definition: 'What a firm loses when it runs out of stock or cash: lost sales, stopped work, penalties.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Working capital: policy, operating cycle and cash cycle',
    summary:
      'Gross and net, permanent and temporary working capital, what decides how much a business needs, the operating cycle with each period on its own base, the cash cycle and the money it ties up, and conservative, matching and aggressive policies on the level and the finance of current assets.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
