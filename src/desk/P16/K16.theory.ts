/** K16.d4: a case without figures. The steps of target costing in the firm of the case, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** 'a cooking pot that keeps food warm' */
  thing: string;
  /** What buyers want most. */
  first: string;
  /** What buyers would hardly miss. */
  last: string;
  /** What the largest part of the cost is spent on. */
  big: string;
  /** What went wrong the last time. */
  past: string;
  /** A small saving that the shop floor could find. */
  small: string;
}

const CASES: Case[] = [
  { firm: 'Vasundhara Pots', thing: 'a pot that keeps food warm for six hours', first: 'food that stays hot', last: 'the choice of nine colours', big: 'bought steel and foam', past: 'its last pot was drawn first and priced afterwards, and shops refused it', small: 'fewer steps between press and polishing' },
  { firm: 'Kesar Suitcases', thing: 'a light suitcase', first: 'wheels that do not break', last: 'a printed lining', big: 'bought wheels, locks and handles', past: 'its last suitcase cost more than expected, and this was noticed after the moulds had been paid for', small: 'less waste when the shells are cut' },
  { firm: 'Meghdoot Raincoats', thing: 'a raincoat for riders', first: 'staying dry at speed', last: 'a bag with a zip', big: 'coated cloth and tape', past: 'its last raincoat had fourteen pockets that nobody had asked for', small: 'a better order of the sewing steps' },
  { firm: 'Navjyoti Stoves', thing: 'a stove that burns less wood', first: 'little smoke', last: 'a painted base', big: 'cast parts from two foundries', past: 'its last stove was sold at a loss for a year before anybody found out', small: 'fewer castings thrown away' },
  { firm: 'Sagarika Boats', thing: 'a boat for lake tours', first: 'safety in wind', last: 'carved wood on the bow', big: 'the hull and the engine', past: 'its last boat was finished ten months late', small: 'tools kept beside each boat' },
  { firm: 'Pallavi Planters', thing: 'a plant box that waters itself', first: 'plants that live through a holiday', last: 'a gift wrapping', big: 'pump, tank and sensor', past: 'its last box lost money although each department had kept to its budget', small: 'boxes packed flat and not one by one' },
  { firm: 'Arohan Cycles', thing: 'a tricycle for older riders', first: 'a stable ride', last: 'a second bell', big: 'frame tubes and gears', past: 'its last model was sold on a price that rivals undercut within weeks', small: 'shorter waits between welding and painting' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const steps = (x: Case): Part => ({
  ask: '(a) Explain in four steps how the firm should use target costing for the new product. (4 marks)',
  title: '(a) Four steps',
  points: [
    `**Price and volume from the market.** The firm asks buyers what they want from ${x.thing} and what they would pay, and looks at rival products. Here the first wish is ${x.first}. Price and number of units are set together.`,
    '**Profit, then target cost.** The profit wanted follows from the plans of the firm and the money put in. Price less profit gives the target cost. It covers design, making, selling and service.',
    `**Estimate and gap.** The first draft is costed with today’s methods. The amount above the target is the gap. The target is then shared among the parts by their value to buyers, so that each team has a target of its own. ${x.big.charAt(0).toUpperCase()}${x.big.slice(1)} deserve the closest look, as most of the money goes there.`,
    `**Closing the gap in the design.** Value engineering asks what each part must do and how this can be done for less. Things like ${x.last} go first, since buyers would hardly miss them. The draft is changed and costed again until it fits. If it never fits, the product is not launched.`,
  ],
  guide: [`Price and volume from the market, with ${x.first} as the first wish`, 'Profit wanted taken off to give a target cost that covers all functions', 'Draft costed, gap found, and target shared among parts and teams', 'Design changed by value engineering until the cost fits, or no launch'],
});

const SECOND: Record<'team' | 'kaizen' | 'plus', (x: Case) => Part> = {
  team: (x) => ({
    ask: '(b) The head of design says: “Cost is the business of the accounts department.” Reply in three points. (3 marks)',
    title: '(b) Why cost belongs to a mixed team',
    points: [
      '**Design fixes the cost.** Once the drawing is final, parts, tools and work are settled, and most of the later cost with them. Accountants can only record it then.',
      `**Everyone knows a different part.** Sales people know that buyers want ${x.first}, buyers of parts and suppliers know the prices of ${x.big}, and the shop floor knows what is hard to make. The accountant adds what each choice costs.`,
      `**Experience of the firm.** The board remembers that ${x.past}. A team that looks at price, design and cost together sees such a danger while the drawing can still be changed.`,
    ],
    guide: ['Most of the cost is settled by the design', 'Sales, buying, production, suppliers and accounts each add their knowledge', 'Link to the firm’s earlier product'],
  }),
  kaizen: (x) => ({
    ask: '(b) How does kaizen costing differ from target costing, and why does the firm need both? Answer in three points. (3 marks)',
    title: '(b) Target costing and kaizen costing',
    points: [
      '**Time.** Target costing works before the launch, while the design is open. Kaizen costing works during production, when design and tools are largely fixed.',
      `**Size and source.** A new design can save a lot at once, and the ideas come from the whole team and from suppliers. Kaizen saves in small steady steps, and the ideas come mostly from the shop floor, for example ${x.small}.`,
      '**Why both.** The design sets the level of cost at the start. Rivals then push the price down, and the profit lasts only if cost goes on falling. Kaizen can also win back what stayed open at the launch.',
    ],
    guide: ['Before the launch against during production', `Large savings by design against small steps, such as ${x.small}`, 'Price goes on falling after the launch, so cost must follow'],
  }),
  plus: (x) => ({
    ask: '(b) The owner would rather add 20% to the cost, “as we have always done”. Give three reasons against this in the present case. (3 marks)',
    title: '(b) Why not cost plus 20%?',
    points: [
      `**Buyers do not pay for cost.** They compare the product with others. If cost plus 20% lies above what they accept, ${x.thing} stays on the shelf.`,
      `**No pressure on cost.** Each extra, even ${x.last}, raises the price and with it the profit in rupees. Nobody has a reason to ask whether it is needed.`,
      `**Too late.** The cost is known only when the design is done. The board remembers that ${x.past}. A target set before the drawing brings such questions up in time.`,
    ],
    guide: ['Price depends on the market, not on cost', `Cost plus rewards needless cost such as ${x.last}`, 'The cost comes to light too late, as with the firm’s earlier product'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [steps(x), SECOND[rng.pick(['team', 'kaizen', 'plus'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: { text: `${x.firm} plans ${x.thing}. In talks with buyers, the first wish was ${x.first}, and the last was ${x.last}. More than half of the cost will go into ${x.big}. The board is worried, because ${x.past}. A new director suggests target costing.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each step or point two or three sentences and link it to the firm. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Begin with the price. An answer that begins with the estimate of cost describes cost-plus pricing.',
      'Name facts of the case: the first and the last wish, the largest cost, what happened before.',
      'Value engineering keeps the function and lowers the cost. It does not mean a worse product.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.first, x.last].every((f) => text.includes(f)) && text.toLowerCase().includes(x.big);
}

export const theoryUnit = unitsFor('K16')(4, 'Case: a new product planned to a cost', 'Four steps of target costing for the firm, then three points on teams, kaizen or cost-plus', { build, verify });
