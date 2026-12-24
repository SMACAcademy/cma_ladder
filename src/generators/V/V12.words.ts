/** V12 word templates: the place of a figure in the model, setting up the runs, rate and risk, questions of a board, faulty models, reading a result, limits. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V10.shared';

type Place = 'known' | 'alone' | 'linked' | 'result';
const PLACES: Record<Place, Category> = {
  known: { label: 'A fixed input, the same in every run', means: 'It is known, or the firm decides it, so nothing has to be drawn.' },
  alone: { label: 'Drawn by itself, from one table', means: 'It is uncertain and hangs on none of the other factors.' },
  linked: { label: 'Drawn from a table that depends on another draw', means: 'Its chances change with the value of another factor.' },
  result: { label: 'Worked out in each run, not drawn', means: 'It follows from the other figures of the run.' },
};
const FIGURES: Item<Place>[] = [
  item('A lift maker has signed for a building at a price of ₹ 90 lakh. The price is part of the outlay.', 'known', 'alone', 'A signed price can no longer change.'),
  item('A dairy pays rent under a lease that names the sum for all eight years.', 'known', 'alone', 'The lease fixes the rent in advance.'),
  item('A printing firm discounts all runs at the same risk-free rate.', 'known', 'result', 'One rate is chosen before the first run and is kept.'),
  item('Rain on a hill decides how much a small power plant can make. No other factor of the plan has to do with rain.', 'alone', 'linked', 'Nothing else in the plan makes a wet year more or less likely.'),
  item('A machine of a new type may last 5, 6 or 7 years. Its life has nothing to do with sales or prices.', 'alone', 'linked', 'The life has a table of chances of its own.'),
  item('A tunnel may cost more than planned if the rock is hard. The cost has no link with the later traffic.', 'alone', 'result', 'Hard rock tells nothing about the number of cars.'),
  item('In years with many tourists, a hotel can also ask for higher room prices. The number of tourists is drawn first. What about the room price?', 'linked', 'alone', 'High prices are more likely when many tourists come.'),
  item('Farmers buy more pumps after a good harvest. The harvest is drawn first. What about the number of pumps?', 'linked', 'alone', 'The chances for the pumps depend on the harvest that was drawn.'),
  item('If a new drug sells well in year 1, it is more likely to sell well in year 2. What about the sales of year 2?', 'linked', 'alone', 'The result of year 1 changes the chances of year 2.'),
  item('Units, price and unit cost have been drawn. What about the contribution of the year?', 'result', 'alone', 'It is units × (price − unit cost).'),
  item('The outlay of a run has been drawn, and it is written off in equal parts. What about the depreciation?', 'result', 'known', 'It follows from the outlay of the run, so it differs from run to run.'),
  item('Cash flow and life of a run have been drawn. What about the NPV of the run?', 'result', 'alone', 'The NPV is the answer of a run and never an input.'),
  item('Profit before tax follows from the figures drawn. The tax rate is given. What about the tax to be paid?', 'result', 'known', 'The rate is fixed, but the tax follows from the profit of the run.'),
];

const SETTING: Fact[] = [
  fact('A value with a chance of 35% gets 35 of the numbers 00 to 99.', 'A value with a chance of 35% gets the numbers up to 35, whatever stands before it.', 'The share of the numbers must equal the chance. Where the range begins depends on the values before it.'),
  fact('Each uncertain factor of a run gets a random number of its own.', 'One random number is enough for all uncertain factors of a run.', 'With one number, a high price would always meet the same number of units.'),
  fact('The chances of all values of one factor add up to 100%.', 'The chances of all factors of a project add up to 100%.', 'Each factor has a full set of chances of its own.'),
  fact('One run gives one possible NPV of the project.', 'One run gives the expected NPV of the project.', 'The expected NPV shows up only in the average of very many runs.'),
  fact('A sum that is fixed by contract is not drawn. It is the same in every run.', 'A sum that is fixed by contract needs a range of random numbers too.', 'Only uncertain factors are drawn.'),
  fact('The formula that joins the factors is set up before the first run.', 'The formula that joins the factors is found from the results of the runs.', 'The model says how units, price and cost lead to the NPV. The runs only fill in the values.'),
  fact('The chances for the factors have to be judged before the runs begin.', 'The runs find out the chances for the factors.', 'Chances go into the model. What comes out is the spread of the NPV.'),
  fact('A run uses only values that its random numbers point to.', 'A run uses the average value of each factor.', 'With averages, every run would be the same.'),
  fact('With many runs, each value comes up in about the share of runs that its chance says.', 'With many runs, each value of a factor comes up equally often.', 'More likely values have more numbers, so they are drawn more often.'),
  fact('The same random number may come up twice in one simulation.', 'A random number that was used once must not come up again.', 'Each draw is new. Likely values have to come up again and again.'),
  fact('A run may join a high price with a short life, even if nobody planned such a case.', 'A run may only join values that belong to the best, the base or the worst case.', 'Free mixtures are the strength of the method, as long as the factors are not linked.'),
  fact('Nothing in a run is decided by the analyst once the model stands.', 'The analyst may draw again if a run gives a result that looks odd.', 'If odd results are thrown away, the spread looks smaller than it is.'),
];

const RATE: Fact[] = [
  fact('If the board judges the risk from the spread of the NPVs, the runs are discounted at the risk-free rate.', 'If the board judges the risk from the spread of the NPVs, the runs are discounted at a rate with a reward for risk.', 'Otherwise the risk would be counted in the rate and again in the spread.'),
  fact('Even without any risk, later cash flows of a run are worth less today.', 'Without a reward for risk, the cash flows of a run need no discounting.', 'The risk-free rate pays for waiting.'),
  fact('NPVs found at the risk-free rate are higher than those at a rate with a reward for risk, if the receipts come after the outlay.', 'NPVs found at the risk-free rate are lower than those at a rate with a reward for risk, if the receipts come after the outlay.', 'A lower rate takes less off later receipts.'),
  fact('A positive average NPV at the risk-free rate does not settle the matter. The spread must be looked at as well.', 'A positive average NPV at the risk-free rate is enough to accept a project.', 'This average has not yet been charged for risk.'),
  fact('A share of runs with a loss that was found at the risk-free rate would be larger at a higher rate.', 'The share of runs with a loss is the same for every discount rate.', 'A higher rate lowers the NPV of each run with later receipts, so more of them fall below nil.'),
  fact('One rate for all runs keeps the results comparable.', 'Runs with a loss should be discounted at a higher rate than the others.', 'If the rate changed with the result, the spread would mix two things.'),
  fact('An average NPV at a rate with a reward for risk can be used like an ordinary NPV.', 'An average NPV at a rate with a reward for risk has no meaning at all.', 'The rate already charges for risk. But then the spread must not be held against the project a second time.'),
  fact('The coefficient of variation compares the spread of two projects of different size.', 'The coefficient of variation is a discount rate for risky projects.', 'It is standard deviation ÷ average, so it shows risk for each rupee.'),
  fact('A project with a wider spread is riskier when it is held alone.', 'A project with a wider spread is always the riskier one for owners with many shares.', 'Owners with many shares can spread a part of the risk. A simulation of one project does not show this.'),
  fact('If cash flows include inflation, the rate must include it as well.', 'Since the runs are random, it does not matter if the rate leaves out inflation.', 'Cash flows and rate must be measured in the same way in every run.'),
  fact('The discount rate itself can be drawn at random if future interest rates are truly uncertain.', 'The discount rate has to be drawn higher in runs with bad cash flows.', 'An uncertain interest rate is a factor like others. Raising the rate for bad results counts the risk twice.'),
  fact('The spread of the NPVs shows the risk in rupees. The firm must still decide how much of it to bear.', 'The spread of the NPVs tells the firm how much risk it should bear.', 'How much risk is fair depends on the firm and its owners.'),
];

const LIMITS: Fact[] = [
  fact('A simulation gives a spread of results and no rule for accepting the project.', 'A simulation ends with a clear yes or no to the project.', 'The board has to weigh gain and risk.'),
  fact('The result can be no better than the chances put into the model.', 'With enough runs, the result is right even if the chances put in were wrong.', 'More runs only bring the result nearer to what the model says.'),
  fact('More runs make the average steadier. They do not make the project safer.', 'More runs make the project safer.', 'The spread of the possible NPVs belongs to the project, not to the number of runs.'),
  fact('Links between the factors are hard to judge, and leaving them out can make the risk look too small.', 'Links between the factors sort themselves out during the runs.', 'The computer draws as it is told. If no link is built in, none is there.'),
  fact('An event that is not in the model never shows up in the results.', 'With many runs, events also show up that nobody put into the model.', 'Random draws only mix what was put in.'),
  fact('The same model with new random numbers gives slightly different results.', 'The same model with new random numbers must give exactly the same results.', 'A sample of runs changes with luck, less so when there are many.'),
  fact('A model with many factors is hard to follow, so managers may trust it too much or not at all.', 'A model with many factors is always closer to the truth.', 'Each new factor needs chances and links that somebody has to judge.'),
  fact('The method shows the total risk of one project, not how it fits with the other projects of the firm.', 'The method shows how the project fits with the other projects of the firm.', 'For this, the other projects would have to be in the model too.'),
  fact('A simulation can be repeated with a changed plan to see what the change does to the risk.', 'A simulation can be made only once for each project.', 'Contract, partner or smaller plant: each plan can have its own runs.'),
  fact('A model that keeps running a losing plant for all years shows too much loss.', 'A model that keeps running a losing plant for all years shows too little loss.', 'In truth the firm could stop or sell. Such decisions have to be built in.'),
  fact('The highest NPV of all runs says little, since it depends on luck and on the number of runs.', 'The highest NPV of all runs is what the project will earn if it is managed well.', 'With more runs, the highest one tends to climb, though the project is the same.'),
  fact('Building a good model costs time and money, so the method fits large projects best.', 'The method is cheap and quick, so it fits small purchases best.', 'Factors, chances and links have to be studied first.'),
];

const match = matchTemplate({
  id: 'V12.match-question-and-figure',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'A board asks questions about a simulation of a project. Match each question with the figure that answers it.',
  heads: ['Question', 'Figure'],
  pairs: [
    ['What do we earn on average?', 'Average NPV of all runs'],
    ['How far do results typically lie from the average?', 'Standard deviation of the NPVs'],
    ['How much risk lies on each rupee of the average?', 'Coefficient of variation'],
    ['How often do we lose money?', 'Share of runs with an NPV below nil'],
    ['How badly does it hurt when we lose?', 'Average of the runs with a loss'],
    ['What do we reach in nine cases out of ten?', 'NPV that 90% of the runs reach or beat'],
    ['Which result splits the runs into two halves?', 'Median NPV'],
    ['What happened in the poorest run?', 'Lowest NPV of all runs'],
  ],
  hints: ['Is the question about the middle, the width or one end of the results?'],
});

const FAULTS: Scene[] = [
  {
    stem: 'A firm draws units and price from two separate tables. In truth, buyers only pay the high price in years of strong demand. What does the model get wrong?',
    correct: 'Good and bad years come out too mild, so the spread is too small',
    wrong: [
      err('Nothing, since random draws create such links by themselves', 'Trusted the computer to know the link.', 'It draws as it is told, one factor without a look at the other.', true),
      err('The average number of units comes out too low in the long run', 'Looked for the fault in one factor.', 'Units alone are drawn with the right chances.'),
      err('Good and bad years come out too strong, so the spread is too big', 'Turned the effect round.', 'Without the link, a high price often meets few units, which evens things out.'),
    ],
    why: 'High price and many units belong together, and so do low price and few units. Drawn apart, they often offset each other. The price should be drawn from a table that depends on the units.',
  },
  {
    stem: 'In a model, fuel cost and ticket price are drawn separately. In truth, tickets become dearer whenever fuel does. What follows for the spread of the NPV?',
    correct: 'It is too wide, since dear fuel is partly made up by dearer tickets',
    wrong: [
      err('It is too narrow, since every link makes the results more extreme', 'Took all links for the same kind.', 'Here one change offsets the other. This makes results milder.', true),
      err('It is right, since the average fuel cost and price are unchanged', 'Looked at the averages only.', 'The spread depends on how the factors move together.'),
      err('It is nil, since a rise in fuel is always made up in full by tickets', 'Took a link for a perfect balance.', 'How far one makes up for the other has to be estimated.'),
    ],
    why: 'A cost and a price that rise together protect the margin. A model without this link shows losses that would not happen so often.',
  },
  {
    stem: 'An analyst runs a model 500 times. In 14 runs the NPV is far below nil. The analyst deletes them as “not realistic” and reports the rest. What is wrong?',
    correct: 'The risk of a deep loss is hidden, and the average is too high',
    wrong: [
      err('Nothing, since extreme results always disturb an average', 'Treated a result as an error.', 'The runs follow from the chances that the firm itself put in.', true),
      err('The 14 best runs should have been deleted as well', 'Wanted to be fair with a second fault.', 'Then both ends of the picture would be missing.'),
      err('Only the number of runs is now too small to be of use', 'Looked at the count only.', '486 runs would do. But the bad ones are missing.'),
    ],
    why: 'Rare deep losses are just what the board needs to see. If a run is impossible, the model has to be changed and all runs repeated.',
  },
  {
    stem: 'A model draws the life of a machine as 4, 5 or 6 years. For every run it multiplies the cash flow by the annuity factor of 5 years. What is the fault?',
    correct: 'Each run needs the factor of its own life, so the spread is too small',
    wrong: [
      err('None, since 5 years is the average life and errors cancel out', 'Trusted the average.', 'Then the life might as well not be drawn. Its risk is lost.', true),
      err('The life may not be drawn, since it is no cash flow of the plan', 'Shut out a factor.', 'Any uncertain input may be drawn.'),
      err('Each run needs the factor of the longest life, to be careful', 'Took the longest life for the careful choice.', 'It gives the highest NPV of all.'),
    ],
    why: 'Drawing the life has an effect only if the present value follows from it. With one factor for all runs, short lives do no harm in the model.',
  },
  {
    stem: 'A mining firm works out the NPV of each run at 16%, a rate with a high reward for risk. The board then refuses the project “because the runs spread so widely”. What should the analyst say?',
    correct: 'Risk was counted twice: once in the rate and again in the spread',
    wrong: [
      err('The board is right, since a high rate and a wide spread both warn', 'Took two charges for two dangers.', 'Both measure the same risk of the same project.', true),
      err('The rate should be raised further until the spread gets smaller', 'Mended the wrong part.', 'This charges for the risk once more.'),
      err('The spread should be left out, as it says nothing about risk', 'Threw away the picture of the risk.', 'The spread is the very aim of the method.'),
    ],
    why: 'Either the rate charges for risk, or the board weighs the spread. For the second way, the runs are discounted at the risk-free rate.',
  },
  {
    stem: 'A planner has no records for the price of a new product. The planner gives 80, 90 and 100 rupees a chance of one third each “to be neutral” and tells nobody. What is the best comment?',
    correct: 'Equal chances are a guess as well, so the report must say so',
    wrong: [
      err('Equal chances are right whenever records are missing', 'Took a lack of knowledge for a fact.', 'The middle price may well be far more likely.', true),
      err('Without records, a simulation is not allowed at all', 'Asked for records only.', 'Judgement may be used, if it is shown and tested.'),
      err('It does not matter, since many runs correct the chances', 'Trusted the number of runs.', 'Runs repeat the chances that were put in.'),
    ],
    why: 'Every chance in a model comes from records or from judgement. Readers have to know which. It helps to run the model again with other chances.',
  },
  {
    stem: 'For the units, a model uses 00–29 for 1,000, 30–79 for 2,000 and 80–99 for 3,000. The analyst uses the same random number for units and price in each run, “to save time”. What happens?',
    correct: 'Units and price always move together, as if they were firmly linked',
    wrong: [
      err('Nothing, since the number is random for both of the factors', 'Looked at each factor alone.', 'Each one looks right by itself, but the pairs do not.', true),
      err('Units and price are drawn too rarely, so that values are missing', 'Counted draws, not pairs.', 'Each value still comes up as often as its chance says.'),
      err('Units come out too high on average, and the price too low', 'Looked for the fault in the averages.', 'The averages of both factors are not touched.'),
    ],
    why: 'A low number gives the first value in both tables, and a high number the last. If there is no such link in truth, each factor needs its own random number.',
  },
  {
    stem: 'A plant would be sold as soon as it had lost money for two years. The model lets it run for all ten years in every run. The report shows a loss in 22% of the runs, some of them huge. What is missing?',
    correct: 'The right to stop early, which would cut the deep losses',
    wrong: [
      err('A higher discount rate for the runs that show a loss', 'Counted the risk of bad runs twice.', 'The loss is already in the cash flows.', true),
      err('More runs, so that the huge losses become rarer', 'Trusted the number of runs.', 'Their share stays about the same with more runs.'),
      err('A sale of the plant after two years in all of the runs', 'Sold the plant even where it does well.', 'The firm would sell only after losses.'),
    ],
    why: 'A model should do what the firm would do. A rule such as “sell after two years with losses” can be put into each run. The topic “Real options” shows the worth of this right.',
  },
  {
    stem: 'A model draws the sales of year 1 to year 5 one by one from the same table. In truth, a product that flops in year 1 flops in all years. What is the effect on the NPVs?',
    correct: 'They spread too little, since good and bad years offset each other',
    wrong: [
      err('They spread too much, since five draws bring more chance than one', 'Took more draws for more spread.', 'Separate years even each other out.', true),
      err('They are all too low, since a flop is counted for only one year', 'Looked at bad runs only.', 'Great success is counted too rarely as well.'),
      err('They are right, since the table fits each of the five years', 'Looked at each year alone.', 'The years hang together, and the table does not show it.'),
    ],
    why: 'If all years share one fate, a run is good or bad as a whole. The model should draw the success once, or let year 1 decide the chances of later years.',
  },
  {
    stem: 'Two plans are compared by simulation. Plan A had 1,000 runs with one set of random numbers, Plan B 1,000 runs with another set. The averages differ by a little. How could the comparison be made fairer?',
    correct: 'Use the same random numbers for both plans, so that luck is shared',
    wrong: [
      err('Use fewer runs for both of the plans, so that luck plays no part', 'Turned the effect of the number of runs round.', 'With few runs, luck plays a larger part.', true),
      err('Take the highest result of each plan, so that both look their best', 'Compared two lucky runs.', 'The best run depends on luck most of all.'),
      err('Give Plan B the higher chances for good values, to even things out', 'Changed the facts of one plan.', 'The chances describe the world, not the wish for balance.'),
    ],
    why: 'With the same numbers both plans live through the same good and bad years. What is left of the difference comes from the plans.',
  },
  {
    stem: 'A model draws the outlay at 80, 100 or 120 (₹ lakh). Tax is worked out with depreciation on ₹ 100 lakh in every run. What is the fault?',
    correct: 'Depreciation must follow the outlay that was drawn in each run',
    wrong: [
      err('Depreciation must be drawn from a table of its own each time', 'Drew a figure that follows from another one.', 'It is outlay ÷ life, once the outlay is known.', true),
      err('Depreciation has to be left out, since it is no cash flow', 'Forgot the tax.', 'It lowers the tax, and tax is paid in cash.'),
      err('There is none, since ₹ 100 lakh is the planned outlay', 'Mixed plan and run.', 'In a run, the drawn outlay is the true one.'),
    ],
    why: 'A figure that follows from a drawn one has to be worked out anew in each run. Otherwise a dearer plant saves too little tax in the model.',
  },
  {
    stem: 'A model of a toll road draws traffic, wages and repairs. A new bridge nearby could take away half of the traffic. The planners know this, but it is nowhere in the model. After 50,000 runs the report says: “no run shows a loss”. What follows?',
    correct: 'The report covers only the dangers that were put into the model',
    wrong: [
      err('The bridge can do no harm, since 50,000 runs show no loss', 'Took silence for safety.', 'The runs never tried the bridge.', true),
      err('With 5,00,000 runs, the effect of the bridge would show up', 'Trusted the number of runs.', 'What is not in the model never comes up.'),
      err('The project must be refused, since the model is of no use', 'Threw the whole work away.', 'The model can be mended by adding the bridge.'),
    ],
    why: 'The bridge should be added as an event with a chance, or shown to the board as a separate case.',
  },
];

const READING: Scene[] = [
  {
    stem: 'A simulation of a cold store gives an average NPV of ₹ 40 lakh, and 28% of the runs show a loss. The average loss in these runs is ₹ 15 lakh. The firm has free funds of ₹ 6 crore. What is a sound view?',
    correct: 'The firm can bear such losses, so the average may lead the choice',
    wrong: [
      err('Refuse, since a project with any loss in the runs fails the test', 'Asked for certainty.', 'Nearly every project has runs with a loss.', true),
      err('Accept, since the NPV will be ₹ 40 lakh if all goes as planned', 'Took the average for the plan.', 'The average mixes good and bad runs. It need not come up in any run.'),
      err('Refuse, since a loss of 28% would eat up a large part of the funds', 'Took a share of runs for a share of money.', '28% of the runs lose. The usual loss is ₹ 15 lakh.'),
    ],
    why: 'How often, how badly, and can the firm bear it? A loss of ₹ 15 lakh is small beside funds of ₹ 6 crore, and the average gain is good.',
  },
  {
    stem: 'The NPVs of a new airline spread around ₹ 25 crore. In 4% of the runs the loss is over ₹ 300 crore, more than all the owners have. What should the board look at?',
    correct: 'The 4%, since such a loss would end the firm for good',
    wrong: [
      err('The average, since 4% is too rare to matter for a firm', 'Rounded the danger away.', 'One case in 25 is not rare when the harm is final.', true),
      err('The 96%, since they show how the project will turn out', 'Took likely for certain.', 'Nobody knows which run will come true.'),
      err('The best run, since it shows what the plan can reach', 'Looked at one lucky run.', 'It says nothing about the danger.'),
    ],
    why: 'An average helps an owner who can play again. A loss that ends the firm leaves no second try. A partner, a cover or a smaller start could cut off this end.',
  },
  {
    stem: 'An analyst made 100 runs and found losses in 12%. After 10,000 runs of the same model it was 17%. A manager asks which figure to trust. What is the best answer?',
    correct: '17%, since with many runs luck has less weight in the share',
    wrong: [
      err('12%, since the first runs are the ones nearest to the plan', 'Gave the first runs a special place.', 'All runs come from the same model by chance.', true),
      err('14.5%, since the truth lies midway between the two results', 'Averaged a weak and a strong result alike.', 'The second one rests on a hundred times as many runs.'),
      err('Neither, since the same model must give the same share twice', 'Expected no luck at all.', 'With new random numbers, shares differ a little.'),
    ],
    why: 'Few runs can be lucky. 10,000 runs come close to what the model says. Whether the model is right is another question.',
  },
  {
    stem: 'Project M has an average NPV of ₹ 50 lakh with a standard deviation of ₹ 40 lakh. Project N has ₹ 20 lakh with ₹ 20 lakh. Only one can be done. A director wants N “because its spread is smaller”. What is the best reply?',
    correct: 'M has less risk for each rupee of its average, and earns more',
    wrong: [
      err('Right, since the smaller standard deviation always decides', 'Compared spreads of unlike projects.', '₹ 40 lakh ÷ ₹ 50 lakh = 0.8, but ₹ 20 lakh ÷ ₹ 20 lakh = 1.', true),
      err('Both are alike, since M doubles the average and the spread', 'Did not work out the figures.', 'The average of M is 2.5 times as large.'),
      err('N has less risk for each rupee of its average, but earns less', 'Turned the comparison round.', 'N has a coefficient of variation of 1, M one of 0.8.'),
    ],
    why: 'For projects of different size, compare the coefficient of variation: 0.8 for M, 1 for N. If the NPVs spread like a normal curve, M also loses less often.',
  },
  {
    stem: 'A report shows 10,000 runs of a hotel project and says: “The chance of a loss is 9.37%.” The chances for guests and prices were set in one meeting, by feeling. What should be added?',
    correct: 'That the figure looks more exact than the estimates behind it',
    wrong: [
      err('That the figure is exact, since 10,000 runs were carried out', 'Took many runs for good inputs.', 'The runs repeat the guesses of the meeting.', true),
      err('That the figure has no use, since no records were available', 'Threw the work away.', 'Judgement is a start. It can be tested with other chances.'),
      err('That the figure would shrink with a larger number of runs', 'Expected safety from more runs.', 'It would settle down, not shrink.'),
    ],
    why: 'Two decimals suggest a precision that is not there. It is more honest to say “about one in ten” and to show how the share moves with other chances.',
  },
  {
    stem: 'A simulation gives losses in 30% of the runs. With a price contract, the average NPV falls from ₹ 36 lakh to ₹ 30 lakh, and losses come up in only 5% of the runs. What does this show?',
    correct: 'The contract costs ₹ 6 lakh on average and buys much safety',
    wrong: [
      err('The contract is bad in any case, since the average gets lower', 'Looked at the average only.', 'The share of losses falls from 30% to 5%.', true),
      err('The contract is good in any case, since the risk gets lower', 'Looked at the risk only.', 'The safety costs ₹ 6 lakh. The board must find it worth this.'),
      err('The model is faulty, since a contract cannot change an NPV', 'Took the plan for something fixed.', 'A fixed price changes the cash flows of every run.'),
    ],
    why: 'A simulation can compare plans. It puts a price on safety. Whether this price is fair depends on how much loss the firm can bear.',
  },
  {
    stem: 'For a dam, the average of 5,000 runs is ₹ 12 crore. The median, the middle result, is −₹ 3 crore. What does this tell the board?',
    correct: 'At least half of the runs lose, and a few great ones lift the average',
    wrong: [
      err('More than half of the runs gain, since the average is above nil', 'Took the average for the middle run.', 'Half of the runs lie at or below the median of −₹ 3 crore.', true),
      err('One of the two figures is wrong, since they must be about the same', 'Expected results that spread evenly.', 'They differ when one end of the results is much longer.'),
      err('The dam earns ₹ 9 crore, which is the sum of the two figures', 'Added two measures of the middle.', 'They answer different questions and are not added.'),
    ],
    why: 'When results spread unevenly, the average alone misleads. Here the project usually loses a little and at times gains very much.',
  },
  {
    stem: 'The highest NPV among 2,000 runs of a mall project is ₹ 95 crore. The developer prints this figure in a letter to investors. What is wrong with it?',
    correct: 'It is one lucky run, and says nothing about its own chance',
    wrong: [
      err('Nothing, since the model shows that the figure is possible', 'Took possible for likely.', 'It came up once in 2,000 runs.', true),
      err('The figure should be divided by 2,000 to give a fair value', 'Spread one run over all the others.', 'The average of all runs is the fair figure.'),
      err('It is too low, since more runs would lead to a higher one', 'Went on hunting for the best run.', 'A higher best run is still a lucky one.'),
    ],
    why: 'Investors need the average, the spread and the share of runs with a loss. The best run nearly always looks splendid.',
  },
  {
    stem: 'A simulation of a biscuit line shows losses in 2% of the runs. Another study shows losses in 20% for the same line. Both models are free of slips in the arithmetic. Where should one look first?',
    correct: 'At the chances and links that were put into the two models',
    wrong: [
      err('At the random numbers, since they decide every result', 'Blamed the luck.', 'With many runs, luck cannot make 20% out of 2%.', true),
      err('At the average of both, since this must be close to the truth', 'Mixed two answers without asking why they differ.', 'One of the models may leave out a real danger.'),
      err('At the lower share, since it leaves the better impression', 'Chose the pleasant answer.', 'A wish does not make a model right.'),
    ],
    why: 'The answers of a simulation follow from its inputs. If two studies differ, their inputs do. Comparing them often shows which judgement matters most.',
  },
  {
    stem: 'A family firm asks: “What NPV can we count on with some safety?” The runs of its project have an average of ₹ 18 lakh, and 90% of them reach ₹ 4 lakh or more. Which answer fits?',
    correct: '₹ 4 lakh, since only one run in ten falls below this',
    wrong: [
      err('₹ 18 lakh, since this is the average of all the runs', 'Took the average for a safe figure.', 'Many of the runs lie below their average.', true),
      err('₹ 16.2 lakh, since this is 90% of the average', 'Took 90% of a sum of money.', 'The 90% count runs, not rupees.'),
      err('Nil, since a simulation never supports any figure', 'Gave up.', 'It supports statements about shares of runs.'),
    ],
    why: 'The figure that nine out of ten runs reach is a careful answer. Even then, one case in ten is worse.',
  },
  {
    stem: 'For a new bus depot, sensitivity analysis gives the fuel price a margin of 6%. A simulation shows a loss in only 3% of the runs. A manager says that one of them must be wrong. What is the best reply?',
    correct: 'Both can be right, since a rise of 6% may be very unlikely',
    wrong: [
      err('The simulation is wrong, since a margin of 6% means more losses', 'Read a distance as a chance.', 'The margin does not say how likely the rise is.', true),
      err('The margin is wrong, since the simulation uses many more figures', 'Took more sums for more truth.', 'They answer two different questions.'),
      err('Both are wrong, since the two percentages would have to be equal', 'Compared a distance with a chance.', 'One is a change of price, the other a share of runs.'),
    ],
    why: 'The margin says how far the price may move. The simulation also uses how likely the move is, and lets other factors make up for it.',
  },
  {
    stem: 'A project shows a loss in 15% of the runs. The board asks how to lower this share. The analyst finds that nearly all runs with a loss have a late opening. What is the best step?',
    correct: 'Agree with the builder on a penalty or a firm date of opening',
    wrong: [
      err('Remove the late opening from the model and repeat the runs', 'Changed the picture instead of the project.', 'The opening could still be late.', true),
      err('Repeat the runs with new numbers until fewer losses come up', 'Hunted for a lucky sample.', 'The project stays the same.'),
      err('Lower the discount rate for the runs with a late opening', 'Chose a rate to suit the result.', 'The delay costs money at any fair rate.'),
    ],
    why: 'Runs with a loss show where the danger comes from. The firm can then act on this factor and run the model again with the new contract.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V12.place-of-a-figure-in-the-model', conceptId: 'c2', difficulty: 'easy', cats: PLACES, items: FIGURES, ask: 'How is this figure treated in the simulation?', hints: ['Is it known, uncertain, or does it follow from other figures?'] }),
  factTemplate({ id: 'V12.true-of-setting-up-the-runs', conceptId: 'c1', difficulty: 'easy', about: 'the simulation of a project', ask: 'either', facts: SETTING, hints: ['What goes into the model, and what comes out?'] }),
  match,
  tfTemplate({ id: 'V12.tf-rate-and-risk', conceptId: 'c6', difficulty: 'medium', facts: RATE, hints: ['Where is the risk shown: in the rate or in the spread?'] }),
  sceneTemplate({ id: 'V12.fault-in-the-model', conceptId: 'c5', difficulty: 'complex', scenes: FAULTS, hints: ['Does the model do what would happen in truth?'] }),
  statementsTemplate({ id: 'V12.three-statements-on-the-limits', conceptId: 'c7', difficulty: 'complex', about: 'Monte Carlo simulation of a project', facts: LIMITS, hints: ['What comes from the inputs, and what from the number of runs?'] }),
  sceneTemplate({ id: 'V12.what-the-runs-tell-the-board', conceptId: 'c7', difficulty: 'complex', scenes: READING, hints: ['How often, how badly, and can the firm bear it?'] }),
].map((t) => twoMarks(t as Template));
