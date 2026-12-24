/** F03 word templates: kinds of risk, the measures, spreading, the model and its two lines. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F03.shared';

type Risk = 'business' | 'financial' | 'market' | 'liquidity';
const kinds = classifyTemplate<Risk>({
  id: 'F03.which-risk-is-at-work',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    business: { label: 'Business risk of one firm or trade', means: 'Business risk comes from the work of one firm or trade: its sales, costs, products and people.' },
    financial: { label: 'Financial risk from borrowing', means: 'Financial risk comes from fixed interest and repayments, which fall due in bad years too.' },
    market: { label: 'Market-wide risk', means: 'Market-wide risk comes from events that touch nearly all securities at once.' },
    liquidity: { label: 'Liquidity risk', means: 'Liquidity risk is the danger that a security cannot be sold soon without a cut in its price.' },
  },
  ask: 'Which risk to the holder of the shares is described?',
  hints: ['Who is hit: one firm, its owners through debt, everyone, or a holder who wants to sell?'],
  items: [
    item('A maker of ceiling fans loses a large customer to a rival.', 'business', 'market', 'Only this firm loses, and the rival gains.'),
    item('Inspectors close one plant of a drug company for three months.', 'business', 'market', 'The event belongs to one company.'),
    item('A new design makes the pumps of one factory out of date.', 'business', 'financial', 'The products of the firm lose their buyers, whatever its debts.'),
    item('A hotel chain has fixed interest that takes up most of its profit even in a normal year.', 'financial', 'business', 'The swing in what is left for shareholders comes from the debt.'),
    item('A builder replaces half of the shareholders’ money by loans, and earnings per share now swing far more.', 'financial', 'business', 'The buildings are the same. The debt magnifies the swings.'),
    item('Two bakeries have the same sales and costs, but only one has large term loans. Its owners face the wider swings.', 'financial', 'business', 'The trade is the same, so the difference is due to borrowing.'),
    item('Interest rates in the country rise, and most share prices fall.', 'market', 'financial', 'The change touches nearly all securities, also those of firms without debt.'),
    item('Prices of all goods rise fast, and money returns buy less than before.', 'market', 'business', 'Loss of buying power hits the holders of nearly every security.'),
    item('Fear of a war makes investors sell shares of every trade.', 'market', 'liquidity', 'Nearly all prices fall together.'),
    item('A holder of shares in a small company finds no buyer for weeks unless the price is cut.', 'liquidity', 'market', 'The trouble lies in selling, and not in the business or in the whole market.'),
    item('Bonds of a town are sound but change hands only a few times a year.', 'liquidity', 'financial', 'The payments are safe. A quick sale is not.'),
    item('Shares of an unlisted firm have to be sold in a hurry and bring much less than their worth.', 'liquidity', 'business', 'The loss comes from the lack of a ready market.'),
  ],
});

const SPREAD_FACTS: Fact[] = [
  fact('Adding a share to a portfolio can lower its risk even if that share is riskier than the rest.', 'Adding a share to a portfolio raises its risk whenever that share is riskier than the rest.', 'What counts is how the new share moves with the others. A low or negative correlation can outweigh its own risk.'),
  fact('With a correlation of +1, the risk of a mix of two shares is the weighted average of their risks.', 'With a correlation of nil, the risk of a mix of two shares is the weighted average of their risks.', 'Only when both move in perfect step does nothing cancel out.'),
  fact('With a correlation below +1, a mix of two shares held in fixed positive shares has less risk than the weighted average.', 'Only with a negative correlation does a mix of two shares have less risk than the weighted average.', 'Any lack of perfect step lets some movements cancel out.'),
  fact('The expected return of a portfolio does not depend on the correlation of its securities.', 'The expected return of a portfolio falls when the correlation of its securities falls.', 'It is the weighted average of the expected returns. The correlation touches only the risk.'),
  fact('Risk that touches the whole market stays, however many shares are held.', 'Risk of every kind disappears if enough different shares are held.', 'Changes in interest rates or prices in general hit nearly all shares together.'),
  fact('The risk that is special to one company can be removed in large part by holding many different shares.', 'The risk that is special to one company can be removed only by selling all its shares.', 'Bad news of one company is offset by good news of others.'),
  fact('Most of the gain from spreading comes with the first few dozen shares.', 'The gain from spreading is the same for each further share, however many are held.', 'As the own risks fade, what is left is market risk, which further shares cannot remove.'),
  fact('Twenty shares of one trade spread risk less well than twenty shares of different trades.', 'Twenty shares of one trade spread risk just as well as twenty shares of different trades.', 'Firms of one trade suffer from the same events, so their returns are closely related.'),
];

const MODEL_FACTS: Fact[] = [
  fact('Under the capital asset pricing model, investors are paid only for risk that spreading cannot remove.', 'Under the capital asset pricing model, investors are paid for the whole risk of each share.', 'A risk that can be spread away at no cost earns no reward in the market.'),
  fact('A share with a beta of nil has a required return equal to the risk-free rate.', 'A share with a beta of nil has a required return of nil.', 'With no market risk there is no premium, but the waiting still has to be paid for.'),
  fact('A share with a negative beta has a required return below the risk-free rate.', 'A share with a negative beta has a required return above that of the market.', 'It tends to rise when the market falls, so it lowers the risk of a portfolio and is accepted at a lower return.'),
  fact('The market portfolio has a beta of 1.', 'The market portfolio has a beta of nil.', 'Its covariance with itself is its variance, and the ratio of the two is 1.'),
  fact('The model assumes that all investors can borrow and lend at one risk-free rate.', 'The model assumes that investors can lend but not borrow at the risk-free rate.', 'It is one of several simplifying assumptions that do not hold exactly in practice.'),
  fact('The model assumes that there are no taxes and no costs of buying and selling.', 'The model assumes that every investor pays tax at one common rate.', 'Such frictions are left out, so that all investors face the same choices.'),
  fact('The model looks at one period and takes all investors to have the same expectations.', 'The model looks at many periods and lets each investor have other expectations.', 'With the same expectations, all would hold risky securities in the same proportions.'),
  fact('A beta worked out from past returns is an estimate and may change.', 'A beta worked out from past returns is fixed for the life of a company.', 'A new line of business or more debt changes how a share moves with the market.'),
  fact('A share above the security market line is expected to give more than its beta calls for.', 'A share above the security market line is expected to give less than its beta calls for.', 'The line shows the required return for each beta, so a point above it means a price that is low.'),
];

const EFFICIENT_FACTS: Fact[] = [
  fact('An efficient portfolio offers the highest expected return for its level of risk.', 'An efficient portfolio offers the highest expected return of all, whatever its risk.', 'Among portfolios with equal risk, none offers a higher expected return.'),
  fact('An efficient portfolio has the lowest risk for its expected return.', 'An efficient portfolio has the lowest risk of all portfolios, whatever its expected return.', 'Among portfolios with the same expected return, none has less risk.'),
  fact('The efficient frontier starts at the portfolio with the lowest risk.', 'The efficient frontier starts at the portfolio with the lowest expected return.', 'Below the point of least risk, the same risk can be had with a higher expected return.'),
  fact('Two investors may choose different points on the efficient frontier, and both be reasonable.', 'All reasonable investors choose the same point on the efficient frontier.', 'The choice depends on how much risk each is ready to bear for more return.'),
  fact('The capital market line measures risk by standard deviation.', 'The capital market line measures risk by beta.', 'It holds for efficient portfolios, in which no own risk is left. Total risk is then the right measure.'),
  fact('The security market line measures risk by beta.', 'The security market line measures risk by standard deviation.', 'It serves single securities too, for which only the market part of the risk is rewarded.'),
  fact('A single share usually lies below the capital market line.', 'A single share usually lies above the capital market line.', 'Its total risk contains a part that spreading would remove, and for which the market pays nothing.'),
  fact('The capital market line runs from the risk-free rate through the market portfolio.', 'The capital market line runs from nil through the market portfolio.', 'Its points are mixes of the market portfolio with lending or borrowing at the risk-free rate.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A mix of 30% in Share P and 70% in Share Q has the least risk that these two allow. A holder with 10% in P and 90% in Q thinks of moving to 30%. P has the higher expected return. What does the move bring?',
    correct: 'A higher expected return and less risk at the same time',
    wrong: [
      err('A higher expected return, paid for by more risk', 'Expected more return always to cost more risk.', 'This holds along the efficient frontier. The present mix lies below it.', true),
      err('Less risk, paid for by a lower expected return', 'Took the safest mix to have the lowest return.', 'More money goes into the share with the higher expected return.'),
      err('The same expected return, with less risk', 'Took the expected return to stay the same.', 'The expected return is the weighted average, and the weights change.'),
    ],
    why: 'Moving towards the mix of least risk lowers the risk. More of P also raises the expected return. So the old mix was not efficient, and nothing is lost by leaving it.',
  },
  {
    stem: 'Gold funds have given low returns and swing widely in price, yet many holders of shares keep a small part of their money in them. What can explain this within portfolio theory?',
    correct: 'Their low correlation with shares can cut the total risk',
    wrong: [
      err('Their wide swings raise the return of the portfolio', 'Took own risk to be rewarded.', 'Swings alone earn nothing. Expected returns are averaged by weight.', true),
      err('A small part of any asset leaves the risk unchanged', 'Took a small holding to have no effect.', 'Even a small part changes the variance, up or down, through its covariance.'),
      err('Assets with low returns are always free of market risk', 'Read a low return as a sign of a beta of nil.', 'An asset can have a low return for other reasons too, and beta has to be measured.'),
    ],
    why: 'An asset is judged by what it does to the whole portfolio. If it moves little with shares, or against them, it can lower the risk of the whole even though it swings widely by itself.',
  },
  {
    stem: 'Share P has a standard deviation of 40% and a beta of 0.7. Share Q has a standard deviation of 25% and a beta of 1.3. An investor will add one of them to a widely spread portfolio. Which share adds more risk?',
    correct: 'Share Q, as only market risk counts in a wide spread',
    wrong: [
      err('Share P, as its standard deviation is higher', 'Judged a share in a wide spread by its total risk.', 'Much of the total risk of P is special to it and fades beside many other shares.', true),
      err('Both alike, as a wide spread removes all risk', 'Took spreading to remove every risk.', 'Market risk stays, and beta measures it.'),
      err('Share P, as it has the lower beta of the two', 'Read a low beta as a high risk.', 'A low beta means that the share moves less than the market.'),
    ],
    why: 'In a widely spread portfolio the own risk of each share is nearly gone. What a new share adds is its market risk, and that is higher for Q with its beta of 1.3.',
  },
  {
    stem: 'All of Rahim’s savings are in the shares of one company. Which measure fits the risk of this holding?',
    correct: 'The standard deviation, as the money is not spread',
    wrong: [
      err('The beta, as the market pays only for market risk', 'Used the measure for a wide spread.', 'The market may not pay for own risk, but a holder of one share bears it all the same.', true),
      err('The correlation with other shares on the market', 'Looked at shares that are not held.', 'Correlation matters only once more than one security is held.'),
      err('The risk-free rate, as it is the base of all returns', 'Mixed up a return and a risk.', 'The risk-free rate is a reward for waiting and measures no risk.'),
    ],
    why: 'Such a holder bears both market risk and the risk that is special to the company. The standard deviation covers both, while beta covers only the first.',
  },
  {
    stem: 'A finance manager wants a yardstick for a new project that is far riskier than the present business. The company as a whole has a beta of 0.8. Which beta should be used in the capital asset pricing model?',
    correct: 'A beta that fits the project, taken from similar firms',
    wrong: [
      err('The beta of the company, as it owns the project', 'Used one rate for all risks.', 'The present beta reflects the present business. A project has to earn what its own risk calls for.', true),
      err('A beta of 1, as every project belongs to the market', 'Took all projects to have average risk.', 'Projects differ in how far they follow the market.'),
      err('A beta of nil, as its return is not known yet', 'Took an unknown risk for no risk.', 'A beta of nil would mean that the project does not move with the market at all.'),
    ],
    why: 'The required return belongs to the risk of the project and not to the firm that owns it. Firms that do only such work show how this kind of business moves with the market.',
  },
  {
    stem: 'Two shares have the same expected return and the same standard deviation. An investor who holds only Share A plans to put half of the money into Share B. When does this lower the risk?',
    correct: 'Whenever the two are not perfectly correlated',
    wrong: [
      err('Only when the two are negatively correlated', 'Took a negative correlation as needed.', 'Even with a correlation of 0.9 some movements cancel out.', true),
      err('Never, as both shares carry the same risk', 'Averaged the two risks.', 'The average is right only when both move in perfect step.'),
      err('Only when Share B has the lower beta of the two', 'Mixed up beta and correlation.', 'The risk of two shares depends on how they move with each other.'),
    ],
    why: 'With equal risks, the variance of the half-and-half mix is the common variance × (1 + correlation) ÷ 2. This is lower for every correlation below +1.',
  },
  {
    stem: 'An analyst finds that a share has given 4 points a year more than the capital asset pricing model required over the past three years, and concludes that it is underpriced today. What is wrong with this?',
    correct: 'It rests on past returns, not on the return expected now',
    wrong: [
      err('Nothing, as past returns above the line prove it', 'Read the past as a promise.', 'High past returns may mean that the price has already risen to a fair level or beyond.', true),
      err('The model works only for portfolios, not for shares', 'Mixed up the two market lines.', 'The security market line serves single shares as well.'),
      err('A share above the line is overpriced, not underpriced', 'Turned the reading of the line round.', 'An expected return above the line does mean a low price. The trouble here is the use of past returns.'),
    ],
    why: 'The model compares the required return with the return expected from today’s price. A past return, called ex post, tells what did happen. What is expected, called ex ante, needs its own estimate.',
  },
  {
    stem: 'In a bad year a fund with a beta of 0.5 returned −1%. The market returned −12%, and treasury bills gave 6%. The fund claims to have beaten the capital asset pricing model for that year. Is it right?',
    correct: 'Yes, as −3% was called for by its beta that year',
    wrong: [
      err('No, as it returned less than the treasury bills', 'Compared the fund with a holding that bears no risk.', 'With a beta of 0.5 the fund takes half of the market’s shortfall against treasury bills.', true),
      err('No, as −1% is a loss, and the model asks for a gain', 'Took the model to promise a gain each year.', 'The model asks for a gain on average. In a year with a falling market, the yardstick for that year falls too.'),
      err('Yes, as any fund that beats the market beats the model', 'Used the market as the yardstick for every beta.', 'The conclusion is right here, but the reason is not. At −5% the fund would have beaten the market and still missed the −3%.'),
    ],
    why: 'For that year the yardstick is 6% + 0.5 × (−12% − 6%) = −3%. The fund lost only 1%, so it did 2 points better than its market risk explains.',
  },
];

const timeCases = sceneTemplate({
  id: 'F03.what-does-this-risk-mean-here',
  conceptId: 'c8',
  difficulty: 'complex',
  scenes: SCENES,
  hints: ['Is the money spread widely or not?', 'Which part of the risk is still there, and which figure measures it?'],
});

const match = matchTemplate({
  id: 'F03.match-measures-with-meanings',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'Match each measure with what it tells.',
  heads: ['Measure', 'What it tells'],
  hints: ['Total risk, risk for each point of return, market risk, or movement together?'],
  pairs: [
    ['Standard deviation', 'Total risk, in the same unit as the return'],
    ['Coefficient of variation', 'Total risk for each point of expected return'],
    ['Beta', 'How strongly a security follows the market'],
    ['Correlation', 'How closely two securities move together, from −1 to +1'],
    ['Alpha', 'Expected return less the return required for the risk'],
    ['Market risk premium', 'Market return less the risk-free rate'],
    ['Efficient frontier', 'The best expected return for each level of risk'],
    ['Risk-free rate', 'The reward for waiting alone'],
  ],
});

const spreadTf = tfTemplate({ id: 'F03.tf-spreading-money', conceptId: 'c3', difficulty: 'medium', facts: SPREAD_FACTS, hints: ['Think of a seller of umbrellas and a seller of ice cream.'] });
const spreadStatements = statementsTemplate({ id: 'F03.three-statements-on-spreading', conceptId: 'c5', difficulty: 'medium', about: 'spreading money over several securities', facts: SPREAD_FACTS, hints: ['Which movements can cancel each other out?'] });
const modelFacts = factTemplate({ id: 'F03.true-of-the-pricing-model', conceptId: 'c7', difficulty: 'medium', about: 'the capital asset pricing model, with a market return above the risk-free rate', facts: MODEL_FACTS, hints: ['Required return = risk-free rate + beta × premium. Try it with a beta of nil, of 1 and below nil.'] });
const efficientFacts = factTemplate({ id: 'F03.true-of-efficient-portfolios', conceptId: 'c8', difficulty: 'easy', about: 'efficient portfolios and the two market lines', facts: EFFICIENT_FACTS, hints: ['Draw expected return upwards and risk to the right.'] });

export const wordTemplates: Template[] = [kinds, match, efficientFacts, modelFacts, spreadStatements, timeCases, spreadTf].map((t) => twoMarks(t as Template));
