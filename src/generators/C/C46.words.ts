/**
 * C46 word templates: running a firm in divisions (c1), the factors of return on equity (c2, c3), the ways to raise
 * return on investment (c4), its base (c5), residual income (c6) and conduct that harms the firm (c7).
 */
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './costing.shared';

// ---------------------------------------------------------------- c1

const effects = classifyTemplate({
  id: 'C46.effect-of-running-in-divisions',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    local: { label: 'Quicker decisions close to the facts', means: 'That is so when the person on the spot acts on local facts without waiting for head office.' },
    train: { label: 'Training and motivation of managers', means: 'That is so when people learn, or work with more will, because they carry real responsibility.' },
    top: { label: 'Time for strategy at the top', means: 'That is so when top managers hand down daily matters and keep the long-range ones.' },
    clash: { label: 'Loss of goal congruence', means: 'That is so when a division makes its own figures better and those of the company worse.' },
    double: { label: 'Extra cost of doing work twice', means: 'That is so when divisions build up staff or systems that one office could have run for all.' },
  },
  ask: 'Which effect of running a company in divisions does this show best?',
  hints: ['Is it a gain or a drawback?', 'Who gains or loses: the local manager, the top or the company as a whole?'],
  items: [
    item('The manager in Kochi cuts the price of umbrellas on the day the rains fail, without asking head office.', 'local', 'top', 'The manager sees the change first and can act on it at once.'),
    item('A tractor division learns that farmers in its area want smaller machines and changes its plan the same month.', 'local', 'train', 'Local knowledge is used where it is found.'),
    item('A power cut stops the works at Hosur. Its head hires a generator within the hour.', 'local', 'double', 'No time is lost in asking a distant office.'),
    item('After five years at the head of a small division, a manager is ready to run the whole company.', 'train', 'top', 'Running a division is practice for a higher post.'),
    item('Junior managers stay with the firm because they are allowed to run a business of their own within it.', 'train', 'local', 'Responsibility makes the work more satisfying.'),
    item('The managing director no longer approves orders for spare parts and now works on plans for the next ten years.', 'top', 'local', 'Daily work has gone down the line, so the top can look ahead.'),
    item('The board of a food group spends its meetings on new markets, because each division settles its own daily problems.', 'top', 'train', 'The board looks only at what is exceptional or far ahead.'),
    item('A division buys motors outside for ₹ 900, although a sister division with idle machines could make them at an extra cost of ₹ 600.', 'clash', 'double', 'The division looks after its own figures, and the company loses ₹ 300 on each motor.'),
    item('To protect its own rate of return, a division turns down a project that would have paid the company well.', 'clash', 'train', 'What is good for the division’s figures is bad for the company.'),
    item('Two divisions of one company bid against each other for the same customer until neither makes a profit.', 'clash', 'local', 'Each acts for itself, and the company loses.'),
    item('Six divisions each keep their own payroll office, though one office could serve all six.', 'double', 'clash', 'Work that could be shared is done six times.'),
    item('Each division has bought a different accounting system, so the group pays six licences and six support teams.', 'double', 'local', 'Separate systems cost more than one shared system.'),
  ],
});

const RUNNING: Fact[] = [
  fact('In a decentralised company, managers below the top make decisions and do not merely carry them out.', 'In a decentralised company, managers below the top only carry out decisions made above them.', 'The power to decide is what is passed down.'),
  fact('Top management stays answerable for the results of decisions that it has delegated.', 'Top management is no longer answerable for decisions that it has delegated.', 'Authority can be passed down, but final responsibility cannot. That is why divisions must report.'),
  fact('Most companies lie somewhere between full centralisation and full decentralisation.', 'Every company is either fully centralised or fully decentralised.', 'Either extreme works badly, so firms choose a point between them.'),
  fact('A company with strong divisions may still manage its cash from head office.', 'A company with strong divisions must leave the management of cash to them.', 'Top management chooses which powers to hand down. Cash is often kept together because this gives better control at lower cost.'),
  fact('Divisions may be formed by product, by region or by type of customer.', 'Divisions may be formed only by product.', 'Firms choose the split that suits their markets and technology.'),
  fact('A manager who decides on investment as well as on costs and revenue heads an investment centre.', 'A manager who decides on investment as well as on costs and revenue heads a cost centre.', 'The name follows what the manager controls. Only here does a return on assets make sense.'),
  fact('The performance of a division and that of its manager may need different measures.', 'The performance of a division is always the performance of its manager.', 'A good manager may be sent to a weak division. The manager is judged on what can be controlled.'),
  fact('Decentralising needs better reporting between divisions and head office.', 'Decentralising makes reports to head office unnecessary.', 'The top has given up daily contact, so it needs figures to see how each division is doing.'),
  fact('Goal congruence means that a manager who serves the division also serves the company.', 'Goal congruence means that all divisions have the same profit target.', 'It is about aims that pull in one direction, not about equal figures.'),
];
const running = factTemplate({ id: 'C46.true-divisions-and-delegation', conceptId: 'c1', difficulty: 'easy', about: 'companies that work in divisions', facts: RUNNING, hints: ['What is handed down, and what stays at the top?'] });

