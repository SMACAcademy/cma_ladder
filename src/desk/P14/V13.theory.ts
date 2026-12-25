/** V13.d4: a case of words. Four remarks on leasing, each to be judged with a reason and an example. */
import { remarksUnit, type Remark } from './V13.kit';

const REMARKS: Remark[] = [
  { say: 'The rents add up to more than the price, so the lease must be too dear.', verdict: 'Wrong', reason: 'The rents are spread over years and hold interest, as instalments do. Only sums in money of today and after tax can be compared with the price.', example: 'Five rents of ₹ 3,00,000 make ₹ 15,00,000. At 9% and with 40% tax they cost about ₹ 7,00,000 today.', look: 'the rents have to be taken after tax and in money of today', show: 'rents that add up to more than the price but cost less today' },
  { say: 'We lease because rents are no debt, and so our credit with the bank stays as it was.', verdict: 'Wrong', reason: 'The rents of a lease that cannot be ended are as fixed as instalments. Lenders count them, and accounting rules show most longer leases as a liability.', example: 'A bank that wants earnings of twice all fixed payments will add the rents to the instalments.', look: 'rents are a fixed duty that lenders take into account', show: 'a lender who counts the rents' },
  { say: 'A lessor pays more tax than we do, so it must charge us more.', verdict: 'Wrong, as a rule', reason: 'A lessor with a high tax rate saves more by depreciation, and mostly early, while its rents are taxed later. Under competition a part of this gain goes into a lower rent.', example: 'A quick write-off in year 1 saves a lessor at 40% much more than a lessee at 25%, or one that pays no tax.', look: 'depreciation is worth more to a lessor with a high tax rate, and it comes early', show: 'two unlike tax rates' },
  { say: 'With an operating lease we need not fear that the machine grows old.', verdict: 'Right', reason: 'The lease is short or can be ended, so the lessee hands an outdated machine back. The lessor bears this risk and asks for a price for it in the rent.', example: 'Computers taken for two years go back when better ones come out.', look: 'the risk of ageing stays with the lessor, who is paid for it', show: 'goods that age fast' },
  { say: 'In a choice between a lease and a loan, we must discount at our average cost of capital, as in every other decision.', verdict: 'Wrong, as a rule', reason: 'The rents and the instalments are fixed by contract and carry little risk. The lease takes the place of a loan, so the cost of the loan after tax fits. The average cost of capital belongs to the question whether the asset is worth having.', example: 'Loan at 12%, tax 25%: discount the rents after tax at 9%, even if the average cost of capital is 14%.', look: 'fixed payments go with the cost of a loan after tax, and the average rate with the project itself', show: 'a loan rate, a tax rate and the rate that follows' },
  { say: 'If we lease, we lose the depreciation. So the lease costs us the whole depreciation each year.', verdict: 'Partly right', reason: 'A lessee cannot write the asset off for tax. But depreciation is no cash. Only the tax it would have saved is lost, and the tax saved on the rents stands against it.', example: 'Depreciation of ₹ 2,00,000 at 30% tax: ₹ 60,000 of tax saving is lost, and not ₹ 2,00,000.', look: 'only the tax saved by depreciation is lost, and rents save tax in its place', show: 'one year of depreciation and its tax' },
  { say: 'The machine loses money under either way of paying. The lease loses less, so we take it.', verdict: 'Wrong', reason: 'First the machine itself has to be worth having. The cheaper way to pay for a bad investment is still a loss, and the firm can avoid it by doing without.', example: 'A value of −₹ 5 lakh with a loan and of −₹ 3 lakh with a lease: the best choice is nil, without the machine.', look: 'whether to have the asset comes before how to pay for it', show: 'two losses and the third choice of doing nothing' },
  { say: 'A finance lease and a hire purchase are the same thing.', verdict: 'Wrong', reason: 'Both hand most risks to the user. But in a hire purchase the user becomes the owner with the last instalment, by the contract itself. In a plain lease the thing goes back, and the lessor keeps the depreciation for tax.', example: 'A car paid for in 36 instalments belongs to the driver after the last one. A leased crane goes back.', look: 'ownership passes in a hire purchase, but not in a plain lease', show: 'the last payment under each contract' },
  { say: 'The rate at which we discount never changes the answer, since both ways are discounted at the same one.', verdict: 'Wrong', reason: 'It can change the answer if the two ways pay at different times. A higher rate favours the way whose payments come later. If both have the same pattern, the rate hardly matters.', example: 'Payments of 100, 100 and 100 against 70, 100 and 134: at 4% the first is cheaper, at 12% the second.', look: 'the rate matters if one way pays later than the other', show: 'an even row of payments and a rising one' },
  { say: 'The value of the machine after the lease need not worry us as lessees, so we can leave it out of the comparison.', verdict: 'Partly right', reason: 'The lessee does not bear the risk of this value. But an owner would receive it, so it lowers the cost of owning and belongs in the comparison.', example: 'A machine that fetches ₹ 1,00,000 in five years makes owning cheaper by ₹ 65,000 at 9%.', look: 'the risk is the lessor’s, but the value lowers the cost of owning', show: 'a value at the end and what it is worth today' },
];

export const theoryUnit = remarksUnit({
  topic: 'V13',
  n: 4,
  title: 'Four remarks on a lease',
  asks: 'Four remarks from a meeting on leasing, each judged with a reason and an example, and the order of the questions to be asked',
  openings: [
    'The directors of Malhar Tea Estates discuss whether to lease or to buy tractors on loan.',
    'The board of Nirmal Water Works has an offer to lease pumps that it could also buy on loan.',
    'The partners of Ujjwal Lighting talk about leasing a test bench or buying it with a bank loan.',
    'At Kasturi Perfumes, three managers and the accountant discuss a lease for a filling line.',
    'The committee of a farmers’ society in Vidarbha discusses an offer to lease a harvester.',
  ],
  remarks: REMARKS,
  last: {
    task: 'Then name the questions that should be asked before a lease is signed, in their right order',
    head: 'The questions in their order',
    text: 'First: is the thing worth having, at a cost of capital that fits its risk? Second: which way of paying costs less in money of today, after tax? Third: what does the sheet leave out, such as repairs, the risk of ageing, and the price of leaving early?',
    look: 'Order: first whether to have the asset, then how to pay for it, then what the figures leave out',
  },
});
