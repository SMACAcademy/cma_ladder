/** V21.d4: a case of words. Four remarks on yields and yield curves; for each what is right, what is missing, and what to ask. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const CLUBS = ['Triambak Provident Fund', 'Kaveri Teachers’ Fund', 'Lotus Valley Pension Fund', 'Sahyadri Staff Trust', 'Purvanchal Savings Society'] as const;

interface Remark {
  tell: string;
  right: string;
  missing: string;
  ask: string;
  /** For the guide. */
  look: string;
  gap: string;
}
const REMARKS: Remark[] = [
  { tell: '“The yield curve rises, so interest rates will rise. We should buy short bonds only.”', right: 'Under the **pure expectations theory** a rising curve does say that the market expects higher short-term rates. Each long rate is an average of the short rates to come.', missing: 'If lenders want an **extra for longer lending**, the curve rises even when no change is expected. And if the market is right, the higher rates are in the price of long bonds already, so short bonds bring no more over the same time.', ask: 'Which rate do we expect for next year, compared with the forward rate in today’s curve?', look: 'pure expectations read a rise as a forecast', gap: 'extra for longer lending, or rates that are in the price already' },
  { tell: '“Ten-year bonds yield more than one-year bonds this week, because a pension fund has stopped buying long bonds. Expectations have nothing to do with it.”', right: 'This is the view of the **market segmentation theory**: each range of years has its own demand and supply, and a large buyer that leaves lifts the yield of its range.', missing: 'Buyers are not tied to their range for good. By the **preferred habitat theory** others will come over once the extra yield is large enough. So the gap can shrink again, and expected rates still matter.', ask: 'Which other buyers may hold long bonds, and from which extra yield on would they come?', look: 'market segmentation, with demand and supply in each range', gap: 'buyers who move over for an extra yield' },
  { tell: '“This bond has a yield to maturity of 10%. If we buy it and wait, we earn 10% a year, whatever happens.”', right: 'At this price, the promised payments are worth just what they cost at a rate of **10%**. This is the return on the money that is still in the bond.', missing: 'The fund earns 10% a year over the whole time only if **each coupon can be placed at 10%** too, if the bond is held to its end, and if the issuer pays in full.', ask: 'At which rate can we place the coupons, and may we need the money earlier?', look: 'yield to maturity as the rate that fits price and promised payments', gap: 'coupons to be placed at the same rate, holding to the end, and no failure' },
  { tell: '“Bond X costs ₹ 1,150 and bond Y ₹ 880, and both have a face value of ₹ 1,000. Y is the bargain, as we gain ₹ 120 and lose nothing.”', right: 'A bond bought below face value and repaid at it does bring a **gain at the end**, and one bought above it a loss.', missing: 'The price only makes up for the **coupon**. X pays more than the market wants, Y less. At the same yield both are equally good before tax, and the price says nothing on its own.', ask: 'What are the yields to maturity of both, and how safe is each issuer?', look: 'gain at the end below face value, loss above it', gap: 'coupons that the price makes up for, so that yields must be compared' },
  { tell: '“Our bonds cannot lose value. They are bonds of the Government, and it always pays.”', right: 'The risk that the issuer **fails to pay** is taken to be very small for loans of a Government in its own currency.', missing: 'The **price still falls when yields rise**, and most for long bonds with low coupons. Whoever sells before the end can lose. Coupons may also have to be placed at lower rates, and prices of goods may rise.', ask: 'When will the fund need its money, and how long do the bonds run?', look: 'small risk of a failure to pay', gap: 'risk of the interest rate for whoever sells before the end' },
  { tell: '“The new bond pays half a point more than others, and the company may call it after two years. We get more interest and, if they call, our money back early. We win both ways.”', right: 'The bond does pay **more until the call**, and the holder gets the call price, which is often a little above face value.', missing: 'The extra is the **pay for a right that the company holds**. It will call when rates have fallen, just when the money can be placed only at lower rates. If rates rise, it will not call, and the holder keeps a bond that has lost value.', ask: 'What is the yield to call, and at which rate could we place the money after two years?', look: 'more interest until a call, and the call price', gap: 'call that comes when rates have fallen, as the company decides' },
  { tell: '“The curve falls: ten years bring less than one year. So nobody should lend for ten years now.”', right: 'Whoever lends for ten years does get **less in the first year** than with a one-year loan.', missing: 'A falling curve says that **lower short-term rates are expected**. The one-year loan has to be renewed at the rate of that day. A long bond holds today’s rate for all its years, and gains in price if rates fall further than expected.', ask: 'For how long do we need a steady income, and what if we must renew at a much lower rate?', look: 'less in the first year with a long loan', gap: 'renewals at rates that are expected to be lower' },
  { tell: '“The clean price of our bond is ₹ 1,012, but the bank charged us ₹ 1,049. It has overcharged us by ₹ 37.”', right: 'The **quote** was ₹ 1,012, and the sum paid is higher than the quote.', missing: 'A buyer pays the **interest since the last coupon** on top. It belongs to the seller, and the buyer gets it back with the next coupon. ₹ 37 would be fair for a bond that pays ₹ 45 each half-year and is 148 of 180 days past its last coupon.', ask: 'When was the last coupon paid, and how does this market count the days?', look: 'quote that leaves out accrued interest', gap: 'interest since the last coupon, which comes back with the next one' },
];

function build(rng: Rng): DeskSheet {
  const club = rng.pick(CLUBS);
  const four = rng.shuffle([...REMARKS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The board of the ${club} talks about its bonds. Four members make these remarks:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each remark, say what is right in it, what is wrong or missing, and which question the board should ask before it acts. Two or three sentences will do for each.\n\nThen explain in a few sentences how a yield curve, a yield to maturity and a forward rate belong together.`,
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Right:** ${x.right}\n- **Missing:** ${x.missing}\n- **To ask:** ${x.ask}` })),
      { text: '**How the three belong together**\nA yield to maturity sums up one bond: the single rate that fits its price and all its promised payments. The yield curve sets the yields of like bonds side by side, by years to run. If the bonds have no coupons, these yields are spot rates. Two spot rates hide a forward rate, the rate for the time between their two dates. It is the rate at which short and long lending end alike. Whether it is also a forecast depends on the theory: yes under pure expectations, only in part if lenders want an extra for time.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Remark (${letter(i)}): ${x.look}`), step(1, `Remark (${letter(i)}): ${x.gap}; and a fitting question`)]),
      step(1, 'Link: yields of like bonds make the curve, and two spot rates hide a forward rate'),
    ],
    watch: [
      'Begin with what is right. Each remark has a true core.',
      'Name the theory where a remark rests on one.',
      'A good question asks for a fact that could change the decision.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.right) && a.text.includes(x.missing) && a.text.includes(x.ask)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.gap)));
}

export const theoryUnit = unitsFor('V21')(4, 'Four remarks on the board’s bonds', 'What is right and what is missing in four remarks on yields, calls and curves, the question to ask, and how the terms belong together', { build, verify });
