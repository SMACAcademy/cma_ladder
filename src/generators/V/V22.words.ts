/** V22 word templates: terms, what makes a duration long, convexity, kinds of rights to shares, and advice on horizons and convertibles. */
import type { Template } from '../api';
import { HORIZON, SHARES } from './V22.scenes';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './V22.shared';

const TERMS: [string, string][] = [
  ['Macaulay duration', 'Average time until the payments, weighted by their present values'],
  ['Modified duration', 'Per cent by which the price moves for one point of yield'],
  ['Effective duration', 'Price reaction measured from prices at a lower and a higher yield'],
  ['Convexity', 'Measure of how far the curve of price against yield bends'],
  ['Duration matching', 'Choosing bonds so that their average duration equals the horizon'],
  ['Rebalancing', 'Moving money between bonds after durations have drifted'],
  ['Conversion ratio', 'Number of shares that one bond can be changed into'],
  ['Conversion value', 'Worth of the shares that one bond can be changed into'],
  ['Straight value', 'Worth of a convertible without its right to shares'],
  ['Break-even period', 'Years until higher income has paid for the conversion premium'],
  ['Forced conversion', 'A call at a time when shares are worth more than the call price'],
  ['Dilution', 'Fall of the share price when new shares are issued below it'],
];

const LONG: Fact[] = [
  fact('The duration of a zero coupon bond is as long as its life.', 'The duration of a zero coupon bond is half as long as its life.', 'It makes one payment only, on the last day.'),
  fact('With life and yield unchanged, a higher coupon rate makes the duration shorter.', 'With life and yield unchanged, a higher coupon rate makes the duration longer.', 'More of the money comes early.'),
  fact('With life and coupon unchanged, a higher yield makes the duration of a coupon bond shorter.', 'With life and coupon unchanged, a higher yield makes the duration of a coupon bond longer.', 'A higher rate takes most from the late payments, so the early ones gain weight.'),
  fact('The duration of a perpetual bond is limited: at a yield of 10% it is 11 years.', 'The duration of a perpetual bond has no limit, as it is never repaid.', 'It is (1 + yield) ÷ yield. Very late coupons have next to no present value.'),
  fact('The duration of a coupon bond is shorter than its life.', 'The duration of a coupon bond is longer than its life.', 'Some of the money comes before the last day.'),
  fact('A bond repaid in yearly parts has a shorter duration than one repaid in one sum, if life, coupon rate and yield are the same.', 'A bond repaid in yearly parts has a longer duration than one repaid in one sum, if life, coupon rate and yield are the same.', 'The parts bring money back early.'),
  fact('On the day of a coupon payment, the duration of a bond jumps up a little.', 'On the day of a coupon payment, the duration of a bond jumps down a little.', 'A payment with no wait at all drops out of the average.'),
  fact('A floating rate bond has a short duration, even if it runs for many years.', 'A floating rate bond has a duration close to its life, as it is repaid at the end.', 'Its coupon is set anew at the market rate, so its price returns to face value on each such date.'),
  fact('For a coupon bond at face value, duration grows with life, but more and more slowly.', 'For a coupon bond at face value, duration grows by one year for each further year of life.', 'Payments that are very far away have a small weight.'),
  fact('Between two coupons, the duration falls day by day with the time.', 'Between two coupons, the duration stays the same.', 'All payments come nearer by the same time.'),
  fact('The modified duration is smaller than the Macaulay duration if the yield is above nil.', 'The modified duration is larger than the Macaulay duration if the yield is above nil.', 'It is the Macaulay duration divided by 1 + yield for one period.'),
  fact('A bond that can be called reacts less to a fall of the yield than its life suggests.', 'A bond that can be called reacts more to a fall of the yield than its life suggests.', 'The call price holds the market price down.'),
];

