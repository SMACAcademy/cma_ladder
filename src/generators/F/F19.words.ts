/** F19 word templates: what payback and the accounting rate of return measure, what moves them, and what they miss. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);

type Measure = 'payback' | 'after' | 'arr' | 'reciprocal';
const measure = classifyTemplate<Measure>({
  id: 'F19.which-measure-answers',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    payback: { label: 'Payback period', means: 'The payback period tells how long it takes to get the outlay back in cash.' },
    after: { label: 'Cash earned after payback', means: 'Cash earned after payback is the total inflow less the outlay.' },
    arr: { label: 'Accounting rate of return', means: 'The accounting rate of return is average yearly profit as a percentage of the investment.' },
    reciprocal: { label: 'Payback reciprocal', means: 'The payback reciprocal is yearly cash as a percentage of the outlay.' },
  },
  ask: 'Which measure answers this?',
  hints: ['Is the answer a time, a sum of money or a rate? Does it rest on cash or on profit?'],
  items: [
    item('After how many years will the company have its money back?', 'payback', 'after', 'The answer is a time, found by adding up the inflows.'),
    item('For how long is the outlay at risk, if later inflows are uncertain?', 'payback', 'arr', 'A short recovery time means that less of the outlay depends on the distant future.'),
    item('Two machines do the same work, and the industry changes fast. Which one frees its cash sooner?', 'payback', 'reciprocal', 'The question is about time. The machine with the shorter recovery is freed first.'),
    item('Two projects recover their outlay in the same time. How much more does each bring in later?', 'after', 'payback', 'The answer is a sum: all the inflows, less the outlay.'),
    item('A project is slow to recover its outlay but goes on for years. What does it earn in cash once the outlay is back?', 'after', 'arr', 'The answer is the cash that a plain recovery time does not see.'),
    item('What profit does the project show each year, on average, for every ₹ 100 invested?', 'arr', 'reciprocal', 'The question speaks of profit, which is struck after depreciation.'),
    item('Will the new project raise or lower the return on capital in the published accounts?', 'arr', 'payback', 'Published accounts show profit against capital, and so does this rate.'),
    item('A division is judged on book profit as a percentage of its assets. Which project measure is nearest to that?', 'arr', 'after', 'It sets average profit after depreciation against the investment.'),
    item('A project with equal inflows will run for 25 years. What quick figure is close to its IRR?', 'reciprocal', 'arr', 'With equal inflows and a long life, yearly cash ÷ outlay comes near to the IRR.'),
    item('A project brings in ₹ 20 of cash a year for every ₹ 100 of outlay. Which measure is this figure of 20%?', 'reciprocal', 'arr', 'It sets yearly cash, and not profit, against the outlay.'),
    item('A shop fits new lights. The yearly saving is one quarter of the price. Which measure is this quarter, as a rate?', 'reciprocal', 'payback', 'Yearly cash ÷ outlay is 25%. The recovery time would be 4 years.'),
  ],
});

type Move = 'short' | 'long' | 'same' | 'open';
const change = classifyTemplate<Move>({
  id: 'F19.what-a-change-does-to-payback',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    short: { label: 'Payback gets shorter', means: 'Payback gets shorter when the outlay is smaller, or when more cash comes in before the outlay is recovered.' },
    long: { label: 'Payback gets longer', means: 'Payback gets longer when the outlay is larger, or when less cash comes in before the outlay is recovered.' },
    same: { label: 'Payback stays the same', means: 'Payback stays the same when neither the outlay nor the cash up to the recovery changes.' },
    open: { label: 'Payback may go either way', means: 'This is right when two changes pull in opposite directions and their size is not known.' },
  },
  ask: 'Nothing else changes. What happens to the payback period, without discounting?',
  hints: ['Does the change touch the outlay, or the cash that comes in before the outlay is recovered?'],
  conventions: ['The project now recovers its outlay in 3.4 years and lasts 8 years. Cash comes in evenly within each year.'],
  items: [
    item('The supplier lowers the price of the machine.', 'short', 'same', 'Less has to be recovered from the same inflows.'),
    item('Sales in years 1 and 2 will be higher than was thought.', 'short', 'same', 'More cash comes in before the outlay is recovered.'),
    item('The rate of income tax on the project’s profit is cut from the first year.', 'short', 'same', 'The company keeps more cash from each of the first years.'),
    item('Installation will cost more than was planned.', 'long', 'same', 'A larger outlay has to be recovered.'),
    item('Customers will take longer to accept the product, so year 1 brings in less cash.', 'long', 'same', 'The shortfall has to be made good by later inflows.'),
    item('The company’s cost of capital goes up.', 'same', 'long', 'Plain payback uses no discount rate.'),
    item('The machine will last 10 years and not 8.', 'same', 'short', 'The extra inflows come long after the outlay is recovered.'),
    item('The scrap value at the end of year 8 turns out to be higher.', 'same', 'short', 'That cash comes after the outlay has been recovered.'),
    item('Inflows of years 6 and 7 will be lower than was thought.', 'same', 'long', 'The outlay has been recovered before then.'),
    item('A dearer machine is chosen, which also brings in more cash each year.', 'open', 'long', 'A larger outlay lengthens payback, and larger inflows shorten it.'),
    item('The price of the machine falls, and so does the yearly cash that is expected.', 'open', 'short', 'The two changes work against each other.'),
  ],
});

type Rate = 'up' | 'down' | 'same' | 'open';
const arrMoves = classifyTemplate<Rate>({
  id: 'F19.what-a-change-does-to-the-return',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    up: { label: 'The rate goes up', means: 'The rate goes up when average profit is higher or the average investment is lower.' },
    down: { label: 'The rate goes down', means: 'The rate goes down when average profit is lower or the average investment is higher.' },
    same: { label: 'The rate stays the same', means: 'The rate stays the same when neither average profit nor average investment changes.' },
    open: { label: 'The effect depends on the figures', means: 'This is right when profit and investment both change in the same direction.' },
  },
  ask: 'Nothing else changes. What happens to the accounting rate of return on the average investment?',
  hints: ['Look at the average yearly profit after depreciation, and at the middle of the first and last investment.'],
  conventions: ['Average investment = (cost + end value) ÷ 2, plus working capital. Depreciation is by equal amounts, and the rate now lies between 10% and 30%. Ignore tax.'],
  items: [
    item('The same total profit will come early in the project’s life and not late.', 'same', 'up', 'An average does not see the order of the years.'),
    item('The company’s cost of capital falls.', 'same', 'up', 'The cost of capital plays no part in this rate. It only affects what the rate is compared with.'),
    item('Customers will pay later, and stock is cut by the same amount. Profit is not affected.', 'same', 'down', 'Working capital is the same in total, so nothing in the sum changes.'),
    item('The project needs more working capital from start to end.', 'down', 'same', 'The investment is larger, and profit is the same.'),
    item('Wages will be higher in each year.', 'down', 'same', 'Average profit falls, and the investment is the same.'),
    item('The machine costs more. Its end value and its yearly sales are the same.', 'down', 'open', 'Depreciation goes up, so profit falls. The investment is larger as well.'),
    item('Running costs fall in each year.', 'up', 'same', 'Average profit rises on the same investment.'),
    item('Stock can be kept lower during the whole project, with the same sales and costs.', 'up', 'same', 'Less is invested for the same profit.'),
    item('The supplier lowers the price of the machine. Its end value is the same.', 'up', 'open', 'Depreciation goes down, so profit rises. The investment is smaller as well.'),
    item('A larger shop is chosen. It needs more investment and brings more profit.', 'open', 'up', 'Both parts of the sum grow. Which grows faster is not known.'),
    item('A cheaper machine is chosen, with a lower end value and lower yearly profit.', 'open', 'down', 'Both parts of the sum shrink. Which shrinks faster is not known.'),
  ],
});

const PAYBACK_FACTS: Fact[] = [
  fact('Payback ignores the cash that comes in after the outlay is recovered.', 'Payback counts the cash of the whole life of a project.', 'The count stops on the day when the inflows add up to the outlay.'),
  fact('Plain payback gives ₹ 1 of year 3 the same weight as ₹ 1 of year 1.', 'Plain payback gives ₹ 1 of year 3 less weight than ₹ 1 of year 1.', 'No discounting is done, so the time value of money is left out.'),
  fact('Payback is worked out on cash flows, before depreciation is taken off.', 'Payback is worked out on profits, after depreciation is taken off.', 'Depreciation gives back the outlay. Taking it off and recovering the outlay as well would count it twice.'),
  fact('Payback suits a company that is short of cash.', 'Payback suits a company that wants to know the total profit of a project.', 'It tells when the money comes back and can be used again.'),
  fact('A short payback gives some protection where machines soon go out of date.', 'A short payback is of no use where machines soon go out of date.', 'If the outlay is back early, less is lost when a better machine appears.'),
  fact('The cut-off period for payback is set by the judgement of management.', 'The cut-off period for payback follows from the company’s cost of capital by a formula.', 'No rule says that 3 years or 5 years is right. This is one of the weak points of the method.'),
  fact('A project with a short payback can have a negative NPV.', 'A project with a payback shorter than its life always has a positive NPV.', 'The inflows may barely cover the outlay. Then they do not cover the return that investors need.'),
  fact('With equal yearly inflows, payback is the outlay divided by one yearly inflow.', 'With equal yearly inflows, payback is one yearly inflow divided by the outlay.', 'The other way round, the sum gives the payback reciprocal.'),
];

const ARR_FACTS: Fact[] = [
  fact('The accounting rate of return uses profit after depreciation.', 'The accounting rate of return uses cash flow before depreciation.', 'It is built on the figures of the accounts, and not on cash.'),
  fact('The accounting rate of return ignores the time value of money.', 'The accounting rate of return allows for the time value of money.', 'It averages the profits, so an early rupee weighs the same as a late one.'),
  fact('For a machine with no end value and no working capital, the rate on the average investment is twice the rate on the first investment.', 'For a machine with no end value and no working capital, the rate on the average investment is half the rate on the first investment.', 'The average is half the cost, and the same profit on half the sum gives twice the rate.'),
  fact('A higher end value raises the average investment.', 'A higher end value lowers the average investment.', 'The average lies halfway between the cost and the end value.'),
  fact('The accounting rate of return counts the profit of every year of the project.', 'The accounting rate of return counts profit only until the outlay is recovered.', 'This is its advantage over payback.'),
  fact('Two companies may report different accounting rates of return for the same project.', 'Two companies must report the same accounting rate of return for the same project.', 'They may use different bases and different methods of depreciation.'),
  fact('The accounting rate of return should be compared with a target worked out on the same basis.', 'The accounting rate of return can be compared with any target, whatever the basis.', 'A rate on the average investment looks higher than a rate on the first one.'),
  fact('Two projects with the same accounting rate of return can have different NPVs.', 'Two projects with the same accounting rate of return must have the same NPV.', 'The rate shows neither the timing of the cash nor the size of the project.'),
  fact('Working capital that stays in the project until the end counts in full in the average investment.', 'Working capital that stays in the project until the end counts as half in the average investment.', 'It does not wear out as a machine does. The same sum is tied up from start to finish.'),
];

const AVERAGE_FACTS: Fact[] = [
  fact('Average yearly profit is the total profit of the project divided by the years of its life.', 'Average yearly profit is the total profit of the project divided by the years of its payback.', 'Every year of the life brings a part of the profit.'),
  fact('To get from yearly cash flow to profit, depreciation has to be taken off.', 'To get from yearly cash flow to profit, depreciation has to be added.', 'Profit bears the cost of the machine a part at a time. Cash flow does not.'),
  fact('Total depreciation over the life of a machine is its cost less its end value.', 'Total depreciation over the life of a machine is its cost plus its end value.', 'What is recovered by selling the machine is not lost through use.'),
  fact('If depreciation is by equal amounts, a machine’s average investment is halfway between its cost and its end value.', 'If depreciation is by equal amounts, a machine’s average investment is its cost less its end value.', 'The book value falls in a straight line from the first figure to the second.'),
  fact('A year with a loss is included when the average profit is worked out.', 'A year with a loss is left out when the average profit is worked out.', 'The loss belongs to the project and lowers its average.'),
  fact('Whether profit is taken before or after tax has to be stated with the rate.', 'It makes no difference to the rate whether profit is taken before or after tax.', 'When a project makes a taxable profit, tax lowers the rate.'),
  fact('If the end value is the same, the method of depreciation does not change the total profit before tax over a project’s life.', 'If the end value is the same, a faster method of depreciation lowers the total profit before tax over a project’s life.', 'The same total is written off. Only the share of each year differs.'),
  fact('Money spent on installing a machine is part of its cost when the investment is worked out.', 'Money spent on installing a machine is left out when the investment is worked out.', 'The machine is of no use until it has been installed.'),
];

const SCENES: Scene[] = [
  {
    stem: 'Projects P and Q each cost ₹ 6,00,000. P brings in ₹ 3,00,000 a year for 3 years. Q brings in ₹ 2,00,000 a year for 7 years. What does payback show, and what does it miss?',
    correct: 'It favours P, and misses the longer life of Q',
    wrong: [wrong('It favours Q, and misses the larger inflows of P', 'Took the longer payback as better.', 'P recovers its outlay in 2 years and Q in 3.', true), wrong('It favours neither, as both cost the same', 'Looked at the outlay alone.', 'The yearly inflows differ, so the recovery times differ.'), wrong('It favours P, and misses nothing of importance', 'Trusted the ranking.', 'After payback, P brings in ₹ 3,00,000 and Q ₹ 8,00,000.')],
    why: 'P recovers its outlay in 2 years, and Q in 3. After that P earns ₹ 3,00,000 more, and Q ₹ 8,00,000.',
  },
  {
    stem: 'Projects R and S each cost ₹ 9,00,000 and recover it in exactly 3 years. R brings in ₹ 5,00,000, ₹ 3,00,000 and ₹ 1,00,000. S brings in the same sums in the opposite order. Both bring in ₹ 2,00,000 in year 4. Which is better?',
    correct: 'R, as its larger inflows come sooner',
    wrong: [wrong('Neither, as both have the same payback', 'Took equal payback for equal worth.', 'Payback does not look at the order of the inflows within the recovery time.', true), wrong('S, as its inflows grow from year to year', 'Took growth for value.', 'The totals are the same, and S has to wait longer for the larger sums.'), wrong('Neither, as both bring in the same total', 'Ignored the time value of money.', 'Early cash can be put to use sooner.')],
    why: 'At any discount rate above nil, R has the higher present value. Payback cannot tell them apart.',
  },
  {
    stem: 'A machine costs ₹ 8,00,000. It earns a yearly profit of ₹ 1,00,000 after depreciation of ₹ 1,50,000 and after tax. What is its payback period?',
    correct: '3.2 years',
    wrong: [wrong('8 years', 'Divided the outlay by the profit.', 'Depreciation is no payment. The yearly cash flow is ₹ 2,50,000.', true), wrong('5.33 years', 'Divided the outlay by the depreciation.', 'Profit and depreciation together make up the yearly cash flow.'), wrong('16 years', 'Took depreciation off the profit once more.', 'It has already been taken off. For the cash flow it is added back.')],
    why: 'Yearly cash = ₹ 1,00,000 + ₹ 1,50,000 = ₹ 2,50,000, and ₹ 8,00,000 ÷ ₹ 2,50,000 = 3.2.',
  },
  {
    stem: 'A company accepts only projects with a payback of 4 years or less. What kind of project will this rule tend to shut out?',
    correct: 'Projects that start slowly and then run for long',
    wrong: [wrong('Projects that pay well at once and end early', 'Turned the effect of the rule round.', 'Such projects pass the test most easily.', true), wrong('Projects with a small outlay and quick savings', 'Took a small outlay for a slow one.', 'Quick savings give a short payback.'), wrong('Projects whose inflows are the same each year', 'Mixed up equal inflows with slow ones.', 'Equal inflows may give a short payback or a long one.')],
    why: 'New products and new markets often pay little at first. The rule does not see their later years.',
  },
  {
    stem: 'Project M has a payback of 2.5 years and brings in ₹ 40,000 after that. Project N has a payback of 2.7 years and brings in ₹ 9,00,000 after that. The outlay of each is ₹ 10,00,000. What does the cash after payback add to the picture?',
    correct: 'N is far ahead, for a delay of a few months',
    wrong: [wrong('M stays ahead, as its payback is shorter', 'Stayed with the first measure.', 'The question asks what the second measure adds.', true), wrong('Nothing, as cash after payback is uncertain', 'Gave later cash no weight at all.', 'It is less certain, but ₹ 9,00,000 is not nothing.'), wrong('The two are equal, as the outlay is the same', 'Looked at the outlay alone.', 'What comes in after the outlay differs widely.')],
    why: 'The difference in payback is 0.2 years. The difference in later cash is ₹ 8,60,000.',
  },
  {
    stem: 'A project has equal yearly inflows and a payback of 4 years. It will last 5 years. A manager takes the payback reciprocal, 25%, as its IRR. What is right?',
    correct: 'The IRR is far below 25%, as the life is short',
    wrong: [wrong('The IRR is far above 25%, as the life is short', 'Turned the difference round.', 'The reciprocal is the IRR of inflows that never end. An early end lowers it.', true), wrong('The IRR is 25%, as the inflows are equal', 'Used only one of the two conditions.', 'The life should also be at least twice the payback.'), wrong('The IRR is 20%, which is 1 ÷ 5 years', 'Took the reciprocal of the life.', 'That is the share of the outlay to be recovered in each year.')],
    why: 'The inflows add up to only 1.25 times the outlay. The IRR is about 8%.',
  },
  {
    stem: 'Two analysts give the accounting rate of return of one machine as 15% and as 30%. Both use the same average profit after tax. How can both be right?',
    correct: 'One used the first cost, the other the average investment',
    wrong: [wrong('One used cash flow, the other profit after depreciation', 'Overlooked what the question says.', 'Both used the same average profit.', true), wrong('One discounted the profits, the other did not', 'Brought in discounting.', 'This rate never discounts.'), wrong('One used the payback time, the other the full life', 'Mixed up two methods.', 'The life is used to find the average profit, which is the same for both.')],
    why: 'With no end value, the average investment is half the cost. The same profit then gives twice the rate.',
  },
  {
    stem: 'A machine costs ₹ 5,00,000 and will be sold for ₹ 1,00,000 at the end. Working capital of ₹ 80,000 stays in the project until then. What is the average investment, with depreciation by equal amounts?',
    correct: '₹ 3,80,000',
    wrong: [wrong('₹ 2,80,000', 'Took half of cost less end value, and then the working capital.', 'The average lies between ₹ 5,00,000 and ₹ 1,00,000, which is ₹ 3,00,000.', true), wrong('₹ 3,40,000', 'Took half of the working capital.', 'Working capital does not wear out. All of it is tied up until the end.'), wrong('₹ 3,00,000', 'Left out the working capital.', 'It is money invested in the project too.')],
    why: '(₹ 5,00,000 + ₹ 1,00,000) ÷ 2 = ₹ 3,00,000, and ₹ 80,000 more for working capital.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'Two projects need the same outlay and last 5 years. Both have an accounting rate of return of 18%. The profits of one fall from year to year, and those of the other rise by the same steps. The company also knows its cost of capital. What is the best advice?',
    correct: 'Compare their NPVs, which favour early profits',
    wrong: [wrong('Take either, as their rates of return are equal', 'Trusted an average that hides timing.', 'The project whose profits come early has the higher present value.', true), wrong('Take the one with rising profits, as it ends well', 'Took a good last year for value.', 'The total is the same, and the larger sums come later.'), wrong('Reject both, as equal rates show a mistake in the sums', 'Took a coincidence for an error.', 'Different patterns of profit can have the same average.')],
    why: 'With the same depreciation, early profits mean early cash. An average cannot show that, and NPV can.',
  },
  {
    stem: 'A manager is paid a bonus on the division’s return on average investment, now 28%. A project offers 22% on the same basis. Its NPV, at the cost of capital, is positive. The manager turns it down. What is the best comment?',
    correct: 'The bonus rule leads the manager away from value',
    wrong: [wrong('The manager is right, as 22% is less than 28%', 'Used the present average as the hurdle.', 'The hurdle is the cost of capital. The NPV shows that the project beats it.', true), wrong('The NPV must be wrong, as the division’s return would fall', 'Expected two measures to agree.', 'A project may lower the average return and still add value.'), wrong('The project should be judged on its first cost', 'Changed the basis and not the test.', 'On its first cost the rate is lower still.')],
    why: 'Accepting the project lowers the average rate but makes the company richer. A bonus on the rate rewards the wrong choice.',
  },
  {
    stem: 'A company’s target is an accounting rate of return of 20% on the average investment. An analyst reports 14% on the first investment for a machine with no end value and no working capital. What is right?',
    correct: 'It passes, as 14% becomes 28% on the average basis',
    wrong: [wrong('It fails, as 14% is below the target of 20%', 'Compared rates on two bases.', 'The target is set on the average investment.', true), wrong('It fails, as 14% becomes 7% on the average basis', 'Went the wrong way between the bases.', 'The average investment is smaller, so the rate on it is higher.'), wrong('It cannot be judged without the cost of capital', 'Asked for a figure of another method.', 'The target is given, and the rate can be put on its basis.')],
    why: 'The average investment is half of the first one. The same profit gives twice the rate, 28%.',
  },
  {
    stem: 'A small firm may lose its bank overdraft in two years. It can choose one of two projects with the same outlay. A has a payback of 1.8 years and an NPV of ₹ 2,00,000. B has a payback of 4 years and an NPV of ₹ 3,00,000. What is the best advice?',
    correct: 'See if B can be funded for 4 years, and if not, take A',
    wrong: [wrong('Take B in any case, as its NPV is higher', 'Left out the firm’s need for cash.', 'The higher NPV is of no use if the firm runs out of cash in year 3.', true), wrong('Take A in any case, as payback is a safer guide than NPV', 'Turned a special need into a rule.', 'A shorter payback does not add value by itself.'), wrong('Reject both, as the overdraft will end in two years', 'Went too far.', 'A brings the money back before that.')],
    why: 'NPV shows what each project adds. Payback shows when cash is free again. Both matter for a firm that is short of cash.',
  },
  {
    stem: 'An analyst changes a project’s depreciation in the books from equal amounts to a falling-value method. The end value, the tax and the cash flows are the same. What happens to payback and to the average yearly profit?',
    correct: 'Neither of them changes',
    wrong: [wrong('Payback gets longer, and average profit falls', 'Took the first years for the whole.', 'Payback uses cash, which is the same. The total written off is the same as well.', true), wrong('Payback is the same, and average profit falls', 'Looked at the profit of the first years.', 'Later years are charged less, so the total and the average are the same.'), wrong('Payback gets shorter, and average profit is the same', 'Took depreciation for cash coming in.', 'With the same tax, no cash flow changes.')],
    why: 'Payback rests on cash. Average profit rests on total depreciation, which is cost less end value under both methods.',
  },
  {
    stem: 'A project has a payback of 3 years and a life of 3.2 years. Its cash flows are equal. The company accepts whatever pays back within 4 years. What is the best comment?',
    correct: 'It passes the rule, but may well earn too little',
    wrong: [wrong('It passes the rule, so it must add value', 'Took payback for profit.', 'After payback, only 0.2 years of inflows are left.', true), wrong('It fails the rule, as it ends before 4 years', 'Read the limit as a minimum life.', 'The limit is on the time of recovery, which is 3 years.'), wrong('It fails the rule, as 3 is less than 4', 'Turned the test round.', 'A payback below the limit is a pass.')],
    why: 'Inflows are only 1.07 times the outlay in all. That leaves little for the return that investors need.',
  },
  {
    stem: 'A report says: “Project T earns 24%.” The figure is average profit after tax on the average investment. A director compares it with a bank deposit at 7%. What is the best comment?',
    correct: 'The rates differ in kind, as 24% ignores timing',
    wrong: [wrong('The project earns over three times as much', 'Compared two unlike rates.', 'Deposit interest is a yearly return on the sum still invested, with its timing counted.', true), wrong('The 24% should first be cut by the rate of tax', 'Took tax off twice.', 'The profit is already after tax.'), wrong('The deposit is better, as it carries less risk', 'Turned one point into a decision.', 'Risk matters, but it calls for a higher required return and a fair test.')],
    why: 'An IRR could be set beside a deposit rate, with an allowance for risk. An accounting rate depends on the basis chosen and does not see when the money comes.',
  },
  {
    stem: 'A project needs ₹ 10,00,000. Its accounts will show a profit in each of its 6 years, but customers will pay only in year 6. The accounting rate of return is above the target. What should the board look at next?',
    correct: 'The cash flows by year, with NPV at the cost of capital',
    wrong: [wrong('Nothing more, as the return is above the target', 'Trusted profit alone.', 'Profit is counted when goods are sold. Here the cash comes years later.', true), wrong('The rate on the first investment, as a second opinion', 'Changed the base of the same measure.', 'No base brings in the date of the cash.'), wrong('The yearly depreciation, as profit depends on it', 'Looked at a book entry.', 'Depreciation is not what hides the problem. Late payment is.')],
    why: 'The accounting rate rests on profit. Only the cash flows show that the money is tied up until year 6.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    measure,
    change,
    matchTemplate({
      id: 'F19.match-terms',
      conceptId: 'c6',
      difficulty: 'easy',
      intro: 'Match each term with how it is worked out.',
      heads: ['Term', 'How it is worked out'],
      hints: ['Which of them give a time, a sum of money or a rate?'],
      pairs: [
        ['Payback, with equal inflows', 'Outlay ÷ yearly cash inflow'],
        ['Payback reciprocal', 'Yearly cash inflow ÷ outlay'],
        ['Cash earned after payback', 'Total cash inflow − outlay'],
        ['Average investment in a machine', '(Cost + end value) ÷ 2'],
        ['Yearly depreciation, by equal amounts', '(Cost − end value) ÷ life'],
        ['Average yearly profit', 'Total profit after depreciation ÷ life'],
        ['Accounting rate on the first investment', 'Average yearly profit ÷ first cost'],
        ['Accounting rate on the average investment', 'Average yearly profit ÷ the middle of first and last investment'],
      ],
    }),
    factTemplate({ id: 'F19.true-payback', conceptId: 'c4', difficulty: 'easy', about: 'the payback period', facts: PAYBACK_FACTS, hints: ['Payback counts cash until the outlay is back, and then stops.'] }),
    arrMoves,
    statementsTemplate({ id: 'F19.three-statements-return', conceptId: 'c7', difficulty: 'medium', about: 'the accounting rate of return', facts: ARR_FACTS, hints: ['The rate is average profit over investment. What does an average hide?'] }),
    sceneTemplate({ id: 'F19.reading-payback', conceptId: 'c4', difficulty: 'medium', scenes: SCENES, hints: ['Work out the figure first. Then ask what it leaves out.'] }),
    sceneTemplate({ id: 'F19.advice-on-old-methods', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which facts about the project does the measure not see?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F19.tf-average-profit', conceptId: 'c5', difficulty: 'easy', facts: AVERAGE_FACTS, hints: ['Think of the whole life of the project, and then of one average year.'] }),
];
