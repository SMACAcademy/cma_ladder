/** R15.d4: a case of words. Four remarks heard at a bank counter are judged and put right, each with a small example; and why the forward rate is no forecast of the bank. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './R13.kit';

export interface Remark { says: string; verdict: 'Right' | 'Wrong' | 'Half right'; reason: string; example: string; look: string; why: string }
export const REMARKS: readonly Remark[] = [
  { says: 'The bank sells dollars forward at a premium of 4% a year. So it expects the rupee to fall by 4%.', verdict: 'Wrong', reason: 'The premium follows from **two interest rates**. The bank buys dollars today with rupees that cost 8% and lends them at 4%. It passes on this gap.', example: 'Spot ₹ 90, one year: 90 × 1.08 ÷ 1.04 = ₹ 93.46, whatever the bank believes.', look: 'premium is a gap in interest, not a forecast', why: 'how the bank covers itself with a purchase today' },
  { says: 'Points of 48/42 are taken off, although nobody has written a minus sign.', verdict: 'Right', reason: 'The points **fall** from left to right. Added, they would make the forward spread narrower than the spot spread, and this does not happen.', example: '1.3200/1.3215 becomes 1.3152/1.3173. The spread grows from 15 to 21 points.', look: 'falling points are taken off', why: 'the spread has to grow with time' },
  { says: 'Rupee deposits bring 8% and dollar deposits 4%. Whoever borrows dollars and lends rupees has a sure gain of 4%.', verdict: 'Wrong', reason: 'The dollars have to be **paid back**. Without cover their price is open. With cover the forward premium takes the gain away.', example: 'One dollar at ₹ 90 becomes ₹ 97.20. Owed are US $ 1.04. At a fair forward rate of ₹ 93.46 they cost ₹ 97.20 as well.', look: 'no sure gain without a look at the way back', why: 'forward premium takes up the gap in interest' },
  { says: 'In covered arbitrage, only the sum that was borrowed needs a forward deal.', verdict: 'Wrong', reason: 'The **interest** is certain as well and comes in the same currency. Left open, it would carry the risk of the rate.', example: 'US $ 1,00,000 lent at 4% for one year: US $ 1,04,000 are to be sold forward.', look: 'capital and interest are covered', why: 'interest in the foreign currency bears a risk too' },
  { says: 'If the forward rate is a little off the fair rate, somebody can gain from it at once.', verdict: 'Half right', reason: 'At middle rates, yes. But a dealer buys at asks, sells at bids and borrows dearer than it lends. So there is a **range** in which both directions lose.', example: 'Fair is ₹ 95.54. With spreads, a gain may start only above ₹ 96.00 or below ₹ 95.17.', look: 'a range without a gain around the fair rate', why: 'spreads in the exchange rates and in interest' },
  { says: 'A forward contract with an option on the day lets me walk away if the spot rate is better.', verdict: 'Wrong', reason: 'The option is about the **day**, and not about the deal. The customer must deliver or take the money at the agreed rate by the last day.', example: 'Agreed: US $ 50,000 at ₹ 92.60 on any day of June. If the spot rate is ₹ 94 in June, the dollars go for ₹ 92.60 all the same.', look: 'choice of the day only, the deal is binding', why: 'a right to drop the deal is a currency option with a premium' },
  { says: 'If I may choose the day, the bank gives me the average of the two forward rates.', verdict: 'Wrong', reason: 'The bank does not know the day and must be **safe on each one**. So it takes the end of the period that is worse for the customer.', example: 'Bids of ₹ 92.60 for two and ₹ 92.91 for three months: an exporter gets ₹ 92.60.', look: 'worse end of the period counts', why: 'the customer may come on the day that hurts the bank' },
  { says: 'With interest for several years, we must raise the growth factors to a power, and not multiply the rates by the years.', verdict: 'Right', reason: 'With yearly compounding, **interest earns interest** in both currencies.', example: 'Three years at 8% and 4%, spot ₹ 92: 92 × (1.08 ÷ 1.04) to the power of 3 = ₹ 103.03. With simple interest it would be ₹ 101.86.', look: 'powers for several years', why: 'interest on interest in both currencies' },
  { says: 'The importer who bought dollars forward at a premium has thrown money away, as the spot rate was lower.', verdict: 'Half right', reason: 'In the end, spot was cheaper. But on the day of the contract **nobody knew this**. The premium bought certainty, and the rupees stayed in the bank and earned interest until the payment.', example: 'Forward ₹ 92.90, spot at the end ₹ 91.50: ₹ 1.40 more for a dollar. With spot at ₹ 95, it would have been ₹ 2.10 less.', look: 'judged with knowledge of a later day', why: 'cover fixes a price and is no bet on the best one' },
];

const LETTER = 'abcd';
const ORDER = { Right: 0, Wrong: 1, 'Half right': 2 } as const;
function build(rng: Rng): DeskSheet {
  const some = (v: Remark['verdict'], k: number) => rng.shuffle(REMARKS.filter((r) => r.verdict === v)).slice(0, k);
  const four = rng.shuffle([...some('Right', 1), ...some('Half right', 1), ...some('Wrong', 2)].sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict]));
  return {
    prompt: {
      text: `At the counter for foreign exchange, four customers make these remarks:\n${four.map((r, i) => `(${LETTER.charAt(i)}) “${r.says}”`).join('\n')}\n\nJudge each remark: is it right, wrong or half right? Give the reason, and show it with a short example in figures.\n\nThen explain step by step how a bank that sells dollars for delivery in one year can fix its price today, without any view of the future.`,
    },
    conventions: ['Your figures may differ from those in the answer, as long as they show the same point.'],
    checkpoints: [],
    answer: [
      ...four.map((r, i) => ({ text: `**(${LETTER.charAt(i)}) ${r.verdict}.**\n- **Reason:** ${r.reason}\n- **Example:** ${r.example}` })),
      { text: '**How the bank fixes its price**\n- **Today** it borrows rupees, buys dollars with them at the spot rate and lends the dollars until the day of delivery.\n- **It buys** a little less than it has sold, as interest is added until then.\n- **On the day** it gets the dollars back with interest and hands them to the customer. With the rupees of the customer it pays back its loan with interest.\n- **The price** must cover this loan: spot rate × growth of the rupee ÷ growth of the dollar, and a margin for the bank.\nEverything in it is known today. So a forward rate says how two interest rates differ, and nothing about hopes or fears of the bank.' },
    ],
    guide: [
      ...four.flatMap((r, i) => [step(0.5, `Remark (${LETTER.charAt(i)}): ${r.verdict.toLowerCase()}, ${r.look}`), step(0.5, `Remark (${LETTER.charAt(i)}): ${r.why}`), step(0.5, `Remark (${LETTER.charAt(i)}): an example in figures that fits`)]),
      step(1, 'Price of the bank: loan in rupees, purchase and deposit of dollars today, so spot rate and two interest rates'),
    ],
    watch: [
      'Begin each part with the verdict in one or two words.',
      '“Half right” needs both halves: say what holds and what does not.',
      'Keep examples round. One line of figures is enough.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((r) => s.prompt.text.includes(`“${r.says}”`));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 13
    && used.every((r) => {
      const letter = (s.prompt.text.split('\n').find((l) => l.includes(r.says)) ?? '').slice(0, 3);
      return s.answer.some((a) => a.text.startsWith(`**${letter} ${r.verdict}.**`) && a.text.includes(r.reason)) && s.guide.some((g) => g.text.includes(r.look)) && s.guide.some((g) => g.text.includes(r.why));
    });
}

export const theoryUnit = unitsFor('R15')(4, 'Remarks at the counter for foreign exchange', 'Four remarks on premiums, points, cover and open days: right, wrong or half right, with a reason and an example; and how a bank fixes a forward price today', { build, verify });
