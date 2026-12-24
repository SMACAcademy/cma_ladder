/** V05 word templates: how projects are tied, when a ranking holds, 0-1 programmes, dual prices, slips and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V05.shared';

type K = 'free' | 'either' | 'needs' | 'together';
const TIES: Record<K, Category> = {
  free: { label: 'Independent projects', means: 'Each can be taken or left, and neither changes the other.' },
  either: { label: 'Mutually exclusive projects', means: 'Taking one of them rules out the other.' },
  needs: { label: 'A dependent (contingent) project', means: 'One of them is possible only if the other is carried out.' },
  together: { label: 'Projects with a joint effect', means: 'Each can stand alone, but the figures change if both are carried out.' },
};
const CASES: Item<K>[] = [
  item('A dairy can put a cold store in Nashik and a new van fleet into service in Kochi. Neither affects the other.', 'free', 'together', 'Both can be judged by their own figures.'),
  item('A hospital thinks of a solar roof and of new software for its wages office. It can do both, one or none.', 'free', 'together', 'The two have nothing to do with each other.'),
  item('A steel firm plans a water treatment plant and a training centre in another State. The cost and the receipts of each stay the same with or without the other.', 'free', 'needs', 'No figure of one depends on the other.'),
  item('A plot by the highway is large enough for a fuel station or a restaurant, but not for both.', 'either', 'free', 'The plot can be used once.'),
  item('A port can deepen its old basin or dig a new one. The ships would need only one of them.', 'either', 'together', 'The two serve the same purpose, and one is enough.'),
  item('A printer compares two makes of a colour press for the same hall and the same orders.', 'either', 'free', 'It will buy one press, not two.'),
  item('A river can be crossed by a toll bridge or by a tunnel at the same place. The State will license one of them.', 'either', 'together', 'One licence, one crossing.'),
  item('A hotel may add a roof restaurant. This makes sense only if the lift to the roof is built, which would also serve other floors.', 'needs', 'together', 'Without the lift, no guest reaches the restaurant.'),
  item('A software house can write an add-on for a product that it has not yet decided to develop.', 'needs', 'either', 'Without the product there is nothing to add to.'),
  item('A sugar mill can put up a distillery that would run on the molasses of a second mill, if that mill is built.', 'needs', 'together', 'No second mill, no molasses.'),
  item('Two new shops in the same town would each do well. If both open, each will take some buyers from the other.', 'together', 'either', 'Both are possible, but the receipts of both together are lower than the sum.'),
  item('Two pipelines can each be laid alone. If they are laid at the same time, one trench will do for both.', 'together', 'needs', 'Together they cost less than the sum of their outlays.'),
  item('A cinema and a car park next to it would each earn money. With both, each would have more visitors.', 'together', 'needs', 'Each can stand alone, but together they bring in more.'),
];

const RANKING: Fact[] = [
  fact('Ranking by NPV for each rupee of outlay finds the best plan if projects can be split and one budget is short.', 'Ranking by NPV for each rupee of outlay finds the best plan for any number of short budgets.', 'With two short budgets, a project may do well by the first and badly by the second.'),
  fact('With whole projects, the ranking may leave money unused, so sets have to be compared.', 'With whole projects, the ranking always finds the best set.', 'A cheaper mixture of projects may fill the budget better.'),
  fact('The outlay in the index is the outlay in the year in which money is short.', 'The outlay in the index is always the sum of the outlays of all years.', 'The index shows the gain for each rupee of the scarce money, and for no other.'),
  fact('The aim under capital rationing is the highest total NPV that the budgets allow.', 'The aim under capital rationing is to spend the budgets to the last rupee.', 'A set that leaves money unused can still add the most.'),
  fact('An independent project with a negative NPV stays out, even if money is left over.', 'An independent project with a slightly negative NPV should be used to fill up the budget.', 'Unused money can go back to the owners and lose nothing.'),
  fact('Internal rates of return can put projects in a wrong order when money is short.', 'Internal rates of return always put projects in the right order when money is short.', 'The rate says nothing of the size and the length of a project.'),
  fact('If projects can wait, the ranking uses the NPV that is lost by waiting.', 'If projects can wait, the ranking uses the NPV that is earned in the end.', 'Next year most of the NPV is still there. Only the loss through delay is at stake.'),
  fact('Exclusive projects are compared by the best set that each of them allows.', 'Of two exclusive projects, the one with the higher index always goes into the plan.', 'Money that the smaller one leaves free is worth what it earns elsewhere.'),
  fact('An extension goes into a set only together with the project on which it rests.', 'An extension may take the place of the project on which it rests if its index is higher.', 'Without the main project there is nothing to extend.'),
  fact('Hard rationing comes from the market: no more money is on offer to the firm at a price that it could pay.', 'Hard rationing means that the board has set a firm limit and keeps to it.', 'A limit from the board is soft rationing, however strictly it is kept.'),
  fact('Money that is left over and earns the cost of capital adds an NPV of nil.', 'Money that is left over always lowers the NPV of the plan.', 'At the cost of capital, inflows are worth just what was put in.'),
];

const BINARY: Fact[] = [
  fact('In a 0-1 programme each variable says whether a project is taken or not.', 'In a 0-1 programme each variable says which part of a project is taken.', 'Parts belong to a linear programme, in which a variable may lie anywhere from 0 to 1.'),
  fact('With the same budgets, the best 0-1 plan can never beat the best plan with parts of projects.', 'With the same budgets, the best 0-1 plan often beats the best plan with parts of projects.', 'Every set of whole projects is also open to the plan with parts, which has more choices.'),
  fact('Rounding the shares of a linear programme can break a budget or miss the best set.', 'Rounding the shares of a linear programme gives the best set of whole projects.', 'A share of 0.8 rounded up needs money that is not there, and rounded down it wastes some.'),
  fact('The line xA + xB ≤ 1 lets at most one of the two projects in.', 'The line xA + xB ≤ 1 makes sure that one of the two projects is taken.', 'Both variables may be 0. To force one of them, the line has to be an equation.'),
  fact('The line xD ≤ xA lets D in only together with A.', 'The line xD ≤ xA lets A in only together with D.', 'If xA is 0, xD must be 0. If xD is 0, xA is free.'),
  fact('Five projects allow 32 sets, counting the empty one.', 'Five projects allow 25 sets, counting the empty one.', 'Each project is in or out, so there are 2 × 2 × 2 × 2 × 2 sets.'),
  fact('An additional condition can lower the best total NPV or leave it as it is.', 'An additional condition can raise the best total NPV.', 'A condition strikes out sets and never adds one.'),
  fact('Cash that a project brings in during a year of rationing loosens the budget line of that year.', 'Cash that a project brings in during a year of rationing belongs in the aim of the programme only.', 'If the firm may use the cash, it pays for other projects in that year.'),
  fact('In the aim of the programme, each variable is multiplied by the NPV of its project.', 'In the aim of the programme, each variable is multiplied by the outlay of its project.', 'The plan seeks the highest NPV. Outlays belong in the lines of the budgets.'),
  fact('A project that must be done by law has its variable set to 1.', 'A project that must be done by law is left out of the programme with its outlay.', 'Its outlay takes money from the budget, and this has to be seen.'),
];

const PRICES: Fact[] = [
  fact('The dual price of a budget that is not used up is nil.', 'The dual price of a budget is above nil even if some of its money is left over.', 'More of what is left over anyway adds nothing.'),
  fact('The dual price of a budget is the NPV that one more rupee of it would add.', 'The dual price of a budget is the rate of interest that the firm pays on it.', 'It measures what is gained inside the firm, not what a lender asks.'),
  fact('With one budget and divisible projects, the dual price is the NPV for each rupee of the project that is taken in part.', 'With one budget and divisible projects, the dual price is the NPV for each rupee of the best project.', 'The best project is in the plan in full. The next rupee goes to the one that is cut.'),
  fact('A dual price holds only for a limited change of the budget.', 'A dual price holds for any change of the budget, however large.', 'Once a project is complete, the next rupee goes to a weaker one.'),
  fact('If a loan is paid back in a year in which money is not short, a dual price above nil shows that it may cost somewhat more than the cost of capital and still pay.', 'If a loan is paid back in a year in which money is not short, it can pay only if it is cheaper than the cost of capital, even with a dual price above nil.', 'The extra rupee brings its own value and some NPV on top. If the year of repayment is short of money too, the price of that budget has to be earned as well.'),
  fact('Dual prices of a plan with parts of projects can mislead when projects are taken whole.', 'Dual prices of a plan with parts of projects hold just as well when projects are taken whole.', 'Whole projects move the total in steps. A small sum may add nothing, a larger one a lot.'),
  fact('If projects can be split, a new one must bring more NPV than its outlays would earn at the dual prices.', 'If projects can be split, a new one belongs in the plan as soon as its NPV is above nil, whatever the dual prices are.', 'Its money is taken from other projects, which add NPV as well.'),
  fact('If the board lifts the limit until every sound project is paid for, the dual price of the budget falls to nil.', 'If the board lifts the limit until every sound project is paid for, the dual price of the budget is at its highest.', 'With all good projects done, more money finds no use that adds NPV.'),
];

const SLIPS: Scene[] = [
  {
    stem: 'A planner has five whole projects and one budget. The planner ranks them by profitability index, takes them from the top until the next one no longer fits, and stops. ₹ 25 lakh of ₹ 90 lakh is left over. What is wrong?',
    correct: 'Whole projects need a comparison of sets, not a walk down one list',
    wrong: [
      err('Nothing, as the index is made for the time when money is short', 'Left out a condition of the rule.', 'It holds if projects can be split.', true),
      err('The projects should have been ranked by NPV instead of by index', 'Changed the list, but not the method.', 'A list by NPV can miss the best set as well.'),
      err('The planner should have gone over the budget to use up the list', 'Broke the limit.', 'The budget is given.'),
    ],
    why: 'With ₹ 25 lakh left over, another mixture may add more. Four or five projects have few sets, and these can be listed.',
  },
  {
    stem: 'A firm is short of money this year only. Project P costs ₹ 30 lakh now and ₹ 60 lakh next year, and its NPV is ₹ 18 lakh. The planner ranks it with 18 ÷ 90 = 0.2. The other projects are paid for this year in full. What do you say?',
    correct: 'Use 18 ÷ 30 = 0.6, since only the money of this year is scarce',
    wrong: [
      err('Use 0.2, since the project needs ₹ 90 lakh in all', 'Counted money that is not short.', 'Next year’s outlay is in the NPV already.', true),
      err('Use 18 ÷ 60 = 0.3, since the larger outlay decides', 'Picked an outlay by its size.', 'It falls in a year with enough money.'),
      err('Leave P out, since its outlay is spread over two years', 'Dropped a sound project.', 'The spread is an advantage while this year is short.'),
    ],
    why: 'The index should show the gain for each rupee of the scarce money. P is a good user of it.',
  },
  {
    stem: 'A linear programme gives xA = 1, xB = 0.7 and xC = 0.4 for three projects that can only be taken whole. The planner rounds to A and B. What do you say?',
    correct: 'Solve a 0-1 programme, as rounded shares can mislead',
    wrong: [
      err('Correct, as shares above one half are always rounded up', 'Used a rule for figures on a choice of projects.', 'B in full needs more money than the plan gave it.', true),
      err('Take all three, as each of them has a share above nil', 'Took a part for the whole.', 'The money does not reach for that.'),
      err('Take A only, as it is the one project with a share of 1', 'Threw the rest of the money away.', 'Another set may use it, perhaps even one without A.'),
    ],
    why: 'The shares are the answer to another question. With whole projects, the feasible sets have to be compared, by hand or by a solver.',
  },
  {
    stem: 'Money is short this year, and ample next year. Four projects can all wait a year. Two of them would then lose buyers to a rival, the other two would keep all their flows. The planner puts the four in the order of their profitability index and starts the first two. What is the better basis for the order?',
    correct: 'The NPV that is lost by waiting, for each rupee of outlay now',
    wrong: [
      err('The internal rate of return of each project, as it has time in it', 'Took a rate for a measure of delay.', 'It does not show what a year of waiting costs.'),
      err('The length of each project, as long ones should always start first', 'Made up a rule.', 'Length alone says nothing of the loss.'),
      err('The index as before, as waiting does not change the order at all', 'Assumed that all projects lose the same share.', 'That would be so only if every project kept its flows. Two of them lose more, through the rival.', true),
    ],
    why: 'None of the projects is lost, so the full NPV is not at stake. The scarce money should go where the delay would hurt most.',
  },
  {
    stem: 'Projects A and B exclude each other. The planner first picks A, because its NPV is higher (₹ 30 lakh against ₹ 26 lakh), and then fills the rest of the budget. A costs ₹ 80 lakh, B ₹ 50 lakh. What is missing?',
    correct: 'The best set with B: the ₹ 30 lakh that B leaves free may earn more than ₹ 4 lakh',
    wrong: [
      err('Nothing: of two exclusive projects, the one with the higher NPV is always right', 'Used a rule for ample money.', 'While money is short, the smaller outlay has a value of its own.', true),
      err('The index: B has the higher one, and so it is certain to belong in the plan', 'Replaced one short cut by another.', 'It depends on what the money that is left can earn.'),
      err('Both projects: together they add ₹ 56 lakh, which is more than either', 'Took two projects that exclude each other.', 'Only one of them is possible.'),
    ],
    why: 'Compare whole sets: the best one with A, the best one with B, and the best one with neither.',
  },
  {
    stem: 'A plan for divisible projects has a dual price of ₹ 0.30 for its budget. The chairman says: “If we raise the budget from ₹ 2 crore to ₹ 6 crore, NPV will rise by ₹ 1.2 crore.” What is wrong?',
    correct: 'The price falls as soon as the project that is cut is complete',
    wrong: [
      err('Nothing, as 0.30 × ₹ 4 crore is ₹ 1.2 crore', 'Used the price without its range.', 'The next projects on the list earn less for each rupee.', true),
      err('The rise will be higher, as more money finds better projects', 'Turned the order round.', 'The best projects are in the plan already.'),
      err('A dual price speaks of cost and never of net present value', 'Mixed up the price and the outlay.', 'It is stated in NPV for each rupee of the budget.'),
    ],
    why: 'A dual price speaks about the next rupee. For a large step the plan has to be solved again.',
  },
  {
    stem: 'A 0-1 programme for four projects has two budget lines. A manager adds the line xC = 1, “because the minister has promised project C”. NPV of the best plan falls from ₹ 48 lakh to ₹ 41 lakh. What does the difference show?',
    correct: 'What the promise costs the firm in NPV: ₹ 7 lakh',
    wrong: [
      err('The NPV of project C, which must be −₹ 7 lakh', 'Took the difference for the project.', 'C may have an NPV above nil and still push out better ones.', true),
      err('An error, as one more line can never change the best plan', 'Overlooked what a condition does.', 'It strikes out sets, perhaps the best one among them.'),
      err('What the State should pay for project C as a whole', 'Mixed up the loss and the outlay.', 'The firm loses ₹ 7 lakh, and C brings something in as well.'),
    ],
    why: 'Solving the programme with and without a condition gives the price of that condition. This is a useful figure for a talk with the ministry.',
  },
  {
    stem: 'A planner discounts all flows at the cost of capital of 12%. Because money is short, the planner then raises the rate to 20%, until the projects that are left fit the budget. What do you say?',
    correct: 'Keep 12% and choose by total NPV, as 20% favours short projects',
    wrong: [
      err('Well done, as a higher rate is the exact measure of short money', 'Took a rough trick for an exact method.', 'The rate changes the order of projects, by their length and not by their need of money.', true),
      err('Lower the rate below 12%, as money that is short must be saved', 'Moved the rate the other way.', 'The rate stands for what investors could earn elsewhere.'),
      err('Drop net present value, as no rate is right while money is short', 'Gave up a sound measure.', 'NPV still says what each project adds.'),
    ],
    why: 'The limit on money belongs in the budget lines. The rate should show the return that investors ask for.',
  },
  {
    stem: 'Project D would bring in ₹ 40 lakh of cash in a year, just when the second budget is short. The firm may use this cash. The planner’s line for that year shows only the outlays of the other projects. What is the effect?',
    correct: 'The plan looks tighter than it is, and D is valued too low',
    wrong: [
      err('None, as the cash of D is already in its net present value', 'Overlooked the second task of the cash.', 'It also pays for other projects in a year of short money.', true),
      err('The plan breaks the second budget, as D needs money then', 'Turned the flow round.', 'D brings cash in at that time.'),
      err('D is valued too high, as its cash should be left out of its NPV', 'Struck out a real flow.', 'The cash belongs in the NPV and in the budget line.'),
    ],
    why: 'With a term of −40xD in the line of the second year, the plan can hold projects that it could not pay for otherwise.',
  },
  {
    stem: 'Two projects, X and Y, use the same access road for ₹ 20 lakh. The planner’s table shows both with the full road in their outlays. The best set holds both. What should be put right?',
    correct: 'List X and Y together as a third choice, with the road counted once',
    wrong: [
      err('Leave it, as each project must be able to stand on its own feet', 'Used a rule for one project on a pair.', 'If both are done, one road is built.', true),
      err('Put the road into X alone, as it is the first in the table', 'Gave the cost to one of them by chance.', 'Then Y looks too good if it is done alone.'),
      err('Leave the road out of both, as it is a common cost', 'Dropped a real outlay.', 'Someone has to pay for the road.'),
    ],
    why: 'Three choices exclude each other: X alone, Y alone, X and Y together. The pair has an outlay lower by ₹ 20 lakh and an NPV higher by the same sum.',
  },
  {
    stem: 'A planner finds that set {A, C} adds ₹ 34 lakh and set {B, D} adds ₹ 33 lakh. {A, C} uses the whole budget. {B, D} leaves ₹ 30 lakh unused. The estimates are rough. The planner reports: “{A, C}, no doubt about it.” What is missing?',
    correct: 'That {B, D} is nearly as good and keeps ₹ 30 lakh in hand',
    wrong: [
      err('Nothing, as the higher total decides in every case', 'Took rough figures for exact ones.', 'A difference of ₹ 1 lakh lies well within the error of the estimates.', true),
      err('That {A, C} is wrong, as a budget should never be used up', 'Made up a rule.', 'A budget may be used in full.'),
      err('That all four projects should be taken, as each adds NPV', 'Overlooked the limit.', 'The money does not reach for four.'),
    ],
    why: 'When two sets lie so close together, other points may decide: risk, money in hand, or a chance that comes up later in the year.',
  },
  {
    stem: 'A planner works with the outlays of three years as three budgets, and money that is not spent can be kept. The three lines of the programme each say “outlays of the year ≤ new money of the year”. What is missing?',
    correct: 'A variable for the money that is carried from one year into the next',
    wrong: [
      err('Nothing, as each year has a line of its own', 'Overlooked the link between the years.', 'Money kept from the first year loosens the second.', true),
      err('One line for the sum of all three years in place of the three', 'Let later money pay for earlier outlays.', 'Money of year 3 is not there in year 1.'),
      err('A higher rate of discount for the money of the later years', 'Looked at the aim, not at the lines.', 'The NPVs already hold the time of the flows.'),
    ],
    why: 'With s for what is left over, the first line becomes “outlays + s = money of year 1”, and s is added to the money of year 2, with interest if it earns some.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A family firm keeps investment to ₹ 5 crore a year. Each year it turns down projects that would add about ₹ 80 lakh of NPV. Banks would lend at 11%, and its cost of capital is 13%. The founder says: “We do not like debt.” What should the adviser say?',
    correct: 'The limit is a choice. Show its price, ₹ 80 lakh a year, and let the family decide',
    wrong: [
      err('The limit must go at once, since a sound project may never be turned down', 'Took the decision from the owners.', 'They may have good reasons, such as control or sleep. They should know the price.', true),
      err('The limit is right, since a firm should invest only what it earns itself', 'Turned a taste into a rule.', 'Outside money can add value.'),
      err('The limit is hard rationing, so nothing can be done about it', 'Mixed up the two kinds.', 'The market would lend. The family does not want it.'),
    ],
    why: 'This is soft rationing. The value of the projects turned down is its yearly price.',
  },
  {
    stem: 'The best set of whole projects uses ₹ 88 lakh of a budget of ₹ 100 lakh. With ₹ 3 lakh more, a set could be chosen that adds ₹ 9 lakh of extra NPV. What do you suggest?',
    correct: 'Ask the board for ₹ 3 lakh more, or look for a way to cut or delay an outlay',
    wrong: [
      err('Keep the plan, since a dual price of nil shows that more money is of no use', 'Used a price that does not fit whole projects.', 'The step of ₹ 3 lakh opens a better set.', true),
      err('Keep the plan, since the unused ₹ 12 lakh shows that there is money enough', 'Took unused money for ample money.', 'It is left over because no better set fits.'),
      err('Add a small project for ₹ 12 lakh, so that the budget is used up', 'Made it an aim to spend.', 'Only NPV counts, and no such project is in sight.'),
    ],
    why: 'With whole projects, small changes of a limit can matter a lot. A sheet that also shows the sets just above the budget is more useful than one that stops at it.',
  },
  {
    stem: 'A hospital group has one budget. Set 1 adds ₹ 62 lakh and holds a scanner and a parking deck. Set 2 adds ₹ 58 lakh and holds an operating theatre and a laboratory. The fire officer demands a new alarm system within six months. It costs ₹ 25 lakh and is in neither set. What comes first?',
    correct: 'Take ₹ 25 lakh off the budget for the alarm, and choose the sets anew',
    wrong: [
      err('Take set 1, since it adds the most, and see to the alarm next year', 'Put a duty behind a wish.', 'The hospital has six months.', true),
      err('Compare the NPV of the alarm with the other projects, as for any project', 'Asked whether a duty pays.', 'It has no inflow, but it is not open to choice.'),
      err('Take set 2, since a theatre and a laboratory serve patients better', 'Changed the aim without a word.', 'That may be a good point for the board, but it leaves the alarm open.'),
    ],
    why: 'A duty is a condition of the programme. What is left of the budget may lead to quite another set.',
  },
  {
    stem: 'Projects M and N are left for the last ₹ 40 lakh of this year’s budget. M adds ₹ 12 lakh and can wait: next year it would still be worth ₹ 11 lakh in money of today. N adds ₹ 7 lakh, and the offer ends this month. Next year money is ample. What do you advise?',
    correct: 'N now and M next year: together ₹ 18 lakh, against ₹ 12 lakh for M now',
    wrong: [
      err('M now, since ₹ 12 lakh is more than ₹ 7 lakh', 'Compared the projects as if both were now or never.', 'M is not lost by waiting. N is.', true),
      err('M now, since a rupee today is worth more than a rupee in a year', 'Used a true sentence out of place.', 'Waiting costs M only ₹ 1 lakh.'),
      err('Neither now, since both can be judged better next year', 'Overlooked that N cannot wait.', 'The offer ends this month.'),
    ],
    why: 'What counts is the loss through delay: ₹ 1 lakh for M, ₹ 7 lakh for N.',
  },
  {
    stem: 'A plan for divisible projects gives a dual price of ₹ 0.25 for this year’s budget. Next year money is ample. The cost of capital is 12%. A lender offers a small loan for a year at 24%. The finance head says: “Twice our cost of capital, out of the question.” What do you say?',
    correct: 'Take it: a rupee now is worth ₹ 1.40 in a year, and only ₹ 1.24 is paid back',
    wrong: [
      err('Refuse it: no loan may cost more than the cost of capital of the firm', 'Used a rule for ample money.', 'While money is short, an extra rupee brings more than its cost.', true),
      err('Refuse it: 24% is just below the dual price of 25%, and this is too close', 'Compared a rate with a gain that comes on top of the cost of capital.', 'The limit is 1.25 × 1.12 − 1 = 40%.'),
      err('Take it, in any amount: each rupee borrowed brings a gain of ₹ 0.16', 'Used the price without its range.', 'After the next project is complete, the gain falls.'),
    ],
    why: '1.25 × 1.12 = 1.40. The loan is dear, but the projects that wait for money are worth more. The sum should not go beyond the project that is cut.',
  },
  {
    stem: 'The best set for a small firm holds one project that takes 85% of the budget. The second-best set has four small projects in four trades and adds ₹ 2 lakh less, on a total of about ₹ 50 lakh. Which point belongs in the advice?',
    correct: 'The second set spreads the risk, which may be worth ₹ 2 lakh to the owner',
    wrong: [
      err('None: the programme has given the best set, and advice adds nothing to it', 'Took a programme for a decision.', 'It knows only what was put into it.', true),
      err('The first set must be dropped, as one large project is always too much of a risk', 'Made a rule out of a worry.', 'It may be a safe project.'),
      err('Both sets should be done, as together they add about ₹ 98 lakh', 'Overlooked the budget.', 'There is money for one set.'),
    ],
    why: 'NPV at one rate does not show how much hangs on a single project. For an owner whose wealth lies in the firm, this counts.',
  },
  {
    stem: 'Two divisions share a budget. The head of division P has overstated the inflows of all P projects in the past three years, by about a fifth. The set with the highest NPV on paper holds only P projects. What should head office do?',
    correct: 'Correct the P estimates by the known record and choose the set again',
    wrong: [
      err('Take the set, since the method rests on NPV and nothing else', 'Trusted figures that are known to be wrong.', 'The best method cannot mend its inputs.', true),
      err('Refuse all P projects, to teach the division a lesson', 'Mixed up a choice of projects and a penalty.', 'Some of them may be the best even after a cut.'),
      err('Give half of the budget to each division, so that it is fair', 'Dropped the aim of the firm.', 'Fair shares can leave good projects without money.'),
    ],
    why: 'When money is short, managers have a reason to paint their projects bright. A check of past estimates against results is part of the system.',
  },
  {
    stem: 'A firm sits on a budget of ₹ 60 lakh for this year. Its best set today adds ₹ 15 lakh. The sales head knows of a contract that may come up in autumn. It would need ₹ 40 lakh and could add ₹ 14 lakh. All projects of today can also be done in part. What should the plan do?',
    correct: 'Ask what the ₹ 40 lakh would push out of today’s set, and how likely the contract is',
    wrong: [
      err('Spend all ₹ 60 lakh now, since a project that is not certain has no NPV', 'Set the worth of a chance at nil.', 'A likely contract with ₹ 14 lakh for ₹ 40 lakh is worth something.', true),
      err('Keep ₹ 40 lakh back in any case, since 14 is nearly as much as 15', 'Compared totals for different sums of money.', 'The last ₹ 40 lakh of today’s set earn only a part of the ₹ 15 lakh.'),
      err('Spend nothing now, since the autumn will show what is best', 'Gave up sure gains for a chance.', '₹ 20 lakh can go into the best project of today in any case.'),
    ],
    why: 'The contract competes with the weakest projects of today’s set, not with the best. Its chance has to be weighed against what they add.',
  },
  {
    stem: 'A State company must choose three of eight road schemes. The minister wants the 0-1 programme to hold “one scheme in each of three regions”. The engineers say that this costs ₹ 90 lakh of NPV. How should the report treat the wish?',
    correct: 'Solve with and without the wish, and report its cost of ₹ 90 lakh',
    wrong: [
      err('Leave the wish out, since a programme may hold only budgets', 'Took a programme for a purely financial tool.', 'Conditions of policy can be written as lines.'),
      err('Put the wish in, and do not mention that it has a cost', 'Hid a price from those who decide.', 'The board should see what it pays.', true),
      err('Raise the NPV of the schemes in weak regions until they win', 'Bent the estimates.', 'The reader would no longer see what is an estimate and what is policy.'),
    ],
    why: 'A programme can show what a condition costs. Whether it is worth it is a matter for those who answer for it.',
  },
  {
    stem: 'A firm can lease a machine instead of buying it. The lease has an NPV ₹ 3 lakh lower than the purchase, but it needs ₹ 50 lakh less this year, when the dual price of the budget is ₹ 0.20. Next year there is money enough. What follows?',
    correct: 'Lease: the ₹ 50 lakh set free can add about ₹ 10 lakh elsewhere',
    wrong: [
      err('Buy: the purchase has the higher NPV, and that settles it', 'Overlooked what the money can do elsewhere.', 'While money is short, each rupee that is set free has a value.', true),
      err('Buy: a lease is a debt and does not help while money is short', 'Mixed up the balance sheet and the budget.', 'The budget counts what is paid this year.'),
      err('Lease: a lease is always better when the budget is short', 'Made a rule out of one case.', 'At a dual price of ₹ 0.05, buying would win.'),
    ],
    why: '50 × 0.20 = 10. The price holds as long as the project that is cut can take the money, so this has to be checked.',
  },
  {
    stem: 'An airport has listed 14 whole projects and three yearly budgets. The planner wants to try all sets by hand. What is the sensible way?',
    correct: 'Write a 0-1 programme for a solver, as there are 16,384 sets',
    wrong: [
      err('Drop ten projects by index first, and try the 16 sets that are left', 'Threw projects out by a rule that does not hold here.', 'With three budgets, a project with a low index may belong in the best set.', true),
      err('Treat the projects as divisible, and round the shares afterwards', 'Changed the question.', 'Rounded shares may break a budget or miss the best set.'),
      err('Use one budget for the three years, as this cuts the work', 'Dropped conditions to save time.', 'A plan could then need money before it is there.'),
    ],
    why: '2 multiplied by itself 14 times is 16,384. Setting up the programme is the task of the planner. The search is the task of the machine.',
  },
  {
    stem: 'After the choice of the best set, the contractor of project A asks for ₹ 5 lakh more. The NPV of A falls from ₹ 21 lakh to ₹ 16 lakh, which is still well above nil. The budget was used up. What has to be done?',
    correct: 'Choose again: this set is now over the budget, and another may win',
    wrong: [
      err('Go on: the NPV of A is still above nil, so the project stays sound', 'Tested the project and not the plan.', 'The money for the extra ₹ 5 lakh is not there.', true),
      err('Drop A: a project whose cost rises has no place in a plan', 'Threw a project out in anger.', 'A may still be in the best set, with a different partner.'),
      err('Go on: the budget was fixed before the cost of A had changed', 'Took the date of the plan for a source of money.', 'The limit still holds.'),
    ],
    why: 'Under rationing, each change of one project touches all others. The sheet with the feasible sets should be kept, so that it can be used again.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V05.how-projects-are-tied', conceptId: 'c2', difficulty: 'easy', cats: TIES, items: CASES, ask: 'What are these two projects?', hints: ['Can both be carried out?', 'Does one change the figures of the other, or even make it possible?'] }),
  matchTemplate({
    id: 'V05.match-rationing-terms',
    conceptId: 'c1',
    difficulty: 'easy',
    intro: 'Match each term with its meaning.',
    heads: ['Term', 'Meaning'],
    pairs: [
      ['Soft capital rationing', 'Spending limit that the board has set for itself'],
      ['Hard capital rationing', 'Lack of money because the market will not supply more'],
      ['Divisible project', 'Can be taken up in part, with the same part of its NPV'],
      ['Indivisible project', 'Is carried out as a whole or not at all'],
      ['Mutually exclusive projects', 'Taking one of them rules the other out'],
      ['Contingent project', 'Is possible only if another one is carried out'],
      ['Dual price of a budget', 'NPV that one more rupee of the limit would add'],
      ['Feasible set', 'Group of projects that keeps every budget and condition'],
      ['0-1 variable', 'States whether a project is in the plan or not'],
      ['Postponable project', 'Can start a year later and keep most of its NPV'],
    ],
    hints: ['Is it about the limit, the project or the method?'],
  }),
  factTemplate({ id: 'V05.true-of-the-ranking', conceptId: 'c1', difficulty: 'easy', about: 'choosing projects when money is short', ask: 'either', facts: RANKING, hints: ['Can projects be split? How many budgets are short?'] }),
  statementsTemplate({ id: 'V05.three-statements-on-0-1-programmes', conceptId: 'c5', difficulty: 'medium', about: 'programmes for the choice of projects', facts: BINARY, hints: ['Try the values 0 and 1 in each line.'] }),
  tfTemplate({ id: 'V05.tf-dual-price', conceptId: 'c7', difficulty: 'medium', facts: PRICES, hints: ['Where would the next rupee go?'] }),
  sceneTemplate({ id: 'V05.what-went-wrong-in-the-choice', conceptId: 'c6', difficulty: 'medium', scenes: SLIPS, hints: ['Which condition of the method is not met here?'] }),
  sceneTemplate({ id: 'V05.advice-when-money-is-short', conceptId: 'c1', difficulty: 'complex', scenes: ADVICE, hints: ['What is gained and what is lost, compared with the best plan without this step?'] }),
].map((t) => twoMarks(t as Template));
