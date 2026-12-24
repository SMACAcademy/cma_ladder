/** K17.d4: a case without figures. What to watch in each phase, then one of three shorter questions on the life view. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** 'a lamp that wakes people with light' */
  thing: string;
  /** Cost that will come after the sale. */
  after: string;
  /** How easy it is to copy: a clause. */
  copy: string;
  easy: boolean;
  /** What the board looks at today. */
  habit: string;
  /** New use or new buyers in maturity. */
  fresh: string;
}

const CASES: Case[] = [
  { firm: 'Arunoday Lamps', thing: 'a lamp that wakes people with light', after: 'the free change of broken bulbs for three years', copy: 'any lamp maker could copy it within months', easy: true, habit: 'the profit of each quarter', fresh: 'night nurses and shift workers' },
  { firm: 'Jaladhi Filters', thing: 'a filter that takes salt out of well water', after: 'the return of used filters, which must not be thrown away', copy: 'a patent protects it for eight years', easy: false, habit: 'the cost of making one unit', fresh: 'fish farms' },
  { firm: 'Mayank Telescopes', thing: 'a telescope that finds stars by itself', after: 'new star maps, which are promised free for ten years', copy: 'only two firms in the world can grind such lenses', easy: false, habit: 'the margin of each month', fresh: 'schools and hotels in dark regions' },
  { firm: 'Tulika Colours', thing: 'a wall paint that can be wiped off', after: 'the cleaning of the mixing site', copy: 'every paint maker can find out the recipe', easy: true, habit: 'the sales of each region', fresh: 'kindergartens and cafés' },
  { firm: 'Vayuvega Bikes', thing: 'a cargo bicycle for families', after: 'spare parts, which are promised for twelve years', copy: 'the frame is simple, and others could build it soon', easy: true, habit: 'the yearly profit and loss account', fresh: 'small traders and post offices' },
  { firm: 'Dhanya Seeds', thing: 'a rice seed that needs less water', after: 'field visits to buyers for two seasons', copy: 'a plant right protects it for years', easy: false, habit: 'the research budget of each year', fresh: 'neighbouring states with little rain' },
  { firm: 'Komal Prams', thing: 'a pram that folds itself', after: 'the recall and repair of prams with weak springs', copy: 'the folding joint is protected and hard to build', easy: false, habit: 'the cost of each department', fresh: 'airports that lend prams' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }

const phases = (x: Case): Part => ({
  ask: '(a) What should the firm expect and watch in each of the four phases on the market? (4 marks)',
  title: '(a) The four phases',
  points: [
    `**Introduction.** Few people know ${x.thing}. Units are few, so each one is dear to make, and the launch costs a lot. A loss is normal. The firm should watch how many buyers come back or recommend it, and how long its cash will last.`,
    `**Growth.** Sales rise fast, unit cost falls, and the product begins to earn. Rivals see this. Here ${x.copy}. ${x.easy ? 'So they will enter soon, and the firm must be quick with capacity and dealers.' : 'So they will need time or another way, and the firm can use this time to build capacity and dealers.'} It should not plan as if growth had no end.`,
    `**Maturity.** Sales are high and nearly flat, and price is under pressure. Cost control matters most now. New buyers, such as ${x.fresh}, can make this phase longer.`,
    `**Decline.** Sales fall. The product stays as long as it brings more than the cost that would end with it. The firm spends little on it, and keeps money ready for ${x.after}.`,
  ],
  guide: ['Introduction: few units, high unit cost and launch cost, a loss is normal, cash must last', `Growth: falling unit cost, first profits, ${x.easy ? 'rivals who enter soon' : 'rivals who are held off for a time'}, capacity with care`, `Maturity: price pressure, cost control, new buyers such as ${x.fresh}`, `Decline: stay as long as it brings more than it causes, and provide for ${x.after}`],
});

const SECOND: Record<'gain' | 'price' | 'limits', (x: Case) => Part> = {
  gain: (x) => ({
    ask: `(b) So far the board looks only at ${x.habit}. What would it gain from a statement for the whole life? Give three points. (3 marks)`,
    title: '(b) What the life view adds',
    points: [
      `**Nothing is left out.** Development lies before the first sale and ${x.after} after the last ones. Neither shows up in ${x.habit}, but the product causes both and must earn them.`,
      '**Action while it still helps.** Most of the life cost is settled by the design. For the next product, a plan for the whole life can be drawn up before the design is final. It then shows where a change on paper saves money for years.',
      '**Better choices.** Price, date of launch and quality can be judged by what they bring over all years. A dearer design or a low first price may look bad in one year and still be right.',
    ],
    guide: [`Costs before and after the sale are included, here ${x.after}`, 'Most cost is settled early, so it can be shaped in time', 'Price, date and quality are judged over all years'],
  }),
  price: (x) => ({
    ask: '(b) Should the firm start with a high or a low price? Give your view and support it with three points. (3 marks)',
    title: '(b) High or low price at the start',
    points: x.easy
      ? [
          `**Low.** In the case, ${x.copy}. A high price would invite rivals at once. A low one, called penetration pricing, makes the market less attractive to them.`,
          '**Volume brings cost down.** With many units, design and tools are spread widely and workers gain practice. A price that is too low for the first months can be right for the whole life.',
          '**The risk must be named.** The firm needs capacity and cash for a large start, and a price is hard to raise later. It should check that all years together still earn the profit wanted.',
        ]
      : [
          `**High.** In the case, ${x.copy}. So rivals cannot come in soon below the price. This way is called price skimming.`,
          '**Eager buyers pay first.** Those who need the product most pay well, and this money helps to earn back the development early. Later the price comes down step by step and opens the market for others.',
          '**The risk must be named.** A high price draws attention, and buyers may wait if they expect cuts. The firm should plan its steps, and bring unit cost down in time for the lower price.',
        ],
    guide: x.easy
      ? ['Low start, since the product is easy to copy', 'Volume spreads cost and brings practice', 'Risk: capacity, cash and a price that is hard to raise']
      : ['High start, since rivals are held off', 'Eager buyers earn back the development early', 'Risk: buyers wait for cuts, so the steps must be planned'],
  }),
  limits: (x) => ({
    ask: '(b) State three limits of life cycle costing that the firm should keep in mind. (3 marks)',
    title: '(b) Limits of life cycle costing',
    points: [
      `**Later years are guesses.** Nobody knows today how long ${x.thing} will sell or at which price. The firm should show what happens if sales are lower or the life is shorter.`,
      '**Phases are no timetable.** They are seen clearly only in looking back. A firm that takes one weak year for the decline and ends its advertising may bring the decline about by itself.',
      `**It takes work and time value.** Costs must be collected by product and not by department or year. Late money, such as that for ${x.after}, is worth less than early money, so plain sums can mislead.`,
    ],
    guide: ['Sales, prices and length of life are estimates and should be varied', 'Phases cannot be read off with certainty', 'Data must be kept by product, and late money discounted'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [phases(x), SECOND[rng.pick(['gain', 'price', 'limits'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: { text: `${x.firm} is about to launch ${x.thing}. The development took three years. The firm knows that ${x.copy}. After the sale it will have to pay for ${x.after}. Up to now, its board has looked only at ${x.habit}. The new controller wants to plan the whole life of the product.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each phase or point two or three sentences and link it to the firm. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Say for each phase what happens to sales, cost and profit, and what the firm should do.',
      'Name facts of the case: how easily the product is copied, and what comes after the sale.',
      'Decline does not mean loss. A product may still bring cash.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && text.includes(x.after) && text.includes(x.fresh);
}

export const theoryUnit = unitsFor('K17')(4, 'Case: planning a whole product life', 'What to watch in the four phases, then three points on the life view, the first price or its limits', { build, verify });