// ---------------------------------------------------------------- c2 to c4: which factor moves

const factorMoves = classifyTemplate({
  id: 'C46.which-factor-does-it-raise',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    margin: { label: 'Profit margin on sales', means: 'The margin rises when each rupee of sales leaves more profit.' },
    turnover: { label: 'Turnover of assets', means: 'Turnover rises when the same sales are made with fewer assets, or more sales with the same assets.' },
    multiplier: { label: 'Equity multiplier', means: 'The multiplier rises when more of the assets are paid for with borrowed money.' },
    none: { label: 'None of these factors', means: 'That is so only when sales, profit, total assets and equity all stay as they were.' },
  },
  ask: 'Which factor of return on equity does this step raise directly?',
  conventions: ['Return on equity = profit margin × asset turnover × equity multiplier. Look at the first effect only.'],
  hints: ['Does it change profit per rupee of sales, sales per rupee of assets, or the way assets are paid for?'],
  items: [
    item('A bakery finds a cheaper supplier of flour. Prices and sales stay the same.', 'margin', 'turnover', 'Cost falls and sales do not, so more profit is left in each rupee of sales.'),
    item('A furniture maker redesigns a table so that it needs 10% less wood, and sells as many as before.', 'margin', 'turnover', 'The saving in material goes straight into the margin.'),
    item('A chemist renegotiates the shop rent downwards. Sales and stocks do not change.', 'margin', 'none', 'Lower rent leaves more profit in the same sales.'),
    item('A garment maker sells slow stock at its book value and pays its suppliers with the money.', 'turnover', 'margin', 'Assets fall while yearly sales hardly change, so each rupee of assets brings more sales.'),
    item('A wholesaler gets customers to pay in 20 days, not 45, and repays part of an overdraft with the cash.', 'turnover', 'multiplier', 'Debtors are assets. With fewer of them, the same sales turn the assets over faster.'),
    item('A printer sells a press that has stood idle for a year at its book value and repays a loan.', 'turnover', 'margin', 'The idle press earned no sales. Without it, total assets are smaller.'),
    item('A company takes a loan and uses the money to buy back its own shares.', 'multiplier', 'none', 'Assets stay the same and equity falls, so assets are now a larger multiple of equity.'),
    item('A firm pays a large dividend out of reserves with borrowed money.', 'multiplier', 'margin', 'Equity falls and debt takes its place, while the assets stay as they are.'),
    item('A new warehouse will be paid for with a loan only, so that owners’ funds stay the same while total assets grow.', 'multiplier', 'turnover', 'Assets grow on the same equity, so the multiplier rises.'),
    item('A company splits each share of ₹ 10 into two shares of ₹ 5.', 'none', 'multiplier', 'The number of shares changes, but equity, assets, sales and profit do not.'),
    item('A company capitalises part of its reserves by an issue of bonus shares.', 'none', 'multiplier', 'Reserves turn into share capital. Total equity is the same as before.'),
    item('A shop moves goods from its back store to its show floor. Neither sales nor stocks change.', 'none', 'turnover', 'The goods are the same assets in another place.'),
  ],
});

