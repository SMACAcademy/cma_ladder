/** R14.d4: a case of words. Four disputes between two students; who is right, why, and a small example in figures. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './R13.kit';

const NAMES = [['Aarav', 'Bhavna'], ['Charan', 'Devika'], ['Esha', 'Farhan'], ['Gauri', 'Harish'], ['Ishaan', 'Jyoti'], ['Kabir', 'Lavanya'], ['Mohan', 'Nandini'], ['Omkar', 'Pallavi']] as const;
export interface Dispute { on: string; right: string; wrong: string; reason: string; example: string; look: string; why: string }
export const DISPUTES: readonly Dispute[] = [
  { on: 'whether a cross rate is needed for the euro in rupees', right: '“Even if a bank quotes the euro directly, the cross rate is worth a look.”', wrong: '“Where there is a direct quotation, a cross rate has no use at all.”', reason: 'The cross rate is a **yardstick**. It shows whether the direct quotation is in line, and sometimes the way through the dollar is cheaper.', example: 'Directly a euro costs ₹ 104.50, through the dollar ₹ 90 × 1.15 = ₹ 103.50. A buyer saves ₹ 1.', look: 'cross rate as a check on the direct one', why: 'direct quotation may be out of line' },
  { on: 'how to get rupees for a Swiss franc from rupees and francs for a dollar', right: '“Divide the rupees by the francs.”', wrong: '“Multiply the two rates, as we do for the pound.”', reason: 'Both rates price **the same dollar**. For the pound, the dollar is once the base and once the price, so it drops out by multiplying.', example: '₹ 90 and CHF 0.80 are worth the same dollar. One franc is 90 ÷ 0.80 = ₹ 112.50. Multiplying would give ₹ 72, less than a dollar, although a franc is worth more than a dollar here.', look: 'divide, as both rates price one dollar', why: 'the shared currency stands below in both rates' },
  { on: 'which sides belong together when two quotations are multiplied', right: '“Bid times bid and ask times ask.”', wrong: '“Bid times ask, since the bank wants to be safe on both sides.”', reason: 'A customer who sells pounds for rupees **sells twice**: pounds for dollars, and dollars for rupees. Both times the bank buys at its bid.', example: 'With 90.00 and 90.20, and 1.3000 and 1.3020: bid 117.0000, ask 117.4404.', look: 'like goes with like when multiplying', why: 'same kind of deal in both steps' },
  { on: 'a gap of 10 paise between the middle rates of two banks', right: '“This need not bring anybody a gain.”', wrong: '“A gap is a gap. Somebody will earn 10 paise a dollar.”', reason: 'Nobody deals at a middle rate. A gain needs a **bid above the ask** of the other bank.', example: 'Bank P: 90.00 to 90.20. Bank Q: 90.10 to 90.30. Buying costs 90.20 and selling brings 90.10: a loss of 10 paise.', look: 'no gain while the quotations overlap', why: 'purchase at an ask and sale at a bid' },
  { on: 'a round of three deals that loses 0.2%', right: '“The other way round may lose as well.”', wrong: '“Then the other way round gains 0.2%.”', reason: 'The other round uses the **other sides** of all three quotations. With spreads, both rounds can lose. A gain exists only if direct and cross quotation do not overlap.', example: 'Cross quotation 117.00 to 117.44, direct quotation 117.10 to 117.50. Buying costs at least 117.44, selling brings at most 117.10.', look: 'both directions can lose', why: 'other sides of the quotations in the other direction' },
  { on: 'what happens if dealers buy pounds in Mumbai and sell them in London', right: '“The pound rises in Mumbai and falls in London.”', wrong: '“The pound rises in both places, as so many deal in it.”', reason: 'Buyers push a price up, **sellers push it down**. The two rates move towards each other until the gap no longer covers the costs.', example: '₹ 120.00 in Mumbai and ₹ 121.00 in London may become ₹ 120.45 and ₹ 120.55.', look: 'up where it is bought, down where it is sold', why: 'demand at one place and supply at the other' },
  { on: 'charges of ₹ 3,000 for each deal', right: '“They matter for a small sum and hardly for a large one.”', wrong: '“They matter for each sum alike.”', reason: 'A fixed charge **does not grow** with the sum, while the gain does. So there is a smallest sum from which a round pays.', example: 'Two charges of ₹ 3,000 and a gain of ₹ 0.05 a dollar: the business pays from US $ 1,20,000 on.', look: 'small sums suffer from a fixed charge', why: 'gain grows with the sum, the charge does not' },
  { on: 'whether arbitrage is of use to anybody but the dealers', right: '“Yes, as it keeps the rates of all places in line.”', wrong: '“No, it only takes money out of the pockets of importers.”', reason: 'Because of it, a firm gets **nearly the same rate** everywhere and need not search the whole world for a fair one.', example: 'If one bank asks ₹ 90.00 while others bid ₹ 90.20, dealers buy there until its rate has risen. A minute later an importer finds no bank that is far off.', look: 'rates in line help each customer', why: 'gaps vanish because others use them' },
  { on: 'three deals that are made one after the other within an hour', right: '“This is no longer free of risk.”', wrong: '“It is arbitrage, as the rates were known at the start.”', reason: 'Only the **first rate is fixed**. The other two can move before the deals are made. Until the round is closed, the dealer holds a currency.', example: 'A gain of 0.2% is planned. If the second rate moves by 0.3% in the meantime, the round loses 0.1%.', look: 'risk until the last deal is fixed', why: 'rates that are known but not yet agreed' },
];

const LETTER = 'abcd';
function build(rng: Rng): DeskSheet {
  const four = rng.shuffle([...DISPUTES]).slice(0, 4);
  const names = rng.shuffle([...NAMES]).slice(0, 4);
  const sides = four.map((d, i) => {
    const [x, y] = names[i] as readonly [string, string];
    const firstRight = rng.bool();
    return { d, x, y, winner: firstRight ? x : y, one: firstRight ? d.right : d.wrong, two: firstRight ? d.wrong : d.right };
  });
  return {
    prompt: {
      text: `After a lecture on cross rates, four pairs of students disagree:\n${sides.map((s, i) => `(${LETTER.charAt(i)}) On ${s.d.on}. ${s.x}: ${s.one} ${s.y}: ${s.two}`).join('\n')}\n\nDecide each dispute. Give the reason, and support it with a short example in figures of your own.\n\nThen explain in a few sentences why the gains of arbitrage are small and short, although huge sums are moved.`,
    },
    conventions: ['Your figures may differ from those in the answer, as long as they show the same point.'],
    checkpoints: [],
    answer: [
      ...sides.map((s, i) => ({ text: `**(${LETTER.charAt(i)}) ${s.winner} is right.**\n- **Reason:** ${s.d.reason}\n- **Example:** ${s.d.example}` })),
      { text: '**Small and short**\nMany banks watch the same screens with fast machines. Whoever sees a gap buys where the currency is cheap and sells where it is dear, and each such deal narrows the gap. So it is gone after seconds. What can be earned on one unit is a part of a paisa up to a few paise, since a wider gap would have been used earlier. Only large sums and low charges make this worth the effort, and banks that deal with each other every day have both. For all others, the result is what counts: rates that fit together.' },
    ],
    guide: [
      ...sides.flatMap((s, i) => [step(0.5, `Dispute (${LETTER.charAt(i)}): ${s.d.look}`), step(1, `Dispute (${LETTER.charAt(i)}): ${s.d.why}, and an example in figures that fits`)]),
      step(1, 'Small and short gains: many watchers, each deal narrows the gap, low charges and large sums'),
    ],
    watch: [
      'Say who is right before you give the reason.',
      'Choose round figures for an example. It must show the point and not your skill with a calculator.',
      'Check your example for bid and ask: a customer buys at the ask.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = DISPUTES.filter((d) => s.prompt.text.includes(`On ${d.on}.`));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((d) => {
      const line = s.prompt.text.split('\n').find((l) => l.includes(`On ${d.on}.`)) ?? '';
      const who = new RegExp(`(\\w+): ${d.right.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).exec(line)?.[1] ?? '?';
      return s.answer.some((a) => a.text.includes(`${who} is right`) && a.text.includes(d.reason)) && s.guide.some((g) => g.text.endsWith(d.look)) && s.guide.some((g) => g.text.includes(d.why));
    });
}

export const theoryUnit = unitsFor('R14')(4, 'Four disputes after a lecture', 'Who is right on cross rates, sides, gaps and rounds, with a reason and an example in figures; and why gains of arbitrage are small and short', { build, verify });
