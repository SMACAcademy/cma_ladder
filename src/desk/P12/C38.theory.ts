/** C38.d4: theory. The merits of transfer pricing methods for a given company, and the head office's part in a dispute. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  maker: string;
  user: string;
  /** What is transferred. */
  goods: string;
  /** What waste looks like there. */
  waste: string;
}

const SCENES: Scene[] = [
  { firm: 'Kesari Foods', maker: 'the oil mill', user: 'the snacks division', goods: 'groundnut oil', waste: 'oil spilt in filling' },
  { firm: 'Malwa Garments', maker: 'the weaving division', user: 'the shirts division', goods: 'cotton cloth', waste: 'cloth spoilt on the looms' },
  { firm: 'Narmada Coatings', maker: 'the pigments division', user: 'the paints division', goods: 'pigment', waste: 'batches mixed wrongly' },
  { firm: 'Sahyadri Papers', maker: 'the pulp mill', user: 'the notebooks division', goods: 'paper pulp', waste: 'pulp lost in washing' },
  { firm: 'Ganga Polymers', maker: 'the resin division', user: 'the pipes division', goods: 'resin', waste: 'resin burnt in the ovens' },
  { firm: 'Tapti Steels', maker: 'the foundry', user: 'the valves division', goods: 'castings', waste: 'castings that crack' },
  { firm: 'Vaigai Leathers', maker: 'the tannery', user: 'the bags division', goods: 'finished leather', waste: 'hides cut badly' },
  { firm: 'Indravati Glass', maker: 'the glass furnace', user: 'the bottles division', goods: 'molten glass by weight', waste: 'glass lost when the furnace is restarted' },
];

const cap = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

const cost = (x: Scene) => ({
  ask: `(a) Comment on each of these as a price for the transfer: (i) variable cost, (ii) actual full cost, (iii) standard full cost, (iv) the market price. (4 marks)`,
  points: [
    `**Variable cost.** It guides ${x.user} well on quantity when ${x.maker} has idle capacity, for that is what more ${x.goods} costs the company. But it leaves ${x.maker} with all its fixed cost and so with a loss.`,
    `**Actual full cost.** It is simple, but every waste of ${x.maker}, such as ${x.waste}, is passed on to ${x.user}. Nobody has a reason to save, and the charge is known only when the period is over.`,
    `**Standard full cost.** The charge is known in advance, and any waste stays in the results of ${x.maker}. But to ${x.user} the fixed cost looks variable, so it may buy too little.`,
    `**Market price.** It treats both as separate firms, so each profit is a fair measure. It needs a real outside market for ${x.goods}, and should be cut by any selling cost that a transfer saves.`,
  ],
  guide: [
    'Variable cost: right signal with idle capacity, but the supplier shows a loss',
    'Actual full cost: waste is passed on, and the supplier has no reason to save',
    'Standard full cost: waste stays with the supplier, but fixed cost looks variable to the buyer',
    'Market price: a fair measure where a real market exists, adjusted for selling cost saved',
  ],
});

const agree = (x: Scene) => ({
  ask: '(a) State two merits and two drawbacks of letting the two managers settle the price by negotiation. (4 marks)',
  points: [
    `**Merit: freedom.** The managers of ${x.maker} and ${x.user} decide for themselves, so each can fairly be held to account for the result.`,
    `**Merit: local knowledge.** They know the quality, the quantities and the cost of ${x.goods} better than the head office, and can find a price that leaves both better off.`,
    '**Drawback: time.** Talks can be long, need many figures, and take managers away from their work.',
    '**Drawback: unequal bargaining.** The price may reflect the skill of the managers and not the facts. A manager who feels cheated will not cooperate.',
  ],
  guide: [
    'Merit: managers keep their freedom and can be held to account',
    'Merit: they have the local knowledge to find a price that suits both',
    'Drawback: talks take time and need data',
    'Drawback: the result may depend on bargaining skill and leave ill feeling',
  ],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = rng.pick([cost, agree])(x);
  return {
    prompt: {
      text: `At ${x.firm}, ${x.maker} sends ${x.goods} to ${x.user}. Both managers are judged on the profit of their divisions, and they cannot agree on the transfer price. The managing director says: “I will simply fix the price myself.”\n\n${a.ask}\n(b) What is meant by goal congruence in transfer pricing? Give one example from this company of a transfer price that would work against it, and say what harm the managing director’s plan may do. (3 marks)`,
    },
    conventions: ['Give each point one or two sentences. No figures are needed. Another sound point, with its reason, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a)**', ...a.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      {
        text: [
          '**(b) Goal congruence, and prices ordered from above**',
          '1. **Meaning.** There is goal congruence when the choice that is best for the division is also best for the company. A transfer price gives it when it shows the manager what the company really gives up.',
          `2. **Example.** ${cap(x.maker)} has idle capacity and charges full cost plus a profit. An outsider offers ${x.goods} for less, though for more than variable cost. The manager of ${x.user} buys outside and shows a better profit, while the company pays more than it saves.`,
          '3. **Harm of an ordered price.** The managers lose their freedom to decide, yet are still judged on a profit that depends on the price. They may stop trying. The director should first act as a go-between, and set limits within which they can agree.',
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g}`)),
      step(1, 'Part (b): best for the division is also best for the company'),
      step(1, 'Part (b): an example in which a manager’s gain is the company’s loss, with the reason'),
      step(1, 'Part (b): an ordered price takes away freedom and makes divisional profit a poor measure'),
    ],
    watch: [
      'Tie each point to this company. A bare list of methods earns little.',
      'Goal congruence is about **choices**. It does not mean that divisions earn equal profit.',
      'In the example, say what the company loses, and not only what the division gains.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`At ${v.firm},`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.maker, x.user, x.goods].every((w) => s.prompt.text.includes(w) && text.includes(w));
}

export const theoryUnit = unitsFor('C38')(4, 'Theory: choosing a transfer pricing method', 'Seven separate points in two parts, tied to the company described', { build, verify });
