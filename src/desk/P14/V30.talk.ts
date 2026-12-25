/** V30.d4: a case of words. A client asks about four things heard from friends: the frontier, tastes, the market portfolio and loans; then a way for this client. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickPerson, step, unitsFor } from './V28.kit';

interface Claim {
  topic: 'set' | 'taste' | 'line' | 'loan';
  tell: string;
  verdict: 'Right' | 'Right in part' | 'Wrong';
  why: string;
  point: string;
}
const CLAIMS: Claim[] = [
  { topic: 'set', tell: '“An efficient portfolio is one with a high expected return.”', verdict: 'Wrong', why: 'Efficient means that no other portfolio is better on return or on risk and at least as good on the other. The portfolio with the least risk is efficient, though it promises little.', point: 'no other portfolio is better on one count and as good on the other' },
  { topic: 'set', tell: '“My share is not on the efficient frontier, so nobody should ever hold it.”', verdict: 'Wrong', why: 'Alone it is beaten by mixtures. As a part of a mixture it may well be useful, as only its movement with the rest counts there.', point: 'a beaten share can still be a useful part of a mixture' },
  { topic: 'taste', tell: '“Two sensible people with the same estimates can choose different portfolios.”', verdict: 'Right', why: 'Their indifference curves differ. Each one touches the edge of what can be had at another point. With a risk-free rate, they differ only in how much they lend or borrow.', point: 'different tastes for risk, same edge of what can be had' },
  { topic: 'taste', tell: '“A careful person has flat indifference curves, as calm people do not like steep things.”', verdict: 'Wrong', why: 'It is the other way round. A careful person wants much more return for each further point of risk, and this makes the curves steep.', point: 'careful means steep curves, as risk must be paid for well' },
  { topic: 'line', tell: '“Careful investors need calm shares, and bold ones need lively shares.”', verdict: 'Wrong', why: 'With one risk-free rate, the risky mixture with the steepest line is best for both. A careful person keeps a larger deposit beside it.', point: 'same risky mixture for all, with a larger deposit for the careful' },
  { topic: 'line', tell: '“Every share that is fairly priced lies on the capital market line.”', verdict: 'Wrong', why: 'Only mixtures of the market portfolio and the safe asset lie on it. A single share carries own risk that earns no reward, so it lies below, even at a fair price.', point: 'single shares lie below the line, as their own risk earns nothing' },
  { topic: 'loan', tell: '“With a loan I can reach any expected return I like, if a fund promises more than the loan costs.”', verdict: 'Right in part', why: 'The expected return does rise with the loan. The risk rises at the same rate, lenders set a limit, and after a fall they may ask for the money at the worst time.', point: 'return and risk rise together, and lenders set a limit' },
  { topic: 'loan', tell: '“If loans cost more than deposits pay, there is no longer one best risky fund for everybody.”', verdict: 'Right', why: 'The line from the deposit and the line from the loan touch the curve at two points. Lenders and borrowers then hold different mixtures.', point: 'two rates give two lines and two points of touch' },
];
const CLIENTS = [
  { tell: 'needs the money for a house in two years and could not bear a loss of more than a few per cent', way: 'Put nearly all of it into a deposit or bonds that end in two years. A small part in a wide index fund is the most that fits. A loan is out of the question, whatever the expected return.', idea: 'nearly all in safe assets for two years, a small part in a wide fund, no loan' },
  { tell: 'is thirty years old, saves each month for old age, and has a secure job', way: 'Hold a wide index fund for the larger part, as there is time to wait after a fall, and a deposit for sudden needs. A loan is not needed: the monthly savings already raise the part in shares.', idea: 'larger part in a wide index fund, a deposit for sudden needs, no loan needed' },
  { tell: 'already owes money on a house at 9% and is offered a bond fund that promises 7%', way: 'Pay back a part of the loan first. This earns a sure 9%, more than the bond fund promises with some risk. Only savings beyond this belong into a wide index fund.', idea: 'pay back the loan at 9% first, as a sure 9% beats an expected 7%' },
] as const;

function build(rng: Rng): DeskSheet {
  const pick = () => (['set', 'taste', 'line', 'loan'] as const).map((k) => rng.pick(CLAIMS.filter((c) => c.topic === k)));
  let four = pick();
  // Not all four may be wrong.
  while (four.every((c) => c.verdict === 'Wrong')) four = pick();
  four = rng.shuffle(four);
  const client = rng.pick(CLIENTS);
  const who = pickPerson(rng);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `${who} ${client.tell}. Friends have told ${who} four things about investing:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nSay for each one whether it is right, right in part or wrong, and explain it in plain words.\n\nThen suggest a way of dividing the money that fits ${who}. Name kinds of holdings and no single firms.`,
    },
    conventions: ['No figures have to be worked out.', 'A deposit and a wide index fund are open to everybody.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)}) ${x.verdict}.** ${x.why}` })),
      { text: `**A way for ${who}**\n${client.way}\nThe first question is how much risk can be borne, and for how long. Only then comes the question of the best risky mixture, and for that a wide and cheap fund is a fair answer for most people.` },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Claim (${letter(i)}): ${x.verdict.charAt(0).toLowerCase()}${x.verdict.slice(1)}`), step(0.5, `Claim (${letter(i)}): ${x.point}`)]),
      step(1, `Way for the client: ${client.idea}`),
      step(1, 'Reasons from the time, the needs and the debts of this client'),
      step(1, 'Order of the two questions: first how much risk, then which mixture'),
    ],
    watch: [
      'Begin each part with your verdict.',
      'Keep apart what can be had and what a person likes.',
      'The way has to follow from the facts about this client, and not from a rule for all.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CLAIMS.filter((c) => s.prompt.text.includes(c.tell));
  const client = CLIENTS.find((c) => s.prompt.text.includes(c.tell));
  return used.length === 4 && new Set(used.map((c) => c.topic)).size === 4 && client !== undefined && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 11
    && (s.answer[4]?.text.includes(client.way) ?? false)
    && used.every((c) => s.answer.some((a) => a.text.includes(`${c.verdict}.** ${c.why}`)) && s.guide.some((x) => x.text.endsWith(c.point)));
}

export const talkUnit = unitsFor('V30')(4, 'What friends say about investing', 'Four claims on the frontier, tastes, the line and loans judged, and a way that fits one client', { build, verify });
