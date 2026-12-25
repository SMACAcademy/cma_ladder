/** R04.d4: a case without figures. Four sentences from a leaflet to correct, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Claim { said: string; name: string; reply: string }
const CLAIMS: readonly Claim[] = [
  { said: 'Whoever buys an option enters into a duty, just as with a forward contract.', name: 'Right and duty', reply: 'The buyer has a right and may let it lapse. Only the writer has a duty. A forward contract binds both sides, and so it costs no premium at the start.' },
  { said: 'Writing calls without holding the shares is safe, since most calls lapse.', name: 'Naked calls', reply: 'The loss of such a writer has no limit, as the shares may have to be bought at any price. Many small premiums can be lost in one jump of the share.' },
  { said: 'An option in the money is an option in profit.', name: 'In the money', reply: 'In the money means only that immediate use would bring something. The holder has a profit only if this is more than the premium that was paid.' },
  { said: 'Buyers of options can sleep well: they cannot lose much.', name: 'Loss of the buyer', reply: 'The loss ends at the premium, but this is the whole sum put in. It is lost each time the option ends out of the money, which is common.' },
  { said: 'A put is a contract for people who believe that the share will rise.', name: 'Use of a put', reply: 'The holder of a put gains when the share falls. The writer of a put hopes for a share that stays or rises.' },
  { said: 'A holder of a call who needs money should use the call as soon as it is in the money.', name: 'Early use', reply: 'Early use brings the inner value only. A sale of the option also brings its time value. On a share without dividend, an American call should not be used early.' },
  { said: 'When a share becomes riskier, its options lose value.', name: 'Volatility', reply: 'Larger swings make calls and puts dearer. The holder gains from a large move in one direction and loses only the premium in the other.' },
  { said: 'Shareholders who write calls on their shares are protected against a fall.', name: 'Covered calls', reply: 'The premium softens a fall by a small sum, and below that the whole loss remains. A bought put sets a floor. A written call only sets a cap.' },
  { said: 'An option that is out of the money is worth nothing and should cost nothing.', name: 'Time value', reply: 'Its inner value is nil, but until the last day the share can still move far enough. For this chance buyers pay the time value.' },
  { said: 'European options can be traded in Europe only, American ones in America only.', name: 'European and American', reply: 'The names tell when an option may be used: on the last day only, or on any day up to it. Both kinds are traded in many countries.' },
];
interface Part { ask: string; title: string; points: readonly [string, string][] }
const SECOND: readonly Part[] = [
  {
    ask: '(b) A client asks why the exchange wants margin from writers but not from buyers who have paid in full. Answer with three points. (3 marks)', title: '(b) Margin for writers only',
    points: [
      ['The buyer owes nothing more', 'The premium has been paid. Whatever the share does, the buyer never has to pay again.'],
      ['The writer still has to perform', 'If the option is used, the writer must deliver or pay. The sum is not known today and can be many times the premium.'],
      ['The margin protects the other side', 'The exchange stands between both. It asks for more when the share moves against the writer, so that the holder is paid even if the writer fails.'],
    ],
  },
  {
    ask: '(b) A client holds shares and must choose between a dear put near the share price and a cheap put far below it. Give three points for the choice. (3 marks)', title: '(b) Which put?',
    points: [
      ['The floor', 'The dear put lets the client sell at a higher price. With the cheap one the client bears the first part of a fall.'],
      ['The cost', 'The premium is lost if the share does not fall. Paid again every few months, a dear put takes away a large part of the gains.'],
      ['The need', 'What loss can the client bear on the day the money is needed? The cheapest put whose floor is high enough for that is a sensible choice.'],
    ],
  },
  {
    ask: '(b) A client compares two calls on the same share with the same exercise price, one for two months and one for six. Both are American. Give three points on their premiums. (3 marks)', title: '(b) Two months or six',
    points: [
      ['The longer one is never worth less', 'Its holder can do all that the holder of the shorter one can do, and has four more months.'],
      ['The difference is time value', 'Both have the same inner value today. The longer one leaves more room for a large rise, and the exercise price can be paid later.'],
      ['Time value melts', 'If the share stands still, both lose value each day. Most of the time value goes in the last weeks, so the shorter call loses it sooner.'],
    ],
  },
];
const FIRMS = ['Saralata Savings', 'Dakshin Broking', 'Pragati Wealth Desk', 'Arunima Securities', 'Neelima Money Guide'] as const;

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(FIRMS);
  const four = rng.shuffle(CLAIMS).slice(0, 4);
  const second = rng.pick(SECOND);
  return {
    prompt: {
      text: `${firm} has drafted a leaflet on options for its clients. A member of the team who knows the subject has marked these four sentences:\n${four.map((c, i) => `${i + 1}. “${c.said}”`).join('\n')}\n\n(a) Say what is wrong in each sentence, and why. (4 marks)\n${second.ask}`,
    },
    conventions: ['Answer in full sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The four sentences**', ...four.map((c, i) => `${i + 1}. **${c.name}.** ${c.reply}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map(([a, b], i) => `${i + 1}. **${a}.** ${b}`)].join('\n') },
    ],
    guide: [...four.map((c, i) => step(1, `Sentence ${i + 1} put right: ${c.name.charAt(0).toLowerCase()}${c.name.slice(1).replace('European and american', 'European and American')}`)), ...second.points.map(([a]) => step(1, `Part (b): ${a.charAt(0).toLowerCase()}${a.slice(1)}`))],
    watch: [
      'Name the error first, then give the reason. A bare “wrong” earns little.',
      'Ask of each sentence: is it about the buyer or about the writer?',
      'Never write that a loss is small without saying how much of the money put in it is.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const quoted = CLAIMS.filter((c) => s.prompt.text.includes(`“${c.said}”`));
  const first = s.answer[0]?.text ?? '';
  const second = SECOND.find((p) => s.prompt.text.includes(p.ask));
  return quoted.length === 4 && quoted.every((c) => first.includes(c.reply)) && second !== undefined && second.points.every(([, b]) => (s.answer[1]?.text ?? '').includes(b)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('R04')(4, 'A leaflet on options with four slips', 'Correcting four sentences on rights, losses and premiums, then margin, the choice of a put, or time', { build, verify });