const BEND: Fact[] = [
  fact('Duration alone overstates the fall of a plain bond when the yield rises.', 'Duration alone understates the fall of a plain bond when the yield rises.', 'The true curve lies above the straight line that duration draws.'),
  fact('Duration alone understates the gain of a plain bond when the yield falls.', 'Duration alone overstates the gain of a plain bond when the yield falls.', 'The true curve lies above the straight line on this side too.'),
  fact('For small moves of the yield, duration alone comes close to the true change.', 'For small moves of the yield, duration alone is far from the true change.', 'The part from convexity grows with the square of the move, so it is tiny for a small one.'),
  fact('Of two bonds with the same price, yield and duration, the one with more convexity does better after a large move in either direction.', 'Of two bonds with the same price, yield and duration, the one with more convexity does better only if the yield falls.', 'Its curve lies above that of the other one on both sides.'),
  fact('With the same duration, payments spread widely over time give more convexity than one single payment.', 'With the same duration, one single payment gives more convexity than payments spread widely over time.', 'Convexity weighs distant payments more than in proportion.'),
  fact('A callable bond can have negative convexity at low yields.', 'A callable bond has more convexity than a plain bond at low yields.', 'Its price is held near the call price, so it gains less than it would lose.'),
  fact('For a plain bond, the part of the price change that comes from convexity is above nil for a rise and for a fall of the yield.', 'For a plain bond, the part of the price change that comes from convexity is below nil for a rise of the yield.', 'It depends on the square of the move.'),
  fact('If the move of the yield doubles, the part of the price change from convexity becomes four times as large.', 'If the move of the yield doubles, the part of the price change from convexity doubles as well.', 'The move enters as a square.'),
  fact('Long bonds have far more convexity than short ones with the same coupon rate.', 'Long bonds have far less convexity than short ones with the same coupon rate.', 'The weight of a payment grows almost with the square of its time.'),
  fact('Buyers may accept a slightly lower yield for a bond with more convexity.', 'Buyers ask for a higher yield if a bond has more convexity.', 'It does better after a large move in either direction, and this has a price.'),
  fact('Modified duration is the slope of the price curve at the yield of today, in per cent of the price.', 'Modified duration is the bend of the price curve at the yield of today, in per cent of the price.', 'Convexity measures the bend. Modified duration tells how steep the curve is.'),
  fact('Duration changes when the yield moves, so a match of durations has to be checked again.', 'Duration stays the same when the yield moves, so a match of durations lasts to the end.', 'The slope of a curve is different at each point.'),
];

