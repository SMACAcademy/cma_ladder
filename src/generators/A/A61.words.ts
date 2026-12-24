/** A61 word templates: monetary and other items, exchange differences, long-term items, forward contracts, foreign operations, and Ind AS 21. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: which rate

type Rate = 'closing' | 'bought' | 'valued' | 'note';
const RATES = {
  closing: { label: 'Shown at the closing rate', means: 'Money held, and sums to be received or paid in money, are monetary items.' },
  bought: { label: 'Kept at the rate on the date of purchase', means: 'A non-monetary item carried at cost keeps the rate of the day it was bought.' },
  valued: { label: 'Shown at the rate when its value was fixed', means: 'A non-monetary item carried at a value takes the rate of the day of that value.' },
  note: { label: 'Not recorded, only disclosed in a note', means: 'A contingent liability is not in the balance sheet. The note is written at the closing rate.' },
} as const;
const RATE_ITEMS: Item<Rate>[] = [
  item('US dollars held in a bank account abroad.', 'closing', 'bought', 'Money held is a monetary item.', 'Dollars held in a bank abroad'),
  item('The sum owed to a supplier in Germany, payable in euro.', 'closing', 'bought', 'It will be settled in a fixed amount of euro.', 'A sum in euro owed to a supplier'),
  item('A sum in pounds due from a customer in Britain.', 'closing', 'bought', 'A fixed amount of pounds is to be received.', 'Pounds due from a customer'),
  item('A five-year loan in yen taken from a Japanese bank.', 'closing', 'bought', 'However long its term, a loan is repaid in money.', 'A five-year loan in yen'),
  item('Interest accrued on a dollar loan and still to be paid.', 'closing', 'bought', 'A fixed amount of dollars is payable.', 'Accrued interest in dollars'),
  item('A machine imported from Italy and carried at cost less depreciation.', 'bought', 'closing', 'The price was fixed in rupees on the day of purchase. No money is to be received or paid for it now.', 'An imported machine carried at cost'),
  item('Raw material imported in January and carried at cost.', 'bought', 'closing', 'Stock is not money, and it is carried at its cost.', 'Imported material carried at cost'),
  item('Shares of a foreign company, held for the long term at cost.', 'bought', 'closing', 'Shares give no right to a fixed sum of money.', 'Foreign shares carried at cost'),
  item('A patent bought in Swiss francs and carried at cost less amortisation.', 'bought', 'closing', 'A right to use an invention is not money.', 'A patent bought in Swiss francs'),
  item('Imported stock written down to a net realisable value fixed in dollars on 31 March.', 'valued', 'bought', 'Its value was found in dollars on that day, so the rate of that day goes with it.', 'Imported stock at a realisable value in dollars'),
  item('A building abroad carried at a fair value found in dollars by a valuer.', 'valued', 'bought', 'The rate goes with the day of the valuation.', 'A building abroad carried at fair value'),
  item('A guarantee in dollars given for a loan of an associate, not likely to be called.', 'note', 'closing', 'It is a contingent liability.', 'A guarantee in dollars, not likely to be called'),
  item('A claim in euro against the company that its lawyers expect it to win.', 'note', 'closing', 'Payment is not probable, so nothing is recorded.', 'A claim in euro that is likely to fail'),
];

// ---------------------------------------------------------------- c2: exchange differences

const DIFFERENCES: Fact[] = [
  fact('A purchase in foreign currency is first recorded at the rate on the date of the transaction.', 'A purchase in foreign currency is first recorded at the rate on the date of payment.', 'What happens to the rate later is a matter of the debt, and not of the goods.'),
  fact('An average rate for a week or month may be used if rates do not move much.', 'An average rate for a week or month may be used even if rates move sharply.', 'It serves as an approximation to the actual rate, and must be close to it.'),
  fact('An exchange difference on a trade creditor goes to the statement of profit and loss.', 'An exchange difference on a trade creditor is added to the cost of the goods bought.', 'The purchase was complete at the first rate. The change belongs to the debt.'),
  fact('An unrealised exchange gain on a debtor at the year-end is taken to profit and loss.', 'An unrealised exchange gain on a debtor at the year-end is held back until receipt.', 'The rule is the same for gains and for losses on monetary items.'),
  fact('A debt settled in a later year has its exchange difference split between the years.', 'A debt settled in a later year has its whole exchange difference in the year of payment.', 'Each year takes the change in rate that took place in it.'),
  fact('A stock of imported goods carried at cost is not restated when the rate changes.', 'A stock of imported goods carried at cost is restated at the closing rate.', 'It is a non-monetary item carried at historical cost.'),
  fact('If a sum in foreign currency cannot be sent home, it is shown at what it is likely to bring.', 'If a sum in foreign currency cannot be sent home, it is still shown at the official closing rate.', 'The closing rate does not then reflect what can be realised.'),
  fact('Exchange differences included in net profit or loss are disclosed.', 'Exchange differences are disclosed only when they are losses.', 'The reader is told the net amount in the profit or loss of the period.'),
];

// ---------------------------------------------------------------- c3: long-term items

const LONG_TERM: Fact[] = [
  fact('Under the option for long-term items, a loss on a loan for a machine is added to its cost.', 'Under the option for long-term items, a loss on a loan for a machine goes to a reserve.', 'It is then depreciated over the balance life of the machine.'),
  fact('A loss on a long-term loan for working capital goes to a translation difference account under the option.', 'A loss on a long-term loan for working capital is added to the cost of stock under the option.', 'From that account it is written off over the balance period of the loan.'),
  fact('The option for long-term items, once taken, cannot be withdrawn.', 'The option for long-term items may be taken in one year and dropped in the next.', 'It is irrevocable and covers all such items.'),
  fact('An item is long-term if its term was twelve months or more when it began.', 'An item is long-term if more than twelve months are left at the balance sheet date.', 'The term is counted from the date the asset or liability arose.'),
  fact('A company that does not take the option charges the loss on a long-term loan to profit and loss.', 'A company that does not take the option carries the loss on a long-term loan forward.', 'The general rule for monetary items then applies.'),
  fact('A gain on a dollar loan used to buy a machine reduces its cost under the option.', 'A gain on a dollar loan used to buy a machine is credited to capital reserve under the option.', 'The option works both ways: differences are added or deducted.'),
  fact('A company using the option has to disclose it, with the amount not yet written off.', 'A company using the option need not say so in its financial statements.', 'The reader must know that some differences have been kept out of profit.'),
  fact('Under the option, the difference on a loan to buy land is not added to the cost of the land.', 'Under the option, the difference on a loan to buy land is added to the cost of the land.', 'Land is not depreciated. The difference goes to the translation difference account.'),
];

// ---------------------------------------------------------------- c4: hedging contracts

const HEDGE: Fact[] = [
  fact('The premium on a contract that covers a debt is spread over the life of the contract.', 'The premium on a contract that covers a debt is charged when the contract is signed.', 'It is the price of certainty for the whole period.'),
  fact('Premium is the excess of the forward rate over the exchange rate on the day of the contract.', 'Premium is the excess of the forward rate over the rate on the day of settlement.', 'Both rates are known on the first day, so the premium never changes.'),
  fact('An exchange difference on a contract that covers a debt goes to profit and loss when rates change.', 'An exchange difference on a contract that covers a debt is held back until settlement.', 'It then meets the opposite difference on the debt in the same period.'),
  fact('A forward contract at a rate below the exchange rate of that day carries a discount.', 'A forward contract at a rate below the exchange rate of that day carries a premium.', 'For a buyer of currency the discount is income over the life of the contract.'),
  fact('Profit on cancelling a contract that covers a debt is income of that period.', 'Profit on cancelling a contract that covers a debt is spread over the years that follow.', 'The contract has ended, so nothing is left to spread it over.'),
  fact('A contract to buy dollars gains value when the dollar rises.', 'A contract to buy dollars loses value when the dollar rises.', 'The holder can still buy at the rate agreed. The gain offsets the loss on the debt in dollars.'),
  fact('AS 11 leaves out contracts that cover highly probable forecast transactions.', 'AS 11 covers contracts taken for highly probable forecast transactions in the same way as those for a debt.', 'Contracts for firm commitments and highly probable forecast transactions are outside its rules.'),
];

// ---------------------------------------------------------------- c5: trading contracts

const TRADING: Fact[] = [
  fact('In a contract held for trading, the premium is ignored.', 'In a contract held for trading, the premium is spread over its life.', 'The whole contract is brought to its market value instead.'),
  fact('A trading contract is measured at the forward rate for the time still left.', 'A trading contract is measured at the exchange rate of the year-end day.', 'What matters is the rate at which the same contract could be made today.'),
  fact('A gain on a trading contract open at the year-end is taken to profit and loss.', 'A gain on a trading contract open at the year-end is held back until it is closed.', 'The contract is marked to market, and gain or loss is recognised.'),
  fact('In the second year, a trading contract is compared with the forward rate used last.', 'In the second year, a trading contract is compared again with the rate first agreed.', 'Otherwise the gain of the first year would be counted twice.'),
  fact('A company that has agreed to sell dollars forward gains if the forward rate falls.', 'A company that has agreed to sell dollars forward gains if the forward rate rises.', 'It could now buy the dollars more cheaply than it has agreed to sell them.'),
];

// ---------------------------------------------------------------- c6: foreign operations

const OPERATIONS: Fact[] = [
  fact('The machines of an integral foreign operation are translated at the rate on their purchase date.', 'The machines of an integral foreign operation are translated at the closing rate.', 'It is treated as if the company itself had bought them.'),
  fact('The machines of a non-integral foreign operation are translated at the closing rate.', 'The machines of a non-integral foreign operation are translated at the rate on their purchase date.', 'All its assets and liabilities, monetary or not, take the closing rate.'),
  fact('Differences on translating a non-integral operation go to a reserve.', 'Differences on translating a non-integral operation go to profit and loss.', 'They hardly affect the cash flows of the company until the operation is disposed of.'),
  fact('Differences on translating an integral operation go to profit and loss.', 'Differences on translating an integral operation go to a reserve.', 'A change in the rate affects the company’s own cash flows almost at once.'),
  fact('On disposal of a non-integral operation, its translation reserve goes to profit and loss.', 'On disposal of a non-integral operation, its translation reserve goes to general reserve.', 'It is recognised in the same period as the gain or loss on disposal.'),
  fact('Income of a non-integral operation is translated at the rates on the transaction dates.', 'Income of a non-integral operation is translated at the opening rate.', 'An average of the period may be used in practice, if it is close to the actual rates.'),
  fact('A write-down of a foreign operation because of its losses is not a partial disposal.', 'A write-down of a foreign operation because of its losses is a partial disposal.', 'No part of the translation reserve is therefore taken to profit and loss.'),
  fact('An ordinary dividend from a non-integral operation is not a disposal of it.', 'Every dividend from a non-integral operation is a partial disposal of it.', 'It would be part of a disposal only if it gave back some of the investment.'),
  fact('Goodwill on buying a non-integral operation is translated at the closing rate.', 'Goodwill on buying a non-integral operation keeps the rate of the day of purchase.', 'It is treated like the other assets of the operation.'),
];

const TWO_KINDS: Scene[] = [
  {
    stem: 'A company in Kochi sends tea to its sales office in Dubai. The office sells it at prices fixed in Kochi and sends the money home each week. How is the office treated?',
    correct: 'As an integral operation, with differences in profit and loss',
    wrong: [
      err('As a non-integral operation, with differences in a reserve', 'Looked at the distance and not at the dependence.', 'The office only extends the company’s own business. It keeps no resources of its own.', true),
      err('As an integral operation, with differences in a reserve', 'Matched the kind with the wrong treatment.', 'For an integral operation the differences go to profit and loss.'),
      err('As a non-integral operation, with differences in profit and loss', 'Mixed the two treatments.', 'Neither the kind nor the treatment fits.'),
    ],
    why: 'The office sells the company’s goods at the company’s prices and passes on the money. A change in the rate affects the company’s cash flows at once.',
  },
  {
    stem: 'A subsidiary in Kenya makes and sells cement there. It buys, borrows and pays wages in shillings and invests its own surplus. How are its assets translated?',
    correct: 'All of them at the closing rate',
    wrong: [
      err('Machines at purchase-date rates, debtors at the closing rate', 'Used the rules for an integral operation.', 'This subsidiary stands on its own feet, so it is non-integral.', true),
      err('All of them at the average rate of the year', 'Used the rate for income and expenses.', 'Assets and liabilities take the closing rate.'),
      err('All of them at the rate when the subsidiary was bought', 'Froze the rate.', 'Capital may keep its old rate in the working, but assets do not.'),
    ],
    why: 'It accumulates cash, incurs expenses, earns income and borrows in its own currency. That marks a non-integral operation, and all its assets and liabilities are translated at the closing rate.',
  },
  {
    stem: 'Which of these points to a **non-integral** foreign operation?',
    correct: 'Its selling prices depend mainly on local competition',
    wrong: [
      err('Its daily expenses are paid for by the company at home', 'Took support from home as a mark of independence.', 'An operation that lives on money from home is integral.', true),
      err('Its sales are mostly made in the country of the company', 'Took a sign of the other kind.', 'If the active market is the company’s own country, the operation is integral.'),
      err('Its goods come mainly from the company in India', 'Took a sign of the other kind.', 'Dependence on goods from the company points to an integral operation.'),
    ],
    why: 'Local prices, local costs, local loans and few dealings with the company all point to a non-integral operation.',
  },
  {
    stem: 'A branch abroad was integral up to 31 March 2026 and is non-integral from 1 April 2026. What happens to the difference that arises when its machines are translated at the rate of the date of change?',
    correct: 'It goes to the foreign currency translation reserve',
    wrong: [
      err('It goes to the statement of profit and loss', 'Kept to the rule of the past.', 'From the date of change the rules for non-integral operations apply.', true),
      err('It is ignored, as the machines keep their old rates', 'Left the machines at the old rates.', 'They are now translated at the rate of the date of change.'),
      err('It goes to the capital reserve of the branch', 'Picked another reserve.', 'The reserve for translation differences is used.'),
    ],
    why: 'When an integral operation becomes non-integral, differences on its non-monetary assets at that date are taken to the translation reserve.',
  },
  {
    stem: 'A non-integral operation abroad becomes integral from 1 April 2026. Its translation reserve has a credit balance of ₹ 6,00,000 on that day. What is done with this balance?',
    correct: 'It stays in the reserve until the operation is disposed of',
    wrong: [
      err('It is taken to profit and loss on the date of the change', 'Treated a change of kind as a disposal.', 'Nothing has been sold. Only a disposal brings the balance to profit and loss.', true),
      err('It is deducted from the book amount of the machines', 'Reworked the machines.', 'They keep their translated amounts of that day as their cost from then on.'),
      err('It is moved to general reserve on the date of the change', 'Moved it to another reserve.', 'It has to be recognised as income on disposal, so it is kept apart until then.'),
    ],
    why: 'A change from non-integral to integral does not release the differences gathered so far. Later differences go to profit and loss.',
  },
  {
    stem: 'A company sells 30% of its non-integral operation abroad. The translation reserve for it has a credit balance of ₹ 10,00,000. What is done with the reserve?',
    correct: '₹ 3,00,000 is taken to profit and loss as income',
    wrong: [
      err('₹ 10,00,000 is taken to profit and loss as income', 'Treated a part disposal as a full one.', 'Only the share that goes with the part disposed of is taken.', true),
      err('Nothing, until the whole operation has been sold', 'Waited for a full disposal.', 'A partial disposal releases its share of the reserve.'),
      err('₹ 3,00,000 is taken to general reserve', 'Kept it out of profit.', 'On disposal the differences are recognised as income or expense.'),
    ],
    why: 'On a partial disposal the proportionate share of the accumulated exchange differences enters the gain or loss.',
  },
  {
    stem: 'A company has given a loan to its non-integral subsidiary abroad. Settlement is neither planned nor likely in the near future. Where does the exchange difference on this loan go in the company’s books?',
    correct: 'To the foreign currency translation reserve',
    wrong: [
      err('To the statement of profit and loss of each year', 'Applied the general rule for monetary items.', 'Such a loan is in substance a part of the net investment in the operation.', true),
      err('To the cost of the shares held in the subsidiary', 'Added it to another asset.', 'The shares keep their own cost.'),
      err('Nowhere, as the loan is kept at its first amount', 'Took the loan as a non-monetary item.', 'It is restated at the closing rate. Only the place of the difference is special.'),
    ],
    why: 'A monetary item that is in substance part of the net investment in a non-integral operation has its differences taken to the translation reserve until disposal.',
  },
  {
    stem: 'An **integral** branch abroad bought a van two years ago. Depreciation of the van for this year has to be translated. Which rate is used?',
    correct: 'The rate on the date when the van was bought',
    wrong: [
      err('The average rate of this year', 'Used the rate for ordinary expenses.', 'Depreciation is a share of the cost of the van, so it follows the rate of that cost.', true),
      err('The closing rate at the end of this year', 'Used the rate for monetary items.', 'A van carried at cost is not a monetary item.'),
      err('The opening rate at the start of this year', 'Used the rate on the first day of the charge.', 'The cost was fixed in rupees when the van was bought.'),
    ],
    why: 'For an integral operation the cost and the depreciation of a tangible asset take the rate of the purchase date.',
  },
  {
    stem: 'A company has two operations abroad, one integral and one non-integral. Both owe money to local suppliers. Which rates are used for these creditors at the year-end?',
    correct: 'The closing rate for both of them',
    wrong: [
      err('The closing rate for the non-integral one only', 'Took the purchase-date rate for the integral one.', 'Creditors are monetary items. They take the closing rate in an integral operation too.', true),
      err('The rates on the purchase dates for both of them', 'Treated creditors like machines.', 'A creditor is owed a fixed sum of money.'),
      err('The average rate of the year for both of them', 'Used the rate for expenses.', 'Balances owed at the year-end take the rate of that day.'),
    ],
    why: 'An integral operation is translated like the company’s own dealings, where monetary items take the closing rate. In a non-integral one, every asset and liability does.',
  },
];

// ---------------------------------------------------------------- c7: Ind AS 21

const COMPARE: Fact[] = [
  fact('Ind AS 21 does not divide foreign operations into integral and non-integral.', 'Ind AS 21 divides foreign operations into integral and non-integral, and AS 11 does not.', 'It asks for the functional currency of each entity instead.'),
  fact('Forward contracts are dealt with in AS 11, but in Ind AS 109 under the other set.', 'Forward contracts are dealt with in Ind AS 21, but not in AS 11.', 'Under Ind AS they are derivatives, and belong to financial instruments.'),
  fact('Ind AS 21 gives no general option to add loan differences to the cost of an asset.', 'Ind AS 21 gives every company an option to add loan differences to the cost of an asset.', 'A company that moves to Ind AS may only go on with this for loans it already had.'),
  fact('Under Ind AS 21, translation differences of a foreign operation pass through other comprehensive income.', 'Under AS 11, translation differences of a foreign operation pass through other comprehensive income.', 'Under AS 11 they go direct to the translation reserve.'),
  fact('AS 11 and Ind AS 21 both restate trade debtors in foreign currency at the closing rate.', 'Only Ind AS 21 restates trade debtors in foreign currency at the closing rate.', 'The rule for monetary items is common to both.'),
  fact('Under both sets, translation differences reach profit and loss when a foreign operation is disposed of.', 'Under Ind AS 21, translation differences never reach profit and loss.', 'They are recognised along with the gain or loss on disposal.'),
  fact('Under Ind AS 21, functional currency is that of the main economic environment of the entity.', 'Under Ind AS 21, functional currency is that of the country where the entity is registered.', 'It is the currency in which the entity mainly earns and spends.'),
];

const TERMS: [string, string][] = [
  ['Closing rate', 'Exchange rate at the balance sheet date'],
  ['Monetary items', 'Money held, and claims or debts to be settled in fixed sums of money'],
  ['Reporting currency', 'Currency in which the financial statements are presented'],
  ['Integral foreign operation', 'Operation abroad whose activities are a part of those of the company itself'],
  ['Non-integral foreign operation', 'Operation abroad that largely runs its own business in its own currency'],
  ['Foreign operation', 'Subsidiary, associate, joint venture or branch whose activities are outside the country'],
  ['Forward rate', 'Rate fixed today for exchanging two currencies on a future date'],
  ['Forward premium', 'Excess of the forward rate over the rate on the day of the contract'],
  ['Net investment', 'Company’s share in the net assets of a non-integral operation'],
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A61.which-rate', conceptId: 'c1', difficulty: 'easy', cats: RATES, items: RATE_ITEMS, ask: 'How does the company treat this item on 31 March, if it applies the general rules of AS 11?', hints: ['Will a fixed sum of money be received or paid?', 'If not, is the item carried at cost or at a value?'] }),
  pickTemplate({
    id: 'A61.pick-by-rate', conceptId: 'c1', difficulty: 'medium', cats: RATES, items: RATE_ITEMS,
    asks: { closing: 'Under the general rules of AS 11, which of these is shown at the **closing rate**?', bought: 'Under AS 11, which of these keeps the rate of the **date of purchase**?', valued: 'Under AS 11, which of these takes the rate of the day on which its **value** was found?', note: 'Under AS 11, which of these is **not recorded**, but only disclosed?' },
    hints: ['Sort them first into monetary items and others.'],
  }),
  factTemplate({ id: 'A61.true-differences', conceptId: 'c2', difficulty: 'easy', about: 'items in foreign currency under the general rules of AS 11', facts: DIFFERENCES, hints: ['Keep the purchase and the debt apart.'] }),
  factTemplate({ id: 'A61.true-long-term-items', conceptId: 'c3', difficulty: 'complex', about: 'long-term foreign currency items under AS 11', facts: LONG_TERM, hints: ['There is an option in paragraph 46A. What does it allow, and on what terms?'] }),
  factTemplate({ id: 'A61.true-hedging-contracts', conceptId: 'c4', difficulty: 'medium', about: 'forward contracts that are not for trading', facts: HEDGE, hints: ['Two things are dealt with separately: the premium, and changes in the exchange rate.'] }),
  factTemplate({ id: 'A61.true-trading-contracts', conceptId: 'c5', difficulty: 'medium', about: 'forward contracts held for trading or speculation', facts: TRADING, hints: ['At what rate could the same contract be made today?'] }),
  sceneTemplate({ id: 'A61.integral-or-not', conceptId: 'c6', difficulty: 'medium', scenes: TWO_KINDS, hints: ['Does the operation live on its own, or as an arm of the company?'] }),
  statementsTemplate({ id: 'A61.statements-operations', conceptId: 'c6', difficulty: 'complex', about: 'foreign operations under AS 11', facts: OPERATIONS, hints: ['Decide for each: integral or non-integral? Then recall the rate and the place of the difference.'] }),
  matchTemplate({ id: 'A61.match-terms', conceptId: 'c6', difficulty: 'easy', intro: 'Match each term of AS 11 with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  factTemplate({ id: 'A61.compared-with-ind-as', conceptId: 'c7', difficulty: 'complex', about: 'AS 11 and Ind AS 21', facts: COMPARE, hints: ['Functional currency is the key word of Ind AS 21.'] }),
  tfTemplate({ id: 'A61.tf-ind-as', conceptId: 'c7', difficulty: 'easy', facts: COMPARE, hints: ['Which points are common to both sets, and which belong to one only?'] }),
].map((t) => twoMarks(t as Template));
