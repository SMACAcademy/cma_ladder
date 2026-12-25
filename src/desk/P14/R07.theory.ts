/** R07.d4: a case without figures. Four things that happened to options, the Greek behind each, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Event { says: string; name: string; why: string }
const EVENTS: readonly Event[] = [
  { says: 'The share rose by one rupee. My bought put lost about forty paise.', name: 'Delta', why: 'It gives the change in the value of an option for one rupee of the share. For a bought put it lies between −1 and nil, here at about −0.4.' },
  { says: 'We covered our written calls in the morning. By noon the share had run up, and we held too few shares.', name: 'Gamma', why: 'It gives the change in delta as the share moves. After a rise each call needs more shares as cover.' },
  { says: 'The share has stood still for two weeks, and my call at the money is worth less each day.', name: 'Theta', why: 'It gives the effect of time. The chance of a large move gets smaller with each day, and the time value melts.' },
  { says: 'The results are out. The share is where it was, but both my call and my put fell sharply.', name: 'Vega', why: 'It gives the effect of volatility. After the news the market expects smaller swings, and this lowers calls and puts alike.' },
  { says: 'The central bank raised its rate. The share did not move, but my call of two years gained a little and my put of two years lost.', name: 'Rho', why: 'It gives the effect of the rate. The present value of the exercise price falls. This helps the one who will pay it and hurts the one who will receive it.' },
  { says: 'We hold bought calls and puts, covered with shares. The share jumped, and we gained. I am told that a fall of the same size would have brought a gain too.', name: 'Gamma', why: 'Bought options have a gamma above nil. The gain of the options grows faster than the loss on the cover, in both directions.' },
  { says: 'Our bank writes options and covers them. In a calm month we earn a little on almost every day.', name: 'Theta', why: 'The time value of written options melts in favour of the writer. It is the pay for the risk of large moves.' },
];
interface Part { ask: string; title: string; points: readonly [string, string][] }
const SECOND: readonly Part[] = [
  {
    ask: '(b) A client wants to value an American put on a share that pays a large dividend. Name three points in which the basic Black-Scholes formula does not fit, and say what to do about each. (3 marks)', title: '(b) Where the basic formula does not fit',
    points: [
      ['Early use', 'The formula knows only the last day. An American put can be worth more if it is used earlier. A tree can test this at every point.'],
      ['Dividend', 'The basic formula assumes none. The present value of the dividend has to be taken off the share price, in the logarithm and in the last line.'],
      ['Steady volatility and no jumps', 'The price falls at once when the share goes ex dividend, and swings change over time. The result is an estimate and should be tested with other volatilities.'],
    ],
  },
  {
    ask: '(b) Explain implied volatility in three points: how it is found, what it tells, and what it does not tell. (3 marks)', title: '(b) Implied volatility',
    points: [
      ['How it is found', 'All inputs but volatility are known. One looks for the figure at which the model gives the quoted price, by trial or between two values.'],
      ['What it tells', 'It shows how large the swings are that the market expects up to the last day. A high figure means dear options.'],
      ['What it does not tell', 'It gives no direction and no chance of a rise. It is no proof either that an option is too dear, since the market may know more than past prices show.'],
    ],
  },
  {
    ask: '(b) In the Black-Scholes model the expected return of the share is missing. Explain in three points why this is no mistake. (3 marks)', title: '(b) No expected return in the model',
    points: [
      ['The option can be copied', 'Shares and a loan, adjusted all the time, bring the same as the option. So the option must cost what the copy costs.'],
      ['The view is in the share price', 'If investors expect more from the share, its price rises today. The model starts from this price and holds the view already.'],
      ['The risk is removed', 'Whoever holds the option and sells the copy bears no risk. Such a position earns the risk-free rate, whatever the share is expected to do.'],
    ],
  },
];
const DESKS = ['Swarnim Broking', 'Tungabhadra Securities', 'Nakshatra Wealth', 'Vasanta Capital Desk'] as const;

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(EVENTS).slice(0, 4);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `At the morning meeting of ${rng.pick(DESKS)} four people report what happened to their options:\n${four.map((e, i) => `- Report ${i + 1}: “${e.says}”`).join('\n')}\n\n(a) Name the Greek that explains each report best, and say why. A Greek may be needed more than once. (4 marks)\n${second.ask}` },
    conventions: ['Answer in full sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four reports**', ...four.map((e, i) => `${i + 1}. **${e.name}.** ${e.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map(([a, b], i) => `${i + 1}. **${a}.** ${b}`)].join('\n') },
    ],
    guide: [...four.map((e, i) => step(1, `Report ${i + 1}: ${e.name.toLowerCase()}, with the reason`)), ...second.points.map(([a]) => step(1, `Part (b): ${a.charAt(0).toLowerCase()}${a.slice(1)}`))],
    watch: [
      'Ask first what has changed: the share, the time, the swings or the rate.',
      'If the cover no longer fits after a move, think of gamma, not of delta.',
      'Say for whom it is good or bad: the holder or the writer.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const asked = EVENTS.filter((e) => s.prompt.text.includes(`“${e.says}”`));
  const second = SECOND.find((p) => s.prompt.text.includes(p.ask));
  return asked.length === 4 && asked.every((e) => (s.answer[0]?.text ?? '').includes(`**${e.name}.** ${e.why}`)) && second !== undefined && second.points.every(([, b]) => (s.answer[1]?.text ?? '').includes(b)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('R07')(4, 'Which Greek was at work?', 'Four reports from a trading desk, then limits of the formula, implied volatility, or the missing expected return', { build, verify });
