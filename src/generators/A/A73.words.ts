/** A73 word templates: the form, heads of income and expense, what is shown apart, tax and the use of profit, and managerial remuneration. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, err, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A73.shared';

// ---------------------------------------------------------------- c1: the form

const FORM: Fact[] = [
  fact('Expenses are grouped by their nature, so factory wages and office salaries stand on one line.', 'Expenses are grouped by their function, so factory wages and office salaries stand on separate lines.', 'The form asks what the money was spent on: materials, staff, finance and so on.'),
  fact('Total income is revenue from operations and other income together.', 'Total income is revenue from operations less the cost of materials consumed.', 'It is line III of the form, before any expense is deducted.'),
  fact('Figures of the year before are given beside those of the current year.', 'Figures of the year before are given only when they are higher than those of the current year.', 'Comparative figures are needed for every item, except in the first statements of a new company.'),
  fact('The unit chosen for rounding, such as lakhs, is used throughout the financial statements.', 'The unit chosen for rounding, such as lakhs, may change from note to note.', 'A reader could not follow a statement in lakhs with notes in thousands.'),
  fact('A company with a total income of ₹ 150 crore may round to lakhs, millions or crores.', 'A company with a total income of ₹ 150 crore may round to hundreds or thousands.', 'From a total income of ₹ 100 crore upwards, hundreds and thousands are too fine.'),
  fact('A company with a total income of ₹ 40 crore may round to thousands.', 'A company with a total income of ₹ 40 crore has to round to crores.', 'Below ₹ 100 crore, figures may be rounded to hundreds, thousands, lakhs or millions.'),
  fact('Exceptional items are deducted after the total of expenses.', 'Exceptional items are included in other expenses, with no line of their own.', 'Readers can then see the result of the year with and without them.'),
  fact('An accounting standard prevails where it asks for something different from Schedule III.', 'Schedule III prevails where an accounting standard asks for something different.', 'The Schedule itself says that its requirements are modified to follow the standards and the Act.'),
  fact('Gross profit is not a line of the prescribed statement.', 'Gross profit is the first sub-total of the prescribed statement.', 'The form groups expenses by nature, so it has no cost of goods sold and no gross profit.'),
  fact('Earnings per equity share stand at the foot of the statement.', 'Earnings per equity share stand in the Balance Sheet, below share capital.', 'Basic and diluted figures are the last lines, after the profit for the period.'),
];

const form = twoMarks(factTemplate({ id: 'A73.true-the-form-of-the-statement', conceptId: 'c1', difficulty: 'easy', about: 'the Statement of Profit and Loss under Division I of Schedule III', facts: FORM, hints: ['Picture the form from revenue at the top to earnings per share at the foot.'] }));

const ROUNDING: Scene[] = [
  {
    stem: 'For 2026-27 a company has revenue from operations of ₹ 96 crore and other income of ₹ 7 crore. To which units may its financial statements be rounded?',
    correct: 'Lakhs, millions or crores',
    wrong: [
      err('Hundreds, thousands, lakhs or millions', 'Looked at revenue alone.', 'Total income is ₹ 103 crore, which is above the line of ₹ 100 crore.', true),
      err('Thousands, lakhs, millions or crores', 'Mixed the two lists.', 'Thousands belong only to companies with a total income below ₹ 100 crore.'),
      err('Whole rupees only', 'Thought that rounding is not allowed.', 'Rounding is required, and the choice of units depends on total income.'),
    ],
    why: 'Total income is ₹ 96 crore + ₹ 7 crore = ₹ 103 crore. From ₹ 100 crore, the units are lakhs, millions or crores.',
  },
  {
    stem: 'For 2026-27 a company has revenue from operations of ₹ 88 crore and other income of ₹ 5 crore. Which unit may it NOT use for rounding?',
    correct: 'Crores',
    wrong: [
      err('Thousands', 'Applied the list for larger companies.', 'With a total income of ₹ 93 crore, thousands may be used.', true),
      err('Lakhs', 'Thought that lakhs belong only to larger companies.', 'Lakhs are in both lists.'),
      err('Millions', 'Thought that millions belong only to larger companies.', 'Millions are in both lists.'),
    ],
    why: 'Total income is ₹ 93 crore, below ₹ 100 crore. The units are then hundreds, thousands, lakhs or millions.',
  },
  {
    stem: 'A company has a total income of ₹ 64 crore. It shows its Statement of Profit and Loss in lakhs and wants to give the notes in thousands. What is the position?',
    correct: 'It must use one unit in the statements and the notes',
    wrong: [
      err('It may, as both units are open to a company of its size', 'Looked at the list of units only.', 'Both units are open to it, but one has to be used throughout.', true),
      err('It may, if the notes say which unit is used', 'Thought that a heading is enough.', 'The rule asks for one unit in all the financial statements.'),
      err('It must use crores in both places', 'Applied a unit for larger companies.', 'Crores are for a total income of ₹ 100 crore or more.'),
    ],
    why: 'Once a unit is chosen, it is used uniformly in the financial statements, and the notes are a part of them.',
  },
  {
    stem: 'Total income of a company was ₹ 98 crore last year and is ₹ 109 crore this year. Last year’s statements were in thousands. What does the company do this year?',
    correct: 'It moves to lakhs, millions or crores for both years’ figures',
    wrong: [
      err('It stays with thousands, to match last year', 'Put consistency above the rule.', 'At ₹ 109 crore, thousands are no longer in the list.', true),
      err('It gives this year in lakhs and last year in thousands', 'Used two units side by side.', 'One unit is used throughout, so last year’s figures are restated in it.'),
      err('It stays with thousands until total income falls below ₹ 100 crore again', 'Read the limit the wrong way.', 'Thousands are open to a company below ₹ 100 crore, and this company is above it.'),
    ],
    why: 'Total income of ₹ 100 crore or more calls for lakhs, millions or crores. The comparative figures follow the same unit.',
  },
  {
    stem: 'A trader prepares a statement that shows sales, cost of goods sold, gross profit, selling expenses and office expenses. Why is this not the form of Division I?',
    correct: 'Division I groups expenses by nature and has no gross profit',
    wrong: [
      err('Division I groups expenses by function and has no selling expenses', 'Turned the two bases round.', 'Selling and office expenses are functions. The form uses nature.', true),
      err('Division I puts expenses first and income after them', 'Changed the order of the form.', 'Revenue from operations is the first line.'),
      err('Division I shows only totals, without heads of expense', 'Thought that the form has no heads.', 'It has seven heads of expense on its face.'),
    ],
    why: 'Cost of goods sold, selling and office expenses are functions. The prescribed heads, such as materials and employee benefits, are natures.',
  },
  {
    stem: 'For 2026-27 a company has a total income of exactly ₹ 100 crore. To which units may its financial statements be rounded?',
    correct: 'Lakhs, millions or crores',
    wrong: [
      err('Hundreds, thousands, lakhs or millions', 'Took ₹ 100 crore as below the line.', 'The first list is for a total income of less than ₹ 100 crore.', true),
      err('Either list, as the company stands on the line', 'Thought that the line itself is left open.', 'The second list begins at ₹ 100 crore.'),
      err('Crores only', 'Gave the largest unit alone.', 'Lakhs and millions are open to it as well.'),
    ],
    why: 'Less than ₹ 100 crore has one list, and ₹ 100 crore or more has the other. This company falls in the second.',
  },
  {
    stem: 'A company was formed on 1 May 2026 and prepares its first financial statements on 31 March 2027. What about the column for the year before?',
    correct: 'It is left out, as these are the first statements',
    wrong: [
      err('It is filled with the budget of the first year', 'Put plans in place of results.', 'The column is for actual figures of the earlier period, and there are none.', true),
      err('It is filled with the figures of a similar company', 'Borrowed another company’s figures.', 'Comparative figures are those of the company itself.'),
      err('The company waits a year before it prepares statements', 'Thought that no statement is possible without a comparison.', 'The first statements are prepared with one column of figures.'),
    ],
    why: 'Comparative figures are required in every year except for the first financial statements after the company is formed.',
  },
  {
    stem: 'A shipping company thinks that readers cannot follow its results unless hire charges of ships stand on the face of the Statement of Profit and Loss. Division I has no such line. What may it do?',
    correct: 'Add the line on the face, as it helps readers to understand the results',
    wrong: [
      err('Nothing, as no line can be added to the prescribed form', 'Took the form as closed.', 'The form sets the least that must be shown. Lines may be added or replaced where that is relevant.', true),
      err('Drop the line for other expenses and use its place', 'Thought that lines must stay equal in number.', 'A line can be added without dropping one that still holds expenses.'),
      err('Prepare a second statement for shareholders without notes', 'Split the reporting in two.', 'There is one statement, with notes that are cross-referenced.'),
    ],
    why: 'The Schedule gives minimum requirements. Line items and sub-totals are added when they are relevant to understanding the results or the needs of an industry.',
  },
  {
    stem: 'The face of a Statement of Profit and Loss shows other expenses of ₹ 46 lakh. A shareholder wants to know how much of it is rent. Where is that found?',
    correct: 'In the note whose number stands beside other expenses',
    wrong: [
      err('On the face, in brackets below other expenses', 'Looked for details on the face.', 'The face carries the main heads, and the notes carry the details.', true),
      err('Nowhere, as rent is not disclosed', 'Thought that the split is not required.', 'Rent is one of the expenses that the notes show separately.'),
      err('In the Balance Sheet, under other current liabilities', 'Mixed the expense with rent that is unpaid.', 'The Balance Sheet shows only rent still owed at the year-end.'),
    ],
    why: 'Each item on the face is cross-referenced to its note, and rent is in the list of expenses shown separately there.',
  },
];
const rounding = twoMarks(sceneTemplate({ id: 'A73.units-and-layout', conceptId: 'c1', difficulty: 'medium', scenes: ROUNDING, hints: ['Total income decides the units. The nature of an expense decides its line.'] }));

// ---------------------------------------------------------------- c2: kinds of income

type Income = 'sale' | 'operating' | 'other' | 'none';
const INCOMES = {
  sale: { label: 'Sale of products or services', means: 'This head covers what the company makes, trades in or does for customers.' },
  operating: { label: 'Other operating revenue', means: 'This head takes sums that arise from the main activity, but not from selling the products or services themselves.' },
  other: { label: 'Other income', means: 'This head takes what comes from outside the main activity: interest, dividends, gains on investments and the like.' },
  none: { label: 'Not income of the year', means: 'Money received as capital, as a loan, for the government or in advance is not income.' },
} as const;
const INCOME_ITEMS: Item<Income>[] = [
  item('A furniture maker sells the sawdust and offcuts of its workshop.', 'operating', 'other', 'Scrap arises from the main activity of a maker, though it is not a product.'),
  item('A textile mill earns export incentives on the cloth it ships abroad.', 'operating', 'other', 'The incentive comes with its main activity, but it is not the price of the cloth.'),
  item('A cement company lets out one floor of its office for a year, until it needs the space.', 'other', 'operating', 'Letting property is not its business, and the arrangement is for the time being.'),
  item('A company whose business is letting out warehouses receives rent for them.', 'sale', 'other', 'Letting is the service it sells, so the rent is its main revenue.'),
  item('A cable maker sells an old lorry above its book value.', 'other', 'operating', 'Selling lorries is not its business. The profit is non-operating.'),
  item('A pump maker charges customers for servicing pumps that it sold in earlier years.', 'sale', 'operating', 'Servicing is a service rendered to customers for a fee.'),
  item('A tile maker gets a dividend on shares of another company.', 'other', 'sale', 'A dividend is other income of a company that is not a finance company.'),
  item('A tyre maker earns interest on its fixed deposits.', 'other', 'operating', 'Interest is other income, unless the company is a finance company.'),
  item('A finance company earns interest on the loans it has given.', 'sale', 'other', 'Lending is its business, so interest is revenue from operations: it is what the company sells.'),
  item('A company receives share premium on a new issue.', 'none', 'other', 'It comes from shareholders as capital and goes to Securities Premium.'),
  item('A dealer collects GST from customers along with the price.', 'none', 'sale', 'The tax is collected for the government and is a liability until it is paid over.'),
  item('A coaching company collects fees in March for a course that runs from April to June.', 'none', 'sale', 'The service has not begun by the end of the year. The fees are income received in advance.'),
  item('A sugar mill sells molasses-stained sacks and empty drums left over from production.', 'operating', 'sale', 'Used packing and drums arise from the main activity, but they are not its product.'),
  item('A machine maker keeps the deposit of a customer who cancelled an order for a machine.', 'operating', 'other', 'It arises from the company’s dealings with its customers, but no machine was sold.'),
];
const incomeKind = twoMarks(classifyTemplate({ id: 'A73.kind-of-income', conceptId: 'c2', difficulty: 'easy', cats: INCOMES, items: INCOME_ITEMS, ask: 'Where does this amount go in the Statement of Profit and Loss under Division I?', hints: ['Ask what the company does for its living, and whether the money is its own.'] }));

// ---------------------------------------------------------------- c4: heads of expense

type Head = 'staff' | 'finance' | 'materials' | 'other';
const HEADS = {
  staff: { label: 'Employee benefits expense', means: 'This line covers salaries, wages, the employer’s contributions, share options and staff welfare.' },
  finance: { label: 'Finance costs', means: 'This line covers interest and the other costs of borrowing.' },
  materials: { label: 'Cost of materials consumed', means: 'This line covers what physically goes into the company’s own products.' },
  other: { label: 'Other expenses', means: 'This line takes in the expenses that no other line covers.' },
} as const;
const HEAD_ITEMS: Item<Head>[] = [
  item('Wages of workers on the factory floor', 'staff', 'materials', 'Expenses are grouped by nature, so factory wages stand with all other staff cost.'),
  item('The employer’s contribution to a gratuity fund', 'staff', 'other', 'Contributions to funds for the staff are a part of employee benefits.'),
  item('Meals served to workers below cost', 'staff', 'other', 'Staff welfare is a part of employee benefits.'),
  item('Salary of a whole-time director', 'staff', 'other', 'A whole-time director works under a contract of service and counts as an employee.'),
  item('Fee for a bank’s guarantee of the company’s debentures', 'finance', 'other', 'The company pays it in order to borrow, so it is another borrowing cost.'),
  item('Discount on issue of debentures, written off this year', 'finance', 'other', 'The discount is a cost of borrowing, spread over the life of the debentures.'),
  item('Interest on arrears of a cash credit account', 'finance', 'other', 'Interest on short-term and long-term borrowings alike is a finance cost.'),
  item('Steel sheets that a cabinet maker has cut and welded', 'materials', 'other', 'The steel has become a part of the cabinets.'),
  item('Zips bought from another firm and sewn into the company’s bags', 'materials', 'other', 'Bought-out parts that go into the product are materials.'),
  item('Fuel for the boiler of a dyeing works', 'other', 'materials', 'Fuel does not enter the cloth. Power and fuel is shown separately within this line.'),
  item('Lubricating oil and cleaning stores used by machines', 'other', 'materials', 'Stores help the machines run but do not enter the product.'),
  item('Sitting fees of directors who only attend board meetings', 'other', 'staff', 'Such directors are not employees.'),
  item('Fees of an engineer engaged as an independent consultant', 'other', 'staff', 'The consultant works under a contract for services, not as an employee.'),
  item('A debt of a customer written off as bad', 'other', 'finance', 'A bad debt is a loss on sales and not a cost of borrowing.'),
  item('Fire insurance of the factory', 'other', 'materials', 'Insurance has no line on the face. It is shown separately in the note.'),
];
const headOf = twoMarks(classifyTemplate({ id: 'A73.head-of-an-expense', conceptId: 'c4', difficulty: 'easy', cats: HEADS, items: HEAD_ITEMS, ask: 'Under which line of expenses does this go?', hints: ['Look at the nature of the expense, and not at the department.'] }));

const headMatch = twoMarks(
  matchTemplate({
    id: 'A73.match-line-and-content',
    conceptId: 'c4',
    difficulty: 'medium',
    intro: 'Match each line of the Statement of Profit and Loss with an amount that belongs to it.',
    heads: ['Line', 'Amount'],
    pairs: [
      ['Purchases of Stock-in-Trade', 'Ready-made fans that a fan maker buys and sells as they are'],
      ['Cost of materials consumed', 'Copper wire that a fan maker winds into motors'],
      ['Changes in inventories', 'Rise in unsold finished fans during the year'],
      ['Employee benefits expense', 'Cost of share options given to the staff'],
      ['Finance costs', 'Processing charge for a new bank loan'],
      ['Depreciation and amortisation expense', 'Year’s share of the cost of a software licence'],
      ['Other expenses', 'Repairs to the factory building'],
      ['Tax expense', 'Rise in a deferred tax liability'],
      ['Exceptional items', 'A very large sum paid to settle a court case'],
    ],
    hints: ['Start with the pair that you are sure of.'],
  }),
);

// ---------------------------------------------------------------- c5: exceptional items and disclosures

type Nature = 'exceptional' | 'extraordinary' | 'prior' | 'normal';
const NATURES = {
  exceptional: { label: 'An exceptional item', means: 'An exceptional item comes from ordinary activities, but its size or nature calls for a line of its own.' },
  extraordinary: { label: 'An extraordinary item', means: 'An extraordinary item is clearly outside the ordinary activities and is not expected to recur often.' },
  prior: { label: 'A prior period item', means: 'A prior period item corrects an error or an omission in the statements of an earlier year.' },
  normal: { label: 'A normal item of this year', means: 'A normal item is part of the usual run of the business and needs no separate place.' },
} as const;
const NATURE_ITEMS: Item<Nature>[] = [
  item('An earthquake destroys a warehouse of a rice trader.', 'extraordinary', 'exceptional', 'An earthquake has nothing to do with trading in rice and is not expected to recur often.'),
  item('A foreign government takes over the company’s only branch in that country, without payment.', 'extraordinary', 'exceptional', 'The seizure of property is outside the ordinary activities.'),
  item('A company closes one of its two plants and pays very large sums to the workers who leave.', 'exceptional', 'extraordinary', 'Reorganising its plants is a part of doing business, but the size calls for a separate line.'),
  item('A company sells its head office and moves to a rented one. The gain is a third of the year’s profit.', 'exceptional', 'extraordinary', 'Selling an asset is within ordinary activities. The size makes it exceptional.'),
  item('A court case over a patent is settled for a sum far above the usual legal costs.', 'exceptional', 'extraordinary', 'Disputes are part of doing business, and the size calls for separate disclosure.'),
  item('A stock of phones that fell out of fashion is written down by an amount that wipes out half the profit.', 'exceptional', 'extraordinary', 'Writing stock down to what it will fetch is ordinary. Its size and effect are not.'),
  item('An invoice for repairs done last year was left out of last year’s books by mistake.', 'prior', 'normal', 'Last year’s statements left out an expense of that year.'),
  item('Last year’s closing stock was added up wrongly, which is found this year.', 'prior', 'normal', 'An arithmetical mistake in earlier statements is corrected now.'),
  item('A machine expected to last ten years is now expected to last only seven in all.', 'normal', 'prior', 'A new estimate is not the correction of an error. The change acts on this year and later years.'),
  item('A customer who owed a sum of the usual size is declared insolvent in the year.', 'normal', 'exceptional', 'Bad debts of the usual size happen every year to a company that sells on credit.'),
  item('Wages are raised from this year under a new agreement with the staff.', 'normal', 'exceptional', 'A rise in wages is a normal cost of the year.'),
  item('Depreciation on a building was not charged two years ago, by oversight.', 'prior', 'normal', 'The omission belongs to an earlier year’s statements.'),
];
const natureOf = twoMarks(classifyTemplate({ id: 'A73.exceptional-extraordinary-or-prior', conceptId: 'c5', difficulty: 'medium', cats: NATURES, items: NATURE_ITEMS, ask: 'What is this for a company that follows Division I and AS 5?', hints: ['Is it outside the business altogether, or only unusually large?', 'A mistake of an earlier year differs from a new estimate.'] }));

const NOTES: Fact[] = [
  fact('Payments to the auditor are split into audit, taxation, company law, management and other services, and expenses repaid.', 'Payments to the auditor are given as one total, whatever they were for.', 'The split lets shareholders judge how independent the auditor is.'),
  fact('A company covered by section 135 shows the amount it had to spend on social responsibility, the amount spent and any shortfall.', 'A company covered by section 135 shows spending on social responsibility only when there is a shortfall.', 'The note also gives the reason for a shortfall, the earlier shortfall and the nature of the activities.'),
  fact('Income admitted in a tax search that was never entered in the books is disclosed in the notes.', 'Income admitted in a tax search is left out of the notes, as it concerns only the tax office.', 'The company also says whether that income and the related assets have now been recorded.'),
  fact('A company that dealt in a virtual currency gives its profit or loss on it and the amount held.', 'A company that dealt in a virtual currency gives a note only when it made a loss.', 'The note covers any trading or investing in it during the year, and deposits taken for that purpose.'),
  fact('Power and fuel, rent and insurance are each shown separately in the notes.', 'Power and fuel, rent and insurance may be given as one sum under miscellaneous expenses.', 'They are in a list of expenses that need separate disclosure.'),
  fact('Repairs to buildings are shown apart from repairs to machinery.', 'Repairs to buildings and machinery are always given as a single figure.', 'The list names the two kinds of repair as separate items.'),
  fact('Spending on social responsibility is charged in arriving at profit before tax.', 'Spending on social responsibility is deducted from reserves, as a use of profit.', 'It is an expense of the year. The law only measures it by past profits.'),
  fact('The employer’s contribution to provident fund is shown apart from salaries and wages in the note.', 'The employer’s contribution to provident fund is given in the note on finance costs.', 'The note on employee benefits has four parts: salaries, contributions, share options and welfare.'),
];
const notes = twoMarks(statementsTemplate({ id: 'A73.statements-on-the-notes', conceptId: 'c5', difficulty: 'complex', about: 'the notes to the Statement of Profit and Loss under Division I', facts: NOTES, hints: ['Judge each statement alone. The notes give more detail than the face, not less.'] }));
const notesTf = twoMarks(tfTemplate({ id: 'A73.tf-notes-and-form', conceptId: 'c5', difficulty: 'easy', facts: [...NOTES, ...FORM.slice(0, 4)], hints: ['Would a reader need this to understand the year’s result?'] }));

// ---------------------------------------------------------------- c6: tax and the use of profit

const USE: Fact[] = [
  fact('A transfer to General Reserve is shown under Surplus in the note on Reserves and Surplus.', 'A transfer to General Reserve is deducted before the profit for the period.', 'It moves profit from one reserve to another and does not change the profit.'),
  fact('A company may declare a dividend without first moving a fixed share of profit to reserves.', 'A company must move 10% of its profit to reserves before it declares a dividend.', 'The Companies Act, 2013 leaves the amount to the company.'),
  fact('A final dividend proposed after the year-end is given in the notes and is not provided for.', 'A final dividend proposed after the year-end is charged in the statement as a provision.', 'On the reporting date the shareholders had not yet declared it, so there was no liability.'),
  fact('Deferred tax is a part of tax expense, though no tax is paid on it this year.', 'Deferred tax is left out of tax expense until the tax is paid.', 'It is the tax effect of timing differences between the books and the tax return.'),
  fact('A short provision for last year’s tax raises this year’s tax expense.', 'A short provision for last year’s tax is corrected by changing last year’s figures.', 'It came to light this year, when the assessment was completed, and it is not an error of last year.'),
  fact('Interest on debentures is deducted before profit before tax is reached.', 'Interest on debentures is shown after profit after tax, beside the dividend.', 'Interest is a cost of borrowing and is due whether or not there is a profit.'),
  fact('An interim dividend paid in the year reduces Surplus and leaves the profit for the period unchanged.', 'An interim dividend paid in the year reduces the profit for the period.', 'It is a distribution of profit to shareholders.'),
  fact('Advance tax is set against the provision for tax in the Balance Sheet.', 'Advance tax is added to the current tax charge of the year.', 'It is a payment towards the tax, and the charge is the tax itself.'),
];
const useOfProfit = twoMarks(statementsTemplate({ id: 'A73.statements-on-tax-and-reserves', conceptId: 'c6', difficulty: 'medium', about: 'tax, reserves and dividends of a company under Division I', facts: USE, hints: ['Which of these measure profit, and which share it out?'] }));

// ---------------------------------------------------------------- c7: section 198 and section 197

type Credit = 'given' | 'refused' | 'deducted' | 'kept';
const CREDITS = {
  given: { label: 'Credit is given for it', means: 'Receipts of a revenue nature and government subsidies count as income in this calculation.' },
  refused: { label: 'Credit is not given for it', means: 'Capital profits and gains that have not been realised do not count as income in this calculation.' },
  deducted: { label: 'It is deducted', means: 'Usual working charges, interest and sums due under a legal liability are deducted.' },
  kept: { label: 'It is not deducted', means: 'Income tax, voluntary payments and capital losses are not deducted.' },
} as const;
const CREDIT_ITEMS: Item<Credit>[] = [
  item('A subsidy received from the State Government', 'given', 'refused', 'Bounties and subsidies from a government or public authority count, unless the Central Government directs otherwise.'),
  item('Profit on a lorry sold below its original cost, up to the amount of past depreciation', 'given', 'refused', 'The excess over written down value counts so far as it only gives back depreciation.'),
  item('Premium received on an issue of shares by a manufacturing company', 'refused', 'given', 'Premium on the company’s own shares is a capital receipt.'),
  item('Profit on the re-issue of forfeited shares', 'refused', 'given', 'It comes from dealings in the company’s own shares.'),
  item('Rise in the value of land on revaluation', 'refused', 'given', 'A gain on revaluation has not been realised.'),
  item('Profit on the sale of one of the company’s undertakings', 'refused', 'given', 'The sale of an undertaking or a part of it gives a capital profit.'),
  item('Interest on the company’s debentures', 'deducted', 'kept', 'Interest on debentures and on secured and unsecured loans is deducted.'),
  item('A customer’s debt that became bad and was written off', 'deducted', 'kept', 'Debts written off during the year are deducted.'),
  item('Damages paid under a court order for breach of a contract', 'deducted', 'kept', 'The company was legally bound to pay.'),
  item('Repairs to a factory shed, not of a capital nature', 'deducted', 'kept', 'Ordinary repairs are deducted, for movable and immovable property alike.'),
  item('Income tax on the profits of the year', 'kept', 'deducted', 'The limits are worked on profit before income tax.'),
  item('A payment to a former supplier made out of goodwill, with no duty to pay', 'kept', 'deducted', 'Compensation or payments made by choice are left in the profit.'),
  item('A capital loss on selling one of the company’s undertakings', 'kept', 'deducted', 'As a capital profit is not counted, a capital loss is not counted either.'),
];
const creditOf = twoMarks(classifyTemplate({ id: 'A73.item-in-the-section-198-profit', conceptId: 'c7', difficulty: 'complex', cats: CREDITS, items: CREDIT_ITEMS, ask: 'How is this treated when the net profits for managerial remuneration are worked out under section 198?', hints: ['First decide whether it is income or a charge. Then ask whether it is of a revenue nature.'] }));

const PAY: Fact[] = [
  fact('The overall limit on managerial remuneration applies to public companies.', 'The overall limit on managerial remuneration applies to private and public companies alike.', 'Section 197 opens with the words about a public company.'),
  fact('Sitting fees for board meetings are outside the percentage limits.', 'Sitting fees for board meetings use up a part of the percentage limits.', 'The section says that the percentages are exclusive of fees for attending meetings.'),
  fact('The overall limit is 11% of the net profits worked out under section 198.', 'The overall limit is 11% of the profit after tax in the Statement of Profit and Loss.', 'Section 198 lists what is counted and what is not. Income tax, for one, is not deducted.'),
  fact('More than 5% can be paid to one managing director if a special resolution allows it.', 'More than 5% can never be paid to one managing director.', 'The limits for each group may be crossed with the approval of the company by special resolution.'),
  fact('A director who has drawn more than the limit has to refund the excess.', 'A director who has drawn more than the limit may keep the excess.', 'The excess is held in trust for the company and is refunded within two years, or sooner if the company says so.'),
  fact('A company with no profits, or too little, looks to Schedule V for what it may pay.', 'A company with no profits, or too little, may pay its managing director nothing.', 'Schedule V sets what may be paid when profits are absent or inadequate.'),
  fact('Two whole-time directors share a limit of 10% between them.', 'Two whole-time directors have a limit of 10% each.', 'Where there is more than one such director, 10% is for all of them and the manager together.'),
  fact('Directors’ remuneration is not deducted when the net profits for the limits are worked out.', 'Directors’ remuneration is deducted before the limits are worked out.', 'The profits are taken before the payment that they limit.'),
];
const pay = twoMarks(factTemplate({ id: 'A73.true-managerial-remuneration', conceptId: 'c7', difficulty: 'medium', about: 'managerial remuneration under the Companies Act, 2013', facts: PAY, hints: ['Ask which company, which profit and which persons the rule speaks of.'] }));

export const wordTemplates: Template[] = [form, rounding, incomeKind, headOf, headMatch, natureOf, notes, notesTf, useOfProfit, creditOf, pay];
