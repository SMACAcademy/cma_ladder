/**
 * C47 Economic value added and the balanced scorecard: the topic pack. Profit after a charge for all capital, the
 * cost of that capital, adjustments and ways to raise the figure; then the four perspectives, their chain of
 * causes, and pay that depends on the results.
 */
import { costOfEquity, debtAfterTax, eva, wacc } from '@/engine/costing/divisions';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C47';

const concepts: Concept[] = [
  { id: 'c1', title: 'What economic value added says', oneLiner: 'Value is added only when operating profit after tax is larger than the cost of all the capital, that of the owners included.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'What the capital costs', oneLiner: 'Equity costs what its holders could earn at the same risk; loans cost their interest less the tax saved; the average is weighed by amounts.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Working out the figure', oneLiner: 'Operating profit after tax less capital × average cost, whether you start from operating profit or from net profit.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Adjusting and raising it', oneLiner: 'Research and training may count as investment; better work, good projects, idle capital set free and cheaper funds raise the figure.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'The balanced scorecard', oneLiner: 'Financial, customer, internal process, and learning and growth: four views of one strategy.', links: ['c6'] },
  { id: 'c6', title: 'A chain of causes', oneLiner: 'Skills improve the work, better work pleases customers, pleased customers bring profit; lead measures warn before lag measures.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Pay that depends on results', oneLiner: 'Weights, threshold, target and maximum turn a scorecard into a bonus; a part held back keeps the view long.', links: ['c4', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Kaveri Ceramics: one year. */
export const FIRM = { pbit: 30_00_000, tax: 30, equity: 90_00_000, debt: 30_00_000, interest: 10, riskFree: 7, market: 15, beta: 1.25 };
export function kaveri() {
  const ke = costOfEquity(FIRM.riskFree, FIRM.beta, FIRM.market);
  const kd = debtAfterTax(FIRM.interest, FIRM.tax);
  const rate = wacc([{ amount: FIRM.equity, cost: ke }, { amount: FIRM.debt, cost: kd }]);
  const nopat = (FIRM.pbit * (100 - FIRM.tax)) / 100;
  const capital = FIRM.equity + FIRM.debt;
  const interest = (FIRM.debt * FIRM.interest) / 100;
  const net = ((FIRM.pbit - interest) * (100 - FIRM.tax)) / 100;
  return { ke, kd, rate, nopat, capital, charge: (capital * rate) / 100, eva: eva(nopat, capital, rate), interest, net };
}
const K = kaveri();
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: `Kaveri Ceramics finds land that it does not need. It could sell it at its book value of ${r(20_00_000)} and pay the money back to those who supplied the capital, in the same mix as before. The land earns ${r(1_00_000)} a year after tax. What would the sale do to economic value added?`,
    conventions: [`The average cost of capital stays at ${K.rate}%.`],
    hints: ['What does the land earn, and what does the capital in it cost?'],
    working: `The charge falls by 14.5% of ${r(20_00_000)} = ${r(2_90_000)}, and the profit by ${r(1_00_000)}.`,
    explanation: `It rises by ${r(1_90_000)}. The land earned 5% on money that costs 14.5%.`,
    choices: [
      ['It falls by ₹ 1,00,000', 'Looked only at the profit that is lost.', 'The charge for the capital falls as well, and by more.', 'key'],
      'It rises by ₹ 1,90,000',
      ['It rises by ₹ 2,90,000', 'Looked only at the charge.', 'The income from the land is lost at the same time.'],
      ['It rises by ₹ 20,00,000', 'Counted the price of the land as income.', 'The land is turned into money of the same value. Nothing is earned by that.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A cycle maker’s plan says: trained fitters → fewer faults → content buyers → more profit. After a year the fitters are trained, the faults are down by half and the buyers are content. Profit has not moved. What should the board do first?',
    hints: ['Which links have worked, and which one has not?'],
    working: 'Three links hold. The last one, from content buyers to profit, does not show yet.',
    explanation: 'Look at the last link: do content buyers come back and pay enough, or is more time needed? The first three steps should not be given up blindly.',
    choices: [
      ['Stop the training, as it brought no profit', 'Judged the first link by the last result.', 'The training did what it was meant to do: faults fell.', 'key'],
      ['Leave profit off the scorecard', 'Dropped the measure that gave the warning.', 'In a business the chain must in the end reach the financial results.'],
      'Find out why content buyers bring no profit',
      ['Train the fitters twice as much', 'Worked on a link that already holds.', 'The faults are down and the buyers are content already.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Is a profit always good news?**',
      'Suppose you put ₹ 10,00,000 into a shop, and it earns ₹ 50,000 a year. The books show a profit. But a bank deposit would have brought ₹ 70,000 without any trouble. In truth the shop has made you poorer.',
      '',
      '**Economic value added (EVA)** puts this thought into a figure. The consultants Stern Stewart made it popular in the 1990s:',
      '',
      '**EVA = operating profit after tax − cost of capital × capital employed**',
      '',
      '- Operating profit after tax, or NOPAT, is profit before interest, less income tax on it.',
      '- **Capital employed** is the money of shareholders and lenders used in the business. From the other side of the balance sheet, it is total assets less current liabilities that bear no interest.',
      '- The **cost of capital** covers the owners as well. Ordinary accounts show interest, but are silent about what shareholders expect.',
      '',
      'Above nil, new wealth has been created. Below nil, wealth has been used up, whatever the income statement may say. EVA is thus a form of residual income, with profit after tax, the average cost of all funds and some accounts adjusted.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From the accounts to EVA',
    steps: [
      { title: 'Cost of equity', md: 'Capital asset pricing model: **risk-free rate + beta × (market return − risk-free rate)**. Beta shows how strongly the share moves with the market. Use the beta that the question gives for the year.' },
      { title: 'Cost of loans', md: 'Interest saves tax. **Interest rate × (1 − tax rate)**.' },
      { title: 'Average cost', md: 'Weigh each cost by its amount: this is the weighted average cost of capital (WACC).' },
      { title: 'Operating profit after tax', md: 'Profit before interest and tax × (1 − tax rate). Starting from net profit, add back interest × (1 − tax rate). If only the **financial leverage** is known, use it: leverage = profit before interest and tax ÷ profit after interest. With interest of ₹ 1,00,000 and a leverage of 1.25, the profit after interest is ₹ 1,00,000 ÷ 0.25 = ₹ 4,00,000, and before interest ₹ 5,00,000.' },
      { title: 'EVA', md: 'Take the WACC on all the capital employed off that profit.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Kaveri Ceramics',
    md: [
      `Profit before interest and tax ${r(FIRM.pbit)}. Shareholders’ funds ${r(FIRM.equity)}, ${FIRM.interest}% loan ${r(FIRM.debt)}. Income tax ${FIRM.tax}%. Government bonds pay ${FIRM.riskFree}%, the market returns ${FIRM.market}%, and the beta is ${FIRM.beta}.`,
      '',
      `The income statement shows a net profit of ${r(K.net)}. Of this, only **${r(K.eva)}** is value added: the shareholders could have earned ${K.ke}% on their ${r(FIRM.equity)} elsewhere at the same risk.`,
      '',
      `**Check from net profit:** ${r(K.net)} + interest ${r(K.interest)} × 70% = ${r(K.nopat)}, the same operating profit after tax.`,
    ].join('\n'),
    table: {
      caption: 'Economic value added for the year',
      head: ['Step', 'Working', 'Result'],
      rows: [
        ['Cost of equity', `7% + 1.25 × (15% − 7%)`, `${K.ke}%`],
        ['Cost of loan after tax', '10% × 70%', `${K.kd}%`],
        ['Average cost', '17% × 90 ÷ 120 + 7% × 30 ÷ 120', `${K.rate}%`],
        ['Operating profit after tax', `${r(FIRM.pbit)} × 70%`, r(K.nopat)],
        ['Capital charge', `${K.rate}% of ${r(K.capital)}`, r(K.charge)],
        ['**EVA**', '', `**${r(K.eva)}**`],
      ].map((x) => [x[0] as string, x[1] || 'Profit less charge', x[2] as string]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Four roads to a higher EVA**',
      '1. Earn more from the capital already in use: less waste, better prices, fuller machines.',
      '2. Put in new capital wherever it earns more than it costs, even if less than the present rate.',
      '3. Take capital out of uses that earn less than it costs: idle stock, spare land, weak products.',
      '4. Lower the average cost of the funds, for example with a sensible amount of debt.',
      '',
      '**Adjustments.** Accounts charge research, training and the building of a brand to the year in which the money is spent. Their fruits come later. For EVA, such spending may be added back, treated as an investment and written off over some years. In the first years profit goes up by the part not yet used, and the capital goes up too, so it must earn its cost. If a firm spends the same every year, the write-offs in time equal the spending, and only the larger capital remains. Keep the list short. Many adjustments make the figure hard to explain.',
      '',
      '**Where to use it.** Any unit with its own profit and capital can be an EVA centre: a division, a product line, even one large customer. But it is an amount, so large units show large figures. And it covers a single year, so by itself it may still tempt managers to put things off.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**The balanced scorecard**',
      'A pilot does not fly by the fuel gauge alone. Robert Kaplan and David Norton proposed in 1992 that a firm, too, should watch more than one dial. A **balanced scorecard** turns the strategy into a few aims, each with a measure, a target and a project, seen from four sides:',
      '',
      '- **Financial**: how do we look to the owners? EVA, growth of sales, cash flow.',
      '- **Customer**: how do buyers see us? Buyers who come back, complaints, share of the market.',
      '- **Internal process**: what must we do really well? It covers three processes: **innovation** (new products), **operations** (pieces right the first time, delivery time) and **service after the sale**.',
      '- **Learning and growth**: how do we stay able to improve? Skills, information systems, content staff.',
      '',
      'It is balanced between money and other measures, between outside and inside, and between **lag indicators**, which show what has happened (profit), and **lead indicators**, which point to what will happen (trained staff).',
      '',
      '**A chain of causes.** The sides are linked: trained people → better work → content customers → better results. Drawn on a page, this is a strategy map. Each link is only an assumption, and the figures of the coming years test it.',
      '',
      '**What goes wrong.** Too many measures. Measures chosen because the figures lie at hand. A scorecard copied from another firm with another strategy. No support from the top. And in bodies such as hospitals or libraries, money put first where service is the aim.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'example',
    title: 'From scorecard to pay',
    md: [
      '**Variable pay** rises and falls with results and must be earned again each year. A rise in basic salary stays for good. A usual plan gives each measure a **weight**, adds up the weighted points, and pays:',
      '',
      '- nothing below a **threshold**,',
      '- the agreed bonus at the **target**, with even steps in between,',
      '- no more than a **maximum**.',
      '',
      'Say the threshold of 80 points pays ₹ 60,000 and the target of 100 points pays ₹ 1,60,000. A manager with 92 points gets ₹ 60,000 + 12 × ₹ 1,00,000 ÷ 20 = **₹ 1,20,000**.',
      '',
      '**Use it with care.** People do what is counted. Reward only what the person can influence, test the measures for a year before money hangs on them, and watch the edges: just below the threshold, and beyond the maximum, extra effort may bring nothing.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why hold back a part of the bonus?**',
      'Paid in full each March, a bonus invites a manager to polish one year at the cost of the next. Many plans built on EVA therefore keep a **bonus account**. Each year’s share goes in, a loss is taken out, and only a part of the balance is paid. A manager who leaves trouble behind then pays for it, much like an owner would.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Economic value added (EVA)', 'Operating profit after tax − average cost of capital × capital employed.', '₹ 21,00,000 − 14.5% of ₹ 1,20,00,000 = ₹ 3,60,000.', 'Taking interest off the profit as well.'),
  card('c1', 'Negative EVA beside a net profit', 'The firm earns something, but less than its capital could earn elsewhere at the same risk.', 'Net profit ₹ 50,000 on ₹ 10,00,000 of own money.', 'Saying that a profit always means new wealth.'),
  card('c1', 'EVA and residual income', 'The same idea. EVA takes profit after tax, the average cost of all funds, and some adjusted accounts.', 'Residual income of a division uses profit before tax and a set rate.', 'Treating them as opposites.'),
  card('c2', 'Capital asset pricing model', 'Cost of equity = risk-free rate + beta × (market return − risk-free rate).', '7% + 1.25 × 8% = 17%.', 'Multiplying beta by the whole market return.'),
  card('c2', 'Market risk premium', 'Market return less the risk-free rate. Read whether the question gives the premium or the market return.', 'Market 15%, bonds 7%: premium 8%.', 'Taking off the risk-free rate a second time.'),
  card('c2', 'Cost of a loan after tax', 'Interest rate × (1 − tax rate), because interest is allowed as an expense.', '10% at a tax of 30%: 7%.', 'Lowering the cost of equity for tax too.'),
  card('c2', 'Weighted average cost of capital', 'Cost of each source × its share of the capital, added up.', '17% × 75% + 7% × 25% = 14.5%.', 'Taking the plain average of the rates.'),
  card('c3', 'From net profit to operating profit after tax', 'Add back interest × (1 − tax rate).', '₹ 18,90,000 + ₹ 3,00,000 × 70% = ₹ 21,00,000.', 'Adding back the interest before tax.'),
  card('c3', 'Capital employed for EVA', 'Shareholders’ funds + loans, or total assets less current liabilities that bear no interest.', '₹ 90,00,000 + ₹ 30,00,000.', 'Using shareholders’ funds alone with the average cost.'),
  card('c3', 'Profit from the financial leverage', 'Leverage = profit before interest and tax ÷ profit after interest. Profit after interest = interest ÷ (leverage − 1).', 'Interest ₹ 1,00,000, leverage 1.25: ₹ 4,00,000 after interest, ₹ 5,00,000 before.', 'Multiplying the interest by the leverage.'),
  card('c4', 'Research as an investment', 'Add the spending back to profit, take off this year’s part, and add it to capital.', '₹ 8,00,000 over 4 years: profit up by ₹ 6,00,000.', 'Forgetting the charge on the added capital.'),
  card('c4', 'Four roads to a higher EVA', 'More profit from present capital, new capital above its cost, capital taken out of poor uses, cheaper funds.', 'Land earning 5% is sold when capital costs 14.5%.', 'Refusing a project only because it earns less than the present rate.'),
  card('c5', 'Four perspectives of the balanced scorecard', 'Financial, customer, internal process, learning and growth.', 'EVA; repeat orders; pieces right the first time; hours of training.', 'Thinking that it drops the financial view.'),
  card('c5', 'Objective, measure, target, initiative', 'What we want, how we read it, how much by when, and the project to get there.', 'Be punctual; parcels on time; 97% by March; route software.', 'Writing measures without targets.'),
  card('c6', 'Lead and lag indicators', 'Lead: moves early and points ahead. Lag: shows the outcome of past work.', 'Training is a lead indicator, yearly profit a lag indicator.', 'Watching lag indicators only.'),
  card('c6', 'Strategy map', 'A drawing of the aims and of how each supports the next, usually from learning up to the financial results.', 'Skills → fewer faults → content buyers → profit.', 'Treating the links as proven facts.'),
  card('c7', 'Threshold, target, maximum', 'No bonus below the first, the agreed bonus at the second, no more beyond the third.', '92 points between 80 (₹ 60,000) and 100 (₹ 1,60,000): ₹ 1,20,000.', 'Paying 92% of the target bonus.'),
  card('c7', 'Bonus account', 'Shares of good years go in, losses are taken out, and only a part is paid each year.', 'One-third of the balance is paid out.', 'Forgetting that the rest is still at risk.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A firm without loans has a net profit of ₹ 12,00,000 and capital of ₹ 80,00,000 that costs 14%. It borrows ₹ 20,00,000 at 10% to pay back shareholders the same amount. Tax is 30%. The cost of equity rises to 15%, as the owners now bear more risk. What happens to its economic value added?',
    hints: ['Does operating profit after tax change?', 'Work out the average cost of capital with the loan.'],
    working: 'Operating profit after tax stays ₹ 12,00,000. Before: 14% of ₹ 80,00,000 = ₹ 11,20,000, EVA ₹ 80,000. After: 15% of ₹ 60,00,000 + 7% of ₹ 20,00,000 = ₹ 10,40,000, EVA ₹ 1,60,000.',
    explanation: 'It rises from ₹ 80,000 to ₹ 1,60,000. The business earns the same, and its funds cost ₹ 80,000 less.',
    choices: [
      ['It falls, because interest lowers the profit', 'Took interest off the profit used for EVA.', 'EVA starts from profit before interest. The loan enters through the capital charge.', 'key'],
      ['It stays the same, because the business is unchanged', 'Forgot the change in the cost of funds.', 'Operating profit is the same, but the capital charge is not.'],
      'It rises by ₹ 80,000',
      ['It rises by ₹ 1,40,000', 'Kept the cost of equity at 14%.', 'At 14% the charge would be ₹ 9,80,000. The owners now ask for 15%.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A pharma company has begun this year to spend heavily on research and shows a low EVA. A rival that does no research shows a high one. Research is charged at once. What would the usual adjustment do?',
    hints: ['Where does research go after the adjustment?'],
    working: 'Research becomes an investment, written off over years. The first company’s profit of this year rises by the part not yet used, and its capital grows too.',
    explanation: 'It narrows or turns round the gap, because the first company’s spending is spread over the years that gain from it.',
    choices: [
      ['Lower the EVA of the company that does research', 'Looked only at the larger capital.', 'In the first years, the profit added back is larger than the extra charge for capital.', 'key'],
      'Show the company that does research in a fairer light',
      ['Change nothing, as the money is spent anyway', 'Looked at cash.', 'EVA is built on profit and capital, and both change.'],
      ['Reward the rival for the research it saved', 'Took the adjustment the wrong way round.', 'The rival has no research to spread. Its figure does not change.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A school-bus company wants “children who arrive safely and on time”. Which line of its scorecard is complete?',
    hints: ['A complete line has an aim, a measure, a level with a date, and a project.'],
    working: 'Aim, measure, target and initiative must all be there.',
    explanation: 'Only one line says what is wanted, how it is read, how much by when, and what will be done.',
    choices: [
      ['Punctual buses; share of buses on time; drivers’ training', 'Overlooked the missing target.', 'Nobody can tell whether the aim has been reached.', 'key'],
      ['Punctual buses; 98% by June; drivers’ training', 'Overlooked the missing measure.', '98% of what? The measure has to be named.'],
      ['Punctual buses; share of buses on time; 98% by June', 'Overlooked the missing project.', 'Nothing is said about how the firm will get there.'],
      'Punctual buses; share of buses on time; 98% by June; new routes',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A manager scores 79 points on a scorecard whose threshold is 80. The threshold pays ₹ 1,00,000. Two weeks before the year ends, one more point could be won only by giving large customers goods at a loss of ₹ 1,50,000. What does this show?',
    hints: ['What does one more point bring the manager, and what does it cost the firm?'],
    working: 'For the manager one point is worth ₹ 1,00,000. The firm pays that bonus and loses ₹ 1,50,000 on the sales.',
    explanation: 'The jump at the threshold tempts the manager to harm the firm. A bonus that starts from nil and rises evenly would take the temptation away.',
    choices: [
      'The jump at the threshold rewards a harmful sale',
      ['The threshold is too low for a good manager', 'Looked at the level and not at the jump.', 'Any level with such a jump tempts those who are just below it.', 'key'],
      ['The manager will act for the firm, as pay follows points', 'Trusted that points and value always agree.', 'Here one point costs the firm ₹ 2,50,000 in all.'],
      ['A maximum on the bonus would prevent this', 'Chose the wrong end of the scale.', 'A maximum matters to those far above the target.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A director says: “Our shareholders got no dividend this year, so their money cost us nothing. Only the bank loan has a cost.” What is the best reply?',
    hints: ['What could the shareholders have done with their money?'],
    working: 'The cost of equity is what the shareholders could earn elsewhere at the same risk. It does not depend on what is paid out.',
    explanation: 'The money has a cost all the same: the return that the shareholders give up elsewhere.',
    choices: [
      ['Right: without a dividend, equity is free', 'Took the cost of equity as a payment.', 'It is a return forgone. If it is not earned, the shareholders are poorer than they could be.', 'key'],
      ['Wrong: equity costs as much as the bank loan', 'Gave both sources one price.', 'Shareholders bear more risk than the bank, so they expect more.'],
      ['Wrong: equity will cost only next year’s dividend', 'Still took the cost as a payment.', 'Growth in the value of the shares counts as well as dividends.'],
      'Wrong: equity costs what holders could earn elsewhere',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: profit after paying for all capital'),
  cardsLevel(T, 2, 'Cards: value, capital and the four views'),
  questionLevel(T, 3, 'recognition', 'Know the ideas', 10, 0.8, {
    templateIds: ['C47.true-economic-value-added', 'C47.which-perspective', 'C47.false-about-scorecards', 'C47.true-variable-pay', 'C47.match-scorecard-words'],
  }),
  questionLevel(T, 4, 'practice', 'First steps', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 5, 'guided', 'The cost of capital and EVA, step by step', 8, 0.7, {
    templateIds: ['C47.cost-of-equity-from-beta', 'C47.weighted-average-cost', 'C47.eva-of-a-year', 'C47.eva-from-net-profit', 'C47.eva-from-total-assets'],
    handwrittenIds: hwIds(T, 5),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Economic value added', 10, 0.7, {
    templateIds: ['C47.capital-behind-an-eva', 'C47.operating-profit-for-an-eva-target', 'C47.eva-from-net-profit', 'C47.how-does-it-raise-value-added', 'C47.three-statements-on-adjustments'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Scorecards and bonuses', 10, 0.7, {
    templateIds: ['C47.score-from-four-perspectives', 'C47.bonus-between-threshold-and-target', 'C47.tf-chain-of-causes', 'C47.which-inner-process', 'C47.where-the-chain-breaks'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Economic value added (EVA)', definition: 'Operating profit after tax less a charge for all the capital employed, at its average cost.' },
  { term: 'NOPAT', definition: 'Net operating profit after tax: profit before interest, less income tax on it.' },
  { term: 'Financial leverage', definition: 'Profit before interest and tax divided by profit after interest but before tax. It shows how strongly interest weighs on the profit.' },
  { term: 'Capital charge', definition: 'Capital employed × weighted average cost of capital.' },
  { term: 'Risk-free rate', definition: 'The return on a safe investment, usually government bonds.' },
  { term: 'Beta', definition: 'A number that shows how strongly a share moves with the whole market. The market itself has a beta of 1.' },
  { term: 'Market risk premium', definition: 'The return of the market above the risk-free rate.' },
  { term: 'Weighted average cost of capital (WACC)', definition: 'The average of the costs of equity and loans, weighed by their amounts.' },
  { term: 'EVA centre', definition: 'A part of a firm whose own profit and capital are known, so that its EVA can be worked out.' },
  { term: 'Balanced scorecard', definition: 'A short set of linked measures that shows a strategy from four sides: financial, customer, internal process, and learning and growth.' },
  { term: 'Lead indicator', definition: 'A measure that moves early and points to later results.' },
  { term: 'Lag indicator', definition: 'A measure that shows the outcome of what was done before.' },
  { term: 'Strategy map', definition: 'A drawing of how the aims in the four perspectives support one another.' },
  { term: 'Variable pay', definition: 'The part of pay that depends on results and has to be earned again each year.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M8',
    unitTitle: 'Divisional performance measurement',
    title: 'Economic value added and the balanced scorecard',
    summary:
      'Why a profit may still destroy value; the cost of equity and loans and their weighted average; economic value added from operating or from net profit, with research treated as an investment; the roads to a higher figure; the balanced scorecard with its four perspectives, its chain of causes and its lead and lag measures; and bonus plans built on such results.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
