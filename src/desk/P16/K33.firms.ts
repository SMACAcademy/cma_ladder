/** K33.d1, a whole question: three firms put on one footing, compared line by line, and advice for the one that looked cheapest. */
import { depreciationOf, idlePlantPart, onOneFooting } from '@/engine/strategic/commonFooting';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, clean, grab, inr, num, pickFirm, rate as money, rupeeCheck, statement, step, unitsFor } from './K27.kit';

const unitOf = unitsFor('K33');
const TRADES = [['steel trunks', 'trunk', 'sheet steel'], ['wooden doors', 'door', 'timber'], ['cotton quilts', 'quilt', 'cotton'], ['brass taps', 'tap', 'brass'], ['rubber mats', 'mat', 'rubber']] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one, stuff] = rng.pick(TRADES);
  const units = [rng.step(4000, 8000, 1000), rng.step(20_000, 36_000, 2000), rng.step(10_000, 18_000, 1000)] as const;
  const price = rng.step(40, 80, 10);
  const far = rng.pick([2, 3, 4, 5, 10]);
  const kg = [rng.pick([2.1, 2.2, 2.3, 2.4]), 2, rng.pick([2, 2.1])] as const;
  const use = rng.pick([[60, 90, 75], [60, 80, 75], [75, 90, 80], [50, 80, 70], [60, 90, 80]] as const);
  const [rent, salary, machines, interest] = [rng.int(5, 10), rng.int(4, 9), rng.pick([50, 75, 100]), rng.int(12, 20)];
  const wear = depreciationOf(units[0] * machines, 20, 2);
  const gapWear = (wear.straight - wear.falling) / units[0];
  const material = [kg[0] * price, kg[1] * price, kg[2] * (price + far)] as const;
  // In the books Firm P is always the cheapest. By the rules none, one or both of the others are cheaper.
  const own = [rng.step(40, 60, 1), rng.step(38, 72, 1)] as const;
  const mine = material[0] + own[0] + own[1];
  const cheaper = rng.int(0, 2);
  const [second, third] = rng.shuffle([0, 1].map((i) => Math.round(mine + (i < cheaper ? -1 : 1) * rng.int(3, 12)))) as [number, number];
  // The larger firms have the lower overheads a unit. What is left of their cost is wages.
  const over = [own[1], own[1] - rng.int(1, 9), own[1] - rng.int(1, 9)] as const;
  const wages = [own[0], Math.round(second - material[1] - over[1]), Math.round(third - material[2] - over[2])] as const;
  const bookedOver = [over[0] - rent - salary - gapWear, over[1] + interest, over[2]] as const;
  const books = [0, 1, 2].map((i) => material[i]! + wages[i]! + bookedOver[i]!) as [number, number, number];
  const firm = [
    onOneFooting({ units: units[0], reported: units[0] * books[0], missing: units[0] * (rent + salary), depreciation: { booked: wear.falling, common: wear.straight } }),
    onOneFooting({ units: units[1], reported: units[1] * books[1], kept: units[1] * interest }),
    onOneFooting({ units: units[2], reported: units[2] * books[2] }),
  ] as const;
  const idle = Math.round(idlePlantPart(over[0], use[0], use[1]) * 1e6) / 1e6;
  const saving = units[0] * (kg[0] - kg[1]) * price;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const unit = firm.map((f) => r2(f.unit)) as [number, number, number];
  if (bookedOver[0] < 10 || over[1] < 24 || over[2] < 24 || Math.min(...wages) < 36 || Math.max(...wages) > 76 || !clean(idle, r2(saving), wear.falling) || !material.every((x) => clean(r2(x)))) return null;
  if (books[0] >= Math.min(books[1], books[2]) - 2 ) return null;
  // No two firms stand level, and the better first step is clear.
  if (Math.min(Math.abs(unit[0] - unit[1]), Math.abs(unit[0] - unit[2]), Math.abs(unit[1] - unit[2])) < 1.5 || Math.abs(material[0] - material[1] - idle) < 0.5) return null;
  const m = (x: number) => money(r2(x));
  const total = (i: 0 | 1 | 2, x: number) => num(Math.round(units[i] * x));
  const gap = r2(unit[0] - unit[1]);
  const [byStuff, byWages, byOver] = [r2(material[0] - material[1]), wages[0] - wages[1], over[0] - over[1]];
  const ahead = (x: number) => (x > 0 ? `${m(x)} dearer` : x < 0 ? `${m(-x)} cheaper` : 'the same');
  const more = [['material', byStuff] as const, ['idle plant', idle] as const].sort((x, y) => y[1] - x[1]);

  const [bestOther, bestBooked] = [Math.min(unit[1], unit[2]), Math.min(books[1], books[2])];
  const costs = `It makes a ${one} for ${m(unit[0])}, against ${m(unit[1])} in Firm Q and ${m(unit[2])} in Firm R.`;
  const verdict = [
    `**Firm P is the cheapest of the three, but by less than its owner thinks. And it can still learn something.** ${costs}`,
    `**Firm P is not the cheapest of the three. Firm ${unit[1] < unit[2] ? 'Q' : 'R'} is.** ${costs}`,
    `**Firm P is not the cheapest of the three, but the dearest.** ${costs}`,
  ][cheaper]!;
  const missing = 'the building and the owner’s work are not in its books, and because its depreciation is lower in this year';

  return {
    prompt: {
      text: `Three makers of ${goods} have joined a scheme of uniform costing. ${pickFirm(rng)} (Firm P) is the smallest. Its owner has seen the reported figures below and says: “We are the cheapest of the three. We can learn nothing here.”\n\nThe rules of the scheme: every firm charges rent for the building it uses, and a salary for every manager. Interest is left out. Depreciation is by the straight line.\n\nFrom the notes to the figures:\n- Firm P works in its own building, which could be let for ${inr(units[0] * rent)} a year. It is run by its owner, who takes no salary. A manager would cost ${inr(units[0] * salary)}. Its machines cost ${inr(units[0] * machines)} and are in their second year. It writes off 20% a year on the falling balance. The rate of the group is 20% too.\n- Firm Q has ${inr(units[1] * interest)} of interest in its overheads. It pays rent and a manager, and uses the straight line.\n- Firm R works by the rules already. It lies far from the suppliers and pays freight on its material.\n\nPrice of material: ${inr(price)} a kg for Firms P and Q, ${inr(price + far)} for Firm R.\n\n(a) Work out the cost of a ${one} in each firm as reported and by the rules of the scheme.\n(b) Compare Firm P with Firm Q, line by line.\n(c) All overheads are fixed. How much of the overheads a ${one} of Firm P comes from its lower use of the plant, against Firm Q? How much would Firm P save in a year if it used as little ${stuff} as Firm Q?\n(d) Answer the owner of Firm P. Say what it should do first, and which gaps between the three firms cannot be closed by better work.`,
      tables: [
        {
          caption: 'Figures as reported for the year (₹)',
          head: ['Item', 'Firm P', 'Firm Q', 'Firm R'],
          rows: [
            ['Units made', ...units.map(num)],
            ['Material used a unit, in kg', ...kg.map(String)],
            ['Material', total(0, material[0]), total(1, material[1]), total(2, material[2])],
            ['Wages', total(0, wages[0]), total(1, wages[1]), total(2, wages[2])],
            ['Overheads', total(0, bookedOver[0]), total(1, bookedOver[1]), total(2, bookedOver[2])],
            ['Use of the plant', ...use.map((x) => `${x}%`)],
          ],
        },
      ],
    },
    conventions: ['The three firms make the same product. The machines have no scrap value.'],
    checkpoints: [
      rupeeCheck('over', 'Overheads of Firm P by the rules of the scheme', units[0] * over[0], 'Two costs are missing in the books, and one is worked by another method.'),
      rupeeCheck('p', `Cost of a ${one} in Firm P by the rules`, unit[0], 'Material, wages and the changed overheads ÷ units.', (own) => (units[0] * (material[0] + wages[0]) + (own.over ?? 0)) / units[0], 0.01),
      rupeeCheck('q', `Cost of a ${one} in Firm Q by the rules`, unit[1], 'Take out what the scheme leaves out.', undefined, 0.01),
      rupeeCheck('idle', `Overheads a ${one} of Firm P that come from idle plant`, idle, 'What would they be at the use of Firm Q?', (own) => ((own.over ?? 0) / units[0]) * (1 - use[0] / use[1]), 0.01),
      rupeeCheck('saving', `Saving on ${stuff} in a year`, r2(saving), 'Gap in kilograms × units × the price that Firm P pays.'),
    ],
    answer: [
      {
        text: `**(a) One footing**\nDepreciation of Firm P in the books: 20% of (${inr(units[0] * machines)} − ${inr(wear.straight)}) = ${inr(wear.falling)}. Straight line: ${inr(wear.straight)}. So ${inr(wear.straight - wear.falling)} more.`,
        tables: [
          statement('From the books to the rules of the scheme (₹)', ['Firm P', 'Firm Q', 'Firm R'], [
            ['Overheads as reported', units[0] * bookedOver[0], units[1] * bookedOver[1], units[2] * bookedOver[2]],
            ['Add: rent of the own building', units[0] * rent, 0, 0],
            ['Add: salary for the owner’s work', units[0] * salary, 0, 0],
            ['Add: more depreciation', wear.straight - wear.falling, 0, 0],
            ['Less: interest', 0, units[1] * interest, 0],
            ['**Overheads by the rules**', units[0] * over[0], units[1] * over[1], units[2] * over[2]],
          ]),
          {
            caption: `Cost of a ${one} (₹)`,
            head: ['Line', 'Firm P', 'Firm Q', 'Firm R'],
            rows: [
              ['Material', ...material.map((x) => m(x))],
              ['Wages', ...wages.map((x) => m(x))],
              ['Overheads by the rules', ...over.map((x) => m(x))],
              ['Cost by the rules', ...unit.map((x) => m(x))],
              ['Cost as reported', ...books.map((x) => m(x))],
            ],
          },
        ],
      },
      { text: `**(b) Firm P against Firm Q**\nMaterial: ${ahead(byStuff)}. Wages: ${ahead(byWages)}. Overheads: ${ahead(byOver)}. In all, Firm P is ${ahead(gap)} for each ${one}.` },
      {
        text: `**(c) Idle plant and ${stuff}**\nAt ${use[1]}% use, the overheads of Firm P would be ${inr(over[0])} × ${use[0]} ÷ ${use[1]} = ${inr(over[0] - idle)} a ${one}. So ${inr(idle)} come from idle plant.\n${stuff.charAt(0).toUpperCase()}${stuff.slice(1)}: (${kg[0]} − ${kg[1]}) kg × ${num(units[0])} × ${inr(price)} = ${inr(r2(saving))} a year.`,
      },
      {
        text: [
          '**(d) Answer to the owner of Firm P**',
          verdict,
          cheaper === 0
            ? `- By the books its lead was ${m(bestBooked - books[0])} a ${one}. By the rules it is ${m(bestOther - unit[0])}. The books showed too much because ${missing}. Firm Q looked dearer than it is because it counts interest.`
            : `- It looked cheapest at ${m(books[0])} only because ${missing}. Firm Q looked dearer than it is because it counts interest.`,
          `- **Do first:** ${more[0]![0] === 'material' ? `look into ${stuff}. It loses ${m(byStuff)} a ${one} here, more than through idle plant (${inr(idle)}).` : `find orders for the idle plant. This is worth ${inr(idle)} a ${one}, more than ${stuff} (${m(byStuff)}).`} Then take up the other of the two.`,
          `- **What it can learn from Firm Q:** how to cut and store ${stuff}. Both pay the same price, so the whole gap lies in the use.`,
          byWages < 0 ? `- **What others can ask Firm P:** it needs ${m(-byWages)} less in wages than Firm Q. Does this come from the rate of pay or from the pace?` : `- Wages ${byWages === 0 ? 'show no gap to Firm Q' : `are ${m(byWages)} higher than in Firm Q. Rate and hours have to be compared before anything is said about the pace`}.`,
          `- **Not a matter of better work:** Firm R pays ${inr(far)} more a kg because of freight. This follows from its place. And Firm P is small: some of its overheads, such as the manager, are spread over ${num(units[0])} units only.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'Rent and salary added for Firm P'),
      step(0.5, `Depreciation changed by ${inr(wear.straight - wear.falling)}`),
      step(0.5, 'Interest taken out for Firm Q'),
      step(1, `Costs of Firms P and Q by the rules: ${m(unit[0])} and ${m(unit[1])}`),
      step(0.5, `Cost of Firm R, which needs no change: ${m(unit[2])}`),
      step(0.5, `Costs as reported: ${books.map((x) => m(x)).join(', ')}`),
      step(1, 'Firm P and Firm Q compared line by line'),
      step(0.5, `${inr(idle)} a ${one} from idle plant`),
      step(0.5, `${inr(r2(saving))} a year from less ${stuff}`),
      step(0.5, `The owner is told that Firm P is really ${['the cheapest, but by less', 'in the middle', 'the dearest'][cheaper]!}, and why the books misled`),
      step(0.5, 'First step chosen by comparing the two gains'),
      step(0.5, 'Freight and size named as gaps that better work cannot close'),
    ],
    watch: [
      'Do not add the whole straight-line charge. Only the difference to the charge in the books comes in.',
      'No cash is paid for the rent and the owner’s salary. They are there for the comparison.',
      'Value the saving in material at the price that Firm P pays.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const cell = (r: number, f: number) => at(s, 0, r, f + 1);
  const kilo = (f: number) => Number(s.prompt.tables![0]!.rows[1]![f + 1]);
  const units = cell(0, 0);
  const machines = grab(s, /machines cost ₹ ([\d,]+) and/);
  // Second year: 20% of what is left after the first, against 20% of the cost.
  const over = cell(4, 0) + grab(s, /be let for ₹ ([\d,]+) a year/) + grab(s, /manager would cost ₹ ([\d,]+)\./) + 0.2 * machines - 0.2 * 0.8 * machines;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const p = (cell(2, 0) + cell(3, 0) + over) / units;
  const q = (cell(2, 1) + cell(3, 1) + cell(4, 1) - grab(s, /Firm Q has ₹ ([\d,]+) of interest/)) / cell(0, 1);
  const r = (cell(2, 2) + cell(3, 2) + cell(4, 2)) / cell(0, 2);
  const booked = [0, 1, 2].map((f) => (cell(2, f) + cell(3, f) + cell(4, f)) / cell(0, f)) as [number, number, number];
  if (booked[0] >= Math.min(booked[1], booked[2])) return false;
  // The answer places Firm P where the rules put it.
  const cheaper = [q, r].filter((x) => x < p).length;
  if (!s.answer.some((a) => a.text.includes(['Firm P is the cheapest of the three, but by less', `three. Firm ${q < r ? 'Q' : 'R'} is.`, 'three, but the dearest'][cheaper]!))) return false;
  return agrees(s, {
    over: r2(over), p: r2(p), q: r2(q), idle: r2((over / units) * (1 - cell(5, 0) / cell(5, 1))),
    saving: r2(units * (kilo(0) - kilo(1)) * grab(s, /material: ₹ ([\d,]+) a kg/)),
  });
}
export const firmsUnit = unitOf(1, 'Three firms on one footing', 'Costs changed to common rules, compared line by line, the price of idle plant and waste, and an answer to a firm that felt cheapest', { build, verify });