type R = 'conv' | 'warrant' | 'exch' | 'plain';
const RIGHTS: Record<R, Category> = {
  conv: { label: 'Convertible bond: the bond itself is given up for shares of the issuer', means: 'This fits only a bond that ends when its holder takes shares of the issuer.', chosen: 'Took it for a bond that is given up for shares of the issuer.' },
  warrant: { label: 'Bond with a warrant: shares can be bought for cash, and the bond goes on', means: 'This fits only a bond with a separate right to buy shares for money.', chosen: 'Took it for a bond with a right to buy shares for money.' },
  exch: { label: 'Exchangeable bond: the bond is given up for shares of another company', means: 'This fits only if the shares belong to a company other than the issuer.', chosen: 'Took it for a right to shares of another company.' },
  plain: { label: 'Callable bond without any right to shares', means: 'This fits only a bond whose issuer may repay it early, with no shares in the matter.', chosen: 'Took it for a bond without a right to shares.' },
};
const CASES: Item<R>[] = [
  item('The holder hands in one bond and gets 20 shares of the company that issued it. Interest ends on that day.', 'conv', 'exch', 'The bond is used up, and the shares are those of the issuer.'),
  item('When holders use their right, the debt of the company shrinks and its share capital grows, but no cash comes in.', 'conv', 'warrant', 'Debt turns into shares without any payment.'),
  item('The bond pays only 5%, and its price rises whenever the shares of its issuer rise. To get the shares, its holder must give the bond up.', 'conv', 'warrant', 'One paper holds both the loan and the way to shares of the issuer.'),
  item('The company calls its bonds. Within a month, nearly all holders choose 8 of its own shares for each bond instead of cash.', 'conv', 'plain', 'The choice between cash and shares of the issuer marks a forced conversion.'),
  item('With each bond comes a slip that can be cut off and sold. It lets its owner buy two shares at ₹ 150 each until next March.', 'warrant', 'conv', 'The slip lives apart from the bond, and shares cost money.'),
  item('When holders use their right, cash flows into the company, and it goes on paying interest on the loan.', 'warrant', 'conv', 'New shares are paid for, and the bond stays.'),
  item('An investor keeps the bond to its end for the interest, but has sold the right to shares on the first day.', 'warrant', 'conv', 'Right and bond can be parted.'),
  item('A young firm pays a lower rate on its loan. In return the lender may subscribe for 5,000 new shares at ₹ 60 within four years, and is still repaid in full.', 'warrant', 'exch', 'The lender pays for new shares and gets the loan back as well.'),
  item('A holding company borrows. Lenders may swap each bond for 12 shares of a cement company of which it owns a part.', 'exch', 'conv', 'The issuer gives away shares that it holds in another company.'),
  item('When holders use their right, the issuer makes no new share of its own. It hands over shares from its investments.', 'exch', 'conv', 'The shares come from what the issuer owns, so its own shares are not diluted.'),
  item('A group wants to sell its stake in a bank little by little. It issues bonds that can be changed into shares of the bank.', 'exch', 'conv', 'The shares are those of the bank, and not of the group.'),
  item('The bond of a steel firm follows the share price of a listed shipping line, since holders may take shares of the line instead of cash.', 'exch', 'warrant', 'The bond is given up for shares of another company.'),
  item('Rates have fallen. The company pays back all bonds at ₹ 1,030 and borrows anew. Holders have no choice but to take the cash.', 'plain', 'conv', 'Only the issuer has a right, and only money changes hands.'),
  item('However high the share of the issuer climbs, the price of this bond stays just below the sum at which the issuer may repay it.', 'plain', 'conv', 'No right to shares lifts the price, and a right to repay holds it down.'),
  item('The bond pays half a point more than others. The only special term is that the company may end it after three years.', 'plain', 'warrant', 'The holder is paid for a right that the company has.'),
  item('Holders fear the third year, when the company may send their money back. Nobody has offered them shares.', 'plain', 'conv', 'The issuer may repay early, and shares play no part.'),
];

const words: Template[] = [
  matchTemplate({ id: 'V22.match-terms-of-duration-and-conversion', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with what it stands for.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort the terms first: time, reaction of the price, or shares?'] }) as Template,
  factTemplate({ id: 'V22.true-of-long-and-short-durations', conceptId: 'c4', difficulty: 'easy', about: 'duration', facts: LONG, hints: ['Does the change bring money sooner or later?'] }) as Template,
  statementsTemplate({ id: 'V22.three-statements-on-convexity', conceptId: 'c3', difficulty: 'medium', about: 'duration and convexity', facts: BEND, hints: ['Draw the curve of price against yield, and a straight line that touches it.'] }) as Template,
  tfTemplate({ id: 'V22.tf-the-bend-of-the-price-curve', conceptId: 'c3', difficulty: 'medium', facts: BEND, hints: ['On which side of the straight line does the true curve lie?'] }) as Template,
  classifyTemplate({ id: 'V22.which-right-to-shares', conceptId: 'c8', difficulty: 'easy', cats: RIGHTS, items: CASES, ask: 'Which kind of bond is this?', hints: ['Whose shares are they? Is cash paid for them? What becomes of the bond?'] }) as Template,
  sceneTemplate({ id: 'V22.advice-on-matching-a-horizon', conceptId: 'c5', difficulty: 'complex', scenes: HORIZON, hints: ['Two things happen when yields move: prices change, and coupons earn another rate.'] }) as Template,
  sceneTemplate({ id: 'V22.advice-on-convertibles-and-warrants', conceptId: 'c7', difficulty: 'complex', scenes: SHARES, hints: ['Compare three figures: the worth as shares, the worth as a plain bond, and the price.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
