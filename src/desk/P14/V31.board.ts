/** V31.d4: a case of words. A new trust writes its policy: four proposals of the board judged, and a policy that fits its task. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { pickTrust, step, unitsFor } from './V28.kit';

interface Proposal {
  topic: 'order' | 'kind' | 'plan' | 'cost';
  tell: string;
  verdict: 'Accept' | 'Accept with a change' | 'Reject';
  why: string;
  point: string;
}
const PROPOSALS: Proposal[] = [
  { topic: 'order', tell: '“Let us first pick ten good shares. The mix of classes will follow from what we find.”', verdict: 'Reject', why: 'This turns the order round. The task of the money and the loss that can be borne decide on the classes. The mix of classes explains most of the swings of a portfolio, and single names come last.', point: 'goals and classes come before single names' },
  { topic: 'order', tell: '“We should write down what we must pay, when, and which loss we could bear, before we buy anything.”', verdict: 'Accept', why: 'This is the first step. All later choices can be tested against it, also in a bad year when nerves are weak.', point: 'needs, dates and limits are the first step and the later test' },
  { topic: 'kind', tell: '“Our mix is 50:50. Each month we will move up to 40 points, as the newspapers suggest.”', verdict: 'Reject', why: 'A shift of 40 points makes the lasting mix meaningless. Tactical shifts need a narrow room, a reason of one’s own, and a test against the lasting mix afterwards.', point: 'tactical shifts need a narrow room and a test against the lasting mix' },
  { topic: 'kind', tell: '“The mix rests on long-run figures. So it never has to be looked at again.”', verdict: 'Accept with a change', why: 'The lasting mix should not follow each piece of news. But drift has to be put right, and new duties or a new view of the long run call for a new mix.', point: 'lasting, but with rebalancing and a review when facts change' },
  { topic: 'plan', tell: '“After each fall we sell shares, and after each rise we buy. In this way we also profit when prices swing up and down.”', verdict: 'Reject', why: 'Selling after a fall protects a floor, but it loses money at each turn of prices. The gain from swings belongs to the opposite rule, the constant mix.', point: 'following the moves protects a floor and loses at each turn' },
  { topic: 'plan', tell: '“We bring the mix back to its target, but only when a weight has left a band of five points.”', verdict: 'Accept', why: 'The risk stays near the plan, and small gaps cause no costs. The band should be wider for classes that are dear to trade.', point: 'risk near the plan at low cost' },
  { topic: 'cost', tell: '“Good managers cost more. So let us take the dearest fund for each class.”', verdict: 'Reject', why: 'Before costs, all active investors together earn the market. A high charge is certain, and a lead is not. The charge alone tells nothing about skill.', point: 'costs are certain, a lead is not, and the charge is no sign of skill' },
  { topic: 'cost', tell: '“Index funds remove the risk of the market, so all our money can go into them.”', verdict: 'Accept with a change', why: 'Index funds are a good and cheap way to fill a class. But a share index fund falls with its market. How much goes into shares still has to be decided by the loss that can be borne.', point: 'cheap filling for a class, but the full risk of the market stays' },
];
const TASKS = [
  { tell: 'It pays school fees each June. The money for the next three years is already known, and the trust is meant to last for ever.', way: 'Keep the fees of the next three years in deposits and short bonds. Put the larger part of the rest into wide share funds, as the trust lasts for ever and must keep up with rising prices. Trade back when a band is left, and use the fees that fall due for a part of these trades.', idea: 'fees of three years safe, the rest mainly in shares, with a band' },
  { tell: 'It must hand over ₹ 2 crore for a hospital wing in five years, and it holds a little more than this sum needs today.', way: 'Discount the ₹ 2 crore to today and treat this sum as a floor. Keep it in safe bonds that end in five years. Only a multiple of the cushion goes into shares, by the rule of a constant proportion plan, with a low multiple in case prices jump.', idea: 'the discounted sum as a floor in safe bonds, shares by a low multiple of the cushion' },
  { tell: 'It has no fixed payments. It gives away what it earns, and all members of the board have other work and meet twice a year.', way: 'Choose a lasting mix such as half in shares and half in bonds, filled with two or three cheap index funds. Look at it at the two meetings and trade back if a band has been left. Leave out tactical shifts, as nobody has time for them.', idea: 'simple lasting mix with a few cheap index funds, checked at the two meetings' },
] as const;

function build(rng: Rng): DeskSheet {
  const pick = () => (['order', 'kind', 'plan', 'cost'] as const).map((k) => rng.pick(PROPOSALS.filter((c) => c.topic === k)));
  let four = pick();
  // The board has at least one idea that can be used.
  while (four.every((c) => c.verdict === 'Reject')) four = pick();
  const task = rng.pick(TASKS);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The ${pickTrust(rng)} is new and writes its first policy for investing. ${task.tell} Four proposals are made at the first meeting:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nSay for each proposal whether the board should accept it, accept it with a change, or reject it. Give the reason.\n\nThen draft a policy that fits this trust: what stays safe, how the rest is divided, and when trades are made.`,
    },
    conventions: ['Name classes and kinds of funds, and no single firms.', 'Rough parts are enough. No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)}) ${x.verdict}.** ${x.why}` })),
      { text: `**A policy for this trust**\n${task.way}\nOnce a year the board should ask whether its task has changed, and compare the result with a fitting mix of indexes. A bad year for shares alone is no reason for a new policy.` },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Proposal (${letter(i)}): ${x.verdict.charAt(0).toLowerCase()}${x.verdict.slice(1)}`), step(0.5, `Proposal (${letter(i)}): ${x.point}`)]),
      step(1, `Policy for the trust: ${task.idea}`),
      step(1, 'Reasons drawn from the payments, the time and the means of this trust'),
      step(1, 'Yearly review of the task, and a comparison with a fitting mix of indexes'),
    ],
    watch: [
      'Begin each part with your verdict.',
      'Name the change if you accept a proposal only in part.',
      'The policy has to follow from the task of this trust. Another task leads to another policy.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = PROPOSALS.filter((c) => s.prompt.text.includes(c.tell));
  const task = TASKS.find((c) => s.prompt.text.includes(c.tell));
  return used.length === 4 && new Set(used.map((c) => c.topic)).size === 4 && task !== undefined && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 11
    && (s.answer[4]?.text.includes(task.way) ?? false)
    && used.every((c) => s.answer.some((a) => a.text.includes(`${c.verdict}.** ${c.why}`)) && s.guide.some((x) => x.text.endsWith(c.point)));
}

export const boardUnit = unitsFor('V31')(4, 'The first policy of a new trust', 'Four proposals on steps, kinds of allocation, trades and costs judged, and a policy that fits the task', { build, verify });
