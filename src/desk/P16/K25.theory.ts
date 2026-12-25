/** K25.d4: a case without figures. What the simple books no longer show, then goods that stay long, a bonus for a full warehouse, or the published accounts. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  /** 'makes sandals and work boots.' */
  story: string;
  /** Why the flow is quick. */
  quick: string;
  /** Where a unit may be now. */
  stage: string;
  waste: string;
  part: string;
  change: string;
  slow: string;
  stock: string;
  season: string;
}
const CASES: Case[] = [
  { firm: 'Kaveri Footwear', story: 'makes sandals and leather boots.', quick: 'a pair of sandals passes from cutting to packing in three hours', stage: 'cutting, sewing or gluing', waste: 'pieces of sole that crack in the press', part: 'buckles', change: 'a new buckle takes the place of two old ones', slow: 'the leather for its boots, which is tanned in its own pits for two months', stock: 'sandals for the summer, made from January on', season: 'summer' },
  { firm: 'Mayur Umbrellas', story: 'makes umbrellas and wooden walking sticks.', quick: 'an umbrella is put together in two hours', stage: 'the frame shop, the sewing room or the final test', waste: 'ribs that bend when they are fixed', part: 'handles', change: 'a plastic tip replaces the metal one', slow: 'its walking sticks, whose wood is dried and oiled for ten weeks', stock: 'umbrellas for the rains, made from February on', season: 'rainy season' },
  { firm: 'Surabhi Foods', story: 'fills spices into tins and makes mango pickle.', quick: 'spices are ground, mixed and filled within a morning', stage: 'grinding, mixing or filling', waste: 'scoops of spice that stick to the mixer and are washed out', part: 'tin lids', change: 'the tins get a smaller label', slow: 'its pickle, which rests in jars for three months', stock: 'gift tins for Diwali, filled from July on', season: 'festival season' },
  { firm: 'Tarang Audio', story: 'puts small radios together and builds loudspeakers for halls.', quick: 'a radio leaves the line forty minutes after its first screw', stage: 'soldering, fitting or testing', waste: 'boards that burn out in the test', part: 'knobs', change: 'one chip takes over the work of three parts', slow: 'its hall loudspeakers, whose cases are glued, dried and painted over six weeks', stock: 'radios for a cricket season, made four months ahead', season: 'cricket season' },
  { firm: 'Himgiri Woollens', story: 'knits caps and weaves carpets.', quick: 'a cap is knitted, washed and packed in one day', stage: 'knitting, washing or packing', waste: 'threads of wool that tear on the machine', part: 'labels', change: 'the caps get a thinner lining', slow: 'its carpets, each of which is on the loom for four months', stock: 'caps for the winter, knitted from May on', season: 'winter' },
  { firm: 'Akash Kites', story: 'makes paper kites and large tents.', quick: 'a kite is cut, glued and packed in one hour', stage: 'cutting, gluing or drying', waste: 'sheets of paper that tear in the drying room', part: 'reels of string', change: 'the frame gets one stick fewer', slow: 'its tents, whose cloth is coated and aged for seven weeks', stock: 'kites for January, made from September on', season: 'kite season' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const lost = (x: Case): Part => ({
  ask: '(a) The firm has decided to use backflush accounting for its quick goods. Name four things that the new books will no longer show or will show too late, and say for each how the firm can make up for it. (4 marks)',
  title: '(a) What the books no longer show',
  points: [
    `**Where a unit is.** There is no work in progress account. Nobody can read from the books whether goods are in ${x.stage}. As ${x.quick}, a look at the line and a list of the day’s output are enough.`,
    `**Waste that nobody reports.** The books take out only what good units call for. The ${x.waste} were used as well, so the stock in the books stays too high. A slip for scrap on each machine and a regular count make up for it.`,
    `**Parts that disappear.** If ${x.part} are missing, no entry tells on which day it happened. They should be counted often, every week for parts that are dear or easy to carry away.`,
    `**A change of the design.** In the case, ${x.change}. The books go on taking out the old parts until the bill of materials is changed. No change may start on the line before the bill has been corrected.`,
  ],
  guide: ['No stage of the work: list of output, look at the line', `Unreported waste, here ${x.waste}: slips and counts`, `Missing ${x.part}: frequent counts`, 'Design change: bill corrected before the start'],
});

const SECOND: Record<'slow' | 'bonus' | 'accounts', (x: Case) => Part> = {
  slow: (x) => ({
    ask: '(b) The director wants the same simple books for the whole firm, “so that we have one system”. Discuss this in three points. (3 marks)',
    title: '(b) One system for all goods?',
    points: [
      `**The long process does not fit.** The case itself names an example: ${x.slow}. In these weeks material, labour and overhead go into goods that are not finished. The simple books would leave their labour and overhead out of the stock, or leave them out altogether.`,
      '**What goes wrong.** Cost of these weeks would be charged to the month although nothing was finished. The stock would be too low and the profit would jump from month to month. A loss on the way would be found only at the end.',
      '**Two systems are no disorder.** Quick goods get simple books, and the slow ones keep entries for each step. The time in the works draws the line. If the long process can be made shorter one day, the question may be asked again.',
    ],
    guide: ['Weeks of work in process would be missing', 'Effect on stock and on the profit of single months', 'Two systems, with the time in the works as the line'],
  }),
  bonus: (x) => ({
    ask: '(b) The works manager gets a bonus on the monthly profit. The firm must choose between completion and sale as the point at which conversion cost is charged to goods. Discuss this choice in three points. (3 marks)',
    title: '(b) Completion or sale?',
    points: [
      '**Completion lets output raise the profit.** Each unsold unit takes labour and overhead with it into the stock. A manager who is paid by the profit is tempted to make more than is sold.',
      '**With the sale this ends.** Conversion cost of unsold goods is charged in the month in which it is spent. Only a sale raises the profit. This suits a firm that wants little stock.',
      `**But look at the ${x.season}.** The firm builds a stock on purpose: ${x.stock}. With the sale as the point these months would show losses, though the manager only follows the plan. So agree on this stock beforehand, and judge the manager against the plan or on orders delivered on time.`,
    ],
    guide: ['Completion: overhead goes into the stock with each unsold unit', 'Sale: only sales raise the profit', `Stock for the ${x.season}: judge by the plan`],
  }),
  accounts: (x) => ({
    ask: '(b) The auditor asks how the published accounts will be drawn up from the new books, in which conversion cost is charged to goods only at the sale. Answer in three points. (3 marks)',
    title: '(b) The published accounts',
    points: [
      '**What the standards ask.** Stock has to carry its material and a fair share of labour and overhead at normal output. In the new books unsold goods carry material only.',
      `**When it matters.** If hardly anything is on hand at the year’s end, the gap is too small to matter. If the year ends while the firm holds ${x.stock}, the gap is large and must be corrected.`,
      '**How it is done.** The stock is counted on the last day of the year. Conversion cost for finished and half-done goods is added in one entry: stock is debited, cost of goods sold credited. The firm keeps the count, the rates and the bills of materials, so that the auditor can follow the figure.',
    ],
    guide: ['Stock with a fair share of conversion cost', `Depends on the stock on that day, here ${x.stock}`, 'Count, one entry, and papers for the auditor'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const kind = rng.pick(['slow', 'bonus', 'accounts'] as const);
  const [a, b] = [lost(x), SECOND[kind](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: {
      text: `${x.firm} ${x.story} Its material comes each morning, and ${x.quick}. So far every step has been written down. The accountant shows the owner that these entries cost more than the pay of two people, and that hardly anybody reads the reports.\n\nSome facts from a walk through the works: nobody writes down the ${x.waste}. ${x.part.charAt(0).toUpperCase()}${x.part.slice(1)} lie in open boxes. Next month ${x.change}. Not everything is quick here. An example is ${x.slow}. Each year it builds a stock of ${x.stock}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)), ...b.guide.map((g) => step(1, `Part (b): ${g.charAt(0).toLowerCase()}${g.slice(1)}`))],
    watch: [
      'Name the loss and the remedy in each point of part (a).',
      'Fewer entries mean more counts, not fewer.',
      'Take the facts of the case for each point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.stage, x.waste, x.part, x.change].every((y) => text.includes(y)) && [x.slow, x.stock].some((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K25')(4, 'Case: fewer entries, and what goes with them', 'What backflush books no longer show and how to make up for it, then slow goods, a bonus on profit, or the published accounts', { build, verify });
