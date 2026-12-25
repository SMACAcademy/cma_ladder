/** V15.d3: a case of words. Four remarks on lease backs and on leases across borders, each to be judged with a reason and an example. */
import { remarksUnit, type Remark } from './V13.kit';

const REMARKS: Remark[] = [
  { say: 'A sale and lease back costs nothing, since we only sell something that we own.', verdict: 'Wrong', reason: 'It is a way of raising money, and money has a price. The firm pays rents for years, may owe tax on the gain, and gives up depreciation and the value at the end. All this has to be compared with a loan.', example: 'Price ₹ 100 lakh, five rents of ₹ 28 lakh, nothing left at the end: this money costs about 12.4% a year before tax.', look: 'the deal is finance with a hidden rate, to be compared with a loan', show: 'a price, rents and the rate behind them' },
  { say: 'The new owner can write off the price that it has paid, so a high price helps it to save tax.', verdict: 'Wrong', reason: 'If the seller has claimed depreciation and leases the asset back, Indian income tax law takes the seller’s written-down value as the cost of the new owner. A higher price only makes the deal dearer.', example: 'Price ₹ 60 lakh, written-down value ₹ 40 lakh: the new owner writes off ₹ 40 lakh.', look: 'the seller’s written-down value is the new owner’s cost for tax', show: 'a price above the written-down value' },
  { say: 'If we sell above the value in our books, the gain shows that the deal is good.', verdict: 'Wrong', reason: 'The gain in the books compares the price with old cost figures. Whether the deal is good depends on the cash: price after tax against rents, lost tax savings and the lost value at the end.', example: 'A building shown at ₹ 2 crore is sold for ₹ 5 crore, and the rent costs 16% a year. The gain is large and the money is dear.', look: 'cash flows decide, not the gain in the books', show: 'a gain in the books beside a dear rent' },
  { say: 'Only firms in trouble sell their assets and lease them back.', verdict: 'Wrong, as a rule', reason: 'Strong firms do it as well, if the cash earns more in their own work than the deal costs. But for a firm in trouble it may be the last source of cash, and it then gets poor terms.', example: 'A growing chain of shops sells its buildings at a cost of 9% and opens new shops that earn 18%.', look: 'the use of the cash decides, and strong firms have good uses too', show: 'a sound firm with a better use for its cash' },
  { say: 'A lease in dollars at 6% is cheaper than one in rupees at 11%.', verdict: 'Partly right', reason: 'It is cheaper only if the dollar rises by less than about 4.7% a year against the rupee. The two rates belong to two currencies and cannot be compared as such.', example: '1.11 ÷ 1.06 = 1.047. With a rise of 6% a year, the dollar lease costs 1.06 × 1.06 − 1 = 12.4%.', look: 'the rise of the dollar has to be added to the dollar rate', show: 'both rates and a rise of the dollar' },
  { say: 'A lease in a foreign currency is always riskier than one in our own money.', verdict: 'Wrong, as a rule', reason: 'It depends on the currency of the income. If the firm earns dollars, rents in dollars rise and fall with its income, and the risk becomes smaller.', example: 'A hotel by the sea with guests who pay in dollars leases a boat for dollars.', look: 'income and rents in one currency offset each other', show: 'a firm that earns the foreign currency' },
  { say: 'In a double dip, two owners in two countries write off the same asset.', verdict: 'Right', reason: 'One country looks at the title, the other at the party that bears the risks and has the use. So each sees another owner. The saving can lower the rent, as long as both laws stay as they are.', example: 'The lessor has the title, and the lessee has a right to buy for one dollar at the end: each may count as the owner at home.', look: 'two laws with two tests of ownership, and the risk that one is changed', show: 'one country that looks at the title and one that looks at the risks' },
  { say: 'Tax held back at source is the lessor’s own affair. It does not touch the lessee.', verdict: 'Partly right', reason: 'By law it is a tax on the lessor. But the lessee has to hold it back, and many contracts promise the lessor its full sum after tax. Then the lessee pays the tax on top.', example: 'Net rent 90, tax 10%: the full rent is 100, and the lessee bears the 10.', look: 'a gross-up clause moves the burden to the lessee', show: 'a net rent and the full rent behind it' },
  { say: 'The lessor keeps the title, so it can take the asset back at any time and in any country.', verdict: 'Wrong', reason: 'It has a right only if the lessee breaks the contract or the lease has ended. And how quick this goes depends on courts, registers and treaties of the country where the asset is.', example: 'Aircraft: India gave a treaty on this the force of law in 2025, which makes it easier for lessors.', look: 'a right needs a breach or an end of the lease, and a court or treaty to enforce it', show: 'one asset and the law of its country' },
  { say: 'By selling and leasing back we also hand on the risk that the asset loses its value.', verdict: 'Right', reason: 'The price has been paid. If the asset is worth less at the end, the new owner bears the loss, unless the contract makes the seller promise a value. The chance of a rise is handed on as well.', example: 'A store in a street that loses its shoppers: the owner of the building loses, and the tenant leaves at the end of the lease.', look: 'loss and gain in value both go to the new owner', show: 'an asset that falls in value during the lease' },
];

export const theoryUnit = remarksUnit({
  topic: 'V15',
  n: 3,
  title: 'Four remarks on selling, leasing back and leasing abroad',
  asks: 'Four remarks on lease backs, tax, currencies and rights abroad, each judged with a reason and an example, and the questions to ask before signing',
  openings: [
    'The board of Shreyas Hotels has two papers before it: the sale of a hotel with a lease back, and a lease of a boat from abroad.',
    'At Pragjyoti Carriers, some directors want to sell the fleet and lease it back. Others would rather lease from abroad.',
    'New staff of a leasing company prepare for talks with customers.',
    'The owners of Rajhans Printers read an offer for their building.',
    'A meeting of finance managers discusses leases.',
  ],
  remarks: REMARKS,
  last: {
    task: 'Then name three questions that a firm should ask before it sells an asset and leases it back',
    head: 'Before signing',
    text: 'What does this money cost, compared with a loan on the same asset? What will the cash be used for, and does this earn more? And what happens at the end of the lease: can the firm stay, at which rent, or buy the asset back?',
    look: 'Cost against a loan, use of the cash, and rights at the end of the lease',
  },
});
