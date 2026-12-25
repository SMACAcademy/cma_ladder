/** V18.d4: a case of words. Four remarks on charts from an evening class, each to be judged with a reason, and the difference from fundamental analysis. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const PLACES = ['an evening class in Kochi', 'a savings club in Nagpur', 'a college in Shillong', 'a reading group in Mysuru', 'a retirement home in Dehradun'] as const;

interface Remark { say: string; verdict: string; reason: string; look: string }
const REMARKS: readonly Remark[] = [
  { say: 'All news is already in the price. So the chart tells us all that we need to know about the next move.', verdict: 'The conclusion does not follow', reason: 'If all news is in the price, only new facts can move it, and these are not yet known. The belief that everything is in the price speaks against forecasts from a chart rather than for them. Chart readers need a second belief: that prices move in trends, as news spreads slowly or crowds overdo things.', look: 'if all news is in the price, only fresh news moves it; trends are a separate belief' },
  { say: 'Dow theory shows the highest and the lowest point of the market in time.', verdict: 'Wrong', reason: 'It calls a turn only after a lower high and a lower low, or the other way round, and asks a second average to confirm. By then a good part of the move is over. It says nothing on how far or how long a trend will run.', look: 'signals come after the turn and need confirmation' },
  { say: 'A share with a strength index of 80 must fall soon.', verdict: 'Wrong', reason: 'The index says that gains have far outweighed losses over some days. In a strong rise it can stay above 70 for weeks. “Overbought” describes the past and sets no date.', look: 'the index measures past speed and can stay high in a trend' },
  { say: 'An exponential average is better than a simple one, as it reacts faster.', verdict: 'Only half right', reason: 'It gives the newest price more weight, so it reacts faster. But it also reacts to moves that mean nothing, and so gives more false signals. Neither kind foresees anything. Both are worked out from past prices.', look: 'faster reaction is bought with more false signals' },
  { say: 'With Elliott waves, one can always explain what the market has done.', verdict: 'Right, and this is the weakness', reason: 'Each wave is made of smaller waves, so a count that fits can nearly always be found afterwards. Two readers often count in different ways. A method that explains every outcome cannot be shown to be wrong, and foretells little.', look: 'counts fit afterwards, and readers differ' },
  { say: 'A support level holds because so many traders look at it.', verdict: 'Partly right', reason: 'If many traders place orders to buy near a price, a small fall may indeed stop there. But news on the company weighs more, and if the price breaks through, the same traders sell to limit their loss, and the fall gets faster.', look: 'orders near the level can help, but news and exits can break it' },
  { say: 'If the index rises, most shares have risen.', verdict: 'Wrong', reason: 'An index weighted by market value follows its largest members. It can rise while most shares fall. The advance–decline line shows this: it adds up rising less falling shares.', look: 'large members carry the index; the advance–decline line shows breadth' },
  { say: 'My uncle has lived on chart trading for twenty years. That is proof enough.', verdict: 'Wrong', reason: 'Among very many traders, some do well for years by luck. Those who lost have stopped and are not heard of. A proof needs a rule fixed beforehand, all its results after costs, and a comparison with holding.', look: 'survivors are seen, losers are not; a fair test is needed' },
  { say: 'Studies show that last year’s winners tend to go on winning for a while. So charts work.', verdict: 'Only half right', reason: 'Momentum has been found in many markets, on average and over some months. But it has had sharp setbacks, frequent trading eats a part of it, and it says nothing for patterns such as flags or heads with shoulders.', look: 'momentum holds on average, with setbacks and costs, and does not prove patterns' },
];

function build(rng: Rng): DeskSheet {
  const place = rng.pick(PLACES);
  const four = rng.shuffle([...REMARKS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `At ${place}, a guest speaks about charts. In the talk that follows, four remarks are made:\n${four.map((r, i) => `(${letter(i)}) “${r.say}”`).join('\n')}\n\nJudge each remark and give your reasons (1½ marks each).\n(e) In one or two sentences, say how the question of technical analysis differs from that of fundamental analysis (1 mark).`,
    },
    conventions: ['Two to four sentences for each remark are enough.'],
    checkpoints: [],
    answer: [
      ...four.map((r, i) => ({ text: `**(${letter(i)}) ${r.verdict}.** ${r.reason}` })),
      { text: '**(e) Two questions**\nFundamental analysis asks what a share is worth, from the economy, the industry and the company. Technical analysis asks where the price is heading, from past prices and volume alone. A share can be priced below its estimated value and still be falling, so the two can give different answers without a contradiction.' },
    ],
    guide: [
      ...four.flatMap((r, i) => [step(0.5, `Remark (${letter(i)}), verdict: ${r.verdict.charAt(0).toLowerCase()}${r.verdict.slice(1)}`), step(1, `Remark (${letter(i)}), reasons: ${r.look}`)]),
      step(1, 'Value from the business against direction from past prices'),
    ],
    watch: [
      'Judge the remark that is written there. A list of all indicators earns nothing.',
      'A remark can be right in its first half and wrong in its second. Say which half you mean.',
      'Avoid “always” and “never” in your own answer, unless you can defend them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((r) => s.prompt.text.includes(r.say));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((r) => s.answer.some((a) => a.text.includes(r.reason) && a.text.includes(`${r.verdict}.**`)) && s.guide.some((g) => g.text.endsWith(r.look)));
}

export const remarksUnit = unitsFor('V18')(4, 'An evening about charts', 'Four remarks on technical analysis, each judged with reasons, and the difference from fundamental analysis', { build, verify });
