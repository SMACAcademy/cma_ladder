/** R10 cases: advice on premiums and payments, and on the choice between cap, collar, swap and forward rate agreement. */
import { err, type Scene } from './R08.shared';

export const PREMIUMS: Scene[] = [
  {
    stem: 'A bus operator bought a cap at 8% for its loan. For two years the reference rate stayed below 7%. The owner says: “The premium was thrown away. Next time we take nothing.” What is the fair answer?',
    correct: 'The premium paid for shelter that was not needed, while the loan was cheap',
    wrong: [
      err('The premium comes back at the end, as the cap was never used', 'Took the premium for a deposit.', 'It is the price of the right and is never paid back.', true),
      err('The bank should have paid the gap between 8% and the reference rate', 'Took the cap for a swap or a floor.', 'A cap pays only if the reference rate is above 8%.'),
      err('The owner is right, as a cap is worth its price only if it pays', 'Judged the shelter by what came later.', 'On the day of the deal nobody knew this. The operator wanted to be safe from high rates.'),
    ],
    why: 'It is like an insurance without a claim. With a swap at the start, the operator would have missed the low rates.',
  },
  {
    stem: 'A mill pays the reference rate + 1.5% and has a cap at 8%. Its plan says that the loan will never cost more than 8% a year. What has been left out?',
    correct: 'The margin of the lender and the premium of the cap',
    wrong: [
      err('Only the premium, as the cap covers all that the lender charges', 'Forgot the margin.', 'The cap looks at the reference rate alone. The lender still asks for 1.5% on top.', true),
      err('Only the margin, as the premium was paid on the first day', 'Forgot the premium.', 'It was paid for the whole time of the loan, so each year bears a part of it.'),
      err('Nothing, as the cap holds the whole interest at 8%', 'Took the ceiling for the cost of the loan.', 'The ceiling is on the reference rate.'),
    ],
    why: 'Highest cost = 8% + 1.5% + premium as a yearly rate.',
  },
  {
    stem: 'A hospital has a cap at 7.5% on ₹ 40 crore. The rate for the half-year from April to September was set on 1 April at 7.4%. In June the reference rate jumped to 8.6%. Which payment is due for this half-year?',
    correct: 'None, as the rate that was set on 1 April is below the cap',
    wrong: [
      err('1.1% for the months from June to September only', 'Let the rate change within the period.', 'The rate of the loan stays the same too until the next setting day.', true),
      err('1.1% for the whole half-year, as the rate went above the cap', 'Took any day of the period.', 'Only the rate on the setting day counts.'),
      err('0.1%, as the rate on 1 April differs from the cap by this much', 'Turned the sign round.', '7.4% is below 7.5%, so nothing is due.'),
    ],
    why: 'Cap and loan look at the same day. The jump counts from the next setting day on, if the rate is still so high then.',
  },
  {
    stem: 'Two caps on the same sum are on offer, both for three years. Cap A has its ceiling at 7.5%, cap B at 8.5%. A clerk is surprised that cap A costs more. Why is this so?',
    correct: 'Cap A starts to pay earlier, and pays more whenever cap B pays',
    wrong: [
      err('Cap A has the lower ceiling, so it covers fewer of the high rates', 'Turned the ceiling round.', 'A lower ceiling covers more rates, and not fewer.', true),
      err('Cap A runs for a longer time, so there are more dates to pay on', 'Added a difference that is not there.', 'Both run for three years.'),
      err('Cap A binds the buyer as well, while cap B leaves a choice', 'Took one of them for a swap.', 'Both are rights of the buyer.'),
    ],
    why: 'A cap is a row of calls on the rate. Calls with a lower strike cost more.',
  },
  {
    stem: 'A cold store has a loan of ₹ 30 crore that is repaid in six equal half-yearly parts. The bank offers a cap on a level ₹ 30 crore for three years. What should the cold store ask for?',
    correct: 'A cap whose sum falls with the loan, as it would cost less',
    wrong: [
      err('The cap as offered, as a larger cap can only do good', 'Forgot the premium.', 'The part above the loan costs money and protects nothing. It is a bet on high rates.', true),
      err('A cap on ₹ 5 crore, as this is what is repaid each time', 'Took the repayment for the debt.', 'Interest is paid on what is still owed.'),
      err('A floor on a level ₹ 30 crore, as the loan becomes smaller', 'Mixed up the two rights.', 'A floor pays when rates are low. A borrower fears high ones.'),
    ],
    why: 'Later periods need less shelter. A cap with a falling notional amount fits the loan and has a lower premium.',
  },
  {
    stem: 'A pension fund holds floating rate notes and bought a floor at 6%. The reference rate is now 5.2%. The fund’s auditor asks why the notes bring 5.2% but the accounts show more. What is the reason?',
    correct: 'The floor pays the missing 0.8% on top of what the notes bring',
    wrong: [
      err('The issuer of the notes must pay 6%, as the fund has a floor', 'Tied the floor to the notes.', 'The floor is a contract with its seller. The issuer pays the floating rate.', true),
      err('The fund has sold the notes to the bank at a price of 6%', 'Took the floor for a sale.', 'The notes stay with the fund.'),
      err('The premium of the floor is paid back in small parts', 'Mixed up premium and payment.', 'The premium is gone. What comes in depends on the reference rate.'),
    ],
    why: 'Notes 5.2% + floor 0.8% = 6%, less the premium as a yearly rate.',
  },
  {
    stem: 'The seller of a cap goes bankrupt in the second year. The buyer had paid the whole premium on the first day, and rates are above the ceiling. What does this mean for the buyer?',
    correct: 'It has lost a right of some worth, and must pay for a new cap',
    wrong: [
      err('It has lost nothing, as the premium was the only money at risk', 'Looked at the start only.', 'With rates above the ceiling, the cap was worth a good deal. This worth is gone.', true),
      err('Its lender must charge the ceiling, as this was agreed', 'Tied the cap to the loan.', 'The lender is no party to the cap and charges the floating rate.'),
      err('It must go on paying the premium until the cap would end', 'Added a duty.', 'The premium was paid on the first day. A buyer who has paid it owes nothing more.'),
    ],
    why: 'Once the premium is paid, only the buyer bears the risk that the other side fails. So it pays to choose a sound seller.',
  },
  {
    stem: 'A cap costs 0.9% of ₹ 50 crore, paid at once, and runs for three years. A clerk divides by three and books 0.30% a year. The treasurer says that the true yearly cost is a little higher. Who is right?',
    correct: 'The treasurer, as the premium is paid before the years begin',
    wrong: [
      err('The clerk, as 0.9% spread over three years is 0.30%', 'Left out the time value of money.', 'The premium is paid today, and interest on it is lost until the end.', true),
      err('The treasurer, as the premium has to be paid once more each year', 'Added payments.', 'It is paid once.'),
      err('Neither, as a premium that is already paid costs nothing later', 'Took a sunk cost for no cost.', 'To compare the cap with a swap, the premium has to be put on the years that it serves.'),
    ],
    why: 'Divide the premium by an annuity factor, which is less than three. At 8% a year this gives about 0.35%.',
  },
  {
    stem: 'A hotel chain wants to be sure that its interest in every single quarter stays below a certain sum. A bank offers a contract that pays if the average rate of the whole year is above 8%. Does it fit?',
    correct: 'No, as one dear quarter can be hidden in the average of the year',
    wrong: [
      err('Yes, as the average of the year decides what the loan costs', 'Looked at the year only.', 'The chain fears a single quarter. Its cash may be short just then.', true),
      err('Yes, as a contract on an average costs more and covers more', 'Turned the price round.', 'An average swings less than single rates, so such a contract is cheaper and covers less.'),
      err('No, as a contract on an average pays only when rates fall', 'Mixed it up with a floor.', 'It pays when the average is above the ceiling.'),
    ],
    why: 'A usual cap has one caplet for each quarter, and each looks at its own rate. This is what the chain needs.',
  },
  {
    stem: 'A farm supplier repays its loan early and still holds a cap that runs for two more years. Rates have gone up since. What is the best view of the cap?',
    correct: 'It has a value of its own and can be sold back or kept',
    wrong: [
      err('It ends with the loan, as there is nothing left to protect', 'Tied the cap to the loan.', 'It is a contract of its own.', true),
      err('It now obliges the supplier to pay when rates fall', 'Took the cap for a swap.', 'The buyer of a cap has no duty after the premium.'),
      err('It is worth just what is left of the premium in the books', 'Took book value for market value.', 'After a rise of rates, the cap may be worth more than was paid for it.'),
    ],
    why: 'A running swap can be a burden when the loan is gone. A cap that has been paid for cannot. But to keep it is a bet, so selling it is the usual step.',
  },
  {
    stem: 'A trader sold a cap to a bank and received a premium. It has no loan and no deposit. Rates are rising quickly. What is the position of the trader?',
    correct: 'Its gain is limited to the premium, its loss has no upper limit',
    wrong: [
      err('Its loss is limited to the premium, its gain has no upper limit', 'Took the side of the buyer.', 'This is the position of the party that paid the premium.', true),
      err('It gains, as whoever sells a cap wins when rates rise', 'Turned the direction round.', 'The seller pays when rates are above the ceiling.'),
      err('It has no risk, as the bank pays the difference to the borrower', 'Added a party.', 'The trader owes the difference to the bank.'),
    ],
    why: 'The seller of a cap has sold calls on the rate. Only somebody with matching income, such as floating rate deposits, should do so.',
  },
  {
    stem: 'A mid-size paper mill has no floating rate asset. Its owner wants to sell floors on their own, “to earn the premium every quarter”. In India the mill counts as a retail user under the directions of the Reserve Bank on rupee interest rate derivatives. What applies?',
    correct: 'It may buy floors, but may not sell them on their own',
    wrong: [
      err('It may sell floors if it tells its bank about the risk', 'Took a warning for a permission.', 'The rule for retail users allows caps, floors and options to be bought only.', true),
      err('It may neither buy nor sell floors, but only make swaps', 'Made the rule stricter than it is.', 'Buying is open to retail users, for hedging.'),
      err('It may sell floors as long as the premium is above its losses', 'Made up a test.', 'Losses are known only later. The rule looks at the kind of deal.'),
    ],
    why: 'A retail user may sell a floor only as a part of a collar in which it is not a net receiver of premium. The rule is that of the directions in force since 1 March 2026.',
  },
];

