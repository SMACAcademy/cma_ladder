/** V29 word templates: ways to spread, what a correlation does, short sales, and the assumptions and limits of the Markowitz model. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './V28.shared';

type Way = 'naive' | 'model' | 'market' | 'none';
const ways = classifyTemplate<Way>({
  id: 'V29.which-way-of-spreading',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    naive: { label: 'Naive: many holdings, no look at how they move together', means: 'The money is spread by a simple rule, such as the same amount for each.' },
    model: { label: 'Markowitz: weights from returns, risks and covariances', means: 'The weights are worked out so that the risk is as low as it can be for a given return.' },
    market: { label: 'Market fund: every share by its market value', means: 'The fund copies the whole market. Large firms get large weights.' },
    none: { label: 'No real spreading: all holdings share one danger', means: 'The holdings carry different names but fall together.' },
  },
  ask: 'Which way of spreading is this?',
  hints: ['By which rule are the weights set?'],
  items: [
    item('Sudha puts ₹ 10,000 into each of 25 shares, picked from a list in alphabetical order.', 'naive', 'market', 'The same sum for each share is a simple rule. Nobody has looked at covariances.'),
    item('An heir divides the inheritance into five equal parts: gold, land, deposits, bonds and shares.', 'naive', 'model', 'Equal parts are a rule of thumb. It may work well, but no risk was measured.'),
    item('A club buys one share of each firm whose name was drawn from a hat, forty names in all.', 'naive', 'none', 'Chance spreads the money, without any estimate of risks.'),
    item('An analyst estimates returns, variances and 45 covariances for ten shares and lets a program find the weights.', 'model', 'market', 'The weights come from the estimates and minimise the risk for each return.'),
    item('A fund lowers the weight of two shares because their covariance with the rest has risen.', 'model', 'naive', 'The decision rests on how the holdings move together.'),
    item('A pension trust asks for the mixture that promises 11% with the smallest possible variance.', 'model', 'market', 'Least variance for a wanted return is the very question of this model.'),
    item('A fund holds all 500 shares of an index, each with its part of the total market value.', 'market', 'naive', 'The weights follow the market, and not a fixed sum for each share.'),
    item('If a firm makes up 6% of the value of all listed firms, the fund puts 6% of its money into it.', 'market', 'model', 'The rule copies the market. No covariance is estimated.'),
    item('The fund changes nothing when prices move, as the weights then follow the market by themselves.', 'market', 'naive', 'Weights by market value adjust on their own. Equal weights would call for trades.'),
    item('Kabir holds thirty shares, all of firms that build houses in one city.', 'none', 'naive', 'One slump in this city hits all thirty at once.'),
    item('A family owns five funds. Each of them holds the same ten large banks.', 'none', 'market', 'Five names on paper, but one group of shares behind them.'),
    item('An employee owns shares of the employer, a flat beside the plant, and a deposit with the staff bank of the firm.', 'none', 'naive', 'If the firm fails, job, shares, flat and deposit suffer together.'),
  ],
});

const MODEL: Fact[] = [
  fact('The Markowitz model looks at one single period of holding.', 'The Markowitz model plans the trades of many periods in advance.', 'Weights are chosen for one period. What comes later is a new problem.'),
  fact('In the model, investors judge a portfolio by its expected return and its variance alone.', 'In the model, investors judge a portfolio by the quality of its firms.', 'Two figures describe a portfolio completely in this model.'),
  fact('In the model, investors dislike risk and want more return for bearing more of it.', 'In the model, investors are indifferent to risk as long as the return is high enough.', 'Without a dislike of risk there would be no reason to spread the money.'),
  fact('The model leaves out tax and dealing costs.', 'The model takes tax and dealing costs off each expected return.', 'In its basic form, buying and selling cost nothing.'),
  fact('In the model, securities can be divided into parts of any size.', 'In the model, securities are bought in whole lots.', 'Weights such as 13.7% have to be possible for any sum.'),
  fact('In the model, one investor alone cannot move prices.', 'In the model, a large purchase raises the price for the buyer.', 'Every investor takes the prices as given.'),
  fact('The model needs an expected return, a variance and all covariances of every security.', 'The model needs only the beta of every security.', 'Working with betas alone is the short cut of the single index model.'),
  fact('The model gives a set of efficient portfolios, and the investor still has to choose among them.', 'The model names the one best portfolio for all investors.', 'The choice depends on how much risk a person will bear. A single best risky mixture needs a risk-free rate as well.'),
  fact('Variance treats a surprise upwards like a surprise downwards.', 'Variance counts only the returns below the average.', 'Both distances are squared. Critics of the model point to this.'),
  fact('Variance describes the risk well if returns lie evenly around their average.', 'Variance describes the risk well even if a small chance of ruin exists.', 'Rare heavy losses are hardly seen in a variance.'),
  fact('Small errors in the estimates can change the weights of the model greatly.', 'Small errors in the estimates cancel out in the weights of the model.', 'The program likes shares whose return is estimated too high, so errors are gathered and not lost.'),
  fact('With 100 securities, the model needs 4,950 covariances.', 'With 100 securities, the model needs 100 covariances.', '100 × 99 ÷ 2 = 4,950.'),
];

const CORRELATION: Fact[] = [
  fact('At a correlation of +1, the risk of a mixture is the average of the two risks, by weight.', 'At a correlation of +1, the risk of a mixture is nil with the right weights.', 'Without short sales, nothing is offset if both always move in step.'),
  fact('At a correlation of −1, one mixture of two shares has no risk at all.', 'At a correlation of −1, every mixture of two shares is free of risk.', 'Only the weights “risk of the other ÷ sum of both risks” do it.'),
  fact('At a correlation of nil, spreading still lowers the risk.', 'At a correlation of nil, spreading has no effect on the risk.', 'Unrelated swings often offset each other by chance.'),
  fact('Two shares with the same risk always gain from mixing if their correlation is below 1.', 'Two shares with the same risk gain from mixing only if their correlation is below nil.', 'The limit is the lower risk ÷ the higher risk, and here this is 1.'),
  fact('The expected return of a mixture does not depend on the correlation.', 'The expected return of a mixture rises as the correlation falls.', 'The correlation changes the risk alone.'),
  fact('With a correlation below 1, the risk of a mixture lies below the average of the two risks.', 'With a correlation below 1, the risk of a mixture lies below the lower of the two risks.', 'Below the average is certain. Below the lower risk needs a correlation under the ratio of the risks.'),
  fact('A share with twice the risk of another can lower the risk of a mixture if the correlation is below 0.5.', 'A share with twice the risk of another can lower the risk of a mixture only if the correlation is below nil.', 'The limit is 1 ÷ 2.'),
  fact('With equal risks and any correlation below 1, halves give the least risk.', 'With equal risks, the weights of least risk depend on the correlation.', 'Both shares are then alike in all that counts for the risk.'),
  fact('In a least-risk mixture, both shares have the same covariance with the mixture.', 'In a least-risk mixture, both shares have the same weight.', 'Otherwise a little money could be moved to the share with the lower covariance.'),
  fact('The more the correlation falls, the further the curve of mixtures bends to the left.', 'The more the correlation falls, the straighter the curve of mixtures becomes.', 'At +1 it is a straight line. Each step down bends it towards less risk.'),
  fact('With many unrelated holdings of equal size, the risk falls towards nil.', 'With many unrelated holdings of equal size, the risk falls towards half of the average risk.', 'The variance is the average variance ÷ number of holdings.'),
  fact('With a correlation of 0.25 for all pairs, endless spreading halves the risk.', 'With a correlation of 0.25 for all pairs, endless spreading cuts the risk to a quarter.', 'A quarter of the variance stays, and its root is one half.'),
];

const SHORT: Fact[] = [
  fact('A short seller gains if the price falls.', 'A short seller gains if the price rises.', 'The shares are bought back for less than they were sold for.'),
  fact('The loss of a short seller has no upper limit.', 'The loss of a short seller is limited to the money from the sale.', 'A price can rise without end, and the shares have to be given back.'),
  fact('A weight of −30% means that borrowed shares worth 30% of the own money were sold.', 'A weight of −30% means that the holding has lost 30% of its value.', 'The sign shows the side of the deal, and not a result.'),
  fact('With a short sale, the weights of a portfolio still add up to 100%.', 'With a short sale, the weights of a portfolio add up to more than 100%.', 'For example 130% and −30%.'),
  fact('With short sales, an expected return above that of the best share is possible.', 'With short sales, the expected return of the best share is still the highest possible.', 'Money from the sale of a poor share is put into the best one.'),
  fact('Without short sales, the expected return lies between the lowest and the highest of the single returns.', 'Without short sales, the expected return can lie above the highest of the single returns.', 'It is an average with weights from 0 to 1.'),
  fact('Dividends on borrowed shares have to be made good to the lender.', 'Dividends on borrowed shares belong to the short seller.', 'The lender is to be placed as if the shares had never left.'),
  fact('Selling short a share that moves with the rest of the portfolio can lower its risk.', 'Selling short a share always raises the risk of a portfolio.', 'The joint term is then below nil.'),
  fact('In practice a short seller has to leave a deposit, which the simple model leaves out.', 'In practice a short seller may use all the money at once, as in the simple model.', 'The lender wants security, as the price may rise.'),
  fact('If short sales are allowed, the least risk can only be lower or the same.', 'If short sales are allowed, the least risk becomes higher.', 'All portfolios without short sales can still be chosen.'),
  fact('At a correlation of +1 and unequal risks, a short sale can remove all risk.', 'At a correlation of +1, not even a short sale can remove the risk.', 'Hold the calmer share for more than the own money and sell the wilder one short, so that the two swings are equal.'),
  fact('A squared weight is above nil, also for a short sale.', 'The squared weight of a short sale is below nil.', 'Minus times minus is plus. Only the joint terms change their sign.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A program works out the least-risk weights for 60 shares from 24 months of returns. It puts 45% into one small firm with a very calm record. What is the main worry?',
    correct: 'The program trusts an estimate that may be wrong by chance',
    wrong: [
      err('The program has made a mistake, as no weight may exceed 10%', 'Took a rule of some funds for a part of the model.', 'The model knows no such limit unless it is told to respect one.', true),
      err('The firm is small, and small firms have no variance', 'Invented a fact.', 'Small firms tend to swing more.'),
      err('Nothing, as 24 months are more than one period', 'Took the length of the record for safety.', '1,770 covariances cannot be found well from 24 figures for each share.'),
    ],
    why: 'With many shares and few months, some records look calm by luck. The model seeks out exactly these. Limits on weights, longer records or simpler models are the usual cures.',
  },
  {
    stem: 'A trust holds one share with a risk of 20%. A second one has 25%, and the correlation is 0.9. Short sales are not allowed. Which mixture has the least risk?',
    correct: 'The first share alone, as 0.9 is above 20 ÷ 25',
    wrong: [
      err('About 56% of the first and 44% of the second', 'Used the weights for a correlation of −1.', 'That would be 25 ÷ 45. At 0.9 the two hardly offset each other.', true),
      err('Half of each, as any spreading lowers the risk', 'Took spreading to help at any correlation.', 'Halves have a risk of about 21.9%.'),
      err('The second share alone, as it moves more freely', 'Chose the riskier share.', 'It has 25% against 20%.'),
    ],
    why: 'Mixing helps only if the correlation is below the lower risk ÷ the higher risk, here 0.8. The formula would call for a short sale of the second share.',
  },
  {
    stem: 'A fund of 20 equal holdings goes to 200. The average correlation in this market is 0.3. An officer expects the risk to fall to a third of what it was, as √10 is about 3.2. What do you say?',
    correct: 'It falls only a little, as the common part stays',
    wrong: [
      err('It falls to about a third, as the officer says', 'Took the holdings to be unrelated.', 'The rule 1 ÷ √n holds only for a correlation of nil.', true),
      err('It falls to a tenth, as there are ten times as many', 'Took risk to fall with the number itself.', 'Not even unrelated shares do this.'),
      err('It rises, as 200 holdings are harder to watch', 'Mixed up work and variance.', 'More holdings do cost more, but the variance does not rise.'),
    ],
    why: 'With 20 holdings the variance is (1 + 19 × 0.3) ÷ 20 = 0.335 of a single share, with 200 it is 0.3035. The risk falls by about 5% only.',
  },
  {
    stem: 'A student finds the weight 1.18 for Share P in the least-risk mixture of P and Q. Short sales are forbidden. What is the right conclusion?',
    correct: 'All money goes into P, as the best point lies outside',
    wrong: [
      err('There is a slip, as no weight can be above 1', 'Took a weight above 1 to be impossible.', 'It means a short sale of Q, for 18% of the money.', true),
      err('The weights are 1 ÷ 1.18 = 85% and 15%', 'Shrank the weight until it fitted.', 'A mixture with 15% of Q has more risk than P alone.'),
      err('The money is split evenly, as the formula has failed', 'Went back to halves.', 'The formula did not fail. It shows that Q does not help.'),
    ],
    why: 'The risk falls all the way until the weight of P reaches 1.18. Without short sales the walk stops at 1.',
  },
  {
    stem: 'Two funds invest in the same 30 shares. Fund P gives each share the same weight and restores this every month. Fund Q uses weights from the Markowitz model. After costs, P has done better for ten years. Which reading is fair?',
    correct: 'Poor estimates may cost more than a simple rule loses',
    wrong: [
      err('The model is wrong, as equal weights have less variance', 'Took one result for a proof.', 'With true figures, no weights beat those of the model. The figures were estimates.', true),
      err('Fund P must have used the same model in secret', 'Did not accept a simple rule as an answer.', 'Equal weights need no estimates at all, and this is their strength.'),
      err('Ten years prove that covariances do not matter', 'Read too much into one record.', 'Covariances matter. They are just hard to know in advance.'),
    ],
    why: 'The model is right for the figures it is fed with. If they are wrong, its weights are wrong as well, and it also trades more.',
  },
  {
    stem: 'A share has an expected return of 6% and a standard deviation of 30%. Its correlation with a fund is −0.5. The fund expects 12% with a risk of 18%. Can it make sense to add the share?',
    correct: 'Yes, as it lowers the risk by much for a small loss of return',
    wrong: [
      err('No, as it has less return and more risk than the fund', 'Compared the two one by one.', 'What counts is the mixture. A tenth in the share lowers the risk to about 15%.', true),
      err('Yes, as a correlation below nil raises the return', 'Took the correlation to act on the return.', 'The expected return falls, to 11.4% with a tenth in the share.'),
      err('No, as shares with a correlation below nil do not exist', 'Denied the case.', 'They are rare, but gold or some insurances come near it.'),
    ],
    why: 'With 10% in the share: return 11.4%, risk √(16.2² + 3² − 16.2 × 3) = 14.9%. Such a holding works like an insurance.',
  },
  {
    stem: 'The least-risk portfolio of four shares contains no money in Share S, though short sales are allowed. A colleague says that S must be the riskiest of the four. Is that so?',
    correct: 'No: it only shows how S moves with the least-risk portfolio',
    wrong: [
      err('Yes, as the riskiest share always gets the weight nil', 'Judged by the risk of the share alone.', 'A very risky share with a loose tie would get a place.', true),
      err('Yes, as a share without weight has no covariance', 'Mixed up weight and covariance.', 'S does have a covariance with the portfolio. Here it equals the variance of the portfolio.'),
      err('No: a weight of nil shows that S has no risk at all', 'Turned the matter round.', 'A share without risk would take all the money.'),
    ],
    why: 'At least risk, every share has the same covariance with the portfolio, also one with a weight of nil. S may be calm or wild. A little more or less of it changes nothing.',
  },
  {
    stem: 'An adviser says: “With ten shares we have removed 90% of the risk, as 1 ÷ 10 is left.” What has been mixed up?',
    correct: 'A tenth of the own variance is left, and all common risk',
    wrong: [
      err('Nothing, as 1 ÷ n is the part of the risk that is left', 'Took the rule for all risk.', 'It holds for the own part of the variance only.', true),
      err('With ten shares, a third of all risk is left', 'Took the root, but still of the whole risk.', 'The risk that all shares have in common does not fade.'),
      err('Ten shares remove no risk, as 30 are the least', 'Took a rule of thumb for a law.', 'The first few holdings remove most of the own risk.'),
    ],
    why: 'Variance = covariance + (variance − covariance) ÷ n. Only the second part is divided by n. As a standard deviation, the fall is smaller still.',
  },
  {
    stem: 'A model for 50 securities needs 1,225 covariances. The analyst works instead with the beta of each security and the variance of the market. What is given up?',
    correct: 'Ties between two shares that do not run through the market',
    wrong: [
      err('Nothing, as beta holds the same facts as all covariances', 'Took the short cut for exact.', 'Two banks may move together more closely than their betas tell.', true),
      err('The own risk of each share, which can no longer be found', 'Took own risk to be lost.', 'It is estimated for each share, as the rest of the variance.'),
      err('The expected returns, as betas replace them in the model', 'Mixed up risk and return.', 'Expected returns are still needed.'),
    ],
    why: 'The short cut says that shares move together only because both follow the market. Under the title “Single index, multifactor and arbitrage pricing models” you will see how far this goes.',
  },
  {
    stem: 'A saver holds 100% in Share A (risk 16%) and is told that Share B (risk 40%, correlation 0.2) is “poison for a careful person”. With 10% in B, what happens to the risk?',
    correct: 'It falls from 16% to about 15.7%',
    wrong: [
      err('It rises to 18.4%', 'Averaged the risks: 0.9 × 16 + 0.1 × 40.', 'This would need a correlation of +1.', true),
      err('It stays at exactly 16%', 'Took a small holding for no holding.', 'The first rupees have the strongest effect.'),
      err('It falls to 14.4%', 'Counted Share A alone.', 'Share B brings a square and a joint term of its own.'),
    ],
    why: '√(14.4² + 4² + 2 × 14.4 × 4 × 0.2) = √246.4 = 15.7%. The limit for the correlation is 16 ÷ 40 = 0.4, and 0.2 lies below it.',
  },
  {
    stem: 'A fund with 15 equal holdings has a standard deviation of 20%. With 60 holdings of the same kind it would have 19%. Each new holding costs ₹ 40,000 a year to follow. Which question decides whether it should grow?',
    correct: 'Is one point less risk worth ₹ 18 lakh a year to the owners?',
    wrong: [
      err('Is the standard deviation of 19% lower than 20%?', 'Looked at the risk alone.', 'It is lower. But the work costs money every year.', true),
      err('Are there 60 shares that all have the same variance?', 'Took a feature of the formula for a condition.', 'The formula works with averages.'),
      err('Can the risk be brought to nil with 600 holdings?', 'Hoped for a risk of nil.', 'The common part stays, whatever the number.'),
    ],
    why: '45 new holdings × ₹ 40,000 = ₹ 18,00,000 a year. Each further share removes less risk but costs as much as the one before.',
  },
  {
    stem: 'At a correlation of +1, Share P has a return of 9% and a risk of 12%, Share Q 15% and 24%. Short sales are allowed without any cost. What would a clever trader notice?',
    correct: '200% in P and −100% in Q give a sure 3%',
    wrong: [
      err('No mixture of the two can be free of risk', 'Took +1 to rule out a sure mixture.', 'This is right without short sales. With them, the swings can be set against each other.', true),
      err('Two thirds in P and a third in Q give a sure 11%', 'Used the weights for a correlation of −1.', 'At +1 these weights have a risk of 16%.'),
      err('100% in Q and nothing in P give a sure 15%', 'Forgot the risk of Share Q.', 'It has a standard deviation of 24%.'),
    ],
    why: '2 × 12 − 1 × 24 = 0, and 2 × 9 − 15 = 3. If a deposit paid more than 3%, the trader would do the opposite.',
  },
];

const modelFacts = factTemplate({ id: 'V29.true-of-the-markowitz-model', conceptId: 'c7', difficulty: 'medium', about: 'the Markowitz model', facts: MODEL, hints: ['What does the model need, what does it assume, and what does it leave to the investor?'] });
const correlation = statementsTemplate({ id: 'V29.three-statements-on-correlation-and-spreading', conceptId: 'c3', difficulty: 'medium', about: 'mixtures of shares that all have some risk, without short sales', facts: CORRELATION, hints: ['Test each one at +1, at nil and at −1.'] });
const shortSales = tfTemplate({ id: 'V29.tf-short-sales', conceptId: 'c5', difficulty: 'medium', facts: SHORT, hints: ['Shares are borrowed, sold, bought back and returned.'] });
const limits = sceneTemplate({ id: 'V29.judge-this-use-of-the-model', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Which part of the claim rests on an assumption that does not hold here?'] });

export const wordTemplates: Template[] = [ways, modelFacts, correlation, shortSales, limits].map((t) => twoMarks(t as Template));
