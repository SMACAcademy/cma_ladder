/** R17.d4: a case of words. Four firms, four needs: which contract fits, why, and which one looks right but is not. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './R13.kit';

type Way = 'Currency futures' | 'Currency option' | 'Currency swap' | 'Forward contract';
export interface Need { firm: string; need: string; way: Way; how: string; reason: string; not: string; key: string }
export const NEEDS: readonly Need[] = [
  { firm: 'Palash Papers', need: 'has a loan of € 40,00,000 for five years with yearly interest in euros. All its sales are in rupees.', way: 'Currency swap', how: 'Swap the euro debt into a rupee debt for the whole time.', reason: 'One contract covers each payment of interest and the capital at the end, all at the rate of the start.', not: 'Forward contracts would have to be made for each date, and are hard to get for five years.', key: 'one contract for interest and capital over five years' },
  { firm: 'Gomti Glass', need: 'has income in dollars from a pipeline contract for six years, but has borrowed rupees for the pipes at a good rate.', way: 'Currency swap', how: 'Swap the rupee debt into a dollar debt.', reason: 'The dollars that come in then serve the debt. Income and interest are in the same currency.', not: 'To sell each receipt with futures would mean new contracts every few months for six years, each with a margin.', key: 'debt moved into the currency of the income' },
  { firm: 'Nilgiri Bridges', need: 'has made an offer for a bridge in Oman at a price in dollars. The buyer decides in three months.', way: 'Currency option', how: 'Buy a put on the dollars of the offer.', reason: 'The receipt may never come. If the offer fails, the right lapses or brings a gain, and only the premium is lost.', not: 'Sold futures or a forward sale would be an open position if the offer failed.', key: 'the receipt is not certain' },
  { firm: 'Mayura Toys', need: 'owes dollars in four months. Its rivals do not cover. If the dollar fell, they would cut prices, and a firm bound at a high rate could not follow.', way: 'Currency option', how: 'Buy a call on the dollars that are owed.', reason: 'The call sets a highest cost, and the firm can still use a cheaper dollar to match its rivals.', not: 'A forward contract gives safety against the bank’s rate, but not against cheaper rivals.', key: 'a ceiling with the chance of a cheaper dollar' },
  { firm: 'Teesta Traders', need: 'gets small sums in dollars each week, about US $ 50,000 a month. It wants fixed rates, watches prices daily and wants to be free to change its position at any time.', way: 'Currency futures', how: 'Sell futures month by month for the sum that is expected for certain.', reason: 'Small lots, open prices and an easy way out on any trading day fit this need. The firm can handle a margin.', not: 'A bank asks for a wider spread on many small forward contracts, and closing them early is a matter of its terms.', key: 'small lots and a way out on each day' },
  { firm: 'Sharada Seeds', need: 'will buy US $ 2,00,000 in June. Banks see it as a weak customer and ask for a large deposit for a forward contract. It has cash for a margin and for daily losses.', way: 'Currency futures', how: 'Buy futures that end soon after the day of payment.', reason: 'On an exchange, the margin takes the place of a check of credit. All pay the same.', not: 'A swap is meant for loans over years, and not for one payment.', key: 'margin instead of credit with a bank' },
  { firm: 'Ekta Engines', need: 'must pay £ 3,17,450 on 19 August. The sum and the day are fixed. It has no cash to spare before this day and no staff to watch prices.', way: 'Forward contract', how: 'Buy the pounds forward from its bank for this sum and this day.', reason: 'It fits to the last pound and to the day, and nothing is paid before.', not: 'Futures come in lots and need a margin and cash for daily losses.', key: 'odd sum, fixed day, no cash on the way' },
  { firm: 'Vasundhara Mills', need: 'will get CHF 85,000 on 7 May for looms that have been delivered. The buyer has always paid on time. The exchange has no contract on this currency.', way: 'Forward contract', how: 'Sell the Swiss francs forward to its bank.', reason: 'A bank quotes many currencies and any day. The receipt is as good as certain.', not: 'A hedge with futures on another currency would leave the gap between the two currencies open.', key: 'currency without futures, certain receipt' },
];
const ORDER: readonly Way[] = ['Currency futures', 'Currency option', 'Currency swap', 'Forward contract'];
const LETTER = 'abcd';

function build(rng: Rng): DeskSheet | null {
  const four = rng.shuffle(ORDER.map((w) => rng.pick(NEEDS.filter((n) => n.way === w))));
  return {
    prompt: {
      text: `Four firms ask for advice on their money abroad.\n${four.map((n, i) => `(${LETTER.charAt(i)}) **${n.firm}** ${n.need}`).join('\n')}\n\nFor each firm, choose one of these: currency futures, currency option, currency swap, forward contract. Say what exactly it should do, give the main reason, and name another contract that looks close but fits less well.\n\nThen set currency futures and forward contracts side by side in four points.`,
    },
    conventions: ['Each kind of contract fits one of the four firms best. No figures are asked for.'],
    checkpoints: [],
    answer: [
      ...four.map((n, i) => ({ text: `**(${LETTER.charAt(i)}) ${n.firm}: ${n.way.toLowerCase()}.**\n- **What to do:** ${n.how}\n- **Reason:** ${n.reason}\n- **Fits less well:** ${n.not}` })),
      {
        text: '**Futures and forward contracts side by side**',
        tables: [{
          head: ['Point', 'Currency futures', 'Forward contract'],
          rows: [
            ['Sum and day', 'Fixed lots, a few dates', 'Any sum, any day'],
            ['Where', 'On an exchange, prices open to all', 'With a bank, price agreed in private'],
            ['If one side fails', 'Clearing house stands between', 'Each side bears the risk of the other'],
            ['Cash on the way', 'Margin and daily settlement', 'Usually none until the day'],
            ['Way out', 'Opposite deal on any trading day', 'Only on terms agreed with the bank'],
          ],
        }],
      },
    ],
    guide: [
      ...four.map((n, i) => step(1, `(${LETTER.charAt(i)}) ${n.way}: ${n.key}`)),
      step(1, 'For at least two firms, a close contract named with its flaw'),
      step(1, 'Futures against forward contracts: sum, day and place of dealing'),
      step(1, 'Futures against forward contracts: risk of the other side, cash on the way or way out'),
    ],
    watch: [
      'Ask three questions: is the sum certain, is it one payment or many years, and is there cash for a margin?',
      'Name the side as well. “Use an option” is only half an answer. Say call or put.',
      'A premium buys a right. A margin is a security and is paid back, less losses.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = NEEDS.filter((n) => s.prompt.text.includes(n.need));
  return used.length === 4 && new Set(used.map((n) => n.way)).size === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 7
    && used.every((n) => {
      const letter = (s.prompt.text.split('\n').find((l) => l.includes(n.need)) ?? '').slice(0, 3);
      return s.answer.some((a) => a.text.startsWith(`**${letter} ${n.firm}: ${n.way.toLowerCase()}.**`) && a.text.includes(n.reason)) && s.guide.some((g) => g.text === `${letter} ${n.way}: ${n.key}`);
    });
}

export const theoryUnit = unitsFor('R17')(4, 'Four firms and four contracts', 'Futures, option, swap or forward contract for four needs, each with a reason and a contract that fits less well, and futures against forward contracts', { build, verify });
