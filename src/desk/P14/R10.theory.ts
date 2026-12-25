/** R10.d4: a case of words. Four letters to a bank’s adviser on caps, floors and collars; for each the answer, its ground, and a next step. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BANKS } from './R08.kit';
import { step, unitsFor } from './kit';

interface Letter {
  tell: string;
  verdict: string;
  ground: string;
  act: string;
  look: string;
  why: string;
}
const LETTERS: Letter[] = [
  { tell: 'A bakery chain paid for a cap at 9% three years ago. The reference rate never went above 7.5%. “Please pay back the unused premium.”', verdict: 'There is **nothing to pay back**.', ground: 'The premium was the price of a right. The right was **good on every setting day**, even if it was never needed.', act: 'Show the chain how low its interest was in these years, and ask whether it needs a limit for the next loan.', look: 'no refund of the premium', why: 'the premium pays for a right and not for its use' },
  { tell: 'A quarry has a cap at 8% and a loan at the reference rate + 2%. Its lender charged 9.6% for the last half-year, when the rate was set at 7.6%. “The cap should have paid 1.6%.”', verdict: 'The cap owes **nothing** for this half-year.', ground: 'A cap looks at the **reference rate** alone, and 7.6% is below 8%. The margin of 2% is between quarry and lender.', act: 'Explain that the highest cost is 10% plus the premium. If this is too much, a lower ceiling would be needed.', look: 'no payment for this half-year', why: 'cap set against the reference rate without the margin' },
  { tell: 'A family trust has floating rate deposits and fears low income. A friend advised a cap, “as caps protect against rates”.', verdict: 'A cap is the **wrong right** for the trust.', ground: 'A cap pays when rates are **high**, when the deposits bring much anyway. In a year of low rates it pays nothing.', act: 'Offer a floor. If its premium is too high, the trust can sell a cap at a high rate to pay for a part of it.', look: 'cap does not fit a depositor', why: 'a cap pays at high rates, while the trust fears low ones' },
  { tell: 'A tour operator took a zero-cost collar with a floor at 7%. The reference rate has fallen to 5%, and it has received a bill for 2%. “You told us that the collar was free.”', verdict: 'The bill is **right**, but “free” was a poor word.', ground: 'The operator **sold the floor** to pay for its cap. With 5% on the loan and 2% to the bank, its cost is 7% plus margin, the lower edge of the band.', act: 'Show loan and collar together. In future, name the rate below which no gain is left, before the deal is signed.', look: 'bill is right', why: 'sold floor pays for the cap, so the cost stays at the lower edge' },
  { tell: 'A printing press wants to sell caps on its own to earn premiums. It has a floating rate loan and no other dealings in rates. “We have a view that rates will stay low.”', verdict: 'The press should **not do this**.', ground: 'If rates rise, its loan becomes dearer **and** it has to pay under the caps. The loss has no upper limit, the gain ends at the premium.', act: 'Decline. In India, users of the retail class may not sell caps on their own at all. Offer a collar if the aim is a cheaper shelter.', look: 'selling caps to be refused', why: 'loan and sold cap lose together when rates rise' },
  { tell: 'A cement dealer wants a limit for its interest, and hopes for lower rates. It has been offered a swap, “which needs no premium”. It asks whether to sign.', verdict: 'The swap **does not fit** its hope.', ground: 'A swap gives a sure cost, but **takes away every gain** from a fall. Being without a premium does not make it better.', act: 'Offer a cap, and a collar as the cheaper way in which a part of the gain is given up. Compare the highest costs of all three.', look: 'swap does not fit the hope for a fall', why: 'swap fixes the cost in both directions' },
  { tell: 'A nursery is offered two caps on the same loan: at 7.5% for ₹ 9 lakh and at 9% for ₹ 3 lakh. Its interest budget breaks at a reference rate of 9.5%. “Is the dearer one better?”', verdict: 'The **cap at 9%** is enough.', ground: 'Shelter is needed only where the budget would break. The cap at 7.5% would also pay for rates that the nursery **can bear on its own**.', act: 'Check that 9% plus margin and premium stays inside the budget. Then take the cheaper cap.', look: 'cheaper cap is enough', why: 'limit of the budget decides on the strike' },
  { tell: 'A shipping agent bought a cap from a small finance house at half the usual price. Rates are now far above the strike, and the house does not pay. “At least we have lost only the premium.”', verdict: 'The loss is **much larger** than the premium.', ground: 'The cap had become worth a lot, and the loan now floats **without a limit**. The risk of the seller lies with the buyer alone.', act: 'Claim what is due, and buy a new cap or make a swap at once. Next time, look at the standing of the seller before the price.', look: 'loss larger than the premium', why: 'right with high worth lost, and the loan is open again' },
  { tell: 'A sweet maker divides a cap premium of 1.2% by four years and plans with 0.3% a year. The cost sheet of its bank shows about 0.36%. “Where does the bank hide 0.06%?”', verdict: 'Nothing is hidden. The **bank reckons rightly**.', ground: 'The whole premium is paid **today**. Whoever spreads it over four years must add interest on what is still outstanding.', act: 'Show the annuity factor, about 3.3 in place of 4, and use the higher figure when cap and swap are compared.', look: 'bank’s figure is right', why: 'time value of a premium that is paid at once' },
  { tell: 'A nut roaster bought a cap at 8% and sold a floor at 8% on its loan. It now complains that it gains nothing from the fall in rates, “although we have a cap”.', verdict: 'It holds a **swap in two parts**.', ground: 'Below 8% the sold floor costs just what the loan becomes cheaper. The cost is **fixed at 8%** plus margin.', act: 'Offer to buy the floor back, or to replace it by one at a lower rate. Both cost money when rates have fallen.', look: 'cap and floor at one rate are a swap', why: 'sold floor takes away the gain below the common strike' },
];

function build(rng: Rng): DeskSheet {
  const bank = rng.pick(BANKS);
  const four = rng.shuffle([...LETTERS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You answer letters of customers at ${bank}. Four letters are on your desk:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each letter, give your answer, its ground in one or two sentences, and a next step.\n\nThen explain in a few sentences how swap, cap and collar differ in cost, in shelter and in the gain that they leave to a borrower.`,
    },
    conventions: ['No sums beyond a line or two are needed. All loans and deposits have a floating rate that is set at the start of each period.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Answer:** ${x.verdict}\n- **Ground:** ${x.ground}\n- **Next step:** ${x.act}` })),
      {
        text: '**Three tools for a borrower**\nNo tool is the best in every case. The more gain a tool leaves, the more it costs at the start.',
        tables: [{
          head: ['Point', 'Swap', 'Cap', 'Collar'],
          rows: [
            ['At the start', 'No premium', 'Full premium', 'Small premium or none'],
            ['When rates rise', 'Cost stays fixed', 'Cost ends at the ceiling', 'Cost ends at the ceiling'],
            ['When rates fall', 'No gain', 'Full gain', 'Gain down to the floor'],
            ['Who can owe money later', 'Both sides', 'The seller only', 'Both sides'],
          ],
        }],
      },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Letter (${letter(i)}): ${x.look}`), step(1, `Letter (${letter(i)}): ${x.why}; and a step that follows from it`)]),
      step(1, 'Comparison of swap, cap and collar by cost at the start, shelter and gain that is left'),
    ],
    watch: [
      'Ask first: borrower or investor? High rates hurt the one, low rates the other.',
      'Keep apart what the lender charges, what the right pays, and what the right has cost.',
      'Begin with a clear answer, and use a fact of the letter in the ground.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = LETTERS.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.verdict) && a.text.includes(x.ground) && a.text.includes(x.act)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('R10')(4, 'Four letters about caps and collars', 'Answer, ground and next step for four letters, and a comparison of swap, cap and collar', { build, verify });
