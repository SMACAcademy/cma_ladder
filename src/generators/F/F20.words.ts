/** F20 word templates: what a measure says, what changes it, how the measures relate, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

const NPV_FACTS: Fact[] = [
  fact('A project with a positive NPV earns more than the required return on the money tied up in it.', 'A project with a positive NPV earns less than the required return, though it still makes a profit.', 'NPV is what is left after the outlay and the required return on it have been covered.'),
  fact('If NPV is nil, the project earns just the required return.', 'If NPV is nil, the project earns no return at all.', 'Discounting at the required rate has already given the investors that return.'),
  fact('For an outlay now and inflows later, a higher discount rate lowers NPV.', 'For an outlay now and inflows later, a higher discount rate raises NPV.', 'The outlay stays the same, while the later inflows are worth less today.'),
  fact('The profitability index is 1 when NPV is nil.', 'The profitability index is nil when NPV is nil.', 'The inflows are then worth the same as the outlay, and a sum divided by an equal sum gives 1.'),
  fact('An index above 1 always goes with a positive NPV.', 'An index above 1 may go with a negative NPV.', 'Both say that the inflows are worth more today than the outlays.'),
  fact('NPV is a sum of money, so it shows how much value a project adds.', 'NPV is a percentage, so it shows the yearly rate that a project earns.', 'NPV is stated in rupees of today. The IRR is the measure that gives a rate.'),
  fact('Cash that comes after the payback date counts in NPV.', 'Cash that comes after the payback date is left out of NPV.', 'NPV takes in every cash flow of the project’s life.'),
  fact('The NPVs of two separate projects can be added together.', 'The NPVs of two separate projects cannot be added if their lives differ.', 'Each NPV is a sum in rupees of today, so the two are alike.'),
  fact('The discount rate should match the risk of the project.', 'The discount rate should be the rate at which a bank lends to the company.', 'Owners and lenders both supply money, and they ask for a return that fits the risk they run.'),
];

const IRR_FACTS: Fact[] = [
  fact('The IRR is the discount rate at which NPV is nil.', 'The IRR is the discount rate at which NPV is highest.', 'At that rate the inflows are worth just what the project costs.'),
  fact('For a single project with one outlay now and inflows later, NPV and IRR agree on whether to accept it.', 'For a single project with one outlay now and inflows later, NPV and IRR may disagree on whether to accept it.', 'NPV is positive at every rate below the IRR and negative at every rate above it.'),
  fact('The IRR can be worked out before the cost of capital is known.', 'The IRR can be worked out only after the cost of capital is known.', 'Only the cash flows go into the IRR. The cost of capital is needed later, to judge it.'),
  fact('A project whose flows change sign more than once may have more than one IRR.', 'A project has only one IRR, whatever the signs of its cash flows.', 'Each change of sign gives NPV another chance to cross nil.'),
  fact('Ranking projects by IRR treats early inflows as if they could be reinvested at the IRR.', 'Ranking projects by IRR treats early inflows as if they could be reinvested at the cost of capital.', 'NPV is the measure that takes reinvestment at the cost of capital.'),
  fact('Interpolation gives an IRR that is close, but not exact.', 'Interpolation gives the exact IRR, whichever two rates are tried.', 'NPV falls along a curve, and interpolation puts a straight line in its place.'),
  fact('Trial rates that are close together usually give a better estimate of the IRR.', 'Trial rates that are far apart usually give a better estimate of the IRR.', 'Over a short stretch, the curve of NPV is almost a straight line.'),
  fact('With equal yearly inflows, the outlay divided by one inflow gives the annuity factor at the IRR.', 'With equal yearly inflows, one inflow divided by the outlay gives the annuity factor at the IRR.', 'At the IRR, one inflow × the annuity factor equals the outlay.'),
];

const DPB_FACTS: Fact[] = [
  fact('When the discount rate is above nil, discounted payback is longer than plain payback.', 'When the discount rate is above nil, discounted payback is shorter than plain payback.', 'Each discounted inflow is smaller, so more of them are needed to recover the outlay.'),
  fact('Discounted payback leaves out the cash that comes after the outlay is recovered.', 'Discounted payback counts all the cash of a project’s life.', 'The count stops as soon as the outlay has been recovered.'),
  fact('If one outlay is followed only by inflows and NPV is negative, the outlay is never recovered in present values.', 'If one outlay is followed only by inflows and NPV is negative, the discounted payback equals the life of the project.', 'The present values of all the years add up to less than the outlay.'),
  fact('Discounted payback takes account of the time value of money.', 'Discounted payback ignores the time value of money, as plain payback does.', 'Each inflow is brought back to today before it is counted.'),
  fact('The project with the shorter discounted payback may have the lower NPV.', 'The project with the shorter discounted payback always has the higher NPV.', 'Large inflows after the payback date raise NPV and leave the payback unchanged.'),
  fact('A rise in the discount rate makes discounted payback longer, or stops the outlay from being recovered at all.', 'A rise in the discount rate makes discounted payback shorter.', 'Present values fall when the rate rises.'),
  fact('If one outlay is followed only by inflows, a discounted payback within the project’s life means that NPV is not negative.', 'If one outlay is followed only by inflows, a discounted payback within the project’s life may still go with a negative NPV.', 'The outlay is covered already, and later inflows can only add to the present values.'),
  fact('When NPV is exactly nil and the last year brings an inflow, the outlay is recovered only at the end of the project’s life.', 'When NPV is exactly nil and the last year brings an inflow, the outlay is recovered halfway through the project’s life.', 'Every present value, the last one included, is needed to reach the outlay.'),
];

type Say = 'yes' | 'no' | 'same' | 'missing';
const verdict = classifyTemplate<Say>({
  id: 'F20.what-a-figure-says',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    yes: { label: 'Accept the project', means: 'This is right when the inflows are worth more than the outlay at the required rate.' },
    no: { label: 'Reject the project', means: 'This is right when the inflows are worth less than the outlay at the required rate.' },
    same: { label: 'Either choice leaves value unchanged', means: 'This is right when the project earns just the required rate.' },
    missing: { label: 'Nothing yet, as a figure is missing', means: 'This is right when a rate, a present value or an outlay needed for the test is not given.' },
  },
  ask: 'What does this say about the project?',
  hints: ['Compare the value of the inflows with the outlay, or the rate earned with the rate required.'],
  conventions: ['The project stands alone, and money is not short. It has one outlay now and inflows in later years.'],
  items: [
    item('A project has a profitability index of 0.96.', 'no', 'yes', 'The inflows are worth only 96 paise for each rupee put in.'),
    item('A project has a profitability index of 1.04.', 'yes', 'same', 'The inflows are worth ₹ 1.04 for each rupee put in.'),
    item('A project has an IRR of 13%. The cost of capital is 11%.', 'yes', 'no', 'It earns 2 points more than the money costs.'),
    item('A project has an IRR of 13%. The cost of capital is 15%.', 'no', 'yes', 'It earns less than the money costs.'),
    item('A project has an IRR of 17%. The cost of capital has not been worked out.', 'missing', 'yes', 'An IRR has to be compared with a required rate.'),
    item('A project has an NPV of nil at its cost of capital.', 'same', 'no', 'It gives the investors just the return they require.'),
    item('A project has a profitability index of exactly 1.', 'same', 'yes', 'The inflows are worth just what the project costs.'),
    item('The inflows of a project are worth ₹ 6,20,000 today, at the cost of capital. The outlay is ₹ 6,50,000.', 'no', 'yes', 'NPV is −₹ 30,000.'),
    item('The inflows of a project are worth ₹ 4,80,000 today, at the cost of capital. The outlay is still being negotiated.', 'missing', 'yes', 'Without the outlay there is no NPV and no index.'),
    item('A project lasts 6 years. In present values, at the cost of capital, it recovers its outlay in 4 years.', 'yes', 'missing', 'The outlay is covered by year 4, and the inflows of years 5 and 6 are a gain.'),
    item('A project has an IRR of 14%. The cost of capital is 14% as well.', 'same', 'yes', 'NPV is nil at 14%.'),
    item('A project costs ₹ 7,00,000 and brings in ₹ 9,00,000 over its life. Nothing is said of a discount rate.', 'missing', 'yes', 'The gain of ₹ 2,00,000 may be too small for the years of waiting.'),
  ],
});

type Move = 'up' | 'down' | 'none' | 'open';
const change = classifyTemplate<Move>({
  id: 'F20.what-a-change-does-to-npv',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    up: { label: 'NPV rises', means: 'NPV rises when cash is larger or comes sooner, or when the rate falls.' },
    down: { label: 'NPV falls', means: 'NPV falls when cash is smaller or comes later, or when the rate rises.' },
    none: { label: 'NPV stays the same', means: 'NPV stays the same when neither the project’s own cash, nor its timing, nor the rate has changed.' },
    open: { label: 'NPV may rise or fall', means: 'This is right when two changes pull in opposite directions and their size is not known.' },
  },
  ask: 'Nothing else changes. What happens to the net present value of the project?',
  hints: ['Does the change touch the amount of cash, its date, or the discount rate?'],
  conventions: ['The project has one outlay now and inflows in later years.'],
  items: [
    item('The cost of capital goes up from 11% to 13%.', 'down', 'up', 'Every later inflow is worth less today at a higher rate.'),
    item('The company’s cost of capital comes down by one point.', 'up', 'down', 'Every later inflow is worth more today at a lower rate.'),
    item('An inflow expected in year 4 will come in year 5, in the same amount.', 'down', 'none', 'The same sum is worth less today when it comes a year later.'),
    item('A dealer offers a higher price for the equipment at the end of the project.', 'up', 'none', 'The end value is an inflow of the last year.'),
    item('The company changes the depreciation method in its published accounts. Its tax is not affected.', 'none', 'down', 'Depreciation is not a payment. It matters only through tax, and tax has not changed.'),
    item('The supplier agrees to take half the price now and half a year later, at no extra charge.', 'up', 'none', 'The second half costs less in today’s money.'),
    item('It is found that ₹ 2,00,000 spent last year on a market survey was left out of the sheet.', 'none', 'down', 'The money is spent whether the project goes ahead or not.'),
    item('The accountant charges the project with a share of head-office rent that would be paid in any case.', 'none', 'down', 'The company pays no more rent because of the project.'),
    item('The supplier raises the price of the machine before the order is placed.', 'down', 'none', 'The outlay is larger, and it is paid now.'),
    item('The total of the inflows is the same, but more of it will come in the early years.', 'up', 'none', 'Cash that comes sooner is worth more today.'),
    item('The cost of capital goes up, and a new contract raises the yearly inflows.', 'open', 'down', 'A higher rate lowers NPV and larger inflows raise it. The sizes decide.'),
    item('A better machine costs more now and will bring in more cash each year.', 'open', 'up', 'The extra cash has to be weighed against the extra outlay.'),
  ],
});

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);

const PROFILE: Scene[] = [
  {
    stem: 'A project has one outlay now and inflows later. Its NPV is ₹ 52,000 at 8%, ₹ 18,000 at 12% and −₹ 11,000 at 16%. Where does its IRR lie?',
    correct: 'Between 12% and 16%',
    wrong: [wrong('Between 8% and 12%', 'Looked at the interval in which NPV falls the most.', 'NPV is above nil at both of these rates.', true), wrong('Below 8%', 'Went the wrong way from the lowest rate.', 'NPV is highest there and rises further at lower rates.'), wrong('Above 16%', 'Went past the point where NPV is nil.', 'NPV is below nil already at 16%.')],
    why: 'NPV goes from above nil at 12% to below nil at 16%, so it is nil somewhere between.',
  },
  {
    stem: 'A mine needs an outlay now, brings in cash for six years, and needs a large sum in year 7 to restore the land. Its NPV is nil at 7% and again at 24%. The cost of capital is 12%. What should the company do?',
    correct: 'Work out NPV at 12% and go by its sign',
    wrong: [wrong('Accept, as 24% is above the 12% it costs', 'Chose the rate that suits the project.', 'A project with two such rates cannot be judged by either of them.', true), wrong('Reject, as 7% is below the 12% it costs', 'Chose the lower of the two rates.', 'The other rate would say the opposite, so neither can be trusted.'), wrong('Accept, as the average of 15.5% is above 12%', 'Averaged two rates that have no meaning alone.', 'NPV is not nil at the average rate either.')],
    why: 'The flows change sign twice, so there are two IRRs. NPV has a single value at 12%.',
  },
  {
    stem: 'The NPV of a project is ₹ 1,20,000 at a rate of 0% and ₹ 30,000 at 10%. What does the figure of ₹ 1,20,000 stand for?',
    correct: 'All inflows less the outlay, not discounted',
    wrong: [wrong('The outlay that has to be paid now', 'Mistook the surplus for the outlay.', 'NPV is already net of the outlay.', true), wrong('The highest yearly inflow of the project', 'Took a total for one year.', 'NPV adds up the flows of every year.'), wrong('The profit if the inflows are reinvested', 'Brought in reinvestment.', 'At 0%, money earns nothing by waiting.')],
    why: 'At 0% every factor is 1, so the flows are simply added up.',
  },
  {
    stem: 'A project has an IRR of 22%. A manager says: “We shall earn 22% a year on the full outlay until the project ends.” What is the right reading?',
    correct: '22% is earned on the money still tied up in it',
    wrong: [wrong('22% is earned each year on the full outlay', 'Read the rate as one on the first sum.', 'As cash comes back, less money is left in the project.', true), wrong('22% is earned in all, over the whole life', 'Took a yearly rate for a total.', 'The IRR is a rate for each year.'), wrong('22% is earned above the cost of capital', 'Took the rate as a margin.', 'The cost of capital has not been taken off it.')],
    why: 'Each inflow pays the return on what is still in the project and gives back a part of it, as a loan instalment does.',
  },
  {
    stem: 'An analyst is looking for the IRR of a project with one outlay now and inflows later. The first trial, at 12%, gives a positive NPV. What should come next?',
    correct: 'Try a higher rate, so that NPV comes down',
    wrong: [wrong('Try a lower rate, so that NPV comes down', 'Turned the effect of the rate round.', 'A lower rate makes later inflows worth more, so NPV goes up.', true), wrong('Stop here, as a positive NPV gives the IRR', 'Mixed up the two measures.', 'NPV must be nil at the IRR.'), wrong('Take 12%, as it is the required rate', 'Took the trial rate for the result.', 'NPV is not nil at 12%.')],
    why: 'NPV has to fall to nil, and it falls as the rate goes up.',
  },
  {
    stem: 'A project with one outlay now and inflows later has an IRR of 12%. The cost of capital was 11% and has now gone up to 13%. The project has not been started. What follows?',
    correct: 'It would have added value, and now it would not',
    wrong: [wrong('It still adds value, as its IRR is the same', 'Looked at the IRR alone.', 'The IRR has to be compared with a cost that is now higher.', true), wrong('It adds more value, as the rate is higher', 'Took a higher cost of capital for a gain.', 'A higher rate makes the inflows worth less.'), wrong('Its IRR goes up to 14% as well', 'Tied the IRR to the cost of capital.', 'The IRR comes from the flows alone, and they are the same.')],
    why: 'NPV was positive at 11%, below the IRR. At 13%, above it, NPV is negative.',
  },
  {
    stem: 'A project costs ₹ 4,10,000 and brings in ₹ 1,00,000 a year. For its life, the annuity factor is 4.21 at 11% and 3.99 at 13%. Where is the IRR?',
    correct: 'Between 11% and 13%',
    wrong: [wrong('Below 11%', 'Went the wrong way along the table.', 'Factors below 11% are higher than 4.21, and the project needs 4.10.', true), wrong('Above 13%', 'Went too far along the table.', 'Factors above 13% are lower than 3.99.'), wrong('Exactly 4.10%', 'Read the factor as a rate.', '4.10 is the outlay divided by one year’s cash.')],
    why: 'The factor needed is ₹ 4,10,000 ÷ ₹ 1,00,000 = 4.10, which lies between the two.',
  },
  {
    stem: 'Two analysts interpolate the IRR of the same project. One uses 10% and 30% and gets 17.9%. The other uses 16% and 18% and gets 17.1%. Both sums are right. Which figure is better?',
    correct: '17.1%, as the trial rates are close together',
    wrong: [wrong('17.9%, as the trial rates cover a wide range', 'Took a wide range for safety.', 'Over a wide range, the straight line strays further from the curve.', true), wrong('17.5%, as it is the average of both results', 'Averaged a good estimate with a poor one.', 'The error of the first would be carried into the result.'), wrong('Neither, as an IRR cannot be found by trial', 'Rejected the method.', 'Trial and interpolation is the usual way of finding it by hand.')],
    why: 'NPV falls along a curve. A straight line follows it well only over a short stretch.',
  },
  {
    stem: 'At its cost of capital, a project with one outlay now and inflows later has a profitability index of exactly 1. What is its IRR?',
    correct: 'Equal to the cost of capital',
    wrong: [wrong('Exactly 1%, like its index', 'Read the index as a rate.', 'The index is a ratio of present values.', true), wrong('Nil, as it makes no gain', 'Took an NPV of nil for a return of nil.', 'The project does earn the cost of capital.'), wrong('Above the cost of capital', 'Took an index of 1 for a gain.', 'The index would then be above 1.')],
    why: 'An index of 1 means an NPV of nil, and the rate that gives an NPV of nil is the IRR.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A report on one project, with a single outlay now and inflows later, shows a cost of capital of 12%, an IRR of 15% and an NPV of −₹ 8,000. What should the board conclude?',
    correct: 'One figure is wrong, as the two cannot disagree here',
    wrong: [wrong('Accept it, as IRR is a safer guide than NPV', 'Tried to choose between two figures that cannot both be right.', 'With an IRR above 12%, NPV at 12% has to be positive.', true), wrong('Reject it, as NPV is a safer guide than IRR', 'Took a faulty figure on trust.', 'The NPV may be the figure that is wrong.'), wrong('Wait until the cost of capital rises above 15%', 'Read the rule the wrong way.', 'A higher cost of capital makes the project worse.')],
    why: 'For such flows NPV is positive at every rate below the IRR. An error must be found before the board decides.',
  },
  {
    stem: 'A project has a discounted payback of 3.2 years and a positive NPV of ₹ 4,00,000. The company turns down whatever takes more than 3 years. What is the best comment?',
    correct: 'The limit rejects value, as it ignores later cash',
    wrong: [wrong('The limit is right, as the project loses money', 'Took a long payback for a loss.', 'With a positive NPV the project adds value.', true), wrong('The limit is right, as cash after 3 years is worthless', 'Gave later cash no value.', 'It is worth less, but the NPV has allowed for that.'), wrong('The NPV must be wrong, as the payback is too long', 'Expected the two to agree.', 'The payback stops counting once the outlay is recovered.')],
    why: 'The outlay is recovered and ₹ 4,00,000 more comes in today’s money. A cut-off date does not see it.',
  },
  {
    stem: 'The finance team cannot agree on the cost of capital. It lies between 10% and 14%. A project with one outlay now and inflows later has an IRR of 17%. What is the best advice?',
    correct: 'Accept, as NPV is positive across the whole range',
    wrong: [wrong('Wait, as NPV cannot be known without one exact rate', 'Asked for more than the decision needs.', 'The sign of NPV is the same at every rate in the range.', true), wrong('Accept only if the cost turns out to be 10%', 'Used the lowest rate as a condition.', 'At 14%, too, the project earns more than its cost.'), wrong('Reject, as 17% lies outside the range of 10% to 14%', 'Expected the IRR to lie in the range.', 'An IRR above the cost of capital is a good sign.')],
    why: 'All rates from 10% to 14% are below 17%, so NPV is above nil at each of them.',
  },
  {
    stem: 'An analyst discounts the flows of a project at a cost of capital of 12%. Before that, the interest on the loan for the project is taken off each year’s cash. What is wrong?',
    correct: 'The cost of the money has been counted twice',
    wrong: [wrong('Nothing, as interest is paid in cash each year', 'Treated interest like a running cost.', 'The 12% already includes what lenders are paid.', true), wrong('The loan itself should also be taken off the cash', 'Added a further payment to lenders.', 'That would count the outlay a second time.'), wrong('The flows should not be discounted if a loan is used', 'Left out the time value of money.', 'The owners’ money in the project needs a return as well.')],
    why: 'Discounting at the cost of capital charges the project for the money of lenders and owners. Interest is then left out of the flows.',
  },
  {
    stem: 'A director says of a project with an NPV of nil: “It brings us nothing, so it is a waste of money.” What is the best reply?',
    correct: 'It gives investors the full return they require',
    wrong: [wrong('That is right, as its inflows only return the outlay', 'Left out the return in the discount rate.', 'The inflows return the outlay and pay the required return on it.', true), wrong('It will make a loss in the books for every year', 'Mixed up NPV and accounting profit.', 'NPV does not show the profit of single years.'), wrong('It should be judged by the total of its inflows', 'Went back to undiscounted cash.', 'That total does not say whether the waiting is paid for.')],
    why: 'An NPV of nil means a return equal to the cost of capital. The project neither adds to value nor takes from it.',
  },
  {
    stem: 'A quarry has an outlay, then inflows, then a payment to close it. A worksheet finds two IRRs, 6% and 28%. At the cost of capital of 10%, NPV is ₹ 3,00,000. What is the best advice?',
    correct: 'Accept, on the strength of its NPV at 10%',
    wrong: [wrong('Accept, as 28% is well above the cost of 10%', 'Leaned on one of two IRRs.', 'The other one, 6%, would say the opposite.', true), wrong('Reject, as 6% is below the cost of 10%', 'Leaned on one of two IRRs.', 'NPV at 10% is positive, and that settles it.'), wrong('Reject, as a project with two IRRs is not sound', 'Blamed the project for a fault of the measure.', 'Two IRRs come from the change of signs in the flows.')],
    why: 'With two changes of sign, the IRR gives no clear answer. NPV at the cost of capital does.',
  },
  {
    stem: 'A project has an IRR of 21% and a modified IRR of 15%. The cost of capital, at which inflows are reinvested, is 12%. Why is the modified rate lower?',
    correct: 'Early inflows are taken to earn 12% and not 21%',
    wrong: [wrong('The modified rate has the cost of capital taken off', 'Expected a margin over the cost of capital.', '21% less 12% would be 9%. The modified rate is found in another way.', true), wrong('The modified rate leaves out the later inflows', 'Took it for a kind of payback.', 'All inflows are carried to the end of the project.'), wrong('The modified rate is worked out after tax', 'Brought in tax.', 'Both rates use the same cash flows.')],
    why: 'The IRR behaves as if inflows went on earning 21%. The modified rate lets them earn only what the company can really get.',
  },
  {
    stem: 'A project costs ₹ 50,00,000 and has a profitability index of 1.10 at a cost of capital of 13%. A director reads this as “a return of 10% a year, which is below 13%”. What is right?',
    correct: 'The 10% comes on top of 13% a year, once for the whole life',
    wrong: [wrong('The project earns 10% a year, so it should be rejected', 'Read the index as a yearly return.', 'The index compares present values, after the 13% has been earned.', true), wrong('The project earns 23% a year, the sum of the two rates', 'Added the gain to the yearly rate.', 'The 10% is a gain for the whole life and not for each year.'), wrong('The project earns 3% less than it should each year', 'Took one from the other.', 'An index above 1 means that it earns more than 13%.')],
    why: 'NPV is ₹ 5,00,000, or 10% of the outlay, after investors have had 13% a year.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    verdict,
    change,
    matchTemplate({
      id: 'F20.match-terms',
      conceptId: 'c1',
      difficulty: 'easy',
      intro: 'Match each term with what it measures.',
      heads: ['Term', 'What it measures'],
      hints: ['Which of them are sums, which are rates and which are periods?'],
      pairs: [
        ['Net present value', 'Value today of all inflows less all outlays'],
        ['Profitability index', 'Value today of the inflows for each rupee of outlay'],
        ['Internal rate of return', 'The rate at which the inflows are worth just the outlay'],
        ['Discounted payback', 'Time taken to recover the outlay in today’s money'],
        ['Cost of capital', 'The return that the suppliers of money expect'],
        ['Annuity factor', 'Value today of ₹ 1 a year for a number of years'],
        ['Discount factor', 'Value today of a single ₹ 1 received later'],
        ['Modified IRR', 'Yearly growth from the outlay to the sum of the reinvested inflows'],
        ['Terminal value', 'Worth of the inflows on the last day of the project'],
      ],
    }),
    factTemplate({ id: 'F20.true-npv-and-index', conceptId: 'c2', difficulty: 'easy', about: 'net present value', facts: NPV_FACTS, hints: ['NPV is a sum of money, after the outlay and the required return.'] }),
    statementsTemplate({ id: 'F20.three-statements-irr', conceptId: 'c5', difficulty: 'medium', about: 'the internal rate of return', facts: IRR_FACTS, hints: ['At the IRR, NPV is nil. Test each statement against that.'] }),
    sceneTemplate({ id: 'F20.reading-npv-at-many-rates', conceptId: 'c5', difficulty: 'medium', scenes: PROFILE, hints: ['How does NPV move when the rate goes up?'] }),
    sceneTemplate({ id: 'F20.advice-on-a-project', conceptId: 'c5', difficulty: 'complex', scenes: ADVICE, hints: ['What has the measure already allowed for?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F20.tf-discounted-payback', conceptId: 'c6', difficulty: 'easy', facts: DPB_FACTS, hints: ['Think of adding up the present values, year by year.'] }),
];
