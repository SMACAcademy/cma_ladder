/** V01 word templates: what to do with a line of the file, opportunity costs, working capital and tax, depreciation systems, and advice on a project file. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V01.shared';

type K = 'sunk' | 'shared' | 'given' | 'side';
const LINES: Record<K, Category> = {
  sunk: { label: 'Leave it out: the money is spent whatever is decided', means: 'This fits only money that is paid already, or that is owed under a contract in any case.', chosen: 'Took it for money that is spent in any case.' },
  shared: { label: 'Leave it out: the project only bears a share of a cost that goes on', means: 'This fits only a cost that the firm has already and will keep, and that the accounts divide among products.', chosen: 'Took it for a share of a cost that goes on.' },
  given: { label: 'Count it: the firm gives up what the asset would bring elsewhere', means: 'This fits only an asset of the firm that could be sold, rented out or used in another way.', chosen: 'Took it for a use given up.' },
  side: { label: 'Count it: the project changes the cash of another product', means: 'This fits only a gain or a loss that other goods of the firm have through the project.', chosen: 'Took it for an effect on another product.' },
};
const FILE: Item<K>[] = [
  item('A dairy paid ₹ 6 lakh last year to test a new cheese. It now decides on a cheese plant.', 'sunk', 'side', 'The test is paid, with the plant or without it.'),
  item('A bus firm signed a contract for ₹ 9 lakh to train drivers. The sum is due next month, even if the new route is given up.', 'sunk', 'shared', 'The firm is bound by the contract. A payment that no choice can stop is treated like one of the past.'),
  item('A press spent ₹ 4 lakh on drawings for a hall. The hall may now be built or not.', 'sunk', 'given', 'The drawings are paid for and cannot be sold to anyone.'),
  item('A mine paid a fee of ₹ 15 lakh for a search that found ore. Now the board looks at the cost of digging.', 'sunk', 'given', 'The search is over. Only what comes now depends on the choice.'),
  item('A new line of biscuits is charged with 8% of the managing director’s salary.', 'shared', 'sunk', 'The salary is the same with the biscuits or without them.'),
  item('A hotel opens a bakery in its cellar. The accounts charge it with ₹ 3 lakh of the hotel’s yearly property tax, which does not change.', 'shared', 'given', 'The hotel pays the tax in any case. The bakery only bears a part of it on paper.'),
  item('A project is charged with ₹ 2 lakh a year for the firm’s computer centre. The centre has room to spare and needs no new staff.', 'shared', 'side', 'The cost of the centre stays as it is.'),
  item('A factory adds a night shift for a new product, and the accounts move ₹ 5 lakh of the present guard service to it. The guards work at night already.', 'shared', 'sunk', 'The guards are paid as before. Moving the cost from one product to another changes no cash.'),
  item('A school wants to use its own empty hostel as a laboratory. A company has offered ₹ 7 lakh a year for the hostel.', 'given', 'sunk', 'If the hostel becomes a laboratory, the rent is lost.'),
  item('A new product needs 200 hours a month on a machine that is fully used. The hours now earn ₹ 900 each with another product.', 'given', 'shared', 'The machine has no free hours, so the other use must be given up.'),
  item('A project would use 5 tonnes of copper from the store. The firm does not need the copper, but a dealer would buy it for ₹ 30 lakh.', 'given', 'sunk', 'The price once paid is past. The offer of the dealer is what the firm gives up.'),
  item('The only engineer who can run a project now earns the firm ₹ 12 lakh a year with advice to customers, and would have to stop this.', 'given', 'shared', 'The fees of the customers are lost if the engineer changes to the project.'),
  item('A maker of printers plans a cheap model. Buyers of printers will need more of the firm’s ink.', 'side', 'given', 'The extra ink is sold because of the new printer.'),
  item('A soap firm plans a liquid soap. A part of its buyers will stop buying the firm’s bar soap.', 'side', 'given', 'The project takes sales from another product of the same firm.'),
  item('An airline opens a new route. Many of its passengers will change to flights that the airline runs already.', 'side', 'shared', 'The old flights gain passengers because of the new route.'),
  item('A new spray of a farm supplier lets farmers use less of the powder that the same supplier sells.', 'side', 'sunk', 'The powder loses sales because of the spray.'),
];

const GIVEN_UP: Fact[] = [
  fact('Land that a firm owns is charged to a project at what the firm gives up by using it.', 'Land that a firm owns is charged to a project at the price the firm once paid.', 'The old price is spent. What could be had for the land today is given up.'),
  fact('An asset that nobody wants and that has no other use costs a project nothing.', 'An asset that nobody wants and that has no other use is charged to a project at its book value.', 'Nothing is given up by using it.'),
  fact('Sales that a rival would take away in any case are not charged to a new product.', 'Sales that a rival would take away in any case are charged to a new product in full.', 'They are lost in both futures, with the new product and without it.'),
  fact('A sale lost to the firm’s own new product is charged at its contribution, less tax.', 'A sale lost to the firm’s own new product is charged at its full selling price, less tax.', 'With the sale, its variable cost falls away too.'),
  fact('If a new product raises the sales of an old one, the extra contribution belongs to the project.', 'If a new product raises the sales of an old one, the extra contribution belongs to the old product’s sheet only.', 'It comes only because of the project.'),
  fact('A cost of the past can still matter through the tax that hangs on it.', 'A cost of the past can never matter, not even for the tax on a sale.', 'The value for tax of an old asset decides how much of its sale price is taxed.'),
  fact('A sum that is due under a signed contract in any case does not count, though it is not yet paid.', 'A sum that is due under a signed contract in any case counts, as long as it is not yet paid.', 'The question is whether the choice can change it, not whether it is paid.'),
  fact('Rent that is lost is counted after tax, as the firm would have paid tax on it.', 'Rent that is lost is counted before tax, as the firm never receives it.', 'What the firm gives up is only what it would have kept.'),
  fact('A share of head office cost is left out if head office costs the same with the project.', 'A share of head office cost is counted if the accounts charge it to the project.', 'The accounts divide costs. A project is judged by what changes.'),
  fact('If head office has to hire two people for a project, their pay belongs to the project.', 'If head office has to hire two people for a project, their pay is left out as a cost of head office.', 'The pay would not arise without the project, whatever its name in the accounts.'),
  fact('A project that uses hours of a full machine is charged with the earnings of the work it pushes aside.', 'A project that uses hours of a full machine is charged only with the power for these hours.', 'The work that has to stop would have earned a contribution.'),
  fact('Two sheets, one for the firm with the project and one without it, lead to the right flows.', 'A sheet for the project alone, without a look at the rest of the firm, leads to the right flows.', 'Side effects, lost rent and shared costs show only when two futures of the whole firm are compared.'),
];

const DATES: Fact[] = [
  fact('Working capital for the sales of a year is a flow at the start of that year.', 'Working capital for the sales of a year is a flow at the end of that year.', 'Goods must be in stock before they can be sold.'),
  fact('When sales fall in the last years, a part of the working capital comes back before the project ends.', 'When sales fall in the last years, the working capital still comes back only when the project ends.', 'Less stock and fewer debtors are needed, so cash is set free.'),
  fact('A rise in what suppliers let the firm owe lowers the cash tied up in working capital.', 'A rise in what suppliers let the firm owe raises the cash tied up in working capital.', 'The suppliers then pay for a part of the stock.'),
  fact('The return of working capital in full is not taxed.', 'The return of working capital in full is taxed as income.', 'The firm only gets back its own money.'),
  fact('Even if all working capital comes back, it lowers net present value when money has a cost.', 'If all working capital comes back, it has no effect on net present value, even when money has a cost.', 'The same sum is worth less when it comes back years later.'),
  fact('A firm with large profits elsewhere can use a project’s tax loss in the same year.', 'A firm with large profits elsewhere must wait for the project’s own profits before it can use its tax loss.', 'The loss lowers the taxed profit of the firm as a whole, where the law allows this.'),
  fact('A new firm without other income usually has to carry a tax loss forward.', 'A new firm without other income gets the tax on a loss paid out in the same year, as a rule.', 'There is no tax in that year from which the loss could be taken.'),
  fact('Waiting for the use of a tax loss makes a project worth less.', 'Waiting for the use of a tax loss makes no difference to what a project is worth.', 'The same saving comes later, and later money is worth less today.'),
  fact('If tax is paid a year after the profit, the last tax falls after the end of the project.', 'If tax is paid a year after the profit, the last tax falls in the last year of the project.', 'The profit of the last year is taxed one year later.'),
  fact('Later payment of tax raises net present value if the tax is the same and the rate is above nil.', 'Later payment of tax leaves net present value as it is if the tax is the same and the rate is above nil.', 'The firm keeps the cash for longer.'),
  fact('Bad debts and spoilt stock at the end mean that less working capital comes back than was put in.', 'Bad debts and spoilt stock at the end do not change what comes back of the working capital.', 'What cannot be collected or sold brings no cash.'),
  fact('Working capital does not wear out, so no depreciation is reckoned on it.', 'Working capital is written off by depreciation over the life of the project.', 'It goes round: goods become debtors, and debtors become cash.'),
];

const SYSTEMS: Fact[] = [
  fact('Under MACRS, the percentages of a class are taken of the full cost in each year.', 'Under MACRS, the percentages of a class are taken of the value that is left in each year.', 'The falling value is already built into the percentages.'),
  fact('MACRS takes no account of the value an asset may have at the end.', 'MACRS writes off only the cost less the value an asset may have at the end.', 'The whole cost is written off. A later sale price is then a gain, as far as it lies above the value left.'),
  fact('An asset of the 5-year class is written off in six tax years if half a year is allowed at the start.', 'An asset of the 5-year class is written off in five tax years if half a year is allowed at the start.', 'The other half of the last year falls into the sixth.'),
  fact('Accelerated depreciation saves the same tax in total as equal amounts, if the tax rate stays the same.', 'Accelerated depreciation saves more tax in total than equal amounts, if the tax rate stays the same.', 'The same cost is written off. Only the dates differ.'),
  fact('Accelerated depreciation raises net present value because tax is saved earlier.', 'Accelerated depreciation lowers net present value because profit is lower in the first years.', 'The lower profit is a matter of the books. The cash flow of the first years is higher.'),
  fact('MACRS belongs to the tax law of the United States.', 'MACRS belongs to the tax law of India.', 'India writes off blocks of assets at a rate on the falling value.'),
  fact('In the year of a sale, MACRS with the half-year rule allows half of that year’s percentage.', 'In the year of a sale, MACRS with the half-year rule allows that year’s percentage in full.', 'The asset counts as given up in the middle of the year.'),
  fact('An asset that is fully written off for tax gives a taxed gain when it is sold.', 'An asset that is fully written off for tax can be sold without any tax.', 'Its value for tax is nil, so the whole price is a gain.'),
  fact('Depreciation matters for a project only through the tax it saves.', 'Depreciation matters for a project as a payment of each year.', 'The payment was made when the asset was bought.'),
  fact('For a firm that pays no tax, the method of depreciation does not change net present value.', 'For a firm that pays no tax, a faster method of depreciation raises net present value.', 'Without tax there is nothing to save, so the dates do not matter.'),
  fact('If the tax rate is expected to rise soon, slower depreciation can be worth more than faster.', 'If the tax rate is expected to rise soon, faster depreciation is always worth more than slower.', 'A deduction saves more in a year with a higher rate. This has to be weighed against the wait.'),
  fact('The tax class of an asset may be shorter than the time for which a firm uses it.', 'The tax class of an asset is always the time for which a firm uses it.', 'The law sets the class. The firm sets the years of use.'),
];

const PAIRS: [string, string][] = [
  ['MACRS', 'Fixed percentages of the full cost, set by asset class, for tax in the United States'],
  ['Half-year convention', 'An asset counts as bought or sold in the middle of the tax year'],
  ['Tax shield', 'Tax saved because a cost is allowed as a deduction'],
  ['Block of assets', 'Assets with one rate, written off together at their falling value'],
  ['Value for tax', 'Cost less all depreciation that tax has allowed so far'],
  ['Straight line', 'The same charge in every year of the life'],
  ['Cannibalisation', 'A new product takes sales from another product of the same firm'],
  ['Opportunity cost', 'What the best other use of an asset would bring'],
  ['Sunk cost', 'Money that no choice of today can bring back'],
  ['Terminal cash flow', 'Sale of assets after tax and return of working capital at the end'],
  ['Carried forward loss', 'A tax loss that waits for later profits'],
];

const ADVICE: Scene[] = [
  {
    stem: 'A cable firm has spent ₹ 80 lakh on a new insulation. To finish it needs ₹ 30 lakh more. In money of today, the finished product would bring ₹ 45 lakh. The finance head says: “₹ 110 lakh for ₹ 45 lakh is madness.” What do you advise?',
    correct: 'Finish it: ₹ 30 lakh from now on brings ₹ 45 lakh',
    wrong: [
      err('Stop it: the total cost of ₹ 110 lakh is never earned back', 'Counted money that is spent.', 'The ₹ 80 lakh is gone, whether the firm stops or not.', true),
      err('Stop it: ₹ 45 lakh is less than the ₹ 80 lakh spent so far', 'Compared the future with the past.', 'The choice of today costs ₹ 30 lakh.'),
      err('Finish it: having spent ₹ 80 lakh, the firm cannot turn back', 'Gave the right advice for a wrong reason.', 'The ₹ 80 lakh is no reason either way. If the product brought only ₹ 20 lakh, the firm should stop.'),
    ],
    why: 'From today, the choice is between nothing and a gain of ₹ 15 lakh. The project as a whole was a mistake, but finishing it is not.',
  },
  {
    stem: 'A project has a net present value of ₹ 12 lakh at the cost of capital. The accountant takes off the interest on the project’s loan and gets −₹ 5 lakh. The accountant wants to reject the project. What do you say?',
    correct: 'Accept: the discount rate has already charged for the loan',
    wrong: [
      err('Reject: interest is a payment, so it must be in the flows', 'Charged for the money twice.', 'It is a payment to those who lend the money. Their reward is in the rate.', true),
      err('Accept: interest is no payment but an entry in the books', 'Mixed up interest and depreciation.', 'Interest is paid. It is left out for another reason.'),
      err('Reject: a project with a loan needs a positive value both ways', 'Made up a rule.', 'The second figure is wrong, so it proves nothing.'),
    ],
    why: 'The cost of capital holds the return of lenders and owners. If interest is taken off the flows too, the lenders are paid twice.',
  },
  {
    stem: 'A mill can replace a loom today for a gain in net present value of ₹ 4 lakh. If it waits a year, the gain in money of today would be ₹ 6 lakh, since a cheaper loom is coming. The production head says: “₹ 4 lakh is above nil, so buy.” What do you advise?',
    correct: 'Wait a year, since the later plan is worth ₹ 2 lakh more',
    wrong: [
      err('Buy now, since a positive net present value must be accepted', 'Forgot that the two plans exclude each other.', 'By buying now, the mill gives up the better plan.', true),
      err('Buy now, and buy the cheaper loom as well when it comes', 'Added two plans that cannot both be carried out.', 'The mill needs one loom.'),
      err('Wait for ever, since a cheaper loom will always be coming', 'Drew the lesson too widely.', 'Each year the plans are compared again, and one day buying wins.'),
    ],
    why: 'Buying now and buying later are rivals. Among rivals, the higher net present value counts.',
  },
  {
    stem: 'A machine costs ₹ 40 lakh. It can be sold for ₹ 10 lakh after five years. The clerk takes depreciation of ₹ 6 lakh a year off the cash flows and also takes the ₹ 40 lakh off at the start. What is the effect on the sheet?',
    correct: 'Net present value is too low, as the cost is counted twice',
    wrong: [
      err('Net present value is right, as each year must bear its part of the cost', 'Used a rule of the books.', 'In cash, the whole price is paid at the start.', true),
      err('Net present value is too high, as depreciation is added back', 'Took the direction the wrong way round.', 'The clerk takes it off and does not add it back.'),
      err('Net present value is right only if the machine is sold as planned', 'Looked at another point.', 'The double count is there whatever the sale brings.'),
    ],
    why: 'The ₹ 40 lakh is the payment. Depreciation should enter only through the tax it saves.',
  },
  {
    stem: 'A maker of ovens plans a cheaper model. Half of its buyers would otherwise buy the maker’s dear model. The sales head leaves this out, as “each product has its own sheet”. A rival plans no such model. What is wrong?',
    correct: 'The lost sales of the dear model happen only through the project',
    wrong: [
      err('Nothing is wrong: the lost sales belong to the sheet of the dear model', 'Looked at products and not at the firm.', 'The board decides for the firm. For the firm, this cash is lost through the cheap model.', true),
      err('The lost sales should be charged at the full price of the dear model', 'Charged too much.', 'The variable cost of these ovens is saved.'),
      err('Half of the cost of the cheap model should be moved to the dear one', 'Moved costs about.', 'This changes no cash.'),
    ],
    why: 'Only two futures of the whole firm show the effect: one with the cheap model, one without it.',
  },
  {
    stem: 'A project needs working capital of ₹ 50 lakh for six years. The project head writes: “We get it all back, so I have left it out.” Money costs 14%, and the factor for year 6 is 0.456. What does the omission do?',
    correct: 'It hides a cost of about ₹ 27 lakh in money of today',
    wrong: [
      err('It hides a cost of about ₹ 23 lakh in money of today', 'Took the worth of what comes back.', '50 × 0.456 is what the return is worth. The cost is the rest.', true),
      err('It hides a cost of ₹ 50 lakh in money of today', 'Forgot the return.', 'The money does come back in year 6.'),
      err('It hides nothing, as a sum that comes back costs nothing', 'Forgot the time.', '₹ 50 lakh in six years is not ₹ 50 lakh today.'),
    ],
    why: '50 − 50 × 0.456 = 27.2. Money that comes back late costs the return it could have earned.',
  },
  {
    stem: 'A bakery with little profit finds that a new oven has a net present value of ₹ 3 lakh. The sheet lets the large tax loss of year 1 save tax at once. What should be checked first?',
    correct: 'Whether the bakery has enough other profit to use the loss in year 1',
    wrong: [
      err('Whether the loss of year 1 also appears in the bakery’s own books', 'Looked at the books.', 'Books and tax can differ. What counts is when tax is saved.', true),
      err('Whether the oven could be paid for by a loan and not by own money', 'Changed the question.', 'The way of paying does not tell when the loss can be used.'),
      err('Whether the oven brings a profit in year 1, so that no loss arises', 'Asked for another project.', 'The loss is a fact of the plan. The question is what it is worth.'),
    ],
    why: 'If the loss has to wait for later profits, the tax saving is worth less, and ₹ 3 lakh can melt away.',
  },
  {
    stem: 'Two sheets for the same replacement disagree. Sheet 1 takes the new machine’s flows less those of the old one, over 5 years. Sheet 2 takes the new machine’s flows alone and compares them with nil. The old machine can run on. Which sheet answers the question whether to replace?',
    correct: 'Sheet 1, as the other future is the old machine and not nothing',
    wrong: [
      err('Sheet 2, as the old machine is paid for and costs nothing', 'Forgot what the old machine still brings.', 'It earns cash too, and it could be sold.', true),
      err('Sheet 2, as mixing two machines makes the figures unclear', 'Judged by looks.', 'The question is about the difference between the two.'),
      err('Both, as they must lead to the same advice in the end', 'Took different questions for one.', 'A new machine can beat nothing and still lose against the old one.'),
    ],
    why: 'Sheet 2 only shows that the new machine is better than closing the work. The real rival is the old machine.',
  },
  {
    stem: 'A state offers a textile firm ₹ 60 lakh toward a boiler, paid two years after the purchase. The firm puts ₹ 60 lakh into the sheet as a flow of today and reckons depreciation for tax on the full price. In that state the grant lowers the cost for tax. What is the effect?',
    correct: 'The boiler looks better than it is, for two reasons',
    wrong: [
      err('The boiler looks better than it is, for the date of the grant only', 'Saw one of two points.', 'Depreciation on the part paid by the state is not allowed.', true),
      err('The boiler looks worse than it is, as grants should not be counted', 'Took the direction the wrong way round.', 'The grant is cash that comes because of the project, so it counts.'),
      err('The two mistakes cancel, as one is a sum and the other a saving', 'Hoped for luck.', 'Both make the figure too high.'),
    ],
    why: 'A grant two years later is worth less today, and it takes tax savings away. Both lower the true value.',
  },
  {
    stem: 'For a project of 4 years, a machine is written off for tax by equal amounts over 8 years. The analyst stops all flows after year 4 and puts in the sale price of the machine without tax. The price is far below the value for tax. Which flow has been forgotten?',
    correct: 'The tax saved by the loss on the sale',
    wrong: [
      err('The depreciation of years 5 to 8', 'Went on after the sale.', 'A machine that is sold is no longer written off by the firm.', true),
      err('The tax on the gain on the sale', 'Took the direction the wrong way round.', 'The price is below the value for tax, so there is no gain.'),
      err('The interest on the value that is left', 'Added a cost of money.', 'The discount rate takes care of this.'),
    ],
    why: 'Half of the cost is not yet written off. If the machine brings less than that, the difference is a loss, which saves tax if there are profits.',
  },
  {
    stem: 'A toy firm runs its moulds for 60% of the time. A new toy would need 25% of the time. The accounts want to charge the new toy with 25% of the cost of the moulds. The moulds have no other buyer or use. What should the project bear?',
    correct: 'Nothing for the moulds, only cash costs that come with the toy',
    wrong: [
      err('25% of the cost of the moulds, as it uses 25% of the time', 'Divided a cost that does not change.', 'The time is free, and nothing is given up.', true),
      err('The full cost of the moulds, as the toy could not be made without them', 'Charged a past payment.', 'The moulds are there already.'),
      err('The cost of new moulds, as the old ones will be worn out one day', 'Went too far.', 'This would be right only if the new toy made the firm buy moulds earlier.'),
    ],
    why: 'Free time costs nothing as long as nobody else wants it. If sales of the other toys grow and the time gets short, the answer changes.',
  },
  {
    stem: 'A tax adviser says: “Accelerated depreciation saves our American branch ₹ 20 lakh more tax than equal amounts.” The table shows that both methods write off the same cost, at the same tax rate. What did the adviser probably mean?',
    correct: '₹ 20 lakh more in the first years, which later years take back',
    wrong: [
      err('₹ 20 lakh more over the whole life, as the percentages are higher', 'Looked at the first lines of the table.', 'The later percentages are lower, and the sum is 100% either way.', true),
      err('₹ 20 lakh more in money of today, as tax is a yearly payment', 'Took a plain sum for a present value.', 'The adviser speaks of tax saved. The gain today is only the interest on it.'),
      err('₹ 20 lakh more profit in the books, as depreciation is higher', 'Took the direction the wrong way round.', 'Higher depreciation lowers the profit in the books.'),
    ],
    why: 'The total saving is equal. The branch gains by having the cash earlier, and the present value of this is far below ₹ 20 lakh.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V01.what-to-do-with-this-line', conceptId: 'c1', difficulty: 'easy', cats: LINES, items: FILE, ask: 'What should be done with this item when the project is judged?', hints: ['Would the firm have more or less cash because of the project?'] }) as Template,
  factTemplate({ id: 'V01.true-of-chances-given-up', conceptId: 'c2', difficulty: 'easy', about: 'chances given up and effects on other products', facts: GIVEN_UP, hints: ['Compare the whole firm with the project and without it.'] }) as Template,
  matchTemplate({ id: 'V01.match-project-terms', conceptId: 'c5', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: PAIRS, hints: ['Start with the one you are sure of.'] }) as Template,
  statementsTemplate({ id: 'V01.three-statements-on-dates', conceptId: 'c3', difficulty: 'medium', about: 'working capital and the date of the tax', facts: DATES, hints: ['Ask for each flow: on which day does the cash move?'] }) as Template,
  sceneTemplate({ id: 'V01.advice-on-a-project-file', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Which cash changes from today on, and when?'] }) as Template,
  tfTemplate({ id: 'V01.tf-depreciation-for-tax', conceptId: 'c5', difficulty: 'medium', facts: SYSTEMS, hints: ['Think of the tax saved and its date.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
