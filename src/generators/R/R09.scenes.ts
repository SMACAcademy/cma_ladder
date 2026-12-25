/** R09 cases: advice on forward rate agreements, and on hedges with futures on rates and bonds. */
import { err, type Scene } from './R08.shared';

export const AGREEMENTS: Scene[] = [
  {
    stem: 'A spice exporter bought a 3 × 9 agreement at 7.4% to fix the cost of a loan. On the settlement date the reference rate is 6.5%, and the exporter has to pay the bank. The owner is angry: “We bought protection and now we pay for it.” What is the fair answer?',
    correct: 'The loan is cheaper by about as much, so the cost is 7.4% as planned',
    wrong: [
      err('The bank must waive the payment, as the agreement was made for shelter', 'Took the agreement for an option.', 'It binds both sides. Without a premium there is no one-sided shelter.', true),
      err('The exporter should have sold the agreement, as it is a borrower', 'Turned the two sides round.', 'A borrower buys. After a rise it would have been paid.'),
      err('The payment comes back when the loan is repaid after six months', 'Took the settlement for a deposit.', 'It is final. What makes up for it is the lower interest on the loan.'),
    ],
    why: 'The agreement fixes the rate in both directions. Leave the margin of the lender aside: loan at 6.5% plus settlement makes 7.4%.',
  },
  {
    stem: 'A travel firm bought a 2 × 5 agreement for a loan of ₹ 10 crore. The loan is not needed after all. Rates have risen since. What is true on the settlement date?',
    correct: 'The firm is paid the difference, and has made a gain by chance',
    wrong: [
      err('The agreement lapses, as there is no loan that it could protect', 'Tied the agreement to the loan.', 'It is a contract of its own, on a notional amount.', true),
      err('The firm must draw the loan, as the bank has kept the money ready', 'Took the agreement for a loan.', 'No money is lent under it. Only a difference in interest is paid.'),
      err('The firm has to pay the bank, as it bought without needing a loan', 'Added a penalty that does not exist.', 'The direction depends on the reference rate and the agreed rate only.'),
    ],
    why: 'The result would have been a loss if rates had fallen. Without a loan the agreement is a bet, and should be closed as soon as the need is gone.',
  },
  {
    stem: 'A trader sees a rate of 6% for three months and 7% for nine months. A bank sells 3 × 9 agreements at 7.4%. The fair rate is about 7.39%. The trader plans to buy the agreement, borrow short and lend long. What speaks against it?',
    correct: 'The gap is so small that costs of dealing would swallow it',
    wrong: [
      err('Nothing, as any gap between two rates is a riskless profit', 'Forgot costs.', 'Buying and selling rates differ, and banks charge a margin for credit.', true),
      err('The plan is the wrong way round only, and pays if reversed', 'Looked at the sign and not at the size.', 'The agreement is indeed too dear by a hair, but not enough to pay for the dealing.'),
      err('A trader may not lend for longer than it borrows', 'Named a rule that does not exist.', 'This is just what the plan needs. The agreement would cover the renewal.'),
    ],
    why: 'Quoted rates mostly lie within a band around the fair rate. Only outside the band is there money to be made.',
  },
  {
    stem: 'A mill will borrow ₹ 25 crore in four months for five months, at the reference rate + 1.2%. A bank offers a 4 × 9 agreement at 7.1%. The mill writes in its plan: “cost fixed at 7.1%”. What is wrong?',
    correct: 'The cost is about 8.3%, as the margin has to be paid as well',
    wrong: [
      err('The cost is about 5.9%, as the margin is taken off by the bank', 'Took the margin off.', 'The lender asks for it on top of the reference rate.', true),
      err('The cost is not fixed at all, as the mill will borrow elsewhere', 'Tied the agreement to the lender.', 'The settlement can be used for a loan from any lender at this reference rate.'),
      err('The agreement covers nine months, so four of them are paid in vain', 'Read the name wrongly.', '4 × 9 covers the five months from the end of the fourth to the end of the ninth.'),
    ],
    why: 'Loan: reference rate + 1.2%. Agreement: 7.1% − reference rate. Together 8.3%. If the lender raises its margin until then, the cost rises too.',
  },
  {
    stem: 'A school trust will place ₹ 8 crore in six months, for three months. Its adviser says: “Buy a 6 × 9 agreement, so that you are paid if rates move against you.” Is this right?',
    correct: 'No, the trust should sell, since it is hurt by a fall in rates',
    wrong: [
      err('Yes, as whoever fears a move of the rates buys an agreement', 'Took buying for shelter in every case.', 'The buyer is paid after a rise. The trust fears a fall.', true),
      err('Yes, as a deposit is worth less when rates have gone up', 'Mixed up the deposit with a bond held today.', 'The money is placed only in six months, so a higher rate helps.'),
      err('No, as the trust should take a 3 × 6 agreement in its place', 'Mixed up start and length.', 'The period begins after six months and ends after nine.'),
    ],
    why: 'If the reference rate falls below the agreed rate, the seller is paid. This makes up for the lower interest on the deposit.',
  },
  {
    stem: 'An agreement on ₹ 40 crore for six months is settled. The agreed rate was 7%, the reference rate is 8%. The buyer has worked out ₹ 20 lakh, but the bank pays about ₹ 19.2 lakh. The buyer suspects a hidden fee. What explains the gap?',
    correct: 'The payment comes six months early and is discounted at 8%',
    wrong: [
      err('The payment comes six months early and is discounted at 7%', 'Used the agreed rate.', '20 ÷ 1.035 would be about ₹ 19.3 lakh. The rate of the day counts.', true),
      err('The bank keeps 0.04% of the notional amount as its margin', 'Looked for a fee.', 'The margin of the bank is hidden in the agreed rate, and not in the settlement.'),
      err('The bank counts the days of a month in another way', 'Looked at the calendar.', 'The gap of 4% is far too large for this, and is just half a year at 8%.'),
    ],
    why: '20 ÷ 1.04 = 19.23. Placed at 8% for six months, this grows to the ₹ 20 lakh that are needed when the interest falls due.',
  },
  {
    stem: 'A builder has a loan for five years whose rate is set anew every three months. The finance head thinks that rates will jump once, in the next quarter only, and then settle at a higher level for good. A dealer suggests one 3 × 6 agreement. Is this enough?',
    correct: 'No, it covers one quarter, while the higher rate stays for years',
    wrong: [
      err('Yes, as the jump takes place within the time that is covered', 'Looked at the jump and not at the level.', 'After the covered quarter the loan costs the new, higher rate.', true),
      err('Yes, as an agreement can be renewed for free at the old rate', 'Expected the old rate for ever.', 'A new agreement is priced at the rates of its own day.'),
      err('No, as an agreement cannot be used for a loan that runs already', 'Named a limit that does not exist.', 'It can cover any later period of the loan.'),
    ],
    why: 'A row of agreements, or simply a swap in which the builder pays a fixed rate, would cover all quarters.',
  },
  {
    stem: 'A bank quotes a 6 × 12 agreement at 7.20% – 7.28%. A paper mill will place money in six months, a dairy will borrow at the same time. Which rates apply?',
    correct: 'The mill sells at 7.20%, the dairy buys at 7.28%',
    wrong: [
      err('The mill sells at 7.28%, the dairy buys at 7.20%', 'Gave the customers the better side.', 'The bank earns the gap: it buys low and sells high.', true),
      err('The mill buys at 7.28%, the dairy sells at 7.20%', 'Turned the needs round.', 'Whoever places money later sells, and whoever borrows later buys.'),
      err('The mill buys at 7.20%, the dairy sells at 7.28%', 'Turned both needs and rates round.', 'The mill sells and the dairy buys, each at the less good rate.'),
    ],
    why: 'The lower rate is the one at which the bank buys agreements. The gap of 0.08% is its pay.',
  },
  {
    stem: 'Two firms ask a bank for a 3 × 6 agreement on the same day. For the first one the bank asks for no security, for the second it asks for a deposit. No money is lent to either. Why does the bank care?',
    correct: 'The firm may owe the settlement in three months and fail to pay',
    wrong: [
      err('The firm may keep the notional amount when the period begins', 'Took the notional amount for a loan.', 'It is never paid over.', true),
      err('The firm may choose not to use the agreement if rates fall', 'Took the agreement for an option.', 'There is no such choice. But a firm in trouble may be unable to pay.'),
      err('The firm may sell the agreement on an exchange to a stranger', 'Mixed up agreement and futures.', 'It is a contract between two parties and is not traded on an exchange.'),
    ],
    why: 'What is at risk is the difference in interest, not the notional amount. It is small, but it is a credit risk all the same.',
  },
  {
    stem: 'The rate for six months is 7.0% and for twelve months 6.6%. A dealer quotes 6 × 12 at about 6.0%. A young clerk says: “Impossible. The forward rate must lie between 6.6% and 7.0%.” Who is right?',
    correct: 'The dealer, as low later rates pull the average down to 6.6%',
    wrong: [
      err('The clerk, as a forward rate is an average of two spot rates', 'Turned the relation round.', 'The rate for twelve months is the average of the two halves.', true),
      err('The clerk, as a rate for a later time is always the higher one', 'Took a rising curve for a law.', 'When long rates are below short ones, forward rates are lower still.'),
      err('The dealer, as banks may quote any forward rate that they like', 'Gave the right party for a wrong ground.', 'A rate far from the fair one would invite arbitrage.'),
    ],
    why: 'Half a year at 7.0% and half a year at about 6.0% give 6.6% for the year, with interest on interest: 1.035 × 1.03 = 1.066.',
  },
  {
    stem: 'A tile maker plans a loan for the second half of the year but does not yet know whether it needs ₹ 10 crore or ₹ 20 crore. It is sure of the dates. How could it use forward rate agreements?',
    correct: 'Fix ₹ 10 crore now, and look at the rest when the need is clear',
    wrong: [
      err('Fix ₹ 20 crore now, as too large a sum can only bring a gain', 'Saw only one direction.', 'If rates fall, the part without a loan costs money.', true),
      err('Fix nothing now, as an agreement needs a signed loan contract', 'Named a condition that does not exist.', 'The agreement stands apart from the loan.'),
      err('Fix ₹ 15 crore now, as the average need is always fully covered', 'Took an average for a sure sum.', 'If ₹ 10 crore is needed, a third of the agreement is a bet.'),
    ],
    why: 'What is sure can be fixed with a contract that binds. For what is uncertain, a right without a duty would fit, at the price of a premium.',
  },
  {
    stem: 'A bank offers a customer a loan for nine months at 7.5%. The customer could also borrow for three months at 7.0% and buy a 3 × 9 agreement at 7.4%, all from sound partners and without margins. Which is cheaper over the nine months?',
    correct: 'The loan for three months with the agreement',
    wrong: [
      err('The loan for nine months, as only one contract is needed', 'Counted contracts and not costs.', '1.0175 × 1.037 = 1.0551, against 1.05625 for the long loan.', true),
      err('The loan for nine months, as 7.4% comes on top of 7.0%', 'Added rates of two periods.', 'The first holds for three months, the second for the six months after it.'),
      err('Neither, as both ways always cost the same in a fair market', 'Took the fair rate for the quoted one.', 'The fair rate would be about 7.6%. At 7.4% the second way is cheaper.'),
    ],
    why: 'Growth of one rupee: 1 + 7.0% × ¼ = 1.0175, times 1 + 7.4% × ½ = 1.037, gives 1.0551. The long loan costs 1.05625.',
  },
];

