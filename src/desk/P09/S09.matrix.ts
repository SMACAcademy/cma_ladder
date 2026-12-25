/** S09.d1: four units placed in the BCG matrix from sales figures, and the cash that the group must raise. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { CELL_NAME, RELATIVE, cellOf, linesNote, type Cell } from '@/generators/S/S09.figures';
import type { DeskSheet } from '../types';
import { agrees, clean, num, pickFirm, step, unitsFor } from './kit';
import { grab, plainCheck } from './T16.kit';

const unitOf = unitsFor('S09');
const LINE = 10;
const PRODUCTS = ['Ceiling fans', 'Bath soap', 'School bags', 'Pressure cookers', 'Bicycle tyres', 'Water filters', 'Hair oil', 'Umbrellas', 'Floor tiles', 'Table lamps', 'Steel trunks', 'Wall clocks'] as const;
const CELLS = ['star', 'question', 'cow', 'dog'] as const;
const ADVICE: Record<Cell, string> = {
  star: '**Build or hold.** It leads a market that grows fast. It should get what it needs, so that it still leads when the market calms down.',
  question: '**Build**, if it has a fair chance to catch up with its rival. Otherwise it should be sold early, since it takes much cash.',
  cow: '**Hold.** It should spend enough to keep its lead and pass on the rest. Its cash pays for the other units.',
  dog: '**Divest or harvest.** It has neither the lead nor a growing market. But first check whether another unit depends on it.',
};
const two = (n: number) => toDecimals(n, 2);

interface Unit { c: Cell; name: string; last: number; now: number; g: number; own: number; rival: number; rel: number; earns: number; needs: number }

function drawUnit(rng: Rng, c: Cell, name: string): Unit | null {
  const lead = c === 'star' || c === 'cow';
  const fast = c === 'star' || c === 'question';
  const last = rng.step(200, 800, 50);
  const g = fast ? rng.int(14, 30) : rng.int(2, 7);
  const now = last + (last * g) / 100;
  const rel = rng.pick(lead ? [1.2, 1.25, 1.5, 2] : [0.2, 0.25, 0.4, 0.5]);
  const rival = rng.step(40, 280, 20);
  const own = rival * rel;
  const [earns, needs] = c === 'star' ? [rng.int(40, 60), rng.int(66, 90)] : c === 'question' ? [rng.int(6, 14), rng.int(70, 110)] : c === 'cow' ? [rng.int(70, 100), rng.int(8, 18)] : [rng.int(3, 9), rng.int(12, 20)];
  if (!clean(now, own) || own + rival > 0.8 * now || rival < 0.1 * now) return null;
  return { c, name, last, now, g, own, rival, rel, earns, needs };
}

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const names = rng.shuffle(PRODUCTS);
  const drawn = rng.shuffle(CELLS).map((c, i) => drawUnit(rng, c, names[i] as string));
  if (drawn.some((u) => u === null)) return null;
  const units = drawn as Unit[];
  const of = (c: Cell) => units.find((u) => u.c === c) as Unit;
  const [star, question, cow, dog] = [of('star'), of('question'), of('cow'), of('dog')];
  const gap = (u: Unit) => u.needs - u.earns;
  const price = rng.int(10, 24);
  const surplus = -gap(cow);
  const short = gap(star) + gap(question);
  const raise = short + gap(dog) - surplus;
  const after = raise - gap(dog) - price;
  if (!clean(surplus, short, raise, after) || after < 5 || star.g === question.g) return null;
  return {
    prompt: {
      text: `${firm} has four units. The first table shows the markets, the second the cash that each unit will earn and need next year.\n\n(a) Work out the relative market share of each unit and the growth of its market.\n(b) Place the units in the BCG matrix, and say in one or two sentences each what the group should do with them.\n(c) How much cash must the group raise from outside next year if all four units stay and get what they need?\n(d) How much must it raise if it sells the dog for ₹ ${price} crore at the start of the year?`,
      tables: [
        { caption: 'Sales (₹ crore)', head: ['Unit', 'Whole market last year', 'Whole market this year', 'Unit this year', 'Largest rival this year'], rows: units.map((u) => [u.name, num(u.last), num(u.now), num(u.own), num(u.rival)]) },
        { caption: 'Cash next year (₹ crore)', head: ['Unit', 'Earned', 'Needed'], rows: units.map((u) => [u.name, num(u.earns), num(u.needs)]) },
      ],
    },
    conventions: [RELATIVE, linesNote(LINE), 'The group has no other cash. A unit that is sold at the start of the year neither earns nor needs cash in that year.'],
    checkpoints: [
      plainCheck('fast', `Growth of the market of “${star.name}” (%)`, star.g, 'Rise in the sales of the whole market, on last year’s figure.'),
      plainCheck('slow', `Growth of the market of “${cow.name}” (%)`, cow.g, 'Rise in the sales of the whole market, on last year’s figure.'),
      plainCheck('surplus', 'Cash surplus of the cash cow (₹ crore)', surplus, 'The cash cow leads a market that grows slowly. Earned less needed.'),
      plainCheck('short', 'Shortfall of star and question mark together (₹ crore)', short, 'Needed less earned, for both units in fast-growing markets.'),
      plainCheck('raise', 'To be raised if all four units stay (₹ crore)', raise, 'Shortfall of three units, less the surplus of the cash cow. The dog has a shortfall too.', (own) => (own.short ?? 0) + gap(dog) - (own.surplus ?? 0)),
      plainCheck('after', 'To be raised if the dog is sold (₹ crore)', after, 'The shortfall of the dog falls away, and its price comes in.', (own) => (own.raise ?? 0) - gap(dog) - price),
    ],
    answer: [
      {
        text: '**(a) Share and growth**\nShares have the same market below the line, so sales can be compared in place of shares.',
        tables: [{
          head: ['Unit', 'Relative market share', 'Growth of the market'],
          rows: units.map((u) => [u.name, `${num(u.own)} ÷ ${num(u.rival)} = ${two(u.rel)}`, `${num(u.now - u.last)} ÷ ${num(u.last)} = ${u.g}%`]),
        }],
      },
      {
        text: `**(b) Place and advice**\n${units.map((u, i) => `${i + 1}. **${u.name}: ${CELL_NAME[u.c].toLowerCase()}** (share ${u.rel > 1 ? 'high' : 'low'}, growth ${u.g > LINE ? 'high' : 'low'}). ${ADVICE[u.c]}`).join('\n')}`,
      },
      {
        text: '**(c) Cash if all units stay (₹ crore)**',
        tables: [{
          head: ['Unit', 'Earned', 'Needed', 'Surplus or (shortfall)'],
          rows: [
            ...units.map((u) => [u.name, num(u.earns), num(u.needs), gap(u) > 0 ? `(${num(gap(u))})` : num(-gap(u))]),
            ['**Total**', num(units.reduce((a, u) => a + u.earns, 0)), num(units.reduce((a, u) => a + u.needs, 0)), `**(${num(raise)})**`],
          ],
        }],
      },
      { text: `Star and question mark lack ${num(gap(star))} + ${num(gap(question))} = ${num(short)}, the dog lacks ${num(gap(dog))}, and the cash cow gives ${num(surplus)}. The group must raise **₹ ${num(raise)} crore**.` },
      { text: `**(d) Cash if the dog is sold**\n${num(raise)} − ${num(gap(dog))} (shortfall of the dog) − ${num(price)} (price) = **₹ ${num(after)} crore**. The sale helps twice: a drain stops, and money comes in.` },
    ],
    guide: [
      step(1, `Relative shares ${units.map((u) => two(u.rel)).join(', ')}`),
      step(1, `Growth ${units.map((u) => `${u.g}%`).join(', ')}, on last year’s sales of the whole market`),
      step(1, `Cells: ${units.map((u) => CELL_NAME[u.c].toLowerCase()).join(', ')}`),
      step(0.5, 'Advice for star and question mark, with the reason'),
      step(0.5, 'Advice for cash cow and dog, with the reason'),
      step(1, `Surplus of ${num(surplus)} from the cash cow against the shortfall of ${num(short)} of star and question mark`),
      step(1, `To be raised if all stay: ₹ ${num(raise)} crore, with the shortfall of the dog`),
      step(1, `To be raised after the sale: ₹ ${num(after)} crore, with both effects of the sale`),
    ],
    watch: [
      'Divide by the largest rival, not by the whole market. The plain share does not show who leads.',
      'Take the growth of the whole market. The table does not even give last year’s sales of the units.',
      'The sale of the dog has two effects: its shortfall ends, and its price comes in.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [markets, cash] = [0, 1].map((t) => (s.prompt.tables?.[t]?.rows ?? []).map(([name = '', ...x]) => ({ name, x: x.map((v) => Number(v.replace(/,/g, ''))) })));
  const units = (markets ?? []).map((m, i) => {
    const [last = NaN, now = NaN, own = NaN, rival = NaN] = m.x;
    const [earned = NaN, needed = NaN] = cash?.[i]?.x ?? [];
    const g = ((now - last) / last) * 100;
    return { cell: cellOf(own / rival, g, LINE), g, lacks: needed - earned };
  });
  const by = (c: Cell) => units.find((u) => u.cell === c) ?? { g: NaN, lacks: NaN };
  const all = units.reduce((a, u) => a + u.lacks, 0);
  return new Set(units.map((u) => u.cell)).size === 4 && agrees(s, {
    fast: by('star').g,
    slow: by('cow').g,
    surplus: -by('cow').lacks,
    short: by('star').lacks + by('question').lacks,
    raise: all,
    after: all - by('dog').lacks - grab(s, /dog for ₹ (\d+) crore/),
  });
}

export const matrixUnit = unitOf(1, 'Four units in the BCG matrix', 'Relative shares, market growth, cells with advice, and the cash to be raised with and without the dog', { build, verify });