const dupontMatch = matchTemplate({
  id: 'C46.match-ratios-with-meanings',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each ratio of the DuPont analysis with what it shows.',
  heads: ['Ratio', 'What it shows'],
  pairs: [
    ['Net profit ÷ sales', 'How much of each rupee of sales the owners keep'],
    ['Sales ÷ total assets', 'How hard the assets are made to work'],
    ['Total assets ÷ equity', 'How far the firm relies on money that is not the owners’'],
    ['Profit before tax ÷ operating profit', 'What the lenders leave of the profit from operations'],
    ['Net profit ÷ profit before tax', 'What the government leaves of the profit'],
    ['Operating profit ÷ sales', 'How well costs are held down before interest and tax'],
    ['Net profit ÷ equity', 'What each rupee of the owners’ own money earns'],
  ],
  hints: ['Look at the bottom of each ratio first.'],
});

const DUPONT: Fact[] = [
  fact('A firm that has no liabilities has an equity multiplier of 1.', 'A firm that has no liabilities has an equity multiplier of 0.', 'Assets then equal equity, and assets ÷ equity is 1.'),
  fact('Two firms with the same return on equity may carry very different risks.', 'Two firms with the same return on equity carry the same risk.', 'One may earn it with a good margin and the other with heavy borrowing.'),
  fact('More borrowing can raise the return on equity although the business earns no more on its assets.', 'More borrowing cannot raise the return on equity unless the business earns more on its assets.', 'Net profit is spread over a smaller equity. The owners bear more risk for it.'),
  fact('A tax burden ratio of 70% means that 70% of the profit before tax is left for the owners.', 'A tax burden ratio of 70% means that 70% of the profit before tax is paid in tax.', 'The ratio is net profit ÷ profit before tax, so it shows what is left.'),
  fact('The five-factor form splits the net profit margin into operating margin, interest burden and tax burden.', 'The five-factor form splits the asset turnover into operating margin, interest burden and tax burden.', 'The three ratios multiply to net profit ÷ sales. Turnover and multiplier are not split.'),
  fact('A trader with a thin margin can match the return of a jeweller with a fat one by turning assets over faster.', 'A trader with a thin margin can never match the return of a jeweller with a fat one.', 'Margin and turnover are multiplied, so one can make up for the other.'),
  fact('DuPont analysis shows which factor changed, but not why it changed.', 'DuPont analysis shows why each factor changed, so no other study is needed.', 'It points to the weak spot. Managers still have to look for the cause.'),
  fact('DuPont analysis is only as sound as the accounting figures it uses.', 'DuPont analysis is safe from doubtful accounting figures, because it uses only ratios.', 'Ratios of doubtful figures are doubtful too.'),
  fact('If assets are measured at gross cost, not at book value, the asset turnover comes out lower.', 'If assets are measured at gross cost, not at book value, the asset turnover comes out higher.', 'Gross cost is the larger figure, and it is the divisor.'),
];
const dupontTf = tfTemplate({ id: 'C46.tf-factors-of-return', conceptId: 'c2', difficulty: 'medium', facts: DUPONT, hints: ['Write the ratio down before you judge the statement.'] });

