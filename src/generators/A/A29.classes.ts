/** A29 word templates on capital against revenue: hard payments, receipts, and what a wrong class does to two years. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c4: expenditure

const payment = classifyTemplate({
  id: 'A29.where-a-payment-goes',
  conceptId: 'c4',
  difficulty: 'easy',
  ask: 'A company that follows AS 10 and AS 26 makes this payment. What is it?',
  hints: ['Does an asset come from it that the company controls? If so, can you touch it? If not, has the company used something up?'],
  cats: {
    tangible: { label: 'Part of the cost of a tangible asset', means: 'Only the costs of buying or building such an asset, or of making it ready, belong here.' },
    intangible: { label: 'Cost of an intangible asset', means: 'Only a right or a thing without physical form that the company controls for years belongs here.' },
    expense: { label: 'An expense', means: 'Expenses are costs that are used up in running the business, or that leave no asset under its control.' },
    neither: { label: 'Neither an asset nor an expense', means: 'Only payments that settle a debt or go to the owners belong here.' },
  },
  items: [
    item('Fee of an architect for the plans of a new warehouse that is being built', 'tangible', 'expense', 'Without the plans there would be no warehouse. The fee is directly connected with building it.'),
    item('Stamp duty and registration for a plot of land', 'tangible', 'intangible', 'The duty has to be paid to get the land, so it belongs to the cost of the land.'),
    item('Wages of the company’s own workers for the weeks in which they built a storeroom', 'tangible', 'expense', 'The wages were used up in making an asset, and are added to its cost.'),
    item('Price of a patent bought from an inventor, with eight years to run', 'intangible', 'tangible', 'The company controls a right that will serve it for years.'),
    item('Payment for a licence to use a brand name for six years', 'intangible', 'expense', 'The right can be used for six years, and is written off over them.'),
    item('Price of ready-made accounting software that will be used for five years', 'intangible', 'tangible', 'The programs have no physical form, and the company controls their use.'),
    item('Newspaper advertisements for a new product that should sell for years', 'expense', 'intangible', 'Under AS 26, advertising creates no asset that the company controls.'),
    item('Course for the workers who will use a new machine', 'expense', 'tangible', 'The machine is ready without it. AS 10 keeps staff training out of its cost.'),
    item('Moving three machines to another factory of the company', 'expense', 'tangible', 'AS 10 leaves out the cost of relocating operations. The machines are what they were.'),
    item('Legal fees for forming the company', 'expense', 'intangible', 'AS 26 treats them as costs of starting up, which are charged when they arise.'),
    item('Repayment of a bank loan, without interest', 'neither', 'expense', 'A debt becomes smaller. Nothing has been used up.'),
    item('Payment to suppliers for goods bought and entered last month', 'neither', 'expense', 'The purchase was entered when the goods came. Now the debt is settled.'),
    item('Dividend paid to the shareholders', 'neither', 'expense', 'It distributes profit that has been earned. It is not a cost of earning it.'),
  ],
});

const CASES: Scene[] = [
  {
    stem: 'A firm buys a used van for ₹ 3,00,000. The engine does not run. The firm has it repaired for ₹ 70,000 before the van is used for the first time. How is the repair treated?',
    correct: 'It is added to the cost of the van',
    wrong: [
      err('It is an expense, as every repair is', 'Judged by the word “repair”.', 'The van could not be used without this work, and the low price reflected it.', true),
      err('It is half cost of the van and half expense', 'Split it without a reason.', 'The whole work was needed to make the van ready.'),
      err('It is set against the price as a discount', 'Took a payment for a saving.', 'The firm paid the garage in addition to the seller.'),
    ],
    why: 'What it takes to bring an asset into working condition for the first time is part of its cost.',
  },
  {
    stem: 'A stranger claims in court that a company’s land belongs to the stranger. The company pays ₹ 1,50,000 to a lawyer and wins. How is the fee treated?',
    correct: 'It is an expense, as the company owns no more than before',
    wrong: [
      err('It is added to the land, as the title is now safer', 'Took the defence of an asset for an improvement.', 'The company had a good title before.', true),
      err('It is an intangible asset, as the judgment lasts for ever', 'Took a long effect for an asset.', 'The judgment confirms a right and creates none.'),
      err('It is a loss that is charged to capital', 'Kept it out of profit.', 'It is a cost of keeping the business in order.'),
    ],
    why: 'The fee preserves the asset as it was. Legal fees for buying the land would have been different.',
  },
  {
    stem: 'A company has wooden huts put up on a building site to store cement. They cost ₹ 80,000 and are sold for ₹ 15,000 when the factory is ready. What is the effect on the factory?',
    correct: '₹ 65,000 is added to its cost',
    wrong: [
      err('Nothing, as the huts are gone', 'Looked for the huts themselves.', 'They were needed to build the factory, and the factory remains.', true),
      err('₹ 80,000 is added to its cost', 'Forgot the money that came back.', 'The site cost the company only what was not recovered.'),
      err('₹ 15,000 is deducted from its cost', 'Took the sale without the cost.', 'Both belong together.'),
    ],
    why: 'Costs caused by building an asset belong to the asset, less what is recovered.',
  },
  {
    stem: 'The lift of an office building is worn out. A new lift for ₹ 12,00,000 takes its place and will last 15 years. The company follows AS 10. What is done?',
    correct: 'The new lift is an asset, and what is left of the old one is removed',
    wrong: [
      err('The new lift is an expense, as the building has a lift as before', 'Used the idea that a replacement only maintains.', 'AS 10 looks at the part itself: it is a large part with a life of its own.', true),
      err('The new lift is an asset, and the old one stays until it is written off', 'Left a scrapped part in the books.', 'The old lift is gone, so its carrying amount has to go too.'),
      err('The new lift is an expense, spread over 15 years as a deferred charge', 'Used an older idea.', 'The lift is an asset with a physical form.'),
    ],
    why: 'Under AS 10, the cost of replacing a significant part is recognised as an asset, and the replaced part is derecognised.',
  },
  {
    stem: 'A company moves its factory nearer to its suppliers. It pays ₹ 9,00,000 for taking down the machines, for transport and for setting them up again. Freight will fall for years. It follows AS 10. How is the amount treated?',
    correct: 'It is an expense of the year',
    wrong: [
      err('It is added to the machines, as they will earn more', 'Followed a rule that is still found in some books.', 'AS 10 names the cost of relocating operations among those that are not part of an asset.', true),
      err('It is added to the land of the new site', 'Looked for some asset nearby.', 'The land costs what was paid to get it.'),
      err('It is spread over the years of lower freight', 'Used the idea of deferred revenue expenditure.', 'A saving that is hoped for is not an asset that the company controls.'),
    ],
    why: 'The machines were already in working condition. Moving them gives no new asset.',
  },
  {
    stem: 'A dealer in used cars buys five cars for sale and a sixth for the dealer’s own deliveries. All six cost the same. How are they treated?',
    correct: 'Five are purchases, and one is a fixed asset',
    wrong: [
      err('All six are fixed assets, as a car lasts for years', 'Judged by the thing and not by its use.', 'Five of them are to be sold soon.', true),
      err('All six are purchases, as the dealer trades in cars', 'Judged by the trade only.', 'The sixth is kept for use.'),
      err('Five are purchases, and one is drawings', 'Took the dealer’s use for a private one.', 'Deliveries belong to the business.'),
    ],
    why: 'The purpose decides. The same thing can be stock for one use and an asset for another.',
  },
  {
    stem: 'A company opens a shop in a new town. It spends ₹ 5,00,000 on shelves, ₹ 2,00,000 on an opening campaign and ₹ 1,00,000 on training the new staff. How much becomes an asset under AS 10?',
    correct: '₹ 5,00,000',
    wrong: [
      err('₹ 8,00,000', 'Took all costs of opening together.', 'Advertising and training for a new location are not part of an asset.', true),
      err('₹ 6,00,000', 'Added the training.', 'The shelves are ready without trained staff.'),
      err('₹ 7,00,000', 'Added the campaign.', 'The campaign gives the company nothing that it controls.'),
    ],
    why: 'Only the shelves are things that the company controls and will use for years.',
  },
  {
    stem: 'A machine is insured on its way from the maker to the factory for ₹ 6,000. Afterwards it is insured against fire for ₹ 9,000 a year. How are the two premiums treated?',
    correct: 'The first is a cost of the machine, and the second is an expense',
    wrong: [
      err('Both are expenses, as insurance is an expense', 'Judged by the name of the payment.', 'The first premium was needed to get the machine to its place.', true),
      err('Both are costs of the machine, as they protect it', 'Judged by the thing that is insured.', 'The yearly cover belongs to running the business.'),
      err('The first is an expense, and the second is a cost of the machine', 'Exchanged the two.', 'Costs up to the time when the machine is ready belong to it. Later ones do not.'),
    ],
    why: 'The dividing line is the moment when the asset is ready for use at its place.',
  },
  {
    stem: 'A company spends ₹ 4,00,000 on painting the whole outside of a factory that it has used for years. This is ten times its usual cost of repairs. How is it treated?',
    correct: 'As an expense, disclosed separately if it is material',
    wrong: [
      err('As an asset, since the amount is unusual', 'Judged by the size.', 'The factory is what it was before, only clean.', true),
      err('As an asset, since the paint lasts more than a year', 'Judged by the time only.', 'Usual upkeep often lasts longer than a year and is still upkeep.'),
      err('As a charge to a capital reserve, to protect the profit', 'Looked for a way around profit.', 'Upkeep is a cost of running the business.'),
    ],
    why: 'Size does not change the class. It can be a reason to show the amount separately.',
  },
  {
    stem: 'A software firm has spent ₹ 7,00,000 on finding out whether a new kind of program could work at all. It is hopeful. It follows AS 26. How is the amount treated?',
    correct: 'As an expense of the research phase',
    wrong: [
      err('As an intangible asset, since the firm is hopeful', 'Took hope for proof.', 'In the research phase nobody can show that an asset will come.', true),
      err('As a prepaid expense until the program is sold', 'Carried it forward under another name.', 'Nothing has been paid for in advance. The work has been done.'),
      err('As an intangible asset once the firm makes a profit', 'Waited for profit as a test.', 'What was charged as research stays charged under AS 26.'),
    ],
    why: 'Research is charged at once. Costs of a later development phase become an asset only if strict conditions are met.',
  },
];
const cases = sceneTemplate({ id: 'A29.capital-or-revenue-in-hard-cases', conceptId: 'c4', difficulty: 'medium', scenes: CASES, hints: ['Is there an asset that the business controls, and was the cost needed to get it ready for use?'] });

const EXPENDITURE: Fact[] = [
  fact('A cost can be capital expenditure although it was paid as wages.', 'A cost that was paid as wages is revenue expenditure in every case.', 'Wages for building an asset are part of its cost.'),
  fact('The same article can be stock for one business and a fixed asset for another.', 'The nature of an article decides whether it is stock or a fixed asset.', 'The purpose decides: resale or use.'),
  fact('Under AS 26, advertising is charged when it is incurred, however long it may help.', 'Under AS 26, advertising is spread over the years that it may help.', 'It creates no asset that the company controls.'),
  fact('General office costs stay out of the cost of a self-built asset under AS 10.', 'General office costs are shared with the cost of a self-built asset under AS 10.', 'They would arise without the building as well.'),
  fact('Capital expenditure reaches profit over the years through depreciation or amortisation.', 'Capital expenditure on a machine stays out of profit for good.', 'The cost is used up while the asset serves the business.'),
  fact('An abnormal waste of material is left out of the cost of a self-built asset.', 'An abnormal waste of material is added to the cost of a self-built asset.', 'The accident gave nothing to the asset, so it is an expense.'),
  fact('Money from selling samples made while testing a new machine lowers its cost under AS 10.', 'Money from selling samples made while testing a new machine is added to its cost under AS 10.', 'The cost of testing is counted after deducting what the samples brought.'),
  fact('Money spent before a business opens can be revenue expenditure.', 'Money spent before a business opens is capital expenditure in every case.', 'Training, advertising and forming a company give no asset, whenever they are paid.'),
  fact('Spending that lets a machine work faster than when it was new can be added to its cost.', 'Spending that brings a worn machine back to its usual speed is added to its cost as an improvement.', 'An improvement goes beyond the performance that was first expected. Upkeep only preserves it.'),
];
const expenditure = statementsTemplate({ id: 'A29.statements-on-expenditure', conceptId: 'c4', difficulty: 'complex', about: 'capital and revenue expenditure', facts: EXPENDITURE, hints: ['Look for the asset, for its purpose, and for the moment when it was ready.'] });

// ---------------------------------------------------------------- c5: receipts, profits and losses

const receipt = classifyTemplate({
  id: 'A29.what-a-receipt-brings',
  conceptId: 'c5',
  difficulty: 'easy',
  ask: 'What stands on the other side of the entry for the money?',
  hints: ['Has the firm earned it, does it owe it, has it given up an asset, or has the owner put it in?'],
  cats: {
    income: { label: 'An income of the year', means: 'An income has to be earned in the year.' },
    liability: { label: 'A liability', means: 'A liability arises if the firm still owes money, goods or services.' },
    asset: { label: 'Another asset that becomes smaller', means: 'This holds if the firm gives up an asset for the money.' },
    capital: { label: 'The capital of the owners', means: 'Capital is money that owners put in as owners.' },
  },
  items: [
    item('A tailor receives money for a suit that was sewn and handed over today.', 'income', 'liability', 'The work is done, and the price is earned.'),
    item('A shop receives commission for goods that it sold for a maker this month.', 'income', 'asset', 'The service has been given in this year.'),
    item('A firm receives this month’s rent for a room that it lets.', 'income', 'liability', 'The tenant has the use of the room in this month.'),
    item('A school receives fees in March for the term that begins in April.', 'liability', 'income', 'The teaching is still owed on 31 March.'),
    item('A firm receives ₹ 50,000 from its tenant as a deposit, to be paid back at the end.', 'liability', 'income', 'The deposit has to be returned.'),
    item('A company receives money for debentures that it issues.', 'liability', 'capital', 'Debentures are a loan. Their holders are not owners.'),
    item('A trader receives payment for goods sold and entered last year.', 'asset', 'income', 'The sale was an income of last year. Now the debt of the customer is settled.'),
    item('A firm sells an old printer for exactly its book value.', 'asset', 'income', 'The printer leaves the books, and there is neither gain nor loss.'),
    item('A bank deposit falls due, and its principal comes back to the current account.', 'asset', 'income', 'One claim on the bank takes the place of another. Only the interest would be income.'),
    item('A company receives the face value of new equity shares.', 'capital', 'liability', 'Shareholders are owners, and the money need not be repaid like a loan.'),
    item('The owner sells a private flat and pays the money into the shop’s account.', 'capital', 'income', 'The shop has earned nothing. The owner has put in more.'),
    item('A new partner pays in the agreed share of the firm’s capital.', 'capital', 'liability', 'The partner becomes one of the owners.'),
  ],
});

const RECEIPTS: Fact[] = [
  fact('A profit on the sale of a van is not the whole price that was received.', 'A profit on the sale of a van is the whole price that was received.', 'The book value of the van is deducted from the price.'),
  fact('An insurance claim for burnt stock makes good a trading loss.', 'An insurance claim for burnt stock is a capital receipt, like one for a building.', 'The claim follows the thing that was lost, and stock is held for sale.'),
  fact('A premium on new shares goes to the Securities Premium Account.', 'A premium on new shares is credited to profit as an income of the company.', 'It is paid by owners and not earned from customers.'),
  fact('A loss of a machine by fire is a capital loss.', 'A loss of a machine by fire is a revenue loss.', 'It concerns an asset held for use and not the regular trade.'),
  fact('Bad debts are a revenue loss.', 'Bad debts are a capital loss.', 'Selling on credit is a part of regular trade, and some debts fail.'),
  fact('A loan does not become an income if it is spent on wages.', 'A loan becomes an income if it is spent on wages.', 'The use of the money does not change the debt.'),
  fact('A regular receipt can still be a capital receipt.', 'A regular receipt is a revenue receipt in every case.', 'A loan paid out in monthly instalments stays a loan.'),
  fact('The profit of a car dealer on a used car from stock is a revenue profit.', 'The profit of a car dealer on a used car from stock is a capital profit.', 'Selling cars is the regular trade of the dealer.'),
];
const receipts = tfTemplate({ id: 'A29.tf-receipts-profits-and-losses', conceptId: 'c5', difficulty: 'easy', facts: RECEIPTS, hints: ['Ask where the money comes from, and whether it belongs to the regular trade.'] });

// ---------------------------------------------------------------- c6: two years

const effect = classifyTemplate({
  id: 'A29.effect-on-two-years',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: 'The error is not found. What does it do to the profits of this year and of the next?',
  hints: ['First ask which expense or income is missing or too much this year. Then ask where the amount is next year.'],
  conventions: ['Machines and buildings are depreciated by the straight-line method.'],
  cats: {
    lowHigh: { label: 'This year too low, next year too high', means: 'This holds if a cost of the next year is charged too early, or an income of this year is entered too late.' },
    highLow: { label: 'This year too high, next year too low', means: 'This holds if a cost of this year is moved to the next, or an income of the next year is taken too early.' },
    lowSame: { label: 'This year too low, next year right', means: 'This holds if this year bears something that belongs to no year at all.' },
    same: { label: 'Both years right', means: 'This holds if the error stays inside the Balance Sheet, or inside the expenses of one year.' },
  },
  items: [
    item('A new machine bought in January is charged to Repairs.', 'lowHigh', 'lowSame', 'This year bears the whole cost. The next year has no depreciation on the machine.'),
    item('Insurance paid for the next year is charged in full this year.', 'lowHigh', 'lowSame', 'This year pays for both. The next year has cover without a cost.'),
    item('Interest earned up to 31 March is entered only when the bank pays it in May.', 'lowHigh', 'highLow', 'The income moves from this year to the next.'),
    item('Goods in a second store are left out when the closing stock is counted.', 'lowHigh', 'highLow', 'The cost of goods sold is too high this year, and the next year starts with too little stock.'),
    item('Repairs of March are added to the cost of a building.', 'highLow', 'lowHigh', 'The expense is missing this year, and the next year bears depreciation on it.'),
    item('Money received for work of the next year is credited to income this year.', 'highLow', 'lowHigh', 'The income is taken too early, and the next year does the work without it.'),
    item('Wages of March that are still unpaid are not entered until they are paid in April.', 'highLow', 'lowHigh', 'The cost moves from this year to the next.'),
    item('An advertising campaign of this year is carried forward and charged next year.', 'highLow', 'lowHigh', 'The cost of this year waits for the next.'),
    item('The owner’s holiday is charged to travelling expenses.', 'lowSame', 'lowHigh', 'It is drawings and never an expense. The next year has nothing to do with it.'),
    item('The owner’s income tax, paid by the shop, is charged as an expense of the shop.', 'lowSame', 'same', 'It is a private debt of the owner, so it is drawings.'),
    item('A repayment of a loan is charged to Interest.', 'lowSame', 'lowHigh', 'A debt was settled, and this is no expense in any year.'),
    item('A loan from a bank is credited to Creditors for goods.', 'same', 'highLow', 'Both are liabilities. Profit is not touched.'),
    item('Wages of the packing room are charged to Salaries.', 'same', 'lowSame', 'Both are expenses of this year. Only the heading is wrong.'),
    item('A deposit paid to a landlord is entered as a loan given.', 'same', 'lowSame', 'Both are assets. Only the heading in the Balance Sheet is wrong.'),
  ],
});

export const classTemplates: Template[] = [payment, cases, expenditure, receipt, receipts, effect].map((t) => twoMarks(t as Template));
