/** V22 cases: advice on matching a horizon, and on convertible bonds and warrants. */
import { err, type Scene } from './V22.shared';

export const HORIZON: Scene[] = [
  {
    stem: 'A school must pay ₹ 80 lakh for a hall in exactly five years. It can buy a coupon bond that runs for five years, or a coupon bond that runs for six years and has a duration of five years. Both are safe and yield the same. Yields may move soon after the purchase. Which bond suits the payment better?',
    correct: 'The bond of six years, as its duration equals the time until the payment',
    wrong: [
      err('The bond of five years, as it is repaid on the very day', 'Matched the life instead of the duration.', 'Its coupons must be placed anew for years. If rates fall, too little is in hand on the day.', true),
      err('Either one, as both have the same yield today', 'Overlooked what a move of the yield does.', 'The final sum depends on how coupons are placed and on the price at the sale.'),
      err('The bond of five years, as the price of a longer bond may fall by then', 'Saw one half of the risk only.', 'A loss on the price of the longer bond is made good by coupons placed at the higher rate.'),
    ],
    why: 'With duration and horizon equal, the risk of the price and the risk of placing coupons roughly cancel out.',
  },
  {
    stem: 'A fund has matched the duration of its bonds to a payment in seven years. A year has gone by and yields have not moved. The duration of the bonds is now 6.4 years. What should the fund do?',
    correct: 'Shorten the duration to six years, as the horizon has come nearer by a full year',
    wrong: [
      err('Nothing, as yields have not moved and the match was right at the start', 'Forgot the passing of time.', 'The horizon is 6 years now, and the bonds stand at 6.4.', true),
      err('Lengthen the duration to seven years again', 'Kept the old horizon.', 'Only six years are left until the payment.'),
      err('Sell all bonds and hold cash until the payment', 'Gave the match up.', 'Cash has a duration of nil. The fund would depend on short-term rates for six years.'),
    ],
    why: 'Durations shrink more slowly than time passes, so a match drifts apart even if yields stand still.',
  },
  {
    stem: 'A fund manager is sure that yields will fall soon and wants to gain from it without borrowing. All bonds on offer are plain and safe. What should be done with the duration of the fund, if the manager trusts this view?',
    correct: 'Lengthen it, with long bonds of low coupon in place of short ones',
    wrong: [
      err('Shorten it, so that money can be placed anew sooner', 'Turned the direction round.', 'It would be placed at lower rates. The gain lies in the price of long bonds.', true),
      err('Keep it, and choose the bonds with the highest coupon rates on offer', 'Looked for income.', 'High coupons shorten the duration and make the gain smaller.'),
      err('Lengthen it, with floating rate bonds of long life', 'Took the life of a bond for its duration.', 'A floating rate bond hardly gains, as its coupon falls with the market.'),
    ],
    why: 'When yields fall, prices rise by about the modified duration for each point. If the view is wrong, the loss is just as large.',
  },
  {
    stem: 'A bank lends for eight years at fixed rates and takes in deposits for one year. The duration of its loans is five years, that of its deposits one year, and both sides are of nearly the same size. What is its main risk?',
    correct: 'A rise of rates, as its loans lose more worth than its deposits',
    wrong: [
      err('A fall of rates, as its loans then bring in less interest', 'Overlooked the word fixed.', 'The rates of the loans stay. The deposits become cheaper, so a fall helps the bank.', true),
      err('None, as both sides are of nearly the same size', 'Compared sums and not durations.', 'The two sides react with different strength.'),
      err('A rise of rates, as depositors will ask to be paid back at once', 'Named an effect that does not follow.', 'Deposits for one year stay until their day. What hurts is the gap in duration.'),
    ],
    why: 'The side with the longer duration moves more. Loans are what the bank owns, so a fall of their worth hits its own capital.',
  },
  {
    stem: 'Two portfolios have the same worth, the same yield and a duration of six years. Portfolio X holds only bonds of about six years’ duration. Portfolio Y holds very short and very long ones. The yields of all bonds jump by two points, all by the same amount. Which portfolio is worth more afterwards?',
    correct: 'Portfolio Y, as payments spread widely over time have more convexity',
    wrong: [
      err('Both are worth the same, as their durations are the same', 'Stopped at the straight line.', 'For a jump of two points, the bend of the curve counts as well.', true),
      err('Portfolio X, as the very long bonds in Y fall most when yields rise', 'Looked at one part of Y only.', 'Its short bonds hardly fall. The average duration is the same, and the bend works for Y.'),
      err('Portfolio X for a rise of yields, portfolio Y for a fall', 'Tied convexity to one direction.', 'More convexity helps after a rise and after a fall.'),
    ],
    why: 'With equal duration, more convexity means a smaller loss and a larger gain, as long as all yields move alike.',
  },
  {
    stem: 'A trust has matched its bonds to a payment in five years by duration. It holds very short and very long bonds. Then short yields fall by one point and long yields rise by one point. The trust is surprised by a gap. What went wrong?',
    correct: 'The match guards only against a move that is the same for all yields',
    wrong: [
      err('The match guards only against a rise of yields', 'Named a wrong limit.', 'It works for a rise and for a fall, if all yields move alike.', true),
      err('The trust should have matched the average life of its bonds instead', 'Went back to a weaker rule.', 'Life leaves the coupons out. It would have made the gap no smaller.'),
      err('Duration cannot be used for more than one bond at a time', 'Made up a rule.', 'A portfolio has a duration: the average, weighted by market value.'),
    ],
    why: 'Here the short bonds earn less when renewed and the long ones lose in price. Bonds with payments close to the horizon suffer less from such a twist.',
  },
  {
    stem: 'An insurer has promised pensions with a duration of 15 years. It covers them with bonds of the same worth, whose duration is six years. What is its main risk from the market yield?',
    correct: 'A fall of the yield, as its promises gain more worth than its bonds',
    wrong: [
      err('A rise of the yield, as its bonds lose a good part of their worth', 'Looked at one side only.', 'The pensions lose even more of their worth, which helps the insurer.', true),
      err('None, as the bonds are worth just as much as the promises today', 'Compared sums and not durations.', 'The two sides react with different strength once the yield moves.'),
      err('A fall of the yield, as its bonds then lose worth very quickly', 'Turned price and yield round.', 'Bonds gain when the yield falls. The trouble is that the promises gain more.'),
    ],
    why: 'A bank with long loans fears a rise. An insurer with long promises fears a fall. What counts is which side has the longer duration.',
  },
  {
    stem: 'A club must pay a fixed sum in exactly seven years and has nobody to look after its investments until then. A safe zero coupon bond that ends on that day yields as much as a mix of coupon bonds with a duration of seven years. Which one suits the club?',
    correct: 'The zero coupon bond, as its final sum is known from the first day',
    wrong: [
      err('The mix, as its coupons can be placed anew if the yield rises', 'Saw the chance and not the risk.', 'If the yield falls, they are placed at less. The mix must also be adjusted every year.', true),
      err('Either one, as both have a duration of seven years today', 'Overlooked the years to come.', 'The duration of the mix drifts away from the horizon, and somebody must correct it.'),
      err('The mix, as a zero coupon bond swings more in price than the mix', 'Looked at prices on the way.', 'With the same duration both swing alike. And the club sells nothing before the last day.'),
    ],
    why: 'Without coupons there is nothing to place anew and nothing to adjust: horizon and duration shrink together.',
  },
  {
    stem: 'A fund matched its coupon bonds to a payment in six years. The next day all yields jump up by three points. The horizon is still six years. What has become of the duration of the bonds, and what should the fund do?',
    correct: 'It has become shorter, so some money should move into longer bonds',
    wrong: [
      err('It has become longer, so some money should move into shorter bonds', 'Turned the effect of the yield round.', 'A higher yield takes weight from late payments, so the average wait gets shorter.', true),
      err('It is unchanged, as no payment has been made and no time has passed', 'Forgot that the weights are present values.', 'They depend on the yield. After a jump of three points they are quite different.'),
      err('It has become shorter, which does no harm as prices have fallen too', 'Stopped before the last step.', 'The match no longer holds. A later fall of the yield would leave a gap.'),
    ],
    why: 'Not only time disturbs a match. After every large move of yields, durations have to be worked out anew.',
  },
  {
    stem: 'A trainee matches a payment in five years with short bonds of three years’ duration and long ones of eight. The average, weighted by **face value**, is just five years. The short bonds sell near face value, the long ones far below it. How long is the true duration of the portfolio?',
    correct: 'Shorter than five years, as the long bonds have less weight in money',
    wrong: [
      err('Longer than five years, as cheap bonds react more to the yield', 'Mixed up weight and reaction.', 'The reaction is in the eight years already. What was wrong is the weight.', true),
      err('Five years, as face value is what the issuers will pay in the end', 'Took the sum of the last day as weight.', 'Duration rests on what the bonds are worth today.'),
      err('Five and a half years, the plain average of the two durations', 'Left the weights out.', 'The two kinds of bonds do not have the same worth.'),
    ],
    why: 'The weights are market values. Here more money must go into long bonds before the match is right.',
  },
  {
    stem: 'A family saves for a house and will need the money in three years. All of it is in a bond fund that always keeps its duration near seven years. What is the weak point, if the family does not want to depend on the market yield?',
    correct: 'The fund stays long while the horizon shrinks, so a rise would hurt',
    wrong: [
      err('The fund is too short for a house, so a fall of the yield would hurt', 'Compared the fund with the life of the house.', 'What counts is the time until the money is needed: three years.', true),
      err('The fund holds many bonds, so it has no duration that could be matched', 'Thought of single bonds only.', 'A fund has the average duration of its bonds, here seven years.'),
      err('There is none, as a fund makes good every loss within its duration', 'Overlooked the horizon.', 'That would take about seven years, and the family has three.'),
    ],
    why: 'A single bond gets shorter as time goes by. A fund that keeps its duration does not, so its duration never meets the day of payment.',
  },
  {
    stem: 'A treasurer must make a payment in four years. The treasurer picks a bond of a firm in poor shape with a duration of four years, since it yields three points more than a Government bond of the same duration. “The duration fits, so the payment is safe.” What is wrong with this?',
    correct: 'The match guards against moves of the yield, not against a default',
    wrong: [
      err('The duration should be three points shorter to allow for the yield', 'Mixed up points and years.', 'A yield cannot be taken off a duration. The yield is part of its sum already.', true),
      err('The match works for Government bonds only, by the way it is built', 'Drew the line in the wrong place.', 'It works for all bonds that pay in full and on time.'),
      err('Nothing, as the higher yield makes good any loss on the bond', 'Took a promise for a certainty.', 'Three points a year are small against the loss of a large part of the sum.'),
    ],
    why: 'Duration takes the promised payments as certain. The higher yield is the price of the doubt about them.',
  },
];

