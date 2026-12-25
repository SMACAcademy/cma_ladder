/** R09.d4: a case of words. Four entries in the log of a treasury adviser on forward rate agreements and futures on rates; for each the verdict, its ground, and what to do. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Entry {
  tell: string;
  verdict: string;
  ground: string;
  act: string;
  look: string;
  why: string;
}
const ENTRIES: Entry[] = [
  { tell: 'A toy maker will borrow in four months, for six months. Its clerk has bought a 4 × 6 agreement, “as we need the money for six months”.', verdict: 'The agreement covers the **wrong period**.', ground: 'Both figures count from today. A 4 × 6 agreement ends after month 6 and covers **two months** only.', act: 'Buy a 4 × 10 agreement, and close the first one or use it as the first part, with a 6 × 10 for the rest.', look: 'wrong period', why: '4 × 6 covers two months, while 4 × 10 is needed' },
  { tell: 'A hill resort bought an agreement at 7.6% for its loan. On the settlement date the reference rate was 6.4%, and the resort had to pay. The owner wants to refuse: “We asked for shelter, not for a bill.”', verdict: 'The payment **is due**.', ground: 'The agreement binds both sides. The loan of the resort is **cheaper by as much** as the payment costs.', act: 'Pay, and show the owner loan and agreement together. If the owner wants to gain from a fall as well, a cap would be the tool, against a premium.', look: 'payment is due', why: 'agreement binds both sides, and the cheaper loan makes up for the payment' },
  { tell: 'A hostel trust will place a legacy of ₹ 6 crore in three months. It fears that rates will fall until then. A friend of the trustees advises to sell futures on the three-month rate, “as one sells before a fall”.', verdict: 'The advice is **the wrong way round**.', ground: 'What falls is the rate, and not the price. If rates fall, the futures price **rises**, and a seller loses. The trust would be hit twice.', act: 'Buy futures, or sell a forward rate agreement for the time of the deposit.', look: 'wrong side', why: 'a fall of rates lifts the futures price, so the trust has to buy' },
  { tell: 'A sugar mill will borrow ₹ 30 crore for a year. It has sold 30 futures contracts of ₹ 1 crore on the three-month rate and calls the loan “fully hedged”.', verdict: 'The loan is hedged for **about a quarter** only.', ground: 'A contract makes good a rise for three months. The loan runs for twelve, so a rise costs **four times** as much.', act: 'Sell 120 contracts, best spread over the four quarters, as each quarter has a rate of its own.', look: 'only a quarter is covered', why: 'number fits the sum but not the time' },
  { tell: 'A trader has seen a 3 × 9 agreement that is quoted 0.02% above the rate worked out from two deposits. The trader asks for a line of ₹ 100 crore to earn this “sure profit”.', verdict: 'The request should be **turned down**.', ground: 'The gap is worth about ₹ 1 lakh on ₹ 100 crore over six months. The difference between **borrowing and lending rates** and the fees will be larger.', act: 'Work out the band of rates in which no profit is left, and act only outside it.', look: 'request turned down', why: 'gap lies inside the band made by dealing rates and fees' },
  { tell: 'A shoe factory used futures to hedge a loan. Rates fell first, and it had to pay ₹ 40 lakh into the margin account within two weeks. To find the money, it closed the futures. A month later, rates went up.', verdict: 'The hedge failed for **want of cash**, and not for want of a good idea.', ground: 'Losses on futures are due **every day**, while the cheaper loan helps only later. By closing them, the factory took the loss and gave up the shelter.', act: 'Keep a cash reserve or a credit line for the margin before the start, or use a forward rate agreement, which is settled once.', look: 'failed for want of cash', why: 'daily margin against a saving that comes later' },
  { tell: 'A leasing house pays a rate tied to the Treasury bill and hedged it with futures on the overnight rate. The futures brought less than the loan cost more. The house suspects a fault in the reckoning of the exchange.', verdict: 'There is **no fault**. The house carried basis risk.', ground: 'Loan and futures follow **two different rates**. In a tight market the gap between them can widen.', act: 'Use a contract on the rate of the loan if there is one. If not, plan with a range for the cost and not with one figure.', look: 'no fault, but basis risk', why: 'two different reference rates' },
  { tell: 'A bond fund sold futures to protect its bonds. It took as many contracts as the face value suggested. Its bonds have a conversion factor of 1.18 and are the cheapest to deliver. Yields rose, and the fund lost more than planned.', verdict: 'The fund sold **too few contracts**.', ground: 'The bonds move about **1.18 times** as much as the futures price. So 18% more contracts were needed.', act: 'Multiply the number by the factor, and check it again if another bond becomes the cheapest to deliver.', look: 'too few contracts', why: 'bonds move by factor × futures price' },
  { tell: 'A seller of bond futures wants to deliver bond S, “as it has the lowest price of all bonds in the basket”. Bond S has a coupon of 5.8%, far below the notional bond.', verdict: 'The choice is made **on the wrong ground**.', ground: 'A bond with a low coupon has a low price, but also a **low conversion factor**. So the seller gets less for it.', act: 'Work out price less futures price × factor for each bond, and deliver the one with the lowest result.', look: 'wrong ground for the choice', why: 'low factor cuts what the buyer pays' },
  { tell: 'A paper trader bought an agreement for a loan. The loan is no longer needed, as a rights issue has brought the money. The trader keeps the agreement: “It has cost us nothing so far.”', verdict: 'The agreement should be **closed**.', ground: 'Without a loan it is an **open bet** on rising rates. It cost no premium, but can cost a full payment on the settlement date.', act: 'Sell an agreement for the same period and sum, or ask the bank for a price to end it.', look: 'agreement to be closed', why: 'no loan behind it, so an open bet' },
];

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle([...ENTRIES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You advise small firms and trusts on their loans and deposits. Four entries stand in your log:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each entry, give your verdict, its ground in one or two sentences, and what should be done.\n\nThen compare a forward rate agreement with futures on a short rate: how each is made, when money changes hands, who bears the risk that the other side fails, and what this means for a small firm.`,
    },
    conventions: ['No sums beyond a line or two are needed. Futures on short rates are quoted as 100 less the rate.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Verdict:** ${x.verdict}\n- **Ground:** ${x.ground}\n- **What to do:** ${x.act}` })),
      {
        text: '**Two tools for one aim**\nBoth fix the rate of a later loan or deposit without lending any money. For a small firm with an odd sum and little spare cash, the agreement mostly fits better. A firm that deals often, has cash for margins and may want to get out early will like futures.',
        tables: [{
          head: ['Point', 'Forward rate agreement', 'Futures'],
          rows: [
            ['How it is made', 'With a bank, for any sum and period', 'On an exchange, in standard contracts'],
            ['Money', 'One payment, at the start of the period', 'Margin at the start, gains and losses every day'],
            ['If the other side fails', 'Risk of the bank or the customer', 'The clearing house stands between them'],
            ['What stays open', 'Little, if sum and dates fit', 'Basis, and the rounding to whole contracts'],
          ],
        }],
      },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Entry (${letter(i)}): ${x.look}`), step(1, `Entry (${letter(i)}): ${x.why}; and a step that follows from it`)]),
      step(1, 'Comparison on how they are made, money and failure of the other side, with a word on the small firm'),
    ],
    watch: [
      'Settle the side first. A later borrower buys agreements but sells futures.',
      'Then check three things: sum, time and reference rate.',
      'Give the verdict before the ground, and use a fact of the case in it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = ENTRIES.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.verdict) && a.text.includes(x.ground) && a.text.includes(x.act)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('R09')(4, 'Four entries in an adviser’s log', 'Verdict, ground and next step for four cases on agreements and futures, and a comparison of the two tools', { build, verify });
