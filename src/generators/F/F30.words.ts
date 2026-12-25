/** F30 word templates: what each kind of leverage is, what the degrees say, gain and loss on borrowed money, and advice on gearing. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F16.shared';

const LEVER_FACTS: Fact[] = [
  fact('Operating leverage comes from fixed operating cost.', 'Operating leverage comes from variable operating cost.', 'Variable cost moves with sales, so it cannot make profit move faster than sales.'),
  fact('Financial leverage comes from fixed charges on money raised, such as interest.', 'Financial leverage comes from fixed charges on plant, such as depreciation.', 'Depreciation is an operating cost. Interest and preference dividend belong to finance.'),
  fact('The preference dividend adds to financial leverage.', 'The preference dividend adds to operating leverage.', 'It is a fixed payment to those who gave money, and it comes before the equity shares.'),
  fact('With no fixed operating cost, the degree of operating leverage is 1.', 'With no fixed operating cost, the degree of operating leverage is nil.', 'Profit then equals contribution, so the two move by the same percentage.'),
  fact('With no debt and no preference shares, the degree of financial leverage is 1.', 'With no debt and no preference shares, the degree of financial leverage is nil.', 'Earnings per share then move by the same percentage as operating profit.'),
  fact('Combined leverage is the degree of operating leverage times the degree of financial leverage.', 'Combined leverage is the degree of operating leverage plus the degree of financial leverage.', 'The second effect works on a change that the first has already enlarged.'),
  fact('Leverage enlarges a fall in earnings as much as it enlarges a rise.', 'Leverage enlarges a rise in earnings and softens a fall.', 'Fixed charges do not shrink when sales do.'),
  fact('A company can choose its financial leverage more freely than its operating leverage.', 'A company can choose its operating leverage more freely than its financial leverage.', 'The trade often settles how much plant is needed, while the mix of funds is a decision of the board.'),
  fact('Operating leverage is a measure of business risk.', 'Operating leverage is a measure of financial risk.', 'It shows how far profit from operations swings with sales, before any payment to lenders.'),
];

const DEGREE_FACTS: Fact[] = [
  fact('A degree of leverage holds for one level of sales or profit.', 'A degree of leverage is the same at every level of sales or profit.', 'Fixed charges weigh less as contribution grows, so the degree falls towards 1.'),
  fact('Just above the break-even point, the degree of operating leverage is very high.', 'Just above the break-even point, the degree of operating leverage is close to nil.', 'The profit is tiny there, so a small change in sales alters it many times over.'),
  fact('At the break-even point itself, the degree of operating leverage cannot be worked out.', 'At the break-even point itself, the degree of operating leverage is 1.', 'Profit is nil there, and nothing can be divided by nil.'),
  fact('A negative degree of operating leverage means that the company makes an operating loss.', 'A negative degree of operating leverage means that profit falls when sales rise.', 'Contribution is above nil and profit is below nil. More sales still help.'),
  fact('The margin of safety, as a part of sales, is 1 ÷ the degree of operating leverage.', 'The margin of safety, as a part of sales, equals the degree of operating leverage.', 'Profit is gone when sales have fallen by 100% ÷ the degree.'),
  fact('If fixed operating cost rises and sales do not, the degree of operating leverage rises.', 'If fixed operating cost rises and sales do not, the degree of operating leverage falls.', 'The same contribution then stands over a smaller profit.'),
  fact('A change in the rate of income tax leaves the financial leverage of a company without preference shares as it was.', 'A change in the rate of income tax alters the financial leverage of a company without preference shares.', 'Tax takes the same part of every rupee of profit before tax.'),
  fact('If operating profit is above nil but less than the interest, the degree of financial leverage is negative.', 'If operating profit is above nil but less than the interest, the degree of financial leverage is between nil and 1.', 'Profit before tax is then a loss, so the figure below the line is below nil.'),
];

const EPS_FACTS: Fact[] = [
  fact('Above the point of indifference, the plan with more debt gives higher earnings per share.', 'Above the point of indifference, the plan with more equity gives higher earnings per share.', 'Once the interest is covered, the profit is shared among fewer shares.'),
  fact('The plan with the higher earnings per share may still give the lower price per share.', 'The plan with the higher earnings per share always gives the higher price per share.', 'The market may pay a lower multiple of earnings when debt makes them riskier.'),
  fact('A loan and a preference issue at the same rate and for the same sum give unequal earnings per share if the company has a taxable profit.', 'A loan and a preference issue at the same rate and for the same sum give equal earnings per share if the company has a taxable profit.', 'Interest saves tax and the dividend does not. The number of equity shares is the same, so the loan is ahead.'),
  fact('At the point of indifference between a loan and new shares, both plans give the same earnings per share.', 'At the point of indifference between a loan and new shares, both plans give no earnings per share.', 'The point is where the two lines cross, which is above the break-even of either plan.'),
  fact('At the financial break-even point, earnings per equity share are nil.', 'At the financial break-even point, operating profit is nil.', 'Operating profit is then just enough for interest, tax and the preference dividend.'),
  fact('A rise in the tax rate raises the financial break-even point of a company with preference shares.', 'A rise in the tax rate lowers the financial break-even point of a company with preference shares.', 'More profit before tax is then needed to pay the same dividend.'),
  fact('Comparing earnings per share leaves out the added risk that debt brings.', 'Comparing earnings per share takes full account of the added risk that debt brings.', 'The comparison looks at one expected profit, and not at how widely it may swing.'),
  fact('If the expected profit is below the point of indifference, new shares give more per share than a loan.', 'If the expected profit is below the point of indifference, a loan gives more per share than new shares.', 'The interest then takes more than the smaller number of shares gives back.'),
];

type Kind = 'operating' | 'financial' | 'both' | 'neither';
const whichLeverage = classifyTemplate<Kind>({
  id: 'F30.which-leverage-goes-up',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    operating: { label: 'Operating leverage only', means: 'This fits a change in fixed operating cost, with the funds left as they are.' },
    financial: { label: 'Financial leverage only', means: 'This fits a change in fixed charges on money raised, with operations left as they are.' },
    both: { label: 'Both of them', means: 'This fits a case that adds fixed operating cost and fixed charges on money raised.' },
    neither: { label: 'Neither of them', means: 'This fits a case that adds no fixed charge of either kind.' },
  },
  ask: 'Which degree of leverage goes up?',
  hints: ['Look for a new fixed charge. Does it sit above or below the operating profit?'],
  conventions: ['The company earns a good profit, and nothing changes but what the case says.'],
  items: [
    item('Workers paid by the piece are put on fixed monthly salaries. The total wage bill at present sales is the same.', 'operating', 'neither', 'A variable cost has become a fixed operating cost.'),
    item('A company replaces its agents, who earn a commission on sales, with a showroom at a fixed rent. The cost at present sales is the same.', 'operating', 'both', 'Rent is a fixed operating cost, and no money was raised.'),
    item('A machine bought out of idle cash replaces casual labour. Profit at present sales does not change.', 'operating', 'both', 'Depreciation is fixed and casual labour was variable. No loan was taken.'),
    item('A company buys back some of its shares with a new loan. Its operations go on as before.', 'financial', 'both', 'Interest is a new fixed charge below the operating profit.'),
    item('Equity shares are exchanged for preference shares with a fixed dividend.', 'financial', 'neither', 'The preference dividend comes before equity earnings and does not change with profit.'),
    item('A loan at a low rate is renewed at a much higher rate. The sum is the same.', 'financial', 'operating', 'More interest has to be paid out of the same operating profit.'),
    item('A company takes a loan for a robot line. The line replaces casual labour, and operating profit at present sales is the same.', 'both', 'operating', 'Depreciation is fixed and casual labour was not, and the loan brings interest.'),
    item('A hotel chain adds a building with fixed running costs, paid for by debentures. The building will earn nothing in its first year.', 'both', 'financial', 'Fixed running cost lowers the operating profit, and interest comes after it.'),
    item('A trader borrows to fit out a new shop at a fixed rent. In the first year the shop brings in no contribution.', 'both', 'operating', 'Rent adds to fixed operating cost, and the loan adds interest.'),
    item('A company issues bonus shares out of its reserves.', 'neither', 'financial', 'No payment is added. Profit is only divided among more shares.'),
    item('A supplier paid by the unit raises its price, and the company raises its own selling price by the same number of rupees.', 'neither', 'operating', 'Contribution, fixed cost and interest are all what they were.'),
    item('A company repays a loan out of an issue of equity shares.', 'neither', 'financial', 'Interest falls away, so financial leverage goes down, and operations are the same.'),
  ],
});

const TERMS: [string, string][] = [
  ['Degree of operating leverage', 'Contribution ÷ profit before interest and tax'],
  ['Degree of financial leverage', 'Profit before interest and tax ÷ profit before tax, if there are no preference shares'],
  ['Degree of combined leverage', 'Contribution ÷ profit before tax, if there are no preference shares'],
  ['Point of indifference', 'Operating profit at which two plans give the same earnings per share'],
  ['Financial break-even point', 'Operating profit at which earnings per share are nil'],
  ['Trading on equity', 'Use of fixed-charge funds to raise the return to equity shareholders'],
  ['Interest cover', 'Profit before interest and tax ÷ interest'],
];

const w = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);
const TRADING: Scene[] = [
  {
    stem: 'A company earns 16% before interest and tax on all its capital. It can borrow at 11%. There is no tax. What will a loan, put to work at the usual return, do to the return on equity?',
    correct: 'Raise it, as the money earns more than it costs',
    wrong: [w('Lower it, as interest has to be paid first', 'Saw the payment and not the earning.', 'The loan earns 16% and costs 11%. The other 5% goes to the shareholders.', true), w('Leave it, as interest and earnings cancel out', 'Took the two rates as equal.', 'They differ by 5% of the loan.'), w('Raise it, as interest is not a cost to equity', 'Left out the cost of the loan.', 'Interest comes out of what would be left for equity.')],
    why: 'Each ₹ 100 of loan brings ₹ 16 and takes ₹ 11, so ₹ 5 is left for the shareholders.',
  },
  {
    stem: 'A company earns 9% before interest and tax on all its capital, and pays 12% on its loans. Its chairperson says that borrowing helps the shareholders, as interest saves tax. Is this right?',
    correct: 'No, as the money costs more than it earns',
    wrong: [w('Yes, as the tax saved is a gain in every case', 'Counted the tax saved and not the loss that causes it.', 'A loss of 3% on the loan is made smaller by tax, but it is still a loss.', true), w('Yes, as fewer shares then divide the profit', 'Looked at the number of shares only.', 'There are fewer shares, but the profit falls by more.'), w('No, as interest is not allowed for tax', 'Gave a wrong reason.', 'Interest on money borrowed for the business is allowed.')],
    why: 'Set against a return of 9% before tax, interest of 12% before tax takes away from the shareholders. Tax lowers both sides by the same proportion.',
  },
  {
    stem: 'A company earns exactly 10% on its capital before interest and tax, and borrows at exactly 10%. What does the loan do to the earnings per share, compared with issuing shares at book value?',
    correct: 'Nothing, as the loan earns just what it costs',
    wrong: [w('It raises them, as there are fewer shares', 'Looked at the number of shares only.', 'The interest takes exactly what the shares saved would have earned.', true), w('It lowers them, as interest must be paid', 'Saw the payment and not the earning.', 'The money borrowed earns the 10% that it costs.'), w('It raises them, as the interest saves some tax', 'Counted the tax twice.', 'Tax is charged on the profit that the loan earns, at the same rate.')],
    why: 'The return and the rate are equal before tax, so nothing is gained or lost for equity.',
  },
  {
    stem: 'In a good year, Falgu Ltd earns 18% on its capital and pays 12% on its loans. In a bad year it earns 8%. How does its large loan affect the return on equity in the two years?',
    correct: 'It raises the return in the good year only',
    wrong: [w('It raises the return in both of the years', 'Forgot that the gain depends on what is earned.', 'In the bad year the loan costs 12% and earns 8%.', true), w('It lowers the return in both of the years', 'Took every loan as a burden.', 'In the good year the loan earns 18% and costs 12%.'), w('It raises the return in the bad year only', 'Turned the two years round.', 'The gain arises when the return is above the interest rate.')],
    why: 'A loan helps equity when the return on capital is above the rate of interest, and hurts when it is below. So the swings grow wider.',
  },
  {
    stem: 'Operating profit is just equal to the interest, and the company has no preference shares. Which description fits?',
    correct: 'It stands at its financial break-even point',
    wrong: [w('It stands at its operating break-even point', 'Mixed the two break-even points.', 'At the operating break-even point, profit before interest is nil.', true), w('It stands at its point of indifference', 'Took one plan for a comparison of two.', 'Indifference is between two plans that earn the same per share.'), w('Its degree of financial leverage is exactly 1', 'Took the smallest degree for the largest.', 'Profit before tax is nil, so the degree cannot be worked out.')],
    why: 'After interest nothing is left, there is no tax to pay, and earnings per share are nil.',
  },
  {
    stem: 'Two companies earn the same return of 15% on the same capital. One has loans at 10%, and the other has none. Whose return on equity will change more if the return on capital drops to 12%?',
    correct: 'The one with loans, as its interest is fixed',
    wrong: [w('The one without loans, as equity bears it all', 'Thought that lenders share a fall in profit.', 'Lenders are paid in full. The whole fall lands on less equity.', true), w('Both by the same, as both returns fall by 3%', 'Took return on capital for return on equity.', 'A fall of 3% on the whole capital is more than 3% on a smaller equity.'), w('Neither, as 12% is still above the 10%', 'Looked at whether borrowing pays, and not at the change.', 'The loan still pays, but the gain on it is smaller.')],
    why: 'The fall in profit is the same in rupees, and in the company with loans it is borne by a smaller sum of equity.',
  },
  {
    stem: 'A company has 12% preference shares and earns 14% on its capital before tax. The tax rate is 30%. Do these shares raise the earnings of the equity shareholders?',
    correct: 'No, as 14% before tax is less than 12% after',
    wrong: [w('Yes, as a return of 14% is more than 12%', 'Compared a figure before tax with one after tax.', 'After tax, the 14% is only 9.8%.', true), w('Yes, as the dividend saves tax at 30%', 'Treated a dividend like interest.', 'A preference dividend is paid out of taxed profit.'), w('No, as preference shares never help equity', 'Made a rule out of one case.', 'They help if the return after tax is above the rate of dividend.')],
    why: 'After tax the return is 14% × 70% = 9.8%. This is below the 12% that the preference shareholders take.',
  },
  {
    stem: 'The return on capital of a company is above its interest rate. A director wants to raise debt from 40% of the funds to 85%, as earnings per share would go up with each loan. What is the best reply?',
    correct: 'Risk and the interest rate would rise as well',
    wrong: [w('Earnings per share would fall with each loan', 'Denied the gain that the director points to.', 'As long as the return is above the rate, earnings per share do go up.', true), w('The plan is sound, as the return is higher', 'Looked at one expected figure.', 'A small drop in profit could then leave nothing after interest.'), w('Debt is not allowed above half of the funds', 'Made up a general rule.', 'There is no such limit for all companies. Lenders and risk set the limit.')],
    why: 'At a high level of debt, lenders ask for more and shareholders pay a lower multiple of earnings. The price of the share may fall although earnings per share rise.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'An airline has very high fixed operating cost, and its sales swing with the season and the price of fuel. It must raise money for new aircraft. What does its operating leverage suggest?',
    correct: 'Keep debt moderate, as profit swings already',
    wrong: [w('Take more debt, as high leverages offset', 'Thought that one leverage damps the other.', 'The two multiply. A swing in operating profit is enlarged once more by interest.', true), w('Take more debt, as aircraft are good security', 'Looked at the lender’s safety only.', 'Security protects the lender, and does nothing for swings in earnings.'), w('Take no notice, as the two are not related', 'Judged each leverage alone.', 'The shareholders bear the combined effect.')],
    why: 'The risk to earnings is the product of the two degrees. High operating leverage goes best with low financial leverage.',
  },
  {
    stem: 'At the expected profit, a loan gives earnings of ₹ 12 a share and an issue of shares gives ₹ 11. The market would pay 8 times earnings with the loan and 10 times without it. Which plan serves the shareholders better?',
    correct: 'New shares, as the price would be ₹ 110',
    wrong: [w('The loan, as earnings of ₹ 12 are higher', 'Stopped at earnings per share.', 'With the loan the price would be ₹ 96.', true), w('The loan, as the price would be ₹ 120', 'Used the same multiple for both plans.', 'The multiple falls to 8 with the loan.'), w('Either one, as total earnings are the same', 'Left out the price.', 'The two prices are ₹ 96 and ₹ 110.')],
    why: 'Price is earnings per share × the price-earnings ratio: 12 × 8 = ₹ 96 and 11 × 10 = ₹ 110.',
  },
  {
    stem: 'The point of indifference between a loan and new shares is ₹ 40 lakh. Profit is expected to be ₹ 44 lakh, but it has been between ₹ 25 lakh and ₹ 60 lakh in the last ten years. What is the best comment on “take the loan”?',
    correct: 'Profit may well fall below the point of ₹ 40 lakh',
    wrong: [w('It is safe, as ₹ 44 lakh is above ₹ 40 lakh', 'Looked at one expected figure.', 'The range runs well below the point, and the margin is only ₹ 4 lakh.', true), w('It is wrong, as ₹ 25 lakh is the likely profit', 'Took the worst year for the usual one.', 'The expected profit is ₹ 44 lakh.'), w('It does not matter, as both plans are equal', 'Took the point for the present position.', 'The plans are equal only at exactly ₹ 40 lakh.')],
    why: 'The loan is ahead on the expected figure, but only by a little, and in many years it would have been behind.',
  },
  {
    stem: 'Two companies have a combined leverage of 6. In A it is 3 × 2. In B it is 1.5 × 4. Sales of both fall by the same percentage. Which statement is right?',
    correct: 'Earnings of both fall by the same percentage',
    wrong: [w('Earnings of A fall more, as its 3 comes first', 'Thought that the order of the effects matters.', 'A product is the same in any order.', true), w('Earnings of B fall more, as its debt is high', 'Looked at the financial degree only.', 'Its operating profit falls by less, and this makes up for it.'), w('Operating profits of both fall by the same rate', 'Used the combined degree for operating profit.', 'Operating profit falls by 3 times in A, and by 1.5 times in B.')],
    why: 'The combined degree of 6 is what links sales to earnings per share, and it is equal in the two.',
  },
  {
    stem: 'A company wants to bring its combined leverage down from 5 to 3 without changing its plant or its products. What can it do?',
    correct: 'Repay some debt out of a new issue of shares',
    wrong: [w('Borrow more, so that interest is spread wider', 'Turned the effect of debt round.', 'More interest raises financial leverage.', true), w('Replace salaried staff by machines on hire', 'Changed one fixed cost for another.', 'That would alter operations, and fixed cost would not fall.'), w('Split its shares into units of a lower value', 'Took a change in number for a change in risk.', 'Interest and profit stay the same, and so does the degree.')],
    why: 'Operations are to stay as they are, so only financial leverage can be cut. That needs less interest.',
  },
  {
    stem: 'A trainee reports a degree of operating leverage of −9 for Penna Ltd and 2 for Ravi Ltd, and says: “Penna Ltd has the lower business risk, as −9 is less than 2.” What is wrong with this?',
    correct: 'A minus sign shows a loss, and not a low risk',
    wrong: [w('The degree of Penna Ltd must be misprinted', 'Thought that a degree cannot be negative.', 'It is negative whenever fixed cost is more than contribution.', true), w('Nothing, as a smaller number is a lower risk', 'Read the scale through nil.', 'Penna Ltd is selling less than it needs to break even.'), w('The two degrees should be added, not compared', 'Mixed up the figures of two companies.', 'Adding figures of different companies has no meaning.')],
    why: 'Penna Ltd does not cover its fixed cost. Below break-even, a degree must not be ranked with those of companies that earn a profit.',
  },
  {
    stem: 'A loan at 10% and preference shares at 10% are open to a company for the same sum. It pays tax at 25%, has steady profits and wants the highest earnings for each equity share. Which should it take?',
    correct: 'The loan, as its cost falls to 7.5% after tax',
    wrong: [w('Either, as both take 10% ahead of equity', 'Left out the tax.', 'Interest is allowed for tax, and the dividend is not.', true), w('Preference shares, as they raise equity capital', 'Counted them as equity.', 'Their dividend comes ahead of the equity shares like interest does.'), w('The loan, as interest may be skipped at will', 'Mixed up interest and dividend.', 'Interest has to be paid whether there is a profit or not.')],
    why: 'The number of equity shares is the same in both cases, so the cheaper source after tax gives higher earnings per share at every level of profit.',
  },
  {
    stem: 'A company sells at just above its break-even point. Its degree of operating leverage is 25. The sales manager says that a rise of 10% in sales will lift profit by 250%. The owner finds this absurd. Who is right?',
    correct: 'The manager, as profit is very small now',
    wrong: [w('The owner, as no degree can be above 10', 'Made up a limit.', 'The degree has no upper limit near the break-even point.', true), w('The owner, as profit can rise only by 25%', 'Stopped at the degree itself.', 'The degree is applied to the percentage change in sales.'), w('The manager, as the degree of 25 is lasting', 'Took the degree as fixed.', 'At higher sales it will be far lower.')],
    why: '10% × 25 = 250%. On a tiny profit, a large percentage is still a modest sum of rupees.',
  },
];

const HINT = ['Where in the income statement does each fixed charge sit?'];
export const wordTemplates: Template[] = [
  ...[
    factTemplate({ id: 'F30.true-statements-on-leverage', conceptId: 'c3', difficulty: 'easy', about: 'leverage', facts: LEVER_FACTS, hints: HINT }),
    whichLeverage,
    matchTemplate({ id: 'F30.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Which of the terms are ratios, and which are levels of profit?'] }),
    statementsTemplate({ id: 'F30.three-statements-on-the-degrees', conceptId: 'c5', difficulty: 'medium', about: 'degrees of leverage', facts: DEGREE_FACTS, hints: ['Try a small example with a profit close to nil.'] }),
    sceneTemplate({ id: 'F30.does-the-loan-help-equity', conceptId: 'c6', difficulty: 'medium', scenes: TRADING, hints: ['Compare what the money earns with what it costs, both before tax or both after.'] }),
    sceneTemplate({ id: 'F30.advice-on-gearing', conceptId: 'c8', difficulty: 'complex', scenes: ADVICE, hints: ['Think of the swings in profit, and not only of its expected level.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F30.tf-earnings-and-plans', conceptId: 'c7', difficulty: 'medium', facts: EPS_FACTS, hints: ['Picture earnings per share as two lines that cross.'] }),
];
