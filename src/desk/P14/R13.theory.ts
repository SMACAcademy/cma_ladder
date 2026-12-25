/** R13.d4: a case of words. Four notes of a trainee in the dealing room; for each a verdict, the reason, and what to write instead. */
import type { Rng } from '@/generators/rng';
import { pickBank, step, unitsFor } from './R13.kit';
import type { DeskSheet } from '../types';

interface Note { says: string; verdict: 'right' | 'wrong' | 'right in part'; reason: string; better: string; look: string; why: string }
export const NOTES: readonly Note[] = [
  { says: '“A customer wants to sell pounds. I look for the ask, since the customer asks us for a price.”', verdict: 'wrong', reason: 'Bid and ask are the rates of the **bank**. The bank buys the pounds here, and it buys at the bid.', better: 'A customer who sells the base currency gets the bid.', look: 'wrong, the bid applies', why: 'both words belong to the bank, which buys here' },
  { says: '“₹ per US $ is a direct quotation, wherever it is used.”', verdict: 'right in part', reason: 'It is direct **in India**, as it gives home money for a unit of foreign money. For a bank in New York the same figures are an indirect quotation.', better: 'Whether a quotation is direct depends on the country in which it is used.', look: 'right in part, only from India', why: 'home currency decides, and it differs from place to place' },
  { says: '“We bought US $ 5 lakh forward today. I shall enter it in the exchange position in three months, when the dollars come.”', verdict: 'wrong', reason: 'The rate is fixed **today**, so the bank carries the risk of the rate from today on. Only the nostro account waits for three months.', better: 'Enter the deal today in the exchange position, and in the cash position on the day of delivery.', look: 'wrong, the deal counts today', why: 'risk of the rate begins when the rate is fixed' },
  { says: '“Our balance in New York is nil, so we have no risk of the dollar.”', verdict: 'wrong', reason: 'The balance is the **cash position**. The bank may have sold dollars forward, or may own bills that are paid abroad later.', better: 'Look at the exchange position for the risk, and at the balance for the payments.', look: 'wrong, the balance says nothing of the risk', why: 'forward deals and bills count in the exchange position' },
  { says: '“The dollar costs more forward than spot. So our dealers believe that it will rise.”', verdict: 'wrong', reason: 'A forward rate is mainly the spot rate with the **difference of two interest rates** added. A bank can quote a premium and still expect a fall.', better: 'The premium shows that interest is lower on the dollar than on the rupee. It is no view of the dealers.', look: 'wrong, a premium is no view', why: 'difference of the interest rates' },
  { says: '“A broker has the same risk as we have, for it quotes rates all day.”', verdict: 'wrong', reason: 'A broker only **brings two banks together** and is paid a commission. The currency never belongs to it. A market maker must deal at its own rates and is left with a position.', better: 'Market makers carry the risk of the rate, brokers do not.', look: 'wrong, no position of its own', why: 'commission for bringing two sides together' },
  { says: '“If the rupee moves from 90 to 95 for one dollar, the dollar has gained as many per cent as the rupee has lost.”', verdict: 'wrong', reason: 'The base differs. The dollar gains 5 ÷ 90 = 5.56%. The rupee brought 1 ÷ 90 of a dollar and now brings 1 ÷ 95: a loss of 5.26%.', better: 'Always say of which currency a per cent figure speaks.', look: 'wrong, 5.56% against 5.26%', why: 'two bases for one move' },
  { says: '“The account of our bank at a bank in Frankfurt is our nostro account. For the bank in Frankfurt it is a vostro account.”', verdict: 'right', reason: 'It is **one account with two names**: “ours with you” from here, “yours with us” from there.', better: 'If a third bank speaks of it, it is a loro account.', look: 'right, one account and two names', why: 'point of view of each bank' },
  { says: '“An exporter who sells the dollars of the next three months forward is a speculator, because no dollar has come in yet.”', verdict: 'wrong', reason: 'The exporter **will get** the dollars from sales. The forward deal takes away a risk that is there already, and this is hedging.', better: 'It would be speculation to sell dollars that will never come in, on a view of the rate.', look: 'wrong, this is hedging', why: 'a risk that exists already is taken away' },
  { says: '“A narrow spread is always best for a customer. So I send every customer to the bank with the narrowest one.”', verdict: 'wrong', reason: 'A customer mostly deals on **one side only**. Another bank may have a wider spread and still the highest bid or the lowest ask.', better: 'Compare bids for a seller and asks for a buyer, with all charges counted in.', look: 'wrong, one side counts', why: 'highest bid for a seller, lowest ask for a buyer' },
];

const LETTER = 'abcd';
function build(rng: Rng): DeskSheet {
  const four = rng.shuffle([...NOTES]).slice(0, 4);
  return {
    prompt: {
      text: `A trainee in the dealing room of ${pickBank(rng)} has written down four things that seemed clear on the first day:\n${four.map((x, i) => `(${LETTER.charAt(i)}) ${x.says}`).join('\n')}\n\nJudge each note: is it right, wrong, or right in part? Give the reason and write down a better sentence, or a useful addition if the note is right.\n\nThen explain in a few sentences what a bank does with a currency that customers have sold to it, and how it earns money with this.`,
    },
    conventions: ['No figures have to be worked out beyond those in your reasons.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${LETTER.charAt(i)}) ${x.verdict.charAt(0).toUpperCase() + x.verdict.slice(1)}.**\n- **Reason:** ${x.reason}\n- **Better:** ${x.better}` })),
      { text: '**What the bank does with it**\nA bank buys at its bid from exporters and sells at its ask to importers. As far as both meet on one day, it earns the spread and keeps no risk. What is left over makes it overbought or oversold. It sells or buys this rest in the market among banks, where spreads are far narrower than for customers. A small rest may be kept on a view of the rate, within limits set by the bank. So most of the income is the spread, for the service and for the risk of a few minutes or hours. Income from an open position can turn into a loss.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Note (${LETTER.charAt(i)}): ${x.look}`), step(1, `Note (${LETTER.charAt(i)}): ${x.why}, and a better sentence`)]),
      step(1, 'Bank: spread on matched deals, the rest passed on in the market among banks, limits for what is kept'),
    ],
    watch: [
      'Give the verdict first, in one word.',
      'A reason that only repeats the note in other words earns nothing.',
      '“Right in part” needs both halves: where it holds, and where it does not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = NOTES.filter((x) => s.prompt.text.includes(x.says));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.reason) && a.text.includes(x.better)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('R13')(4, 'First day in the dealing room', 'Four notes of a trainee judged, corrected and explained, and how a bank earns with currencies', { build, verify });