const READINGS: Scene[] = [
  {
    stem: 'A shoe maker has an operating margin of 14%, an interest burden ratio of 45% and a tax burden ratio of 75%. Firms like it have about 14%, 90% and 75%. Its asset turnover and equity multiplier are close to theirs. Where should its managers look first?',
    correct: 'At the interest paid on its loans',
    wrong: [
      err('At the tax paid on its profit', 'Read the tax burden as the odd one out.', 'Its tax burden of 75% is the same as that of others.', true),
      err('At the cost of making its shoes', 'Looked at operations.', 'The operating margin equals that of other firms.'),
      err('At the shoes that lie unsold', 'Looked at the use of assets.', 'Asset turnover is close to that of others.'),
    ],
    why: 'Lenders leave only 45% of the operating profit, against 90% in other firms. With a similar equity multiplier, the likely cause is a high rate of interest.',
  },
  {
    stem: 'The return on equity of a cement firm rose from 15% to 20%. Its margin and asset turnover did not move, but its equity multiplier went from 1.5 to 2. What is the best reading for an investor?',
    correct: 'The return rose only because of more debt',
    wrong: [
      err('The firm is now run more efficiently', 'Took a higher return as better work.', 'Margin and turnover measure how the business is run, and neither has moved.', true),
      err('The owners now bear a smaller risk', 'Read the multiplier the wrong way round.', 'More of the assets are paid for with borrowed money, which adds to the risk.'),
      err('The firm has put more own money in', 'Read a higher multiplier as more equity.', 'Assets have become a larger multiple of equity.'),
    ],
    why: 'Only assets ÷ equity has changed. The business earns what it earned before on its assets, but the owners stand for a smaller part of them.',
  },
  {
    stem: 'Two grocery chains earn 18% on equity. Chain A has a margin of 6%, a turnover of 1.5 and a multiplier of 2. Chain B has a margin of 2%, a turnover of 6 and a multiplier of 1.5. What does this show?',
    correct: 'B makes its assets work harder than A does',
    wrong: [
      err('B keeps more of each rupee of sales than A', 'Compared the wrong ratio.', 'B keeps ₹ 2 of every ₹ 100, and A keeps ₹ 6.', true),
      err('B relies more on borrowed money than A', 'Read the multipliers the wrong way round.', 'B has the smaller multiplier, 1.5 against 2.'),
      err('A and B are alike in every way that matters', 'Stopped at the return on equity.', 'The same 18% is reached by two different roads.'),
    ],
    why: 'B sells goods worth six times its assets in a year, A only one and a half times. B lives on quick sales, A on its margin.',
  },
  {
    stem: 'A hotel company opened a large new wing in March. For the year to 31 March its asset turnover fell from 0.8 to 0.5, while its margin stayed at 20%. What is the most likely reason?',
    correct: 'The new wing has hardly had time to earn sales',
    wrong: [
      err('Room prices were cut sharply during the year', 'Blamed the price.', 'Lower prices would have cut the margin, which did not move.', true),
      err('The company repaid most of its loans', 'Mixed up turnover with the multiplier.', 'The way assets are paid for does not change sales ÷ assets.'),
      err('Wages rose faster than room prices', 'Blamed the costs.', 'Higher costs show in the margin, not in the turnover.'),
    ],
    why: 'The wing is in the assets in full but has brought sales for a few days only. The fall need not be a sign of poor work.',
  },
  {
    stem: 'A toy company has a net margin of 9%, against 5% for the trade. Its asset turnover is 0.9, against 2 for the trade. Its equity multiplier is the same as in the trade. What should it do first to raise its return?',
    correct: 'Look for stocks, debtors and machines it does not need',
    wrong: [
      err('Look for savings in material and wages', 'Went for the margin.', 'The margin is already far above that of the trade.', true),
      err('Take a larger loan to raise the multiplier', 'Went for more risk.', 'It would lift the figure without mending the weak spot.'),
      err('Raise prices, because the margin is too low', 'Read the margin the wrong way round.', '9% is higher than the 5% of the trade.'),
    ],
    why: 'The weak spot is the turnover: it needs more than twice the assets of others for the same sales.',
  },
  {
    stem: 'A software firm and a shipping firm both earn 24% on equity. The software firm has an equity multiplier of 1.1, the shipping firm one of 6. Sales in both trades fall by a third. What is to be expected?',
    correct: 'The shipping firm’s return falls much further',
    wrong: [
      err('The software firm’s return falls much further', 'Read the multiplier the wrong way round.', 'With a multiplier of 1.1 it has almost no debt, so little interest has to be paid.', true),
      err('Both returns fall equally, as both were 24%', 'Took equal returns as equal risks.', 'The shipping firm owes five-sixths of its assets to others.'),
      err('Neither return falls, as equity stays the same', 'Forgot that profit falls with sales.', 'Return on equity is profit ÷ equity.'),
    ],
    why: 'Interest must be paid in good and bad years. A firm that has borrowed five rupees for every rupee of its owners feels a fall in sales much more.',
  },
  {
    stem: 'For three years a tile firm has had margins of 12%, 10% and 8%, while its return on equity stayed at 18%. Its asset turnover has not changed. What has happened?',
    correct: 'More borrowing has covered up a falling margin',
    wrong: [
      err('Better use of assets has made up for the margin', 'Named the turnover.', 'The question says that it has not changed.', true),
      err('Nothing, because the return is steady', 'Looked only at the result.', 'If one factor falls and the product stays, another must have risen.'),
      err('Lower tax rates have made up for the margin', 'Counted tax a second time.', 'The net margin is already after tax.'),
    ],
    why: 'Margin × turnover × multiplier has stayed the same. As the margin fell and turnover did not move, the multiplier must have gone up.',
  },
  {
    stem: 'The head of a division reads: margin 5%, asset turnover 3, return on investment 15%. The company wants 18%. Which one of these changes, by itself, brings the return to exactly 18%?',
    correct: 'A margin of 6% at the present turnover',
    wrong: [
      err('A turnover of 3.3 at the present margin', 'Raised the turnover by a tenth, not by a fifth.', '5% × 3.3 is only 16.5%.', true),
      err('A margin of 5.5% at the present turnover', 'Raised the margin by a tenth, not by a fifth.', '5.5% × 3 is only 16.5%.'),
      err('A margin of 8% at the present turnover', 'Added the missing 3 points to the margin.', 'That would give 24%, because the margin is multiplied by 3.'),
    ],
    why: '18 is a fifth more than 15, so either factor must grow by a fifth: a margin of 6%, or a turnover of 3.6.',
  },
];
const readings = sceneTemplate({ id: 'C46.what-the-ratios-say', conceptId: 'c3', difficulty: 'complex', scenes: READINGS, hints: ['Go through the factors one by one. Which of them is out of line?'] });

