/** V14.d4: a case of words. Four remarks on limits, hidden rates and rent plans, each to be judged with a reason and an example. */
import { remarksUnit, type Remark } from './V13.kit';

const REMARKS: Remark[] = [
  { say: 'What the lessor gains in a lease, the lessee must lose.', verdict: 'Wrong', reason: 'Both can gain if they differ: in tax, in the cost of money, in the price they pay, in upkeep, or in what the asset is worth to them at the end. The rent then shares out a common gain.', example: 'A lessor who buys 8% cheaper can let below the lessee’s cost of owning and still earn its return.', look: 'a common gain comes from differences between the two sides', show: 'one difference that helps both' },
  { say: 'The lessor’s lowest rent is the rent at which it earns nothing.', verdict: 'Wrong', reason: 'The wanted return is already in the discount rate. At its break-even rent the lessor earns just this return, and only a gain on top of it is missing.', example: 'At a rate of 9%, the lowest rent brings back the price and 9% a year.', look: 'the wanted return is in the discount rate', show: 'a rate that is earned at the lowest rent' },
  { say: 'The lessor charges a flat 8% a year. Our bank asks for 12%, so the lease is cheaper.', verdict: 'Wrong', reason: 'A flat rate is taken on the full price in each year, though the debt falls with every rent. The implicit rate of such rents is much higher, and only this one can be compared with the bank.', example: 'Price 100, flat 8% for five years: five rents of 28. 100 ÷ 28 = 3.571 is the annuity factor of about 12.4%.', look: 'a flat rate leaves out that the debt falls, so the implicit rate has to be found', show: 'the implicit rate behind a flat one' },
  { say: 'A plan without rent in the first year is a present from the lessor.', verdict: 'Wrong', reason: 'The lessor adds interest for the waiting to the later rents. The plan helps the cash of the lessee, but it has its price: the implicit rate.', example: 'At 15%, a level rent of ₹ 3,50,263 over four years becomes ₹ 5,03,677 over the last three.', look: 'the later rents hold interest for the free time', show: 'a level plan and a deferred one of the same value' },
  { say: 'All rent plans with the same implicit rate are equally good for us.', verdict: 'Partly right', reason: 'They are worth the same to the lessor. For the lessee this holds only if its own money costs the same rate. A lessee with cheaper money should pay early, one with dearer money late. The risk differs too.', example: 'Implicit rate 14%: a lessee who borrows at 18% gains by a balloon, one who borrows at 11% loses by it.', look: 'equal value holds at the implicit rate only, and the lessee has its own rate', show: 'two lessees with unlike loan rates' },
  { say: 'If the rents are paid at the start of the year instead of the end, the lessee can pay one year of interest less, and all is as before.', verdict: 'Partly right', reason: 'This is right without tax. With tax, the saving on the rents still comes at the end of the year. So the highest rent falls by more than one year of interest.', example: 'At 9% and with 40% tax, ₹ 1 in advance costs 1 − 0.4 ÷ 1.09 = 0.63 today, and not 0.60.', look: 'the rents move, but the tax saved on them does not', show: 'one early rent and its late tax saving' },
  { say: 'In a leveraged lease the lessor risks little, because the bank pays for most of the asset.', verdict: 'Wrong, as a rule', reason: 'It risks less money, but this money is lost first. The bank is served first out of the rents and the asset. So each rupee of the lessor carries more risk than in a plain lease, and it asks for a higher return.', example: 'Price 100, loan 75: if the asset brings 80 after a failure, the bank gets 75 and the lessor 5 of its 25.', look: 'the lessor’s smaller share bears the first loss', show: 'a price, a loan and a sale after a failure' },
  { say: 'Borrowing always raises the lessor’s return on its own money.', verdict: 'Wrong, as a rule', reason: 'It does so only if the lease as a whole earns more than the loan costs. If it earns less, the lender still gets its full rate, and the gap comes out of the lessor’s share.', example: 'Loan of 80% at 11%, whole lease at 9%: about 1% is left for the lessor’s 20%.', look: 'the lever works upwards only if the whole earns more than the loan costs', show: 'a whole return below the loan rate' },
  { say: 'A lessee who pays no tax can gain most from a lease with a taxed lessor.', verdict: 'Right', reason: 'Such a lessee could not use the depreciation at all. The lessor can, mostly early, while the rents are taxed later. Under competition a part of this gain comes back in a lower rent.', example: 'A town leases buses: it pays no tax, and the lessor writes the buses off against its other income.', look: 'the depreciation goes to the side that can use it', show: 'a lessee without tax' },
  { say: 'The higher the value at the end, the higher the rent must be.', verdict: 'Wrong', reason: 'If the lessor keeps the asset, a higher value at the end gives it back more of its price, so it can ask for less. Only for the use of a dearer asset does the rent rise.', example: 'Price ₹ 15 lakh at 15% for five years: ₹ 4,47,467 without a value at the end, ₹ 4,02,971 with one of ₹ 3 lakh.', look: 'the value at the end pays back a part of the price', show: 'one price with and without a value at the end' },
];

export const theoryUnit = remarksUnit({
  topic: 'V14',
  n: 4,
  title: 'Four remarks on rents',
  asks: 'Four remarks on limits, hidden rates and rent plans, each judged with a reason and an example, and a rule for the talks',
  openings: [
    'The buyer of Kaustubh Printing Works comes back from talks with a leasing company.',
    'The managers of Shalimar Cold Drinks compare several offers to lease a filling line.',
    'A town council wants to lease street sweepers and has invited two lessors.',
    'The finance team of Girnar Ropeways prepares talks about leased cabins.',
    'At Mayur Leasing, new staff discuss how rents are set.',
  ],
  remarks: REMARKS,
  last: {
    task: 'Then state what a lessee should know before it starts to talk about the rent',
    head: 'Before the talks',
    text: 'Its own highest rent, worked out with its own tax rate and loan rate. An estimate of the lessor’s lowest rent, so that it knows how far the other side can go. And at least one other offer, compared by its implicit rate or in money of today.',
    look: 'Own ceiling, an estimate of the other side’s floor, and a second offer to compare',
  },
});
