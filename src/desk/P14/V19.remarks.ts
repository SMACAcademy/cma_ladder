/** V19.d4: a case of words. Four remarks on a valuation by dividends, each to be judged with a reason, and a word on when another method serves better. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const PLACES = ['the research desk of a small broker in Pune', 'the investment committee of a pension fund in Chennai', 'a training week for new analysts in Bhopal', 'the board of a family office in Kolkata', 'an investors’ club in Coimbatore'] as const;

interface Remark { say: string; verdict: string; reason: string; look: string }
const REMARKS: readonly Remark[] = [
  { say: 'The model is of no use to us, since we sell our shares after three years and never see the later dividends.', verdict: 'Wrong', reason: 'The price after three years is what the next holder will pay for the dividends from then on. So the later dividends are in the value, whoever receives them. Three dividends plus the price of year 3 and all dividends for ever give the same figure, if the forecasts agree.', look: 'the selling price stands for the later dividends' },
  { say: 'Growth of 17% against a required return of 13% gives a value below nil. So the share is worthless.', verdict: 'Wrong', reason: 'The formula holds only if growth lies below the required return. Here it does not, so its result has no meaning. Growth of 17% may last for some years. These have to be valued one by one, with a modest lasting rate after them.', look: 'the condition of the formula is broken; stages are needed' },
  { say: 'If the company kept more of its profit, it would grow faster and the share would be worth more.', verdict: 'Right only under a condition', reason: 'Faster growth is paid for with lower dividends. The value rises only if the kept money earns more than holders require. If it earns the same, nothing changes. If it earns less, each rupee kept costs value.', look: 'return on kept money against the required return' },
  { say: 'To be on the safe side, we have used the average growth of the last three years, 11%, as the lasting rate.', verdict: 'Wrong, and far from safe', reason: 'Three good years say little about all later years. A company that grew by 11% for ever would outgrow the economy. The value also reacts very strongly to this rate, so a high guess is the most daring one, and not the safest.', look: 'past growth is no lasting rate, and the value reacts strongly to it' },
  { say: 'The company pays no dividend now, so its value by this model is nil.', verdict: 'Wrong', reason: 'What counts is all later dividends. If the first one is expected in year 5, the formula gives a value at the end of year 4, which is brought back to today. The result is uncertain, but it is not nil. If nobody can say when a payment will come, another method is needed.', look: 'later dividends count; the value is brought back from the year before the first one' },
  { say: 'With three stages in place of two, our estimate has become exact.', verdict: 'Wrong', reason: 'A middle stage can make the picture more lifelike, as growth seldom stops in one step. But it also adds two more guesses, the length and the rate of this stage. An estimate is no better than its inputs, and should be shown as a range.', look: 'more stages mean more guesses' },
  { say: 'The price went down by almost the whole dividend on the day it was no longer included. Holders have lost money.', verdict: 'Wrong', reason: 'The cash has left the company, so each share is worth less by about this amount. But holders have a claim on the dividend. Price and dividend together are as much as before, apart from taxes and other news of the day.', look: 'lower price plus dividend equals the earlier price' },
  { say: 'The market price implies growth of 10% for ever. The market must know something that we do not.', verdict: 'Only half right', reason: 'The market may indeed know more, or expect a few very good years. But growth of 10% for ever is hardly possible. So the figure is a warning to look again: at the required return, at the length of high growth, and at the price itself, which may be too high.', look: 'implied growth is a question and not a proof' },
  { say: 'The dividend has been raised each year, so we can rely on it. That the company borrowed to pay it does not matter.', verdict: 'Wrong', reason: 'A dividend that is not earned cannot grow for ever. Debt rises with each payment, until lenders refuse. The model needs a dividend that earnings and cash can carry. Here it has to be cut to that level first.', look: 'a dividend must be covered by earnings and cash' },
  { say: 'Our company keeps a third of its profit and puts it on deposit at 7%, while holders require 13%. No rupee is lost, but the shares are worth less than they could be.', verdict: 'Right', reason: 'Holders carry the risk of a share and require 13% for it. Money that stays in the company at 7% grows, but too slowly. Its present value at 13% is lower than the sum itself. If nothing better is planned with it, a higher payout would lift the value. A reserve for bad times can still be a fair reason to keep some of it.', look: 'kept money earns less than holders require' },
  { say: 'If the share just pays its dividend and its price grows as fast as the dividend, holders can still earn what they require.', verdict: 'Right', reason: 'The return has two parts: the dividend yield of next year and the growth of the price. With a yield of 5% and growth of 8%, holders earn 13%. The price need not grow by the whole 13%, as a part of the return is paid out.', look: 'return = dividend yield + growth of the price' },
];
/** Remarks that are not simply wrong: one of them is always asked. */
const SOUND = REMARKS.filter((r) => /^(Right|Only)/.test(r.verdict));
const FAULTY = REMARKS.filter((r) => !SOUND.includes(r));

function build(rng: Rng): DeskSheet {
  const place = rng.pick(PLACES);
  const four = rng.shuffle([...rng.shuffle([...SOUND]).slice(0, 1), ...rng.shuffle([...FAULTY]).slice(0, 3)]);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `At ${place}, valuations by dividends are on the table. In the talk about several companies, four remarks are made:\n${four.map((r, i) => `(${letter(i)}) “${r.say}”`).join('\n')}\n\nJudge each remark and give your reasons (1½ marks each).\n(e) For which kind of company would you value free cash flow in place of dividends? Give the reason (1 mark).`,
    },
    conventions: ['Two to four sentences for each remark are enough.'],
    checkpoints: [],
    answer: [
      ...four.map((r, i) => ({ text: `**(${letter(i)}) ${r.verdict}.** ${r.reason}` })),
      { text: '**(e) Free cash flow in place of dividends**\nFor a company whose dividend is far from what it could pay: it hoards cash, buys back shares, or pays more than it earns. Also for a buyer who will control the company and can change the payout. Free cash flow shows what is left for owners after investment, whether it is paid out or not.' },
    ],
    guide: [
      ...four.flatMap((r, i) => [step(0.5, `Remark (${letter(i)}), verdict: ${r.verdict.charAt(0).toLowerCase()}${r.verdict.slice(1)}`), step(1, `Remark (${letter(i)}), reasons: ${r.look}`)]),
      step(1, 'Company whose dividend differs from what it could pay, with the reason'),
    ],
    watch: [
      'Give the verdict first, then the reason. A formula alone does not judge a remark.',
      'Check three things each time: growth below the required return, growth that can last, a dividend that is earned.',
      'Some remarks are right only under a condition. Name the condition.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((r) => s.prompt.text.includes(r.say));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((r) => s.answer.some((a) => a.text.includes(r.reason) && a.text.includes(`${r.verdict}.**`)) && s.guide.some((g) => g.text.endsWith(r.look)));
}

export const remarksUnit = unitsFor('V19')(4, 'Remarks on a valuation', 'Four remarks on dividend models, each judged with reasons, and when free cash flow serves better', { build, verify });