// ---------------------------------------------------------------- c5

const BASE: Fact[] = [
  fact('On book value, the return of a division rises as its machines grow old, even if profit stays the same.', 'On book value, the return of a division falls as its machines grow old, if profit stays the same.', 'Depreciation shrinks the base every year. The same profit is then a larger percentage.'),
  fact('Measuring assets at gross cost takes away the effect of age on the base.', 'Measuring assets at gross cost makes the base smaller with every year of age.', 'Gross cost does not shrink with the years. Machines bought at one price keep one base whatever their age.'),
  fact('Replacement cost lets divisions that bought like machines at different prices be compared fairly.', 'Original cost lets divisions that bought like machines at different prices be compared fairly.', 'After a rise in prices, the division that bought early has a smaller original cost for the same machines. Today’s price is the same for both.'),
  fact('Return on investment is usually worked out on profit before interest and tax.', 'Return on investment is usually worked out on profit after interest and tax.', 'Interest depends on how the company is financed, and tax on the law. Neither shows how a division was run.'),
  fact('Land held for a future factory is left out of the operating assets of this year.', 'Land held for a future factory belongs to the operating assets of this year.', 'It takes no part in earning this year’s profit.'),
  fact('To judge a manager, assets that head office controls are left out of the base.', 'To judge a manager, a fair share of head office assets is put into the base.', 'A manager can answer only for assets on which that manager decides.'),
  fact('Two divisions can be compared fairly only if they value stock and charge depreciation in the same way.', 'Two divisions can be compared fairly whatever methods each uses for stock and depreciation.', 'Different methods change both the profit and the assets.'),
  fact('Old and new divisions may earn different rates on book value and still work equally well.', 'If two divisions earn different rates on book value, one of them must be working better.', 'Prices of machines and their age differ, and both change the base.'),
  fact('Trade debtors and stocks are operating assets of a division.', 'Trade debtors and stocks are not operating assets of a division.', 'They are tied up in the daily business. Slack in either lowers the return.'),
  fact('Selling a machine that will be needed again may lift this year’s return and still harm the company.', 'Whatever lifts this year’s return on investment is good for the company.', 'The base falls now, but a dearer machine has to be bought later.'),
];
const base = factTemplate({ id: 'C46.true-profit-and-assets-used', conceptId: 'c5', difficulty: 'medium', about: 'the profit and the assets used in return on investment', facts: BASE, hints: ['Ask what the division itself decides, and what happens to the base over time.'] });

// ---------------------------------------------------------------- c6

