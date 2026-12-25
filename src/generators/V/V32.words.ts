/** V32 word templates: assumptions, the two lines, how shares follow the market, estimates of beta, tests of the model, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V32.shared';

type A = 'same' | 'loans' | 'costs' | 'size';
const ASSUMED: Record<A, Category> = {
  same: { label: 'All investors expect the same returns and risks', means: 'This assumption speaks of what investors know and believe.' },
  loans: { label: 'All can lend and borrow at the risk-free rate', means: 'This assumption speaks of the rate for loans, for savers and borrowers alike.' },
  costs: { label: 'There are no taxes and no dealing costs', means: 'This assumption speaks of what is lost when securities are bought, sold or held.' },
  size: { label: 'No single investor can move a price', means: 'This assumption speaks of the size of an investor beside the market.' },
};
const BROKEN: Item<A>[] = [
  item('One analyst expects steel shares to return 18%, another expects 4%. Both act on their own figure.', 'same', 'size', 'Their expectations differ, so they do not see the same market line.'),
  item('News of a large order reaches fund managers in the morning and small savers in the evening.', 'same', 'costs', 'In between, the two groups judge the share by different facts.'),
  item('Some investors plan for one month and others for ten years, and they judge the risk of a share quite differently.', 'same', 'loans', 'The model lets all look at the same single period.'),
  item('Half of the traders use a beta of 0.8 for a share, and the other half a beta of 1.3.', 'same', 'size', 'They do not agree on the risk.'),
  item('A saver gets 6% on treasury bills, but pays 13% for a personal loan.', 'loans', 'costs', 'The two rates should be one. A mix with borrowed money then lies below the capital market line.'),
  item('A bank lends against shares only up to half of their value.', 'loans', 'size', 'The model lets anyone borrow as much as wanted.'),
  item('A trust may not take up any loan under its deed, although it would like to hold more shares.', 'loans', 'costs', 'It cannot reach the points of the line that need borrowed money.'),
  item('Small firms cannot borrow at the rate that the government pays.', 'loans', 'same', 'Their rate holds a premium for their own risk.'),
  item('Gains on shares sold within a year are taxed at a higher rate than gains on shares held longer.', 'costs', 'same', 'Two holders of one share then keep different returns.'),
  item('A broker charges 0.4% on each purchase and on each sale.', 'costs', 'loans', 'Small errors in price are not worth correcting then.'),
  item('Dividends are taxed in the hands of some investors, while others are exempt.', 'costs', 'same', 'After tax, the same share gives them different returns.'),
  item('A fee is due on each transfer, so an investor leaves a slightly dear share in the portfolio.', 'costs', 'size', 'Without the fee, the share would be sold.'),
  item('A large insurer sells its holding of a small company, and the price drops by 15% on this sale alone.', 'size', 'same', 'The model lets every investor take prices as given.'),
  item('A family owns 70% of a firm. As soon as it buys a little more, the price jumps.', 'size', 'costs', 'One holder moves the price here.'),
  item('Two funds are so large that each of their orders changes the price of the share they want.', 'size', 'loans', 'They cannot buy at the price they see.'),
  item('One dealer holds nearly all shares of a tiny company and sets the price as it likes.', 'size', 'same', 'A single seller rules this market.'),
];

type M = 'more' | 'even' | 'less' | 'against';
const TYPES: Record<M, Category> = {
  more: { label: 'Aggressive: a beta above 1', means: 'Such a share moves more than the market, up and down.' },
  even: { label: 'Neutral: a beta of 1', means: 'Such a holding moves just like the market.' },
  less: { label: 'Defensive: a beta between nil and 1', means: 'Such a share moves in the same direction as the market, but less.' },
  against: { label: 'A beta below nil', means: 'Such a holding tends to move against the market.' },
};
const MOVES: Item<M>[] = [
  item('When the market rises by 10%, the share tends to rise by 16%. When the market falls by 10%, it tends to fall by 16%.', 'more', 'less', 'The share moves 1.6 times as far as the market.'),
  item('A maker of luxury cars sells far more in good times and hardly anything in bad times. Its share swings more widely than the index.', 'more', 'less', 'Its profits follow the economy strongly, so its market risk is high.'),
  item('The covariance of the share with the market is 540, and the variance of the market is 400, both in percent squared.', 'more', 'less', '540 ÷ 400 = 1.35.'),
  item('The share is fairly priced and is expected to return more than the market. The market return lies above the risk-free rate.', 'more', 'against', 'A higher required return than that of the market needs a beta above 1.'),
  item('An index fund holds every share of the market in the market’s own proportions.', 'even', 'less', 'The market has a beta of 1 with itself, and so has its copy.'),
  item('The characteristic line of the share climbs by exactly one point for each point of the market.', 'even', 'more', 'The slope of this line is beta.'),
  item('Half of the money is in shares with a beta of 1.4, the other half in shares with a beta of 0.6.', 'even', 'less', 'The average is 0.5 × 1.4 + 0.5 × 0.6 = 1.'),
  item('A maker of salt and soap sells nearly the same amount in every year. When the market falls by 20%, its share tends to fall by 8%.', 'less', 'against', 'It falls as well, but only 0.4 times as far.'),
  item('The covariance of the share with the market is 210, and the variance of the market is 300, both in percent squared.', 'less', 'more', '210 ÷ 300 = 0.7.'),
  item('A portfolio holds an index fund with 60% of the money and treasury bills with 40%.', 'less', 'even', 'Treasury bills have a beta of nil, so the whole has 0.6.'),
  item('The share is fairly priced. Its expected return lies half way between the risk-free rate and the higher return of the market.', 'less', 'even', 'Half of the market premium means a beta of 0.5.'),
  item('The holding tends to gain when the market falls and to lose when the market rises.', 'against', 'less', 'It moves in the other direction.'),
  item('The correlation of the security with the market is −0.3.', 'against', 'less', 'Beta has the sign of the correlation.'),
  item('Under the model, the holding is required to return less than the risk-free rate, although the market return lies above that rate.', 'against', 'less', 'It works like an insurance for the rest of the portfolio, and investors pay for this with a low return.'),
];

const LINES: Fact[] = [
  fact('The security market line has beta on its horizontal axis.', 'The security market line has the standard deviation on its horizontal axis.', 'It pays for market risk only, and beta measures that part.'),
  fact('The capital market line has the standard deviation on its horizontal axis.', 'The capital market line has beta on its horizontal axis.', 'It holds portfolios with no own risk left, so their total risk is market risk.'),
  fact('The slope of the security market line is the market premium.', 'The slope of the security market line is the beta of the share.', 'Beta is a place on the axis. Each point of beta adds one market premium.'),
  fact('The slope of the capital market line is the market premium ÷ the standard deviation of the market.', 'The slope of the capital market line is the market premium × the standard deviation of the market.', 'It shows the reward for one point of total risk and is called the market price of risk.'),
  fact('A fairly priced single share lies on the security market line.', 'A fairly priced single share lies on the capital market line.', 'Most single shares carry own risk, for which nothing is paid. This puts them below the capital market line.'),
  fact('Every point of the capital market line stands for a mix of the market portfolio and the risk-free security.', 'Every point of the capital market line stands for a single share.', 'The line shows how much is lent or borrowed beside the market portfolio.'),
  fact('To the right of the market portfolio, the capital market line needs borrowed money.', 'To the right of the market portfolio, the capital market line needs money lent at the risk-free rate.', 'More risk than that of the market is reached by buying more of it than one can pay for.'),
  fact('An efficient portfolio that is fairly priced lies on both lines.', 'An efficient portfolio lies on the capital market line, but never on the security market line.', 'It holds market risk only, and its beta is then its risk ÷ the risk of the market.'),
  fact('If the risk-free rate rises by a point and the market return stays the same, the security market line becomes flatter.', 'If the risk-free rate rises by a point and the market return stays the same, the security market line becomes steeper.', 'The line starts higher and still passes through the market at a beta of 1.'),
  fact('If investors become more afraid of risk, the security market line becomes steeper.', 'If investors become more afraid of risk, the security market line shifts up by the same distance for every beta.', 'The market premium grows. A share with a high beta feels this more than one with a low beta.'),
  fact('If expected inflation raises the risk-free rate and the market return by one point each, the security market line moves up as a whole.', 'If expected inflation raises the risk-free rate and the market return by one point each, the security market line becomes steeper.', 'The premium is the same as before, so the slope does not change.'),
  fact('The characteristic line sets the returns of one share against those of the market over time.', 'The characteristic line sets the expected returns of many shares against their betas at one moment.', 'Its slope is the beta of the share. The line across many shares is the security market line.'),
];

const ESTIMATES: Fact[] = [
  fact('The slope of the characteristic line is the beta of the share.', 'The slope of the characteristic line is the alpha of the share.', 'The slope says how far the share moves with the market. Alpha is where the line cuts the axis, if both returns are measured above the risk-free rate.'),
  fact('Beta is the same whether both sums of products are divided by n or by n − 1.', 'Beta is higher if both sums of products are divided by n − 1 and not by n.', 'The divisor stands at the top and at the bottom, so it cancels out.'),
  fact('With a constant risk-free rate, whole returns and returns above that rate give the same beta.', 'With a constant risk-free rate, whole returns give a higher beta than returns above that rate.', 'Taking the same figure off every year moves all points, but does not turn the line.'),
  fact('The square of the correlation shows which part of the variance of a share the market explains.', 'The square of beta shows which part of the variance of a share the market explains.', 'A beta may lie above 1, but a part of a whole cannot.'),
  fact('A share can have a high beta although the market explains only a small part of its variance.', 'A share with a high beta always has most of its variance explained by the market.', 'With a correlation of 0.4 and three times the risk of the market, beta is 1.2, and the market explains 16%.'),
  fact('An estimate of beta from past returns can be out of date if the firm has changed its trade.', 'An estimate of beta from past returns stays right when the firm changes its trade.', 'Old returns show the risk of the old business.'),
  fact('The estimated beta of a broad portfolio is steadier than that of a single share.', 'The estimated beta of a single share is steadier than that of a broad portfolio.', 'In a portfolio, errors above and below the true figures partly cancel out.'),
  fact('Betas estimated far above or far below 1 tend to lie nearer to 1 in the next period.', 'Betas estimated far above or far below 1 tend to lie still farther from 1 in the next period.', 'A part of an extreme figure is chance. Some analysts therefore move their estimates a little towards 1.'),
  fact('The beta of a share depends on the index with which it is compared.', 'The beta of a share is the same whatever index it is compared with.', 'Another index has other returns, so the covariance and the variance both change.'),
  fact('Daily returns of a share that is seldom traded tend to give a beta that is too low.', 'Daily returns of a share that is seldom traded tend to give a beta that is too high.', 'Its price reacts late, so the movement on the same day looks weak.'),
  fact('A share with a standard deviation above that of the market can have a beta below 1.', 'A share with a standard deviation above that of the market always has a beta above 1.', 'If much of its movement is its own, the covariance with the market can still be small.'),
  fact('The market portfolio has a beta of 1 by definition.', 'The market portfolio has a beta of nil by definition.', 'Its covariance with itself is its own variance, and that ÷ itself is 1.'),
];

const TESTS: Fact[] = [
  fact('Over long periods, tests have found the line between beta and average return to be flatter than the model says.', 'Over long periods, tests have found the line between beta and average return to be steeper than the model says.', 'Shares with a low beta gave more than the model asked for, and shares with a high beta gave less.'),
  fact('In many tests, the line cuts the axis above the risk-free rate.', 'In many tests, the line cuts the axis below the risk-free rate.', 'This goes with a line that is too flat: too high on the left, too low on the right.'),
  fact('Tests must use an index in place of the true market portfolio.', 'Tests can use the true market portfolio, as all its assets are listed.', 'The market of the model also holds land, private firms and skills. Nobody can observe its return.'),
  fact('A test of the model is also a test of the index that stands for the market.', 'A test of the model gives the same verdict for every index.', 'If the index is a poor stand-in, the model may be rejected though it is right, or the other way round.'),
  fact('The usual test has two steps: estimate the betas, then compare them with average returns.', 'The usual test has one step: compare the standard deviations with average returns.', 'The model speaks of beta, and beta has to be estimated first.'),
  fact('Tests often sort shares into portfolios to reduce errors in the estimated betas.', 'Tests often sort shares into portfolios to raise the average return.', 'Errors of single shares partly cancel out within a group.'),
  fact('Studies found that shares of small firms gave more over long periods than their betas explained.', 'Studies found that differences in the size of firms never went with differences in return once beta was known.', 'This is called the size effect. It was one reason to add further factors.'),
  fact('Studies found that shares with a high book value for their price gave more over long periods than their betas explained.', 'Studies found that shares with a low book value for their price gave more over long periods than their betas explained.', 'This is called the value effect. It is one of the factors in later models.'),
  fact('The model speaks of expected returns, while tests have only past returns.', 'The model speaks of past returns, so tests with past returns are exact.', 'What happened may differ from what investors had expected, even over many years.'),
  fact('The model needs no assumption that all investors hold the same amount of the risk-free security.', 'The model assumes that all investors hold the same amount of the risk-free security.', 'All hold risky assets in the same proportions. How much they lend or borrow is a matter of taste.'),
  fact('If nobody can borrow at the risk-free rate, a form of the model with a zero-beta portfolio can still hold.', 'If nobody can borrow at the risk-free rate, no straight line between beta and return is possible.', 'The return of a portfolio with a beta of nil then takes the place of the risk-free rate.'),
  fact('In the model, investors dislike risk and look at expected return and variance only.', 'In the model, investors like risk and look at expected return only.', 'That is why they spread their money, and why market risk earns a premium.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A fund returned 19% last year. The market returned 15%, and treasury bills gave 7%. The beta of the fund is 1.6. The manager asks for a bonus “for beating the market by 4 points”. What is the best reply?',
    correct: 'At its beta 19.8% was called for, so there is no gain to reward',
    wrong: [
      err('The bonus is due, as 19% is clearly more than 15%', 'Compared the fund with the market and left out its risk.', 'A beta of 1.6 lifts the return in a good year without any skill.', true),
      err('The bonus is due, as the fund took more risk than others', 'Paid for risk as such.', 'Anyone can reach a beta of 1.6 with a loan and an index fund.'),
      err('At its beta 24% was called for, so the manager did badly', 'Multiplied the whole market return by beta.', 'Beta goes with the premium of 8 points: 7% + 1.6 × 8%.'),
    ],
    why: '7% + 1.6 × (15% − 7%) = 19.8%. The fund stayed 0.8 points below this.',
  },
  {
    stem: 'A share has a beta of 0.6 on the figures of the last five years. In those years the firm milled flour. Last month it sold the mills and bought a chain of cinemas. An analyst wants the return required today. What should the analyst do about beta?',
    correct: 'Start from listed cinema firms, as the old returns show the old risk',
    wrong: [
      err('Use 0.6, as five years of data are the usual length for an estimate', 'Trusted the method and not the facts.', 'The length is usual, but the business behind the figures is gone.', true),
      err('Use 1, as a firm that has just changed its trade moves with the market', 'Took a lack of knowledge for a beta of 1.', 'Cinemas have a market risk of their own, and listed firms show it.'),
      err('Use 0.6 for some years, as a new trade shows up in prices only slowly', 'Took prices to be slow by rule.', 'The risk that a buyer takes over today is that of cinemas.'),
    ],
    why: 'Beta belongs to what the firm does now. Peers in the new trade are the better guide, cleared of the effect of their debt.',
  },
  {
    stem: 'A saver holds shares of one company only. The share has a beta of 0.5 and a standard deviation of 45%. A clerk says: “A beta of 0.5 means that you sleep well.” What is missing?',
    correct: 'Its large own risk, which beta leaves out and the saver bears in full',
    wrong: [
      err('Nothing, as the market pays for market risk and for no other risk', 'Took what is paid for as all that is borne.', 'Someone with a single share bears own risk too, and without a reward.', true),
      err('Its alpha, which has to be above nil before anybody can sleep well', 'Mixed up price and risk.', 'Alpha says whether the price is fair. It does not measure risk.'),
      err('Its price, as a share with a low beta is as a rule priced too high', 'Made up a rule.', 'A low beta says nothing about the price.'),
    ],
    why: 'Beta is the right measure inside a wide portfolio. For a single share the standard deviation counts.',
  },
  {
    stem: 'An analyst finds that a share lies 3 points above the security market line. A friend says: “In a market where the model holds, this cannot last.” Why not?',
    correct: 'Buyers push the price up until the expected return is back on the line',
    wrong: [
      err('Sellers push the price down until the expected return is back on the line', 'Turned price and return round.', 'A lower price would raise the expected return further.', true),
      err('The beta of the share rises until it explains the higher return', 'Let beta follow the return.', 'Beta depends on the business and its debt, not on a bargain price.'),
      err('The line moves up until it passes through the point of the share', 'Moved the yardstick.', 'One share does not change the premium of the whole market.'),
    ],
    why: 'A return above the line is a bargain. As the price rises, the same future cash gives a lower return.',
  },
  {
    stem: 'The board of a pension trust expects the market to fall soon and wants less market risk. It has no loan, may not deal in futures, and wants to keep the mixture of its shares as it is. Which step fits best?',
    correct: 'Sell a part of every share, buy treasury bills, and so lower beta',
    wrong: [
      err('Sell the shares with the lowest betas, as they protect the least', 'Turned the meaning of beta round.', 'The shares with low betas fall the least. Selling them raises the beta.', true),
      err('Buy more kinds of shares, as a wider spread removes market risk', 'Took spreading for a cure of market risk.', 'It removes own risk only.'),
      err('Borrow money and buy more shares, as a loan spreads the loss', 'Chose the step for a rising market.', 'A loan raises the beta of the own money.'),
    ],
    why: 'Treasury bills have a beta of nil. The mixture of shares stays the same, with less money in it. A board that may deal in futures could sell futures on the index in place of shares.',
  },
  {
    stem: 'Two analysts give the same share a beta of 0.9 and 1.4. Both worked without a slip. One used weekly returns of two years and an index of 50 shares, the other monthly returns of five years and an index of 500. What follows?',
    correct: 'Beta is an estimate, so the verdict should be tested at both figures',
    wrong: [
      err('One of them must have made an error, as a share has only one beta', 'Took an estimate for a fact.', 'Period, length of steps and index all change the figure.', true),
      err('The average of 1.15 is the true beta and settles the question', 'Took the middle for the truth.', 'It is one more estimate and not better by rule.'),
      err('Beta is useless, so the return should be set by a hunch', 'Threw out the tool with its error.', 'A range from 0.9 to 1.4 still says a good deal.'),
    ],
    why: 'If the share is a bargain at both betas, the doubt does not matter. If the verdict turns in between, the reader has to know it.',
  },
  {
    stem: 'A newspaper writes: “Over 40 years, shares with a low beta returned more than the pricing model allowed, and shares with a high beta less. So risk is not rewarded.” What is the more careful conclusion?',
    correct: 'The reward for beta was there, but smaller than the model says',
    wrong: [
      err('Risk is punished, so an investor should look for shares with a low beta only', 'Read more into the figures than they hold.', 'The line was flatter than expected. It did not point downwards.'),
      err('The model is confirmed, as the returns were not the same for all shares', 'Took any difference for a proof.', 'The model asks for a certain slope, and this was missed.'),
      err('The figures are wrong, as the model has been proved by logic', 'Took a proof from assumptions for a fact.', 'The logic holds only if the assumptions do.', true),
    ],
    why: 'A line that is too flat still climbs. Explanations include limits on borrowing, a poor stand-in for the market, and risks that beta misses.',
  },
  {
    stem: 'A trainee tests the pricing model with one share index of 30 large firms and finds that it fails. The trainee writes: “The model is refuted.” What is the main objection?',
    correct: 'The index may be a poor stand-in for the market of the model',
    wrong: [
      err('A model of prices can never be tested with any figures at all', 'Went too far.', 'Tests are possible. They test the model and the index together.'),
      err('A test needs the standard deviations and not the betas of the shares', 'Named the wrong measure of risk.', 'The model says that beta alone explains the differences.'),
      err('An index of 30 firms is too large, as single shares are to be tested', 'Turned the size of the index into a fault.', 'The market of the model holds all risky assets, so 30 firms are few.', true),
    ],
    why: 'The true market portfolio holds every risky asset, traded or not. With another index the verdict can be a different one.',
  },
  {
    stem: 'A company uses the pricing model for its cost of equity. The risk-free rate is taken from 91-day bills in one year and from ten-year bonds in the next, whichever is lower. What do you object to?',
    correct: 'The choice should fit the use and stay the same from year to year',
    wrong: [
      err('Nothing, as both securities are issued by the government', 'Looked at the issuer only.', 'The two rates differ, and picking the lower one makes projects look good.', true),
      err('Only the higher of the two rates is allowed in the model', 'Made up a rule.', 'The model does not name a security. The choice needs a reason.'),
      err('Neither rate may be used, as both change with inflation', 'Asked for a rate that does not exist.', 'A rate in money terms holds expected inflation, and so do the flows.'),
    ],
    why: 'For long projects a long bond is the usual choice. The market premium must be measured against the same security.',
  },
  {
    stem: 'A saver may lend at 6% but has to pay 11% for a loan. The market is expected to return 14% with a standard deviation of 20%. What happens to the capital market line for this saver?',
    correct: 'It has a bend: beyond the market portfolio it climbs more slowly',
    wrong: [
      err('It stays straight, as the market portfolio is the same for all', 'Left out the dearer loan.', 'To the right of the market portfolio, each borrowed rupee costs 11%.', true),
      err('It becomes steeper beyond the market portfolio, as the loan is dearer', 'Turned the effect round.', 'A dearer loan leaves less of the return to the saver.'),
      err('It ends at the risk-free security, as no loan is worth 11%', 'Compared the wrong rates.', 'The market is expected to return 14%, so a loan can still pay on average.'),
    ],
    why: 'With a loan the slope is (14 − 11) ÷ 20 = 0.15, and without one (14 − 6) ÷ 20 = 0.40.',
  },
  {
    stem: 'Fund P has a beta of 0.7 and an alpha of +1 point. Fund Q has a beta of 1.4 and an alpha of +1.5 points. An investor wants a beta of 0.7 for the whole portfolio, may hold treasury bills, and trusts these figures. What is best?',
    correct: 'Fund P alone: half Q and half bills would add only 0.75 points',
    wrong: [
      err('Fund Q with all the money, as it has the higher alpha', 'Left the wish of the investor aside.', 'The beta would be 1.4, twice as much as wanted.', true),
      err('Half Q and half bills, as this adds 1.5 points at a beta of 0.7', 'Took the alpha of Q for the whole mixture.', 'Half of the money earns no alpha.'),
      err('Either way, as both reach the wanted beta of 0.7', 'Compared risk only.', 'At the same beta, the higher alpha wins.'),
    ],
    why: 'Mixing with bills shrinks beta and alpha alike. At a beta of 0.7, Q brings 1.5 × 0.5 = 0.75 points and P brings 1 point.',
  },
  {
    stem: 'A manager lowers the beta of a ₹ 1 crore portfolio from 2.0 to 1.2. The plan: “Sell shares for ₹ 1 crore × (2.0 − 1.2) = ₹ 80 lakh and buy treasury bills.” All shares have about the same beta. What would happen?',
    correct: 'The beta would drop to 0.4, as each rupee sold takes away a beta of 2',
    wrong: [
      err('The beta would be 1.2 as planned, as bills have a beta of nil', 'Checked only one half of the sum.', '₹ 20 lakh of shares are left: 0.2 × 2.0 = 0.4.', true),
      err('The beta would stay at 2.0, as the shares kept are the same ones', 'Looked at the shares and not at the whole.', 'The bills belong to the portfolio as well.'),
      err('The beta would drop to 1.6, as 80 lakh is four fifths of a crore', 'Took a part of beta off by feel.', 'The beta of the whole is the average, weighted by value.'),
    ],
    why: 'Right is ₹ 1 crore × (1 − 1.2 ÷ 2.0) = ₹ 40 lakh. Then 0.6 × 2.0 = 1.2.',
  },
  {
    stem: 'An investor is sure that the market will rise strongly this year. Two shares are on offer, both fairly priced: one with a beta of 1.7, one with 0.5. If the investor is right, which share will probably do better, and what is the price of this choice?',
    correct: 'The first one, but it would also lose more if the market falls',
    wrong: [
      err('The first one, and at no price, as both shares are fairly priced', 'Took a fair price for safety.', 'A fair price pays for risk. It does not remove it.', true),
      err('The second one, as defensive shares gain most in a rising market', 'Turned aggressive and defensive round.', 'A beta of 0.5 follows a rise only by half.'),
      err('Neither, as fairly priced shares give the same return in every year', 'Took an average for a promise.', 'They differ in how they follow the market.'),
    ],
    why: 'A beta of 1.7 magnifies moves in both directions. The choice is a bet on the market and not on the share.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V32.which-assumption-is-broken', conceptId: 'c1', difficulty: 'easy', cats: ASSUMED, items: BROKEN, ask: 'Which assumption of the capital asset pricing model does not hold here?', hints: ['Is it about beliefs, loans, costs or the size of an investor?'] }),
  matchTemplate({
    id: 'V32.match-terms-of-the-model',
    conceptId: 'c5',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Security market line', 'Required return for each beta'],
      ['Capital market line', 'Expected return of efficient portfolios for each standard deviation'],
      ['Characteristic line', 'Returns of one share set against those of the market over time'],
      ['Market price of risk', 'Market premium ÷ standard deviation of the market'],
      ['Alpha', 'Expected return less the return that beta calls for'],
      ['Aggressive share', 'Tends to move farther than the market, up and down'],
      ['Defensive share', 'Tends to follow the market, but by less'],
      ['Market portfolio', 'All risky assets, each with its share in the total value'],
      ['Zero-beta portfolio', 'Risky holding whose return does not move with the market'],
      ['Coefficient of determination', 'Part of the variance of a share that the market explains'],
    ],
    hints: ['Which terms are lines, which are single figures, and which are holdings?'],
  }),
  classifyTemplate({ id: 'V32.how-does-it-follow-the-market', conceptId: 'c6', difficulty: 'easy', cats: TYPES, items: MOVES, ask: 'What kind of holding is this?', hints: ['By how much does it move for one point of the market, and in which direction?'] }),
  factTemplate({ id: 'V32.true-of-the-two-lines', conceptId: 'c2', difficulty: 'easy', about: 'the market lines (the market return is above the risk-free rate)', ask: 'either', facts: LINES, hints: ['Which measure of risk stands on the axis?'] }),
  tfTemplate({ id: 'V32.tf-assumptions-and-tests', conceptId: 'c1', difficulty: 'medium', facts: TESTS, hints: ['What does the model assume, and what can be observed?'] }),
  statementsTemplate({ id: 'V32.three-statements-on-estimating-beta', conceptId: 'c5', difficulty: 'medium', about: 'the beta of a share', facts: ESTIMATES, hints: ['Beta = covariance with the market ÷ variance of the market.'] }),
  factTemplate({ id: 'V32.true-of-the-tests', conceptId: 'c7', difficulty: 'medium', about: 'the capital asset pricing model and what tests of it have found', ask: 'either', facts: TESTS, hints: ['The line that was found is flatter than the line of the model.'] }),
  sceneTemplate({ id: 'V32.advice-with-the-model', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which risk is meant, and is the yardstick the right one for it?'] }),
].map((t) => twoMarks(t as Template));
