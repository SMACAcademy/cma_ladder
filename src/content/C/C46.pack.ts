/**
 * C46 Divisions: DuPont analysis, ROI and residual income: the topic pack. Why firms work in divisions, return on
 * equity in three and in five factors, return on investment and its base, residual income, and what each measure
 * makes a manager do.
 */
import { dupont, residualIncome, roi } from '@/engine/costing/divisions';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C46';

const concepts: Concept[] = [
  { id: 'c1', title: 'Running a firm in divisions', oneLiner: 'Decisions are handed to managers near the facts, which brings speed and training but may set one division against the firm.', links: ['c4', 'c7'] },
  { id: 'c2', title: 'Return on equity in three factors', oneLiner: 'Margin × asset turnover × equity multiplier shows whether a return comes from good work or from borrowing.', links: ['c3', 'c4'] },
  { id: 'c3', title: 'Five factors: interest and tax apart', oneLiner: 'The net margin splits into operating margin, what interest leaves and what tax leaves.', links: ['c2'] },
  { id: 'c4', title: 'Return on investment', oneLiner: 'Operating profit as a percentage of the assets used, which is margin × turnover of those assets.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'Which profit, which assets?', oneLiner: 'The base decides the answer: opening, average or gross value, and only what the manager controls.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Residual income', oneLiner: 'The rupees left after the assets have earned the return that the company requires.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'What each measure makes managers do', oneLiner: 'A manager judged by a rate may refuse a good project; one judged by residual income gains by taking it.', links: ['c6', 'c1'] },
];

// ---------------------------------------------------------------- the worked example

/** Suvarna Kitchens: two divisions and one project each, cost of capital 14%. */
export const RATE = 14;
export const STEEL = { assets: 50_00_000, profit: 12_00_000, sales: 1_20_00_000, project: { cost: 10_00_000, profit: 1_80_000 } };
export const GLASS = { assets: 80_00_000, profit: 8_00_000, sales: 1_00_00_000, project: { cost: 10_00_000, profit: 1_20_000 } };
type Division = typeof STEEL;
export const before = (d: Division) => ({ roi: roi(d.profit, d.assets), ri: residualIncome(d.profit, d.assets, RATE) });
export const after = (d: Division) => {
  const [p, a] = [d.profit + d.project.profit, d.assets + d.project.cost];
  return { roi: roi(p, a), ri: residualIncome(p, a, RATE) };
};
/** The company as a whole: three factors. */
export const FIRM = { sales: 60_00_000, netProfit: 3_60_000, assets: 40_00_000, equity: 16_00_000 };
export const FACTORS = dupont(FIRM);

