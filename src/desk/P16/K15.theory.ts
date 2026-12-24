/** K15.d5: a case without calculations. A quarrel between divisions: what is behind it, and how to settle it. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  story: string;
  /** Three causes: heading, then the fact and why it matters. */
  causes: readonly (readonly [string, string])[];
  /** Is the proposal of the head office sound? Two points. */
  verdict: readonly (readonly [string, string])[];
  /** Two steps that would settle the matter. */
  steps: readonly (readonly [string, string])[];
  proposal: string;
  facts: readonly string[];
  watch: string;
}

const CASES: Case[] = [
  {
    firm: 'Nandini Furniture Works',
    story: 'The foam division supplies the sofa division and also sells to outsiders. Last winter it was half idle, and the price was fixed at its marginal cost for two years. Now outsiders order all it can make. The foam manager delivers late to the sofa division and serves outsiders first. The sofa manager complains that a sister division “must come first”. Both managers send letters to the managing director each week and no longer meet.',
    proposal: 'The managing director wants to order the foam division to supply the sofa division first, at the old price.',
    causes: [
      ['The price is out of date.', 'It was fixed for two years at marginal cost, when the foam division was half idle. Now each block sent inside gives up an outside sale, so the price no longer shows what the foam is worth.'],
      ['The seller is hurt by obeying.', 'The foam division earns nothing on a transfer and a contribution on an outside sale. Late deliveries are its answer to a price that punishes it.'],
      ['The managers do not talk.', 'They write to the managing director and no longer meet. So neither knows what the other can pay or gives up.'],
    ],
    verdict: [
      ['The order may cost the company money.', 'If the sofa division earns less from a block than outsiders pay, sending foam inside first is wrong. The proposal does not ask this question.'],
      ['It takes away the managers’ responsibility.', 'The foam manager could no longer be judged on profit, and every later quarrel would come to the managing director as well.'],
    ],
    steps: [
      ['A new price from the present facts.', 'Take marginal cost plus the contribution given up outside. If the sofa division cannot pay this, it should buy elsewhere. Look at the price again each half-year, and when the order book changes.'],
      ['A go-between and agreed service.', 'Someone trusted by both should bring the managers together. They should also agree on delivery dates, since a fair price without them would not end the complaints.'],
    ],
    facts: ['half idle', 'late deliver', 'two years', 'order book'],
    watch: 'Marginal cost was right last winter. Say what has changed since then.',
  },
  {
    firm: 'Tarini Paper Mills',
    story: 'The pulp division is the only supplier of the board division, which may not buy outside. It charges full cost. Its plant is a third idle. An outside firm has offered pulp at a price below this charge but above the marginal cost of the pulp division. The board manager has asked for leave to accept. The pulp manager answers that the group would be “paying a rival while its own plant sleeps”. The board division has begun to turn down orders on which it would lose money at the present charge.',
    proposal: 'The head office wants to refuse the request and leave the charge as it is.',
    causes: [
      ['The charge is above what pulp costs the group.', 'The plant is a third idle, so more pulp costs only marginal cost. Full cost makes the board division turn down orders that may well pay the group.'],
      ['One side has no choice.', 'The board division may not buy outside, so its manager cannot bargain. The pulp manager has no reason to lower the charge.'],
      ['Each manager sees one half.', 'The board manager compares two charges. The pulp manager looks at the idle plant. Both statements hold, but neither shows the total for the group.'],
    ],
    verdict: [
      ['Refusing the outside offer is right in itself.', 'The offer is above marginal cost, so buying outside would cost the group more while the plant is idle.'],
      ['Leaving the charge as it is would be wrong.', 'The lost orders of the board division would go on, and its manager would feel punished for a sensible request.'],
    ],
    steps: [
      ['Marginal cost for each tonne, and a yearly fee.', 'The board division would then see the true cost of one more tonne and take the orders that pay. The fee covers a part of the fixed cost of the pulp division, so its report is fair too.'],
      ['The right to buy outside, with a chance to match.', 'The pulp division may match an outside offer first. As its marginal cost is lower, it will keep the order while the plant is idle, and the board manager is free to decide.'],
    ],
    facts: ['a third idle', 'turn down orders', 'may not buy outside', 'marginal cost'],
    watch: 'The head office is half right. Do not reject the whole proposal, and do not accept all of it.',
  },
  {
    firm: 'Ujjwal Instruments',
    story: 'The lens division works in a country with a low tax rate, and the microscope division in one with a high rate. To save tax, the group has raised the price of lenses to the highest that the law allows. Bonuses rest on divisional profit. The microscope manager has lost the bonus for the first time in ten years, and has cut the order for lenses. The lens manager has received a record bonus, though faulty lenses have doubled. Two good engineers of the microscope division have left.',
    proposal: 'The group head wants to go back to the old price of lenses and give up the tax saving.',
    causes: [
      ['One price has to serve two aims.', 'The price was set for tax. It is also used for decisions and bonuses, and for these it is far too high.'],
      ['The wrong signal.', 'The microscope manager has cut the order for lenses, since each seems dear. The group may be losing sales that would have paid.'],
      ['The wrong people are rewarded.', 'The lens manager has a record bonus while faulty lenses have doubled. The microscope manager lost the bonus without working any worse.'],
    ],
    verdict: [
      ['It would end the quarrel.', 'Orders and bonuses would be as before, and the microscope division would no longer look weak.'],
      ['It gives up more than is needed.', 'The tax saving is lawful and real. The trouble comes from using the same price to judge managers, and that can be changed by itself.'],
    ],
    steps: [
      ['Two sets of figures.', 'Keep the present price for the accounts and for tax. For decisions and bonuses use an inside price close to marginal cost, with a fee for the lens division.'],
      ['Wider measures for the bonus.', 'Add quality to the measure of the lens division, as faulty lenses have doubled. Let a part of every bonus depend on the profit of the group.'],
    ],
    facts: ['record bonus', 'cut the order', 'faulty lenses', 'tax saving'],
    watch: 'Do not discuss whether saving tax is right or wrong. The case says that the price is lawful.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const list = (points: readonly (readonly [string, string])[], from = 0) => points.map(([h, t], i) => `${from + i + 1}. **${h}** ${t}`);
  return {
    prompt: {
      text: `${x.firm} is run in divisions. ${x.story} ${x.proposal}\n\n(a) Explain three causes of the conflict, each with the fact that shows it. (3 marks)\n(b) Is the proposal sound? Give two points. (2 marks)\n(c) Recommend two steps that would settle the matter and still leave the managers free to decide. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. The case has no figures, so no calculation is expected. Another sound point, tied to a fact of the case, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Causes of the conflict**', ...list(x.causes)].join('\n') },
      { text: ['**(b) The proposal**', ...list(x.verdict, 3)].join('\n') },
      { text: ['**(c) Two steps**', ...list(x.steps, 5)].join('\n') },
    ],
    guide: [
      ...x.causes.map(([h]) => step(1, `Part (a): ${h} The fact that shows it is named`)),
      ...x.verdict.map(([h]) => step(1, `Part (b): ${h} A reason is given`)),
      ...x.steps.map(([h]) => step(1, `Part (c): ${h} It is tied to a cause in part (a)`)),
    ],
    watch: ['Name the fact behind each cause. “They do not cooperate” is not yet a cause.', 'A step that is only an order from above does not leave the managers free.', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} is run`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && points.every((p, i) => p.startsWith(`${i + 1}. `)) && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => text.toLowerCase().includes(w));
}

export const theoryUnit = unitsFor('K15')(5, 'Case: two managers and a quarrel over a price', 'Three causes of a conflict, a judgement on the proposal of the head office, and two steps to settle it', { build, verify });
