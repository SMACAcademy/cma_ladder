/** A84 word templates: what is inventory, which costs go in, cost formulas, materials and contracts, cases to judge, and Ind AS 2 against AS 2. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A84.shared';

// ---------------------------------------------------------------- c1: what is inventory

type Kind = 'inv' | 'ppe' | 'fin' | 'bio';
const KINDS = {
  inv: { label: 'Inventories (under Ind AS 2)', means: 'Inventory is held for sale in the ordinary course, is being made for such sale, or will be used up in production or service.' },
  ppe: { label: 'Plant and equipment (Ind AS 16)', means: 'This is held for use over more than one period.' },
  fin: { label: 'Financial asset (Ind AS 109)', means: 'Shares, bonds and similar contracts are measured under the standards on financial instruments.' },
  bio: { label: 'Biological asset (Ind AS 41)', means: 'These are living animals and plants of a farming business. Plants that bear produce for several years are left out.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('Flats that a builder has completed and offers for sale', 'inv', 'ppe', 'Land and buildings held for resale in the ordinary course are inventory.'),
  item('Cars in the showroom of a car dealer', 'inv', 'ppe', 'The dealer holds them for sale and not for use.'),
  item('Lubricants that a mill will use up in its machines next month', 'inv', 'ppe', 'Supplies to be consumed in production are inventory.'),
  item('Half-finished chairs on the shop floor of a furniture maker', 'inv', 'ppe', 'Goods in process for sale are inventory.'),
  item('Cotton bales in the store of a spinning mill', 'inv', 'bio', 'They are material to be used in production. The cotton is no longer a living plant.'),
  item('Milk in the cans of a dairy farm, a day after milking', 'inv', 'bio', 'Produce is inventory once it has been harvested. The cow stays a biological asset.'),
  item('A delivery van that a car dealer uses to carry spare parts', 'ppe', 'inv', 'It is held for use and not for sale.'),
  item('A costly spare turbine that a power plant will use for several years', 'ppe', 'inv', 'A major spare that serves for more than one period is property, plant and equipment.'),
  item('Computers on the desks of the staff of a computer shop', 'ppe', 'inv', 'The shop uses them itself.'),
  item('Listed shares that a dealer in securities holds for resale', 'fin', 'inv', 'Ind AS 2 leaves financial instruments out, even when a dealer trades in them.'),
  item('Government bonds that a trading company bought to earn interest', 'fin', 'inv', 'They are a financial asset.'),
  item('Dairy cows of a farm company', 'bio', 'ppe', 'They are living animals of an agricultural activity.'),
  item('Wheat growing in the field, two months before the harvest', 'bio', 'inv', 'Until the harvest it is a living plant. After it, the grain is inventory.'),
];

const TERMS: [string, string][] = [
  ['Net realisable value', 'Expected selling price less costs to complete and to sell'],
  ['Normal capacity', 'Output expected on average over several normal years'],
  ['Costs of conversion', 'Labour and production overheads that turn materials into goods'],
  ['Specific identification', 'Tracing the cost of each separate item'],
  ['First-in, first-out', 'Units left are taken to be the latest ones bought'],
  ['Weighted average', 'Units at each price serve as the weights'],
  ['Retail method', 'Selling value of the stock less the gross margin'],
  ['Standard cost', 'A set cost, reviewed often and close to the actual one'],
  ['Write-down', 'Lowering inventory from cost to what it will bring'],
];

// ---------------------------------------------------------------- c2: which costs go in

type Cost = 'buy' | 'make' | 'exp' | 'tax';
const COSTS = {
  buy: { label: 'Cost of purchase', means: 'This is what it takes to buy the goods and bring them in.' },
  make: { label: 'Cost of conversion', means: 'This is what it takes to turn materials into goods.' },
  exp: { label: 'Expense of the period', means: 'Abnormal waste, idle capacity, storage of finished goods, general administration and selling stay out of inventory.' },
  tax: { label: 'Neither cost nor expense, but an asset apart', means: 'A tax that will be recovered is a claim on the tax authority.' },
} as const;
const COST_ITEMS: Item<Cost>[] = [
  item('Customs duty on imported materials, for which no credit is allowed', 'buy', 'tax', 'A duty that is not recovered is a part of the price paid for the goods.'),
  item('Freight and insurance to bring materials to the factory', 'buy', 'make', 'It brings the materials to their present place.'),
  item('Commission paid to the agent who bought the materials', 'buy', 'exp', 'It is directly linked to the purchase.'),
  item('Wages of workers on the assembly line', 'make', 'buy', 'Direct labour is the first of the costs of conversion.'),
  item('Depreciation of the factory building, at normal output', 'make', 'exp', 'It is a fixed production overhead.'),
  item('Pay of the factory manager, at normal output', 'make', 'exp', 'Managing the factory is a production overhead. Managing the whole company is not.'),
  item('Rent of the cellar in which cheese has to ripen before it is packed', 'make', 'exp', 'This storage is needed between two stages of production, so it is a production cost.'),
  item('Material lost when a tank burst', 'exp', 'make', 'Abnormal waste is charged at once.'),
  item('Rent of a store for finished goods that wait for buyers', 'exp', 'make', 'The goods are already in their final condition.'),
  item('Pay of the accounts department at the head office', 'exp', 'make', 'This does not help to bring the goods to their present condition.'),
  item('Fixed factory overheads left over because the plant stood idle for two months', 'exp', 'make', 'Overheads that normal output does not take up are not carried in the stock.'),
  item('Commission paid to the salespeople', 'exp', 'buy', 'Selling costs never form part of inventory.'),
  item('GST on materials, with full input tax credit', 'tax', 'buy', 'The credit will be set off against the tax on sales.'),
  item('Duty on materials that will be refunded in full on export', 'tax', 'buy', 'It comes back, so it does not raise the cost of the goods.'),
];

// ---------------------------------------------------------------- c5: formulas

const FORMULAS: Fact[] = [
  fact('LIFO, last in, first out, is allowed neither by AS 2 nor by Ind AS 2.', 'LIFO, last in, first out, is allowed by AS 2 but not by Ind AS 2.', 'For goods that can take each other’s place the two standards name first-in, first-out and weighted average only.'),
  fact('A jeweller traces the cost of each single diamond ring.', 'A jeweller works one average cost for all diamond rings.', 'Items that cannot take each other’s place are valued by specific identification.'),
  fact('Goods made for one named project are valued at their own traced cost.', 'Goods made for one named project are valued by the weighted average.', 'Specific identification applies to goods set apart for a project.'),
  fact('When prices rise, first-in, first-out gives a higher closing stock than weighted average.', 'When prices rise, first-in, first-out gives a lower closing stock than weighted average.', 'The units left carry the latest prices, and these are the highest.'),
  fact('Under Ind AS 2, stocks of the same nature and use have the same cost formula.', 'Under Ind AS 2, each branch may choose a cost formula for the same goods.', 'A different place alone does not justify a different formula.'),
  fact('Standard cost may be used if it comes close to actual cost.', 'Standard cost may be used even if it is far from actual cost.', 'It is a convenience, and standards have to be reviewed regularly.'),
  fact('The retail method starts from selling value and deducts the gross margin.', 'The retail method values goods at selling value.', 'It estimates the cost, which suits shops with many quickly changing goods.'),
  fact('The weighted average may be worked for a period or with each receipt.', 'The weighted average may be worked only once a year.', 'Both ways are accepted. The company chooses the one that suits it, and keeps to it.'),
  fact('Specific identification does not suit large numbers of goods that are all alike.', 'Specific identification is best for large numbers of goods that are all alike.', 'By picking which of the like units are left, a company could choose its profit.'),
];

// ---------------------------------------------------------------- c7: materials, contracts and value

const VALUE: Fact[] = [
  fact('Materials for use stay at cost if the finished goods will sell at or above cost.', 'Materials for use are written down whenever their buying price falls.', 'The company will get its money back through the finished goods.'),
  fact('Replacement cost may serve as net realisable value of materials that are written down.', 'Replacement cost is the usual measure for all finished goods.', 'Finished goods are tested by their selling price. For materials the present buying price may be the best measure at hand.'),
  fact('Goods kept for a firm contract are tested against the contract price.', 'Goods kept for a firm contract are tested against the market price.', 'The contract settles what these goods will bring.'),
  fact('Goods held beyond the quantity of a contract are tested against general selling prices.', 'Goods held beyond the quantity of a contract are tested against the contract price.', 'No contract fixes the price of the extra goods.'),
  fact('A price fall after the year-end counts if it confirms a condition of the year-end.', 'A price fall after the year-end never counts.', 'It can show what the goods were already worth on the last day of the year.'),
  fact('Similar goods of one product line may be tested as a group if they cannot be tested apart.', 'All finished goods are tested as one group.', 'The usual test is item by item, and a whole class of stock may not be netted.'),
  fact('Net realisable value is what this company expects to get from its own sales.', 'Net realisable value is always the price between any two parties in the market, less costs.', 'It is specific to the company. Fair value looks at the market and may differ.'),
  fact('Half-made goods are tested after deducting what it will cost to finish them.', 'Half-made goods are tested against the full price of finished goods.', 'The buyer pays the full price only for goods that are finished.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A mill has yarn that cost ₹ 9,00,000. The same yarn could now be bought for ₹ 7,60,000. The cloth to be woven from it will cost ₹ 15,00,000 in all and will sell for ₹ 16,20,000, with selling costs of ₹ 50,000. At what amount is the yarn valued?',
    correct: '₹ 9,00,000, as the cloth will sell above cost',
    wrong: [
      err('₹ 7,60,000, as this is what the yarn is worth today', 'Wrote material down for a fall in its own price.', 'The yarn will not be sold. The cloth brings ₹ 15,70,000 after selling costs, which is above ₹ 15,00,000.', true),
      err('₹ 8,30,000, the average of the old and the new price', 'Took a middle figure.', 'It is either cost or net realisable value.'),
      err('₹ 9,70,000, as the cloth will bring a profit of ₹ 70,000', 'Added a profit that has not been earned.', 'Inventory never stands above cost under this rule.'),
    ],
    why: 'Material held for use is written down only if the finished goods will sell below cost.',
  },
  {
    stem: 'A company holds 1,000 pumps that cost ₹ 500 each. It has a firm contract to sell 1,400 such pumps at ₹ 450 each. Buying another 400 pumps would cost ₹ 510 each. Selling costs are nil. The company follows Ind AS. What does it record at the year-end?',
    correct: 'Stock of ₹ 4,50,000, and a provision of ₹ 24,000',
    wrong: [
      err('Stock of ₹ 4,50,000, and nothing for the other 400 pumps', 'Looked at the goods in stock only.', 'The contract for the other 400 pumps will bring a loss of ₹ 60 each. Ind AS 37 asks for a provision.', true),
      err('Stock of ₹ 5,00,000, and nothing for the other 400 pumps', 'Left the stock at cost.', 'The contract price of ₹ 450 is below cost.'),
      err('Stock of ₹ 4,26,000, with the whole loss taken off the goods', 'Took a loss on goods not yet bought off the stock.', 'The stock is written down only to its own net realisable value.'),
    ],
    why: 'The 1,000 pumps are worth the contract price: ₹ 4,50,000. For goods still to be bought, the contract is a loss-making duty of 400 × ₹ 60 = ₹ 24,000, which is a provision and not a part of stock.',
  },
  {
    stem: 'A trader’s stock on 31 March cost ₹ 4,00,000, and its expected selling price on that day was ₹ 4,30,000. On 10 May, before the accounts were approved, half of it was sold for ₹ 1,60,000. The goods had been out of fashion since February. The other half will bring the same. At what amount was the stock to be valued on 31 March?',
    correct: '₹ 3,20,000, as the sale shows their worth on 31 March',
    wrong: [
      err('₹ 4,00,000, as the sale took place after the year-end', 'Left out a later sale altogether.', 'The goods had lost their appeal before 31 March, and the sale confirms this.', true),
      err('₹ 3,60,000, as only half of the stock has been sold so far', 'Wrote down the sold half only.', 'The other half will bring the same price.'),
      err('₹ 4,30,000, the selling price expected on 31 March', 'Took a price above cost.', 'Inventory is at the lower figure.'),
    ],
    why: 'Later prices count as far as they confirm conditions that existed at the end of the period. Net realisable value is 2 × ₹ 1,60,000.',
  },
  {
    stem: 'The stock of a company cost ₹ 20,00,000 and has a net realisable value of ₹ 21,00,000 in total. One of its lines, which cost ₹ 3,00,000, will bring only ₹ 1,80,000. The accountant proposes no write-down, as the stock as a whole is worth more than its cost. What is right?',
    correct: 'A write-down of ₹ 1,20,000 is needed for that one line',
    wrong: [
      err('No write-down is needed, as total value is above total cost', 'Set a loss on one line off against gains on others.', 'The comparison is made item by item.', true),
      err('A write-down of ₹ 20,000 is needed, the loss less the gain', 'Netted the loss of the line and the gain on the total.', 'Gains not yet earned are not set off.'),
      err('The other lines may be raised by ₹ 2,20,000 to make up for it', 'Recorded gains before a sale.', 'Inventory may not stand above cost under this rule.'),
    ],
    why: 'Inventory is written down item by item. The whole of the stock is not a group of similar items.',
  },
  {
    stem: 'A distillery stores spirit in casks for six years, as it has to age before it can be bottled. Its accountant wants to charge the cost of storing the casks as an expense of each year, as storage is not a cost of inventory. What is right?',
    correct: 'The cost goes into the spirit, as ageing is a stage of production',
    wrong: [
      err('It is an expense, as storage is never a cost of inventory', 'Dropped the exception.', 'Storage is left out unless production needs it before a further stage.', true),
      err('It is an expense for goods stored longer than one year', 'Made up a time limit.', 'What counts is whether production needs the storage.'),
      err('It is a prepaid expense until the spirit is sold', 'Set up a separate asset.', 'It is a part of the cost of the goods themselves.'),
    ],
    why: 'The spirit cannot be bottled without ageing. This storage brings the goods to their present condition.',
  },
  {
    stem: 'A company had normal output of 10,000 units, and fixed production overheads of ₹ 20,00,000 a year. This year it made 16,000 units. The accountant puts ₹ 200 of fixed overheads into each unit. What is the effect?',
    correct: 'Units carry too much, so the rate must fall to ₹ 125',
    wrong: [
      err('None, as the rate always comes from normal output', 'Kept to normal output in a year of very high output.', '16,000 × ₹ 200 is ₹ 32,00,000, and only ₹ 20,00,000 was spent.', true),
      err('None, as the extra ₹ 12,00,000 is income of the year', 'Found income in an allocation.', 'Making goods brings no income.'),
      err('Units made carry too little, so the rate must rise to ₹ 320', 'Moved the rate the wrong way.', 'More units share the same cost, so each takes less.'),
    ],
    why: 'In a year of abnormally high output the rate is lowered to ₹ 20,00,000 ÷ 16,000 = ₹ 125, so that stock does not stand above cost.',
  },
  {
    stem: 'A company with many shops values the same kind of shoes by first-in, first-out in the north and by weighted average in the south. It follows Ind AS and says that the regions are run apart. What does Ind AS 2 say?',
    correct: 'One formula is needed, as the shoes have the same nature and use',
    wrong: [
      err('Two formulas are fine, as the shops are in different regions', 'Took a different place for a different use.', 'A difference of place alone does not justify two formulas.', true),
      err('Two formulas are fine if both are named in the notes', 'Thought that a note cures the treatment.', 'Disclosure does not make a wrong treatment right.'),
      err('Each pair needs specific identification, as sizes differ', 'Chose a method for goods that are not alike.', 'Large numbers of similar goods are valued by a formula.'),
    ],
    why: 'Ind AS 2 asks for the same formula for all inventories that are similar in nature and use to the company.',
  },
  {
    stem: 'A trader paid ₹ 60,000 as interest on a bank loan taken to buy goods that are sold within a month, and adds it to the cost of the goods. What is right?',
    correct: 'The interest is an expense, as the goods are soon ready',
    wrong: [
      err('The interest is a cost, as the loan was taken for the goods', 'Linked cost to the source of the money.', 'Interest is a cost only of assets that need a long time to get ready.', true),
      err('The interest is a cost to the extent that goods are unsold', 'Shared it between sold and unsold goods.', 'None of it belongs to the goods.'),
      err('The interest is a cost under AS 2, but not under Ind AS 2', 'Saw a difference where there is none.', 'Both keep such interest out of inventory.'),
    ],
    why: 'How goods are paid for does not change them. Borrowing costs enter inventory only when it takes a substantial time to make it ready, as with some wines and large machines.',
  },
  {
    stem: 'A dye works normally loses 4% of its input. In March 2027 a burst pipe spoilt a further ₹ 3,00,000 of materials. The accountant wants to spread this over the goods made in March. What is right under AS 2 and Ind AS 2?',
    correct: 'The ₹ 3,00,000 is an expense of the year',
    wrong: [
      err('It is added to the cost of the goods made in March', 'Took abnormal waste for a cost of production.', 'Only normal waste is a part of the cost of the good units.', true),
      err('It is spread with the fixed overheads at normal output', 'Took a loss for an overhead.', 'Abnormal waste stays out of the cost of inventory altogether.'),
      err('It is carried forward until the goods of March are sold', 'Showed a loss as an asset.', 'The spoilt materials will bring nothing.'),
    ],
    why: 'What is lost beyond the normal rate is a loss of the year and never enters the cost of inventory.',
  },
  {
    stem: 'On 31 March 2026 a company under Ind AS wrote goods that cost ₹ 5,00,000 down to ₹ 4,20,000. It still holds all of them on 31 March 2027, when they would bring ₹ 5,60,000 after selling costs. What is done on that day?',
    correct: 'They are raised to ₹ 5,00,000, and profit or loss gets ₹ 80,000',
    wrong: [
      err('They stay at ₹ 4,20,000, as a write-down is final', 'Took a write-down for good.', 'It is reversed when the reason for it has gone.', true),
      err('They are raised to ₹ 5,60,000, as this is what they will bring', 'Went above cost.', 'The reversal ends at the first cost.'),
      err('They are raised to ₹ 5,00,000, and reserves get ₹ 80,000', 'Sent the reversal to the wrong place.', 'It lowers the cost of inventories charged in the year.'),
    ],
    why: 'Net realisable value is worked out anew in each period. A write-down is reversed up to the lower of cost and the new net realisable value.',
  },
  {
    stem: 'A broker under Ind AS buys wheat to sell it soon and to gain from changes in its price. It measures the wheat at fair value less costs to sell, and takes all changes to profit or loss. Is this allowed by Ind AS 2?',
    correct: 'Yes, as traders of this kind may value goods in this way',
    wrong: [
      err('No, as goods are never valued above their cost', 'Took the general rule for a rule without exceptions.', 'Broker-traders in commodities stand outside the rule on measurement.', true),
      err('No, as only the farmer who grew the wheat may do so', 'Took one exception for the only one.', 'There is one for producers and another for broker-traders.'),
      err('Yes, but a gain has to wait in reserves until the sale', 'Kept the gain out of profit or loss.', 'The changes in value are recorded in profit or loss as they arise.'),
    ],
    why: 'Ind AS 2 does not apply its rule on measurement to commodity broker-traders who use fair value less costs to sell, with the changes in profit or loss.',
  },
  {
    stem: 'A dealer under Ind AS bought goods for ₹ 11,00,000, to be paid after 18 months. For payment within the usual 60 days the price would have been ₹ 10,00,000. What is the cost of the goods?',
    correct: '₹ 10,00,000, and ₹ 1,00,000 is interest over the time of credit',
    wrong: [
      err('₹ 11,00,000, as this is the price on the invoice', 'Overlooked the loan inside the price.', 'The part above the usual price is paid for time, and not for goods.', true),
      err('₹ 10,00,000, and ₹ 1,00,000 is an expense on the day of purchase', 'Charged the interest at once.', 'It is earned by the seller over the 18 months.'),
      err('₹ 11,00,000, as interest is a part of the cost of bringing goods in', 'Added a finance cost.', 'Interest on goods bought on deferred terms is an expense over the time of credit.'),
    ],
    why: 'If a purchase contains a financing element, the difference from the price on normal credit terms is recognised as interest over the period of the financing.',
  },
];

// ---------------------------------------------------------------- c8: Ind AS 2 and AS 2

const COMPARE: Fact[] = [
  fact('Ind AS 2 has rules for reversing a write-down, and AS 2 has none.', 'AS 2 has rules for reversing a write-down, and Ind AS 2 has none.', 'AS 2 only asks for net realisable value to be assessed at each balance sheet date.'),
  fact('Ind AS 2 asks for one cost formula for stocks of the same nature and use.', 'AS 2 asks for one cost formula for stocks of the same nature and use, and Ind AS 2 does not.', 'AS 2 asks instead for the formula that gives the fairest approximation to cost.'),
  fact('Ind AS 2 treats the extra price for long credit as interest expense.', 'AS 2 has a rule of its own on the extra price for long credit, and Ind AS 2 has none.', 'AS 2 says only that interest is usually not included in the cost of inventories.'),
  fact('Ind AS 2 asks for disclosure of the inventories charged as an expense in the year.', 'AS 2 asks for disclosure of the inventories charged as an expense in the year.', 'AS 2 asks for less: the policies with the cost formula, and the carrying amount by class.'),
  fact('Ind AS 2 asks for disclosure of inventories pledged as security.', 'AS 2 asks for disclosure of inventories pledged as security.', 'It is one of several disclosures found in Ind AS 2 alone.'),
  fact('Commodity brokers who measure stock at fair value less costs to sell are outside the measurement rules of Ind AS 2.', 'Commodity brokers have to measure stock at the lower of cost and fair value under Ind AS 2.', 'They buy to gain from short swings in price, and changes go to profit or loss.'),
  fact('AS 2 leaves out work in progress of service providers.', 'AS 2 has detailed rules on work in progress of service providers.', 'It is on the list of exclusions in the scope of the standard.'),
  fact('Both standards value inventories at the lower of cost and net realisable value.', 'Only Ind AS 2 values inventories at the lower of cost and net realisable value.', 'On this central rule the two standards agree.'),
  fact('Ind AS 2 defines fair value and tells it apart from net realisable value.', 'AS 2 defines fair value and tells it apart from net realisable value.', 'AS 2 speaks of net realisable value alone.'),
  fact('Under both standards fixed production overheads are allocated at normal capacity.', 'Under AS 2 fixed production overheads are an expense, and under Ind AS 2 they are a cost.', 'Both put them into inventory, and both keep the cost of idle capacity out.'),
];

const ALL_FACTS: Fact[] = [
  fact('A write-down of inventory is an expense of the period in which it is made.', 'A write-down of inventory is taken straight to reserves.', 'A loss is recorded as soon as it is seen, and in profit and loss.'),
  fact('Net realisable value is found after deducting the costs needed to sell.', 'Net realisable value is the full expected selling price.', 'Costs to complete and to sell come off, as they have yet to be paid.'),
  fact('Inventory used in building the company’s own plant becomes a part of the cost of the plant.', 'Inventory used in building the company’s own plant is charged as cost of goods sold.', 'It is charged later, through depreciation of the plant.'),
  fact('Trade discounts lower the cost of goods bought.', 'Trade discounts are shown as other income.', 'Cost is what the company really gave for the goods.'),
  fact('The fixed overhead put into each unit is not raised when output is low.', 'The fixed overhead put into each unit is raised when output is low.', 'The cost of idle capacity is an expense of the period.'),
  fact('A small by-product is often valued at net realisable value, which lowers the cost of the main product.', 'A small by-product is ignored, as it has no cost of its own.', 'What it brings is set against the joint cost.'),
  fact('The cost of goods sold is charged in the period in which the revenue is recorded.', 'The cost of goods sold is charged in the period in which the goods were bought.', 'Until the sale the goods are an asset.'),
  fact('Abnormal waste is charged at once and does not enter closing stock.', 'Abnormal waste is spread over the good units that are left.', 'It adds nothing to the value of the good units.'),
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A84.is-it-inventory', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'What is this for a company that follows Ind AS?', hints: ['Is it held to be sold or used up, or to be used for years?'] }),
  matchTemplate({ id: 'A84.match-terms', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term on inventories with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  classifyTemplate({ id: 'A84.which-kind-of-cost', conceptId: 'c2', difficulty: 'easy', cats: COSTS, items: COST_ITEMS, ask: 'Where does this belong when inventory is valued?', hints: ['Does it bring the goods to their present place and condition? Will it be refunded?'] }),
  factTemplate({ id: 'A84.true-cost-formulas', conceptId: 'c5', difficulty: 'medium', about: 'cost formulas and methods for inventories', facts: FORMULAS, hints: ['Can the goods take each other’s place, or is each of them different?'] }),
  factTemplate({ id: 'A84.true-value-of-stock', conceptId: 'c7', difficulty: 'medium', about: 'net realisable value under AS 2 and Ind AS 2', facts: VALUE, hints: ['Why is the item held: to be used, for a contract, or for sale in general?'] }),
  factTemplate({ id: 'A84.compared-with-as-2', conceptId: 'c8', difficulty: 'medium', about: 'Ind AS 2 and AS 2', facts: COMPARE, hints: ['The core is the same. Ind AS 2 has more detail and more disclosure.'] }),
  sceneTemplate({ id: 'A84.judge-the-case', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Settle first what the goods are held for. Then compare cost with what they will bring.'] }),
  statementsTemplate({ id: 'A84.statements-on-differences', conceptId: 'c8', difficulty: 'complex', about: 'Ind AS 2 and AS 2', facts: COMPARE, hints: ['Take each statement by itself. Which of the two standards does it speak of?'] }),
].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tfTemplate({ id: 'A84.tf-inventories', conceptId: 'c6', difficulty: 'easy', facts: ALL_FACTS, hints: ['When does a cost or a loss reach profit and loss?'] }))];