const signed = (x: number) => (x < 0 ? `−${r(-x)}` : r(x));
const pct = (x: number) => `${Math.round(x * 100) / 100}%`;
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'Suppose Meenakshi Mills repays loans of ₹ 8,00,000 by selling idle assets at book value. Sales, net profit and equity stay the same. What happens to its return on equity?',
    conventions: ['Before: sales ₹ 60,00,000, net profit ₹ 3,60,000, total assets ₹ 40,00,000, equity ₹ 16,00,000.', 'Ignore the interest saved.'],
    hints: ['Return on equity is net profit ÷ equity. Has either changed?'],
    working: 'Turnover rises from 1.5 to 1.875, and the multiplier falls from 2.5 to 2. The product with 6% is 22.5% before and after.',
    explanation: 'It stays at 22.5%. Better use of assets and less borrowing cancel out in the figure, but the firm is now safer.',
    choices: [
      ['It rises, because assets are turned over faster', 'Looked at one factor only.', 'The equity multiplier falls at the same time, because debt has been repaid.', 'key'],
      ['It falls, because there is less borrowing', 'Looked at one factor only.', 'The asset turnover rises at the same time.'],
      'It stays the same, with less risk',
      ['It stays the same, with more risk', 'Read the smaller multiplier as more risk.', 'Less of the assets is paid for with loans.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `The head of the Steel division is offered another project: it costs ${r(5_00_000)} and earns ${r(65_000)} a year. The company asks for ${RATE}%. What will the head decide if judged by residual income?`,
    hints: [`What charge would ${r(5_00_000)} of new assets bring?`],
    working: `Charge: ${RATE}% of ${r(5_00_000)} = ${r(70_000)}. The project earns ${r(65_000)}, so residual income would fall by ${r(5000)}.`,
    explanation: 'The head refuses, and that is right for the company too: 13% is less than capital costs.',
    choices: [
      'Refuse it, as residual income falls by ₹ 5,000',
      ['Accept it, as profit rises by ₹ 65,000', 'Forgot the charge for the new assets.', 'Every rupee of assets has to earn 14 paise first.', 'key'],
      ['Refuse it only because it earns less than the present 24%', 'Judged it by return on investment.', 'Residual income compares it with 14%, not with 24%.'],
      ['Accept it, as residual income rises by ₹ 65,000', 'Took the profit of the project as its residual income.', 'The charge of ₹ 70,000 must come off.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One firm, many bosses**',
      'Suvarna Kitchens began with one workshop and one owner who decided everything. Now it sells steel pans in Pune and glassware in Surat, and nobody can know both markets well enough. So the firm is split into **divisions**, by product, region or type of customer, and the head of each may decide. This is **decentralisation**: the power to decide is passed down, not just the work.',
      '',
      '**What it brings**',
      '- Decisions are quicker and rest on local facts.',
      '- Managers learn by carrying real responsibility, and like their work better.',
      '- The top has time for long-range plans, and looks only at the exceptions.',
      '- Divisions can be compared with one another.',
      '',
      '**What it costs**',
      '- A division may help itself and hurt the firm. We then say that **goal congruence** is lost.',
      '- Work may be done twice, and training and wrong decisions cost money.',
      '- It needs better reports, and some senior people find it hard to let go.',
      '',
      'Nearly every firm sits somewhere between the two extremes. Many hand down prices and hiring but keep cash and large purchases at head office. The top can hand down authority, but it stays answerable. So it needs a fair measure of each division.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Where does a return come from? The DuPont analysis**',
      'The owners of a firm look at **return on equity** = net profit ÷ equity. The chemical company DuPont made it usual, about a hundred years ago, to split a return into its factors:',
      '',
      '**Return on equity = net profit ÷ sales × sales ÷ total assets × total assets ÷ equity**',
      '',
      '- **Net profit margin**: how much of each rupee of sales is kept.',
      '- **Asset turnover**: how many rupees of sales each rupee of assets brings.',
      '- **Equity multiplier**: how many rupees of assets stand on each rupee of the owners. It is 1 without any liabilities, and grows with borrowing (financial leverage).',
      '',
      `Take Meenakshi Mills: sales ${r(FIRM.sales)}, net profit ${r(FIRM.netProfit)}, total assets ${r(FIRM.assets)}, equity ${r(FIRM.equity)}. Margin ${pct(FACTORS.margin)} × turnover ${FACTORS.turnover} × multiplier ${FACTORS.multiplier} = **${pct(FACTORS.roe)}**. The assets earn only ${pct(FACTORS.margin * FACTORS.turnover)}. The rest of the return to owners comes from working with other people’s money.`,
      '',
      '**Five factors.** To see more, split the margin as well:',
      '',
      'operating profit ÷ sales (**operating margin**) × profit before tax ÷ operating profit (**interest burden**) × net profit ÷ profit before tax (**tax burden**).',
      '',
      'Mind the names: both burden ratios show what is **left**. A tax burden of 70% means that tax takes 30%. A higher figure is better.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why split a figure that we already know?**',
      'Two firms may both earn 18% for their owners. One does it with fine products, the other with a mountain of debt. In a bad year the first earns less, while the second may not be able to pay its interest. A return that rises only because of the multiplier is not a sign of better work.',
      '',
      'The analysis has its limits. It rests on accounting figures, with all their estimates. And it tells you **which** factor is weak, but not **why**, nor what a good level would be. Compare with other years and with firms of the same trade.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Return on investment (ROI)**',
      'A division has no shares of its own, and its head does not choose the loans or the tax rate. So its profit is taken **before interest and tax**, and compared with the assets that the division uses:',
      '',
      '**ROI = operating profit ÷ operating assets = margin on sales × turnover of assets**',
      '',
      'It can be raised by a better margin, by more sales from the same assets, or by the same sales from fewer assets.',
      '',
      '**Choose the base with care**',
      '- **Operating** assets only: plant, stocks and debtors in use. Leave out land held for the future.',
      '- **Book value** (after depreciation) agrees with the balance sheet, but it shrinks every year. The same profit then looks better and better, and a manager may cling to old machines. **Gross cost** takes away this effect of age. It is the larger base, so the rate comes out lower. **Replacement cost** also deals with rising prices: a division that bought early, when machines were cheap, has no advantage.',
      '- Opening, closing or **average** value? Use what the question names.',
      '- Paying cash for a machine only changes one asset into another. The total of **net assets** moves only with a profit or a loss, or with money that comes in or goes out.',
      '- To judge the **manager**, count only the costs and assets that this person controls. To judge the **division** as a business, take in its share of head office costs as well. A good manager can be in charge of a poor division.',
      '',
      '**Residual income (RI)**',
      '**Residual income = operating profit − required rate × operating assets**',
      '',
      'The charge stands for the return that the company could get elsewhere, usually its cost of capital. It is not paid to anybody. It is a notional cost, also called imputed interest. A positive figure means that the division has earned more than its assets had to bring.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Judging a new project under both measures',
    steps: [
      { title: 'Now', md: 'Work out ROI and residual income before the project.' },
      { title: 'Then', md: 'Add the profit of the project to the profit (after depreciation), and its cost to the assets. Work out both again.' },
      { title: 'The manager’s choice', md: 'Under ROI the project is taken if it earns more than the **present ROI**. Under residual income it is taken if it earns more than the **required rate**.' },
      { title: 'The company’s interest', md: 'The company gains if the project earns more than the cost of capital. Compare this with the manager’s choice.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: two divisions, two projects',
    md: [
      `Suvarna Kitchens asks for ${RATE}%. Its Steel division earns ${r(STEEL.profit)} on assets of ${r(STEEL.assets)}, and Glass earns ${r(GLASS.profit)} on ${r(GLASS.assets)}. Each may spend ${r(10_00_000)} on a project. The one in Steel would earn ${r(STEEL.project.profit)} a year (18%), the one in Glass ${r(GLASS.project.profit)} (12%).`,
      '',
      `If ROI is the measure, the head of Steel **refuses** 18%, because it pulls the average down from 24%. The head of Glass **accepts** 12%, because it lifts the average from 10%. The company gets the worse project and misses the better one.`,
      '',
      `Under residual income both heads choose as the company would. Steel gains ${r(after(STEEL).ri - before(STEEL).ri)}, and Glass would lose ${r(before(GLASS).ri - after(GLASS).ri)}.`,
    ].join('\n'),
    table: {
      caption: `Both measures before and after the project (required rate ${RATE}%)`,
      head: ['Figure', 'Steel: now', 'Steel: with project', 'Glass: now', 'Glass: with project'],
      rows: [
        ['Profit', r(STEEL.profit), r(STEEL.profit + STEEL.project.profit), r(GLASS.profit), r(GLASS.profit + GLASS.project.profit)],
        ['Assets', r(STEEL.assets), r(STEEL.assets + STEEL.project.cost), r(GLASS.assets), r(GLASS.assets + GLASS.project.cost)],
        ['ROI', pct(before(STEEL).roi), pct(after(STEEL).roi), pct(before(GLASS).roi), pct(after(GLASS).roi)],
        ['Residual income', signed(before(STEEL).ri), signed(after(STEEL).ri), signed(before(GLASS).ri), signed(after(GLASS).ri)],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'ROI and residual income side by side',
      head: ['Point', 'ROI', 'Residual income'],
      rows: [
        ['Form', 'A percentage', 'An amount in rupees'],
        ['Comparing divisions of different size', 'Easy', 'Hard: a large division earns more rupees. Set each a target that fits its size'],
        ['Projects between the required rate and the present ROI', 'Refused, though the company would gain', 'Accepted'],
        ['Different risks', 'One rate for all', 'Each division or asset can have a rate of its own'],
        ['Effect of old assets', 'Rises as book value falls', 'Rises too, as the charge falls'],
        ['Short-sightedness', 'Cutting training or repairs lifts it this year', 'The same'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why do so many firms still use ROI?**',
      'It ties in with the published accounts, everybody understands a percentage, and it can be set beside other firms. A sensible company uses both: ROI to compare, residual income to decide. It looks at several years, and at things that no profit figure shows, such as customers and staff. The next topic takes up this thought.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Decentralisation', 'Handing the power to decide down to managers of divisions or branches, not just the work.', 'The head of the Surat division sets glassware prices.', 'Calling every branch office a decentralised unit.'),
  card('c1', 'Gains of working in divisions', 'Quick decisions on local facts, training and motivation of managers, time for strategy at the top, and comparison between divisions.', 'A price is cut the day the rains fail.', 'Forgetting that the top stays answerable for the results.'),
  card('c1', 'Drawbacks of working in divisions', 'Loss of goal congruence, work done twice, cost of training and mistakes, and more need for reports.', 'Six divisions run six payroll offices.', 'Naming only the gains.'),
  card('c1', 'Goal congruence', 'What is good for a manager’s own figures is also good for the company.', 'A bonus on residual income favours the projects that the company wants.', 'Taking it to mean equal targets for all.'),
  card('c2', 'Return on equity in three factors', 'Net profit ÷ sales × sales ÷ total assets × total assets ÷ equity.', '6% × 1.5 × 2.5 = 22.5%.', 'Adding the factors.'),
  card('c2', 'Equity multiplier', 'Total assets ÷ equity. It is 1 without liabilities, and rises with borrowing.', 'Liabilities pay for 60% of assets: 100 ÷ 40 = 2.5.', 'Dividing by the share of debt.'),
  card('c2', 'A return on equity that rises through the multiplier only', 'The business earns no more on its assets. The owners carry more risk.', 'Multiplier 1.5 to 2, margin and turnover unchanged.', 'Praising the managers for it.'),
  card('c3', 'Five factors of return on equity', 'Operating margin × interest burden × tax burden × asset turnover × equity multiplier.', '15% × 0.75 × 0.8 × 2 × 2 = 36%.', 'Taking interest and tax rates together off the operating profit.'),
  card('c3', 'Interest burden and tax burden', 'Interest burden: profit before tax ÷ operating profit. Tax burden: net profit ÷ profit before tax. Both show what is left.', 'Tax of 30% gives a tax burden of 70%.', 'Reading 70% as the share that is paid.'),
  card('c4', 'Return on investment of a division', 'Operating profit (before interest and tax) ÷ operating assets = margin × asset turnover.', '10% × 2.4 = 24%.', 'Using the profit after interest and tax.'),
  card('c4', 'Three ways to raise return on investment', 'Raise the margin, sell more from the same assets, or make the same sales with fewer assets.', 'Idle stock is sold and the cash sent to head office.', 'Thinking only of cutting costs.'),
  card('c5', 'Book value or gross cost as the base', 'Book value shrinks with depreciation, so the rate rises with age. Gross cost keeps the base steady.', '₹ 1,28,000 on ₹ 12,80,000 is 10%, on ₹ 8,00,000 it is 16%.', 'Praising a division whose machines have merely grown old.'),
  card('c5', 'Manager or division?', 'The manager is judged on costs and assets that can be controlled. The division also bears its share of head office costs.', 'Rent fixed by head office is left out for the manager.', 'Blaming a manager for an allotted cost.'),
  card('c6', 'Residual income', 'Operating profit − required rate × operating assets.', '₹ 12,00,000 − 14% of ₹ 50,00,000 = ₹ 5,00,000.', 'Taking the rate off the profit instead of the assets.'),
  card('c6', 'The charge in residual income', 'A notional cost of the assets used, at the company’s required rate or cost of capital. Riskier assets can bear a higher rate.', 'Plant at 15%, stocks at 10%.', 'Looking for it among the payments.'),
  card('c7', 'When return on investment misleads', 'When the project’s return lies between the present rate of the division and the cost of capital.', 'Present 24%, project 18%, cost of capital 14%: refused, though the company would gain.', 'Comparing the project with one of the two rates only.'),
  card('c7', 'Acting for this year only', 'Cutting repairs, training or useful assets lifts both measures now and costs more later.', 'A machine is sold that must be bought again in 18 months.', 'Thinking that residual income cures this.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Two divisions run the same machines, bought at the same price, and earn the same profit. One was set up four years ago, the other last year. Head office works out ROI and residual income on book value. What will it find?',
    hints: ['Which division has the smaller book value?', 'What does that do to the charge?'],
    working: 'Four years of depreciation leave the old division a smaller base. Its ROI is higher. Its charge is lower too, so its residual income is also higher.',
    explanation: 'Both measures favour the old division. Residual income does not cure the effect of age. Gross or replacement cost as a base would help.',
    choices: [
      ['ROI favours the old one; residual income is fair to both', 'Took residual income as free from the effect of age.', 'The charge is worked out on the same shrinking book value.', 'key'],
      ['Both measures favour the new division', 'Turned the effect of depreciation round.', 'A larger base makes both measures lower for the same profit.'],
      'Both measures favour the old division',
      ['Neither measure favours one, as the profits are equal', 'Looked at the profit alone.', 'The book values differ, and both measures use them.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Two shops both earn 30% on equity. Shop A: margin 20%, asset turnover 0.5, equity multiplier 3. Shop B: margin 10%, asset turnover 3, equity multiplier 1. Business is slow next year. Which shop’s owners should worry more?',
    hints: ['What does a multiplier of 1 say about loans?'],
    working: 'A multiplier of 1 means that all assets are paid for by the owners. With a multiplier of 3, two-thirds of the assets are paid for by others, who may want interest and repayment even in a slow year.',
    explanation: 'The owners of A. Shop B has no liabilities at all, so no lender presses it.',
    choices: [
      'Those of A, whose assets are mostly paid for by others',
      ['Those of B, whose margin is only half as large', 'Judged the risk by the margin.', 'A thinner margin is made good by fast turnover. The danger lies in the debts.', 'key'],
      ['Those of both equally, as both earn 30%', 'Took equal returns as equal risks.', 'The same return is reached with and without borrowing.'],
      ['Those of B, whose owners paid for everything', 'Read a multiplier of 1 as a weakness.', 'A shop without debts can wait for better days.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A division earns ₹ 30,00,000 on assets of ₹ 1,20,00,000. Capital costs 13%. The manager gets a bonus only if ROI does not fall. A project costing ₹ 20,00,000 would earn ₹ 4,40,000 a year. What does the company lose each year if the manager acts for the bonus?',
    conventions: ['Take the profit of a year only, after depreciation.'],
    hints: ['Would the manager take the project?', 'What would it add to residual income?'],
    working: 'Present ROI 25%, project 22%: refused. For the company it earns ₹ 4,40,000 against a capital cost of 13% × ₹ 20,00,000 = ₹ 2,60,000.',
    explanation: 'The project is refused, and the company forgoes ₹ 1,80,000 a year over the cost of its capital.',
    choices: [
      ['Nothing, as the project would lower ROI', 'Judged by the manager’s measure.', '22% is well above the 13% that capital costs.', 'key'],
      ['₹ 4,40,000', 'Forgot what the capital costs.', 'The ₹ 20,00,000 could earn 13% elsewhere.'],
      ['₹ 60,000', 'Compared the project with the present 25%.', 'The company needs only 13%, so the loss is measured from there.'],
      '₹ 1,80,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A stationer has an operating margin of 6% and turns its operating assets over 2.5 times a year. It can either raise the margin to 7% or the turnover to 3. Which step gives the higher ROI?',
    hints: ['Multiply margin by turnover in both cases.'],
    working: 'Now 6% × 2.5 = 15%. With a margin of 7%: 17.5%. With a turnover of 3: 18%.',
    explanation: 'The faster turnover: 18% against 17.5%.',
    choices: [
      ['The higher margin: 17.5%', 'Did not work out the other step.', '6% × 3 = 18%, which is more.', 'key'],
      'The faster turnover: 18%',
      ['Both give the same: 9.5%', 'Added margin and turnover.', 'They are multiplied.'],
      ['Neither changes ROI: 15%', 'Kept the present figures.', 'Each step raises one of the two factors.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A company lets its divisions buy where they like. The Pumps division buys castings outside at ₹ 480. The Foundry division of the same company has idle furnaces and could make them for ₹ 350 of extra cost, but asks ₹ 520. Pumps needs 1,000 castings. What is wrong, and what does it cost?',
    hints: ['Look at the company as a whole: what does it pay, and what would it cost to make them?'],
    working: 'Each casting bought outside costs the company ₹ 480 instead of ₹ 350: ₹ 130 × 1,000 = ₹ 1,30,000.',
    explanation: 'Goal congruence is lost. Both heads act sensibly for their own figures, and the company loses ₹ 1,30,000.',
    choices: [
      ['Nothing is wrong: Pumps saves ₹ 40,000', 'Looked at one division only.', '₹ 520 would stay inside the company. What counts is the extra cost of ₹ 350.', 'key'],
      ['Work is done twice: ₹ 3,50,000', 'Named the wrong drawback.', 'The castings are made once. They are made in the wrong place.'],
      ['Foundry is slow to decide: ₹ 1,70,000', 'Took the profit that Foundry asks for as the loss.', 'That is ₹ 520 − ₹ 350, a payment between two pockets of one company.'],
      'Goal congruence is lost: ₹ 1,30,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: which division did better?'),
  cardsLevel(T, 2, 'Cards: divisions and their returns'),
  questionLevel(T, 3, 'recognition', 'Know the measures', 10, 0.8, {
    templateIds: ['C46.effect-of-running-in-divisions', 'C46.true-divisions-and-delegation', 'C46.which-factor-does-it-raise', 'C46.match-ratios-with-meanings', 'C46.tf-factors-of-return'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 5, 'guided', 'Three and five factors, step by step', 8, 0.7, {
    templateIds: ['C46.roe-with-borrowed-assets', 'C46.roe-from-five-factors', 'C46.one-factor-of-the-five', 'C46.what-raised-the-return-on-equity', 'C46.sales-needed-for-a-target-roe'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Return on investment and its base', 10, 0.7, {
    templateIds: ['C46.assets-to-release-for-a-target-roi', 'C46.roi-on-average-book-value', 'C46.true-profit-and-assets-used', 'C46.assets-from-margin-and-roi', 'C46.this-year-and-the-long-run'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 7, 'medium', 'Residual income and the manager', 10, 0.7, {
    templateIds: ['C46.required-rate-behind-residual-income', 'C46.best-division-by-each-measure', 'C46.three-statements-roi-and-ri', 'C46.residual-income-of-a-year', 'C46.residual-income-of-the-manager'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Decentralisation', definition: 'Passing the power to decide from the top to managers of divisions, branches or departments.' },
  { term: 'Division', definition: 'A part of a company, formed by product, region or customer, whose head answers for its results.' },
  { term: 'Goal congruence', definition: 'A state in which managers who pursue their own aims also serve those of the company.' },
  { term: 'Return on equity', definition: 'Net profit as a percentage of the owners’ funds.' },
  { term: 'Net profit margin', definition: 'Net profit as a percentage of sales.' },
  { term: 'Asset turnover', definition: 'Sales of a year divided by the assets used to make them.' },
  { term: 'Equity multiplier', definition: 'Total assets divided by equity. It grows with financial leverage, the use of borrowed money.' },
  { term: 'Interest burden', definition: 'Profit before tax as a share of operating profit: what interest leaves.' },
  { term: 'Tax burden', definition: 'Net profit as a share of profit before tax: what tax leaves.' },
  { term: 'Return on investment (ROI)', definition: 'Operating profit of a division as a percentage of the operating assets that it uses.' },
  { term: 'Residual income', definition: 'Operating profit less a notional charge, at the required rate, for the assets used.' },
  { term: 'Controllable profit', definition: 'Revenue less the costs on which the manager of a division can decide.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M8',
    unitTitle: 'Divisional performance measurement',
    title: 'Divisions: DuPont analysis, ROI and residual income',
    summary:
      'Why companies work in divisions, and what this gains and costs; return on equity in three and in five factors, and how to read them; return on investment as margin × turnover, and the choice of profit and assets; residual income; and how each measure steers a manager’s choice of projects, for or against the company.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