export const SHARES: Scene[] = [
  {
    stem: 'A growing firm wants to borrow at a low rate. Its shares cost ₹ 200, and the finance head is sure that they will be worth far more than ₹ 300 in three years. An adviser suggests bonds that can be changed into shares at ₹ 240. What speaks against it, if the finance head is right?',
    correct: 'The firm would sell shares at ₹ 240 that will be worth far more',
    wrong: [
      err('The firm would have to repay the bonds in cash when shares are dear', 'Turned the case round.', 'If the shares are dear, holders convert. Cash is due if the shares stay low.', true),
      err('The firm would pay a higher coupon than on a plain bond', 'Mixed up the sides.', 'Holders accept a lower coupon for the right to shares.'),
      err('The firm would not be allowed to deduct the coupon as a cost', 'Named a point that has nothing to do with it.', 'Until the change, it is interest on a loan.'),
    ],
    why: 'The low coupon is paid for by the right to shares. For the present owners this right is dear if the shares rise a lot.',
  },
  {
    stem: 'A convertible bond costs ₹ 1,480. Its shares are worth ₹ 1,450, and as a plain bond it is worth ₹ 820. A cautious saver likes it “because a bond protects me against falling shares”. What should the saver be told?',
    correct: 'It moves almost like the shares now, and the floor lies far below',
    wrong: [
      err('It is well protected, as it costs only ₹ 30 more than its shares', 'Took a small premium for a strong floor.', 'The small premium shows that hardly any protection is left at this price.', true),
      err('It will be repaid at its price of ₹ 1,480 in any case', 'Took the price for the sum repaid.', 'What is repaid is the face value, or the price set in its terms.'),
      err('It moves like a plain bond, as it still pays a coupon', 'Looked at the coupon only.', 'With shares worth far more than the plain bond, the share price drives it.'),
    ],
    why: 'From ₹ 1,480 down to ₹ 820 there is a fall of about 45% before the plain bond holds the price.',
  },
  {
    stem: 'A company called its convertible bonds at ₹ 1,050 when the shares of one bond were worth ₹ 1,060. The holders had 30 days to choose. In this time the share fell by 5%. What happened to the company, and what should it have done?',
    correct: 'It had to pay cash, and should have waited for a wider margin',
    wrong: [
      err('It got rid of its debt for shares, just as it had wished', 'Compared the wrong day.', 'After the fall the shares were worth ₹ 1,007, less than the ₹ 1,050 in cash.', true),
      err('It had to pay cash, and should have called at ₹ 1,060', 'Cured the wrong end.', 'A higher call price would make cash even more attractive for holders.'),
      err('It could withdraw the call once the share price had fallen', 'Gave the company a right that a call does not leave it.', 'Holders may rely on the call. That is why firms wait for a margin.'),
    ],
    why: 'A forced conversion works only if the shares are still worth more than the call price on the last day.',
  },
  {
    stem: 'A convertible costs 18% more than its shares. The higher income pays for this in 5.5 years. The issuer may call the bond after two years and is known to do so as soon as it can. An investor wants to own the shares in the long run and thinks well of the company. What follows from the break-even period?',
    correct: 'The premium is likely to be lost in part, so buying the shares deserves a look',
    wrong: [
      err('The premium is earned back in any case, since it takes less than ten years', 'Left the call out.', 'After a call in two years, 3.5 years of higher income are missing.', true),
      err('The bond is the better choice for whoever thinks well of the company', 'Turned the view round.', 'If the shares rise, the premium lowers the gain of the bond holder.'),
      err('The bond should be changed into shares at once to stop the loss', 'Made the loss certain.', 'By changing at once, the whole premium of 18% is given away.'),
    ],
    why: 'The higher income runs only until the call. The bond is worth its premium mainly to those who fear a fall.',
  },
  {
    stem: 'A firm needs money for a new plant now, and will need more for a second stage in about four years, if the first one goes well. It can issue convertible bonds or bonds with warrants that end in four years. Which paper fits this plan better?',
    correct: 'Bonds with warrants, as they bring in new cash if the shares do well',
    wrong: [
      err('Convertible bonds, as they bring in new cash when they are converted', 'Mixed up the two papers.', 'A conversion turns debt into shares. No money comes in.', true),
      err('Convertible bonds, as they need not be repaid if the shares fall', 'Turned the case round.', 'If the shares stay low, nobody converts and the debt must be repaid.'),
      err('Bonds with warrants, as they lower the debt when warrants are used', 'Gave the right answer a wrong ground.', 'The bonds go on. What changes is the cash and the number of shares.'),
    ],
    why: 'Holders use warrants when the shares stand above the exercise price, which is just when the firm is likely to need money for its second stage.',
  },
  {
    stem: 'A holder of a convertible bond sees that its shares are now worth ₹ 1,300, while the bond costs ₹ 1,360. The bond pays ₹ 70 a year and its shares would pay ₹ 25. No call is in sight. The holder needs cash today. What is best?',
    correct: 'Sell the bond for ₹ 1,360, as a change into shares gives the premium away',
    wrong: [
      err('Change the bond and sell the shares for ₹ 1,300', 'Took a way that brings less.', 'The market pays ₹ 60 more for the bond.', true),
      err('Change the bond and keep the shares for the dividend', 'Forgot the need for cash.', 'The dividend of ₹ 25 is also lower than the coupon of ₹ 70.'),
      err('Wait for the call, as the call price will be higher', 'Made a guess on a call.', 'None is in sight, and the cash is needed today.'),
    ],
    why: 'As long as the bond costs more than its shares and brings more income, there is no reason to change it by choice.',
  },
  {
    stem: 'A convertible bond pays ₹ 50 a year and can be changed into 20 shares at any time in the next four years. The shares of one bond are worth ₹ 2,400, and the bond sells at just this price. As a plain bond it is worth ₹ 900. The dividend has been raised to ₹ 5 a share. The holder wants to own the shares for many years. What should be thought about?',
    correct: 'Changing it now, as the shares bring more income for the same worth',
    wrong: [
      err('Waiting to the last day, as nobody should ever convert before that', 'Took a rule of thumb for a law.', 'Each year of waiting costs ₹ 100 − ₹ 50 = ₹ 50, and the shelter at ₹ 900 is far away.', true),
      err('Waiting for a call, as the call price will be higher than ₹ 2,400', 'Expected the wrong thing of a call.', 'Call prices lie a little above face value. A call would only force the same step.'),
      err('Selling the bond, as its worth as a plain bond is only ₹ 900', 'Looked at the smaller worth.', 'The bond is worth its shares, and the holder wants to have these.'),
    ],
    why: 'If there is no premium left and the shares pay more, the only reason to wait is the floor. Here it is worth very little.',
  },
  {
    stem: 'A warrant ends today. It gives the right to buy one new share at ₹ 100. The share stands at ₹ 118 and can be sold at once. The holder does not want to own shares, and nobody buys warrants any more today. What should the holder do, if dealing costs nothing?',
    correct: 'Use the warrant and sell the share at once, which leaves ₹ 18',
    wrong: [
      err('Let the warrant end, as the holder does not want to own shares', 'Mixed up the right and the wish.', 'The share can be sold at once. Tomorrow the right is worth nothing.', true),
      err('Wait a few days, as the share is rising and the gain may grow', 'Overlooked the last day.', 'From tomorrow on there is no right any more.'),
      err('Ask the company to pay ₹ 118 in cash, the worth of the share', 'Claimed what the right does not give.', 'It gives a share for ₹ 100. The gain is ₹ 18, and not ₹ 118.'),
    ],
    why: 'On the last day, a warrant is worth just what its use brings. To let it end would give ₹ 18 away.',
  },
  {
    stem: 'A warrant lets its holder buy a share at ₹ 250 in the next two years. The share stands at ₹ 230. The warrant costs ₹ 21. “It should cost nothing, as buying at ₹ 250 is a bad deal,” says a friend. What explains the price?',
    correct: 'The share may rise far above ₹ 250 before the two years have passed',
    wrong: [
      err('The holder may use the warrant today and gain ₹ 20 on each share', 'Turned the comparison round.', 'Whoever uses it today pays ₹ 20 too much.', true),
      err('The company buys the warrant back at its price after two years', 'Made up a promise.', 'If the share stands at ₹ 250 or lower on the last day, the warrant ends without worth.'),
      err('The holder receives the dividends on the share until the warrant ends', 'Gave the warrant a right that it has not.', 'Dividends go to those who own shares.'),
    ],
    why: 'The loss is limited to ₹ 21, while the gain is open. For this chance the market pays, and the more so the longer the time.',
  },
  {
    stem: 'The shares of a company have been so low for years that nobody expects them to recover. Its convertible bond has fallen from ₹ 910 to ₹ 840 this month, although the shares have not moved at all and the company is as sound as before. What is the likely reason?',
    correct: 'Market yields have risen, and this bond is priced like a plain bond',
    wrong: [
      err('Market yields have fallen, and with them the worth of the coupons', 'Turned price and yield round.', 'When yields fall, fixed coupons are worth more.', true),
      err('The conversion ratio has gone down, as it follows the share price', 'Took a fixed number for one that moves.', 'The number of shares is set in the terms and stays the same.'),
      err('Holders fear a call, which would force them to accept the shares', 'Feared a call that would help them.', 'The call price lies above the present price, and nobody is forced to take shares instead.'),
    ],
    why: 'If the shares are far down, the plain bond sets the price. So the floor is not fixed: it moves with the market yield.',
  },
  {
    stem: 'A bond can be changed into 10 shares, which stand at ₹ 160. The company now splits each share into two of half the worth. What must happen to the terms of the bond, so that its holders neither gain nor lose?',
    correct: 'The conversion ratio must go up to 20, and the price per share halves',
    wrong: [
      err('Nothing, as the holders still get the 10 shares that were promised', 'Kept the number and forgot the worth.', '10 new shares are worth ₹ 800. Before the split it was ₹ 1,600.', true),
      err('The conversion ratio must go down to 5, as the shares have been split', 'Turned the direction round.', 'After the split it takes twice as many shares for the same worth.'),
      err('The coupon rate must double, to make good the loss on the shares', 'Mended the wrong term.', 'The holders have lost on the shares, so the number of shares must be put right.'),
    ],
    why: 'Terms of convertibles and warrants mostly contain such a rule against dilution. Without one, a split would take half of the right away.',
  },
  {
    stem: 'A company has a lot of debt and little cash. Part of the debt is convertible bonds that it may call at ₹ 1,050. The shares of one bond are worth ₹ 1,450, but hardly any holder has converted. The company would like to have less debt soon. What can it do?',
    correct: 'Call the bonds, as holders will then prefer the shares to the cash',
    wrong: [
      err('Not call the bonds, as it would have to find ₹ 1,050 for each one', 'Expected the holders to take the cash.', 'Nobody takes ₹ 1,050 if shares worth ₹ 1,450 are on offer.', true),
      err('Buy the bonds in the market, as this needs less cash than a call', 'Overlooked the market price.', 'Each bond costs at least the ₹ 1,450 of its shares, all of it in cash.'),
      err('Wait, as the holders will convert by themselves before very long', 'Relied on holders who have no reason to act.', 'They have waited so far: they keep the coupon and the shelter as long as they can.'),
    ],
    why: 'This is a forced conversion. Debt turns into shares, and the margin of ₹ 400 is wide enough for a fall within the period of the call.',
  },
  {
    stem: 'A board says: “The warrants that we gave to our lenders cost our owners nothing. No cash went out, and we even pay a lower rate of interest.” What does this view leave out?',
    correct: 'If the share rises a lot, the owners give up a part of their gain',
    wrong: [
      err('If the share falls a lot, the owners must buy the warrants back', 'Turned the case round.', 'If the share stays low, the warrants end unused, and nothing has to be paid.', true),
      err('If the warrants are used, the company must repay the loan at once', 'Mixed up warrant and convertible.', 'The loan goes on. The company even receives cash for the new shares.'),
      err('If the warrants are sold on, the company must pay the full interest', 'Tied two things that are apart.', 'The rate was fixed when the loan was made, whoever holds the warrants.'),
    ],
    why: 'New shares are then sold below their worth, and the old shares lose some of theirs. That is the price of the lower interest.',
  },
];
