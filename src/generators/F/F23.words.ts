/** F23 word templates: what cost each stage has in it, items that are easily put in the wrong place, cash cost, and a second shift. */
import type { Template } from '../api';
import { cat, classifyTemplate, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './F23.shared';

type Stage = 'material' | 'part' | 'made' | 'sold';
const stages = classifyTemplate<Stage>({
  id: 'F23.cost-held-at-each-stage',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    material: cat('Cost of material only', 'This fits goods on which no work has been done.'),
    part: cat('Material, and part of wages and overheads', 'This fits goods that are on the way through the works.'),
    made: cat('Full cost of production, without selling cost', 'This fits goods that are finished and wait for a buyer.'),
    sold: cat('Cost of production and selling cost', 'This fits goods that have been sold and are not yet paid for.'),
  },
  ask: 'In an estimate of working capital at cash cost, which cost is tied up here?',
  hints: ['Follow the goods, and stop at the point they have reached.'],
  conventions: ['All material goes in at the start of production.'],
  items: [
    item('Bales of cotton lie in the godown of a spinning mill.', 'material', 'part', 'Nothing has been done to the cotton yet.'),
    item('A toy maker has just taken in a lorry load of plastic granules and has not opened a bag.', 'material', 'part', 'The granules have had no work done on them.'),
    item('A tannery buys hides and keeps them for five weeks before work begins.', 'material', 'made', 'For those five weeks only the price of the hides is tied up.'),
    item('Timber is stacked in the yard of a furniture maker, ready to be sawn next month.', 'material', 'part', 'Sawing has not begun, so no wages have been spent on it.'),
    item('Cheese is ripening for three weeks in the cellar of a dairy that is still turning and salting it.', 'part', 'made', 'The work is still going on, so wages and overheads are only partly spent.'),
    item('Shirts have been cut but not stitched.', 'part', 'material', 'Some wages have gone into the cutting, and more will follow.'),
    item('Car seats are half way along the assembly line.', 'part', 'made', 'All the material is there, and about half the wages and overheads.'),
    item('Clay pots stand in the kiln between two firings.', 'part', 'made', 'The process is not over until the second firing.'),
    item('Boxed kettles wait in the warehouse for orders.', 'made', 'sold', 'They are finished, and no selling cost has been spent on them.'),
    item('Tins of paint have passed the last test and are stacked in the depot.', 'made', 'part', 'All the cost of making them has been spent.'),
    item('Schoolbags finished in March are kept for the June season.', 'made', 'sold', 'They are complete and unsold, so they hold the cost of production.'),
    item('A dealer took delivery of forty fans last week and will pay in sixty days.', 'sold', 'made', 'The sale has been made, so selling and delivery cost have been spent too.'),
    item('A hotel owes a linen maker for sheets supplied in the last two months.', 'sold', 'made', 'The sheets are sold. Until the hotel pays, all their cost is tied up.'),
    item('Medicines have been sent to chemists on a month’s credit.', 'sold', 'made', 'The debt covers goods on which all costs have been spent.'),
  ],
});

const ESTIMATE: Fact[] = [
  fact('Stock of raw material is valued at the cost of the material alone.', 'Stock of raw material is valued at the total cost of the finished goods.', 'No wages or overheads have been spent on material that lies in the store.'),
  fact('The estimate should rest on the output planned for the coming period.', 'The estimate should rest on the highest output the plant has ever reached.', 'Stocks and debts follow the work that will really be done.'),
  fact('Only sales on credit are counted when debtors are estimated.', 'All sales, for cash and on credit, are counted when debtors are estimated.', 'A cash customer never owes anything.'),
  fact('Depreciation is left out when working capital is estimated on a cash cost basis.', 'Depreciation is added when working capital is estimated on a cash cost basis.', 'No money is paid out for it when goods are made.'),
  fact('Wages paid in arrears reduce the working capital that a company must find.', 'Wages paid in arrears add to the working capital that a company must find.', 'Until pay day the workers are financing part of the stock.'),
  fact('An advance received from a customer reduces the need for working capital.', 'An advance received from a customer adds to the need for working capital.', 'The customer has put in money before getting the goods.'),
  fact('Expenses paid in advance add to the need for working capital.', 'Expenses paid in advance reduce the need for working capital.', 'The money has left before the service is received.'),
  fact('A margin for contingencies raises the estimate to cover what cannot be foreseen.', 'A margin for contingencies lowers the estimate to allow for stocks that may be sold.', 'Periods and prices may turn out worse than planned.'),
  fact('A longer time in production raises the value of work in progress.', 'A longer time in production lowers the value of work in progress.', 'More units are in the works at any one time.'),
  fact('Creditors for material are worked out from purchases on credit.', 'Creditors for material are worked out from the sales of the year.', 'Suppliers are owed for what has been bought from them.'),
];