const COMPARE: Fact[] = [
  fact('Residual income is an amount of money, and return on investment is a percentage.', 'Residual income is a percentage, and return on investment is an amount of money.', 'One is profit less a charge, the other profit ÷ assets.'),
  fact('A division with a high return on investment may turn down a project that would add to its residual income.', 'A project that adds to residual income always raises the return on investment as well.', 'If the project earns more than the cost of capital but less than the present return, it lowers the average rate.'),
  fact('Residual income can use a higher rate for assets that carry more risk.', 'Residual income must use one rate for all assets.', 'The charge is worked out asset by asset or division by division, so each may have a rate of its own.'),
  fact('Residual income is hard to compare between a large and a small division.', 'Residual income makes it easy to compare a large with a small division.', 'A large division can earn more rupees at a poorer rate. A target fitted to its size helps.'),
  fact('Return on investment lets divisions of different size be compared.', 'Return on investment cannot be used to compare divisions of different size.', 'A rate does not depend on size, which is one reason why managers like it.'),
  fact('Both measures can tempt a manager to think only of the present year.', 'Only return on investment can tempt a manager to think of the present year alone.', 'Both use the profit and assets of one year. Cutting training or repairs lifts both for a while.'),
  fact('If a division earns exactly the required rate, its residual income is nil.', 'If a division earns exactly the required rate, its residual income equals its profit.', 'The charge then takes the whole profit.'),
  fact('When a project earns more than the required rate, taking it up raises residual income.', 'When a project earns more than the required rate, taking it up lowers residual income if the division earns still more.', 'The project brings more profit than the charge on its cost. The present rate of the division plays no part.'),
  fact('A division can have a positive return on investment and a negative residual income.', 'A division with a positive return on investment always has a positive residual income.', 'It may earn 8% while the company requires 12%.'),
];
const compare = statementsTemplate({ id: 'C46.three-statements-roi-and-ri', conceptId: 'c6', difficulty: 'medium', about: 'return on investment and residual income', facts: COMPARE, hints: ['Try each statement on a small example, such as assets of ₹ 100.'] });

// ---------------------------------------------------------------- c7

const conduct = classifyTemplate({
  id: 'C46.this-year-and-the-long-run',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    upGood: { label: 'ROI rises now, and the company gains', means: 'That is so when profit rises or useless assets go, and nothing of value is lost.' },
    upBad: { label: 'ROI rises now, but the company loses', means: 'That is so when this year’s figure is bought at the cost of later years.' },
    downGood: { label: 'ROI falls now, but the company gains', means: 'That is so when a step earns less than the present 20% but more than the 12% that capital costs.' },
    downBad: { label: 'ROI falls now, and the company loses', means: 'That is so when a step earns less than the 12% that its capital costs.' },
  },
  ask: 'What is the effect of this step?',
  conventions: ['ROI is return on investment on book value. The company’s cost of capital is 12%, and the division now earns 20%.'],
  hints: ['First ask what happens to this year’s profit and assets.', 'Then compare with 12%, or look at later years.'],
  items: [
    item('The manager sells idle machines that will never be needed again, at book value.', 'upGood', 'upBad', 'The assets shrink and no earnings are lost.'),
    item('A better cutting plan saves cloth. Quality and sales stay as they are.', 'upGood', 'upBad', 'Profit rises on the same assets, and nothing is given up.'),
    item('Debtors are asked politely to pay on time, and they do. No customer is lost.', 'upGood', 'downGood', 'Less money is tied up while profit stays.'),
    item('The manager stops all training and repairs in the last quarter to save cost.', 'upBad', 'upGood', 'Profit looks better this year. Breakdowns and mistakes will cost more later.'),
    item('A machine that is only resting is sold. A dearer one will have to be bought in 18 months.', 'upBad', 'upGood', 'The base falls now, but the company pays more later.'),
    item('Worn-out machines are kept running at a high repair cost, only because their book value is almost nil.', 'upBad', 'downGood', 'The small base keeps the rate high, while the company bears higher costs than with new machines.'),
    item('The division takes up a project that earns 16% a year on its cost.', 'downGood', 'downBad', '16% is below the present 20% but above the 12% that capital costs.'),
    item('New machines are added to the old ones. They earn 15% a year on their price.', 'downGood', 'downBad', 'The average rate comes down from 20%, yet the company earns more than its 12%.'),
    item('A new branch is opened that will earn 14% a year on the money put in.', 'downGood', 'downBad', 'It pays more than the cost of capital, although it pulls the average down.'),
    item('The division builds a grand office that adds to its assets and brings no saving.', 'downBad', 'downGood', 'The base grows and the profit does not.'),
    item('The manager buys a rival shop that earns 7% a year on its price and is not expected to improve.', 'downBad', 'downGood', '7% is below both the present 20% and the 12% that capital costs.'),
    item('A large stock is bought for a small discount. Holding it costs more than the discount saves.', 'downBad', 'downGood', 'More money is tied up, and profit falls as well.'),
  ],
});

export const wordTemplates: Template[] = [effects, running, factorMoves, dupontMatch, dupontTf, readings, base, compare, conduct].map((t) => twoMarks(t as Template));
