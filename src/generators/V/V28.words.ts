/** V28 word templates: risks of a bond holder, meanings of the measures, the matrix, the split of risk, and slips in a working. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './V28.shared';

type Risk = 'price' | 'reinvest' | 'inflation' | 'credit';
const kinds = classifyTemplate<Risk>({
  id: 'V28.which-risk-hits-this-lender',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    price: { label: 'Interest rate risk: the price of the bond falls', means: 'The market price of a bond falls when rates in the market rise. It hurts a holder who has to sell early.' },
    reinvest: { label: 'Reinvestment risk: money that comes back earns less', means: 'Interest or repaid money has to be lent again, perhaps at a lower rate.' },
    inflation: { label: 'Purchasing power risk: the rupees buy less', means: 'All payments come as promised, but prices have risen faster than expected.' },
    credit: { label: 'Default risk: a promised payment fails', means: 'The borrower does not pay interest or principal in full and on time.' },
  },
  ask: 'Which risk has struck?',
  hints: ['Did the borrower pay? If so, what went wrong: the price, the next rate, or the worth of money?'],
  items: [
    item('Rates in the market go up by 2 points. Joseph has to sell a long government bond before its end and gets less than expected.', 'price', 'inflation', 'The government pays as promised. It is the selling price that has suffered.'),
    item('A trust holds bonds with 12 years to run. After a rise in rates its yearly valuation shows a loss, though every coupon came on time.', 'price', 'credit', 'The bonds are sound. New bonds pay more, so old ones are worth less.'),
    item('A bond fund with long bonds loses value in the week in which the central bank raises its rate.', 'price', 'credit', 'No borrower has failed. Prices of bonds move against interest rates.'),
    item('Lakshmi lent for five years at 8%. The bond is repaid today, and similar bonds now pay 6%.', 'reinvest', 'price', 'The money is back in full, but it can only be lent again on worse terms.'),
    item('A company repays its 9.5% bonds two years early, as it can borrow at 7%. The holders look for a new home for their money.', 'reinvest', 'credit', 'Early repayment in a time of low rates sends the lender back to a poorer market.'),
    item('A yield to maturity of 8% was promised, but the half-yearly coupons could only be put into deposits at 5%.', 'reinvest', 'inflation', 'The yield assumes that coupons earn the same rate. They did not.'),
    item('A pension of fixed rupees was enough for food and rent ten years ago. It no longer is.', 'inflation', 'credit', 'Every payment came. The rupees have lost buying power.'),
    item('A deposit paid 6% in a year in which prices rose by 9%.', 'inflation', 'reinvest', 'In goods, the saver has less than before.'),
    item('Kabir kept savings in a safe ten-year bond. It paid all it promised, but school fees had risen three times as fast.', 'inflation', 'price', 'The bond was held to the end, so its price in between did not matter. The worth of money did.'),
    item('A builder misses the interest on its bonds and asks the holders to wait until next year.', 'credit', 'reinvest', 'A promised payment did not come on its day.'),
    item('A lender to a textile mill receives 60 paise for each rupee after the mill is wound up.', 'credit', 'price', 'The borrower could not pay in full.'),
    item('The rating of a finance company is cut to the lowest grade after it fails to repay a note.', 'credit', 'price', 'The note was not paid. The new rating only reports it.'),
  ],
});

const match = matchTemplate({
  id: 'V28.match-figures-with-what-they-tell',
  conceptId: 'c2',
  difficulty: 'easy',
  intro: 'Match each figure with what it tells about a portfolio or a pair of shares.',
  heads: ['Figure', 'What it tells'],
  hints: ['Which one has a limit of 1, which one adds up over all holdings, and which one is a square?'],
  pairs: [
    ['Correlation', 'Movement together on a scale from −1 to +1'],
    ['Covariance', 'Movement together, in percent squared'],
    ['Coefficient of determination', 'Part of the variance that the market explains'],
    ['Variance of a portfolio', 'Sum of all cells of the matrix, each with two weights'],
    ['Diagonal of the matrix', 'The variances of the securities themselves'],
    ['Geometric mean return', 'The steady yearly rate that leads to the same final sum'],
    ['Weight of a holding', 'Its value as a part of the whole portfolio'],
    ['Residual variance', 'What is left of the variance after the market part'],
  ],
});

const MATRIX: Fact[] = [
  fact('In the matrix of a portfolio of three shares, there are three variances and six cells with covariances.', 'In the matrix of a portfolio of three shares, there are three variances and three cells with covariances.', 'Each of the three pairs stands in two cells.'),
  fact('The covariance of P with Q is the same as that of Q with P.', 'The covariance of P with Q has the opposite sign to that of Q with P.', 'The products of the distances are the same in either order.'),
  fact('The covariance of a share with itself is its variance.', 'The covariance of a share with itself is always 1.', 'It is the correlation of a share with itself that is 1.'),
  fact('A security without risk has a covariance of nil with every other security.', 'A security without risk has a covariance of −1 with every other security.', 'Its return never leaves its average, so every product is nil.'),
  fact('A cell of the matrix counts with the product of two weights.', 'A cell of the matrix counts with one weight only.', 'The weight of its row and the weight of its column both belong to it.'),
  fact('The return of a portfolio needs no covariances.', 'The return of a portfolio falls if its covariances rise.', 'It is the average of the returns by weight. Covariances touch the risk alone.'),
  fact('A covariance of 90 says little by itself, as it depends on how far the two shares swing.', 'A covariance of 90 shows a closer tie than a covariance of 60, whichever shares are compared.', 'Two wild shares with a loose tie can have a larger covariance than two calm ones with a close tie.'),
  fact('With many holdings of similar size, the covariances outweigh the variances in the risk.', 'With many holdings of similar size, the variances outweigh the covariances in the risk.', 'With 50 holdings there are 50 variances but 2,450 cells with covariances.'),
  fact('The covariance of two shares lies between minus and plus the product of their standard deviations.', 'The covariance of two shares can be larger than the product of their standard deviations.', 'Otherwise the correlation would lie outside −1 to +1, which cannot be.'),
  fact('If every covariance in a portfolio of long holdings rises, its risk rises.', 'If every covariance in a portfolio of long holdings rises, its risk stays as long as the variances stay.', 'Each covariance enters with a weight above nil.'),
  fact('A share whose covariance with a portfolio is below the variance of the portfolio lowers the risk when a little of it is added.', 'A share lowers the risk of a portfolio only if its covariance with the portfolio is below nil.', 'The addition replaces an even part of the old holdings, so the variance of the portfolio is the yardstick.'),
  fact('What the holdings add to the variance, each with its covariance with the portfolio, comes to exactly the variance.', 'What the holdings add to the variance, each with its covariance with the portfolio, comes to more than the variance.', 'The weights × covariances with the portfolio are the rows of the matrix, and together they fill it.'),
];

const SPLIT: Fact[] = [
  fact('Market risk and own risk add up as variances.', 'Market risk and own risk add up as standard deviations.', 'The two have nothing to do with each other, so their squares add up.'),
  fact('Beta² × variance of the market is the market part of a variance.', 'Beta × variance of the market is the market part of a variance.', 'The market part of the return is beta × the market return, and a variance squares the factor.'),
  fact('The square of the correlation with the market is the part of the variance that the market explains.', 'The correlation with the market is the part of the variance that the market explains.', 'A correlation of 0.5 leaves 75% of the variance unexplained.'),
  fact('Of two shares with the same beta, the one with the higher correlation with the market has less own risk.', 'Of two shares with the same beta, the one with the higher correlation with the market has more own risk.', 'The market part is the same for both, and it is a larger part of a smaller whole.'),
  fact('A share can have a high total risk and a low beta.', 'A share with a high total risk has a high beta.', 'Its swings may be its own and have little to do with the market.'),
  fact('Beta of a portfolio is the average of the betas, weighted by value.', 'Beta of a portfolio is lower than the weighted average of the betas, thanks to spreading.', 'Spreading removes own risk. Market risk just averages out.'),
  fact('Selling a share for cash lowers beta by the weight of the share × its beta.', 'Selling a share for cash leaves beta as it was, as cash is no share.', 'Cash has a beta of nil and still has a weight.'),
  fact('A portfolio with a beta of 1 can still have a higher risk than the market.', 'A portfolio with a beta of 1 has the same risk as the market.', 'It also has the own risk that has not been spread away.'),
  fact('A fund that holds the whole market in its proportions has a correlation of +1 with it.', 'A fund that holds the whole market in its proportions has a correlation of nil with it.', 'Its return is the return of the market.'),
  fact('With a beta of nil, the whole variance of a share is own risk.', 'With a beta of nil, a share has no risk at all.', 'It does not follow the market, but it can still swing for reasons of its own.'),
  fact('If own risks are unrelated, the own variance of each share counts in the portfolio with its weight squared.', 'If own risks are unrelated, the own variance of each share counts in the portfolio with its plain weight.', 'This is why they fade fast when the money is spread.'),
  fact('A share with a negative correlation with the market has a beta below nil.', 'A share with a negative correlation with the market has a beta between 0 and 1.', 'Beta is the correlation × standard deviation of the share ÷ standard deviation of the market. Only the correlation can be below nil.'),
];

const TOGETHER: Fact[] = [
  fact('A correlation of 0.5 means that the two shares tend to move the same way, but not always.', 'A correlation of 0.5 means that the two shares move the same way in exactly half of all years.', 'It measures how close the points lie to a line, and it does not count years.'),
  fact('Two shares can both rise over ten years and still have a correlation below nil.', 'Two shares that both rise over ten years have a correlation above nil.', 'What counts is whether they are above their own averages at the same time.'),
  fact('If all returns of a share are doubled, its correlation with another share stays the same.', 'If all returns of a share are doubled, its correlation with another share doubles too.', 'The covariance doubles, and so does the standard deviation below it.'),
  fact('If all returns of a share are doubled, its covariance with another share doubles.', 'If all returns of a share are doubled, its covariance with another share stays the same.', 'Each distance from the average is twice as large.'),
  fact('Dividing by the number of years or by one less gives the same correlation, if it is done throughout.', 'Dividing by one less than the number of years gives a higher correlation than dividing by their number.', 'The same divisor stands on top and below, and it cancels out.'),
  fact('A correlation found from past years may change, above all in a crisis.', 'A correlation found from past years stays the same in a crisis.', 'In a panic most shares fall together, and correlations rise just when low ones are needed.'),
  fact('With two states only, two shares that both move have a correlation of +1 or −1.', 'With two states only, two shares that both move have a correlation of nil.', 'Two points always lie on one straight line.'),
  fact('A steady loss of 2% each year has a standard deviation of nil.', 'A steady loss of 2% each year has a standard deviation of 2%.', 'The return never leaves its average. A sure loss is bad, but it is not uncertain.'),
  fact('The geometric mean of uneven yearly returns lies below the arithmetic mean.', 'The geometric mean of uneven yearly returns lies above the arithmetic mean.', 'After a loss, the later gain works on a smaller sum.'),
  fact('For next year alone, the expected return is the average weighted by probability.', 'For next year alone, the expected return is the return of the most likely state.', 'All states count, each with its chance.'),
  fact('A covariance over states of the future weighs each product by its probability.', 'A covariance over states of the future divides the sum of the products by the number of states.', 'States need not be equally likely.'),
  fact('For the variance of a sample of years, the sum of the squares is divided by one less than their number.', 'For the variance of a sample of years, the sum of the squares is divided by one more than their number.', 'The average was found from the same years, and this makes the distances a little too small.'),
];

const SCENES: Scene[] = [
  {
    stem: 'An analyst gives a covariance of 390 between two shares with standard deviations of 15% and 24%. What should you say before you use it?',
    correct: 'It cannot be right, as it would mean a correlation above 1',
    wrong: [
      err('It is fine, as a covariance has no upper limit at all', 'Took a covariance to be free of any limit.', 'It cannot exceed the product of the two standard deviations, here 360.', true),
      err('It is fine, as both shares seem to move closely together', 'Judged the size without a yardstick.', 'The yardstick is 15 × 24 = 360.'),
      err('It cannot be right, as a covariance is always below 100', 'Invented a limit.', 'The limit depends on the two risks. For these shares it is 360.'),
    ],
    why: '390 ÷ (15 × 24) = 1.08. No correlation lies above 1, so one of the three figures is wrong.',
  },
  {
    stem: 'A student has the variance of three shares with equal weights. The squares come to 60, and the three joint terms, taken once each, to 25. The student writes a variance of 85. What is the right figure?',
    correct: '110, as each joint term counts twice',
    wrong: [
      err('85, as each pair of shares is one pair', 'Counted each pair once.', 'P with Q and Q with P are two cells of the matrix.', true),
      err('60, as the shares are held in equal parts', 'Left the joint terms out.', 'Equal weights do not make covariances vanish.'),
      err('135, as each joint term counts three times', 'Counted each pair once for each share.', 'A pair fills two cells, however many shares there are.'),
    ],
    why: 'The variance is 60 + 2 × 25 = 110. The factor 2 belongs to every pair, also with three or more securities.',
  },
  {
    stem: 'Total risk of a share is 20% and its market risk 12%, both as standard deviations. A colleague states the own risk as 8%. What do you answer?',
    correct: 'It is 16%, as the squares have to be subtracted',
    wrong: [
      err('It is 8%, as total risk is made of the two parts', 'Subtracted standard deviations.', 'The parts add up as variances: 400 − 144 = 256.', true),
      err('It is 32%, as own risk comes on top of the total', 'Added the two.', 'Own risk is a part of the total, so it cannot be larger.'),
      err('It is 40%, as 8 is 40% of the total risk of 20', 'Gave a part of the whole as a risk.', 'The question is the size of the own risk, not its part.'),
    ],
    why: '√(20² − 12²) = √256 = 16%. Some answers in exams subtract the standard deviations as they stand. This gives a figure that is no standard deviation of anything.',
  },
  {
    stem: 'A fund sells a tenth of its holdings evenly and buys a gold fund. Gold has a standard deviation of 22%, the fund only 16%. Their correlation is 0.1. The risk of the fund falls. Why?',
    correct: 'Gold moves so loosely with the fund that it calms the whole',
    wrong: [
      err('Gold has the higher risk, and high risks cancel out best', 'Took a high risk as a help.', 'Swings of its own never help. The loose tie does.', true),
      err('Gold has a covariance below nil with the fund', 'Read a low correlation as one below nil.', 'The covariance is 0.1 × 16 × 22 = 35, above nil but far below 256.'),
      err('Gold has no risk that matters, as it is not a share', 'Took gold for a safe holding.', 'A standard deviation of 22% is a risk like any other.'),
    ],
    why: 'What counts for a small addition is its covariance with the fund, 35, against the variance of the fund, 256. As long as it is lower, the risk goes down.',
  },
  {
    stem: 'Two funds each hold 30 shares and have a beta of 1. Fund P has a standard deviation of 17%, Fund Q of 25%, and the market 16%. What explains the gap between P and Q?',
    correct: 'Fund Q has kept far more own risk, perhaps of one trade',
    wrong: [
      err('Fund Q has far more market risk than Fund P', 'Took every difference for market risk.', 'Both have a beta of 1, so their market risk is 16% each.', true),
      err('Fund Q must hold fewer shares than it says', 'Took the number of shares as the only thing that counts.', 'Thirty shares of one trade move together and spread little.'),
      err('Fund Q must have the higher expected return', 'Read risk as a promise of return.', 'Own risk earns no reward in the usual model.'),
    ],
    why: 'Market variance is 256 for both. Own variance is 289 − 256 = 33 for P, but 625 − 256 = 369 for Q. Shares that share a trade or a region carry risks that are not spread away.',
  },
  {
    stem: 'A report says: “This portfolio has a correlation of 0.95 with the market, so it returns 95% of what the market returns.” What is wrong?',
    correct: 'A correlation tells how closely it follows, not how strongly',
    wrong: [
      err('Nothing, as 0.95 is the share of the movement it takes part in', 'Read a correlation as a beta.', 'With the same correlation, a portfolio may swing half or twice as much as the market.', true),
      err('The figure should be squared, and then it is right', 'Took the part of the variance as a part of the return.', '0.95² = 90% of the variance is explained. This says nothing on the size of the returns.'),
      err('It would be right for a single share, but not for a portfolio', 'Looked for the fault in the kind of holding.', 'The meaning of a correlation is the same for both.'),
    ],
    why: 'How strongly a portfolio moves with the market is told by beta. With a standard deviation of 30% against 15%, a correlation of 0.95 means a beta of 1.9.',
  },
  {
    stem: 'Over two years a portfolio of ₹ 10,00,000 first gained 50% and then lost 40%. The manager reports an average return of 5% a year. What did the owner really get?',
    correct: 'A loss: ₹ 9,00,000 are left of the ₹ 10,00,000',
    wrong: [
      err('A gain of about 10% in all, or 5% a year', 'Added the rates.', 'The loss of 40% is taken from ₹ 15,00,000.', true),
      err('Nothing: gain and loss of the two years cancel out', 'Took a gain and a loss to offset each other.', '1.50 × 0.60 = 0.90.'),
      err('A gain of ₹ 5,00,000, of which ₹ 4,00,000 went again', 'Took the loss from the first sum.', '40% of ₹ 15,00,000 are ₹ 6,00,000.'),
    ],
    why: '10,00,000 × 1.50 × 0.60 = 9,00,000. The arithmetic mean of 5% hides this. The geometric mean is √0.90 − 1, about −5.1% a year.',
  },
  {
    stem: 'A holder of long government bonds says: “The State always pays, so I have no risk.” The money is needed in two years, and the bonds run for fifteen. What should be answered?',
    correct: 'The price in two years is not known, so there is a risk',
    wrong: [
      err('That is right, as only a default would be a risk', 'Took default for the only risk.', 'If rates rise, a bond with thirteen years left sells for much less.', true),
      err('The State may well not pay within two years', 'Doubted the borrower.', 'Default is hardly the point here. The selling price is.'),
      err('There is no risk, but also no return above nil', 'Took safe payments for no return.', 'The bonds do pay interest.'),
    ],
    why: 'Bonds are free of interest rate risk only for those who need the money on the day the bond ends, and even then coupons must be lent again. “Risk-free” fits a safe security whose life matches the need for the money.',
  },
  {
    stem: 'A share has given 15% a year on average with a standard deviation of 45%. Its correlation with a wide fund is 0.1, and the fund has a risk of 18%. An adviser calls it “far too risky for the fund”. What do you say?',
    correct: 'In a small dose it lowers the risk of the fund',
    wrong: [
      err('The adviser is right, as 45% is far above 18%', 'Compared two risks held alone.', 'For an addition, the covariance counts: 0.1 × 45 × 18 = 81, against 324.', true),
      err('It lowers the risk, however much of it is bought', 'Took a small addition for a large one.', 'With much of the money in it, its own 45% takes over.'),
      err('It leaves the risk of the fund unchanged', 'Took a loose tie for no effect.', 'Replacing a little of the fund by it reduces the movements of the whole.'),
    ],
    why: 'The covariance with the fund is 81, a quarter of the variance of the fund. So the first rupees moved into the share take risk away. This stops once its weight grows.',
  },
  {
    stem: 'A clerk works out the risk of a portfolio of three shares and finds a variance of −14. What follows?',
    correct: 'There is a mistake, as no variance can be below nil',
    wrong: [
      err('The portfolio is safer than a sure payment', 'Gave a meaning to a figure that cannot occur.', 'Nothing is safer than no variation at all.', true),
      err('The minus sign can be dropped, and the risk is √14', 'Repaired the sign and not the mistake.', 'The working has to be checked, or the correlations do not fit together.'),
      err('The shares are negatively correlated with one another', 'Took the sign from the covariances.', 'Covariances may be below nil. Their sum with the squares may not.'),
    ],
    why: 'A variance is an average of squares. If the working is right, then the given correlations cannot all hold at once: three shares cannot each move against the other two in full.',
  },
  {
    stem: 'A fund has 40% in shares with a beta of 1.5 and 60% in treasury bills. Its report states a beta of 1.5, “as treasury bills have no beta”. What is right?',
    correct: 'Beta is 0.6, as the bills count with a beta of nil',
    wrong: [
      err('Beta is 1.5, as only the shares have a beta', 'Left the bills out of the weights.', 'Sixty rupees of a hundred do not move with the market.', true),
      err('Beta is 0.75, as there are two kinds of holdings', 'Took a plain average.', 'The weights are 40% and 60%.'),
      err('Beta is 1.2, as the bills have a beta of 1', 'Gave the bills the beta of the market.', 'Their return does not follow the market.'),
    ],
    why: '0.4 × 1.5 + 0.6 × 0 = 0.6. If the market falls by 10%, the fund should fall by about 6%.',
  },
  {
    stem: 'Beta of a portfolio is 0.9, the market has a standard deviation of 20%, and the portfolio of 18%. How much own risk is left in the portfolio?',
    correct: 'None: the market explains all of its variance',
    wrong: [
      err('2%, as 20% − 18% is what the two do not share', 'Compared the two risks as they stand.', 'The market part of the portfolio is 0.9 × 20% = 18%.', true),
      err('10%, as a beta of 0.9 leaves 0.1 for own risk', 'Took 1 − beta for the own part.', 'Beta tells the strength of the tie. The own part is what is left of the variance.'),
      err('19%, as 0.9² = 81% is explained by the market', 'Squared beta in place of the correlation.', 'The correlation is 0.9 × 20 ÷ 18 = 1, and its square is 100%.'),
    ],
    why: 'Market part: (0.9 × 20)² = 324, which is the whole variance of 18². The portfolio looks like 90% in the market and 10% in treasury bills.',
  },
];

const matrixFacts = factTemplate({ id: 'V28.true-of-the-matrix', conceptId: 'c3', difficulty: 'medium', about: 'the variances and covariances of a portfolio', facts: MATRIX, hints: ['Picture the square table: securities along the side and along the top.'] });
const splitStatements = statementsTemplate({ id: 'V28.three-statements-on-market-and-own-risk', conceptId: 'c5', difficulty: 'medium', about: 'market risk and own risk (the market itself swings)', facts: SPLIT, hints: ['Test each one with a beta of 1 or of nil.'] });
const together = tfTemplate({ id: 'V28.tf-moving-together', conceptId: 'c2', difficulty: 'medium', facts: TOGETHER, hints: ['Two shares, a few years: draw it in your mind.'] });
const slips = sceneTemplate({ id: 'V28.what-is-wrong-in-this-reading', conceptId: 'c4', difficulty: 'complex', scenes: SCENES, hints: ['Put the figures together and test the claim.'] });

export const wordTemplates: Template[] = [kinds, match, matrixFacts, splitStatements, together, slips].map((t) => twoMarks(t as Template));