const CASH_BASIS: Fact[] = [
  fact('On a cash cost basis, debtors are valued at what the goods cost in cash.', 'On a cash cost basis, debtors are valued at the price that customers will pay.', 'The profit in a debt has never been spent, so it needs no finance.'),
  fact('Working capital on a total cost basis is higher than on a cash cost basis if there is depreciation.', 'Working capital on a total cost basis is lower than on a cash cost basis if there is depreciation.', 'Total cost adds depreciation to finished goods and debtors.'),
  fact('An outstanding expense is estimated from the part of the cost that is paid in cash.', 'An outstanding expense is estimated from the whole cost, with depreciation in it.', 'Nobody is waiting to be paid for depreciation.'),
  fact('Selling expenses enter the value of debtors but not that of finished goods.', 'Selling expenses enter the value of finished goods but not that of debtors.', 'They are spent when goods are sold, and not while they wait in the warehouse.'),
  fact('Interest on long-term loans is left out of the cost of goods in the estimate.', 'Interest on long-term loans is put into the cost of goods in the estimate.', 'It is a cost of finance and not of making or selling the goods.'),
  fact('Income tax is not a cost of production, so it does not enter the value of stock.', 'Income tax is a cost of production, so it enters the value of stock.', 'It is paid out of profit once a profit has been made.'),
  fact('If debtors are taken at the selling price, the estimate has profit in it.', 'If debtors are taken at the selling price, the estimate has only cash cost in it.', 'The price covers cost and profit together.'),
  fact('Amortisation of a patent is treated like depreciation in a cash cost estimate.', 'Amortisation of a patent is treated like wages in a cash cost estimate.', 'It writes off money spent long ago, so no cash goes out now.'),
  fact('The cash balance to be kept is added to the other current assets.', 'The cash balance to be kept is taken off the other current assets.', 'Money that must lie in the bank has to be found as well.'),
];

const SHIFT: Fact[] = [
  fact('On two shifts, fixed overheads per unit are lower than on one.', 'On two shifts, fixed overheads per unit are higher than on one.', 'The same total is shared by more units.'),
  fact('Work in progress need not double when a second shift takes over from the first.', 'Work in progress must double when a second shift takes over from the first.', 'The second shift carries on with the units that the first leaves behind.'),
  fact('Debtors tend to double if output and credit sales double on the same terms.', 'Debtors stay the same if output and credit sales double on the same terms.', 'Twice the sales are unpaid at any time.'),
  fact('A second shift usually needs less than twice the working capital of one shift.', 'A second shift usually needs more than twice the working capital of one shift.', 'Fixed overheads are spread wider, and stocks of material rarely have to double.'),
  fact('The stock of raw material for two shifts can rise by less than the use of it.', 'The stock of raw material for two shifts has to rise by more than the use of it.', 'Faster use allows more frequent deliveries, and the safety stock need not double.'),
  fact('A second shift brings more use out of the same machines.', 'A second shift brings a need for twice as many machines.', 'The plant works for longer hours, so fixed assets need not grow.'),
  fact('Variable overheads in total go up when a second shift is added.', 'Variable overheads in total stay the same when a second shift is added.', 'They are spent on each unit, and more units are made.'),
  fact('Extra pay for night work raises the cost of the units held in stock.', 'Extra pay for night work leaves the cost of the units held in stock as it was.', 'Wages are part of the cost of production.'),
];

