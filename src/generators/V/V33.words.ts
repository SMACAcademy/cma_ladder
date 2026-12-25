/** V33 word templates: which model speaks, the single index model, arbitrage pricing, kinds of factors, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V33.shared';

type K = 'index' | 'capm' | 'apt' | 'three';
const MODELS: Record<K, Category> = {
  index: { label: 'Single index model', means: 'It describes how returns move together, through one index and an own part. It is a tool that saves work.' },
  capm: { label: 'Capital asset pricing model', means: 'It says which return is required, from beta with the market portfolio alone.' },
  apt: { label: 'Arbitrage pricing theory', means: 'It derives a price for each of several common factors, without naming them, from the absence of gains without risk.' },
  three: { label: 'Three-factor model', means: 'It names three factors: the market, the size of firms, and book value against price.' },
};
const SPEAKS: Item<K>[] = [
  item('Each share needs an alpha, a beta and an own variance. All covariances follow from the betas.', 'index', 'capm', 'This saving of estimates is what the model was made for.'),
  item('It assumes that the own movements of two shares are not related to each other. This makes the risk of a portfolio easy to find.', 'index', 'apt', 'Any link between two shares runs through the index.'),
  item('It ranks shares by excess return to beta and compares them with a cut-off rate, to find the best portfolio.', 'index', 'capm', 'The method builds on the simple covariances of this model.'),
  item('It describes the return of a share as alpha + beta × return of an index + an own part, and says nothing about a fair price.', 'index', 'three', 'It is a statement about movements.'),
  item('It assumes that all investors hold the market portfolio, mixed with lending or borrowing.', 'capm', 'apt', 'Only then is beta with this portfolio the one measure that is paid for.'),
  item('A share with a beta of 1 is required to return as much as the market portfolio, whatever its other traits.', 'capm', 'three', 'No other factor is paid for in this model.'),
  item('Its only factor is the market portfolio, and its line is found from the wish of all investors to reach the best mix of return and risk.', 'capm', 'index', 'It is a model of balance in the whole market.'),
  item('It holds that own risk earns nothing and that one single measure, beta, explains all differences in required return.', 'capm', 'apt', 'With several factors there would be several measures.'),
  item('It needs no market portfolio. It asks only that no gain can be made without risk and without own money.', 'apt', 'capm', 'Prices are held in line by traders who use each gap.'),
  item('It says that several common factors may be paid for, but leaves open how many there are and which ones.', 'apt', 'three', 'The user has to find the factors.'),
  item('Two widely spread portfolios with the same sensitivities must have the same expected return. Otherwise one is bought and the other sold.', 'apt', 'index', 'This law of one price is the heart of the theory.'),
  item('A user puts in surprises in output, inflation, the gap between short and long rates, and the extra yield of weak borrowers.', 'apt', 'three', 'The factors come from the economy. The theory leaves the choice to the user.'),
  item('Beside the market it uses the lead of small firms over large ones, and that of high over low book-to-price.', 'three', 'apt', 'These are the factors for size and for value.'),
  item('Its factors are returns of portfolios sorted by traits of firms. They were chosen because they fitted past returns.', 'three', 'capm', 'The choice came from the figures and not from a theory of prices.'),
  item('A fund of small, cheaply priced firms beat the market for years. In this model its alpha is nearly nil.', 'three', 'capm', 'The two extra factors explain the lead.'),
  item('It splits the performance of a fund into the parts for market, size and value, and calls only the rest skill.', 'three', 'index', 'A single index would leave the parts for size and value in alpha.'),
];

const INDEX_FACTS: Fact[] = [
  fact('In the single index model, two shares are linked only through the index.', 'In the single index model, two shares are linked through the index and through their own parts.', 'The own parts are taken as not related. This is an assumption, and shares of one industry often break it.'),
  fact('Beta squared × variance of the index is the market part of the variance of a share.', 'Beta × variance of the index is the market part of the variance of a share.', 'Beta stretches the movement. In a variance, a stretch counts squared.'),
  fact('The own variance of an evenly split portfolio falls as shares are added.', 'The own variance of an evenly split portfolio rises as shares are added.', 'With n shares it is the average own variance ÷ n.'),
  fact('The beta of a portfolio is the average of the betas, weighted by value.', 'The beta of a portfolio is the average of the squared betas, weighted by value.', 'Returns add up in proportion to the money, and so do sensitivities.'),
  fact('For 100 shares, the single index model needs 302 estimates.', 'For 100 shares, the single index model needs 5,150 estimates.', 'Three for each share and two for the index. The larger number belongs to a covariance for every pair.'),
  fact('The model may give a wrong covariance for two shares of the same industry.', 'The model gives the exact covariance for two shares of the same industry.', 'Such shares have a link of their own, for instance the price of one raw material.'),
  fact('In the ranking for the best portfolio, shares stand in the order of excess return ÷ beta.', 'In the ranking for the best portfolio, shares stand in the order of excess return ÷ own variance.', 'Own risk will largely be spread away. The own variance decides on the weight.'),
  fact('Between two shares with the same beta and ratio, the one with the lower own variance gets more money.', 'Between two shares with the same beta and ratio, the one with the higher own variance gets more money.', 'Own risk is not paid for, so less of it is taken in.'),
  fact('A share whose ratio lies below the cut-off rate is left out if short sales are not allowed.', 'A share whose ratio lies below the cut-off rate gets the largest weight.', 'It would earn less for its market risk than the portfolio already does.'),
  fact('The variance of the residual shows how far returns stray from the line of the share.', 'The variance of the residual shows how steep the line of the share is.', 'It measures the scatter around the line. How steep the line is, beta shows.'),
  fact('The square of the correlation with the index is the part of the variance that the index explains.', 'The square of the correlation with the index is the part of the variance that is own risk.', 'What is left to 1 is the own part.'),
  fact('The model can be used with any broad index and does not need the true market portfolio.', 'The model can be used only with the true market portfolio.', 'It describes movements. The capital asset pricing model is the one that needs the market portfolio.'),
];

const APT_FACTS: Fact[] = [
  fact('Arbitrage pricing theory does not say how many factors there are.', 'Arbitrage pricing theory says that there are exactly four factors.', 'Users have worked with three, four or more. Number and names come from outside the theory.'),
  fact('A factor price is the extra return for a sensitivity of 1 to that factor.', 'A factor price is the whole return of a portfolio with a sensitivity of 1 to that factor.', 'The whole return also holds the risk-free rate.'),
  fact('Only the unexpected part of a factor moves returns.', 'Only the expected part of a factor moves returns.', 'What is expected stands in the prices already.'),
  fact('A sensitivity to a factor can be below nil.', 'A sensitivity to a factor cannot be below nil.', 'A lender gains and a borrower loses by the same surprise in interest rates.'),
  fact('An arbitrage uses no own money and bears no risk.', 'An arbitrage uses own money and bears the risk of the common factors.', 'What is bought is paid for by what is sold, and both sides move alike.'),
  fact('Arbitrage works best with widely spread portfolios.', 'Arbitrage works best with single shares.', 'In a single share, own risk is left, so the gain is not sure.'),
  fact('The theory needs investors who prefer more wealth to less, and some who can use a gap in prices.', 'The theory needs all investors to hold the same portfolio.', 'A few alert traders are enough to bring prices into line.'),
  fact('With the market portfolio as its only factor, the theory leads to the line of the capital asset pricing model.', 'With the market portfolio as its only factor, the theory leads to a line steeper than that of the capital asset pricing model.', 'The factor price is then the market premium.'),
  fact('A portfolio with a sensitivity of nil to all factors should earn the risk-free rate.', 'A portfolio with a sensitivity of nil to all factors should earn the market return.', 'If it is widely spread, nothing can surprise it.'),
  fact('If a portfolio returns more than its copy with the same sensitivities, it is bought and the copy is sold.', 'If a portfolio returns more than its copy with the same sensitivities, it is sold and the copy is bought.', 'The dear side is sold and the cheap side is bought.'),
  fact('The theory gives a return that is close to right for a single share, but may miss it for some shares.', 'The theory gives the exact return for each single share.', 'The proof holds for widely spread portfolios.'),
  fact('Trades that use a gap in prices make the gap smaller.', 'Trades that use a gap in prices make the gap wider.', 'Buying lifts the low price, and selling lowers the high one.'),
];

const KINDS: Fact[] = [
  fact('In the three-factor model, the size factor is the return of small firms less that of large firms.', 'In the three-factor model, the size factor is the return of large firms less that of small firms.', 'So a fund of small firms has a sensitivity above nil to it.'),
  fact('In the three-factor model, value shares have a high book value for their price.', 'In the three-factor model, value shares have a low book value for their price.', 'Shares with a high price for their book value are called growth shares.'),
  fact('The third factor is the return of shares with a high book-to-price ratio less that of shares with a low one.', 'The third factor is the return of shares with a high dividend less that of shares with a low one.', 'It stands for value against growth.'),
  fact('A model with factors from the economy can use surprises in inflation or output.', 'A model with factors from the economy uses the size and the book value of firms.', 'Size and book value are traits of firms, not of the economy.'),
  fact('A statistical factor model finds its factors from the returns themselves, without naming them.', 'A statistical factor model finds its factors from a theory of prices, with their names.', 'The user has to guess what they stand for.'),
  fact('More factors always fit past returns at least as well, but they need not forecast better.', 'More factors always forecast returns better.', 'With enough factors, chance in past figures is fitted too.'),
  fact('A premium that was found in past returns may be smaller in the years to come.', 'A premium that was found in past returns is sure in the years to come.', 'It may have been chance, or buyers may have used it up.'),
  fact('A four-factor model often adds momentum: past winners less past losers.', 'A four-factor model often adds the own risk of each share.', 'Own risk is no common factor.'),
  fact('A fund with an alpha above nil in the capital asset pricing model can have none in the three-factor model.', 'A fund with an alpha above nil in the capital asset pricing model always has one in the three-factor model.', 'The lead may come from holding small firms or value shares.'),
  fact('A sensitivity of nil to the size factor means that a fund does not lean to small or to large firms.', 'A sensitivity of nil to the size factor means that a fund holds small firms only.', 'It moves alike with both groups.'),
  fact('An industry can serve as a factor for the shares that belong to it.', 'An industry cannot serve as a factor, as it is not common to all shares.', 'Shares outside the industry simply have a sensitivity of nil to it. Such a factor links shares that a single index would leave apart.'),
  fact('In a model with several factors, a share has one sensitivity for each factor.', 'In a model with several factors, a share has one sensitivity for all factors together.', 'Two shares with the same market beta may differ in the others.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A fund invests in small firms that are cheap beside their book value. Over ten years its alpha is +3 points in the capital asset pricing model and about nil in a three-factor model. The manager asks for a higher fee. What do you conclude?',
    correct: 'The lead came from size and value, which cheaper funds can offer as well',
    wrong: [
      err('The lead shows skill, as the pricing model is the accepted standard', 'Took one model for the only measure.', 'A second yardstick explains the lead without any skill.', true),
      err('The three-factor model must be wrong, as it hides a true alpha', 'Preferred the wished result.', 'It names the source of the lead. The lead itself is not denied.'),
      err('The two results cannot both be right, so neither may be used', 'Took two yardsticks for a contradiction.', 'Alpha is always measured against a model.'),
    ],
    why: 'What a simple rule can copy does not need a dear manager.',
  },
  {
    stem: 'An analyst uses the single index model for a portfolio of six steel makers. The model gives a standard deviation of 19%, the full table of covariances 25%. What is the likely cause?',
    correct: 'The own parts of the six are related, which the model leaves out',
    wrong: [
      err('The full table counts the market risk of each share several times', 'Blamed the wrong side.', 'The full table holds each covariance as it was.', true),
      err('The model needs more shares before beta can be worked out at all', 'Mixed up beta and spreading.', 'Each share has a beta of its own, whatever their number.'),
      err('The index was too broad, so that the betas of the six came out too high', 'Guessed at the betas.', 'Betas that are too high would give more risk and not less.'),
    ],
    why: 'All six suffer from the same price of ore and the same demand. A factor for the industry would catch this link.',
  },
  {
    stem: 'A dealer finds that Share S returns 2 points more than arbitrage pricing theory calls for. The plan: buy S, sell its copy, and call the gain “free of risk”. What is the main objection?',
    correct: 'S is a single share, so its own risk stays in the position',
    wrong: [
      err('The copy also moves with the common factors, so nothing is gained', 'Took the cancelled part for the problem.', 'The factors cancel out on purpose. That is the use of the copy.', true),
      err('Two points are too few, as the theory asks for a gap of five', 'Made up a rule.', 'The theory knows no smallest gap. Dealing costs may set one.'),
      err('The dealer should sell S and buy the copy to make the gain', 'Turned the trade round.', 'What returns more than it should is cheap, and it is bought.'),
    ],
    why: 'The factors cancel out, but a strike or a lawsuit at S does not. The gain is sure only for widely spread portfolios.',
  },
  {
    stem: 'A share has a sensitivity of −0.9 to surprises in the oil price. Everyone expects oil to become dearer by 10% this year, and it does. A client asks why the share did not fall by 9%. What do you answer?',
    correct: 'The rise was expected, so there was no surprise to move the share',
    wrong: [
      err('The share is mispriced and should be sold before it falls', 'Applied the sensitivity to the whole rise.', 'The expected rise was in the price at the start of the year.', true),
      err('The sensitivity must have been wrong, as it should have been nil', 'Threw out the figure without need.', 'A true test is a year in which oil surprises.'),
      err('The fall comes a year later, as prices react slowly to costs', 'Made up a delay.', 'Expected news is in the price before it arrives.'),
    ],
    why: 'In a factor model, returns differ from what was expected only through surprises.',
  },
  {
    stem: 'Two managers rank shares for a portfolio of sixty shares. One divides the excess return by the standard deviation, the other by beta. Whose ranking fits the single index model?',
    correct: 'The ranking by beta, as own risk will largely be spread away',
    wrong: [
      err('The ranking by standard deviation, as it holds the whole risk of a share', 'Judged each share as if it were held alone.', 'Inside a wide portfolio, most of the own risk cancels out.', true),
      err('Either one, as both measures put shares in the same order', 'Took the two orders to be equal.', 'A share with much own risk falls back in the first ranking only.'),
      err('Neither one, as shares should be ranked by expected return alone', 'Left risk aside.', 'A high return can be no more than the pay for a high beta.'),
    ],
    why: 'What a share adds to the risk of the portfolio is above all its beta. The own variance enters later, in the weight.',
  },
  {
    stem: 'A firm asks which model it should use for its cost of equity. It has one trained accountant and data on its share and on one index. Its share moves much with the exchange rate. What do you advise?',
    correct: 'Start with the pricing model, and test whether a currency factor changes much',
    wrong: [
      err('Use as many factors as can be found, as each of them improves the fit', 'Took fit for truth.', 'With many factors, chance is fitted too, and each price has to be estimated.'),
      err('Use the single index model alone, as it gives the required return directly', 'Asked the model for what it does not say.', 'It describes movements. The required return needs a pricing model.', true),
      err('Use no model, as each of them rests on assumptions that do not hold', 'Threw out all tools.', 'A figure is needed all the same, and a model makes it open to a check.'),
    ],
    why: 'The simple model needs three figures. A second factor is worth its cost if it is clearly paid for and changes the result.',
  },
  {
    stem: 'An analyst has tried 60 traits of firms and found one that “explained” returns over the past 15 years: the number of letters in the name. What should be done with this factor?',
    correct: 'Drop it: among 60 tries, some will fit by chance alone',
    wrong: [
      err('Use it, as 15 years are long enough to rule out chance', 'Forgot the number of tries.', 'With 60 tries, a few strong results are to be expected without any cause.', true),
      err('Use it, but only for firms with long names', 'Refined a result of chance.', 'It would still lack a reason.'),
      err('Use it as an own part and not as a factor of its own', 'Moved it to another place.', 'What has no cause helps nowhere in the model.'),
    ],
    why: 'A factor should have a reason, hold in other periods and other markets, and survive dealing costs.',
  },
  {
    stem: 'Funds P and Q are widely spread and have the same sensitivities to all factors. P is expected to return 13%, Q 12%. Fees and dealing costs for the trade would be 1.4 points. What follows?',
    correct: 'The gap may stay, as nobody gains by closing it after costs',
    wrong: [
      err('The gap will close at once, as gains without risk never last', 'Left out the costs.', 'The rule holds for gains after costs.', true),
      err('The theory is refuted, as equal funds have unequal returns', 'Asked for more than the theory says.', 'It assumes that trading is free. Costs leave a band around the fair price.'),
      err('Q must have a risk that the factors do not show', 'Turned the matter round.', 'A hidden risk would have to be in P, as P returns more.'),
    ],
    why: 'Traders close a gap only down to the size of their costs.',
  },
  {
    stem: 'A trust wants protection from surprises in inflation. It holds a fund with sensitivities of 1.1 to the economy and −0.8 to inflation. Which step fits best?',
    correct: 'Add a holding that gains from higher inflation, until the sum is near nil',
    wrong: [
      err('Add more shares of the same kind, until the fund is spread widely', 'Took spreading for a cure.', 'Inflation is a common factor. It does not cancel out among such shares.', true),
      err('Sell half of the fund, as this brings the sensitivity to +0.8', 'Got the arithmetic wrong.', 'Half of the fund has a sensitivity of −0.4.'),
      err('Do nothing, as a sensitivity below nil is protection already', 'Misread the sign.', 'With −0.8 the fund loses when inflation is higher than expected.'),
    ],
    why: 'Sensitivities add up with their weights. A second holding with a sensitivity above nil can cancel the first.',
  },
  {
    stem: 'In a list ranked by excess return to beta, the first eight shares have ratios above the cut-off rate of 6.2. The ninth has 6.1 and a very low own variance. A trainee wants to add it “because it is so safe”. What do you say?',
    correct: 'It stays out: it pays less for its beta than the portfolio already does',
    wrong: [
      err('It comes in, as a low own variance raises its weight', 'Used the own variance too early.', 'It scales a weight that is below nil here.', true),
      err('It comes in, as 6.1 and 6.2 are nearly the same', 'Rounded a rule away.', 'The rule is clear. A small gap only means that little would be lost.'),
      err('It stays out, as a portfolio may not hold more than eight shares', 'Made up a limit.', 'The number follows from the ratios and is not fixed.'),
    ],
    why: 'The weight is beta ÷ own variance × (ratio − cut-off rate). With 6.1 − 6.2 it is below nil, and shares are not sold short.',
  },
  {
    stem: 'A share has a market beta of 1. In a three-factor model, its sensitivities are 1.0 to the market, −0.4 to size and −0.5 to value. Both premiums are above nil. What does the model say about its required return?',
    correct: 'It is below that of the market, as two premiums are taken off',
    wrong: [
      err('It is equal to that of the market, as the market beta is 1', 'Stopped at the first factor.', 'That is the answer of the capital asset pricing model.', true),
      err('It is above that of the market, as three risks are borne', 'Counted the factors and not their signs.', 'Sensitivities below nil lower the required return.'),
      err('It cannot be found, as sensitivities below nil are not allowed', 'Took the sign for an error.', 'Large growth firms often show such figures.'),
    ],
    why: 'It is a large growth firm. The model asks less of it than of the average share.',
  },
  {
    stem: 'The variance of a share is 900, and an index explains 20% of it. A client holds only this share and asks what an index hedge can do. What is right?',
    correct: 'It removes the market part, but four fifths of the variance stay',
    wrong: [
      err('It removes nearly all risk, as beta shows the whole link with the market', 'Took a full hedge of beta for a full hedge.', 'Own risk is untouched by the index.', true),
      err('It removes four fifths, as the index explains the smaller part', 'Exchanged the two parts.', 'The index can only cancel what it explains.'),
      err('It removes nothing, as a single share does not move with an index', 'Read 20% as nil.', 'The market part is 180 of the 900.'),
    ],
    why: 'What is left is 720, a standard deviation of about 27%. Only spreading the money helps against it.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V33.which-model-speaks', conceptId: 'c7', difficulty: 'easy', cats: MODELS, items: SPEAKS, ask: 'Which model is this?', hints: ['Does it describe movements or fix a required return? Does it name its factors?'] }),
  matchTemplate({
    id: 'V33.match-terms-of-factor-models',
    conceptId: 'c7',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Residual', 'Part of a return that the factors do not explain'],
      ['Factor sensitivity', 'Change in return for a surprise of one point in a factor'],
      ['Factor price', 'Extra expected return for a sensitivity of 1'],
      ['Surprise', 'What came out less what had been expected'],
      ['Cut-off rate', 'Lowest ratio of excess return to beta that still enters the best portfolio'],
      ['Arbitrage', 'Gain without risk and without own money, from two prices for one thing'],
      ['Size factor', 'Return of small firms less return of large firms'],
      ['Value factor', 'Return of high less return of low book-to-price shares'],
      ['Momentum factor', 'Return of past winners less return of past losers'],
      ['Copying portfolio', 'Mix with the same sensitivities as the fund it is compared with'],
    ],
    hints: ['Which terms are returns, and which are measures?'],
  }),
  statementsTemplate({ id: 'V33.three-statements-on-the-index-model', conceptId: 'c1', difficulty: 'medium', about: 'the single index model', facts: INDEX_FACTS, hints: ['The index is the only link between two shares.'] }),
  factTemplate({ id: 'V33.true-of-arbitrage-pricing', conceptId: 'c5', difficulty: 'medium', about: 'arbitrage pricing theory', ask: 'either', facts: APT_FACTS, hints: ['Equal sensitivities, equal expected returns.'] }),
  tfTemplate({ id: 'V33.tf-kinds-of-factors', conceptId: 'c7', difficulty: 'medium', facts: KINDS, hints: ['Traits of firms, figures of the economy, or factors found in the returns?'] }),
  sceneTemplate({ id: 'V33.advice-with-factor-models', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What does the model describe, and what does it leave out?'] }),
].map((t) => twoMarks(t as Template));
