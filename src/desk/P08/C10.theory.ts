/** C10.d8: theory. When process costing suits, or how it differs from job costing, and how losses and gains are treated. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitOf } from './kit';

interface Scene {
  firm: string;
  makes: string;
  flow: string;
  normal: string;
  abnormal: string;
}

const SCENES: Scene[] = [
  { firm: 'Kesari Foods', makes: 'tomato ketchup', flow: 'pulping, cooking and bottling', normal: 'water that boils away in cooking', abnormal: 'a vat burnt because the stirrer failed' },
  { firm: 'Malwa Soaps', makes: 'washing soap', flow: 'boiling, cooling and cutting', normal: 'trimmings left after cutting', abnormal: 'soap spoiled by a wrong mix' },
  { firm: 'Indravati Paints', makes: 'wall paint', flow: 'grinding, mixing and filling', normal: 'paint that sticks to the mixing tank', abnormal: 'paint spilled when a valve was left open' },
  { firm: 'Vaigai Oils', makes: 'groundnut oil', flow: 'crushing, filtering and refining', normal: 'solids held back by the filter', abnormal: 'oil lost through a cracked pipe' },
  { firm: 'Tapti Cement', makes: 'cement', flow: 'crushing, burning and grinding', normal: 'dust that rises in grinding', abnormal: 'a charge ruined by a power failure' },
  { firm: 'Sahyadri Paper Mills', makes: 'writing paper', flow: 'pulping, pressing and drying', normal: 'edges trimmed off every roll', abnormal: 'rolls soaked when the roof leaked' },
  { firm: 'Ganga Sugars', makes: 'sugar', flow: 'crushing, boiling and drying', normal: 'moisture lost in drying', abnormal: 'syrup spoiled by a boiler breakdown' },
  { firm: 'Narmada Spices', makes: 'turmeric powder', flow: 'cleaning, drying and grinding', normal: 'fine dust lost in grinding', abnormal: 'a lot that caught fire in the dryer' },
];

const suits = (x: Scene) => ({
  ask: `(a) State three features of the work of ${x.firm} that make process costing suitable. (3 marks)`,
  title: '(a) Why process costing suits',
  points: [
    `**Identical units.** One pack of ${x.makes} is like any other. No unit can be told apart, so an average cost for the period is a fair cost for each.`,
    `**Continuous flow through fixed stages.** The goods pass through ${x.flow} in the same order every time. The output of one stage is the input of the next, and its cost moves with it.`,
    '**Production for stock, without a break.** Goods are not made to the order of any customer, so there is no job to charge. Material, wages and overheads can only be collected for each process over a period.',
  ],
  guide: [
    'Says that the units are identical, so an average cost is fair',
    'Says that goods flow through a fixed series of processes, each feeding the next',
    'Says that goods are made for stock and not to order, so costs are collected by process for a period',
  ],
});

const differs = (x: Scene) => ({
  ask: `(a) State three ways in which the costing of ${x.firm} differs from job costing. (3 marks)`,
  title: '(a) How process costing differs from job costing',
  points: [
    `**Nature of the work.** ${x.firm} makes identical goods for stock in a continuous flow. A job is made to one customer’s order and differs from other jobs.`,
    `**Where costs are collected.** Here they are collected for each process, such as ${x.flow}, over a period. In job costing they are collected for each job, whenever it starts and ends.`,
    '**Cost of a unit.** Here it is an average: the cost of the process divided by its output. The cost of a job is found for that job by itself.',
  ],
  guide: [
    'Contrasts identical goods in a continuous flow with separate work to an order',
    'Contrasts costs collected by process and period with costs collected by job',
    'Contrasts an average cost per unit with the cost of one particular job',
  ],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = rng.pick([suits, differs])(x);
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes} in three processes: ${x.flow}. Some material is lost on the way. A small loss is expected in every batch, for example ${x.normal}. Now and then more is lost, as in the case of ${x.abnormal}. In some months less is lost than expected.\n\n${a.ask}\n(b) Explain how each of these is treated in the cost accounts, with the reason: normal loss, the scrap value of normal loss, abnormal loss, and abnormal gain. (4 marks)`,
    },
    conventions: ['Some of the lost material can be sold as scrap.', 'Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: [`**${a.title}**`, ...a.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      {
        text: [
          '**(b) Treatment of losses and gains**',
          `1. **Normal loss: who bears it.** It is expected and cannot be avoided, like ${x.normal}. It is given no share of the cost, so the good units bear it and each costs a little more.`,
          '2. **Normal loss: its scrap value.** Where the lost material can be sold, the process account is credited with the money. The good units bear the cost of the loss, so they also get the benefit of what it sells for.',
          `3. **Abnormal loss.** This is loss beyond the normal, like ${x.abnormal}. It is valued at the cost per good unit and credited to the process account. After any scrap money, the balance is charged to the Costing Profit and Loss Account, because an avoidable loss should not raise the cost of the product.`,
          '4. **Abnormal gain.** When less is lost than the normal, the extra good units are valued at the cost per good unit and debited to the process account. Any scrap sales given up come off, and the balance is credited to the Costing Profit and Loss Account, because one good month should not lower the normal cost of the product.',
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
      step(1, 'Part (b), normal loss: carries no cost, so good units bear it, because it cannot be avoided'),
      step(1, 'Part (b), normal loss: its scrap value is credited to the process account, because good units bear the loss'),
      step(1, 'Part (b), abnormal loss: valued like good units and, after scrap, charged to the Costing Profit and Loss Account, because it could have been avoided'),
      step(1, 'Part (b), abnormal gain: valued like good units, debited to the process and, less scrap given up, credited to the Costing Profit and Loss Account, so that the cost of good units stays normal'),
    ],
    watch: [
      'Write separate points, one for each mark. The same idea in new words is still one point.',
      'Part (b) asks for reasons. Say **why** good units bear a normal loss and not an abnormal one.',
      'Use the facts given. A point tied to this business is clearer than a general sentence.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return (
    x !== undefined &&
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    [x.normal, x.abnormal, x.flow].every((w) => s.prompt.text.includes(w) && text.includes(w))
  );
}

export const theoryUnit = unitOf(8, 'Theory: process costing and the treatment of losses', 'Seven separate points in two parts, with reasons', { build, verify });
