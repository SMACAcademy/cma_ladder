/** F18 word templates: kinds of decision, the steps, which flows belong to a project, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);

// ---------------------------------------------------------------- c1 and c2: decisions and steps

type Kind = 'single' | 'oneOf' | 'ration' | 'daily';
const kinds = classifyTemplate<Kind>({
  id: 'F18.kind-of-decision',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    single: { label: 'Accept or reject one project', means: 'This fits a project that is judged alone, against the required return.' },
    oneOf: { label: 'Choose one of several rivals', means: 'This fits projects that do the same job, so that taking one shuts out the others.' },
    ration: { label: 'Share out a limited budget', means: 'This fits several sound projects that compete for too little money.' },
    daily: { label: 'Not a capital budgeting decision', means: 'This fits spending whose benefit is used up within a year or so.' },
  },
  ask: 'What kind of decision is this?',
  hints: ['Does the money bring benefits for years? If so, is there a rival, or a limit on money?'],
  items: [
    item('A bus company studies one new route. It has the money, and the route would affect no other plan.', 'single', 'oneOf', 'There is no rival and no shortage of money. The route has to earn the required return.'),
    item('A hospital may put solar panels on its roof. It has enough money, and there is only one design.', 'single', 'ration', 'The panels stand or fall on their own figures.'),
    item('A publisher thinks about opening a branch in Mysuru. No other plan depends on it, and funds are ample.', 'single', 'daily', 'A branch brings cash for years and is judged by itself.'),
    item('One plot of land can hold either a warehouse or a car park.', 'oneOf', 'ration', 'The land can be used only once, so one use shuts out the other.'),
    item('A mill needs one boiler. It has offers for a gas boiler and for an electric one.', 'oneOf', 'single', 'Both do the same job, and only one is needed.'),
    item('An old lift can be repaired for ₹ 6,00,000 or replaced for ₹ 20,00,000.', 'oneOf', 'daily', 'Repair and replacement are two answers to the same need.'),
    item('Six projects each earn more than their cost of capital. Together they need ₹ 9 crore, and the board allows ₹ 5 crore.', 'ration', 'oneOf', 'All six would add value, but the money covers only some of them.'),
    item('Head office has set a ceiling on this year’s capital spending. Sound proposals add up to twice that sum.', 'ration', 'single', 'The ceiling forces a choice between proposals that are all worth having.'),
    item('A bakery decides how much flour to order for next week.', 'daily', 'ration', 'The flour is used within days. It is a stock decision.'),
    item('A shop decides whether to give a customer 30 or 45 days to pay.', 'daily', 'single', 'This is about working capital, and the cash comes back within weeks.'),
    item('A factory manager plans the overtime for a busy month.', 'daily', 'oneOf', 'The cost and the benefit both fall within the month.'),
    item('A bank will lend no more this year. A company has five separate projects with positive NPV and cannot pay for them all.', 'ration', 'single', 'The shortage of money, and not the projects, sets the limit.'),
  ],
});

type Step = 'find' | 'judge' | 'choose' | 'act';
const steps = classifyTemplate<Step>({
  id: 'F18.which-step',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    find: { label: 'Generation of proposals', means: 'Generation is the search for ideas that may be worth money.' },
    judge: { label: 'Evaluation', means: 'Evaluation is the forecast of cash flows and the test against a criterion, such as NPV.' },
    choose: { label: 'Selection', means: 'Selection is the decision by those with the power to approve.' },
    act: { label: 'Execution and follow-up', means: 'Execution and follow-up come after approval: spending, control and comparison with the plan.' },
  },
  ask: 'Which step of capital budgeting is this?',
  hints: ['The order is: ideas, figures, approval, action.'],
  items: [
    item('Shop-floor staff are asked for ideas that would save power.', 'find', 'judge', 'New ideas are being collected. No figures have been tested yet.'),
    item('The sales team reports a demand for smaller packs, which would need a new machine.', 'find', 'choose', 'A need has been noticed. It is the start of a proposal.'),
    item('Research staff list three processes that might replace an old one.', 'find', 'judge', 'The list says what might be done, and not yet what it is worth.'),
    item('An analyst forecasts the yearly cash of a new plant, after tax.', 'judge', 'find', 'Costs and benefits are turned into cash flows, so that they can be tested.'),
    item('The finance team works out the NPV of a proposal at 13%.', 'judge', 'choose', 'The proposal is being tested against the required return. Nobody has approved it yet.'),
    item('A forecast is redone with lower sales, to see whether NPV stays above nil.', 'judge', 'act', 'The figures are still being tested before any money is spent.'),
    item('The board approves two of the five proposals before it.', 'choose', 'judge', 'The tests are done, and those with the power to decide have decided.'),
    item('A plant manager may approve up to ₹ 5,00,000. Larger proposals go to the managing director, who signs one of them.', 'choose', 'act', 'Approval is given at the level that the size of the outlay requires.'),
    item('Money is released stage by stage as the building goes up.', 'act', 'choose', 'The project has been approved and is being carried out.'),
    item('A year after a plant opens, its cash flows are compared with the forecast.', 'act', 'judge', 'Looking back at an approved project shows errors and improves later forecasts.'),
    item('The controller stops a payment that goes beyond the sum approved for a project.', 'act', 'choose', 'Spending is held to what was approved.'),
  ],
});

const FEATURES: Fact[] = [
  fact('A capital budgeting decision commits money now for benefits that come over several years.', 'A capital budgeting decision commits money for benefits that are used up within the year.', 'The years between paying and earning are what make such a decision risky.'),
  fact('A capital project is hard to reverse once the money has been spent.', 'A capital project is easy to reverse, as its assets can be sold at cost.', 'Special equipment often sells for much less than it cost.'),
  fact('Replacing a worn-out machine is a capital budgeting decision.', 'Replacing a worn-out machine is a revenue matter and not a capital budgeting decision.', 'The new machine takes an outlay now and serves for years.'),
  fact('A saving in running costs can justify a capital project.', 'Only a rise in sales can justify a capital project.', 'Cash that is no longer paid out is worth as much as cash that comes in.'),
  fact('A large research programme can be a capital budgeting decision.', 'A research programme is never a capital budgeting decision, as it buys no machine.', 'What matters is money spent now for benefits over later years.'),
  fact('An expansion often needs more working capital as well as new equipment.', 'An expansion needs new equipment, but its working capital stays the same.', 'Higher output usually means more stock and more money owed by customers.'),
  fact('Independent projects can all be accepted if each adds value and money is not short.', 'Only one of several independent projects can be accepted, even if money is not short.', 'Taking one independent project does not touch the cash flows of another.'),
  fact('Underinvestment can cost a company its market, even though no money is lost at the time.', 'Underinvestment is always safe, as no money is spent.', 'Rivals with newer plant can sell better goods at lower prices.'),
  fact('Comparing results with the forecast after completion is part of capital budgeting.', 'Capital budgeting ends on the day that a project is approved.', 'The comparison shows errors in the forecast, and helps the next one.'),
];

const STEP_FACTS: Fact[] = [
  fact('A proposal is turned into cash flows before it is approved.', 'A proposal is approved before its cash flows are worked out.', 'Those who approve need the figures in order to decide.'),
  fact('Ideas for projects can come from any level of a company.', 'Ideas for projects can come only from the finance department.', 'People on the shop floor and in sales often see a need first.'),
  fact('Large outlays are usually approved at a higher level than small ones.', 'All outlays, large or small, are usually approved by the board itself.', 'Limits of approval keep the time of the board for the decisions that matter most.'),
  fact('The people who forecast a project’s cash flows should state what they have assumed.', 'The people who forecast a project’s cash flows should hide their assumptions, to look sure.', 'A forecast can be tested only if its assumptions are known.'),
  fact('Approval of a project does not give freedom to spend more than the sum approved.', 'Approval of a project gives freedom to spend whatever the work turns out to need.', 'If costs run over, the case has to go back to those who approved it.'),
  fact('Follow-up compares the results of a project with its forecast.', 'Follow-up compares one proposal with another before approval.', 'It comes after the money has been spent, and it helps later forecasts.'),
  fact('A project may be stopped during execution if finishing it would destroy value.', 'A project that has been started has to be finished, whatever the later figures show.', 'Only the flows still to come count. If the inflows ahead are worth less than the cost ahead, stopping is better.'),
  fact('The criterion for judging proposals should lead to a higher value of the company.', 'The criterion for judging proposals should favour the ones with the largest outlay.', 'A large outlay is not a merit. What counts is what the project adds to the owners’ wealth.'),
];

// ---------------------------------------------------------------- c3: which flows belong

type Flow = 'for' | 'against' | 'spent' | 'same';
const flows = classifyTemplate<Flow>({
  id: 'F18.does-it-count',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    for: { label: 'It counts in favour of the project', means: 'This fits cash that comes in, or is saved, only if the project goes ahead.' },
    against: { label: 'It counts against the project', means: 'This fits cash that goes out, or is given up, only if the project goes ahead.' },
    spent: { label: 'Leave it out: it is a sunk cost', means: 'This fits money that has been spent already, whatever is decided now.' },
    same: { label: 'Leave it out: it is not caused by the project', means: 'This fits a later payment, or a book entry, that the project does not change.' },
  },
  ask: 'The company is deciding on a project now. How should this item be treated in its cash flows?',
  hints: ['Compare two worlds, one with the project and one without. Does the cash differ?'],
  conventions: ['Ignore tax.'],
  items: [
    item('A survey was made last month for ₹ 80,000, to see if the project was worth studying.', 'spent', 'against', 'The money has gone, whether the project is accepted or not.'),
    item('Two years ago, ₹ 4,00,000 was paid for a design that only this project could use. It cannot be sold.', 'spent', 'against', 'No choice made today can bring the money back.'),
    item('The company has paid a consultant’s bill for testing the soil at the site.', 'spent', 'same', 'The bill is paid, and rejecting the project would not undo it.'),
    item('The project will use a hall of the company that is now let to a neighbour for ₹ 30,000 a month.', 'against', 'same', 'The rent is lost if the project goes ahead. It is an opportunity cost.'),
    item('The new product will take some customers away from an older product of the same company.', 'against', 'same', 'The lost contribution of the older product is a result of the project.'),
    item('The project needs ₹ 2,50,000 of extra stock from the first day.', 'against', 'for', 'The money is tied up in stock until the project ends.'),
    item('The new café will bring more visitors to the company’s bookshop next door.', 'for', 'same', 'The bookshop’s extra contribution comes only if the café opens.'),
    item('The new machine will save ₹ 1,20,000 a year in power.', 'for', 'same', 'A payment avoided is as good as a receipt.'),
    item('The stock that the project needs will be sold off when it ends.', 'for', 'against', 'Working capital comes back as cash in the last year.'),
    item('Accounts will charge the project with ₹ 90,000 a year as its share of the managing director’s salary, which will not change.', 'same', 'against', 'The salary is the same with or without the project. Only its sharing in the books changes.'),
    item('Depreciation of ₹ 1,50,000 a year on the new machine will be entered in the books.', 'same', 'against', 'Depreciation is an entry and not a payment. With no tax, it changes no cash.'),
    item('The company will pay ₹ 60,000 to renew its trade licence next month, whatever is decided.', 'same', 'against', 'The payment lies ahead, but it is made in either case.'),
    item('The project will use an idle machine. It has no other use, and scrap dealers offer ₹ 75,000 for it today.', 'against', 'spent', 'Using the machine means giving up the ₹ 75,000.'),
  ],
});

const CASH_FACTS: Fact[] = [
  fact('Interest on the loan for a project is left out of its cash flows when they are discounted at the cost of capital.', 'Interest on the loan for a project is taken off its cash flows before they are discounted at the cost of capital.', 'The discount rate already charges for the money of lenders and owners.'),
  fact('Depreciation matters to a project’s cash only through the tax it saves.', 'Depreciation is a cash cost of a project, like wages.', 'Depreciation is an entry in the books. The cash went out when the asset was bought.'),
  fact('A credit sale raises profit before it raises cash.', 'A credit sale raises profit and cash on the same day.', 'Profit counts a sale when it is made. Cash waits until the customer pays.'),
  fact('The full cost of a machine is a cash outflow at the start, though profit bears it over the years.', 'The cost of a machine is a cash outflow of each year, in step with its depreciation.', 'The supplier is paid when the machine is bought. Depreciation only spreads that cost in the books.'),
  fact('Interest after tax is added back when a project’s cash is worked out from its net profit.', 'Interest after tax is taken off again when a project’s cash is worked out from its net profit.', 'Net profit is struck after interest, and the cash flows of a project should not bear it.'),
  fact('If tax rates and total depreciation stay the same, charging more depreciation early raises NPV.', 'If tax rates and total depreciation stay the same, the timing of depreciation makes no difference to NPV.', 'The tax saving is the same in all, but part of it comes sooner. This holds when the company has enough taxable profit.'),
  fact('Tax is a cash outflow of the project, so its flows are taken after tax.', 'Tax depends on the whole company, so it is left out of a project’s flows.', 'The company’s tax bill changes because of the project, and that change belongs to the project.'),
  fact('A project can show a book loss in a year and still bring in cash that year.', 'A project that shows a book loss in a year must have paid out more cash than it took in.', 'Depreciation lowers profit without taking cash.'),
];

const END_FACTS: Fact[] = [
  fact('Working capital released at the end of a project is an inflow of its last year.', 'Working capital released at the end of a project is income, and is taxed in full.', 'It is the company’s own money coming back. Only a gain or a loss on it would affect tax.'),
  fact('A sale at more than tax book value brings a gain, if the asset was the only one in its block.', 'A sale at more than tax book value brings a loss, if the asset was the only one in its block.', 'The block has been written off by more than the asset really lost in value, so tax falls due on the difference.'),
  fact('If the only asset of a block is sold for its tax book value, the sale causes no tax.', 'If the only asset of a block is sold for its tax book value, tax is due on the whole price.', 'Only the difference between the price and the tax book value can be a gain or a loss.'),
  fact('The cost of clearing a site at the end belongs in the project’s last flows.', 'The cost of clearing a site at the end is left out, as the project is over by then.', 'The payment falls due only because the project was taken up.'),
  fact('Working capital that is fully recovered still costs the project something.', 'Working capital that is fully recovered costs the project nothing.', 'The money comes back years later, when it is worth less than on the day it was put in.'),
  fact('If other assets stay in the block, the sale price of one asset is taken off the block’s value.', 'If other assets stay in the block, a sale brings a taxable gain or loss at once.', 'A gain or loss on depreciable assets arises only when the block is empty or the price is more than its whole value.'),
  fact('The end value of a machine is an estimate made when the project is judged.', 'The end value of a machine is left out when the project is judged, as it is not known yet.', 'All later flows are estimates. The end value is one of them.'),
  fact('A bad debt at the end makes the working capital recovered smaller than the sum put in.', 'A bad debt at the end makes no difference to the working capital recovered.', 'Money that customers never pay cannot come back to the company.'),
];

// ---------------------------------------------------------------- scenes

const FLOW_SCENES: Scene[] = [
  {
    stem: 'A company paid ₹ 30,00,000 for a plot five years ago. It could sell the plot for ₹ 80,00,000 now, or build a workshop on it. What should the workshop project be charged for the land?',
    correct: '₹ 80,00,000, as that sale is given up',
    wrong: [wrong('₹ 30,00,000, as that was the price paid', 'Used the historical cost.', 'That money was spent five years ago. It is the same whatever is decided.', true), wrong('Nothing, as the company owns the plot', 'Took owned land for free land.', 'Owning it means that it could be sold.'), wrong('₹ 50,00,000, as that is the gain so far', 'Charged only the rise in value.', 'The whole price is given up, and not only the gain.')],
    why: 'By building, the company gives up what the plot would bring today. That is the opportunity cost.',
  },
  {
    stem: 'A soap maker plans a herbal soap that would bring a contribution of ₹ 9,00,000 a year. Its ordinary soap would lose ₹ 2,00,000 of contribution. A rival is sure to launch a herbal soap anyway, and that alone would cost the ordinary soap the same ₹ 2,00,000. What yearly contribution belongs to the project?',
    correct: '₹ 9,00,000, as the other loss comes in any case',
    wrong: [wrong('₹ 7,00,000, as the ordinary soap loses sales', 'Charged a loss that the project does not cause.', 'Without the project, the rival would take the same sales.', true), wrong('₹ 11,00,000, as the rival’s gain is prevented', 'Counted the loss as a gain.', 'The project does not save the ordinary soap’s sales.'), wrong('₹ 5,00,000, as both losses have to be counted', 'Took the same loss off twice.', 'The loss is not caused by the project even once.')],
    why: 'Compare the company with and without the project. The ordinary soap loses ₹ 2,00,000 in both.',
  },
  {
    stem: 'A project was approved at ₹ 50,00,000. Of this, ₹ 35,00,000 has been spent. It now needs ₹ 20,00,000 more, and the later inflows are worth ₹ 28,00,000 today. What it has built could not be sold. What should be done?',
    correct: 'Finish it, as ₹ 28,00,000 is more than ₹ 20,00,000',
    wrong: [wrong('Stop it, as ₹ 28,00,000 is less than ₹ 55,00,000', 'Set the inflows against money already spent.', 'The ₹ 35,00,000 is gone in either case.', true), wrong('Stop it, as the cost has gone past ₹ 50,00,000', 'Held on to the old budget.', 'The overrun calls for a review, but the choice turns on what lies ahead.'), wrong('Finish it, as ₹ 35,00,000 would be wasted if not', 'Used a sunk cost as the reason to go on.', 'The step is right, but for another reason: the inflows ahead are worth more than the cost ahead.')],
    why: 'Only flows still to come differ. Finishing adds ₹ 8,00,000 of value.',
  },
  {
    stem: 'A new workshop would be charged ₹ 3,00,000 a year of head-office costs. Head office would really spend only ₹ 50,000 a year more, for a clerk. Ignoring tax, what goes into the project’s yearly flows?',
    correct: '₹ 50,000',
    wrong: [wrong('₹ 3,00,000', 'Took the charge in the books for cash.', 'Most of it would be spent without the workshop.', true), wrong('₹ 2,50,000', 'Took the part that does not change.', 'That part is the same with or without the project.'), wrong('Nothing at all', 'Left out all of head office.', 'The clerk is hired only because of the workshop.')],
    why: 'Only the clerk’s pay is caused by the project.',
  },
  {
    stem: 'Two analysts work on the same project at the same cost of capital, 12%. Ravi leaves interest on the project’s loan out of the yearly flows. Meena takes it off. How do their NPVs compare?',
    correct: 'Meena’s is too low, as financing is counted twice',
    wrong: [wrong('Ravi’s is too high, as a real payment is left out', 'Treated interest as a running cost.', 'The payment is real, but the 12% already covers it.', true), wrong('They are equal, as interest is paid in both cases', 'Missed that only one set of flows is smaller.', 'Lower yearly flows at the same rate give a lower NPV.'), wrong('Meena’s is too high, as interest saves some tax', 'Looked only at the tax on the interest.', 'Interest takes away more than the tax that it saves.')],
    why: 'The cost of capital is what lenders and owners together must earn. Taking interest off as well charges the lenders’ part twice.',
  },
  {
    stem: 'A project’s sales, costs and discount rate all allow for a general rise in prices, except for wages, which were kept at today’s level by mistake. What is the effect on NPV?',
    correct: 'NPV is overstated, as later wages are too low',
    wrong: [wrong('NPV is understated, as later wages are too low', 'Turned the effect of a cost round.', 'A cost that is too low makes the inflows too large.', true), wrong('None, as the discount rate allows for prices', 'Let the rate mend the flows.', 'The rate includes price rises, so every flow has to include them too.'), wrong('None, as wages are paid in cash each year', 'Looked at the form of payment.', 'The amount is wrong, however it is paid.')],
    why: 'Wages will rise with other prices. Leaving that out makes the yearly cash look larger than it will be.',
  },
  {
    stem: 'A project needs stock and debtors of ₹ 4,00,000 at the start, ₹ 5,50,000 from the end of year 1 and nothing after the end of year 3. What are its working capital flows?',
    correct: 'Out ₹ 4,00,000, out ₹ 1,50,000, then in ₹ 5,50,000',
    wrong: [wrong('Out ₹ 4,00,000, out ₹ 5,50,000, then in ₹ 9,50,000', 'Paid in the full level each time.', 'At the end of year 1 only the increase is needed.', true), wrong('Out ₹ 4,00,000, out ₹ 1,50,000, then in ₹ 4,00,000', 'Released only the first sum.', 'By then ₹ 5,50,000 is tied up, and all of it comes back.'), wrong('Out ₹ 4,00,000, in ₹ 1,50,000, then in ₹ 2,50,000', 'Treated a larger need as money received.', 'When more is tied up in stock and debtors, cash goes out.')],
    why: 'Each flow is the change in the level. What is tied up at the end comes back.',
  },
  {
    stem: 'A project shows a net profit of ₹ 2,00,000 in a year. Depreciation was ₹ 1,20,000, and its customers owe ₹ 50,000 more than a year ago. There was no interest, and nothing else affects cash. What cash did it bring in?',
    correct: '₹ 2,70,000',
    wrong: [wrong('₹ 3,20,000', 'Left out the money still owed.', 'Sales of ₹ 50,000 are in the profit but have not been paid for.', true), wrong('₹ 3,70,000', 'Added the rise in debtors.', 'Money that customers have not paid yet is not in the bank.'), wrong('₹ 1,50,000', 'Did not add the depreciation back.', 'No cash was paid for the depreciation of the year.')],
    why: '₹ 2,00,000 + ₹ 1,20,000 − ₹ 50,000 = ₹ 2,70,000.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A company sells one of eight machines in a tax block for ₹ 3,00,000. The value of the block before the sale is ₹ 40,00,000. It buys no other machine. What happens for tax?',
    correct: 'The block falls to ₹ 37,00,000, with no gain or loss',
    wrong: [wrong('A gain or loss is worked out on the machine sold', 'Treated the machine as if it stood alone.', 'The law follows the block. One machine has no value of its own in it.', true), wrong('The block stays at ₹ 40,00,000, and ₹ 3,00,000 is taxed', 'Taxed the price as income.', 'The price is taken off the block and is not taxed by itself.'), wrong('The block falls by the cost of the machine when new', 'Took off the old cost.', 'The block has been depreciated since then. The law takes off the sale price.')],
    why: 'Seven machines are left, so the block goes on. The price is taken off its value, and later depreciation is a little lower.',
  },
  {
    stem: 'A machine is the only asset in its block. It is sold in the last year of a project for less than the value of the block. What belongs in the flows of that year?',
    correct: 'The price and the tax saved by the loss, but no depreciation',
    wrong: [wrong('The price, the tax saved by depreciation, and by the loss', 'Charged depreciation on an empty block.', 'At the end of the year nothing is left in the block, so there is no depreciation.', true), wrong('The price and the tax saved by depreciation, but no loss', 'Went on as if the block still had assets.', 'The block is empty, so the unrecovered value becomes a loss.'), wrong('The price only, as neither loss nor depreciation is cash', 'Forgot the tax that a loss can save.', 'The loss is not cash, but it lowers tax if there are gains to set it against.')],
    why: 'When a block is emptied, no depreciation is allowed for that year. What the price does not cover is a short-term capital loss. The tax saved assumes gains to set it against.',
  },
  {
    stem: 'A firm’s sheet for a replacement shows the full running cost of the new machine, the full price, and a negative NPV. The old machine would cost even more to run, and its work must be done. What is wrong with the sheet?',
    correct: 'It leaves out the running cost that would be saved',
    wrong: [wrong('It leaves out the price once paid for the old machine', 'Brought in a sunk cost.', 'That price is the same whatever is decided.', true), wrong('Nothing, as a negative NPV means that it should be rejected', 'Judged a cost sheet by the rule for full projects.', 'The sheet has no benefits in it, so its NPV must be negative.'), wrong('It should also charge the running cost of the old machine', 'Added the old cost where it is saved.', 'If the new machine comes, the old cost is no longer paid.')],
    why: 'A replacement is judged by what changes: extra outlay against savings in running cost.',
  },
  {
    stem: 'A machine is in use for only 90 days of the year in which it is bought. The tax rate of depreciation for its block is 15%. How is depreciation for that first year found?',
    correct: 'Half the rate, 7.5%, on its full cost',
    wrong: [wrong('The full rate, 15%, on its full cost', 'Forgot the rule for late purchases.', 'Use for less than 180 days in the first year halves the rate.', true), wrong('15% on its cost, × 90 ÷ 365', 'Counted the days as the books may do.', 'The tax rule has only two steps: the full rate or half of it.'), wrong('No depreciation until the second year', 'Went too far with the rule.', 'Half the rate is still allowed.')],
    why: 'An asset bought and used for less than 180 days in the year gets half the normal rate for that year. Later years get the full rate.',
  },
  {
    stem: 'A project’s NPV is ₹ 2,00,000 on flows that include tax saved in every year. The company expects tax losses of its own for the next four years, and the project lasts four years. What should the analyst do?',
    correct: 'Take the tax savings out, or move them to later years',
    wrong: [wrong('Leave the flows, as depreciation is allowed by law', 'Took a deduction for a saving.', 'A deduction saves tax only when there is profit to be taxed.', true), wrong('Add the savings a second time, for the losses', 'Counted losses as an extra benefit.', 'More deductions are of no use to a company that pays no tax.'), wrong('Use a lower tax rate, but keep the same dates', 'Changed the rate where the date is the point.', 'Nothing is saved in those years at any rate.')],
    why: 'With no taxable profit, there is no tax to save now. The deduction can help only in later years, if it is carried forward.',
  },
  {
    stem: 'A company must fit a filter to its chimney by law. The filter earns nothing. Two makes would do. What is the best use of capital budgeting here?',
    correct: 'Find the make with the lower present value of costs',
    wrong: [wrong('Reject both, as each has a negative NPV', 'Used the accept or reject rule where there is no choice.', 'Without a filter the plant would have to stop.', true), wrong('Leave it out, as the law has taken the decision', 'Stopped too soon.', 'The law asks for a filter, but not for a certain make.'), wrong('Take the make with the lower price to be paid now', 'Looked at the outlay alone.', 'Running costs and life may differ and change the order.')],
    why: 'The spending is compulsory. What remains is to do it at the least cost in today’s money, over equal periods of service.',
  },
  {
    stem: 'Most completed projects of a company brought in about 20% less cash than forecast. Nobody had compared the two until now. Which step was missing, and what does it offer?',
    correct: 'Follow-up, which makes later forecasts more honest',
    wrong: [wrong('Generation, which would have found better ideas', 'Went to the wrong end of the process.', 'The ideas may have been good. It is the forecasts that were too high.', true), wrong('Selection, which should approve fewer projects', 'Changed the number and not the cause.', 'Fewer projects with inflated forecasts are no safer.'), wrong('Execution, which should be handed to another team', 'Blamed the builders without evidence.', 'Nothing shows that the projects were badly built.')],
    why: 'Comparing results with forecasts shows a steady bias. Those who prepare forecasts take more care when they know that they will be checked.',
  },
  {
    stem: 'A company replaces an old lorry. The lorry could be sold for ₹ 4,00,000 now, or for ₹ 1,00,000 in five years if it is kept. The analyst has put the ₹ 4,00,000 in the outlay. What else does the old lorry change?',
    correct: 'It takes ₹ 1,00,000 off the flows of year 5',
    wrong: [wrong('It adds ₹ 1,00,000 to the flows of year 5', 'Turned a lost inflow into a gain.', 'The lorry will be gone by then, so that price will not come in.', true), wrong('Nothing, as its sale is in the outlay already', 'Stopped at the first day.', 'By selling now, the company gives up the later sale.'), wrong('It takes ₹ 3,00,000 off the outlay of today', 'Took off the later price at once.', 'The two sums are years apart, so each belongs to its own year.')],
    why: 'Without the replacement, the company would have had ₹ 1,00,000 in year 5. Selling the lorry now gives that up.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    kinds,
    steps,
    flows,
    matchTemplate({
      id: 'F18.match-terms',
      conceptId: 'c3',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      hints: ['Think of a company with the project and without it.'],
      pairs: [
        ['Incremental cash flow', 'The change in the company’s cash that the project causes'],
        ['Sunk cost', 'Money already spent, which no choice can bring back'],
        ['Opportunity cost', 'What is given up by using something in this project'],
        ['Tax shield', 'Tax that is not paid because of a deduction'],
        ['Terminal cash flow', 'Cash that arises because the project ends'],
        ['Working capital', 'Money tied up in stock and debtors, less what is owed to suppliers'],
        ['Allocated overhead', 'A share of a common cost, charged in the books'],
        ['Mutually exclusive projects', 'Rivals of which only one can be taken'],
        ['Capital rationing', 'Choosing among sound projects when money is short'],
        ['Written-down value', 'Cost less the depreciation allowed so far'],
      ],
    }),
    factTemplate({ id: 'F18.true-features', conceptId: 'c1', difficulty: 'easy', about: 'capital budgeting', facts: FEATURES, hints: ['Think of the size, the length and the risk of such decisions.'] }),
    statementsTemplate({ id: 'F18.three-statements-steps', conceptId: 'c2', difficulty: 'medium', about: 'the steps of capital budgeting', facts: STEP_FACTS, hints: ['Think of the order: ideas, figures, approval, action, review.'] }),
    statementsTemplate({ id: 'F18.three-statements-cash', conceptId: 'c5', difficulty: 'medium', about: 'the yearly cash of a project', facts: CASH_FACTS, hints: ['For each statement, ask when money really moves.'] }),
    sceneTemplate({ id: 'F18.which-figure-belongs', conceptId: 'c3', difficulty: 'medium', scenes: FLOW_SCENES, hints: ['What would be different if the project were turned down?'] }),
    sceneTemplate({ id: 'F18.advice-on-flows', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What really changes in cash, and in which year?'], conventions: ['Tax rules are those of India in December 2026.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F18.tf-the-last-year', conceptId: 'c6', difficulty: 'easy', facts: END_FACTS, hints: ['Think of what comes back, and of what tax is charged on.'] }),
];
