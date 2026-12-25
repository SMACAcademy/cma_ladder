/** R08 cases: advice on interest rate swaps, and on protection against a default. */
import { err, type Scene } from './R08.shared';

export const SWAPS: Scene[] = [
  {
    stem: 'A cold storage firm has a floating rate loan. Its rents are fixed for five years, and it fears that rates will rise. Its bank quotes 7.6% for a five-year swap, while the reference rate stands at 6.4% today. “We would lose 1.2% from the first day,” says a director. What is the better way to judge the swap?',
    correct: 'As the price of a cost that stays level while the rents stay level too',
    wrong: [
      err('As a loss of 1.2% a year for all of the five years that lie ahead', 'Took the rate of today for the rate of every later year.', 'Only the first floating payment is known. The swap rate reflects what the market expects on average.', true),
      err('As a gain, since a swap rate above the market rate tells of a rise', 'Took a market price for a promise.', 'Rates may rise by less than the market expects, and the swap would then cost more than it brings.'),
      err('As a new loan at 7.6%, which has to be compared with other loans', 'Took the swap for a loan.', 'No money is lent. The old loan goes on, and only interest is exchanged.'),
    ],
    why: 'A swap for protection is not judged by the first payment. Fixed rents do not go with interest that moves, and the swap takes this mismatch away.',
  },
  {
    stem: 'Two companies compare notes. Company P can borrow at 8.0% fixed or at the reference rate + 0.2%. Company Q pays 9.5% fixed or the reference rate + 1.7%. “You are weaker in both markets, so a swap will save us both money,” says P. Is P right?',
    correct: 'No, as Q is dearer by the same 1.5% in both markets',
    wrong: [
      err('Yes, as P is cheaper than Q by 1.5% in both markets', 'Took a better rating for a gain from exchange.', 'A gain needs two gaps that differ. Here they are equal.', true),
      err('Yes, as the two gaps add up to a saving of 3.0%', 'Added the gaps.', 'The saving is the difference between the gaps: 1.5% − 1.5% = 0.'),
      err('No, as a swap needs two firms of equal standing', 'Named a rule that does not exist.', 'A difference in standing does no harm. It has to weigh differently in the two markets.'),
    ],
    why: 'What counts is where a borrower is relatively better off. With equal gaps there is no such place, and any saving of one party would be a loss of the other.',
  },
  {
    stem: 'A toll road company changed its floating rate loan into a fixed cost by a swap at 8.1%. Two years later the floating rate has dropped to 5.5%. The company pays its bank a large net sum every quarter, and a new director calls the swap a mistake. What is the fair reply?',
    correct: 'The loan has become just as much cheaper, so the total cost is as planned',
    wrong: [
      err('The swap should be ended at once, since ending it costs nothing', 'Overlooked the value of the swap.', 'To leave now, the company must pay the present value of what it would still have paid.', true),
      err('The bank must lower the fixed rate, as the market rate has fallen', 'Expected a fixed rate to move.', 'It was agreed for the whole life. That is what the company wanted.'),
      err('The swap was a mistake, as good protection never leads to payments', 'Judged protection by its result.', 'If it pays when rates rise, it has to cost something when they fall.'),
    ],
    why: 'Swap and loan belong together. What the company pays on one it saves on the other, so its interest stays level in both directions.',
  },
  {
    stem: 'A bank lends for ten years at fixed rates and takes deposits whose rates change every three months. It expects no particular move of the rates, but wants its margin to be safe. Which swap does it need?',
    correct: 'One in which it pays a fixed rate and receives a floating rate',
    wrong: [
      err('One in which it receives a fixed rate and pays a floating rate', 'Turned the two sides round.', 'The bank has fixed income already. This would double the mismatch.', true),
      err('One in which it pays one floating rate and receives another one', 'Chose a basis swap.', 'The trouble lies between fixed and floating, and not between two floating rates.'),
      err('None, as a bank that expects no move of the rates runs no risk', 'Took a view for a fact.', 'Deposits may become dearer whatever the bank expects.'),
    ],
    why: 'The fixed interest from the borrowers goes out through the swap. What comes in floats with the cost of the deposits, so the margin stays.',
  },
  {
    stem: 'A mutual fund holds long bonds with fixed coupons. Its manager thinks that rates will rise within months, but the bonds are hard to sell without a loss of price. What can be done with a swap?',
    correct: 'Pay a fixed rate and receive a floating one, and keep the bonds',
    wrong: [
      err('Receive a fixed rate and pay a floating one, and keep the bonds', 'Turned the two sides round.', 'This gains if rates fall. Along with the bonds, it would double the loss after a rise.', true),
      err('Hand the bonds over to a bank as the principal of the swap', 'Took the principal for a real payment.', 'It is notional: it is used to reckon interest, and nothing is handed over.'),
      err('Nothing, as swaps are of use to those who owe money only', 'Limited swaps to borrowers.', 'Investors use them just as well to change the kind of income they get.'),
    ],
    why: 'If rates rise, the bonds lose worth and this swap gains. The fund has made its income float without selling a single bond.',
  },
  {
    stem: 'A sugar mill swapped its floating rate loan into a fixed one for six years. After two years the loan is repaid early from the sale of land. The swap still has four years to run. What is true now?',
    correct: 'The swap goes on and is now an open position on rates',
    wrong: [
      err('The swap has ended by itself along with the loan', 'Tied the swap to the loan.', 'It is a contract of its own. It ends early only if both parties agree on a sum.', true),
      err('The swap goes on, but the mill need not pay any more', 'Gave up the duty and kept the contract.', 'Payments are due on the notional principal, with or without a loan.'),
      err('The swap has to be taken over by the lender of the loan', 'Brought in a party that has no duty.', 'The lender of the loan need not be a party to the swap at all.'),
    ],
    why: 'Without the loan, the swap no longer protects anything. The mill should close it, and then either pays or receives its present value.',
  },
  {
    stem: 'A firm has a fixed rate bond issue of 9% that cannot be called. It now expects lower rates for years. It enters into a swap, receives 8.2% fixed and pays the overnight rate. What is its interest cost, and what is its risk?',
    correct: 'Overnight rate + 0.8%, and its cost goes up if rates rise after all',
    wrong: [
      err('Overnight rate − 0.8%, and its cost goes up if rates rise after all', 'Took the difference the wrong way round.', 'It pays 9% and gets only 8.2%, so 0.8% stays with it on top.', true),
      err('Overnight rate + 0.8%, and its cost goes up if rates fall further', 'Turned the risk round.', 'With a cost that floats, a fall helps and a rise hurts.'),
      err('Fixed at 0.8%, as the two fixed rates cancel out for the most part', 'Left out the floating payments.', 'The firm pays the overnight rate to the bank as well.'),
    ],
    why: '9% − 8.2% + overnight rate. The bond issue stays as it is, and the firm has changed a fixed cost into one that floats.',
  },
  {
    stem: 'A trader borrows at the three-month rate + 0.5% for a stock of cotton. To fix the cost, the trader agrees on a swap: pay 7.2% fixed, receive the **overnight** rate, compounded. Is the cost fixed at 7.7% now?',
    correct: 'Not quite, as the two floating rates may drift apart',
    wrong: [
      err('Yes, as all floating rates rise and fall in step', 'Took two rates for one.', 'They mostly move alike, but the gap between them changes. This is called basis risk.', true),
      err('Yes, as the swap rate fixes every rate of the loan', 'Overlooked what the swap brings.', 'It brings the overnight rate, while the loan costs the three-month rate.'),
      err('No, as a swap cannot be used for a loan on stock', 'Named a limit that does not exist.', 'What the loan is used for makes no difference to the swap.'),
    ],
    why: 'The cost is 7.2% + 0.5% + (three-month rate − overnight rate). The last part moves, so a swap on the rate of the loan would fit better.',
  },
  {
    stem: 'A swap has three years to run. New three-year swaps are quoted at 6.5%. Kadali Foods receives 7.4% fixed in its old swap and pays the reference rate. It needs cash and wants to end the swap by agreement. Who pays whom?',
    correct: 'The bank pays Kadali Foods, as 7.4% is more than a new swap would bring',
    wrong: [
      err('Kadali Foods pays the bank, as rates have fallen since the swap was made', 'Took a fall of the rates for a loss of everybody.', 'The receiver of a fixed rate gains when rates fall.', true),
      err('Nobody pays, as a swap is worth nil on every single day of its life', 'Took the first day for all days.', 'It is worth about nil only when it is new, or when rates are back where they were.'),
      err('The bank pays Kadali Foods the notional principal and the last interest', 'Took the principal for a real debt.', 'The principal was never paid over, so it is not repaid.'),
    ],
    why: 'The bank would have to go on paying 0.9% a year above the market. It pays the present value of this to be free of it.',
  },
  {
    stem: 'A bank stands between two companies in two swaps that mirror each other. It receives 8.0% from one and pays 7.9% to the other, while the floating payments cancel out. One company fails, just after market rates have moved. What is the position of the bank?',
    correct: 'It must still serve the other swap, which may now cost more than it earned',
    wrong: [
      err('It is free of both swaps, as each of them was made for the sake of the other', 'Tied two contracts together.', 'The healthy company has a contract with the bank alone, and it is still good.', true),
      err('It loses the notional principal that the failed company had promised to pay', 'Took the principal for money at risk.', 'It is notional. The loss is what it costs to replace the lost swap.'),
      err('It loses no more than the 0.1% a year, which was its margin on the two swaps', 'Saw the lost margin only.', 'The other swap is now open: if rates moved against the bank, replacing it costs far more.'),
    ],
    why: 'The two companies need not know each other: that is what the margin of the bank pays for. In return the bank bears the risk that one of them fails.',
  },
  {
    stem: 'A company wants a fixed rate loan for its new plant. It could borrow at 9.4% fixed. Or it borrows at the reference rate + 0.9% and pays 8.2% in a swap. The finance head sees a saving of 0.3%. Which point should be checked first?',
    correct: 'Whether the margin of 0.9% is fixed for the whole life of the swap',
    wrong: [
      err('Whether the reference rate will be above or below 8.2% on average', 'Looked at a rate that cancels out.', 'What the swap brings goes to the lender, whatever the reference rate is.', true),
      err('Whether the bank will hand over the principal on the very first day', 'Looked for a payment that is never made.', 'The principal of the swap is notional. The money comes from the lender.'),
      err('Whether the fixed rate of 8.2% will be raised if market rates go up', 'Doubted the part that is certain.', 'The fixed rate of a swap stays the same until its end.'),
    ],
    why: 'If the loan has to be renewed after a year, the lender may ask for a higher margin. The saving may be no more than the pay for bearing this risk.',
  },
  {
    stem: 'A firm repays its floating rate loan of ₹ 50 crore in five equal yearly parts. It has a swap on a level ₹ 50 crore for five years, paying fixed. Rates fall sharply after the second year. What goes wrong?',
    correct: 'It pays net on ₹ 50 crore, while far less of the loan still gets cheaper',
    wrong: [
      err('Nothing, as each payment on the swap is made good by a saving on the loan', 'Overlooked that the loan has shrunk.', 'This holds only as long as the two principals are equal.', true),
      err('It pays net on what is left of the loan, while the bank has lost its margin', 'Let the principal of the swap shrink by itself.', 'It stays at ₹ 50 crore unless a falling principal was agreed.'),
      err('It receives net on ₹ 50 crore, and has to pay this on to its own lender', 'Turned the direction round.', 'After a fall of the rates, the payer of the fixed rate pays the difference.'),
    ],
    why: 'From the third year on, a part of the swap protects no loan and is a bet on rising rates. An amortising swap would have fitted.',
  },
];

