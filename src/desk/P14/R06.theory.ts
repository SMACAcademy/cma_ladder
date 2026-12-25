/** R06.d4: a case without figures. Remarks of a new colleague to set right, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Remark { says: string; short: string; right: string }
const REMARKS: readonly Remark[] = [
  { says: 'Parity can tell me whether the call is cheap.', short: 'cheap only beside the put', right: 'It tells only whether the call is cheap beside the put. Both can be too dear at the same time, for example if the market expects too large swings.' },
  { says: 'I need the chance of a rise before I can value anything on a tree.', short: 'no real chance needed', right: 'The real chance is not needed. The option is copied with shares and a loan, and the copy costs the same whatever anyone expects.' },
  { says: 'Risk-neutral means that we assume investors do not mind risk.', short: 'a way of calculating, no belief', right: 'It is only a way of calculating. Investors may dislike risk as much as they want. Their dislike is already in the share price, and the copy starts from this price.' },
  { says: 'Our American put is in the money, so we should use it at once.', short: 'compare use with keeping', right: 'Being in the money is not enough. The put should be used only if this brings more than keeping it, that is, if the interest on the exercise price outweighs the remaining chance.' },
  { says: 'The share pays a dividend next month. That does not matter for European options.', short: 'dividend lowers the call', right: 'It does matter. The share price falls by about the dividend, and holders of options do not receive it. The call is worth less and the put more.' },
  { says: 'Once the copy of an option has been bought, we can forget about it.', short: 'the copy must be adjusted', right: 'The number of shares fits only one step. After each move it has to be worked out again and adjusted, or the copy no longer pays what the option pays.' },
  { says: 'Parity is off by one rupee, so there is a sure gain of one rupee.', short: 'costs first', right: 'Dealing costs of several trades, margin and the charge for borrowing shares come first. Small gaps are normal and bring nothing.' },
  { says: 'A tree with two steps is good enough for a six-month option.', short: 'too few steps', right: 'It shows the method, but the real share has many possible prices. With more and shorter steps the value settles down close to that of the Black-Scholes model.' },
];
interface Part { ask: string; title: string; points: readonly [string, string][] }
const SECOND: readonly Part[] = [
  {
    ask: '(b) Explain in three steps why a call with a deposit and a share with a put must cost the same, if options are European and no dividend is due. (3 marks)', title: '(b) Why the baskets cost the same',
    points: [
      ['Above the exercise price', 'The deposit pays for the use of the call, and a share is left. In the other basket the put lapses, and the share is left too.'],
      ['Below the exercise price', 'The call lapses, and the deposit of the size of the exercise price is left. In the other basket the put turns the share into the same sum.'],
      ['Same end, same price', 'If one basket were cheaper today, dealers would buy it, sell the other and keep the difference. Their trades move the prices until the gap has gone.'],
    ],
  },
  {
    ask: '(b) Why is an American call on a share without dividend not used early, while an American put may be? Give three points. (3 marks)', title: '(b) Early use of calls and puts',
    points: [
      ['Time value is given up', 'Whoever uses an option early gets the inner value only. A sale of the option would bring the time value as well.'],
      ['The call: paying sooner', 'The holder would pay the exercise price earlier than needed and lose the interest on it. So nothing speaks for early use.'],
      ['The put: receiving sooner', 'The holder gets the exercise price earlier and earns interest on it. After a deep fall this can outweigh the small time value that is left.'],
    ],
  },
  {
    ask: '(b) A dealer sees a gap in put-call parity on the screen. Name three things to check before trading on it, and say why. (3 marks)', title: '(b) Before trading on a gap',
    points: [
      ['Dividends', 'A dividend before the last day lowers the call side that parity asks for. A forgotten dividend looks like a gap.'],
      ['Kind of option and prices of one moment', 'The equation is for European options with the same exercise price and date. Quotes that are some minutes old may show a gap that no longer exists.'],
      ['Costs and the short sale', 'Three or four trades cost money, margin has to be paid in, and a share to be sold short must first be found and borrowed.'],
    ],
  },
];
const HOUSES = ['Swarnim Broking', 'Tungabhadra Securities', 'Nakshatra Wealth', 'Vasanta Capital Desk'] as const;

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(REMARKS).slice(0, 4);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `A new colleague at ${rng.pick(HOUSES)} makes four remarks about the value of options:\n${four.map((r, i) => `- Remark ${i + 1}: “${r.says}”`).join('\n')}\n\n(a) Each remark is wrong or says too much. Set each one right and give the reason. (4 marks)\n${second.ask}` },
    conventions: ['Answer in full sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four remarks**', ...four.map((r, i) => `${i + 1}. ${r.right}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map(([a, b], i) => `${i + 1}. **${a}.** ${b}`)].join('\n') },
    ],
    guide: [...four.map((r, i) => step(1, `Remark ${i + 1}: ${r.short}, with the reason`)), ...second.points.map(([a]) => step(1, `Part (b): ${a.charAt(0).toLowerCase()}${a.slice(1)}`))],
    watch: [
      'Do not stop at “wrong”. Say what is right and why.',
      'Go back to the copy: what does it cost, and does the remark change this cost?',
      'Name the conditions: European or American, dividend or none.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const asked = REMARKS.filter((r) => s.prompt.text.includes(`“${r.says}”`));
  const second = SECOND.find((p) => s.prompt.text.includes(p.ask));
  return asked.length === 4 && asked.every((r) => (s.answer[0]?.text ?? '').includes(r.right)) && second !== undefined && second.points.every(([, b]) => (s.answer[1]?.text ?? '').includes(b)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('R06')(4, 'Four remarks about the value of options', 'Setting remarks right, then the two baskets, early use, or checks before an arbitrage', { build, verify });