export const FUTURES: Scene[] = [
  {
    stem: 'A cement firm will borrow in two months and hedges by selling futures on the three-month rate. Rates fall for some weeks before they rise again. The hedge is sound, yet the firm runs into trouble. Which trouble is most likely?',
    correct: 'It has to find cash for the margin account at once',
    wrong: [
      err('It has to deliver the loan to the buyers of its contracts', 'Took a short rate for something to deliver.', 'Such contracts are settled in cash.', true),
      err('It has to pay a premium each day until rates rise again', 'Mixed up futures and options.', 'There is no premium. There are daily gains and losses.'),
      err('It loses the hedge, as a fall of the rates ends contracts', 'Let a move of the price end the contract.', 'The contracts go on, as long as the margin is paid.'),
    ],
    why: 'If rates fall, the futures price rises, and the seller pays the loss day by day. The cheaper loan makes up for it, but only later.',
  },
  {
    stem: 'A borrower hedged with futures and aimed at 7.0%. The cost came out at 7.3%, although the number of contracts was exact. On the day of the loan, the rate in the market was 0.3% higher than the rate in the futures price. On the first day both had been equal. What happened?',
    correct: 'The basis moved, and a hedge with futures does not cover this',
    wrong: [
      err('The rate rose, and a hedge with futures does not cover this', 'Named the risk that is covered.', 'A rise in both rates would have been made good by the gain on the contracts.', true),
      err('The margin account took 0.3%, which is the price of the hedge', 'Took the margin for a cost.', 'It is a deposit. Gains and losses run through it.'),
      err('The hedge was on the wrong side, and doubled a small loss', 'Blamed the direction.', 'A borrower sells futures. A wrong side would have cost far more after a large move.'),
    ],
    why: 'Effective cost = rate aimed at + change of the basis. The gap between the two rates went from nil to 0.3%.',
  },
  {
    stem: 'An importer needs a loan of ₹ 7.3 crore for 100 days from 10 August. Futures come in contracts of ₹ 1 crore for three months, with an end in September. A bank offers a forward rate agreement for just this sum and these days at a slightly less good rate. What speaks for the agreement?',
    correct: 'Sum and dates fit exactly, and no daily margin is due',
    wrong: [
      err('Sum and dates fit exactly, and the bank cannot fail', 'Overlooked the risk of the partner.', 'A clearing house gives more safety on this point than one bank does.', true),
      err('The rate is less good, so the bank must take more risk', 'Took a worse price for an advantage.', 'It is the price for a contract made to measure.'),
      err('Gains stay with the importer, and losses with the bank', 'Took the agreement for an option.', 'It binds both sides, just as futures do.'),
    ],
    why: 'With futures the importer would have to round to whole contracts and bear the basis for some weeks. In return futures can be closed at any time in the market.',
  },
  {
    stem: 'A pension fund holds bonds of ₹ 50 crore and will need the money in a month. It sells bond futures. Yields fall in this month, the bonds gain ₹ 1.2 crore, and the futures lose ₹ 1.1 crore. A member asks why the fund “gambled”. What is the fair answer?',
    correct: 'The fund had fixed its price and gave up a gain to be safe',
    wrong: [
      err('The fund was unlucky, and should have closed the futures early', 'Judged by what is known afterwards.', 'Nobody knew the direction. Closing early would have opened the risk again.', true),
      err('The fund gambled indeed, as a hedge never leads to a loss', 'Judged one half of a hedge alone.', 'One of the two halves always loses. The sum of both counts.'),
      err('The fund should have bought futures, as yields were to fall', 'Turned a hedge into a bet.', 'Bought futures would have doubled the loss after a rise in yields.'),
    ],
    why: 'Together the two brought a gain of ₹ 0.1 crore. After a rise of yields the result would have been about the same. That was the aim.',
  },
  {
    stem: 'A borrower needs ₹ 30 crore for six months. The contracts are for ₹ 1 crore and three months. A clerk sells 30 contracts. Rates rise by 1%. Which part of the extra interest is made good?',
    correct: 'About half, as each contract covers three months only',
    wrong: [
      err('All of it, as 30 contracts of ₹ 1 crore make up ₹ 30 crore', 'Matched the sum and forgot the time.', 'A point on ₹ 1 crore for three months is ₹ 25,000, but the loan costs ₹ 50,000 more for each crore.', true),
      err('Twice as much, as the contracts end before the loan does', 'Turned the ratio round.', 'The contracts cover a shorter time, so they bring less.'),
      err('None of it, as contracts for three months do not fit at all', 'Gave up too early.', 'Two contracts for each crore would fit well.'),
    ],
    why: 'Extra interest: ₹ 15 lakh. Gain on 30 contracts: ₹ 7.5 lakh. With 60 contracts both would agree.',
  },
  {
    stem: 'A dealer sells futures on a basket of Government bonds. Three bonds may be delivered. The dealer holds the first one and plans to hand it over. A colleague says: “Look at the others first.” Why?',
    correct: 'Selling the first and buying another may cost less in the end',
    wrong: [
      err('The buyer of the contract may refuse the bond that is held', 'Gave the choice to the buyer.', 'The seller chooses from the basket.', true),
      err('The bond with the lowest price is always the right one to give', 'Looked at the price alone.', 'What the seller gets depends on the conversion factor as well.'),
      err('The bond with the highest coupon must be handed over first', 'Named a rule that does not exist.', 'Any bond of the basket is good, each with its own factor.'),
    ],
    why: 'Cost of delivery = price − futures price × conversion factor. The bond with the lowest cost is the cheapest to deliver, whatever is in the safe.',
  },
  {
    stem: 'A bank has hedged bonds of a power company with futures on Government bonds. Government yields stay where they are, but the power company is downgraded. What does the hedge bring?',
    correct: 'Nothing, as the loss comes from the credit of one issuer',
    wrong: [
      err('The full loss, as both kinds of bonds have fixed coupons', 'Took all bonds for alike.', 'The futures follow Government yields, and these did not move.', true),
      err('Half of the loss, as the hedge covers one side of the risk', 'Invented a share.', 'The futures price has not moved, so there is no gain at all.'),
      err('A further loss, as futures fall when a bond is downgraded', 'Tied the futures to a single company.', 'They follow Government bonds. And the bank has sold them.'),
    ],
    why: 'Futures shelter from the general level of yields. For the default or downgrade of an issuer there are credit default swaps.',
  },
  {
    stem: 'The futures price on a three-month rate is 92.90. A firm plans to place money in the quarter that the contract covers and wants to lock the rate. It buys at 92.90. On the last day the price is 93.80. What rate does it get in all, if it can place money at the reference rate?',
    correct: 'About 7.1%, made up of 6.2% and a gain of 0.9%',
    wrong: [
      err('About 6.2%, as this is the rate on the last day', 'Left out the gain on the contract.', 'The price rose by 0.90, which is 0.9% a year for the quarter.', true),
      err('About 5.3%, made up of 6.2% and a loss of 0.9%', 'Turned the result of the contract round.', 'The firm bought at 92.90 and closes at 93.80. This is a gain.'),
      err('About 7.2%, as 100 less the price is not a rate', 'Read the price wrongly.', '100 − 92.90 = 7.10, and this is a yearly rate.'),
    ],
    why: 'Whoever places money later buys futures. The rate of 7.1% was fixed on the first day.',
  },
  {
    stem: 'Before a central bank meeting, a finance firm sells futures on the three-month rate, although it has neither a loan nor a deposit ahead. The rate is raised, and the firm gains. The board praises “our successful hedge”. What should the auditor write?',
    correct: 'This was a bet, and an equal loss was just as possible',
    wrong: [
      err('This was a hedge, as selling futures is what a hedger does', 'Judged by the direction of the deal.', 'A hedge needs a risk that it offsets. Here there was none.', true),
      err('This was arbitrage, as the firm made a gain without a loan', 'Took any gain for arbitrage.', 'Arbitrage has no risk. This gain depended on the decision of the central bank.'),
      err('This was a hedge, as the gain shows that the view was right', 'Judged by the result.', 'The result of one deal does not tell what its purpose was.'),
    ],
    why: 'The same contract can be a hedge in one hand and a bet in the other. What counts is the position behind it.',
  },
  {
    stem: 'A company has a loan tied to the overnight rate and hedges it by selling futures on the three-month Treasury bill. The treasurer expects a perfect result, since the number of contracts is exact. What has been overlooked?',
    correct: 'The two rates may move apart while the hedge is running',
    wrong: [
      err('The contracts should have been bought and not been sold', 'Turned the sides round.', 'A borrower is hurt by a rise, and gains by contracts sold.', true),
      err('The loan rate is fixed from the first day by the contracts', 'Took the hedge for a change of the loan.', 'The loan goes on floating. Only the gain or loss makes up for it.'),
      err('The number of contracts can never be exact for any loan', 'Doubted the one thing that is right.', 'It may be exact. What does not fit is the rate behind the contract.'),
    ],
    why: 'This is a cross hedge. The risk of rates is mostly covered, but the gap between overnight and bill rate stays open.',
  },
  {
    stem: 'Futures on a bond trade at ₹ 99.40 with two months to go. The bond itself costs ₹ 100.10 in the market today. A trainee concludes that the futures are too cheap and that buying them is free money. Which point is missing?',
    correct: 'A holder of the bond earns the coupon but pays for the money',
    wrong: [
      err('A futures price can never be below the price of the bond', 'Took a gap for a mistake of the market.', 'It is lower whenever the coupon brings more than the money costs.', true),
      err('A buyer of futures gets the coupon of the two months as well', 'Gave the coupon to the wrong party.', 'It goes to the holder of the bond. This is why futures cost less.'),
      err('A gap of this kind shows that the bond is about to default', 'Looked for a credit risk.', 'The gap comes from coupon and cost of money.'),
    ],
    why: 'Fair futures price = price of the bond + cost of money − coupon earned until then. Only what is left after that would be a gain.',
  },
  {
    stem: 'An exporter wants to hedge a loan that starts in ten months. Futures are traded for the next three quarters, but there is hardly any trade in the far one. A bank would sign a forward rate agreement for ten months ahead. Why may futures be a poor choice here?',
    correct: 'In a thin market, dealing is dear and leaving is hard',
    wrong: [
      err('In a thin market, the clearing house does not stand good', 'Doubted the wrong point.', 'It stands behind every contract, however few there are.', true),
      err('In a thin market, prices move only in one direction', 'Took thin trade for a trend.', 'They jump in both directions, which is the very problem.'),
      err('In a thin market, no margin is asked for by the exchange', 'Turned a cost into a gift.', 'Margins are due in every contract.'),
    ],
    why: 'Few buyers and sellers mean a wide gap between the two prices. The hedge would also have to be rolled into a later contract.',
  },
];