export const CREDIT: Scene[] = [
  {
    stem: 'A pension fund holds bonds of a cement company and has bought protection from a finance firm that belongs to the same group. The premium was very low. What is the main weakness of this cover?',
    correct: 'Borrower and seller may fail together, just when the cover is needed',
    wrong: [
      err('The premium is too low for the contract to be valid against the seller', 'Took a low price for a legal fault.', 'A low premium is a warning sign, but the point is what the seller can pay when it matters.', true),
      err('The fund has to sell its bonds before the seller will pay anything', 'Mixed up the ways of settlement.', 'Either the bonds are handed over for the notional amount, or the loss is paid in cash.'),
      err('The seller may cancel the cover as soon as the borrower is in trouble', 'Assumed a right that would make the cover worthless.', 'Protection must be a firm claim on the seller. The weakness here is the seller itself.'),
    ],
    why: 'Risk of the borrower is exchanged for risk of the seller. If the two hang together, little is gained. The rules in India forbid such contracts on a related party.',
  },
  {
    stem: 'A bank has lent a large sum to an old customer and has reached its own limit for this name. It does not want to sell the loan, as the customer would take offence. How can a credit default swap help?',
    correct: 'The bank buys protection, and the customer need not be a party to it',
    wrong: [
      err('The bank sells protection, and the premium makes good a later loss', 'Turned the two sides round.', 'By selling, the bank would take on even more risk of the same name.', true),
      err('The bank buys protection, once the customer has agreed in writing', 'Made the borrower a party.', 'The contract runs between buyer and seller only.'),
      err('The bank swaps the loan for a floating rate loan to another customer', 'Thought of an interest rate swap.', 'That changes the kind of interest, and not who owes the money.'),
    ],
    why: 'The loan stays on the books and the tie with the customer is kept. Only the risk of default moves to the seller.',
  },
  {
    stem: 'An insurer holds fixed rate bonds of a sound company and has bought protection on them. Market rates rise by two points, and the bonds lose 9% of their worth. The company pays its interest on time. What does the protection bring?',
    correct: 'Nothing, as there has been no credit event',
    wrong: [
      err('The 9%, as the bonds are worth less', 'Took any fall of the price for a covered loss.', 'It covers a default of the borrower, and not a move of the market rate.', true),
      err('The notional amount less the 9%', 'Mixed up the loss and what is left.', 'No payment is due at all without a credit event.'),
      err('The premium paid so far, without interest', 'Expected the premium back.', 'It pays for cover that was there. It is not returned.'),
    ],
    why: 'A bond has two main risks. An interest rate swap or futures would have helped here, while a credit default swap helps after a default.',
  },
  {
    stem: 'A fund holds bonds with a face value of ₹ 20 crore and protection on ₹ 20 crore. The issuer defaults, and an auction puts the recovery at 35%. The contract is settled in cash. What does the fund have afterwards, apart from the premiums it paid?',
    correct: '₹ 13 crore in cash, and bonds that are worth about ₹ 7 crore',
    wrong: [
      err('₹ 20 crore in cash, and bonds that are worth about ₹ 7 crore', 'Paid the full sum and left the bonds too.', 'The full sum is paid only if the bonds are handed over.', true),
      err('₹ 7 crore in cash, and bonds that are worth about ₹ 13 crore', 'Mixed up loss and recovery.', 'At a recovery of 35%, the bonds are worth ₹ 7 crore.'),
      err('₹ 13 crore in cash, and no bonds, as these go to the seller', 'Mixed the two ways of settlement.', 'With cash settlement the holder keeps the bonds.'),
    ],
    why: 'Cash of 65% and bonds worth 35% make up the face value. With physical settlement the fund would get ₹ 20 crore and hand the bonds over.',
  },
  {
    stem: 'A trust owns ten-year bonds of a power company and buys protection for three years. After four years the company fails. The trust turns to the seller of the protection. What is the answer?',
    correct: 'Nothing is due, as the protection had ended a year before',
    wrong: [
      err('The full loss is due, as the bonds were covered when they were held', 'Took the life of the bond for the life of the cover.', 'Cover lasts as long as the contract, here three years.', true),
      err('Three tenths of the loss are due, for the three years that were paid', 'Shared the loss out by time.', 'Within its life the contract pays the whole loss, and after it nothing.'),
      err('The premiums are paid back, as no credit event came in three years', 'Took the premium for a deposit.', 'It was the price for cover in these three years.'),
    ],
    why: 'After three years the trust had to buy new cover at the premium of that day. This was surely higher if the company was already weak.',
  },
  {
    stem: 'A bond of a steel maker yields 9.6%. A Government bond of the same life yields 7.0%, and protection on the steel maker costs 1.9% a year. A treasurer sees “0.7% without any risk” in buying both bond and protection. Which risk is overlooked?',
    correct: 'The seller of the protection may fail when the steel maker does',
    wrong: [
      err('The steel maker may default, and the bond would not be repaid', 'Named the risk that is covered.', 'This is what the protection is for.', true),
      err('The premium may be raised each year as the steel maker weakens', 'Expected a fixed premium to move.', 'It is agreed for the life of the contract. Only new contracts get dearer.'),
      err('The Government bond may default and pull the other bond down', 'Looked at a bond that is not bought.', 'It serves only as a yardstick in this comparison.'),
    ],
    why: 'What looks like a free gain is mostly the pay for the risk of the seller, for a bond that is hard to sell, and for terms that do not fit in every detail.',
  },
  {
    stem: 'A company buys five-year protection on one of its large customers at 1.2% a year. Two years later the customer is in trouble, and new protection for three years costs 4.0%. The customer has not defaulted. What is the position of the company?',
    correct: 'Its contract has gained worth and could be closed at a profit',
    wrong: [
      err('Its contract is worth nothing, as no credit event has come yet', 'Looked at the final payment only.', 'Cover at 1.2% is worth a lot if others have to pay 4.0% for it.', true),
      err('Its premium goes up to 4.0% for the three years that are left', 'Expected a fixed premium to move.', 'The premium of an old contract does not change.'),
      err('Its contract has lost worth, as the customer is weaker now', 'Turned the direction round.', 'Protection is worth more when the danger is greater.'),
    ],
    why: 'The buyer of protection gains when credit gets worse, just as the payer of a fixed rate gains when rates rise.',
  },
  {
    stem: 'A mutual fund is offered 1.5% a year for selling protection on ₹ 10 crore of bonds of a hotel chain. “We need no money for this, so it is income for nothing,” says a trainee. What does the fund take on?',
    correct: 'A risk much like holding the bonds, with a loss of crores in a default',
    wrong: [
      err('A risk of ₹ 15 lakh a year at most, as this is the sum of the premium', 'Took the gain for the largest loss.', 'The premium is what it earns. What it may lose is the notional amount less the recovery.', true),
      err('A risk of rising rates, as the fixed premium is then worth less', 'Named a small risk in place of the large one.', 'The heart of the contract is the default of the hotel chain.'),
      err('No risk, as the buyer has to hand over the bonds before any payment', 'Took defaulted bonds for a full counterpart.', 'After a default they are worth only the recovery value.'),
    ],
    why: 'The seller earns a small sum in most years and pays a large one in a few. That no cash is needed on the first day makes the risk easy to overlook.',
  },
  {
    stem: 'Two sellers offer protection on the same bond for the same five years. A weak finance firm asks 1.1% a year, a strong bank 1.4%. The buyer holds the bond to its end and wants to sleep well. What speaks for the bank?',
    correct: 'The cover is only as good as the seller on the day of the default',
    wrong: [
      err('A higher premium means that a larger part of a loss is made good', 'Took the price for the size of the cover.', 'Both pay the same loss. The difference lies in whether they can.', true),
      err('A bank has to repay the premium if no default comes in five years', 'Took the premium for a deposit.', 'No seller pays it back.'),
      err('A dearer contract makes the default of the borrower less likely', 'Let the contract change the borrower.', 'The contract has no effect on how sound the borrower is.'),
    ],
    why: 'The 0.3% a year is the price of a stronger promise. Collateral or a clearing house can cut the risk of the seller as well.',
  },
  {
    stem: 'A fund has bought protection on a company. The company is one day late with a small bill of a supplier, over which the two are in dispute. The fund claims the full payment. What decides the matter?',
    correct: 'Whether the terms of the contract name this as a credit event',
    wrong: [
      err('Whether the bonds have lost worth since the day of the dispute', 'Let the price decide.', 'A fall of the price is not enough. The agreed event must have happened.', true),
      err('Whether the fund has suffered a loss on its other investments', 'Looked at the buyer in place of the borrower.', 'The contract is about the reference entity.'),
      err('Whether the company agrees that it is unable to pay its debts', 'Gave the borrower a say.', 'It is not a party. The facts and the terms decide.'),
    ],
    why: 'Contracts mostly ask for a failure to pay on borrowed money above a set sum and after a period of grace, for bankruptcy, or for a forced change of the terms of the debt.',
  },
  {
    stem: 'A lender expects a recovery of 40% if a borrower fails. It now learns that the best assets of the borrower are pledged to somebody else, so 20% is more likely. The chance of a default is the same as before. What happens to the premium for protection, and why?',
    correct: 'It rises, as the seller must reckon with a larger payment',
    wrong: [
      err('It falls, as the recovery that the seller must pay is smaller', 'Mixed up recovery and loss.', 'The seller pays what is not recovered: 80% now, and no longer 60%.', true),
      err('It stays, as the chance of a default has not changed at all', 'Looked at one of two parts.', 'The expected loss is the chance times the part that is lost.'),
      err('It rises, as the borrower is sure to fail without its assets', 'Gave the right answer a wrong ground.', 'The chance is the same. What has changed is the loss after a default.'),
    ],
    why: 'Premium is roughly chance of default × part lost. The second part has gone from 60% to 80%, so the premium rises by about a third.',
  },
  {
    stem: 'A firm bought protection on bonds that it held, only to hedge. It has now sold the bonds at a good price. The protection runs for three more years. What does the contract stand for from now on?',
    correct: 'A bet on a default, which a hedger in India has to end within a month',
    wrong: [
      err('Nothing, as protection lapses on the day when the bonds are sold', 'Tied the contract to the bonds.', 'It goes on by itself, with premium and cover.', true),
      err('A hedge as before, as the borrower and the premium are the same', 'Overlooked that nothing is left to protect.', 'Without the bonds there is no loss that it could make good.'),
      err('A duty of the buyer of the bonds, who has to pay the premium now', 'Moved the contract along with the bonds.', 'It binds the firm and the seller of the protection.'),
    ],
    why: 'A hedge needs something to hedge. Under the directions of the Reserve Bank in force since 25 June 2026, users who deal for hedging must leave the contract within one month once the exposure is gone.',
  },
];
