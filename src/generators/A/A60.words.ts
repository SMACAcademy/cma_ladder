/** A60 word templates: what AS 10 covers, what goes into cost, parts and depreciation, revaluation, dismantling, disposal, and Ind AS 16. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: scope and recognition

const SCOPE: Fact[] = [
  fact('Property, plant and equipment are tangible items expected to be used for more than twelve months.', 'Property, plant and equipment are tangible items expected to be sold within twelve months.', 'Things held for sale in the ordinary course are stock.'),
  fact('A machine held to be rented out to others is within property, plant and equipment.', 'A machine held to be rented out to others is outside property, plant and equipment.', 'Use in production, in administration or for rental to others all count.'),
  fact('An item is recognised when future benefits are probable and its cost can be measured reliably.', 'An item is recognised when it has been paid for in full and its owner holds the invoice.', 'Payment is not a test. Probable benefits and a reliable cost are the two tests.'),
  fact('A bearer plant, such as a tea bush, is accounted for under AS 10.', 'A bearer plant, such as a tea bush, is accounted for as stock under AS 2.', 'It bears produce for years and is hardly ever sold as produce itself. The leaves on it are outside AS 10.'),
  fact('Dairy cows kept for their milk are within AS 10 for the present.', 'Dairy cows kept for their milk are outside AS 10, as plants alone are covered.', 'Until India has an accounting standard on agriculture, AS 10 covers livestock that meets its definition.'),
  fact('Wheat growing in a field is outside AS 10.', 'Wheat growing in a field is a bearer plant under AS 10.', 'An annual crop is harvested as produce, so it does not bear produce for more than twelve months.'),
  fact('A major spare that meets the definition of property, plant and equipment is capitalised.', 'A major spare is always stock, however long it will be used.', 'Spares, stand-by and servicing equipment are assets of this kind when they meet the definition, and stock when they do not.'),
  fact('Equipment bought to meet a pollution rule can be recognised as an asset.', 'Equipment bought to meet a pollution rule must be charged to expense.', 'Without it the other assets could not lawfully be used, so it brings benefits through them.'),
  fact('Small items such as moulds and dies may be grouped and judged by their total value.', 'Small items such as moulds and dies must be judged one by one.', 'The standard does not fix the unit of measure, so minor items may be taken together.'),
  fact('Mineral rights and similar wasting assets are outside AS 10.', 'Mineral rights and similar wasting assets are depreciated under AS 10.', 'The standard covers the plant used at a mine, but not the minerals or the right to them.'),
  fact('Office furniture used by the accounts department is within AS 10.', 'Office furniture used by the accounts department is outside AS 10.', 'Administrative purposes cover all business uses other than production, supply and rental.'),
];

type Kind = 'ppe' | 'stock' | 'outside' | 'expense';
const KINDS = {
  ppe: { label: 'Property, plant and equipment', means: 'These are tangible items kept for use for more than twelve months.' },
  stock: { label: 'Inventory under AS 2', means: 'Inventory is held for sale, or to be used up in making goods.' },
  outside: { label: 'An asset that AS 10 leaves out', means: 'AS 10 leaves out wasting assets, things that are not tangible, and living things other than bearer plants and livestock kept for use.' },
  expense: { label: 'An expense of the period', means: 'Day-to-day servicing keeps an asset going and creates no new one.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('A dairy company owns 400 milch cows.', 'ppe', 'outside', 'The cows are kept for years for their milk. Until there is a standard on agriculture, AS 10 covers livestock that meets its definition.'),
  item('An oil company carries forward what it has spent on the search for oil in a new field.', 'outside', 'ppe', 'Spending on the search for oil, gas and minerals is left out of AS 10, and so are the minerals.'),
  item('A furniture maker buys the right to use a registered design for eight years.', 'outside', 'ppe', 'The right serves for years, but it is not tangible. AS 26 deals with it.'),
  item('A coffee grower owns bushes that will bear berries for 25 years.', 'ppe', 'outside', 'The bushes bear produce for many years and will not be sold as produce, so they are bearer plants.'),
  item('A company holds the right to extract limestone from a hill.', 'outside', 'ppe', 'Mineral rights are wasting assets, which AS 10 leaves out.'),
  item('A car dealer has 30 new cars in its showroom.', 'stock', 'ppe', 'The cars are held for sale in the ordinary course.'),
  item('A car rental company has 30 cars that it lets out by the day for four years.', 'ppe', 'stock', 'Assets held for rental to others for more than twelve months are property, plant and equipment.'),
  item('A mill pays for the monthly oiling and small adjustments of its looms.', 'expense', 'ppe', 'This is day-to-day servicing, charged to profit and loss as incurred.'),
  item('A power company keeps a spare turbine shaft that will be used for about eight years once fitted.', 'ppe', 'stock', 'A major spare that will serve for more than twelve months meets the definition.'),
  item('A factory keeps a drum of lubricating oil and a box of fuses in its store.', 'stock', 'expense', 'These are supplies to be used up in production, so they are inventory until they are issued.'),
  item('A paper maker grows trees that will be cut down for pulp in the seventh year.', 'outside', 'ppe', 'The trees are themselves the produce, so they are not bearer plants. They are biological assets.'),
  item('A tannery installs an effluent plant that the pollution board insists on.', 'ppe', 'expense', 'Without it the tannery could not run, so it brings benefits through the other assets.'),
  item('A company repaints its office walls every second year to keep them clean.', 'expense', 'ppe', 'It is ordinary upkeep. The building is not a new or a better asset after it.'),
];

// ---------------------------------------------------------------- c2: what goes into cost

type Treat = 'add' | 'less' | 'expense' | 'other';
const TREATS = {
  add: { label: 'Added in finding the cost of the machine', means: 'Cost takes in the price and what is directly needed to bring the asset to its place and condition for use.' },
  less: { label: 'Deducted in finding the cost of the machine', means: 'Trade discounts, rebates and the net proceeds of test samples bring cost down.' },
  expense: { label: 'Charged to the statement of profit and loss', means: 'General overheads, opening costs and costs after the asset is ready are expenses.' },
  other: { label: 'Carried in another account of the balance sheet', means: 'A tax that can be recovered, a deposit or stock in the store is an asset of its own.' },
} as const;
const TREAT_ITEMS: Item<Treat>[] = [
  item('Import duty paid on the machine, which cannot be recovered.', 'add', 'other', 'A duty that is not refundable is part of the purchase price.', 'Import duty that cannot be recovered'),
  item('GST paid on the machine, for which input tax credit is available.', 'other', 'add', 'The tax will be recovered, so it is a receivable and no part of cost.', 'GST for which credit is available'),
  item('A trade discount allowed by the seller of the machine.', 'less', 'expense', 'The price goes in after trade discounts and rebates.', 'The seller’s trade discount'),
  item('Wages of the fitters who assembled the machine at the site.', 'add', 'expense', 'Assembly is needed to bring the machine to working condition.', 'Wages of the fitters who assembled it'),
  item('A function held for guests on the day the machine was started.', 'expense', 'add', 'An inauguration is a cost of opening, and does not help the machine to work.', 'A function to inaugurate it'),
  item('Fees for training the operators of the machine.', 'expense', 'add', 'Staff training is named among the costs that are not costs of the asset.', 'Training of its operators'),
  item('Material used up in testing whether the machine works properly.', 'add', 'expense', 'Testing whether the asset functions properly is directly attributable to it.', 'Material used up in testing it'),
  item('Money received from selling samples made while the machine was being tested.', 'less', 'expense', 'Test cost is taken net of what the samples bring in.', 'Money from sale of test samples'),
  item('Concrete foundation laid for the machine.', 'add', 'expense', 'Site preparation is needed before the machine can be used.', 'The concrete foundation laid for it'),
  item('A share of the salaries of the head office accounts staff.', 'expense', 'add', 'Administration and other general overheads are not costs of the asset.', 'A share of head office salaries'),
  item('Loss of the first three months, when orders were few and the machine ran half empty.', 'expense', 'add', 'Early operating losses arise after the machine is ready for use.', 'Loss of the first slack months'),
  item('Oil and small spares bought with the machine and kept in the store.', 'other', 'add', 'They are inventory until they are used.', 'Oil and small spares kept in store'),
  item('A refundable deposit paid to the transport company that carried the machine.', 'other', 'add', 'It will come back, so it is a receivable.', 'A refundable deposit with the carrier'),
  item('A rebate given by the maker because the order was large.', 'less', 'expense', 'A rebate reduces the purchase price.', 'The maker’s rebate for a large order'),
];

// ---------------------------------------------------------------- c3: exchange

const EXCHANGE: Scene[] = [
  {
    stem: 'A company gives a delivery van and receives a plot of land. Their use and cash flows are quite unlike. The van stands in the books at ₹ 6,00,000 and dealers would pay ₹ 7,50,000 for it. Nobody can value the land reliably. At what amount is the land recorded?',
    correct: '₹ 7,50,000, the fair value of the van',
    wrong: [
      err('₹ 6,00,000, the book amount of the van', 'Carried the book amount across.', 'That is done only when the exchange lacks commercial substance or neither fair value is reliable. Here the van can be valued.', true),
      err('₹ 6,75,000, the average of the two figures', 'Took an average.', 'The standard names one measure and does not average.'),
      err('At a nominal amount, as the land has no value', 'Took the lack of a value for the land as a value of nil.', 'The fair value of the asset given up measures the cost.'),
    ],
    why: 'The cash flows change, so the exchange has commercial substance. The van can be valued, and what it would fetch becomes the cost of the land.',
  },
  {
    stem: 'Two bus companies swap similar buses of the same age on like routes, so that repairs are easier. Neither expects its cash flows to change much. The bus given up stands at ₹ 14,00,000 and could be sold for ₹ 17,00,000. At what amount is the bus received recorded?',
    correct: '₹ 14,00,000, the book amount of the bus given up',
    wrong: [
      err('₹ 17,00,000, the fair value of the bus given up', 'Used fair value though nothing has really changed.', 'Without commercial substance the book amount is carried over, and no profit is shown.', true),
      err('₹ 14,00,000, with a profit of ₹ 3,00,000 shown as well', 'Mixed the two measures.', 'If the new bus takes over the book amount, there is no gain to show.'),
      err('₹ 17,00,000, with ₹ 3,00,000 taken to a reserve', 'Treated the swap as a revaluation.', 'An exchange is not a revaluation, and this one gives no gain.'),
    ],
    why: 'The exchange lacks commercial substance, because risk, timing and amount of the cash flows stay much the same. The asset received takes the carrying amount of the asset given up.',
  },
  {
    stem: 'A company exchanges a crane for a boring machine. The change in cash flows is significant. The crane stands at ₹ 20,00,000 and its fair value is put at ₹ 23,00,000. The boring machine is sold every week in an active market at ₹ 22,00,000, which is clearer evidence. No cash passes. What is the cost of the boring machine?',
    correct: '₹ 22,00,000, its own fair value',
    wrong: [
      err('₹ 23,00,000, the fair value of the crane', 'Kept to the asset given up in every case.', 'The value of the asset received is used when it is more clearly evident.', true),
      err('₹ 20,00,000, the carrying amount of the crane', 'Carried the book amount across.', 'The exchange has commercial substance and reliable values exist.'),
      err('₹ 22,50,000, the average of the two values', 'Took an average.', 'One fair value is used, the one with the clearer evidence.'),
    ],
    why: 'Fair value of the asset given up is the usual measure. It gives way when there is clearer evidence for the value of what comes in.',
  },
  {
    stem: 'A company gives a specially built press for a patent mould of a kind nobody trades in. The use of the two is quite different. Neither has a fair value that can be found reliably. The press cost ₹ 9,00,000 and stands at ₹ 5,00,000 after depreciation. What is the cost of the mould?',
    correct: '₹ 5,00,000, the carrying amount of the press',
    wrong: [
      err('₹ 9,00,000, the original cost of the press', 'Took the gross amount.', 'The carrying amount is cost less depreciation to date.', true),
      err('Nil, as neither asset can be valued', 'Took “no reliable value” as “no value”.', 'The carrying amount of the asset given up is used instead.'),
      err('₹ 4,00,000, the depreciation written off so far', 'Picked the depreciation.', 'It is what has been used up, not what is given.'),
    ],
    why: 'When neither fair value can be measured reliably, the cost is the carrying amount of the asset given up.',
  },
  {
    stem: 'A company buys land, a building and a crane together for one price of ₹ 90,00,000. How is this price shared among them?',
    correct: 'In the ratio of their fair values at the date of purchase',
    wrong: [
      err('In the ratio of their book amounts with the seller', 'Used the seller’s books.', 'The seller’s figures depend on when and how the seller bought them.', true),
      err('Equally, as they were bought under one agreement', 'Shared by number.', 'Three assets of different worth cannot have the same cost.'),
      err('It is not shared; the three are shown as one asset', 'Kept unlike assets together.', 'Land is not depreciated and a building is, so they have to be separate.'),
    ],
    why: 'A consolidated price is apportioned on the basis of fair values at the date of acquisition, estimated by competent valuers if need be.',
  },
  {
    stem: 'A machine is bought on 1 April 2026 for ₹ 13,20,000, payable after two years. A cash buyer would have paid ₹ 11,00,000. The machine is ready for use at once. How is the difference of ₹ 2,20,000 treated?',
    correct: 'As interest, spread over the two years of credit',
    wrong: [
      err('As part of the cost of the machine', 'Took the total payment as cost.', 'Cost is the cash price equivalent. The rest is the price of waiting.', true),
      err('As an expense of the year of purchase', 'Charged it all at once.', 'It accrues with time over the period of credit.'),
      err('As a revaluation loss on the machine', 'Mistook interest for a fall in value.', 'The machine was worth its cash price on the day it was bought.'),
    ],
    why: 'When payment is deferred beyond normal credit terms, the excess over the cash price is interest over the credit period. It would be capitalised only if AS 16 allowed it, and a machine ready for use is not a qualifying asset.',
  },
  {
    stem: 'A company gives a lathe with a fair value of ₹ 8,00,000 and pays ₹ 1,50,000 in cash for a larger lathe that will change its cash flows a good deal. The old lathe stood at ₹ 6,50,000. What is taken to the statement of profit and loss?',
    correct: 'A gain of ₹ 1,50,000 on the old lathe',
    wrong: [
      err('Nothing, as one lathe has replaced another', 'Treated the exchange as if it lacked commercial substance.', 'The cash flows change significantly, so fair value is used and the gain is shown.', true),
      err('A loss of ₹ 1,50,000, the cash paid', 'Charged the cash paid as a loss.', 'The cash is part of the cost of the new lathe.'),
      err('A gain of ₹ 3,00,000, gain and cash together', 'Added the cash paid to the gain.', 'The gain is only the fair value of the old lathe less its book amount.'),
    ],
    why: 'The old lathe is given up at its fair value of ₹ 8,00,000 against a carrying amount of ₹ 6,50,000. The new one costs ₹ 9,50,000.',
  },
  {
    stem: 'An exchange of assets has commercial substance when one of these holds. Which one?',
    correct: 'The risk, timing or amount of cash flows changes significantly',
    wrong: [
      err('The two assets belong to different classes in the books', 'Looked at the labels of the assets.', 'Assets of one class may still have quite different cash flows, and the other way about.', true),
      err('Some cash passes from one of the companies to the other', 'Looked for a payment.', 'Cash may pass in any exchange. It does not decide the question.'),
      err('The fair value of the asset is above its carrying amount', 'Looked for a gain.', 'A gain follows from the measure used; it is no test of substance.'),
    ],
    why: 'The test compares the cash flows, or the enterprise-specific value of the operations, before and after. The difference must be significant against the fair values exchanged.',
  },
];

// ---------------------------------------------------------------- c4: parts and depreciation

const PARTS: Fact[] = [
  fact('A part whose cost is a significant share of the whole is depreciated separately.', 'A part whose cost is a significant share of the whole is charged to expense.', 'Parts wear out at different speeds, so each big part has its own charge.'),
  fact('Significant parts with the same life and method may be grouped for depreciation.', 'Significant parts may never be grouped, even with the same life and method.', 'Grouping them gives the same charge with less work.'),
  fact('When a part is replaced, the carrying amount of the old part is taken out.', 'When a part is replaced, the old part stays in the books until the whole item is sold.', 'Two parts would otherwise be carried where only one exists.'),
  fact('The cost of a regular major inspection is capitalised like a replaced part, if the tests are met.', 'The cost of a regular major inspection is charged to expense in every case.', 'It serves the years until the next inspection. What is left of the last one is taken out.'),
  fact('Depreciation begins when the asset is available for use.', 'Depreciation begins when the asset is first put to use.', 'It starts once the asset is in the place and condition needed, even if it stands waiting.'),
  fact('Depreciation goes on while an asset is idle, unless a usage method is applied.', 'Depreciation stops as soon as an asset falls idle, whatever the method.', 'Time and obsolescence go on. Under a usage method the charge can be nil without production.'),
  fact('Useful life and residual value are reviewed at least at each financial year-end.', 'Useful life and residual value are fixed on purchase and never reviewed.', 'They are estimates, and a change is treated as a change in an estimate.'),
  fact('A change in the method of depreciation is a change in an accounting estimate.', 'A change in the method of depreciation is a change in an accounting policy.', 'The method follows the pattern of use expected. The change therefore works forward, with no arrears.'),
  fact('A method of depreciation based on the revenue earned is not appropriate.', 'A method of depreciation based on the revenue earned is the best one.', 'Revenue depends on prices and selling effort, not only on the use of the asset.'),
  fact('Depreciation is charged even if the fair value of an asset is above its carrying amount.', 'Depreciation is not charged if the fair value of an asset is above its carrying amount.', 'It spreads cost over life and is not a measure of value. The charge is nil only if residual value reaches the carrying amount.'),
  fact('Depreciation of a machine used to make goods goes into the cost of those goods.', 'Depreciation of a machine used to make goods is kept out of the cost of those goods.', 'Where the benefit goes into another asset, the charge becomes part of its cost.'),
];

// ---------------------------------------------------------------- c5: revaluation

const REVALUATION: Fact[] = [
  fact('A first rise on revaluation is credited to revaluation surplus.', 'A first rise on revaluation is credited to the statement of profit and loss.', 'The gain has not been realised, so it goes direct to owners’ interests.'),
  fact('A rise goes to profit and loss so far as it reverses an earlier fall of the same asset charged there.', 'A rise goes to surplus even if it reverses an earlier fall of the same asset charged to profit and loss.', 'The reversal is shown where the fall was shown.'),
  fact('A first fall on revaluation is charged to the statement of profit and loss.', 'A first fall on revaluation is charged to the general reserve.', 'There is no surplus of that asset to absorb it.'),
  fact('A fall is first set against the revaluation surplus of the same asset.', 'A fall is first set against the revaluation surplus of any asset of the company.', 'The surplus of one asset cannot hide the loss on another.'),
  fact('If one asset is revalued, the whole class to which it belongs is revalued.', 'If one asset is revalued, the others of its class may stay at cost.', 'Otherwise a company could pick only the assets that have risen.'),
  fact('Cost model or revaluation model is chosen for a class of assets as a whole.', 'Cost model or revaluation model is chosen for each asset by itself.', 'A class may not be a mixture of costs and values.'),
  fact('A revalued asset is carried at fair value less later depreciation and impairment.', 'A revalued asset is carried at fair value and is no longer depreciated.', 'It is still being used up, so depreciation runs on the revalued amount.'),
  fact('Extra depreciation caused by a revaluation may be transferred from surplus to revenue reserves.', 'Extra depreciation caused by a revaluation may be credited from surplus to profit and loss.', 'The transfer between reserves does not pass through the statement of profit and loss.'),
  fact('On sale of the asset, its revaluation surplus may be moved to revenue reserves.', 'On sale of the asset, its revaluation surplus is added to the profit on sale.', 'A transfer from the surplus goes straight to reserves.'),
  fact('Depreciation written off to date may be set against the gross amount on revaluation.', 'Depreciation written off to date must be credited to profit and loss on revaluation.', 'It is either eliminated against the gross amount or restated along with it. Neither is income.'),
];

// ---------------------------------------------------------------- c6: dismantling

const DISMANTLE: Fact[] = [
  fact('The first estimate of dismantling and site restoration is part of the cost of the asset.', 'The first estimate of dismantling and site restoration is charged in the last year of use.', 'The duty arises on installing the asset, so its cost is spread over the years of use.'),
  fact('The obligation to dismantle is measured at its present value.', 'The obligation to dismantle is measured at the full future sum.', 'AS 29 discounts provisions of this kind, though it does not discount others.'),
  fact('The yearly unwinding of the discount is charged to profit and loss.', 'The yearly unwinding of the discount is added to the cost of the asset.', 'It arises from the passage of time, after the asset is ready.'),
  fact('Under the cost model, a rise in the dismantling estimate is added to the cost of the asset.', 'Under the cost model, a rise in the dismantling estimate is charged at once to profit and loss.', 'The new amount is then depreciated over the remaining life.'),
  fact('Under the cost model, a fall in the estimate is taken off the asset only down to nil.', 'Under the cost model, a fall in the estimate may turn the asset into a credit balance.', 'What is left over after the carrying amount is exhausted goes to profit and loss.'),
  fact('After the end of the asset’s useful life, changes in the liability go to profit and loss.', 'After the end of the asset’s useful life, changes in the liability are added to the asset.', 'No years of use remain over which to spread them.'),
  fact('Restoring a site after producing goods on it during the period is a cost of inventory.', 'Restoring a site after producing goods on it during the period is a cost of the plant.', 'AS 2 applies where the duty arises from making goods in that period.'),
  fact('Under the revaluation model, a rise in the liability first reduces that asset’s surplus.', 'Under the revaluation model, a rise in the liability is credited to that asset’s surplus.', 'Only what exceeds the surplus is charged to profit and loss.'),
  fact('A legal duty to clear the site is recognised even though it is many years away.', 'A legal duty to clear the site is recognised only in the year of clearing.', 'The duty exists from the day the plant is put up. Distance in time affects only the discount.'),
];

// ---------------------------------------------------------------- c7: retirement, disposal, Ind AS 16

const COMPARE: Fact[] = [
  fact('AS 10 and Ind AS 16 both ask for separate depreciation of significant parts.', 'Only Ind AS 16, and not AS 10, asks for separate depreciation of significant parts.', 'The present AS 10 has the same rule on parts.'),
  fact('AS 10 and Ind AS 16 both offer a cost model and a revaluation model.', 'Ind AS 16 offers a cost model only, while AS 10 offers revaluation as well.', 'Under both, the choice covers a whole class.'),
  fact('Assets held for disposal are dealt with in AS 10, but in Ind AS 105 under the other set.', 'Assets held for disposal are dealt with in AS 10 and also in Ind AS 16.', 'Under Ind AS a separate standard covers assets held for sale.'),
  fact('A rise on revaluation goes direct to surplus under AS 10, and through other comprehensive income under Ind AS 16.', 'A rise on revaluation goes direct to surplus under Ind AS 16, and through other comprehensive income under AS 10.', 'Companies that follow AS do not present other comprehensive income.'),
  fact('AS 10 and Ind AS 16 both take the first estimate of dismantling cost into the cost of the asset.', 'Ind AS 16 takes the first estimate of dismantling cost into cost, while AS 10 forbids it.', 'The two agree on this point.'),
  fact('AS 10 and Ind AS 16 both measure an exchange with commercial substance at fair value, if it is reliable.', 'AS 10 measures every exchange at book amount, while Ind AS 16 measures it at fair value.', 'The present AS 10 has the same tests as Ind AS 16.'),
  fact('Dairy cows come under AS 10 for the present, but under Ind AS 41 in the other set.', 'Dairy cows come under AS 10 for the present, and under Ind AS 16 in the other set.', 'Ind AS 41 deals with living animals. AS has no standard on agriculture as yet.'),
  fact('Under both sets, a new method of depreciation is a change in an estimate.', 'Under AS 10 a new method of depreciation is a change in policy, and under Ind AS 16 in an estimate.', 'Both look to the expected pattern of use and work forward.'),
  fact('Under both sets, a profit on sale of plant is not shown as revenue.', 'Under AS 10 a profit on sale of plant is shown as revenue, unlike Ind AS 16.', 'Revenue comes from ordinary activities. Assets let out and then sold as a routine are the exception.'),
];

const RETIRE: Scene[] = [
  {
    stem: 'A company has stopped using an old boiler and keeps it for sale. Its carrying amount is ₹ 3,40,000. It can be sold for ₹ 2,90,000 after costs. How is it shown at the year-end?',
    correct: 'At ₹ 2,90,000, with ₹ 50,000 charged to profit and loss',
    wrong: [
      err('At ₹ 3,40,000, until the boiler is really sold', 'Waited for the sale.', 'An asset held for disposal is taken at the lower of the two amounts, and a write-down is recognised at once.', true),
      err('At ₹ 2,90,000, with ₹ 50,000 charged to a reserve', 'Took the write-down to a reserve.', 'The standard sends it to the statement of profit and loss.'),
      err('At ₹ 3,15,000, midway between the two amounts', 'Took an average.', 'The lower of the two is used.'),
    ],
    why: 'An asset that is out of use and waiting to be sold is stated at the lower of carrying amount and net realisable value.',
  },
  {
    stem: 'A flood destroys a machine in February 2026. The insurer admits the claim in May 2026, after the accounts of the year to 31 March 2026 are approved. When is the compensation taken to profit and loss?',
    correct: 'In 2026-27, the year in which it becomes receivable',
    wrong: [
      err('In 2025-26, the year in which the machine was lost', 'Matched the claim with the loss.', 'The loss and the compensation are separate events, each recorded when it arises.', true),
      err('Never; it is deducted from the cost of the new machine', 'Set the claim against the replacement.', 'The new machine is recorded at its own full cost.'),
      err('Over the life of the machine that replaces the old one', 'Treated the claim as a grant for an asset.', 'It makes good a loss, and is income when receivable.'),
    ],
    why: 'Compensation from a third party for an asset lost is included in profit and loss when it becomes receivable.',
  },
  {
    stem: 'A company lets out projectors for three years and then, as a matter of routine, sells them. What happens to a projector when it is no longer let out and is held for sale?',
    correct: 'It moves to inventory at its carrying amount',
    wrong: [
      err('It moves to inventory at its expected selling price', 'Took a profit before the sale.', 'The transfer is made at the carrying amount.', true),
      err('It stays in fixed assets, and the gain is other income', 'Used the rule for a plant that is sold now and then.', 'Here selling after rental is a part of the ordinary business.'),
      err('It is written off, and the whole price is a gain', 'Took the asset out before it was sold.', 'It still has a value, and is stock until it is sold.'),
    ],
    why: 'For a company that routinely sells what it has let out, the assets become inventory when rental ends, and the sale is revenue.',
  },
  {
    stem: 'A machine with a carrying amount of ₹ 5,20,000 is sold for ₹ 6,00,000. The broker takes ₹ 15,000. What is recorded in the statement of profit and loss?',
    correct: 'A gain of ₹ 65,000, not shown as revenue',
    wrong: [
      err('Revenue of ₹ 6,00,000 and a cost of ₹ 5,35,000', 'Treated the machine as goods sold.', 'Sale of plant is not an ordinary activity, so only the gain is shown.', true),
      err('A gain of ₹ 80,000, not shown as revenue', 'Left out the broker’s charge.', 'The gain is net proceeds less carrying amount.'),
      err('A credit of ₹ 65,000 to revaluation surplus', 'Took a realised gain to a reserve.', 'The gain on derecognition goes to profit and loss.'),
    ],
    why: 'Net proceeds are ₹ 5,85,000 and the carrying amount ₹ 5,20,000. The gain of ₹ 65,000 goes to profit and loss, but gains of this kind are not revenue.',
  },
  {
    stem: 'A press is no longer used, but the company has not decided to dispose of it. It is not fully depreciated, and depreciation is by the straight-line method. What happens to depreciation?',
    correct: 'It goes on as before while the press lies idle',
    wrong: [
      err('It stops from the day the press falls idle', 'Took being idle as the end of depreciation.', 'It stops only when the asset is held for disposal or derecognised, whichever is earlier.', true),
      err('It is charged at half the rate while the press is idle', 'Made up a middle way.', 'The straight-line charge does not depend on use.'),
      err('It is reversed for the months in which it was idle', 'Wrote back a proper charge.', 'The press goes on losing its usefulness with time.'),
    ],
    why: 'Being idle does not end depreciation. It ends when an asset is retired and held for disposal, or derecognised, whichever comes first.',
  },
  {
    stem: 'The seats of a cinema are replaced. The old seats were never recorded apart from the building, and their share of cost cannot be found. How can their carrying amount be estimated?',
    correct: 'From the cost of the new seats, as a guide to what the old ones cost',
    wrong: [
      err('It need not be: the old seats stay in the cost of the building', 'Left the old part in the books.', 'The replaced part is taken out whether or not it was recorded apart.', true),
      err('From the insurance value of the whole cinema this year', 'Looked to a figure for something else.', 'That says nothing of what the seats cost when bought.'),
      err('It is taken as nil, so the new seats are charged to expense', 'Turned a replacement into an expense.', 'The new seats meet the tests and are capitalised.'),
    ],
    why: 'If the carrying amount of the replaced part cannot be determined, the cost of the replacement may be used as an indication of its original cost.',
  },
  {
    stem: 'A company sells its only revalued plot of land. The revaluation surplus on it is ₹ 12,00,000. What may be done with the surplus?',
    correct: 'It may be moved to revenue reserves, outside profit and loss',
    wrong: [
      err('It is added to the profit on sale in the statement of profit and loss', 'Passed the surplus through profit.', 'Transfers from this surplus never go through profit and loss.', true),
      err('It must stay in revaluation surplus as long as the company exists', 'Took the surplus as locked for ever.', 'It may be moved when the asset is derecognised.'),
      err('It is set off against falls in value of the company’s machinery', 'Used it for another asset.', 'A surplus serves only the asset it arose on.'),
    ],
    why: 'When an asset is derecognised, the surplus relating to it may be transferred to revenue reserves. The transfer does not touch the statement of profit and loss.',
  },
  {
    stem: 'A company buys a plot with an old godown on it, because it wants the plot and the godown. How are the two recorded?',
    correct: 'As two assets, of which only the godown is depreciated',
    wrong: [
      err('As one asset, depreciated over the life of the godown', 'Kept land and building together.', 'They are separable assets with different lives.', true),
      err('As one asset, not depreciated because land does not wear out', 'Gave the building the life of the land.', 'A building has a limited life, even when the land under it rises in value.'),
      err('As two assets, both of them depreciated over the same life', 'Depreciated the land.', 'Land has as a rule an unlimited life. Quarries and landfill sites are exceptions.'),
    ],
    why: 'Land and buildings are accounted for separately even when acquired together. A rise in the value of land does not change the depreciable amount of the building.',
  },
];

const TERMS: [string, string][] = [
  ['Carrying amount', 'Amount in the books after depreciation and impairment to date'],
  ['Depreciable amount', 'Cost, or the amount that replaces it, less residual value'],
  ['Residual value', 'What disposal would bring now if the asset were already at the end of its life'],
  ['Useful life', 'Period of use, or output, that the enterprise expects from the asset'],
  ['Recoverable amount', 'Higher of net selling price and value in use'],
  ['Fair value', 'Price between knowledgeable, willing parties at arm’s length'],
  ['Bearer plant', 'Living plant that yields produce for more than twelve months'],
  ['Revaluation surplus', 'Head of owners’ interests that holds unrealised rises in value'],
  ['Gross carrying amount', 'Cost or revalued amount before taking off depreciation'],
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A60.what-kind-of-item', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'How is this item classified under the Accounting Standards?', hints: ['Is it kept for use or for sale? Will it serve for more than twelve months?', 'Is it tangible? If it is a living thing, is it kept for its yield or grown to be cut?'] }),
  factTemplate({ id: 'A60.true-scope', conceptId: 'c1', difficulty: 'medium', about: 'the assets that AS 10 covers', facts: SCOPE, hints: ['Think of use against sale, and of the two tests for recognition.'] }),
  classifyTemplate({ id: 'A60.part-of-cost-or-not', conceptId: 'c2', difficulty: 'easy', cats: TREATS, items: TREAT_ITEMS, ask: 'A company has bought a new machine. How is this item treated?', hints: ['Was it needed to bring the machine to its place and working condition?'] }),
  pickTemplate({
    id: 'A60.pick-by-treatment',
    conceptId: 'c2',
    difficulty: 'medium',
    cats: TREATS,
    items: TREAT_ITEMS,
    asks: { add: 'A company has bought a machine. Which of these is **added** in finding its cost?', less: 'A company has bought a machine. Which of these is **deducted** in finding its cost?', expense: 'A company has bought a machine. Which of these is charged to the statement of profit and loss as an **expense**?', other: 'A company has bought a machine. Which of these is carried as a **separate asset**, and not in the cost of the machine?' },
    hints: ['Ask of each item: did it help to bring the machine to its place and condition for use?'],
  }),
  sceneTemplate({ id: 'A60.exchange-and-price', conceptId: 'c3', difficulty: 'complex', scenes: EXCHANGE, hints: ['Do the cash flows really change? Is there a reliable fair value?'] }),
  factTemplate({ id: 'A60.true-parts', conceptId: 'c4', difficulty: 'medium', about: 'depreciation and the parts of an asset under AS 10', facts: PARTS, hints: ['Each big part has a life of its own, and estimates are looked at every year.'] }),
  statementsTemplate({ id: 'A60.statements-revaluation', conceptId: 'c5', difficulty: 'complex', about: 'revaluation under AS 10', facts: REVALUATION, hints: ['Follow each asset by itself: what was shown for it before?'] }),
  tfTemplate({ id: 'A60.tf-revaluation', conceptId: 'c5', difficulty: 'easy', facts: REVALUATION, hints: ['A rise that has not been realised is not income, unless it undoes an earlier charge.'] }),
  factTemplate({ id: 'A60.true-dismantling', conceptId: 'c6', difficulty: 'complex', about: 'the cost of dismantling an asset and restoring its site', facts: DISMANTLE, hints: ['The duty arises early, and is paid late. Think of present value and of remaining life.'] }),
  matchTemplate({ id: 'A60.match-terms', conceptId: 'c7', difficulty: 'easy', intro: 'Match each term of AS 10 with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  sceneTemplate({ id: 'A60.retired-lost-or-sold', conceptId: 'c7', difficulty: 'medium', scenes: RETIRE, hints: ['What event has happened, and what is the asset now held for?'] }),
  factTemplate({ id: 'A60.compared-with-ind-as', conceptId: 'c7', difficulty: 'complex', about: 'AS 10 and Ind AS 16', facts: COMPARE, hints: ['The present AS 10 was written to be close to Ind AS 16. Look for the few points on which they part.'] }),
].map((t) => twoMarks(t as Template));