export const CHOICES: Scene[] = [
  {
    stem: 'A ropeway company has a floating rate loan. Its budget can stand 9.5% a year, but not more. The owners are sure that rates will fall and want to gain from this. They can pay a premium. What fits best?',
    correct: 'A cap, as it holds the cost down and leaves the gain from a fall',
    wrong: [
      err('A swap, as it holds the cost down and needs no premium at all', 'Overlooked the wish to gain from a fall.', 'With a swap the cost is fixed. Falling rates would bring nothing.', true),
      err('A floor, as it holds the cost down when rates are falling', 'Mixed up the two rights.', 'A floor pays when rates are low, which is just when a borrower needs no help.'),
      err('No hedge, as the owners are sure that rates will fall', 'Took a view for a certainty.', 'If they are wrong, the cost goes above what the budget can stand.'),
    ],
    why: 'A cap is for those who fear a rise but hope for a fall. The premium is the price of this choice.',
  },
  {
    stem: 'A dairy pays a floating rate and sells milk under contracts with fixed prices for four years. It has no money for a premium and does not mind missing a fall in rates. What fits best?',
    correct: 'A swap in which it pays fixed, as its income is fixed too',
    wrong: [
      err('A swap in which it receives fixed, as its income is fixed too', 'Chose the wrong side.', 'It would then pay the floating rate twice.', true),
      err('A cap with a low ceiling, as this fixes the cost almost fully', 'Overlooked the premium.', 'A low ceiling makes the cap dear, and there is no money for it.'),
      err('A forward rate agreement for the next period, as rates are open', 'Covered one period only.', 'The contracts run for four years.'),
    ],
    why: 'Fixed income and fixed cost go together. Without a wish to gain from a fall, there is no reason to pay for a right.',
  },
  {
    stem: 'A textile mill wants a cap at 8%, but finds the premium too high. It could live with a cost that never falls below a certain level. What does a bank mostly suggest?',
    correct: 'To sell a floor at a lower rate and use its premium for the cap',
    wrong: [
      err('To buy a floor at a lower rate and use its payments for the cap', 'Chose the wrong side of the floor.', 'A second purchase makes the total dearer, and not cheaper.', true),
      err('To sell a cap at the same rate, so that the premiums cancel out', 'Cancelled the shelter as well.', 'A cap bought and sold at the same rate leaves nothing at all.'),
      err('To take a cap at a lower ceiling, as it pays back more often', 'Turned the price round.', 'A lower ceiling makes the cap dearer.'),
    ],
    why: 'This is a collar. The mill gives up the gain below the floor and pays less for the shelter above the cap.',
  },
  {
    stem: 'A firm will draw a loan for three months in autumn. It is sure to need the loan and wants to know the rate now, without paying a premium. What fits best?',
    correct: 'To buy a forward rate agreement for these three months',
    wrong: [
      err('To buy a cap for these three months', 'Overlooked the premium.', 'A cap leaves the rate open below the ceiling, and costs money.', true),
      err('To sell a forward rate agreement for these three months', 'Chose the wrong side.', 'The seller is paid after a fall. A borrower fears a rise.'),
      err('To make a swap that starts today and runs until winter', 'Covered months without a loan.', 'Until autumn the swap would be an open bet on rates.'),
    ],
    why: 'One period, a sure need, a wish for a fixed rate and no premium: this is what the agreement is made for.',
  },
  {
    stem: 'A builder has bid for a road project. If it wins, it will need a floating rate loan. If not, it needs nothing. The decision falls in three months, and rates are nervous. What fits best?',
    correct: 'A right to a cap or a swap, as the need itself is uncertain',
    wrong: [
      err('A swap that starts in three months, as it costs no premium', 'Bound the builder in every case.', 'If the bid is lost, the swap goes on without a loan.', true),
      err('Several forward rate agreements, as they cover each period', 'Bound the builder in every case.', 'They are duties as well, and may cost a lot if the bid is lost and rates fall.'),
      err('A sold floor, as its premium pays for the costs of the bid', 'Took on a risk in place of shedding one.', 'If rates fall, the builder has to pay, with or without the project.'),
    ],
    why: 'An uncertain need calls for a right. The most that can be lost is the premium.',
  },
  {
    stem: 'A zero-cost collar has a cap at 8.5% and a floor at 7%. An adviser calls it “free insurance”. What is the best comment?',
    correct: 'It is paid for with the gain that is given up below 7%',
    wrong: [
      err('It is free indeed, as no premium is paid by either side', 'Looked at the cash of the first day only.', 'If the reference rate falls to 5%, the firm has to pay 2%.', true),
      err('It is paid for with a premium that falls due at the end', 'Made up a payment.', 'Both premiums cancel out on the first day.'),
      err('It is paid for with a higher margin of the lender', 'Looked in the wrong place.', 'The loan is not touched. The price lies in the floor that was sold.'),
    ],
    why: 'The firm has sold a right that is worth just as much as the one it bought.',
  },
  {
    stem: 'A trust lives on interest from floating rate notes. It needs 5.5% a year at least, but would like to gain if rates rise. What fits best?',
    correct: 'To buy a floor, as the notes still gain when rates rise',
    wrong: [
      err('To buy a cap, as it pays when the notes bring more', 'Mixed up the two rights.', 'The trust would be paid when it is well off, and not when rates are low.', true),
      err('To sell a cap, as its premium adds to the interest', 'Gave up the gain and got no shelter.', 'A sold cap costs money when rates rise, and a small premium does not stop a deep fall.'),
      err('To receive fixed in a swap, as this brings a sure yield', 'Overlooked the wish to gain.', 'The yield would be sure, but the trust would gain nothing from a rise.'),
    ],
    why: 'For an investor the floor does what a cap does for a borrower.',
  },
  {
    stem: 'A firm holds a collar with a cap at 9% and a floor at 7%. It asks what happens if the reference rate is 8% on a setting day. What is the answer?',
    correct: 'Nothing is paid, and the loan costs 8% plus the margin',
    wrong: [
      err('The firm pays 1%, as the rate is above the floor', 'Turned the floor round.', 'The seller of a floor pays only if the rate is **below** it.', true),
      err('The firm receives 1%, as the rate is below the cap', 'Turned the cap round.', 'A cap pays only if the rate is **above** it.'),
      err('Both pay 1% to each other, so that the loan costs 8%', 'Let both rights work at once.', 'Between the two rates, neither of them is used.'),
    ],
    why: 'Between floor and cap the loan floats freely. Only outside this band does money flow.',
  },
  {
    stem: 'Two plans protect the same loan. Plan 1: a cap at 8% bought and a floor at 8% sold. Plan 2: a swap with 8% fixed. How do they compare on each payment date?',
    correct: 'Both fix the reference rate at 8%, so they pay the same',
    wrong: [
      err('Plan 1 is better, as the cap leaves the gain from a fall', 'Forgot the floor.', 'The sold floor takes away just this gain.', true),
      err('Plan 2 is better, as a swap never asks for a payment', 'Took the swap for a right.', 'If the reference rate is below 8%, the payer of the fixed rate has to pay.'),
      err('Both leave a band in which the cost of the loan can move', 'Took the first plan for a usual collar.', 'With both rates at 8%, the band has no width.'),
    ],
    why: 'Above 8% the cap pays, below 8% the floor costs. Together this is a swap. If the premiums of cap and floor differ, the swap at 8% has a value from the start.',
  },
  {
    stem: 'A bank has many savers with floating rates and lends to house buyers at floating rates that may never rise above 9.5%. Rates have gone up to 8.5%. What protects the bank?',
    correct: 'To buy a cap at a rate near the limit of its house loans',
    wrong: [
      err('To buy a floor at a rate near the limit of its house loans', 'Mixed up the two rights.', 'A floor pays when rates are low, when the limit does no harm.', true),
      err('To sell a cap at a rate near the limit of its house loans', 'Doubled the risk.', 'By its promise to the house buyers, the bank is a seller of caps already.'),
      err('Nothing is needed, as both sides float with the same rate', 'Overlooked the limit.', 'Above it, the savers get more while the house buyers pay no more.'),
    ],
    why: 'The limit in the house loans is a cap that the bank has given away. A bought cap covers it.',
  },
  {
    stem: 'A chain of bakeries compares a swap at 7.6% with a cap at 8% that costs 0.4% a year. Its treasurer is almost sure that rates will stay near 8.5%. Which tool is cheaper in this case?',
    correct: 'The swap, at 7.6% against 8.4% with the cap',
    wrong: [
      err('The cap, at 8.0% against 8.5% with the swap', 'Left out the premium and gave the swap the floating rate.', 'The cap costs 8% + 0.4%, the swap fixes 7.6%.', true),
      err('The cap, at 7.6% against 8.0% with the swap', 'Exchanged the two rates.', '7.6% is the rate of the swap.'),
      err('Both are equal, as the rate is above both limits', 'Did not reckon the cost.', 'With the swap the reference rate is replaced by 7.6%, with the cap by 8% + 0.4%.'),
    ],
    why: 'A cap pays off if rates turn out low, here below 7.2%. Whoever expects high rates is better off with a swap.',
  },
  {
    stem: 'A firm bought a cap and sold a floor on twice the sum of its loan, “to bring the premium down to nil”. What is wrong with this?',
    correct: 'If rates fall far, it pays more than its loan becomes cheaper',
    wrong: [
      err('If rates rise far, the cap pays only half of what it should', 'Looked at the wrong right.', 'The cap fits the loan. The floor is too large.', true),
      err('If rates stay in the band, it pays the floor twice', 'Let the floor work inside the band.', 'Between the two rates nothing is paid.'),
      err('Nothing, as the premiums cancel out on the first day', 'Looked at the first day only.', 'The floor can cost much more than its premium.'),
    ],
    why: 'One half of the floor is covered by the cheaper loan. The other half is an open bet that rates will not fall.',
  },
];
