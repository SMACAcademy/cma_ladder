/** C25.d4: theory. Which standard to choose and how to set it, or what standard costing is and how it differs from its neighbours; then control by exception. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  makes: string;
  loss: string;
  input: string;
}

const SCENES: Scene[] = [
  { firm: 'Kesari Foods', makes: 'potato chips', loss: 'the weight lost in peeling and frying', input: 'potatoes' },
  { firm: 'Malwa Garments', makes: 'school uniforms', loss: 'the cloth lost in cutting', input: 'cloth' },
  { firm: 'Sahyadri Furniture', makes: 'wooden stools', loss: 'the wood lost in sawing', input: 'timber' },
  { firm: 'Narmada Glass', makes: 'window panes', loss: 'the glass broken in cutting', input: 'glass sheets' },
  { firm: 'Vaigai Leather', makes: 'leather belts', loss: 'the leather lost around the edges', input: 'leather' },
  { firm: 'Tapti Castings', makes: 'iron weights', loss: 'the metal lost in melting', input: 'scrap iron' },
  { firm: 'Ganga Soaps', makes: 'soap bars', loss: 'the moisture lost in drying', input: 'soap oil' },
  { firm: 'Kaveri Papers', makes: 'paper plates', loss: 'the paper lost in stamping', input: 'paper' },
];

const setting = (x: Scene) => ({
  ask: '(a) Which kind of standard should the firm choose, and what should it take into account in fixing a standard quantity and a standard price? (4 marks)',
  title: '(a) Choosing and setting the standards',
  points: [
    '**Kind of standard.** An attainable standard suits control best. It asks for efficient work but can be met. An ideal standard discourages, and a current one accepts the waste of today.',
    `**Normal loss.** The quantity of ${x.input} must allow for ${x.loss}, as far as good work cannot prevent it. Loss beyond that will then show as a variance.`,
    `**Price.** Buyers should give the expected price of ${x.input} for the period, with contracts, discounts, freight and likely rises in mind. An average for the year is fairer than today’s price.`,
    `**Quality and people.** The quality of ${x.input} must be settled first, since it affects both price and waste. Those who will answer for the standard should have a say in it.`,
  ],
  guide: [
    'Chooses an attainable standard, with a reason against at least one other kind',
    'Allows for normal loss in the standard quantity, and only for normal loss',
    'Bases the standard price on expected prices, contracts, discounts or freight',
    'Settles quality first, or gives a say to those who must meet the standard',
  ],
});

const compare = (x: Scene) => ({
  ask: '(a) The partner says that a standard cost is only another name for an estimate or a budget. State four differences to show that this is wrong. (4 marks)',
  title: '(a) How a standard cost differs from an estimate and from a budget',
  points: [
    `**Meaning.** A standard says what ${x.makes} **should** cost if the work is done well. An estimate says what they will **probably** cost.`,
    `**Waste.** An estimate includes the usual waste of ${x.input}. A standard allows only for what cannot be avoided, that is, ${x.loss} at its normal level.`,
    '**Purpose.** A standard serves to control cost, by comparing it with actual cost and tracing the variance. An estimate serves mainly to fix prices and to choose between plans.',
    '**Unit and period.** A standard is a cost per unit of output. A budget is a total for a department and a period, and it also covers sales, cash and capital spending.',
  ],
  guide: [
    'Contrasts what the cost should be with what it will probably be',
    'Contrasts the waste allowed for in a standard and in an estimate',
    'Contrasts control of cost with fixing prices and choosing between plans',
    'Contrasts a cost per unit with a budget of totals for a period, or its wider scope',
  ],
});

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = rng.pick([setting, compare])(x);
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes}. Its main material is ${x.input}. Some is always lost: ${x.loss}. The firm has no standard costs yet. One of the partners wants to bring them in, and another has doubts.\n\n${a.ask}\n(b) Explain management by exception, and state one benefit that standard costing would bring this firm and one limit it should expect. (3 marks)`,
    },
    conventions: ['Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: [`**${a.title}**`, ...a.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
      {
        text: [
          '**(b) Control by exception, a benefit and a limit**',
          '1. **Management by exception.** The firm sets a limit, such as a percentage of standard. Only variances beyond it are reported and studied, whether adverse or favourable. Managers do not spend time on small differences.',
          `2. **Benefit.** The cost of ${x.makes} is split into price and usage, so the firm can see whether to talk to the buyer of ${x.input} or to the workshop. A standard also gives a base for quotations and budgets.`,
          `3. **Limit.** Standards cost time and money to set, and must be revised when the price of ${x.input} or the method changes. Old standards give variances that mean nothing.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
      step(1, 'Part (b): only variances beyond a limit are studied, favourable ones included'),
      step(1, 'Part (b): one benefit tied to this firm, such as tracing a cost to price or usage'),
      step(1, 'Part (b): one limit, such as the cost of setting standards, dated figures or discouraged workers'),
    ],
    watch: [
      'A favourable variance beyond the limit is an exception too. Do not write only of overspending.',
      `Use the facts given. Naming ${x.input} and ${x.loss} earns more than a general list.`,
      'Give one separate idea for each mark.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.input, x.loss, x.makes].every((w) => s.prompt.text.includes(w) && text.includes(w));
}

export const theoryUnit = unitsFor('C25')(4, 'Theory: setting and using standards', 'Seven separate points in two parts, tied to one firm', { build, verify });
