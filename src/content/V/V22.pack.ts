/**
 * V22 Duration, convexity and convertible bonds: the topic pack. Macaulay and modified duration, convexity, what makes a
 * duration long, portfolios and horizons, convertible bonds with their premiums and floor, conversion, and warrants.
 */
import { pvFactors } from '@/engine/finance/investment';
import { bondFlows, bondPrice } from '@/engine/investment/bonds';
import { conversionRatio, paybackYears, premiumOver } from '@/engine/investment/convertibles';
import { changeOf } from '@/engine/investment/duration';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { bendPicture, convertiblePicture } from './V22.drawing';

const T = 'V22';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Macaulay duration', oneLiner: 'The average wait for the money, with each payment weighted by its worth of today.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Modified duration and the price', oneLiner: 'Divide by 1 + yield, and you know how strongly the price reacts.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Convexity', oneLiner: 'The price follows a curve and not a line. The bend works for the holder.', links: ['c2'] },
  { id: 'c4', title: 'What makes a duration long or short', oneLiner: 'Late money makes it long. High coupons and high yields make it short.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Portfolios and a fixed horizon', oneLiner: 'Set the average duration to the day of payment, and renew the match as time goes by.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Convertible bonds: worth and premiums', oneLiner: 'Shares or plain bond: the larger worth is the floor, and buyers pay more than that.', links: ['c7', 'c8'] },
  { id: 'c7', title: 'When conversion pays', oneLiner: 'Break-even period, a call that forces the choice, and shelter from a fall.', links: ['c6'] },
  { id: 'c8', title: 'Warrants', oneLiner: 'A right to buy new shares for cash, which can live apart from the bond.', links: ['c6'] },
];

// ---------------------------------------------------------------- the worked examples

const FACTORS = pvFactors(10, 4, 3);
const FLOWS = bondFlows(90, 1000, 4);
export const VALUES = FLOWS.map((x, i) => x * (FACTORS[i] as number));
const total = (f: (i: number) => number) => VALUES.reduce((s, v, i) => s + v * f(i), 0);
export const PRICE = total(() => 1);
export const WEIGHTED = total((i) => i + 1);
export const DURATION = WEIGHTED / PRICE;
export const MODIFIED = DURATION / 1.1;
export const CONVEXITY = total((i) => (i + 1) * (i + 2)) / PRICE / 1.21;
export const BY_LINE = changeOf(MODIFIED, 2);
export const BY_BOTH = changeOf(MODIFIED, 2, CONVEXITY);
export const TRUTH = (bondPrice(90, 1000, 12, 4) / bondPrice(90, 1000, 10, 4) - 1) * 100;

