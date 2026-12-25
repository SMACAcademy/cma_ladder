/** V02.d4: a case of words. Four remarks on rates of return from a board meeting, each to be judged with a reason and a small example. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const FIRMS = [
  { firm: 'Yamuna Ceramics', task: 'a new kiln' },
  { firm: 'Revati Dairy Farms', task: 'a cooling station' },
  { firm: 'Pushpak Air Freight', task: 'a second warehouse' },
  { firm: 'Manthan Schools', task: 'a science block' },
  { firm: 'Trupti Restaurants', task: 'a central kitchen' },
  { firm: 'Zanskar Wool', task: 'a dye works' },
] as const;

interface Remark {
  id: string;
  say: string;
  /** 'Right', 'Wrong' or 'Partly right'. */
  verdict: string;
  reason: string;
  example: string;
  /** What the guide looks for. */
  look: string;
  show: string;
}
const REMARKS: Remark[] = [
  { id: 'size', say: 'Of two rivals, the one with the higher IRR makes us richer.', verdict: 'Wrong', reason: 'A rate does not show on how much money it is earned, or for how long. For rivals, the net present value decides, or the return on the extra outlay.', example: '40% on ₹ 1 lakh for a year is ₹ 40,000. 25% on ₹ 10 lakh is ₹ 2,50,000.', look: 'a rate leaves out the size of the outlay and the length of the life', show: 'two rivals of unlike size' },
  { id: 'single', say: 'For a single plain project, it does not matter whether we use NPV or IRR.', verdict: 'Right', reason: 'If the outlay comes first and only receipts follow, NPV falls steadily as the rate rises. It is above nil exactly when the IRR is above the cost of capital, so both give the same yes or no.', example: '₹ 100 today and ₹ 120 in a year: the IRR is 20%, and NPV is above nil at every rate below 20%.', look: 'both measures give the same yes or no if the outlay comes first and only receipts follow', show: 'one outlay and one receipt' },
  { id: 'early', say: 'With an IRR of 30% over five years, our money grows by 30% a year for five years.', verdict: 'Wrong, as a rule', reason: 'The 30% is earned only on money that is still in the project. Cash that has come back earns what the firm can find for it. Only a project that pays everything on the last day lets the whole outlay grow at its IRR.', example: 'If ₹ 100 brings ₹ 130 after one year and the money then lies at 6%, it has not grown by 30% a year over five years.', look: 'the IRR is earned only on money that is still in the project', show: 'cash that comes back early and then earns less' },
  { id: 'npvFree', say: 'NPV has the advantage that it assumes nothing about cash that comes back early.', verdict: 'Wrong', reason: 'Discounting at the cost of capital treats early cash as if it earned the cost of capital. This is a milder assumption than the IRR rate, as a firm can always replace money that costs as much, but it is one.', example: 'At a cost of 12%, ₹ 100 after one year counts the same as ₹ 112 after two years.', look: 'NPV values early cash as if it earned the cost of capital', show: 'one sum early and a larger sum later that count the same' },
  { id: 'two', say: 'If a project shows two rates, one of them must be a mistake.', verdict: 'Wrong', reason: 'If the flows change sign twice, NPV can be nil at two rates. Both are then correct solutions, but neither is the return of the project. NPV at the cost of capital gives the answer.', example: '−100, + 230, −132 has a value of nil at 10% and at 20%.', look: 'flows that change sign twice can have two rates, and neither is the return', show: 'flows of minus, plus, minus' },
  { id: 'miss', say: 'The modified IRR removes every weakness of the IRR.', verdict: 'Partly right', reason: 'It gives a single figure whatever the signs, and it states the rate for free cash openly. But it is still a rate. Between rivals of unlike size or life it can choose the wrong one.', example: '18% modified on ₹ 5 lakh against 15% on ₹ 50 lakh, at a cost of 10%: the second makes the owners richer.', look: 'it cures several rates and the use of early cash, but not a difference in size or life', show: 'a small and a large rival' },
  { id: 'loan', say: 'We get money first and pay later. The IRR is 20%, and our cost of capital is 12%, so we accept.', verdict: 'Wrong', reason: 'With a receipt first, the IRR is the price of the money received. It works like a loan at 20%, while other money costs 12%. Such a plan is accepted only if its IRR lies below the cost of capital.', example: '+ 100 today and −120 in a year: at 12% the value is 100 − 107.1, below nil.', look: 'with a receipt first, the IRR is a cost and the rule turns round', show: 'a receipt today and a larger payment later' },
  { id: 'extra', say: 'We should never move to a larger plan if this lowers the IRR.', verdict: 'Wrong', reason: 'The larger plan is the smaller one with an extra outlay on top. If this extra earns more than the cost of capital, the step makes the owners richer, though it pulls the average rate down.', example: '₹ 10 lakh at 30%, plus a further ₹ 10 lakh at 18%, gives 24% on the whole. At a cost of 12%, the step is worth taking.', look: 'the step is judged by what the extra outlay earns against the cost of capital', show: 'a first and a second part of the money at different rates' },
  { id: 'crossing', say: 'Whether we discount at 9% or at 11% never matters for the choice between two plans.', verdict: 'Wrong, as a rule', reason: 'It matters if the crossover rate lies between the two. Below it, one plan is worth more, above it the other. If the crossover lies far away, say at 20%, both rates lead to the same choice.', example: 'With a crossover at 10%, the choice at 9% differs from that at 11%.', look: 'the choice turns if the crossover rate lies between the two rates', show: 'a crossover between the rates, or far away from them' },
];

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const four = rng.shuffle([...REMARKS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The board of ${f.firm} has to choose between several plans for ${f.task}. The finance head has put NPV, IRR and modified IRR on one page. In the meeting, four remarks are made:\n${four.map((r, i) => `(${letter(i)}) “${r.say}”`).join('\n')}\n\nFor each remark, say whether it is right, give the reason, and add a small example with figures of your own (1½ marks each). Then give the board one rule for ranking plans that exclude each other (1 mark).`,
    },
    conventions: ['Two or three sentences for each remark are enough.'],
    checkpoints: [],
    answer: [
      ...four.map((r, i) => ({ text: `**(${letter(i)}) ${r.verdict}.** ${r.reason}\n**Example:** ${r.example}` })),
      { text: `**One rule for the board**\nRank plans that exclude each other by their net present value at the cost of capital of the plan. If their lives differ and the work goes on, compare the value for each year. The rates may stand beside it: they show how much room there is if things go worse than planned.` },
    ],
    guide: [
      ...four.flatMap((r, i) => [step(1, `Remark (${letter(i)}), ${r.verdict.toLowerCase()}: ${r.look}`), step(0.5, `Remark (${letter(i)}): an example with ${r.show}`)]),
      step(1, 'Rule: highest net present value at the right cost of capital, with a word on unequal lives'),
    ],
    watch: [
      'Say first whether the remark is right. A good reason without a verdict earns only a part of the marks.',
      'An example of one line with two or three figures is enough.',
      'A remark can be right in one case and wrong in another. Then name the case.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REMARKS.filter((r) => s.prompt.text.includes(r.say));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((r) => s.answer.some((a) => a.text.includes(r.reason) && a.text.includes(r.example) && a.text.includes(`${r.verdict}.**`)) && s.guide.some((g) => g.text.endsWith(r.look)));
}

export const remarksUnit = unitsFor('V02')(4, 'Four remarks from a board meeting', 'Four remarks on rates of return, each judged with a reason and an example, and one rule for ranking', { build, verify });
