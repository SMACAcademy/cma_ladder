/** R08.d4: a case of words. Four notes from a treasury desk on swaps and credit protection; for each the verdict, its ground, and what to do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BANKS } from './R08.kit';
import { step, unitsFor } from './kit';

interface Note {
  tell: string;
  verdict: string;
  ground: string;
  act: string;
  /** For the guide. */
  look: string;
  why: string;
}
const NOTES: Note[] = [
  { tell: 'A flower exporter has a floating rate loan and paid net sums on its swap for two years, as rates fell. Its new manager wants compensation: “Your swap has only cost us money.”', verdict: 'The claim has **no ground**.', ground: 'The exporter pays a fixed rate. When rates fell, the swap cost money, and its **floating rate loan became cheaper by the same amount**. The total stayed at the level that was planned.', act: 'Show the manager loan and swap in one table, with the cost for each half-year.', look: 'no ground for a claim', why: 'swap and loan move in opposite directions, so the total is as planned' },
  { tell: 'A bus operator repays its loan in six equal yearly parts. The draft of its swap names a notional principal of ₹ 60 crore for all six years. The customer is happy that the paper is so short.', verdict: 'The draft is **wrong for this customer**.', ground: 'After the first repayments the swap would be **larger than the loan**. The part above it protects nothing and is a bet on rising rates.', act: 'Offer an amortising swap, whose principal falls on the dates of the repayments.', look: 'draft does not fit the loan', why: 'level principal against a loan that shrinks, so a part of the swap is open' },
  { tell: 'A seed company can borrow at 1.4% above a strong food group, in the fixed as well as in the floating market. It asks for a swap with this group, “to share the advantage of the better name”.', verdict: 'There is **nothing to share**.', ground: 'The seed company is dearer by the **same margin in both markets**. A saving needs two gaps that differ.', act: 'Offer a swap for another aim, such as a fixed cost, but do not promise a cheaper loan.', look: 'no saving from an exchange', why: 'equal gaps in both markets' },
  { tell: 'A hospital group pays fixed in a swap. It has sold a clinic and repaid the loan behind the swap. Rates have risen since, so the swap has a positive value. The treasurer wants to keep it “as long as it earns”.', verdict: 'The swap should be **ended**, or tied to another loan.', ground: 'Without a loan it is an **open position on rates**. Its value can shrink as quickly as it came.', act: 'Quote a price to end it. The hospital group is paid the present value of the net sums that it would have received.', look: 'swap to be ended or used for another loan', why: 'no loan behind it, so an open position on rates' },
  { tell: 'A small finance house offers very cheap protection on the bonds of a builder. The builder’s owners also hold most of the finance house. A trust that holds the bonds asks whether to accept.', verdict: 'The trust should **not accept**.', ground: 'The trust would exchange the risk of the builder for the risk of the seller, and **both hang on the same owners**. If the builder fails, the finance house may fail as well.', act: 'Ask a strong seller that has no ties to the builder, or sell a part of the bonds. In India such a contract on a related party is not allowed at all.', look: 'cheap protection to be refused', why: 'seller and borrower tied together, so both may fail at once' },
  { tell: 'A provident fund bought protection on the bonds of a steel mill. Market rates went up, and the bonds lost 8% of their price. The steel mill pays on time. The fund now asks the seller for this 8%.', verdict: 'The seller **owes nothing**.', ground: 'The fall comes from the market rate. There has been **no credit event** of the steel mill.', act: 'Explain which risk is covered. For the risk of rates, offer a swap in which the fund pays fixed and receives floating.', look: 'no payment is due', why: 'fall in price from market rates, without a credit event' },
  { tell: 'A warehouse firm borrows at a rate tied to the three-month Treasury bill. The swap that was sold to it pays the overnight rate. The firm wrote in its report that its interest cost is now “fixed to the last rupee”.', verdict: 'The sentence in the report is **too strong**.', ground: 'What comes in follows **another reference rate** than what goes out. The gap between the two can change. This is basis risk.', act: 'Offer a swap on the bill rate, or a basis swap on top, and have the sentence changed.', look: 'cost not fully fixed', why: 'two different reference rates, so basis risk is left' },
  { tell: 'A steel trader has bid for a port contract. If it wins, it will need a large loan in four months and wants to be sure of a fixed rate of 8% at most. If it loses, it needs nothing. The desk has drafted a forward swap.', verdict: 'A forward swap is the **wrong tool**.', ground: 'It **binds the trader** even if the bid is lost. It would then sit on a swap without a loan.', act: 'Offer a swaption: a right to a swap at 8%. The premium is the most that can be lost. In India, swaptions are open only to users outside the retail class, so check this first.', look: 'forward swap does not fit an uncertain loan', why: 'a duty where a choice is needed' },
  { tell: 'A bank holds two swaps that mirror each other, one with a paper mill and one with a dairy chain. The paper mill has failed. A junior notes: “The swaps cancel out, so we have no loss.”', verdict: 'The note is **wrong**.', ground: 'The dairy chain has done nothing wrong, so **its swap goes on**. The bank has lost the other side and stands open to moves of the rates.', act: 'Replace the lost swap in the market at once, and claim its value from the failed mill.', look: 'a loss is possible', why: 'the healthy swap goes on while its mirror is gone' },
];

function build(rng: Rng): DeskSheet {
  const bank = rng.pick(BANKS);
  const four = rng.shuffle([...NOTES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You work at the treasury desk of ${bank}. Four notes lie on your table:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each note, give your verdict, its ground in one or two sentences, and what the desk should do.\n\nThen compare an interest rate swap with a credit default swap in a few sentences: what is exchanged, when payments are made, and what both have in common.`,
    },
    conventions: ['No sums have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Verdict:** ${x.verdict}\n- **Ground:** ${x.ground}\n- **What to do:** ${x.act}` })),
      { text: '**Two kinds of swaps**\nIn an interest rate swap, two rows of interest are exchanged, and money can flow in either direction on every date. It moves the risk of **market rates**. In a credit default swap, one side pays a regular premium, and the other side pays only if a credit event happens. It moves the risk of **one borrower**, and is closer to an insurance or an option. Both rest on a notional amount that is not lent, both leave the loan or the bond where it is, and both are only as good as the other party.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Note (${letter(i)}): ${x.look}`), step(1, `Note (${letter(i)}): ${x.why}; and a step that follows from it`)]),
      step(1, 'Comparison: risk of rates against risk of a borrower, flow of payments, and what both share'),
    ],
    watch: [
      'Start with the verdict. Then give the ground with a fact of the case.',
      'Ask of every swap: is there still a loan or a bond behind it, and does it fit in sum, dates and reference rate?',
      'A credit default swap pays after a credit event and not after every loss.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = NOTES.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.verdict) && a.text.includes(x.ground) && a.text.includes(x.act)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('R08')(4, 'Four notes on the treasury desk', 'Verdict, ground and next step for four cases on swaps and credit protection, and a comparison of the two contracts', { build, verify });
