/** R05.d4: a case without figures. Four clients and the strategy that fits each, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Client { says: string; name: string; built: string; reason: string }
const CLIENTS: readonly Client[] = [
  { says: 'A ruling is due. The share will jump or crash, and I have no idea which. Premiums are still low.', name: 'Straddle', built: 'buy a call and a put with the same exercise price', reason: 'It gains from a large move in either direction. The loss ends at both premiums.' },
  { says: 'The next weeks will be wild. A crash looks likely to me, but a jump cannot be ruled out.', name: 'Strip', built: 'buy one call and two puts with the same exercise price', reason: 'It gains in both directions, and twice as fast after a fall.' },
  { says: 'Something big is coming, and I think it will be good news. I want to be safe if I am wrong about the direction.', name: 'Strap', built: 'buy two calls and one put with the same exercise price', reason: 'It gains in both directions, and twice as fast after a rise.' },
  { says: 'The share should gain a little, not more. A call alone is too dear for me.', name: 'Bull spread', built: 'buy an option with a lower exercise price and write one of the same kind with a higher one', reason: 'The written option pays for a part of the bought one. The rise that is given up is not expected anyway.' },
  { says: 'I expect the share to slip by a few per cent. I want to know my largest loss from the start.', name: 'Bear spread', built: 'buy an option with a higher exercise price and write one of the same kind with a lower one', reason: 'It gains from a moderate fall, and both gain and loss have a limit.' },
  { says: 'Nothing will happen to this share for months. I want to earn from that, but one surprise must not ruin me.', name: 'Butterfly', built: 'buy one option at each of two outer exercise prices and write two in the middle', reason: 'It gains most if the share stays in the middle. After a surprise only the net premium is lost.' },
  { says: 'I hold a large block of shares and may not sell for a year. A deep fall would hurt me. I have no cash for premiums and can do without a large rise.', name: 'Collar', built: 'keep the shares, buy a put below and write a call above the share price', reason: 'The premium of the call pays for the put. The result has a floor and a cap.' },
  { says: 'I would like a straddle, but it is too dear. I am ready to wait for a really huge move.', name: 'Strangle', built: 'buy a put with a lower and a call with a higher exercise price', reason: 'Both options are out of the money and so cheaper. The share has to move further before a gain begins.' },
];
interface Part { ask: string; title: string; points: readonly [string, string][] }
const SECOND: readonly Part[] = [
  {
    ask: '(b) One of the clients asks: “Why do I not simply write a straddle each month and live on the premiums?” Answer with three points. (3 marks)', title: '(b) Living on written straddles',
    points: [
      ['The loss has no limit', 'The written call is not covered. If the share runs far, the loss can be many times the premiums of one month.'],
      ['Many small gains prove little', 'Months without a large move are common, so the plan looks safe for a long time. One jump can take away the gains of years.'],
      ['Margin has to be found', 'The exchange asks for margin and calls for more when the share moves. A client without reserves may have to close the position at the worst moment.'],
    ],
  },
  {
    ask: '(b) Results at expiry are shown without dealing costs, margin and early use. Explain with one point each why this matters for strategies with several options. (3 marks)', title: '(b) What the tables leave out',
    points: [
      ['Dealing costs', 'They arise on every option, bought or written. A butterfly has four. A small largest gain can shrink to very little.'],
      ['Margin', 'Written options tie up money, even if a bought option limits the loss. The return on the money tied up is lower than the table suggests.'],
      ['Early use', 'With American options the other side may use the written option before expiry. The mixture then falls apart, and the client must act at once.'],
    ],
  },
  {
    ask: '(b) The day after a ruling the share has moved by 4%, yet a client’s straddle is worth less than before. Give three points that explain this. (3 marks)', title: '(b) A move, and still a loss',
    points: [
      ['The move was expected', 'Premiums had risen before the ruling, since everybody waited for it. A gain needs a move that is larger than the one paid for.'],
      ['The swings die down', 'With the news out, smaller swings are expected. This lowers the time value of both options at once.'],
      ['One option gains, the other loses', 'After a move of 4% the gain of one option is partly eaten up by the loss of the other. Only a larger move leaves the losing one behind.'],
    ],
  },
];
const DESKS = ['Swarnim Broking', 'Tungabhadra Securities', 'Nakshatra Wealth', 'Vasanta Capital Desk'] as const;

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(CLIENTS).slice(0, 4);
  const second = rng.pick(SECOND);
  return {
    prompt: {
      text: `Four clients of ${rng.pick(DESKS)} describe what they expect. All of them know that options can lose all that is paid for them.\n${four.map((c, i) => `- Client ${i + 1}: “${c.says}”`).join('\n')}\n\n(a) Name for each client the option strategy that fits the view, say how it is built, and give the reason. (4 marks)\n${second.ask}`,
    },
    conventions: ['Answer in full sentences. No figures are needed. Judge by the view that the client describes, not by whether it is right.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four clients**', ...four.map((c, i) => `${i + 1}. **${c.name}:** ${c.built}. ${c.reason}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map(([a, b], i) => `${i + 1}. **${a}.** ${b}`)].join('\n') },
    ],
    guide: [...four.map((c, i) => step(1, `Client ${i + 1}: ${c.name.toLowerCase()}, with its options and the reason`)), ...second.points.map(([a]) => step(1, `Part (b): ${a.charAt(0).toLowerCase()}${a.slice(1)}`))],
    watch: [
      'Sort by two questions first: is the move large or small, and is its direction known?',
      'The name alone is not enough. Say which options are bought and which are written.',
      'Never leave out the limit of the loss, or that there is none.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const asked = CLIENTS.filter((c) => s.prompt.text.includes(`“${c.says}”`));
  const second = SECOND.find((p) => s.prompt.text.includes(p.ask));
  return asked.length === 4 && asked.every((c) => (s.answer[0]?.text ?? '').includes(`**${c.name}:** ${c.built}. ${c.reason}`)) && second !== undefined && second.points.every(([, b]) => (s.answer[1]?.text ?? '').includes(b)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('R05')(4, 'Four clients, four views', 'Matching views with option strategies, then written straddles, hidden costs, or a move without a gain', { build, verify });
