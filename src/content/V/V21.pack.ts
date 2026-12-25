/**
 * V21 Bond prices and yields: the topic pack. Kinds of bonds, price from a required yield, current yield, yield to
 * maturity and to call, realised yield, price and yield, clean and dirty price, spot and forward rates, the yield curve.
 */
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import { bondPrice, couponsGrown, forwardRate, realisedYield, shortYield } from '@/engine/investment/bonds';
import { toDecimals } from '@/engine/math/round';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { pathPicture, shapesPicture } from './V21.drawing';

const T = 'V21';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Bonds and their kinds', oneLiner: 'A bond is a loan in pieces. Its kinds differ in who has a choice, and when money is paid.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Price from a required yield', oneLiner: 'Coupons times the annuity factor, plus the repayment times the single factor.', links: ['c3', 'c5'] },
  { id: 'c3', title: 'Current yield and yield to maturity', oneLiner: 'One counts the coupon only. The other counts every payment to the end.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Yield to call and realised yield', oneLiner: 'What a holder earns if the bond ends early, is sold, or its coupons earn another rate.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'How price and yield move', oneLiner: 'They move in opposite ways, and every sound bond ends at its repayment value.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Clean and dirty price', oneLiner: 'The quote leaves out the interest built up since the last coupon. The buyer pays it.', links: ['c2', 'c5'] },
  { id: 'c7', title: 'Spot and forward rates', oneLiner: 'Each date has a rate of its own, and two of them hide the rate in between.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'The yield curve and its theories', oneLiner: 'Yields drawn against years to run, and three or four ways to read them.', links: ['c7'] },
];

// ---------------------------------------------------------------- the worked example

const COUPON = 80;
export const PRICE = bondPrice(COUPON, 1000, 10, 5, 3);
export const AT_12 = bondPrice(COUPON, 1000, 12, 5, 3);
export const QUOTE = 890;
export const YIELD = interpolatedRate(10, PRICE - QUOTE, 12, AT_12 - QUOTE);
export const SHORT = shortYield(QUOTE, COUPON, 1000, 5);
export const CURRENT = (COUPON / QUOTE) * 100;
export const FINAL = couponsGrown(COUPON, 6, 5) + 1000;
export const REALISED = realisedYield(QUOTE, FINAL, 5);
export const CALL = [shortYield(1060, COUPON, 1030, 2), shortYield(1060, COUPON, 1000, 5)];
export const FORWARD = forwardRate(7, 1, 8, 2);
const p = (x: number | undefined, dp = 2) => `${toDecimals(x ?? 0, dp)}%`;
const f3 = (x: number) => toDecimals(x, 3);
const n2 = (x: number) => toDecimals(x, 2);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A bond with a coupon rate of 9% has three years left and sells at ₹ 1,000, its repayment value. The market yield stays at 9% for the next year. What will the bond cost in one year, just after the coupon?',
    hints: ['How much must a holder earn in the year, and how much of it does the coupon bring?'],
    working: '1,000 × 1.09 − 90 = 1,000.',
    explanation: 'The coupon brings just the wanted 9%, so the price has nothing to add or to lose, however many years are left.',
    choices: [
      ['₹ 910, as a coupon of ₹ 90 has left the bond', 'Took the coupon off without letting the price grow.', 'During the year the price grows by 9% first, which is just the coupon.', 'key'],
      '₹ 1,000, as the coupon brings the whole yield',
      ['₹ 1,090, as the bond has earned 9% in the year', 'Forgot that the coupon has been paid out.', 'The holder has the ₹ 90 in hand by then.'],
      ['More than ₹ 1,000, as the repayment is a year nearer', 'Looked at the repayment alone.', 'It is worth more, but one coupon less is still to come. The two effects are equal here.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'Spot rates are 7% for one year and 8% for two years. A plain bond of ₹ 1,000 pays a coupon of ₹ 80 a year and is repaid in two years. Which statement on its price is right?',
    hints: ['Discount the first coupon at 7% and the last payment at 8%.'],
    working: '80 ÷ 1.07 + 1,080 ÷ 1.08² = 74.77 + 925.93 = 1,000.69.',
    explanation: 'The first coupon takes the lower rate of 7%, so the price lies a little above face value. The yield to maturity is a little below 8%.',
    choices: [
      ['It is ₹ 1,000, as the coupon rate equals the two-year rate', 'Used the two-year rate for both payments.', 'The first coupon comes in one year and is discounted at 7%.', 'key'],
      ['It is below ₹ 1,000, as rates are expected to rise', 'Looked at the future instead of the rates of today.', 'Today’s spot rates already hold what is expected.'],
      ['It cannot be found without the forward rate', 'Asked for more than is needed.', 'Two spot rates are enough for two payments. The forward rate follows from them.'],
      'It is a little above ₹ 1,000, as the first coupon takes the 7%',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A loan cut into pieces**',
      'A **bond** is a written promise to pay fixed sums on fixed dates. Its **face value** is the sum on which interest is worked out. The **coupon rate** gives this interest, and the **maturity** is the day of repayment, mostly at face value. In India, the bonds of companies are often called debentures.',
      '',
      '**Who has a choice?**',
      '- **Callable:** the issuer may repay early. It will do so when rates have fallen, so the holder wants a higher yield for this right.',
      '- **Puttable:** the holder may ask for early repayment, and will do so when rates have risen. The yield is lower.',
      '- **Convertible:** the holder may swap the bond for shares of the issuer. The next topic treats it.',
      '',
      '**What is paid, and when?**',
      '- **Zero coupon:** one payment at the end. **Perpetual:** coupons for ever and no repayment.',
      '- **Floating rate:** the coupon follows a market rate. **Inflation-indexed:** payments follow a price index.',
      '- **Serial:** parts of the issue fall due on different dates. **Secured** and **subordinated** say who is paid first if the issuer fails.',
      '',
      'You met the time value of money, and the cost of debt from the side of the firm, in Paper 11. Here we stand on the side of the buyer.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a bond of a flour mill',
    md: [
      'Dhansiri Flour Mills has an 8% bond with a face value of ₹ 1,000. Coupons are paid once a year, and it is repaid at face value in five years.',
      '',
      `**Price at a wanted yield of 10%:** 80 × ${f3(annuityFactor(10, 5, 3))} + 1,000 × ${f3(pvFactor(10, 5, 3))} = **₹ ${n2(PRICE)}**. It is below face value, as 8% is less than the market wants.`,
      `**Now the other way round.** The bond is quoted at ₹ ${QUOTE}. The **current yield** is 80 ÷ ${QUOTE} = ${p(CURRENT)}. It leaves out the gain of ₹ 110 at the end.`,
      `**Yield to maturity:** the rate at which all payments are worth ₹ ${QUOTE}. At 10% they are worth ${n2(PRICE)}, which is too much. At 12% they are worth ${n2(AT_12)}, which is too little. So 10% + (${n2(PRICE)} − ${QUOTE}) ÷ (${n2(PRICE)} − ${n2(AT_12)}) × 2% = **${p(YIELD)}**.`,
      `**Short formula:** (80 + 110 ÷ 5) ÷ ((${QUOTE} + 1,000) ÷ 2) = 102 ÷ 945 = ${p(SHORT)}. It comes near, and it is a good first guess for the trial.`,
      `**What the buyer really gets:** if the coupons earn only 6%, there are ₹ ${FINAL.toLocaleString('en-IN', { maximumFractionDigits: 0 })} in hand after five years. This is a **realised yield** of ${p(REALISED)} a year. A buyer who sells before the end gets (coupons + change in price) ÷ price paid, and this may differ widely from the yield to maturity.`,
    ].join('\n'),
    table: {
      caption: 'Factors to three decimal places',
      head: ['Rate', '₹ 1 at the end of each of 5 years', '₹ 1 after 5 years'],
      rows: [10, 12].map((r) => [`${r}%`, f3(annuityFactor(r, 5, 3)), f3(pvFactor(r, 5, 3))]),
    },
  },
  {
    type: 'steps',
    title: 'From a price to its yield',
    steps: [
      { title: 'Compare price and repayment', md: 'A price below the repayment value means a yield above the coupon rate, for a bond repaid at face value. This tells you on which side to try.' },
      { title: 'Get a first guess', md: '(Coupon + yearly share of the gain) ÷ average of price and repayment. Some books weigh the price with 0.6 and the repayment with 0.4 instead of taking the plain average. Use the version that the question names.' },
      { title: 'Value the bond at two rates', md: 'Take one rate on each side of the guess, as close together as the factors allow.' },
      { title: 'Interpolate', md: 'Lower rate + (value at lower rate − price) ÷ (difference of both values) × difference of the rates.' },
      { title: 'Mind the half-years', md: 'With half-yearly coupons, use half the coupon, half the yield and twice the number of periods. Double the result for the quoted yield. The effective yearly rate is a little higher.' },
      { title: 'Change the end for a call', md: `**Yield to call** takes the call price and the years until the call. Suppose the bond rises to ₹ 1,060 and can be called at ₹ 1,030 in two years. By the short formula, its yield to call is ${p(CALL[0], 1)} and its yield to maturity ${p(CALL[1], 1)}. A careful buyer counts on the **lower** one.` },
      { title: 'Take tax off first', md: 'Take the tax off each coupon and off the gain at the end, then find the rate as before. Taking the tax rate off the yield is right only if there is no gain or loss.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does the price fall when the yield rises?**',
      'The coupons are fixed. If new bonds pay 10%, nobody gives ₹ 1,000 for an old one that pays 8%. The buyer must earn the missing 2% in another way, and there is only one: a price below the ₹ 1,000 of the last day.',
      '',
      'The longer the bond runs, the more years have to be made up for, so the price falls further. And the lower the coupon, the more of the money comes late. The fall slows down as the yield goes up: **a fall of the yield by one point adds more to the price than a rise by one point takes away.**',
    ].join('\n'),
  },
  { type: 'diagram', svg: pathPicture(), alt: 'Three bonds of ten years at a yield of 10%. The bond with a coupon rate of 12% starts at ₹ 1,123 and falls to ₹ 1,000. The bond at 8% starts at ₹ 877 and rises to ₹ 1,000. The bond at 10% stays at ₹ 1,000. The steps get larger towards the end.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Clean and dirty price**',
      'A bond pays ₹ 40 every half-year of 180 days. If it is sold 45 days after a coupon, the seller has earned 40 × 45 ÷ 180 = ₹ 10, but the next coupon goes to the buyer. So the buyer pays this **accrued interest** on top of the quoted price.',
      '- **Clean price:** the quote, without accrued interest.',
      '- **Dirty (full) price:** clean price + accrued interest. It is the present value of all payments still to come, and what the buyer pays.',
      '',
      'The dirty price climbs between two coupons and drops when one is paid. The clean price does not jump. How days are counted is a matter of the market, so a question must say it.',
      '',
      '**Spot and forward rates**',
      'A **spot rate** is the yearly rate on a single payment at one date. In strict pricing, each payment of a bond is discounted at the spot rate of its own date. The yield to maturity is only the one rate that sums them up.',
      `Two spot rates hide a **forward rate**. With 7% for one year and 8% for two: 1.08² ÷ 1.07 = ${toDecimals(1 + FORWARD / 100, 4)}, so year 2 alone brings ${p(FORWARD)}. If a bond costs less than its payments sold one by one, a dealer can buy it, sell the parts and keep the gap.`,
      '',
      '**The yield curve** shows the yields of like bonds against their years to run. Four theories read it:',
      '- **Pure expectations:** a long rate is an average of the short rates that are expected. A rising curve says that short rates should go up.',
      '- **Liquidity premium:** the same average and an extra that grows with the years. A rising curve may show nothing but this extra.',
      '- **Market segmentation:** each range of years has its own demand and supply. A rising curve means few buyers or many sellers of long bonds.',
      '- **Preferred habitat:** buyers have a usual range, but leave it for enough extra yield. The extra may lie at either end.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  { type: 'diagram', svg: shapesPicture(), alt: 'Four yield curves that start from the same short rate. One rises and grows flatter, one stays flat, one rises first and then falls below its start, and one falls.' },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Callable bond', 'The issuer may repay early at a set price. It pays for this right by a higher yield.', 'Called at ₹ 1,040 after rates have fallen.', 'Thinking that the right helps the holder.'),
  card('c1', 'Puttable bond', 'The holder may hand it back early at a set price. For this right the holder accepts a lower yield.', 'Handed back after rates have risen.', 'Mixing it up with a call.'),
  card('c1', 'Floating rate bond', 'Its coupon is set anew at a market rate plus a margin. Its price stays near face value.', 'Treasury bill rate + 1.2%.', 'Expecting a large fall of the price when rates rise.'),
  card('c2', 'Price of a bond', 'Coupon × annuity factor + repayment × single factor, both at the required yield.', '80 × 3.791 + 1,000 × 0.621 = 924.28.', 'Discounting at the coupon rate.'),
  card('c2', 'Half-yearly coupons', 'Half the coupon, half the yield, twice the periods.', '8 years at 8%: 16 periods at 4%.', 'Halving the coupon but keeping the years.'),
  card('c2', 'Zero coupon bond', 'Repayment × single factor. The whole return is the gain.', '₹ 1,000 in 5 years at 10%: ₹ 621.', 'Mixing yearly and half-yearly compounding.'),
  card('c2', 'Bond repaid in parts', 'Write down each payment with its date. The coupon falls with the part still owed.', '10% on ₹ 1,000, half repaid after year 4: ₹ 100 a year, then ₹ 50 in year 5.', 'Paying the last coupon on the whole face value.'),
  card('c2', 'Perpetual bond', 'Yearly coupon ÷ required yield, one year before the first coupon.', '80 ÷ 0.10 = ₹ 800.', 'Dividing by the coupon rate.'),
  card('c3', 'Current yield', 'Yearly coupon ÷ price. No gain or loss at the end is counted.', '80 ÷ 890 = 8.99%.', 'Taking it for the full return.'),
  card('c3', 'Yield to maturity', 'The one rate at which all promised payments are worth the price.', 'The internal rate of return of the bond.', 'Taking it for a sure or an expected return.'),
  card('c3', 'Short formula for the yield', '(Coupon + gain ÷ years) ÷ average of price and repayment.', '(80 + 22) ÷ 945 = 10.79%.', 'Forgetting that a loss is taken off.'),
  card('c3', 'Yield after tax', 'Take tax off each coupon and off the gain, then find the rate.', 'Coupon 90 at 30%: 63 is left.', 'Taxing the whole repayment.'),
  card('c4', 'Yield to call', 'The yield with the call price at the end and the years until the call.', 'Dear bonds: often below the yield to maturity.', 'Using the face value as the call price.'),
  card('c4', 'Realised compound yield', '(Final sum with interest on coupons ÷ price)^(1 ÷ n) − 1.', '(1,451 ÷ 890)^(1 ÷ 5) − 1 = 10.27%.', 'Taking the yield to maturity for granted.'),
  card('c5', 'Premium and discount', 'For a bond repaid at face value: coupon rate above yield, price above face value; coupon rate below yield, price below.', '12% coupon, 10% yield: above ₹ 1,000.', 'Thinking that a low price means a bargain.'),
  card('c5', 'Path to maturity', 'At a steady yield, next price = price × (1 + yield) − coupon.', '877 × 1.10 − 80 = 885.', 'Expecting equal steps each year.'),
  card('c5', 'What moves most', 'Long life, low coupon and a low starting yield make a price react more, in per cent.', 'A zero coupon bond of 15 years.', 'Judging by the size of the coupon in rupees.'),
  card('c6', 'Accrued interest', 'Coupon of the period × days since the last coupon ÷ days in the period.', '40 × 45 ÷ 180 = ₹ 10.', 'Working it out on the price.'),
  card('c6', 'Dirty price', 'Clean price + accrued interest. This is what the buyer pays.', '101.20 + 1.00 = 102.20.', 'Taking the quote for the sum to pay.'),
  card('c7', 'Spot rate', 'The yearly rate on a single payment at one date, seen from today.', 'The yield of a zero coupon bond.', 'Using one spot rate for all payments.'),
  card('c7', 'Forward rate', 'Growth to the later date ÷ growth to the earlier date, less 1, per year.', '1.08² ÷ 1.07 − 1 = 9.01%.', 'Taking the difference of the two rates.'),
  card('c8', 'Pure expectations theory', 'Long rates are averages of the short rates that are expected. A falling curve means that lower rates are expected.', 'Forward rate = expected rate.', 'Forgetting that the other theories disagree.'),
  card('c8', 'Liquidity premium theory', 'Forward rate = expected rate + an extra for longer lending.', '9.0% with an extra of 0.6%: 8.4% is expected.', 'Reading each rising curve as a forecast of rising rates.'),
  card('c8', 'Market segmentation theory', 'Each range of years is a market of its own, with its own demand and supply.', 'Insurers buy long, banks short.', 'Mixing it up with the preferred habitat, where buyers can be moved.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'A bond of ₹ 1,000 pays 10% a year. It is repaid in two equal parts, ₹ 500 at the end of year 2 and ₹ 500 at the end of year 4. Interest is paid each year on what is still owed. Buyers want 12%. Factors for years 1 to 4: 0.893, 0.797, 0.712 and 0.636. What is the bond worth?',
    hints: ['Write down the money that comes in each year first.'],
    working: 'Payments: 100, 600, 50, 550. 100 × 0.893 + 600 × 0.797 + 50 × 0.712 + 550 × 0.636 = 89.30 + 478.20 + 35.60 + 349.80.',
    explanation: '₹ 952.90. From year 3 on, interest is due only on the ₹ 500 that are left. The bond is worth more than one repaid in a single sum at the end, as half of the money comes sooner and the coupon is below 12%.',
    choices: [
      ['₹ 939.80', 'Priced it as a bond repaid in one sum after four years.', 'Half of the money comes back after year 2.', 'key'],
      ['₹ 1,020.30', 'Went on paying interest on ₹ 1,000 in years 3 and 4.', 'Only ₹ 500 are still owed by then.'],
      '₹ 952.90',
      ['₹ 1,000.00', 'Took the face value.', 'That is right only at a wanted yield of 10%.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A zero coupon bond of ₹ 10,000 with four years to run costs ₹ 6,830. A saver pays 20% tax on the gain when the bond is repaid. What yearly return is left after tax? (The fourth root of a number is its square root taken twice.)',
    hints: ['Which sum is left on the last day?'],
    working: 'Gain 3,170. Tax 634. Left 9,366. 9,366 ÷ 6,830 = 1.37130. Its square root is 1.17103, and the root of this is 1.08214.',
    explanation: '8.2%. Before tax the bond brings 10.0%. As the tax is due only at the end, a little more is left than 10.0% × 80% = 8.0%.',
    choices: [
      '8.2%',
      ['8.0%', 'Took 20% off the yield before tax.', 'That would be right if tax were due every year. Here the untaxed gain goes on earning until the end.', 'key'],
      ['4.0%', 'Taxed the whole ₹ 10,000.', 'Only the gain of ₹ 3,170 is taxed.'],
      ['9.3%', 'Divided the gain left after tax by the price and by four.', 'This is a simple rate. A yearly compound rate needs the fourth root.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company can call its 11% bonds of ₹ 1,000 now at ₹ 1,050. They have six years left. New bonds of the same life would cost 8% a year. The annuity factor for six years at 8% is 4.623, and the single factor is 0.630. Leave out tax and costs of issue. What does the call bring for each bond?',
    hints: ['What are the old payments worth at the rate of today?'],
    working: '110 × 4.623 + 1,000 × 0.630 = 508.53 + 630.00 = 1,138.53. Less 1,050.',
    explanation: 'A gain of ₹ 88.53. The company gets rid of payments worth ₹ 1,138.53 for ₹ 1,050. The holders lose what the company gains.',
    choices: [
      ['A loss of ₹ 50.00, as it pays more than the face value', 'Compared the call price with the face value.', 'The payments saved are worth more than ₹ 1,000 at 8%.', 'key'],
      ['A gain of ₹ 138.69, the interest saved over six years', 'Left out the call premium.', 'The saving of ₹ 30 a year is worth this much, but ₹ 50 are paid for it.'],
      ['A gain of ₹ 130.00, as 6 × ₹ 30 less ₹ 50 is left', 'Added up interest without its date.', 'Later savings are worth less today.'],
      'A gain of ₹ 88.53, as the old payments are worth ₹ 1,138.53',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A 9% bond with half-yearly coupons is quoted at ₹ 98.40 for each ₹ 100. The last coupon was paid 80 days ago, and a half-year counts 180 days. Joseph buys bonds with a face value of ₹ 3,00,000. What must be paid?',
    hints: ['Accrued interest is worked out on the face value.'],
    working: '3,00,000 × 98.40% = 2,95,200. Interest 3,00,000 × 4.5% × 80 ÷ 180 = 6,000.',
    explanation: '₹ 3,01,200. The clean price is below face value, yet the sum to pay is above it.',
    choices: [
      ['₹ 2,95,200', 'Paid the clean price only.', 'The seller has earned interest for 80 days.', 'key'],
      ['₹ 3,07,200', 'Took a whole year’s coupon for 180 days.', 'A half-year brings 4.5%.'],
      '₹ 3,01,200',
      ['₹ 2,89,200', 'Took the interest off.', 'The buyer gets the whole next coupon, and pays for the earned part of it.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'The one-year rate is 8% and the two-year rate 7.5%. A bank believes that one-year rates will be 7.6% next year, and it is sure of this. It has money to lend for two years. Which way brings more, and why?',
    hints: ['Which rate for next year is hidden in the two rates?'],
    working: 'Forward rate: 1.075² ÷ 1.08 − 1 = 1.155625 ÷ 1.08 − 1 = 7.00%. One year, then again: 1.08 × 1.076 = 1.16208.',
    explanation: 'Twice for one year. The market pays only 7.00% for the second year today, and the bank expects 7.6%. After two years ₹ 100 become 116.21 against 115.56. Whether the bank is right is another matter.',
    choices: [
      ['For two years, as the falling curve says that rates will go down', 'Took the direction for the whole answer.', 'A fall to 7.00% is in the price already. The bank expects a smaller one.', 'key'],
      'Twice for one year, as 7.6% is above the forward rate of 7.0%',
      ['For two years, as 7.5% fixed is close to 7.6% and has no risk', 'Compared the two-year rate with next year’s rate.', 'The two-year way also gives up the 8% of the first year.'],
      ['Both alike, as a forward rate makes all ways equal', 'Forgot the bank’s own view.', 'They are equal only if next year’s rate turns out to be the forward rate.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a bond of a flour mill'),
  cardsLevel(T, 2, 'Cards: prices, yields and curves'),
  questionLevel(T, 3, 'recognition', 'Kinds of bonds, and what they do', 10, 0.8, { templateIds: ['V21.which-kind-of-bond', 'V21.match-kinds-of-bond', 'V21.true-of-price-and-yield', 'V21.what-the-yield-curve-says'] }),
  questionLevel(T, 4, 'practice', 'First prices and rates', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Prices with a twist', 8, 0.7, { templateIds: ['V21.price-of-a-bond-with-rising-coupons', 'V21.perpetual-bond-with-a-later-step', 'V21.price-of-a-bond-repaid-in-two-parts', 'V21.coupon-that-brings-the-wanted-price', 'V21.quoted-price-from-the-sum-paid'], handwrittenIds: hwIds(T, 4) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Yields, sales and calls', 10, 0.7, { templateIds: ['V21.years-left-from-the-short-formula', 'V21.return-for-one-year-on-a-bond-sold', 'V21.three-statements-on-yields', 'V21.which-bond-moves-most', 'V21.tf-clean-and-dirty-price'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Spot rates, forward rates and the curve', 10, 0.7, { templateIds: ['V21.two-year-rate-that-starts-later', 'V21.bond-against-its-payments-sold-singly', 'V21.expected-rate-under-a-liquidity-premium', 'V21.which-theory-of-the-curve-speaks'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Coupon rate', definition: 'The yearly interest of a bond in per cent of its face value.' },
  { term: 'Yield to maturity (YTM)', definition: 'The single rate at which the present value of all promised payments of a bond equals its price.' },
  { term: 'Current yield', definition: 'The yearly coupon in per cent of the price.' },
  { term: 'Yield to call', definition: 'The yield worked out as if the bond were repaid at the call price on the call date.' },
  { term: 'Realised compound yield', definition: 'The yearly growth from the price paid to all money in hand at the end, interest on coupons included.' },
  { term: 'Accrued interest', definition: 'The part of the next coupon that has been earned since the last one.' },
  { term: 'Clean price', definition: 'The quoted price of a bond, without accrued interest.' },
  { term: 'Dirty price (full price)', definition: 'Clean price and accrued interest together: what a buyer pays.' },
  { term: 'Spot rate', definition: 'The yearly rate, seen from today, on a single payment at a given date.' },
  { term: 'Forward rate', definition: 'The rate for a later time that is hidden in the spot rates of today.' },
  { term: 'Yield curve', definition: 'The yields of bonds of equal quality, drawn against their years to run.' },
  { term: 'Callable bond', definition: 'A bond that the issuer may repay before its maturity at a set price.' },
  { term: 'Puttable bond', definition: 'A bond that the holder may hand back before its maturity at a set price.' },
  { term: 'Basis point', definition: 'One hundredth of a percentage point: 0.01%.' },
  { term: 'Liquidity premium', definition: 'The extra yield that lenders want for lending for a longer time.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M6',
    unitTitle: 'Equity and bond valuation and evaluation of performance',
    title: 'Bond prices and yields',
    summary: 'Kinds of bonds; the price from a required yield, with yearly and half-yearly coupons; current yield, yield to maturity, yield to call and realised yield, before and after tax; how price and yield move; clean and dirty price; spot and forward rates; the shapes of the yield curve and what they may mean.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