export const RATIO = conversionRatio(1000, 125);
const SHARE = 110;
export const AS_SHARES = RATIO * SHARE;
export const PLAIN = bondPrice(60, 1000, 10, 5, 3);
const COST = 1000;
export const OVER = [premiumOver(COST, AS_SHARES), premiumOver(COST, PLAIN)];
export const BREAK_EVEN = paybackYears({ price: COST, ratio: RATIO, coupon: 60 }, { price: SHARE, dividend: 2.5 });
export const FORCE = [1050 / RATIO, (1050 * 1.2) / RATIO];
const n2 = (x: number | undefined, dp = 2) => toDecimals(Math.abs(x ?? 0), dp);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A plain bond has a modified duration of 6 and a convexity of 50. Its yield falls at once by 2 percentage points. By how much does its price rise, if both figures are used?',
    hints: ['Duration: 6 × 2%. Convexity: ½ × 50 × 0.02².'],
    working: '6 × 0.02 = 0.12. ½ × 50 × 0.0004 = 0.01. Together 0.13.',
    explanation: 'About 13%. The part from convexity is added, whether the yield falls or rises. If it had risen by 2 points, the price would have fallen by about 11%.',
    choices: [
      ['By about 12%', 'Left convexity out.', 'For a move of 2 points the bend adds about 1%.'],
      ['By about 11%', 'Took the part from convexity off.', 'It works for the holder in both directions. A fall of the yield gives a larger gain than the line says.', 'key'],
      'By about 13%',
      ['By about 14%', 'Forgot the ½.', '½ × 50 × 0.0004 = 0.01, and not 0.02.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: `Sunderpur Cycles calls its convertible bonds at ₹ 1,050. Each can still be changed into 8 shares, and the share stands at ₹ 128. What will the holders do, and what does this mean for the company?`,
    hints: ['What are 8 shares worth?'],
    working: '8 × 128 = 1,024, which is less than 1,050.',
    explanation: 'The holders take the cash. A call forces a conversion only if the shares are worth more than the call price, here from ₹ 131.25 on.',
    choices: [
      ['They take the shares, as the share stands above the conversion price of ₹ 125', 'Compared the share with the conversion price.', 'The other choice is ₹ 1,050 in cash. This is what the shares have to beat.', 'key'],
      'They take the cash, so the company must find ₹ 1,050 for each bond',
      ['They keep the bond, so the company goes on paying the coupon', 'Overlooked that the call ends the bond.', 'After the call date there is no more interest.'],
      ['They take the shares, so the company pays nothing', 'Expected a forced conversion.', 'The shares are worth only ₹ 1,024.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**How long is a bond, really?**',
      'Two bonds run for ten years. One pays a coupon of 12%, the other pays nothing until the end. The holder of the first one has much of the money back early. So the life of a bond says little about the wait.',
      '',
      '**Macaulay duration** is the average time until the payments. Each payment is weighted by its **present value**, and not by its size.',
      '',
      '**What makes it long or short?**',
      '- **No coupon:** the duration is as long as the life. **With coupons** it is shorter.',
      '- **Higher coupon rate:** shorter, as more money comes early.',
      '- **Higher yield:** shorter for a coupon bond, as late payments lose most of their weight.',
      '- **Longer life:** mostly longer, but by less and less. A bond at its face value, just after a coupon, has a duration of (1 + yield) × annuity factor. For a bond that is never repaid, this comes to (1 + yield) ÷ yield: 11 years at 10%. A long bond that sells far below face value can even have a slightly shorter duration than one with fewer years.',
      '- **Repayment in parts, floating coupons, a right to call:** all three make the reaction of the price weaker than the life suggests.',
      '',
      'You met the price of a bond in the topic “Bond prices and yields”. Now we ask how strongly this price moves.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: how far will the price fall?',
    md: [
      'A bond of Ranikhet Woollens pays 9% a year on ₹ 1,000 and is repaid in four years. Its yield is 10%. What happens if the yield jumps to 12%?',
      '',
      `**Duration:** ${WEIGHTED.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ÷ ${n2(PRICE)} = **${n2(DURATION)} years**.`,
      `**Modified duration:** ${n2(DURATION, 3)} ÷ 1.10 = **${n2(MODIFIED)}**. If the yield moves by one point, the price moves by about ${n2(MODIFIED)}%, the other way.`,
      `**By duration alone:** −${n2(MODIFIED, 3)} × 2% = **−${n2(BY_LINE)}%**.`,
      `**Convexity:** (2 × ${n2(VALUES[0])} + 6 × ${n2(VALUES[1])} + 12 × ${n2(VALUES[2])} + 20 × ${n2(VALUES[3])}) ÷ ${n2(PRICE)} ÷ 1.10² = **${n2(CONVEXITY, 1)}**. The weights are 1 × 2, 2 × 3, 3 × 4 and 4 × 5.`,
      `**With convexity:** −${n2(BY_LINE)}% + ½ × ${n2(CONVEXITY, 1)} × 0.02² = −${n2(BY_LINE)}% + ${n2(BY_BOTH - BY_LINE)}% = **−${n2(BY_BOTH)}%**.`,
      `**The truth:** a new sum at 12% gives a fall of ${n2(TRUTH)}%. Duration alone was too gloomy. With convexity the gap has nearly gone.`,
    ].join('\n'),
    table: {
      caption: 'Payments at a yield of 10%',
      head: ['Year', 'Payment (₹)', 'Factor', 'Present value (₹)', 'Year × present value'],
      rows: [
        ...VALUES.map((v, i) => [String(i + 1), (FLOWS[i] as number).toLocaleString('en-IN'), toDecimals(FACTORS[i] as number, 3), n2(v), (Math.round(v * (i + 1) * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })]),
        ['**Total**', '1,360', '—', `**${n2(PRICE)}**`, `**${WEIGHTED.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}**`],
      ],
    },
  },
  { type: 'diagram', svg: bendPicture(), alt: 'Price of a bond with a coupon rate of 8% and twenty years to run, against its yield. The true price is a curve that gets flatter as the yield rises. A straight line touches it at 8% and ₹ 1,000. On both sides the curve lies above the line.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**A payment on a fixed day**',
      'A firm that owes a sum in five years runs two risks. If yields rise, its bonds lose worth. If yields fall, coupons are placed at lower rates. The two pull in opposite directions, and at one horizon they roughly cancel out: when the **average duration equals the time until the payment**.',
      '- **Duration of a portfolio:** the average of its bonds, weighted by **market value**.',
      '- **Part for the longer bond:** (horizon − shorter duration) ÷ (longer − shorter duration).',
      '- **Rebalancing:** after a year the horizon is a year nearer, but the durations of coupon bonds have shrunk by less. So some money moves from long to short bonds. The same is needed after a large move of yields.',
      '- **Limits:** the match works for a move that is **the same for all yields**, and not too large. It does not help if an issuer fails to pay.',
      '',
      '**From bonds to shares**',
      'A **convertible bond** can be given up for a fixed number of shares of its issuer. So it has two worths at once: as **shares**, and as a **plain bond** (the straight value). The holder may choose, so its price should not fall below the larger one. A buyer pays more than this floor, since the choice can still turn out better.',
      '',
      'A **warrant** is a right to **buy new shares for cash** at a set price until a set day. It often comes with a bond, but can be sold apart from it. The bond goes on when the warrant is used.',
      '- **Worth if used now:** (share price − exercise price) × shares for one warrant, and never less than nil. What the market pays beyond this is the premium for the time that is left.',
      '- **Gearing:** a warrant costs far less than the share, so its price moves far more in per cent, up and down.',
      '- **Dilution:** new shares come in below the market price. New price = (old shares × price + new shares × exercise price) ÷ all shares.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does a match by duration work?**',
      'Think of a firm that holds a bond of six years for a payment in five. Yields rise on the first day. The bond falls in price at once. But from now on, each coupon earns more, and the bond climbs back towards face value at a faster pace. After some time the loss has been made good. **That time is the duration.**',
      '',
      'Before that day a rise of yields hurts, after it a rise helps. On the day itself it makes hardly any difference. The same holds for a fall of yields, with the signs turned round.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a bond that can become shares',
    md: [
      `Sunderpur Cycles has a 6% convertible bond with a face value of ₹ 1,000 and five years to run. The conversion price is ₹ 125. The bond costs ₹ 1,000, and the share stands at ₹ ${SHARE} with a dividend of ₹ 2.50. Plain bonds of this quality yield 10%, with factors of 3.791 and 0.621.`,
      '',
      `**Conversion ratio:** 1,000 ÷ 125 = **${RATIO} shares**.`,
      `**As shares:** ${RATIO} × ${SHARE} = **₹ ${AS_SHARES}**. The bond costs ₹ 120 more, a conversion premium of ${n2(OVER[0], 1)}%.`,
      `**As a plain bond:** 60 × 3.791 + 621 = **₹ ${n2(PLAIN)}**. The premium over this is ${n2(OVER[1], 1)}%. If the shares collapse, a buyer loses at most about ₹ 152 of ₹ 1,000, as long as yields and the standing of the issuer do not change.`,
      `**Break-even period:** the bond brings ₹ 60 a year, its shares would bring ${RATIO} × 2.50 = ₹ 20. So ₹ 120 ÷ ₹ 40 = **${n2(BREAK_EVEN, 0)} years**.`,
      `**Forced conversion:** the company may call at ₹ 1,050. Holders choose shares once a share is worth more than 1,050 ÷ ${RATIO} = ₹ ${n2(FORCE[0])}. To be safe, the company may wait until the shares are worth 20% more than the call price, at ₹ ${n2(FORCE[1])}.`,
    ].join('\n'),
  },
  { type: 'diagram', svg: convertiblePicture(), alt: 'Worth of one convertible bond against the price of the share. The worth as a plain bond is a level line. The worth as shares is a rising line from nil. The market price is a curve above both. It comes close to the plain bond when the share is low, and close to the shares when the share is high. The gap to the larger worth is widest where the two lines meet.' },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Macaulay duration', 'Sum of (year × present value) ÷ price: the average wait, weighted by present value.', '3,411 ÷ 968 = 3.52 years.', 'Weighting by the payments themselves.'),
  card('c1', 'Duration at face value', '(1 + yield) × annuity factor, for a bond sold and repaid at face value.', '8 years at 9%: 1.09 × 5.535 = 6.03 years.', 'Using it for a bond that sells above or below face value.'),
  card('c1', 'Duration of a perpetual bond', '(1 + yield) ÷ yield.', 'At 10%: 1.10 ÷ 0.10 = 11 years.', 'Saying that it has no limit.'),
  card('c2', 'Modified duration', 'Duration ÷ (1 + yield for one period of compounding).', '3.52 ÷ 1.10 = 3.20.', 'Dividing by 1 + the yearly yield when it is compounded half-yearly.'),
  card('c2', 'Price change by duration', '− modified duration × move of the yield.', '3.2 × 0.5 points = 1.6%, the other way.', 'Forgetting that price and yield move in opposite ways.'),
  card('c2', 'Effective duration', '(price at lower yield − price at higher yield) ÷ (2 × price × move). It works for bonds that may be called.', '(825 − 767) ÷ (2 × 796 × 0.005) = 7.3.', 'Forgetting the 2.'),
  card('c3', 'Convexity', 'Sum of t(t + 1) × present value ÷ (price × (1 + yield)²).', 'Weights 2, 6, 12, 20 for years 1 to 4.', 'Using t² as the weight.'),
  card('c3', 'From half-years to years', 'Worked out with half-years as periods, a duration is divided by 2 and a convexity by 4.', '7.0 and 60 in half-years: 3.5 years and 15.', 'Dividing the convexity by 2 only. It is measured in years squared.'),
  card('c3', 'Change with convexity', '− modified duration × move + ½ × convexity × move².', '−12% + 1% = −11%.', 'Taking the second part off when the yield falls.'),
  card('c3', 'Negative convexity', 'A callable bond at low yields: its price is held near the call price, so it gains less than it would lose.', 'Call price of ₹ 1,030.', 'Expecting convexity to help every holder.'),
  card('c4', 'What shortens a duration', 'Higher coupon, higher yield, repayment in parts, a coupon that floats.', '12% coupon against 5%, same life.', 'Judging by the life alone.'),
  card('c4', 'Zero coupon bond', 'Its duration is as long as its life. It moves most of all bonds with the same life and yield.', 'Ten years: duration of ten years.', 'Thinking that no coupon means no risk.'),
  card('c5', 'Duration of a portfolio', 'Average of the durations, weighted by market value.', '40% at 3 years and 60% at 8: 6 years.', 'Weighting by face value or by number.'),
  card('c5', 'Matching a horizon', 'Average duration = time until the payment.', 'Part of the long bond: (5 − 3) ÷ (8 − 3) = 40%.', 'Matching the life of the bonds instead.'),
  card('c5', 'Rebalancing', 'Coupon bonds lose less than a year of duration in a year. Move money into shorter bonds.', 'Horizon 4 years, duration 4.4: shorten.', 'Leaving the match alone because yields did not move.'),
  card('c6', 'Conversion ratio and price', 'Shares for one bond = face value ÷ conversion price.', '1,000 ÷ 125 = 8 shares.', 'Dividing the market price of the bond.'),
  card('c6', 'Floor of a convertible', 'The larger of its worth as shares and its worth as a plain bond.', '880 and 848: floor ₹ 880.', 'Taking the smaller one, or the face value.'),
  card('c6', 'Premium over the plain bond', '(Price − straight value) ÷ straight value. It shows how deep a fall could be.', '(1,000 − 848) ÷ 848 = 17.9%.', 'Taking the floor for fixed. It sinks if yields rise.'),
  card('c7', 'Break-even period', 'Extra price ÷ extra yearly income, for the same shares.', '120 ÷ (60 − 20) = 3 years.', 'Leaving out the dividends given up.'),
  card('c7', 'Forced conversion', 'The issuer calls while the shares are worth more than the call price. Holders then choose the shares.', 'Call 1,050, 8 shares: above ₹ 131.25.', 'Comparing the share with the conversion price.'),
  card('c8', 'Warrant and convertible', 'A warrant brings cash for new shares, and the bond goes on. A conversion brings no cash and ends the bond.', 'Second stage of a plant: warrants fit.', 'Treating both as the same.'),
  card('c8', 'Worth of a warrant if used', '(Share − exercise price) × shares for one warrant, at least nil.', '(130 − 100) × 2 = ₹ 60.', 'Taking this for its market price.'),
  card('c8', 'Dilution by warrants', '(Old shares × price + new shares × exercise price) ÷ all shares.', '(1,000 × 150 + 250 × 100) ÷ 1,250 = ₹ 140.', 'Leaving out the cash that comes in.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A fund has ₹ 1 crore for one of two bonds of equal quality. Bond A costs ₹ 1,050 and has a modified duration of 4.2. Bond B costs ₹ 620 and has a modified duration of 8.4. The fund expects yields to fall by half a point at once. How much more would B bring than A, if it is right? Leave convexity out.',
    hints: ['Work with the whole sum and not with one bond.'],
    working: 'A: 4.2 × 0.5% = 2.1% of ₹ 1 crore = ₹ 2,10,000. B: 8.4 × 0.5% = 4.2% = ₹ 4,20,000.',
    explanation: '₹ 2,10,000. The price of one bond does not matter, as the same money is invested. If yields rise by half a point instead, B loses ₹ 2,10,000 more.',
    choices: [
      ['₹ 4,20,000', 'Gave the gain on B.', 'A would gain ₹ 2,10,000 as well.'],
      '₹ 2,10,000',
      ['Less than A, as its lower price rises by fewer rupees', 'Compared single bonds.', 'For ₹ 1 crore the fund gets far more bonds of kind B.', 'key'],
      ['Nothing, as both yields fall by half a point', 'Took the move of the yield for the move of the price.', 'The price moves by the modified duration times the move.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A trust owes a sum in four years. It has put 80% of its money into zero coupon bonds of three years and 20% into zero coupon bonds of eight years, all at a yield of 8%. A year passes, and yields do not move. What must be done to keep the match?',
    hints: ['How long are the durations now, and how far off is the payment?', 'Have the parts of 80% and 20% changed?'],
    working: 'At first 0.8 × 3 + 0.2 × 8 = 4. Now 0.8 × 2 + 0.2 × 7 = 3, and three years are left. Both parts have grown by 8%.',
    explanation: 'Nothing. A bond without coupons loses a full year of duration in a year, just as the horizon does. The usual shift into short bonds is needed for coupon bonds, whose durations shrink more slowly, or after a move of the yields.',
    choices: [
      ['Move money from the long to the short bonds, as the payment is nearer', 'Applied the rule for coupon bonds.', 'These bonds have no coupons, so their durations fell by a full year.', 'key'],
      ['Move money from the short to the long bonds, as the short ones end soon', 'Looked at the life of one part.', 'The average duration is what counts, and it is 3 years.'],
      'Nothing, as the average duration has fallen to three years as well',
      ['Put all money into bonds of three years', 'Found another match, but one that is not needed.', 'It would do as well, but the present bonds match already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A convertible bond costs ₹ 1,120 and can be changed into 20 shares at ₹ 48 each. As a plain bond it is worth ₹ 900. A buyer fears a slump of the share but trusts the issuer to pay. Which figure tells how much could be lost, if yields stay as they are?',
    hints: ['What is left when the right to shares is worth nothing?'],
    working: '1,120 − 900 = 220. 220 ÷ 1,120 = 19.6%. The shares are worth 20 × 48 = 960.',
    explanation: 'About 20% of the price. The floor for a slump is the worth as a plain bond. The worth as shares would sink with the share.',
    choices: [
      ['About 14%, down to the ₹ 960 of the shares', 'Took the shares for the floor.', 'In a slump the shares lose their worth. What stays is the plain bond.', 'key'],
      ['About 11%, down to the face value of ₹ 1,000', 'Took the face value for the floor.', 'It is paid only at the end. Today a plain bond is worth ₹ 900.'],
      ['Nothing, as a bond is repaid in full', 'Looked at the last day only.', 'Until then the price can fall, and the coupon is lower than on plain bonds.'],
      'About 20%, down to the ₹ 900 of the plain bond',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Iqbal wants shares of a company and buys its convertible bond for ₹ 1,200 instead. It pays ₹ 80 a year and can be changed into 20 shares, which cost ₹ 52 each and pay a dividend of ₹ 2. After two and a half years the company forces a conversion. How much of the premium has not been earned back by then? Leave interest on the income out.',
    hints: ['Premium for the bond, and extra income for one year.'],
    working: 'Premium: 1,200 − 20 × 52 = 160. Extra income: 80 − 20 × 2 = 40 a year, or 100 in two and a half years. 160 − 100 = 60.',
    explanation: '₹ 60 for each bond. The break-even period is four years, but the call came earlier. In return Iqbal was sheltered from a fall all that time.',
    choices: [
      ['Nothing, as the coupons of ₹ 200 exceed the premium', 'Left out the dividends that were given up.', 'The shares would have brought ₹ 100 in this time.', 'key'],
      '₹ 60',
      ['₹ 160', 'Left out the higher income.', 'The bond has brought ₹ 40 more each year.'],
      ['₹ 110', 'Counted the extra income of one share.', 'The figures are for one bond, which stands for 20 shares.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A company issues bonds with a face value of ₹ 1,000 at face value. Each comes with five warrants that can be sold apart. Without them, the bond would be worth ₹ 890, as its coupon is low. What does a buyer pay for one warrant?',
    hints: ['Split the price of the packet into its parts.'],
    working: '(1,000 − 890) ÷ 5 = 22.',
    explanation: '₹ 22. The warrants look like a gift, but the low coupon pays for them.',
    choices: [
      ['Nothing, as the bond is sold at its face value', 'Took the warrants for a gift.', 'Without them the bond would be worth ₹ 890 only.', 'key'],
      ['₹ 110', 'Gave the price of all five.', 'Divide by five.'],
      ['₹ 200', 'Split the price of the whole packet.', 'Most of it is paid for the bond.'],
      '₹ 22',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: how strongly a price reacts'),
  cardsLevel(T, 2, 'Cards: duration, convexity, conversion'),
  questionLevel(T, 3, 'recognition', 'Terms, durations and rights to shares', 10, 0.8, { templateIds: ['V22.match-terms-of-duration-and-conversion', 'V22.true-of-long-and-short-durations', 'V22.which-right-to-shares', 'V22.order-of-four-durations'] }),
  questionLevel(T, 4, 'practice', 'First sums on waits and premiums', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'From duration to price', 8, 0.7, { templateIds: ['V22.duration-of-a-bond-at-face-value', 'V22.loss-of-a-holding-with-half-yearly-yields', 'V22.move-of-the-yield-behind-a-new-price', 'V22.price-change-with-convexity'], handwrittenIds: hwIds(T, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Curves and portfolios', 10, 0.7, { templateIds: ['V22.three-statements-on-convexity', 'V22.tf-the-bend-of-the-price-curve', 'V22.price-change-with-convexity', 'V22.duration-of-a-portfolio', 'V22.order-of-four-durations'] }),
  questionLevel(T, 7, 'medium', 'Convertibles and warrants', 10, 0.7, { templateIds: ['V22.least-worth-of-a-convertible', 'V22.fall-down-to-the-worth-as-a-plain-bond', 'V22.years-until-the-premium-is-earned-back', 'V22.share-price-for-a-forced-conversion', 'V22.what-a-holder-does-when-the-bond-is-called', 'V22.return-on-warrants-at-the-end'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Macaulay duration', definition: 'The average time until the payments of a bond, weighted by their present values.' },
  { term: 'Modified duration', definition: 'Macaulay duration divided by 1 + yield for one compounding period. It gives the change of the price in per cent for one percentage point of yield.' },
  { term: 'Effective duration', definition: 'The reaction of the price to the yield, measured from prices at a lower and at a higher yield.' },
  { term: 'Convexity', definition: 'A measure of the bend in the curve of price against yield.' },
  { term: 'Immunisation', definition: 'Protecting a payment on a fixed day against moves of the yield, by setting the duration of the bonds equal to the time left.' },
  { term: 'Rebalancing', definition: 'Moving money between bonds so that the duration fits the horizon again.' },
  { term: 'Conversion ratio', definition: 'The number of shares for which one convertible bond can be exchanged.' },
  { term: 'Conversion price', definition: 'The face value of a convertible bond divided by its conversion ratio.' },
  { term: 'Conversion value', definition: 'The market worth of the shares for which one convertible bond can be exchanged.' },
  { term: 'Straight value', definition: 'The worth of a convertible bond without its right to shares.' },
  { term: 'Conversion premium', definition: 'The amount by which the price of a convertible bond exceeds its conversion value.' },
  { term: 'Break-even period', definition: 'The time in which the higher income of a convertible bond pays for its conversion premium.' },
  { term: 'Forced conversion', definition: 'A call by the issuer at a time when the shares are worth more than the call price.' },
  { term: 'Warrant', definition: 'A right to buy new shares of a company at a set price until a set day.' },
  { term: 'Dilution', definition: 'The fall in the worth of each share when new shares are issued below the market price.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M6',
    unitTitle: 'Equity and bond valuation and evaluation of performance',
    title: 'Duration, convexity and convertible bonds',
    summary: 'Macaulay and modified duration; how far a price moves, by duration and with convexity; what makes a duration long or short; the duration of a portfolio, matching a horizon and rebalancing; convertible bonds with their worth as shares and as a plain bond, premiums, break-even period and forced conversion; and warrants.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
