/** V21 word templates: kinds of bonds, prices and yields, interest between coupons, theories of the yield curve, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V21.shared';

type K = 'call' | 'put' | 'float' | 'zero';
const KINDS: Record<K, Category> = {
  call: { label: 'Callable bond: the issuer may repay it early', means: 'This fits only a bond that the issuer can end before its time.', chosen: 'Took it for a bond that the issuer may end.' },
  put: { label: 'Puttable bond: the holder may ask for early repayment', means: 'This fits only a bond that the holder can hand back before its time.', chosen: 'Took it for a bond that the holder may hand back.' },
  float: { label: 'Floating rate bond: its coupon follows a market rate', means: 'This fits only a bond whose coupon is set anew from time to time.', chosen: 'Took it for a bond with a coupon that moves.' },
  zero: { label: 'Zero coupon bond: nothing is paid before the last day', means: 'This fits only a bond without any payment on the way.', chosen: 'Took it for a bond without interest payments.' },
};
const CASES: Item<K>[] = [
  item('Market rates have fallen by three points. The company repays its old bonds five years early, as their terms allow, and borrows anew at the lower rate.', 'call', 'put', 'The company decides, and it gains by the fall of the rate.'),
  item('A bond offers half a point more interest than like bonds. In return the company may end the loan on any coupon date after year 4, for ₹ 1,040.', 'call', 'put', 'The extra interest pays the holder for a right that lies with the company.'),
  item('Holders of a bond note that its price hardly moves above ₹ 1,030, however low the market rate falls. At this price the company can buy it back.', 'call', 'float', 'Nobody pays much more than the sum at which the company can end the bond.'),
  item('In year 6 the company needs no loan any more. The terms let it pay every holder ₹ 1,050 and close the matter.', 'call', 'zero', 'The right to end the loan early lies with the borrower.'),
  item('Market rates have gone up by two points. On the date named in the terms, most holders give their bonds back for face value and buy new ones.', 'put', 'call', 'The holders decide, and they gain by a rate that has gone up.'),
  item('A bond of a weak company pays a little less than like bonds. After three years each owner may demand ₹ 1,000 at once.', 'put', 'call', 'The owner gives up some interest for a way out.'),
  item('The rating of a company is cut. By the terms of the bond, its owners may now claim their money back ahead of time, and the treasurer fears a rush.', 'put', 'call', 'The claim lies with the owners, and the company must be ready to pay.'),
  item('When market rates rise, the price of this bond stops falling near ₹ 1,000. From next month its owner can insist on just that sum.', 'put', 'float', 'The right to face value holds the price up.'),
  item('Each half-year the interest is set at the treasury bill rate plus 1.2 percentage points.', 'float', 'put', 'The coupon moves with a rate of the market.'),
  item('A holder is puzzled. Market rates have gone up by two points, but the price of the bond is still near face value, and the next interest payment will be larger.', 'float', 'put', 'As the interest follows the market, the price has little reason to move.'),
  item('A lender to a housing company earns 7.1% this half-year. For the next one the rate will be worked out again from the reference rate of that day.', 'float', 'call', 'The rate is tied to a reference and changes with it.'),
  item('The interest on a bond is the policy rate plus a fixed margin, but never less than 5%.', 'float', 'zero', 'A lowest rate has been added. The coupon still follows the market.'),
  item('A saver pays ₹ 540 today and will get ₹ 1,000 in eight years. There is no other payment.', 'zero', 'call', 'The whole return is the gap between the price and the last sum.'),
  item('A dealer cuts an ordinary bond into its single payments and sells each one alone. Each buyer gets one sum on one day.', 'zero', 'float', 'Each piece has one payment and no coupon on the way.'),
  item('A parent needs ₹ 10 lakh in twelve years and wants no interest on the way that would have to be placed again.', 'zero', 'float', 'One payment at the end means that nothing has to be placed again.'),
  item('A company raises money for a tunnel that will earn nothing for seven years. Its bond asks nothing of the company until then, and is sold far below its face value.', 'zero', 'call', 'The company pays only once, on the last day.'),
];

const PAIRS: [string, string][] = [
  ['Secured bond', 'If the issuer fails, stated assets are sold for its holders first'],
  ['Subordinated bond', 'Its holders are paid only after the other lenders'],
  ['Guaranteed bond', 'Another body promises to pay if the issuer does not'],
  ['Serial bond', 'Parts of the issue fall due on different dates'],
  ['Term bond', 'The whole issue falls due on one date'],
  ['Exchangeable bond', 'Its holder may swap it for shares of a company other than the issuer'],
  ['Convertible bond', 'Its holder may swap it for shares of the issuer'],
  ['Inflation-indexed bond', 'Its payments rise with an index of prices'],
  ['Perpetual bond', 'It pays interest without any date of repayment'],
  ['High-yield bond', 'Its rating lies below investment grade'],
  ['Bearer bond', 'Whoever has it in hand is its owner'],
  ['Registered bond', 'The issuer keeps a list of its owners'],
];

type C = 'pure' | 'liquid' | 'split' | 'habitat';
const THEORIES: Record<C, Category> = {
  pure: { label: 'Pure expectations: long rates are averages of expected short rates', means: 'In this theory nothing but the expected short rates counts, and all lives serve a lender equally well.', chosen: 'Took it for a view in which only expected rates count.' },
  liquid: { label: 'Liquidity premium: longer loans must pay an extra for the longer time', means: 'In this theory every lender would rather lend for a short time, and the extra grows with the years.', chosen: 'Took it for a view with an extra for time.' },
  split: { label: 'Market segmentation: each range of years has its own demand and supply', means: 'In this theory buyers never leave their range, whatever other ranges pay.', chosen: 'Took it for a view of markets that are cut off from each other.' },
  habitat: { label: 'Preferred habitat: buyers leave their usual range only for enough extra yield', means: 'In this theory buyers have a home range of years, but can be drawn out of it.', chosen: 'Took it for a view in which buyers can be drawn out of their range.' },
};
const VOICES: Item<C>[] = [
  item('“To lend for five years is just as good as to lend for one year five times. If the market thinks otherwise, traders close the gap.”', 'pure', 'liquid', 'Without any extra for time, the two ways must bring the same on average.'),
  item('“The curve falls. So the market must expect lower short-term rates. There is no other reason.”', 'pure', 'split', 'A falling curve is read as a forecast and as nothing else.'),
  item('“The forward rate for next year is the best guess of the rate that we shall see next year.”', 'pure', 'liquid', 'The forward rate is taken for the expected rate, with no extra in it.'),
  item('“If the market expected no change of short-term rates, the curve would be quite flat.”', 'pure', 'liquid', 'With no change expected and no extra for time, all rates are the same.'),
  item('“Even if nobody expects a change, a ten-year bond must pay more than a one-year bond, since its price swings more.”', 'liquid', 'pure', 'The lender is paid for a risk that grows with the years.'),
  item('“The forward rate is too high as a forecast. A part of it only pays lenders for being tied up.”', 'liquid', 'pure', 'The forward rate is split into a forecast and an extra for time.'),
  item('“Curves rise in most years, though short-term rates do not go up in most years. Lenders simply want something for a long wait.”', 'liquid', 'pure', 'A steady extra for time explains why a rising curve is the usual one.'),
  item('“All lenders dislike long loans and all borrowers like them. So the longer the loan, the larger the extra.”', 'liquid', 'habitat', 'Everybody leans the same way, towards short lending.'),
  item('“Life insurers buy only bonds of twenty years, banks only those of up to three. What happens in one group has no effect on the other.”', 'split', 'habitat', 'Neither group ever moves, so each range has a price of its own.'),
  item('“The Government sold many long bonds this month. Long yields rose, and short ones did not move, as nobody trades across.”', 'split', 'liquid', 'Supply in one range changes the yield of this range alone.'),
  item('“The rate for ten years and that for one year have as much to do with each other as the price of rice and that of steel.”', 'split', 'habitat', 'The two markets are seen as fully apart.'),
  item('“Our rules allow bonds of 15 to 25 years and nothing else. All others in the market are bound in the same way.”', 'split', 'habitat', 'Bound buyers cannot follow a better yield elsewhere.'),
  item('“A pension fund likes long bonds, since its pensions are due late. But for half a point more it will also buy bonds of five years.”', 'habitat', 'split', 'The fund has a home range and leaves it for a price.'),
  item('“There were too few five-year bonds. Buyers moved to seven years as soon as these paid 0.3 points more.”', 'habitat', 'split', 'The buyers did move, but only when paid for it.'),
  item('“An extra yield can lie at the short end as well as at the long one. It lies where buyers have to be drawn away from their usual range.”', 'habitat', 'liquid', 'The extra follows demand and supply, and need not grow with the years.'),
  item('“Banks prefer two years and insurers twenty. Each will cross over, but wants pay for the risk of the unfamiliar range.”', 'habitat', 'split', 'Both have a home range, and both can be moved.'),
];

const PRICES: Fact[] = [
  fact('A bond that is repaid at face value sells above it if its coupon rate is higher than its yield.', 'A bond that is repaid at face value sells below it if its coupon rate is higher than its yield.', 'Coupons above the market are worth paying extra for.'),
  fact('If the yield falls by one point, a plain bond gains more than it would lose if the yield rose by one point.', 'If the yield rises by one point, a plain bond loses more than it would gain if the yield fell by one point.', 'The curve of price against yield bends. It is steeper at low yields.'),
  fact('A bond bought above face value drifts down to it, even if market rates do not move.', 'A bond bought above face value keeps its price as long as market rates do not move.', 'On the last day it brings its face value and no more.'),
  fact('Of two bonds with the same life and yield, the one with the lower coupon changes more in price, in per cent.', 'Of two bonds with the same life and yield, the one with the higher coupon changes more in price, in per cent.', 'With a low coupon, more of the value lies in the distant repayment.'),
  fact('When market rates fall, a callable bond gains less than a like bond that cannot be called.', 'When market rates fall, a callable bond gains more than a like bond that cannot be called.', 'The issuer may repay it at the call price, so buyers will not pay much more.'),
  fact('When market rates rise, a puttable bond loses less than a like bond without this right.', 'When market rates rise, a puttable bond loses more than a like bond without this right.', 'Its holder can hand it back at a fixed price.'),
  fact('A bond that pays its yield as a coupon is worth face value just after a coupon, however long it runs.', 'A bond that pays its yield as a coupon is worth more than face value if it runs for many years.', 'The holder gets just the wanted return every year, so there is nothing to add or to take off.'),
  fact('At an unchanged yield, the price of a zero coupon bond grows each year by the rate of this yield.', 'At an unchanged yield, the price of a zero coupon bond grows each year by the same sum in rupees.', 'The yield is earned on a price that is higher each year.'),
  fact('If a bond becomes riskier while its payments stay the same, its price falls.', 'If a bond becomes riskier while its payments stay the same, its price rises, as buyers get a higher yield.', 'Buyers want a higher yield, and a lower price is the only way to it.'),
  fact('The price of a floating rate bond stays near face value as long as the issuer’s standing does not change.', 'The price of a floating rate bond moves as much as that of a fixed rate bond of the same life.', 'Its coupon follows the market, so there is little to make up for in the price.'),
  fact('A bond sold below face value reaches it on its last day if the issuer pays.', 'A bond sold below face value stays below it to the last day, even if the issuer pays.', 'What is left on the last day is one sure payment at once.'),
  fact('A change in market rates leaves the coupons of a fixed rate bond as they were.', 'A change in market rates changes the coupons of a fixed rate bond.', 'Only the price adjusts. The coupons are fixed on the face value.'),
];

const YIELDS: Fact[] = [
  fact('The yield to maturity is the rate at which all promised payments of a bond are worth its price.', 'The yield to maturity is the yearly coupon of a bond in per cent of its price.', 'It is the internal rate of return of a buyer who holds the bond to the end.'),
  fact('A buyer earns the yield to maturity over the whole life only if the coupons can be placed at the same rate.', 'A buyer earns the yield to maturity over the whole life whatever the coupons earn.', 'A part of the final wealth is interest on coupons.'),
  fact('For a bond bought below face value and repaid at it, the current yield lies between coupon rate and yield to maturity.', 'For a bond bought below face value and repaid at it, the current yield is above the yield to maturity.', 'The current yield counts the low price, but not the gain at the end.'),
  fact('The yield of a zero coupon bond needs no assumption on where coupons are placed.', 'The yield of a zero coupon bond is earned only if its coupons are placed at the same rate.', 'There are no coupons to place.'),
  fact('A bond quoted at 10% with half-yearly compounding brings 10.25% a year in effect.', 'A bond quoted at 10% with half-yearly compounding brings less than 10% a year in effect.', '5% on 5% adds 0.25 points in a year.'),
  fact('The higher of two yields to maturity does not prove that a bond is the better buy.', 'The higher of two yields to maturity proves that a bond is the better buy.', 'Risk, length of life and what coupons can earn may all differ.'),
  fact('The short formula for the yield only comes near the true figure.', 'The short formula for the yield gives the true figure if coupons are paid yearly.', 'It spreads the gain evenly and divides by an average, and neither is quite right.'),
  fact('For a bond that is never repaid, current yield and yield to maturity are the same.', 'For a bond that is never repaid, the yield to maturity is above the current yield.', 'Nothing is gained or lost at the end, as there is no end.'),
  fact('A yield to maturity rests on promised payments, so it overstates what can be expected of a risky bond.', 'A yield to maturity already allows for the chance that the issuer fails to pay.', 'It takes every payment as sure.'),
  fact('With the same price, coupon and life, a bond repaid above face value has a higher yield than one repaid at face value.', 'With the same price, coupon and life, a bond repaid above face value has the same yield as one repaid at face value.', 'The larger last payment adds to the return.'),
  fact('Coupon rate, current yield and yield to maturity agree for a bond bought and repaid at face value.', 'Coupon rate, current yield and yield to maturity never agree.', 'There is neither gain nor loss at the end, and the price is the base of the coupon.'),
  fact('A holder who sells before the end may earn less than the yield at which the bond was bought.', 'A holder who sells before the end always earns the yield at which the bond was bought.', 'The price on the day of sale depends on the market yield of that day.'),
];

const BUILT: Fact[] = [
  fact('The clean price leaves out the interest that has built up since the last coupon.', 'The clean price takes in the interest that has built up since the last coupon.', 'The price with this interest is called dirty or full.'),
  fact('The buyer of a bond pays the dirty price.', 'The buyer of a bond pays the clean price and settles the interest with the issuer.', 'The buyer pays clean price and accrued interest to the seller.'),
  fact('When a coupon is paid, the dirty price drops by about the coupon.', 'When a coupon is paid, the clean price drops by about the coupon.', 'The clean price never held the interest, so it has no reason to jump.'),
  fact('Just after a coupon has been paid, clean and dirty price are the same.', 'Just before a coupon is paid, clean and dirty price are the same.', 'The gap between the two prices is the interest built up. It is nil right after a coupon and largest just before one.'),
  fact('Accrued interest is worked out on the face value.', 'Accrued interest is worked out on the price paid for the bond.', 'It is a part of the coupon, and the coupon rate applies to the face value.'),
  fact('Accrued interest may differ with the way in which days are counted.', 'Accrued interest is the same whatever way of counting days is used.', 'Months of 30 days and actual days give different shares of the coupon.'),
  fact('The present value of all payments still to come is the dirty price.', 'The present value of all payments still to come is the clean price.', 'The next coupon is among these payments in full, though a part of it was earned by the seller.'),
  fact('Accrued interest is largest shortly before the next coupon.', 'Accrued interest is largest shortly after a coupon.', 'It grows with each day since the last coupon.'),
  fact('Quoting clean prices makes bonds with different coupon dates easier to compare.', 'Quoting clean prices hides differences between the yields of bonds.', 'The rise and drop of the interest around each coupon is taken out.'),
  fact('The seller of a bond keeps, through the price, the interest for the days of holding it.', 'The seller of a bond loses the interest for the days since the last coupon.', 'The next coupon goes to the buyer, who pays the earned part of it in advance.'),
  fact('A clean price below face value does not rule out a dirty price above it.', 'If the clean price is below face value, the dirty price must be below it too.', 'With a clean price of ₹ 990 and ₹ 30 of interest built up, the buyer pays ₹ 1,020.'),
  fact('At a steady yield, the dirty price of a bond climbs between two coupon dates.', 'At a steady yield, the dirty price of a bond stays the same between two coupon dates.', 'With each day, all payments still to come are a day nearer.'),
  fact('A bond without coupons has no accrued interest to add to its price.', 'The buyer of a bond without coupons pays accrued interest on top of its price.', 'Accrued interest is an earned part of the next coupon. Here the gain of each day is in the price itself.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'Devika needs a sum in exactly six years. On offer are a zero coupon bond and a coupon bond, both of six years, from the same issuer and at the same yield to maturity. Devika expects that interest rates will fall soon and stay low. Which one suits this aim better?',
    correct: 'The zero coupon bond, as nothing has to be placed again at the lower rates',
    wrong: [
      err('The coupon bond, as its coupons can be placed again and again', 'Counted the coupons as a gain in any case.', 'They would be placed at the lower rates and pull the final sum down.', true),
      err('Neither is better, as both have the same yield to maturity', 'Took the yield for a promise.', 'The yield of the coupon bond supposes that its coupons earn that same yield.'),
      err('The coupon bond, as falling rates raise its price', 'Looked at a price that does not matter here.', 'In six years both are repaid. The price on the way plays no part.'),
    ],
    why: 'With the zero coupon bond the final sum is fixed today. With the coupon bond it depends on what each coupon will earn.',
  },
  {
    stem: 'A bond with a coupon rate of 12% sells at ₹ 1,130. Like bonds now yield 8%. The issuer may call it at ₹ 1,020 in one year. The seller of the bond points to its yield to maturity of 10%. What should a buyer look at first?',
    correct: 'The yield to call, as the issuer gains by calling a bond this dear',
    wrong: [
      err('The yield to maturity, as it covers the longest time', 'Trusted a term that will hardly be reached.', 'An issuer that can borrow at 8% will not go on paying 12%.', true),
      err('The current yield, as the coupon of 12% is far above the market', 'Left the loss on repayment out.', '₹ 110 would be lost within a year if the bond is called.'),
      err('The coupon rate, as the call price lies above face value', 'Compared the call price with the wrong figure.', 'The buyer pays ₹ 1,130, and ₹ 1,020 is less.'),
    ],
    why: 'If called in a year, the buyer gets 1,020 + 120 for 1,130, which is less than 1% of return.',
  },
  {
    stem: 'Harpreet bought a bond at a yield to maturity of 9% and sold it two years later, long before its end. Market yields had risen to 11% by then. Harpreet is surprised to have earned less than 9% a year. What is the reason?',
    correct: 'The bond was sold at a price that already gave its new buyer 11%',
    wrong: [
      err('The issuer pays lower coupons once market yields have risen', 'Changed the coupons.', 'Coupons are fixed. The price took the whole effect.', true),
      err('The yield of 9% was before the interest that had built up', 'Named something that does not explain it.', 'Accrued interest is paid to whoever has earned it.'),
      err('The yield to maturity holds only for bonds bought at face value', 'Invented a condition.', 'It holds for any price, but only for a holder who stays to the end.'),
    ],
    why: 'The yield to maturity is a return for those who hold the bond to the end. A seller gets the market price of the day.',
  },
  {
    stem: 'Two bonds of the same issuer run for ten years and yield 9%. One has a coupon rate of 5%, the other of 12%. A trader expects yields to fall sharply next month and wants the largest gain in per cent. Which one should the trader choose, if this view is right?',
    correct: 'The bond at 5%, as more of its value lies in the distant repayment',
    wrong: [
      err('The bond at 12%, as higher coupons gain more when yields fall', 'Looked at rupees of coupon.', 'Early money hardly reacts to the yield. It steadies the price.', true),
      err('Either one, as both have the same life and the same yield', 'Overlooked the coupon.', 'It decides how early the money comes back.'),
      err('The bond at 12%, as it costs more and so has more to gain', 'Mixed up rupees and per cent.', 'The gain is asked for in per cent of the price.'),
    ],
    why: 'For the same life and yield, a lower coupon means a longer wait for the money and a larger change of the price in per cent.',
  },
  {
    stem: 'A trust lives on the interest of its bonds. Rates have fallen. An adviser proposes to sell bonds with a coupon rate of 10%, now at ₹ 1,150, “to lock the gain in”, and to buy new bonds of the same life and quality at ₹ 1,000 with 7%. What does the trust gain by this?',
    correct: 'Nothing before costs: a larger sum now is paid for by lower interest later',
    wrong: [
      err('₹ 150 for each bond, as the old bonds will fall back to ₹ 1,000', 'Counted one side only.', 'They do fall back, but until then they pay ₹ 30 more each year.', true),
      err('The difference of 3% a year, as new bonds are safer than old ones', 'Took the coupon rate for the return.', 'Both bonds have the same yield at today’s prices.'),
      err('A higher yield, as new bonds are bought at face value', 'Took the price for the yield.', 'At ₹ 1,150 and ₹ 1,000 both yield the same to a buyer.'),
    ],
    why: 'At market prices, both bonds give the same yield. The ₹ 150 is the present value of the higher coupons that are given up.',
  },
  {
    stem: 'A company wants to borrow at a fixed coupon. Its banker says: “With a right to call the bonds after three years you will have to pay 0.6 points more.” The finance head asks what the company gets for this. What is the best answer?',
    correct: 'The right to borrow again at a lower rate if market rates fall',
    wrong: [
      err('Protection against a rise of market rates after three years', 'Took the direction the wrong way round.', 'With a fixed coupon, the company is safe from a rise anyway. A call helps if rates fall.', true),
      err('A higher issue price, as buyers like bonds that end early', 'Put the holders on the wrong side.', 'Buyers dislike the call. That is why they ask for more interest.'),
      err('The right to stop the interest payments in a bad year', 'Mixed up a call with something else.', 'A call means repayment, with interest up to that day.'),
    ],
    why: 'The holder of a callable bond gives a right to the issuer and is paid for it by a higher yield.',
  },
  {
    stem: 'A bond of a troubled company sells at ₹ 520. Its yield to maturity is 31%. Farhan plans to buy it “to earn 31% a year”. What has been overlooked?',
    correct: 'The 31% counts promised payments, and some of them may never come',
    wrong: [
      err('The 31% leaves out the gain from ₹ 520 to face value', 'Mixed it up with the current yield.', 'This gain is in the yield to maturity.', true),
      err('The 31% is reached only if the bond is sold early', 'Turned the condition round.', 'It is worked out for a holder who stays to the end.'),
      err('The 31% must be halved, as coupons are paid half-yearly', 'Made up a rule.', 'The quoted yield is a yearly rate.'),
    ],
    why: 'The price is low since buyers expect losses. The expected return is far below the promised yield.',
  },
  {
    stem: 'The yield curve falls: one year 9%, five years 8%, ten years 7.5%. A treasurer has money to spare for five years and says: “I will lend for one year at 9% and repeat this. That must beat 8%.” What is the flaw?',
    correct: 'The rates for later years are not known, and the curve points to lower ones',
    wrong: [
      err('One-year papers carry more risk of price than five-year bonds', 'Turned the risk round.', 'The price of a short paper moves less.', true),
      err('Interest on one-year papers cannot be put to work again', 'Made up a rule.', 'It can, at the rate of that day.'),
      err('8% for five years is more than 9% for one year in any case', 'Compared rates for unlike times.', 'It depends on the rates of years 2 to 5.'),
    ],
    why: 'With 9% in the first year, the later years need to bring only about 7.75% each for the two ways to end alike.',
  },
  {
    stem: 'A bond pays its coupon tomorrow. Meenal sees a dirty price of ₹ 1,048 and a clean price of ₹ 1,003, and wants to buy today “to catch the coupon of ₹ 45”. What will the gain be?',
    correct: 'None: the coupon is paid for in the dirty price, which drops tomorrow',
    wrong: [
      err('₹ 45, as the coupon goes to whoever holds the bond tomorrow', 'Saw the coupon and not its price.', 'The buyer pays the seller for it today.', true),
      err('₹ 45 less one day of interest, as the clean price will not move', 'Took the clean price for the sum to pay.', 'The buyer pays ₹ 1,048, and holds a bond worth about ₹ 1,003 and ₹ 45 in cash tomorrow.'),
      err('₹ 3, as the bond is repaid at ₹ 1,000 in the end', 'Mixed up the coupon with the repayment.', 'The question is what tomorrow brings.'),
    ],
    why: 'The buyer pays ₹ 1,048 and has ₹ 45 and a bond worth about ₹ 1,003 a day later.',
  },
  {
    stem: 'Interest rates are expected to rise over the next two years. A cautious fund must hold bonds of a sound issuer. On offer are a fixed rate bond of ten years, a zero coupon bond of ten years, a floating rate bond of ten years, and a callable bond of ten years. Which one keeps its price best?',
    correct: 'The floating rate bond, as its coupons rise with the market',
    wrong: [
      err('The zero coupon bond, as there are no coupons that could lose value', 'Took the lack of coupons for safety.', 'All its money comes in ten years. Its price falls most.', true),
      err('The callable bond, as the issuer will repay it early', 'Expected a call at the wrong time.', 'No issuer repays a cheap loan early when rates rise.'),
      err('The fixed rate bond, as its coupons are certain', 'Took steady coupons for a steady price.', 'Just because they are fixed, the price has to fall.'),
    ],
    why: 'A coupon that follows the market leaves the price near face value.',
  },
  {
    stem: 'A bond bought at ₹ 900 is repaid at ₹ 1,000 in five years. For one holder coupons are taxed at a high rate and gains at a low one, for the other all income is free of tax. A second bond of the same issuer and life has a higher coupon, costs ₹ 1,000 and has the same yield before tax. Who should prefer the first bond?',
    correct: 'The taxed holder, as more of the return comes as a gain taxed at a low rate',
    wrong: [
      err('The holder free of tax, as the gain of ₹ 100 stays untouched', 'Looked at one half only.', 'For this holder the coupons are free of tax too, so both bonds bring the same.', true),
      err('Both, as a price below face value is always an advantage', 'Took a low price for a bargain.', 'The low price only makes up for the low coupon.'),
      err('Neither, as the same yield before tax means the same after tax', 'Forgot that the two parts are taxed at different rates.', 'Tax takes less of the bond whose return is a gain.'),
    ],
    why: 'Equal yields before tax can differ after tax, if coupons and gains are taxed at different rates.',
  },
  {
    stem: 'A new bond gives its holders the right to hand it back at face value after four years. Two years after the issue, market yields for such bonds have fallen from 9% to 7%. What is this right worth to the holders now?',
    correct: 'Little: they would hand the bond back only if yields rose above its coupon',
    wrong: [
      err('Much: they can now get back the face value and buy better bonds', 'Took the direction the wrong way round.', 'New bonds pay less, so they keep the old one.', true),
      err('Nothing: such a right ends when market yields fall', 'Ended the right too soon.', 'It still runs for two years, and yields may rise again.'),
      err('Much: the issuer must raise the coupon to keep them', 'Gave the issuer a duty that it does not have.', 'The holders are glad to keep a coupon above the market.'),
    ],
    why: 'A right to hand a bond back is of use when its price would be below face value. After a fall of yields the price is above it.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V21.which-kind-of-bond', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: CASES, ask: 'Which kind of bond is described?', hints: ['Who has a choice here, and when is money paid?'] }) as Template,
  matchTemplate({ id: 'V21.match-kinds-of-bond', conceptId: 'c1', difficulty: 'easy', intro: 'Match each kind of bond with what marks it.', heads: ['Kind', 'Mark'], pairs: PAIRS, hints: ['Start with the one you are sure of.'] }) as Template,
  factTemplate({ id: 'V21.true-of-price-and-yield', conceptId: 'c5', difficulty: 'easy', about: 'prices of bonds', facts: PRICES, hints: ['Who would pay more than face value, and for how long does that last?'] }) as Template,
  statementsTemplate({ id: 'V21.three-statements-on-yields', conceptId: 'c3', difficulty: 'medium', about: 'yields of bonds', facts: YIELDS, hints: ['Which payments does the yield count, and what does it suppose about them?'] }) as Template,
  classifyTemplate({ id: 'V21.which-theory-of-the-curve-speaks', conceptId: 'c8', difficulty: 'medium', cats: THEORIES, items: VOICES, ask: 'Which theory of the yield curve speaks here?', hints: ['Do lenders care about the length of a loan? Can a higher yield move them?'] }) as Template,
  tfTemplate({ id: 'V21.tf-clean-and-dirty-price', conceptId: 'c6', difficulty: 'medium', facts: BUILT, hints: ['Think of the day on which a coupon is paid.'] }) as Template,
  sceneTemplate({ id: 'V21.advice-on-bonds', conceptId: 'c4', difficulty: 'complex', scenes: ADVICE, hints: ['Which payments will this holder really get, and at which rate can they be placed?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
