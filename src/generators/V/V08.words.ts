/** V08 word templates: how years hang together, what a spread and the normal curve say, faults in risk papers, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V08.shared';

const MEANS: Fact[] = [
  fact('The expected NPV is an average over all possible results, weighed with their chances.', 'The expected NPV is the result that is most likely to happen.', 'It may even be a figure that can never come out.'),
  fact('How the years hang together changes the spread of the NPV, but not its expected value, if the yearly averages stay the same.', 'How the years hang together changes the expected NPV, but not its spread, if the yearly averages stay the same.', 'Averages add up in every case. Variances do so only for independent years.'),
  fact('If the standard deviation is to show the risk, the flows are discounted at the risk-free rate.', 'If the standard deviation is to show the risk, the flows are discounted at a rate with a premium for risk.', 'The spread shows the risk. A premium would count it a second time.'),
  fact('Independent years give a smaller spread of the NPV than fully linked years with the same yearly figures.', 'Independent years give a larger spread of the NPV than fully linked years with the same yearly figures.', 'Good and poor years can make up for each other.'),
  fact('A yearly standard deviation is discounted with the same factor as the flow of that year.', 'A yearly standard deviation is not discounted, since it is no cash flow.', 'If a flow is worth less today, so are its deviations.'),
  fact('An outlay that is certain moves the expected NPV and leaves the spread as it is.', 'An outlay that is certain raises both the expected NPV and the spread.', 'A sure sum has no deviation of its own.'),
  fact('The standard deviation of the NPV is measured in rupees.', 'The standard deviation of the NPV is measured in per cent.', 'It has the unit of the NPV itself. Its square, the variance, has not.'),
  fact('Two projects with the same expected NPV can carry very different risks.', 'Two projects with the same expected NPV carry the same risk.', 'The average does not show how far the results lie apart.'),
  fact('For independent years, the variance of the NPV is a sum of yearly variances, each times its squared factor.', 'For independent years, the variance of the NPV is a sum of yearly variances, each times its plain factor.', 'A squared amount needs a squared factor.'),
  fact('In the variance of independent years, a doubled standard deviation of one year counts four times as much as before.', 'In the variance of independent years, a doubled standard deviation of one year counts twice as much as before.', 'The deviations enter as squares.'),
  fact('Later years add less to the spread of the NPV if all yearly standard deviations are equal.', 'Later years add more to the spread of the NPV if all yearly standard deviations are equal.', 'The later the year, the smaller its factor.'),
  fact('A certain yearly payment changes the expected NPV only.', 'A certain yearly payment changes the spread of the NPV only.', 'Nothing about it is in doubt, so its standard deviation is nil.'),
];

const LIMITS: Fact[] = [
  fact('A negative NPV means that the plan earns less than the discount rate.', 'A negative NPV means that the plan does not give the outlay back.', 'It can give the outlay back and still fall short of the rate.'),
  fact('On the normal curve, the chance of a negative NPV is above 50% if the expected NPV is below nil.', 'On the normal curve, the chance of a negative NPV is always below 50%.', 'More than half of the curve then lies on the wrong side of nil.'),
  fact('Two plans with the same coefficient of variation and a positive expected NPV have the same chance of a negative NPV on the normal curve.', 'Two plans with the same standard deviation and a positive expected NPV have the same chance of a negative NPV on the normal curve.', 'The distance of nil in standard deviations is 1 ÷ coefficient of variation.'),
  fact('With an expected NPV near nil, the coefficient of variation becomes very large and says little.', 'With an expected NPV near nil, the coefficient of variation becomes very small and says little.', 'A division by a figure near nil blows the ratio up.'),
  fact('If a plan has only a few possible results, a list of them shows the chance of a loss better than the normal curve.', 'If a plan has only a few possible results, the normal curve shows the chance of a loss better than a list of them.', 'The curve is smooth and has no gaps. A plan with four ends has.'),
  fact('The coefficient of variation has no clear meaning if the expected NPV is negative.', 'The coefficient of variation shows a very safe plan if the expected NPV is negative.', 'The ratio would be below nil, which says nothing about safety.'),
  fact('The normal curve gives both a very high and a very low NPV a small chance.', 'The normal curve gives a chance only to results within one standard deviation of the mean.', 'It has thin tails on both sides that never quite end.'),
  fact('A standard deviation counts good surprises as well as bad ones.', 'A standard deviation counts bad surprises only.', 'It measures the distance from the mean on both sides.'),
  fact('A small chance of a negative NPV says nothing about how bad this result would be.', 'A small chance of a negative NPV proves that the loss would be small too.', 'Chance and size are two questions. A board needs both.'),
  fact('The spread of one plan taken alone does not show what it adds to the risk of the whole firm.', 'The spread of one plan taken alone shows exactly what it adds to the risk of the whole firm.', 'This depends on how the plan moves with the other plans of the firm.'),
  fact('Estimates of chances are judgements, and the standard deviation is only as good as they are.', 'A standard deviation is exact, since it comes from a formula.', 'The formula works with whatever is put in.'),
  fact('About two thirds of a normal curve lie within one standard deviation of the mean.', 'About nine tenths of a normal curve lie within one standard deviation of the mean.', 'The area between the mean and z = 1 is 0.3413 on each side.'),
];

const LINKS: Fact[] = [
  fact('With fully linked years, the discounted yearly standard deviations are added.', 'With fully linked years, the discounted yearly variances are added.', 'No year makes up for another, so the deviations themselves add up.'),
  fact('A joint chance is the chance of the first event times the conditional chance of the second.', 'A joint chance is the chance of the first event plus the conditional chance of the second.', 'Of the cases with the first event, only a part has the second one as well.'),
  fact('The joint chances of all paths add up to 1.', 'The conditional chances of all paths add up to 1.', 'Conditional chances add up to 1 after each result of the year before, not over all paths.'),
  fact('If year 2 has the same amounts and chances after every result of year 1, the years are independent.', 'If year 2 has the same amounts and chances after every result of year 1, the years are fully linked.', 'What happened in year 1 then tells nothing about year 2.'),
  fact('An independent part and a linked part that do not influence each other are joined by squares.', 'An independent part and a linked part that do not influence each other are joined by a plain sum.', 'Two doubts without a link can partly make up for each other.'),
  fact('With a correlation between 0 and 1, the spread lies between the root of squares and the plain sum.', 'With a correlation between 0 and 1, the spread lies above the plain sum.', 'The plain sum is the highest value there is.'),
  fact('If poor years tend to be followed by good ones, the spread is below that of independent years.', 'If poor years tend to be followed by good ones, the spread is above that of independent years.', 'The correlation is then negative, and the years make up for each other.'),
  fact('A list of paths works for any kind of link between the years.', 'A list of paths works only for independent years.', 'Each path has its own chance and its own NPV. Nothing more is needed.'),
  fact('Two states a year over three years give eight paths.', 'Two states a year over three years give six paths.', 'The number doubles with every year: 2 × 2 × 2.'),
  fact('A long contract with one buyer links the flows of the years.', 'A long contract with one buyer makes the flows of the years independent.', 'If the buyer fails, all later years suffer at once.'),
  fact('Weather that differs by chance from year to year is a doubt that is independent over the years.', 'Weather that differs by chance from year to year is a doubt that links all years fully.', 'The rain of this year tells little about that of the next.'),
  fact('Doubt about the size of a market that will show itself once and for all links the years.', 'Doubt about the size of a market that will show itself once and for all is independent from year to year.', 'If the market is small, it is small in each year.'),
];

type K = 'root' | 'sum' | 'mixed' | 'paths';
const WAYS: Record<K, Category> = {
  root: { label: 'Root of the sum of squared yearly spreads', means: 'It fits years that do not influence each other.' },
  sum: { label: 'Plain sum of the yearly spreads', means: 'It fits years that move together fully.' },
  mixed: { label: 'Two parts worked out apart and joined by squares', means: 'It fits flows with an independent part and a fully linked part.' },
  paths: { label: 'List of all paths with joint chances', means: 'It fits chances of a year that depend on what came the year before.' },
};
const PLANS: Item<K>[] = [
  item('An apple grower’s income depends on the hail of each summer. Hail in one summer says nothing about the next.', 'root', 'sum', 'The years are independent.'),
  item('A stall at a yearly fair earns much in dry weather and little in rain. Each year stands alone.', 'root', 'paths', 'The years are independent.'),
  item('A repair firm waits for storms. Whether one comes this year does not change the chance of the next year.', 'root', 'sum', 'The years are independent.'),
  item('The yearly result of a lottery shop is pure chance, the same game anew each year.', 'root', 'paths', 'The years are independent.'),
  item('A new toll road may be popular or not. If traffic is above the forecast in year 1, it is above it in each year, in the same measure.', 'sum', 'paths', 'The correlation is 1.'),
  item('All yearly flows hang on one figure that nobody knows yet: the size of an ore body. If it is large, every year is better by the same number of standard deviations.', 'sum', 'mixed', 'One doubt drives all years in the same way.'),
  item('A patent will be granted wide or narrow. This moves the flows of all years in step, and nothing else is in doubt.', 'sum', 'root', 'One doubt drives all years in the same way.'),
  item('A plan’s only risk is the skill of its founder, which raises or lowers all years in the same proportion.', 'sum', 'root', 'One doubt drives all years in the same way.'),
  item('A hotel has guests of a tour firm, whose fate decides over all years alike, and guests who come by chance, different each year.', 'mixed', 'sum', 'One part is linked over the years, the other is not.'),
  item('A dairy sells to a school under a long contract that may fail as a whole. It also sells in an open market that swings anew each year.', 'mixed', 'root', 'One part is linked over the years, the other is not.'),
  item('Fuel costs of a ferry are pure chance each year. Its fares depend on one ruling that will hold for all years.', 'mixed', 'sum', 'One part is linked over the years, the other is not.'),
  item('A seed firm’s basic demand is unknown but the same in all years. On top of it comes the harvest, good or poor by chance each year.', 'mixed', 'root', 'One part is linked over the years, the other is not.'),
  item('After a good year 1, a game is a hit again with a chance of 0.8. After a poor year 1, this chance is 0.3.', 'paths', 'sum', 'The chances of year 2 depend on year 1, but not fully.'),
  item('A clinic expects three possible flows in year 2, and their chances are different after each result of year 1.', 'paths', 'root', 'The chances of year 2 depend on year 1, but not fully.'),
  item('If a new tea sells well this year, next year will be high with a chance of 0.7. If not, the chance is 0.25, and the possible amounts differ as well.', 'paths', 'mixed', 'Chances and amounts depend on the year before.'),
  item('The table of a plan gives chances for year 1 and, for each result, a separate set of chances for year 2.', 'paths', 'root', 'These are conditional chances. They lead to joint chances of the paths.'),
];

const match = matchTemplate({
  id: 'V08.match-spread-terms',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Expected NPV', 'Average of all possible NPVs, weighed with their chances'],
    ['Standard deviation of the NPV', 'Usual distance of the NPV from its average, in rupees'],
    ['Coefficient of variation', 'Standard deviation ÷ expected NPV'],
    ['Conditional chance', 'Chance of a result once the year before is known'],
    ['Joint chance', 'Chance of a whole path through the years'],
    ['Independent flows', 'One year tells nothing about the next'],
    ['Perfectly correlated flows', 'All years lie above or below their averages in step'],
    ['Mixed flows', 'One part starts afresh each year, one part is linked over all years'],
    ['z', 'Distance from the mean, counted in standard deviations'],
    ['Tail of the curve', 'What lies beyond a level, far from the mean'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

const FAULTS: Scene[] = [
  {
    stem: 'An analyst finds the expected NPV at 14%, the firm’s rate for risky plans. Then the analyst works out the standard deviation and lowers the verdict once more “because of the spread”. What is wrong?',
    correct: 'The risk is counted in the rate and again in the spread',
    wrong: [
      err('The spread should be discounted at a rate above 14%', 'Took a higher rate for more care.', 'A higher rate even makes the spread look smaller.'),
      err('A spread can be worked out only for plans without risk', 'Mixed up the purpose.', 'The spread is the measure of risk. Without risk it is nil.'),
      err('Nothing, since a rate and a spread measure different risks', 'Split one risk in two.', 'Both stand for the doubt about the same flows.', true),
    ],
    why: 'If the spread is to show the risk, the flows are discounted at the risk-free rate.',
  },
  {
    stem: 'A planner adds the yearly standard deviations of a plan whose years are independent. “This is the careful way,” the planner says. What follows?',
    correct: 'The spread is too high, and good plans may be refused',
    wrong: [
      err('The spread is too low, and risky plans may be let in', 'Turned the effect round.', 'The plain sum is the highest value that the spread can have.', true),
      err('The spread is right, since a sum never needs squares', 'Forgot that years can make up for each other.', 'A plain sum fits only years that move together fully.'),
      err('The expected NPV is too high, and the spread is right', 'Looked at the wrong figure.', 'The expected NPV does not depend on how the spreads are joined.'),
    ],
    why: 'For independent years, squares are added and the root is taken. Care does not replace the right method.',
  },
  {
    stem: 'The three yearly flows of a mine all depend on one unknown figure, the size of the ore body. The team takes the root of the sum of squares. What is the fault?',
    correct: 'The years are linked, so the risk is shown too small',
    wrong: [
      err('The years are linked, so the risk is shown too large', 'Turned the effect round.', 'The root of squares is smaller than the plain sum.', true),
      err('The years are independent, so nothing is wrong here', 'Missed the common cause.', 'A small ore body makes all three years poor.'),
      err('The squares must be added without taking the root', 'Stopped at the variance.', 'A variance is not in rupees. And the link is still left out.'),
    ],
    why: 'One cause behind all years means that no year makes up for another. The spreads add up.',
  },
  {
    stem: 'A plan has four paths with chances 0.42, 0.18, 0.12 and 0.28. A clerk writes the conditional chances 0.7, 0.3, 0.3 and 0.7 next to the NPVs and weighs with these. How can one see at once that this is wrong?',
    correct: 'The weights add up to 2, but the chances of all paths must add up to 1',
    wrong: [
      err('The weights are not in falling order, as the chances of paths have to be', 'Invented a rule.', 'Paths can be listed in any order.'),
      err('Two of the weights are equal, and two paths never have the same chance', 'Invented a rule.', 'Equal joint chances are quite possible.'),
      err('The weights are all above 0.25, which is the highest chance of a path', 'Took four paths to be equally likely.', 'A path can be more likely than others. The sum is what gives the fault away.', true),
    ],
    why: 'A conditional chance must first be multiplied by the chance of its own first year. Only joint chances can be weights.',
  },
  {
    stem: '“The chance of a negative NPV is only 5%, so we can lose very little,” writes a manager about a dam. What is the fault?',
    correct: 'A small chance says nothing about the size of the loss',
    wrong: [
      err('A chance of 5% is far too high for any plan to go on', 'Set a limit that nobody gave.', 'Whether 5% is acceptable is for the owners to decide.'),
      err('A negative NPV does not count as a loss at all', 'Took a reading for a full pardon.', 'The plan earns less than the rate. In a bad case, much of the outlay may be gone.'),
      err('A chance can be read from the curve only for good results', 'Invented a limit.', 'The curve gives chances on both sides.', true),
    ],
    why: 'The board needs both: how likely, and how bad. The worst cases of a dam may be very costly.',
  },
  {
    stem: 'For an NPV of nil a team finds z = −1.20. It reads 0.3849 in a table of areas from the middle of the curve. It reports: “The chance of a negative NPV is 38.49%.” What should be reported?',
    correct: '11.51%, since the tail is what is left of one half',
    wrong: [
      err('88.49%, since the area has to be added to one half', 'Took the good side.', 'This is the chance of a positive NPV.', true),
      err('61.51%, since the area has to be taken from one', 'Took the area from the whole curve.', 'This leaves the tail and the whole other half together.'),
      err('38.49%, but only if the expected NPV is below nil', 'Repaired the wrong thing.', 'The area lies between nil and the mean in any case.'),
    ],
    why: '0.5 − 0.3849 = 0.1151. A table from the middle never shows the tail itself.',
  },
  {
    stem: 'A project has an expected NPV of ₹ 10,000 and a standard deviation of ₹ 40 lakh. The report shows a coefficient of variation of 400 and calls the plan “800 times riskier” than one with 0.5. What is the best comment?',
    correct: 'With an expected NPV near nil the ratio says little; look at the spread and the chance of a loss',
    wrong: [
      err('The ratio is right as it stands, so the plan is indeed 800 times riskier than the other one', 'Took a ratio at its word.', 'A tiny change of the expected NPV would halve or double the ratio.', true),
      err('The ratio must be turned round, which makes the plan far safer than the other one', 'Turned the ratio to get a small figure.', 'Then a low figure would mean high risk.'),
      err('The ratio should be left out for every plan, since it never helps to compare two of them', 'Threw away a useful tool.', 'For plans with clearly positive expected NPVs it is a fair comparison.'),
    ],
    why: 'Dividing by a figure near nil blows the ratio up. The chance of a negative NPV here is close to one half.',
  },
  {
    stem: 'A plan ends either with an NPV of ₹ 50 lakh or with −₹ 30 lakh, both equally likely. The analyst uses the normal curve and says: “An NPV near the average of ₹ 10 lakh is the most likely one.” What is wrong?',
    correct: 'With two possible ends, an NPV near ₹ 10 lakh cannot happen at all',
    wrong: [
      err('With two possible ends, the average is ₹ 20 lakh and not ₹ 10 lakh', 'Worked out the average wrongly.', 'Half of 50 less half of 30 is 10.'),
      err('With two possible ends, the standard deviation is nil', 'Took few results for no spread.', 'Both ends lie ₹ 40 lakh from the average. This is the standard deviation.'),
      err('With two possible ends, the curve must be used twice', 'Kept a tool that does not fit.', 'No curve is needed. The two ends and their chances say all.', true),
    ],
    why: 'The normal curve suits sums of many small doubts. One large yes-or-no question is better shown as a list.',
  },
  {
    stem: 'Standard deviations of ₹ 3 lakh a year are given for years 1 to 5. A trainee leaves them undiscounted: “They are not cash flows.” What is right?',
    correct: 'They are deviations of cash flows and are discounted like these',
    wrong: [
      err('They are chances, and chances are never discounted', 'Took a spread for a chance.', 'The figures are rupees. Chances have no unit.'),
      err('They are costs, and costs are discounted at a lower rate', 'Took risk for a cost.', 'A deviation can go up or down.'),
      err('They are discounted only if the years are fully linked', 'Tied the discounting to the link.', 'It is needed in both cases. The link decides how the years are joined afterwards.', true),
    ],
    why: 'If a flow of year 5 is ₹ 3 lakh higher than expected, the NPV rises by the present value of ₹ 3 lakh.',
  },
  {
    stem: 'Two plans have standard deviations of ₹ 8 lakh and ₹ 20 lakh. “The second is riskier,” says the chair. The expected NPVs are ₹ 10 lakh and ₹ 80 lakh. What should be added?',
    correct: 'For each rupee of NPV the second plan carries much less risk',
    wrong: [
      err('For each rupee of NPV both plans carry the same risk', 'Did not divide.', '8 ÷ 10 = 0.80 and 20 ÷ 80 = 0.25.', true),
      err('For each rupee of NPV the first plan carries less risk', 'Turned the ratio round.', '0.80 is more than 0.25.'),
      err('Nothing, since a standard deviation says all about risk', 'Forgot the size of the plans.', 'A large plan has a large spread simply because it is large.'),
    ],
    why: 'The coefficient of variation puts plans of different size on one scale: 0.80 against 0.25.',
  },
  {
    stem: 'The outlay of a plan is fixed by contract. A trainee adds “10% of the outlay” to the standard deviation “to be on the safe side”. What is the fault?',
    correct: 'A sure sum has no spread, so nothing is to be added',
    wrong: [
      err('The 10% should be taken off the expected NPV instead', 'Moved a made-up figure.', 'There is no reason for the 10% in either place.', true),
      err('The 10% should be squared before it is added', 'Mended the formula and kept the error.', 'There is no doubt about the outlay, so there is nothing to square.'),
      err('The 10% should be 20%, since outlays often go up', 'Forgot the contract.', 'The sum is fixed.'),
    ],
    why: 'If the outlay were in doubt, its own standard deviation would be estimated and joined with the others.',
  },
  {
    stem: 'A firm has ten plans that do not influence each other. Its rule says that each single plan must have a chance of a loss below 2%. Many good plans fail. What has the rule left out?',
    correct: 'Losses of one plan can be made up by gains of the others',
    wrong: [
      err('Losses of one plan always bring losses of the others', 'Assumed a full link.', 'The plans do not influence each other.'),
      err('A chance of a loss cannot be found for a single plan', 'Threw away the method.', 'It can. The question is whether the limit makes sense for ten plans.'),
      err('A limit of 2% is too mild for a firm with ten plans', 'Went the wrong way.', 'With many plans the firm can bear more risk in each of them.', true),
    ],
    why: 'What counts for the owners is the spread of the whole firm, and this grows more slowly than the number of plans.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'Plan A: expected NPV ₹ 30 lakh, standard deviation ₹ 40 lakh. Plan B: ₹ 22 lakh and ₹ 11 lakh. The firm is small. A loss of ₹ 30 lakh would end it. Only one plan is possible. What is the best advice?',
    correct: 'Choose B, since an NPV below −₹ 30 lakh is a real danger with A and hardly possible with B',
    wrong: [
      err('Choose A, since the expected NPV is the only fair measure, whatever may happen to the firm', 'Forgot that ruin cannot be averaged away.', 'With A, −₹ 30 lakh is only 1.5 standard deviations from the mean, a chance of nearly 7%.', true),
      err('Choose B, since its expected NPV is higher for each rupee that the two plans need at the start', 'Used figures that are not given.', 'The outlays are not known. The reason lies in the spread.'),
      err('Choose neither, since both plans have a chance of a negative NPV and may end the firm', 'Asked for full safety.', 'With B, −₹ 30 lakh lies more than 4 standard deviations away.'),
    ],
    why: 'For A: (−30 − 30) ÷ 40 = −1.5. For B: (−30 − 22) ÷ 11 = −4.7. The ₹ 8 lakh more of A are not worth such a danger.',
  },
  {
    stem: 'A huge company with hundreds of plans looks at two small ones that move with nothing else it does. Plan C: expected NPV ₹ 9 lakh, standard deviation ₹ 12 lakh. Plan D: ₹ 6 lakh and ₹ 3 lakh. Only one is possible. What is the best advice?',
    correct: 'Choose C, since such small, separate risks nearly vanish in a large company',
    wrong: [
      err('Choose D, since its coefficient of variation is the lower one', 'Used a rule for a firm with one plan.', 'The spread of a small plan hardly touches a company with hundreds of them.', true),
      err('Choose D, since a company of this size cannot take any risk', 'Turned the effect of size round.', 'A large company can bear a small risk better than a small firm.'),
      err('Choose C, since its coefficient of variation is the lower one', 'Compared the ratios wrongly.', '12 ÷ 9 = 1.33 is higher than 3 ÷ 6 = 0.50.'),
    ],
    why: 'What a plan adds to the risk of the whole company counts. Separate small risks make up for each other.',
  },
  {
    stem: 'The chance of a negative NPV is 12% if the years are independent and 24% if they move together fully. The team does not know which is true. The board accepts up to 20%. What is the best next step?',
    correct: 'Find out what drives the years, since the verdict hangs on it',
    wrong: [
      err('Accept the plan, since the average of 12% and 24% is below 20%', 'Averaged two pictures of the world.', 'One of them is nearer to the truth. The average is not a method.', true),
      err('Accept the plan, since years are usually taken as independent', 'Chose the easy assumption.', 'Many plans have one cause behind all years, such as the size of the market.'),
      err('Refuse the plan, since the higher figure is always the right one', 'Took the worst case for the truth.', 'It is right only with a full link.'),
    ],
    why: 'If one cause rules all years, the risk is too high for this board. If each year stands alone, it is not. A look at the sources of doubt will tell.',
  },
  {
    stem: 'A plan has an expected NPV of ₹ 15 lakh and a chance of 30% for a negative one. A supplier offers a fixed price for the raw material. This would cut the expected NPV to ₹ 13 lakh and the chance of a negative NPV to 8%. The owners have most of their money in the firm. What is the best advice?',
    correct: 'Take the fixed price: ₹ 2 lakh is a fair price for so much more safety',
    wrong: [
      err('Refuse it: a step that lowers the expected NPV can never be right', 'Looked at the average only.', 'Owners with all their money in one firm may well pay for safety.', true),
      err('Refuse it: the chance of a negative NPV would have to fall to nil', 'Asked for full safety.', 'From 30% to 8% is a great step, even if some risk stays.'),
      err('Take it: with a fixed price for the material, the plan has no risk', 'Took a part for the whole.', 'Sales and other costs are still in doubt, hence the 8%.'),
    ],
    why: 'The price of the safety is 13% of the expected NPV. Whether it is worth it depends on the owners, and these can spread little.',
  },
  {
    stem: 'By the normal curve a plan has a chance of 2% for an NPV below −₹ 1 crore. The list of its eight paths shows that the worst one, −₹ 1.2 crore, has a chance of 9%. Which figure should the board see?',
    correct: 'The 9%, since the list shows what can really happen in this plan',
    wrong: [
      err('The 2%, since a curve is more exact than a list of only eight paths', 'Took smooth for exact.', 'The curve is an approach. Here it misses a poor end with a real chance.', true),
      err('Neither, since the two figures contradict each other and cancel out', 'Threw away good information.', 'The difference has a reason: the results of this plan are not spread like the curve.'),
      err('The average of 5.5%, since both methods have their strengths', 'Averaged two methods.', 'The chances of the paths are given. There is no need to blur them.'),
    ],
    why: 'The normal curve needs many small doubts. With few paths and strong links between years, the lower tail can be much fatter.',
  },
  {
    stem: 'A board wants the chance of a negative NPV below 10%. A plan has 14%. The team suggests lowering the discount rate “until it fits”. What is the best reply?',
    correct: 'Change the plan, for instance with a cheaper site or a fixed price, and not the rate',
    wrong: [
      err('Lower the rate, since the board may choose any rate that it likes for its own plans', 'Bent the measure.', 'The risk-free rate is what sure money earns. It is not a matter of taste.', true),
      err('Raise the rate, since a higher rate always lowers the chance of a negative NPV', 'Turned the effect round.', 'A higher rate lowers the expected NPV and moves it nearer to nil.'),
      err('Lower the standard deviation by hand until the chance of 10% is reached', 'Changed the result.', 'The spread comes from the plan. It changes only if the plan does.'),
    ],
    why: 'A lower outlay raises the expected NPV, a fixed price cuts the spread. Both change what will happen and not only the figures.',
  },
  {
    stem: 'Two plans have the same expected NPV and the same standard deviation. Plan E goes well when the rest of the firm goes badly. Plan F moves with the rest of the firm. Which is the better one, and why?',
    correct: 'E, since it makes the results of the whole firm steadier',
    wrong: [
      err('F, since it brings the most in good years of the firm', 'Looked at the good years only.', 'It also brings the least in bad years, when money is needed most.', true),
      err('Both are equal, since mean and spread are the same', 'Judged each plan alone.', 'For the firm it matters how a plan moves with the others.'),
      err('F, since a plan should follow the trade of the firm', 'Used a rule about trades.', 'The question is about risk, and F adds more of it.'),
    ],
    why: 'The spread of a single plan does not show this. The correlation with the other plans does.',
  },
  {
    stem: 'The owner of one shop asks which plan is “safest”. Plan G: expected NPV ₹ 2 lakh, standard deviation ₹ 1 lakh. Plan H: ₹ 12 lakh and ₹ 4 lakh. What is the best answer?',
    correct: 'H, for its expected NPV lies 3 standard deviations above nil, that of G only 2',
    wrong: [
      err('G, for its standard deviation is only a quarter of that of H', 'Compared the spreads alone.', 'What counts is how far nil lies from the mean, in standard deviations.', true),
      err('G, for a plan with a small expected NPV cannot lose much', 'Took small for safe.', 'G ends below nil more often than H.'),
      err('Both, for each has a spread that is smaller than its mean', 'Was content with a rough look.', 'The chances of a negative NPV differ widely: over 2% against about 0.1%.'),
    ],
    why: '12 ÷ 4 = 3 and 2 ÷ 1 = 2. On the normal curve, H ends below nil far less often.',
  },
  {
    stem: 'An analyst gives the board one line: “Expected NPV ₹ 18 lakh.” Which addition helps the board most?',
    correct: 'The standard deviation, the chance of a negative NPV, and what lies behind the worst cases',
    wrong: [
      err('The same figure with two more decimal places, so that the board can trust it more', 'Took more digits for more truth.', 'The figure rests on estimates. More digits do not make them better.'),
      err('The coefficients of variation of all plans that the firm has turned down before', 'Added what does not help here.', 'The board has to decide about this plan.'),
      err('The highest NPV that the plan can reach, so that the board sees what it may gain', 'Showed the bright side only.', 'The board must know the bad cases as well.', true),
    ],
    why: 'An average alone hides the risk. The board needs its size, its chance and its causes.',
  },
  {
    stem: 'A plan needs ₹ 60 lakh. The expected present value of its inflows is ₹ 75 lakh, with a standard deviation of ₹ 10 lakh. The builder now asks for ₹ 5 lakh more. The board wants a chance of a negative NPV of at most 10%, for which nil must lie 1.28 standard deviations below the mean. What should be done?',
    correct: 'Refuse the ₹ 5 lakh, but up to ₹ 2.2 lakh more would still keep to the rule',
    wrong: [
      err('Accept the ₹ 5 lakh, for the expected NPV of ₹ 10 lakh would still be positive', 'Forgot the rule of the board.', 'Nil would lie only one standard deviation below the mean, a chance of about 16%.', true),
      err('Refuse any rise, for the plan breaks the rule of the board even at ₹ 60 lakh', 'Did not test the present plan.', '15 ÷ 10 = 1.5 is above 1.28, so the plan keeps to the rule now.'),
      err('Accept the ₹ 5 lakh, for a sure outlay does not change the spread of the NPV', 'Drew the wrong end from a true reason.', 'The spread stays, but the mean moves nearer to nil.'),
    ],
    why: 'An expected NPV of 1.28 × ₹ 10 lakh = ₹ 12.8 lakh is needed. ₹ 75 lakh − ₹ 12.8 lakh = ₹ 62.2 lakh is the highest outlay.',
  },
  {
    stem: 'A plan has two years. The yearly flows have a correlation of 1. A partner proposes to swap year 2 for a business that is independent of year 1, with the same mean and the same standard deviation. What does the swap do?',
    correct: 'It leaves the expected NPV as it is and makes the spread smaller',
    wrong: [
      err('It raises the expected NPV and leaves the spread as it is', 'Mixed up mean and spread.', 'The means are the same, so the expected NPV cannot change.'),
      err('It leaves both as they are, since each year has the same figures', 'Looked at each year alone.', 'The spread of a sum depends on the link between its parts.', true),
      err('It leaves the expected NPV as it is and makes the spread larger', 'Turned the effect round.', 'A plain sum becomes a root of squares, which is smaller.'),
    ],
    why: 'Independent years can make up for each other. If the swap costs nothing, a careful owner should take it.',
  },
  {
    stem: 'For a plan over one year of testing and nine years of sales, a team assumes ten independent years and finds almost no risk. Everybody knows that all depends on whether buyers like the product. What should the board ask for?',
    correct: 'A new sum in which the liking of the buyers moves all nine years together',
    wrong: [
      err('A new sum with twenty independent years, so that the risk falls still further', 'Let the formula work for the wish.', 'More independent years lower the spread on paper only.'),
      err('Nothing, since ten years always make up for each other in the long run', 'Trusted time to cancel risk.', 'A product that nobody likes sells badly in each of the nine years.', true),
      err('A higher discount rate, so that the late years count less than before', 'Used the wrong tool.', 'The fault lies in the link between the years and not in the rate.'),
    ],
    why: 'One doubt lies behind all years. The spreads of the nine years add up, and the risk is large.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V08.which-way-to-the-spread', conceptId: 'c4', difficulty: 'easy', cats: WAYS, items: PLANS, ask: 'Which way to the standard deviation of the NPV fits best?', hints: ['Does one year tell something about the next? Everything, nothing, or a part?'] }),
  match,
  factTemplate({ id: 'V08.true-of-mean-and-spread', conceptId: 'c1', difficulty: 'easy', about: 'the expected NPV and its spread', ask: 'either', facts: MEANS, hints: ['Think of two years with a good and a poor result each.'] }),
  tfTemplate({ id: 'V08.tf-reading-the-spread', conceptId: 'c7', difficulty: 'medium', facts: LIMITS, hints: ['Try the statement on a simple case.'] }),
  statementsTemplate({ id: 'V08.three-statements-on-linked-years', conceptId: 'c3', difficulty: 'medium', about: 'years that may hang together', facts: LINKS, hints: ['Ask whether a poor year can be made up by a good one.'] }),
  sceneTemplate({ id: 'V08.what-is-wrong-with-this-spread', conceptId: 'c2', difficulty: 'medium', scenes: FAULTS, hints: ['Check rate, link between the years, weights and the side of the curve.'] }),
  sceneTemplate({ id: 'V08.advice-with-mean-and-spread', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Ask what the figures assume, and what a bad result would do to these owners.'] }),
].map((t) => twoMarks(t as Template));