const SCENES: Scene[] = [
  scene('A machine builder takes 30% of the price with each order, and delivers five months later. How should these advances appear in the estimate of working capital?', 'As a current liability', [
    ['As a current asset', 'Treated money received as money owed to the company.', 'The company has the money already, and owes the goods.'],
    ['As a cut in the sales of the year', 'Mixed up the sale and its finance.', 'The sales are the same. Only the time of payment differs.'],
    ['Not at all, as no goods were sent', 'Waited for the delivery.', 'The money is in use from the day it comes in, so it cuts the need for finance.'],
  ], 'Customers’ money finances part of the work in progress. It is owed back in goods, so it is a current liability.'),
  scene('A company pays its insurance for the year on 1 April. On a cash cost basis, how does this affect the average working capital?', 'It adds a prepaid expense', [
    ['It adds an outstanding expense', 'Took a payment in advance for one in arrears.', 'The money goes out before the cover is used.'],
    ['It has no effect, as it is a cost', 'Looked at the cost and not at the time of payment.', 'The cost is the same, but money is tied up until the cover is used.'],
    ['It cuts the stock of finished goods', 'Linked the insurance to the goods in store.', 'Paying early does not change what the goods cost.'],
  ], 'Money has gone out for months that are still to come. That is a prepaid expense, a current asset.'),
  scene('A supplier of steel asks for payment two weeks before delivery. Which entry does this put in the estimate?', 'Advances to suppliers, a current asset', [
    ['Creditors, a current liability', 'Took all dealings with suppliers as credit.', 'Here the supplier holds the company’s money, not the other way round.'],
    ['Extra stock of steel in the store', 'Counted steel that has not arrived.', 'The steel is not in the store yet. What the company holds is a claim to it.'],
    ['Nothing, as the steel is not here', 'Waited for the goods.', 'The money has gone out already and has to be financed.'],
  ], 'The company finances the supplier for two weeks, so the sum paid is a current asset.'),
  scene('The works manager wants depreciation in the value of finished goods, as the cost accounts have it there. The finance manager is estimating how much cash must be raised. What is the best reply?', 'Leave it out, as it takes no cash', [
    ['Put it in, as it is a cost of making goods', 'Used the total cost basis for a question about cash.', 'The question is how much money must be found, and depreciation needs none.'],
    ['Put it in, but as a current liability', 'Treated it as a sum owed.', 'Nobody has to be paid for depreciation.'],
    ['Leave it out of stock, but keep it in debtors', 'Corrected one item and not the other.', 'Debtors at cash cost leave it out for the same reason.'],
  ], 'Both managers are right for their own purpose. For the cash to be raised, only costs that are paid count.'),
  scene('Material is issued to a chemical process bit by bit, at an even rate from start to finish. How complete is the material in an average unit in progress?', 'About 50%', [
    ['100%', 'Used the usual rule for material.', 'That rule holds only when all material goes in at the start.'],
    ['Nil', 'Counted only material that is fully used.', 'Units in the middle of the process have taken in half of it.'],
    ['It cannot be known', 'Gave up because units differ.', 'An even flow gives an average half way.'],
  ], 'Units are spread evenly from just begun to nearly done. If material goes in evenly too, an average unit has half.'),
  scene('An estimate takes six weeks’ stock of material. The company now finds a supplier next door who can deliver every week. What is the likely effect on the estimate?', 'Stock of material falls', [
    ['Creditors for material rise', 'Linked the credit period to the distance.', 'Nothing is said of a longer credit period.'],
    ['Work in progress falls', 'Moved the effect to the next stage.', 'The time in production has not changed.'],
    ['Finished goods rise', 'Expected more output.', 'The plan for output is the same.'],
  ], 'Weekly deliveries mean that a much smaller stock is enough. The other periods stay as they are.'),
  scene('Selling expenses of a soap maker are mostly commission, paid when goods are sold. Where do they belong in the estimate?', 'In debtors, not in finished goods', [
    ['In finished goods, not in debtors', 'Put them one stage too early.', 'No commission is paid on goods that are still in the warehouse.'],
    ['In both finished goods and debtors', 'Took them as a cost of making the goods.', 'They come only with the sale.'],
    ['In neither, as they are not a cost', 'Took selling cost for profit.', 'They are paid in cash, so they tie up money once the goods are sold.'],
  ], 'The commission is spent at the time of the sale. From then until the customer pays, it is tied up in the debt.'),
  scene('An estimate leaves a large profit out of debtors. A director asks whether the profit of the year will not itself finance working capital. What is the soundest answer?', 'Only so far as it is kept in current assets', [
    ['Yes, the whole profit is always free for it', 'Forgot tax, dividends and new machines.', 'Profit may be paid out or spent on fixed assets.'],
    ['No, a profit can never finance current assets', 'Went too far the other way.', 'Profit kept in the business is a source of funds.'],
    ['Yes, as debtors rise by the profit each year', 'Took the profit in one debt for a growing sum.', 'As old debts are paid, new ones take their place.'],
  ], 'Profit after tax and dividends can finance working capital, if the company does not use it for something else.'),
  scene('A sugar mill crushes cane for five months and sells sugar all year. The estimate assumes even production over twelve months. What is wrong with it?', 'It hides the peak in the season', [
    ['It leaves out the credit given to dealers', 'Pointed to an item that the facts do not mention.', 'The fault lies in spreading the work evenly.'],
    ['It counts the stock of cane two times over', 'Looked for a slip in the arithmetic.', 'The trouble is the assumption, not the sums.'],
    ['It must be made on the selling price of sugar', 'Changed the basis of value.', 'That would not show when the money is needed.'],
  ], 'Stocks pile up while the cane is crushed. A yearly average is too low for those months and too high for the rest, so the mill should estimate month by month.'),
];

export const wordTemplates: Template[] = [
  ...[
    stages,
    sceneTemplate({ id: 'F23.where-does-it-belong', conceptId: 'c4', difficulty: 'medium', scenes: SCENES, hints: ['Who has whose money, and since when?'] }),
    factTemplate({ id: 'F23.true-estimates', conceptId: 'c5', difficulty: 'easy', about: 'estimating working capital', facts: ESTIMATE, hints: ['Ask whether money has gone out, or is still to go out.'] }),
    statementsTemplate({ id: 'F23.three-statements-cash-cost', conceptId: 'c6', difficulty: 'complex', about: 'the cash cost basis', facts: CASH_BASIS, hints: ['Ask of each cost whether it is paid in money, and when.'] }),
    factTemplate({ id: 'F23.true-second-shift', conceptId: 'c7', difficulty: 'medium', about: 'adding a second shift', facts: SHIFT, hints: ['Which costs and stocks follow output, and which do not?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F23.tf-estimates', conceptId: 'c1', difficulty: 'easy', facts: ESTIMATE, hints: ['Ask whether money has gone out, or is still to go out.'] }),
];
