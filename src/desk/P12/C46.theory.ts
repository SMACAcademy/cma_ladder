/** C46.d4: theory. ROI and residual income compared in four points, then one of three shorter questions in three. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** The three divisions. */
  parts: string;
  /** One of them. */
  one: string;
  /** What a careless manager might cut. */
  cut: string;
  /** What only a person on the spot knows. */
  local: string;
}

const SCENES: Scene[] = [
  { firm: 'Vaishali Foods', parts: 'biscuits, noodles and tea', one: 'the tea division', cut: 'the tasting of new blends', local: 'the taste of buyers in each district' },
  { firm: 'Mandovi Engineering', parts: 'pumps, valves and gears', one: 'the gears division', cut: 'the repair of its lathes', local: 'the needs of the workshops nearby' },
  { firm: 'Sabarmati Textiles', parts: 'yarn, cloth and garments', one: 'the garments division', cut: 'the training of its tailors', local: 'the fashion of the season' },
  { firm: 'Karnali Health', parts: 'clinics, laboratories and pharmacies', one: 'the laboratory division', cut: 'the checking of its instruments', local: 'the hours at which patients come' },
  { firm: 'Bhima Motors', parts: 'scooters, spares and service', one: 'the service division', cut: 'the courses for its mechanics', local: 'the state of the local roads' },
  { firm: 'Tista Hotels', parts: 'hotels, canteens and catering', one: 'the catering division', cut: 'the care of its kitchens', local: 'the wedding season of each town' },
  { firm: 'Ganga Power Tools', parts: 'drills, saws and motors', one: 'the motors division', cut: 'the testing of finished motors', local: 'the voltage in each region' },
  { firm: 'Chenab Stationery', parts: 'paper, pens and school bags', one: 'the school bags division', cut: 'the designs for next year', local: 'the dates on which schools open' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const compare = (x: Scene): Part => ({
  ask: '(a) Compare return on investment (ROI) and residual income as measures of a division in four points. (4 marks)',
  title: '(a) ROI and residual income',
  points: [
    '**Form.** ROI is a percentage: operating profit ÷ operating assets. Residual income is an amount of money: operating profit less a charge for the assets at the required rate.',
    `**Size.** ROI allows divisions of different size to be compared. A large division easily shows more residual income than a small one, so ${x.firm} would have to set each a target that fits its size.`,
    `**New projects.** If the head of ${x.one} is judged by ROI, a project is refused when it earns less than the present rate, even though it earns more than capital costs. Residual income rises with every project that earns more than the required rate, so it brings goal congruence.`,
    '**Risk.** Residual income can charge a higher rate for riskier divisions or assets. ROI has no place for such a difference.',
  ],
  guide: ['A percentage against an amount after a charge for the assets', 'Comparison of divisions of different size', 'Effect on new projects and goal congruence', 'Different rates for different risks'],
});

const ENDS: Record<'gains' | 'age' | 'manager', (x: Scene) => Part> = {
  gains: (x) => ({
    ask: '(b) State two gains and one danger for the company in letting the divisions decide for themselves. (3 marks)',
    title: '(b) Letting the divisions decide',
    points: [
      `**Gain: local knowledge.** The head of a division knows ${x.local} and can act on it at once, without waiting for head office.`,
      `**Gain: managers and time.** The heads learn by carrying real responsibility, and the directors of ${x.firm} have time for long-range plans.`,
      '**Danger: loss of goal congruence.** A division may choose what is good for its own figures and bad for the company, for example by buying outside what a sister division could make more cheaply.',
    ],
    guide: ['A gain: quicker decisions on local knowledge', 'A second gain: training of managers, motivation or time at the top', 'A danger: loss of goal congruence, work done twice or poor decisions'],
  }),
  age: (x) => ({
    ask: '(b) “A division with old machines looks better than it is.” Explain this statement, and say how the company can deal with it. (3 marks)',
    title: '(b) Old machines and the measures',
    points: [
      '**Cause.** Depreciation lowers the book value of the machines every year. The same profit is then divided by a smaller amount, so ROI rises although nothing has improved.',
      `**Effect.** Residual income rises too, as the charge is worked out on the smaller book value. The head of ${x.one} may put off replacing worn-out machines, because new ones would bring both measures down.`,
      '**Remedy.** The company can value machines at gross cost or at replacement cost, or compare each division with a budget that allows for the age of its assets.',
    ],
    guide: ['Book value shrinks, so the same profit gives a higher rate', 'Residual income rises as well, or replacement is put off', 'Remedy: gross or replacement cost, or a target that allows for age'],
  }),
  manager: (x) => ({
    ask: '(b) Why should the head of a division be judged by other figures than the division itself, and why is it dangerous to look at one year only? (3 marks)',
    title: '(b) Manager, division and time',
    points: [
      `**The manager.** The head of ${x.one} can answer only for revenue, costs and assets on which that person decides. Shares of head office costs are left out.`,
      '**The division.** To see how the business as such is doing, all costs that it causes are counted, and often a share of head office costs too. A good manager may be in charge of a weak division, and the other way round.',
      `**One year only.** By cutting ${x.cut}, a manager can lift the profit of this year and harm later ones. So results should be watched over several years, together with measures that are not in rupees.`,
    ],
    guide: ['Manager: only controllable revenue, costs and assets', 'Division: all its costs, with or without a share of head office, so the two may differ', 'One year: profit now can be bought at the cost of later years'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = compare(x);
  const b = ENDS[rng.pick(['gains', 'age', 'manager'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: { text: `${x.firm} has three divisions: ${x.parts}. The head of each decides on prices, staff and smaller machines. The directors now want to pay these heads a bonus, and ask by which measure they should be judged.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point one or two sentences. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)), ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`))],
    watch: [
      'In a comparison, speak of **both** measures in every point.',
      'Four points for four marks: do not write the same thing twice in other words.',
      'Do not claim that residual income cures every fault. It shares the short view and the effect of old assets with ROI.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && s.prompt.text.includes(x.parts) && text.includes(x.one);
}

export const theoryUnit = unitsFor('C46')(4, 'Theory: how to judge a division', 'Seven separate points in two parts', { build, verify });
