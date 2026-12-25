/** V30 word templates: places in the risk–return diagram, the capital market line, indifference curves, the feasible set, and cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './V28.shared';

type Place = 'lend' | 'borrow' | 'below' | 'above';
const places = classifyTemplate<Place>({
  id: 'V30.where-does-it-lie',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    lend: { label: 'On the capital market line, left of the market portfolio', means: 'A part of the money is lent at the risk-free rate, the rest is in the market portfolio.' },
    borrow: { label: 'On the capital market line, right of the market portfolio', means: 'More than the own money is in the market portfolio, with a loan at the risk-free rate.' },
    below: { label: 'Below the capital market line: possible, but not efficient', means: 'The market portfolio with a deposit or a loan promises more at the same risk.' },
    above: { label: 'Above the capital market line: out of reach', means: 'No mixture of the securities at hand can promise so much at this risk.' },
  },
  ask: 'Money can be lent and borrowed at 6%, and the market portfolio promises 12% with a standard deviation of 20%. Where does this portfolio lie?',
  hints: ['The line promises 6% and 0.3 points more for each point of risk.', 'Compare the return of the line at the risk of this portfolio.'],
  items: [
    item('An expected return of 9% with a standard deviation of 10%.', 'lend', 'below', 'At 10% the line promises 6 + 0.3 × 10 = 9%. Half of the money is lent.'),
    item('Two fifths of the money in treasury bills, the rest in a fund that copies the market portfolio.', 'lend', 'below', 'The risk is 0.6 × 20% = 12%, and the return 0.6 × 12 + 0.4 × 6 = 9.6%. This is a point of the line.'),
    item('An expected return of 7.5% with a standard deviation of 5%.', 'lend', 'above', '6 + 0.3 × 5 = 7.5%. A quarter is in the market portfolio.'),
    item('An expected return of 15% with a standard deviation of 30%.', 'borrow', 'above', '6 + 0.3 × 30 = 15%. The loan is half as large as the own money.'),
    item('Own money of ₹ 10 lakh and a loan of ₹ 2 lakh at 6%, all of it in a fund that copies the market portfolio.', 'borrow', 'below', 'The risk is 1.2 × 20% = 24%, and the return 1.2 × 12 − 0.2 × 6 = 13.2%. This is a point of the line.'),
    item('An expected return of 18% with a standard deviation of 40%.', 'borrow', 'above', '6 + 0.3 × 40 = 18%. The loan is as large as the own money.'),
    item('All money in the shares of one firm, with an expected return of 13% and a standard deviation of 35%.', 'below', 'borrow', 'At 35% the line promises 16.5%. Much of the risk of one firm can be spread away and earns no reward.'),
    item('An expected return of 10% with a standard deviation of 20%.', 'below', 'lend', 'The market portfolio itself promises 12% at this risk.'),
    item('A fifth of the money in treasury bills, the rest in a fund with an expected return of 11% and a standard deviation of 20%.', 'below', 'lend', 'Return 0.8 × 11 + 0.2 × 6 = 10%, risk 16%. There the line promises 10.8%.'),
    item('A sure return of 8%, without any risk.', 'above', 'lend', 'The risk-free rate is 6%. If a sure 8% existed, everybody would borrow at 6% to buy it.'),
    item('An expected return of 12% with a standard deviation of 15%.', 'above', 'lend', 'At 15% the line ends at 10.5%.'),
    item('An expected return of 16% with a standard deviation of 25%.', 'above', 'borrow', 'At 25% the line ends at 13.5%.'),
  ],
});

const match = matchTemplate({
  id: 'V30.match-terms-of-the-diagram',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with what it means in a diagram of risk (across) and expected return (upwards).',
  heads: ['Term', 'What it means'],
  hints: ['Which terms describe what can be had, and which describe what a person likes?'],
  pairs: [
    ['Feasible set', 'All portfolios that can be built from the given securities'],
    ['Efficient frontier', 'The portfolios with the highest return at each risk'],
    ['Least-risk portfolio', 'The point of the feasible set that lies furthest to the left'],
    ['Indifference curve', 'All points that one person likes equally well'],
    ['Safe asset', 'A point on the upward axis, at a risk of nil'],
    ['Best risky mixture', 'The point where the steepest line from the risk-free rate touches the set'],
    ['Capital market line', 'The straight line from the risk-free rate through the market portfolio'],
    ['Price of risk', 'The slope of the capital market line'],
  ],
});

const LINE: Fact[] = [
  fact('Every efficient mixture of the market portfolio and the safe asset lies on the capital market line.', 'Every single share lies on the capital market line if it is fairly priced.', 'Only such mixtures lie on it. A single share carries risk that can be spread away, so it lies below the line even at a fair price.'),
  fact('The capital market line measures risk by the standard deviation.', 'The capital market line measures risk by beta.', 'Beta belongs to the security market line of the capital asset pricing model.'),
  fact('The slope of the capital market line is the extra return of the market portfolio ÷ its standard deviation.', 'The slope of the capital market line is the return of the market portfolio ÷ its standard deviation.', 'The risk-free rate comes off first, as it is earned without risk.'),
  fact('If all investors use the same estimates, they all hold the same risky mixture.', 'If all investors use the same estimates, careful ones hold calmer shares than bold ones.', 'Careful investors hold less of the same mixture, and more of the safe asset.'),
  fact('How much to lend or borrow depends on the person, but the risky mixture does not.', 'Both the risky mixture and the size of the loan depend on how careful the person is.', 'This is called the separation of the two decisions.'),
  fact('In equilibrium, the market portfolio holds every risky asset by its market value.', 'In equilibrium, the market portfolio holds every risky asset with the same weight.', 'All shares are owned by somebody. If everyone holds the same mixture, it must be the market as a whole.'),
  fact('On the capital market line, the risk of the whole is the part in the market portfolio × the risk of the market portfolio.', 'On the capital market line, the risk of the whole is the average of two risks and a covariance with the safe asset.', 'The safe asset has no variance and no covariance with anything.'),
  fact('If the risk-free rate rises and all else stays the same, the best risky mixture moves to a point with more return and more risk.', 'If the risk-free rate rises and all else stays the same, the best risky mixture stays where it was.', 'A line from a higher start touches the curve further up.'),
  fact('With a safe asset, all efficient portfolios but one contain lending or borrowing.', 'With a safe asset, all portfolios of the curved frontier stay efficient.', 'Only the point of touch stays efficient. All others lie below the straight line.'),
  fact('Portfolios on the capital market line move in perfect step with the market portfolio.', 'Portfolios on the capital market line have a correlation of nil with the market portfolio.', 'Their only risky part is the market portfolio itself, so the correlation is +1.'),
  fact('To the right of the market portfolio, the line needs loans at the risk-free rate.', 'To the right of the market portfolio, the line needs shares with a higher return than the market.', 'The same mixture is held with borrowed money.'),
  fact('A portfolio on the capital market line has no own risk that could still be spread away.', 'A portfolio on the capital market line has more own risk the further it lies to the right.', 'Its risk is market risk alone, only more of it.'),
];

const TASTE: Fact[] = [
  fact('All points on one indifference curve are worth the same to this person.', 'All points on one indifference curve have the same expected return.', 'More risk is made good by more return along the curve.'),
  fact('Indifference curves of a person who dislikes risk slope upwards.', 'Indifference curves of a person who dislikes risk slope downwards.', 'More risk has to be paid for with more return.'),
  fact('Two indifference curves of one person never cross.', 'Two indifference curves of one person cross at the best portfolio.', 'At a crossing, one point would be worth two different amounts.'),
  fact('A curve further up and to the left stands for a better position.', 'A curve further down and to the right stands for a better position.', 'More return and less risk are both welcome.'),
  fact('A more careful person has steeper indifference curves.', 'A more careful person has flatter indifference curves.', 'Each further point of risk must bring more return to be accepted.'),
  fact('A higher risk tolerance leads to a riskier choice on the same frontier.', 'A higher risk tolerance moves the whole frontier upwards.', 'The frontier comes from the securities. The person only chooses a point on it.'),
  fact('The best portfolio lies where the highest indifference curve that can be reached touches the frontier.', 'The best portfolio lies where the lowest indifference curve touches the frontier.', 'Higher curves are preferred, but those above the point of touch cannot be reached.'),
  fact('For someone who does not care about risk at all, indifference curves are level lines.', 'For someone who does not care about risk at all, indifference curves are upright lines.', 'Only the expected return counts for this person, whatever the risk.'),
  fact('The utility figure “return − variance ÷ tolerance” is like a sure return of the same worth.', 'The utility figure “return − variance ÷ tolerance” is the return that will be earned.', 'It says which sure return this person would like equally well.'),
  fact('With the rule “return − variance ÷ tolerance”, twice the standard deviation costs four times as much utility.', 'With the rule “return − variance ÷ tolerance”, twice the standard deviation costs twice as much utility.', 'The charge follows the variance, a square.'),
  fact('Two persons with different tolerances can choose different efficient portfolios, and both be right.', 'Two persons with different tolerances cannot both be right if they choose different portfolios.', 'Efficient means that no other portfolio is better for everybody. Taste decides the rest.'),
  fact('A person who dislikes risk never prefers a portfolio that is beaten by another on return and on risk.', 'A person who dislikes risk strongly may prefer a portfolio that is beaten by another on return and on risk.', 'This holds for every tolerance, so such portfolios can be dropped before asking about tastes.'),
];

const SET: Fact[] = [
  fact('The efficient frontier starts at the portfolio with the least risk.', 'The efficient frontier starts at the security with the lowest return.', 'Below the least-risk point, more return can be had with less risk.'),
  fact('An efficient portfolio may have a low expected return.', 'An efficient portfolio always has a high expected return.', 'The least-risk portfolio is efficient, though it promises the least of all efficient ones.'),
  fact('One portfolio beats another if it has more return and the same risk.', 'One portfolio beats another only if it has both more return and less risk.', 'Better on one count and no worse on the other is enough.'),
  fact('A single share can lie on the efficient frontier.', 'A single share can never lie on the efficient frontier.', 'Without short sales, the share with the highest expected return is its upper end.'),
  fact('With more securities to choose from, the frontier moves outwards or stays.', 'With more securities to choose from, the frontier may move inwards.', 'All old portfolios can still be chosen.'),
  fact('The frontier of risky portfolios never bends inwards between two of its points.', 'The frontier of risky portfolios may bend inwards between two of its points.', 'A mixture of the two points has at most the average of their risks.'),
  fact('A limit of 10% for each holding can only push the frontier down or leave it.', 'A limit of 10% for each holding moves the frontier up, as it forces spreading.', 'A rule takes away choices. It may still protect against poor estimates.'),
  fact('Two portfolios with different returns and risks can both be efficient.', 'Of two portfolios with different returns and risks, only one can be efficient.', 'One may offer more return and the other less risk.'),
  fact('Efficient refers here to expected figures and not to the results of last year.', 'Efficient refers here to the best results of last year.', 'An efficient plan can still have a bad year.'),
  fact('The lower half of the curve of least risk is not efficient.', 'The lower half of the curve of least risk is efficient for careful persons.', 'For each of its points, one straight above it has the same risk and more return.'),
  fact('All points of the feasible set can be bought, also the poor ones.', 'The feasible set holds the efficient portfolios only.', 'Efficient portfolios are its upper left edge.'),
  fact('When two people estimate returns differently, they draw different frontiers.', 'When two people estimate returns differently, they still draw the same frontier.', 'The frontier is built on estimates.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A careful aunt and a bold nephew use the same estimates and the same bank, which lends and borrows at 6%. An adviser offers the aunt “calm shares” and the nephew “lively shares”. What does the theory say?',
    correct: 'Both hold the same mixture, but in different amounts',
    wrong: [
      err('The adviser is right, as careful people need calm shares', 'Let the person decide on the risky mixture.', 'The aunt gets a low risk by lending more, and with a better return than calm shares alone would promise.', true),
      err('Both hold the same mixture in the same amounts', 'Forgot the taste for risk.', 'The aunt lends a part of the money, and the nephew may borrow.'),
      err('Both hold treasury bills only, as these are efficient', 'Took the safe end for the only efficient point.', 'All points of the line are efficient.'),
    ],
    why: 'One mixture has the highest extra return for each point of risk. A deposit or a loan brings it to any level of risk. The two decisions are separate.',
  },
  {
    stem: 'The market portfolio promises 12% with a risk of 18%, and the risk-free rate is 6%. A small firm promises 14% with a risk of 45%. A student says: “It lies below the capital market line, so it is too dear.” Is this right?',
    correct: 'No: single shares lie below this line even at a fair price',
    wrong: [
      err('Yes: every fairly priced security lies on this line', 'Confused it with the security market line.', 'The capital market line holds for efficient portfolios only.', true),
      err('Yes: 14% ÷ 45 is lower than 12% ÷ 18', 'Judged a single share by its total risk.', 'In a portfolio, only its covariance with the rest counts.'),
      err('No: the share lies above the line, as 14% is above 12%', 'Compared the returns alone.', 'At 45% the line promises 6 + 0.333 × 45 = 21%.'),
    ],
    why: 'Most of the 45% can be spread away. Whether the price is fair depends on beta. This is the subject of “Capital asset pricing model in depth”.',
  },
  {
    stem: 'Two funds lie on the efficient frontier of risky portfolios: P (10%, risk 12%) and Q (14%, risk 20%). Now a safe deposit and loans at 5% are added. What changes?',
    correct: 'At least one of the two funds is no longer efficient',
    wrong: [
      err('Nothing, as an efficient fund stays efficient', 'Forgot the new choices.', 'Mixtures with the deposit or a loan may beat one of the funds.', true),
      err('Both stay efficient, as neither beats the other', 'Compared only the two funds.', 'Q with a deposit can be set against P, and P with a loan against Q.'),
      err('Q is efficient, as it has the higher expected return', 'Went by the return.', 'The slope counts: P has 5 ÷ 12 = 0.42, Q has 9 ÷ 20 = 0.45. A third mixture may beat both.'),
    ],
    why: 'With a risk-free rate for lending and borrowing, only one risky mixture stays efficient: the one with the steepest line. P and Q have different slopes, so at least one of them drops out.',
  },
  {
    stem: 'Deposits pay 5%, and loans cost 9%. A careful, a middling and a bold investor ask for the best risky fund. What do you tell them?',
    correct: 'The careful one and the bold one may need different funds',
    wrong: [
      err('One fund is best for all three, whatever they borrow', 'Used the rule for one rate.', 'With two rates there are two lines, and each touches the curve at another point.', true),
      err('The bold one should lend, as loans are dearer', 'Mixed up the two sides.', 'Someone who wants more risk than the fund has cannot get it by lending.'),
      err('Nobody should borrow, as 9% is above 5%', 'Compared the two rates with each other.', 'A loan can still pay if the fund promises more than 9%.'),
    ],
    why: 'The line from 5% touches the curve lower down than the line from 9%. The middling investor may hold a risky mixture between the two points, without deposit or loan.',
  },
  {
    stem: 'Fund P promises 11% with a risk of 15%, Fund Q 9% with 15%. A very careful person says: “I choose Q, as I do not need so much return.” Which answer is right?',
    correct: 'P is better for everybody who prefers more money to less',
    wrong: [
      err('Q is right for a careful person, as it promises less', 'Took a low return for safety.', 'Both have the same risk of 15%.', true),
      err('Both are equal, as they lie on one indifference curve', 'Looked at the risk only.', 'Two points with the same risk and different returns are never worth the same.'),
      err('It depends on the risk tolerance of the person', 'Asked for the taste too early.', 'At the same risk, the charge for risk is the same for both funds.'),
    ],
    why: 'P beats Q. A careful person can hold P and put a part into a deposit: this lowers the risk below 15%.',
  },
  {
    stem: 'An investor has a utility figure of 7.2% for a fund of shares and is offered a safe deposit at 7.5%. All money has to go into one of the two. What follows?',
    correct: 'The deposit is worth more to this investor',
    wrong: [
      err('The fund, as shares always beat deposits in the end', 'Left the risk out.', 'The figure of 7.2% has the charge for risk in it.', true),
      err('Neither, as utility figures and returns cannot be compared', 'Took the figure for a mere rank.', 'It is the sure return that this investor likes just as well.'),
      err('The fund, as its expected return must be below 7.2%', 'Turned the charge round.', 'The expected return is above 7.2%, as something was taken off for risk.'),
    ],
    why: 'The fund is worth a sure 7.2% to this person, and the deposit pays 7.5%. If the money could be split, a small part in the fund would still help, provided that the fund promises more than 7.5%.',
  },
  {
    stem: 'A fund manager presents a portfolio with an expected return of 13% at a risk of 16%. With the same estimates, the capital market line promises 11.5% at this risk. How should this be read?',
    correct: 'Some figure is wrong, as nothing can lie above the line',
    wrong: [
      err('The portfolio is efficient and should replace the market', 'Accepted a point that cannot exist.', 'If the line is drawn with the same estimates, it is the highest that can be reached.', true),
      err('It is normal, as good funds lie above the line', 'Mixed up plans and results.', 'A result of one year may lie above. An expected figure from the same estimates may not.'),
      err('The portfolio lies below the line, as 16% is a high risk', 'Did not compare the returns.', '13% is above 11.5%.'),
    ],
    why: 'The line starts at the risk-free rate and touches the best risky mixture. If a portfolio lies above it, either its figures or the choice of the best mixture is wrong.',
  },
  {
    stem: 'An index fund with a risk of 20% is held with a loan as large as the own money, at 8%. The fund promises 13%. An investor says: “My expected return is 26%, twice that of the fund.” What is missing?',
    correct: 'The interest: 2 × 13 − 8 = 18%, at a risk of 40%',
    wrong: [
      err('Nothing: twice the money brings twice the return', 'Forgot the lender.', 'Half of the money in the fund has to earn its interest first.', true),
      err('The interest: 13 − 8 = 5%, at a risk of 20%', 'Counted the borrowed part only.', 'The own money earns 13% as well.'),
      err('The interest: 18%, but at a risk of 20% as before', 'Left the risk as it was.', 'All swings of the fund, on twice the money, fall on the own money.'),
    ],
    why: 'Each borrowed rupee adds 13% − 8% = 5%, and a full 20 points of risk. In a year with −15%, the loss is 2 × 15 + 8 = 38% of the own money.',
  },
  {
    stem: 'A trust may not borrow. The best risky mixture has a risk of 14%, but the trust wants a return that only a risk of 19% can bring. What is its best way?',
    correct: 'A riskier point on the curved frontier of risky assets',
    wrong: [
      err('The best risky mixture with a loan, as the line shows', 'Used a part of the line that is closed.', 'The trust may not borrow.', true),
      err('The best risky mixture with a deposit', 'Went the wrong way.', 'A deposit lowers both risk and return.'),
      err('Any single share with a risk of 19%', 'Took risk for return.', 'Most single shares lie far inside the set.'),
    ],
    why: 'Without loans, the straight line ends at the point of touch. Beyond it, the old curve is the edge of what can be had.',
  },
  {
    stem: 'Prices of shares fall for months, and the expected returns of all risky assets rise by about the same number of points. The risk-free rate and all risks stay. What happens to the capital market line?',
    correct: 'It becomes steeper and starts at the same point',
    wrong: [
      err('It moves up in parallel and starts at a higher point', 'Moved the safe end as well.', 'The start is the risk-free rate, and this has not changed.', true),
      err('It becomes flatter, as falling prices mean more risk', 'Added a change that is not in the case.', 'The risks are said to stay the same.'),
      err('It does not move, as all assets have changed alike', 'Forgot the safe asset.', 'The gap between risky assets and the safe one has grown.'),
    ],
    why: 'The slope is (return of the market portfolio − risk-free rate) ÷ risk. The extra return grows, so each point of risk is paid better.',
  },
  {
    stem: 'A saver wants a risk of 8%. Way 1: a fund of calm shares with 8.5% expected at a risk of 8%. Way 2: half in a deposit at 6%, half in a fund with 13% expected at a risk of 16%. Which way is better?',
    correct: 'Way 2: 9.5% at the same risk of 8%',
    wrong: [
      err('Way 1: a fund with a risk of 16% is no choice for a careful saver', 'Judged a part and not the whole.', 'Half of the money in it brings a risk of 8% only.', true),
      err('Way 1: way 2 has a risk of 16% on the whole', 'Forgot that half of the money is safe.', '0.5 × 16% = 8%.'),
      err('Both are equal, as they have the same risk', 'Left out the return.', '0.5 × 6 + 0.5 × 13 = 9.5%, against 8.5%.'),
    ],
    why: 'What counts is the risk of all the money together. A lively fund beside a deposit can beat a calm fund.',
  },
  {
    stem: 'An analyst works out the best risky mixture of two shares with a risk-free rate of 5%. The central bank then raises rates, and the risk-free rate becomes 7%. The estimates for the shares stay. What must be done?',
    correct: 'Work out the weights again, as the mixture depends on the rate',
    wrong: [
      err('Nothing, as the mixture depends on the two shares only', 'Took the mixture to be fixed.', 'The extra returns enter the formula, and both have fallen by 2 points.', true),
      err('Take the least-risk weights, as rates have gone up', 'Changed the goal.', 'The least-risk mixture does not have the best reward for risk.'),
      err('Take 2% off the weight of each share', 'Treated the rate as a weight.', 'The weights must still add up to 100%.'),
    ],
    why: 'From a higher start, the line touches the curve further up. The share with the higher extra return gets more weight.',
  },
];

const line = factTemplate({ id: 'V30.true-of-the-capital-market-line', conceptId: 'c5', difficulty: 'medium', about: 'the capital market line (money can be lent and borrowed at one risk-free rate)', facts: LINE, hints: ['The line mixes one risky portfolio with the safe asset.'] });
const taste = statementsTemplate({ id: 'V30.three-statements-on-indifference-curves', conceptId: 'c2', difficulty: 'medium', about: 'indifference curves in a diagram with risk across and expected return upwards', facts: TASTE, hints: ['Ask for each point: would this person swap it for another one?'] });
const set = tfTemplate({ id: 'V30.tf-feasible-and-efficient', conceptId: 'c1', difficulty: 'medium', facts: SET, hints: ['Efficient: no other portfolio is better on one count and at least as good on the other.'] });
const cases = sceneTemplate({ id: 'V30.judge-this-choice', conceptId: 'c6', difficulty: 'complex', scenes: SCENES, hints: ['Which line can this investor really use, and what lies on it?'] });

export const wordTemplates: Template[] = [places, match, line, taste, set, cases].map((t) => twoMarks(t as Template));
