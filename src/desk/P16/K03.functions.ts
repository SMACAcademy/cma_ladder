/** K03.d1, a whole question: what each function of a product costs and is worth, three ideas judged by function and in rupees, a second model, and a reply to the head of the works. */
import { functionCosts } from '@/engine/strategic/functionValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, at, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

/** Parts in the order: main work, body, safety, looks. The last part only looks good, and the third keeps the user safe. */
const PRODUCTS = [
  {
    good: 'electric kettles', one: 'kettle', functions: ['Heats water', 'Keeps user safe', 'Looks good'],
    parts: ['Heating plate', 'Body', 'Lid with lock', 'Chrome ring'], shares: [[100, 0, 0], [40, 30, 30], [0, 100, 0], [0, 0, 100]],
    plain: 'a printed ring in place of the chrome ring', cheap: 'a lid without a lock', fails: 'the lid opened and hot water ran out whenever the kettle fell over', rule: 'The booklet that comes with each kettle promises that it stays shut if it falls.',
    extra: 'a plate that boils the water in half the time', small: 'travel kettle',
  },
  {
    good: 'step ladders', one: 'ladder', functions: ['Lifts user', 'Stands firm', 'Looks good'],
    parts: ['Steps', 'Frame', 'Rubber feet', 'Painted shield'], shares: [[100, 0, 0], [50, 30, 20], [0, 100, 0], [0, 0, 100]],
    plain: 'a printed label in place of the painted shield', cheap: 'feet of hard plastic', fails: 'the ladder slipped on wet tiles', rule: 'The booklet that comes with each ladder promises a firm stand on wet floors.',
    extra: 'broader steps on which one can stand for an hour', small: 'two-step ladder',
  },
  {
    good: 'cycle helmets', one: 'helmet', functions: ['Softens a blow', 'Stays in place', 'Looks good'],
    parts: ['Foam', 'Shell', 'Strap and buckle', 'Metal badge'], shares: [[100, 0, 0], [60, 10, 30], [0, 100, 0], [0, 0, 100]],
    plain: 'a stamped mark in place of the metal badge', cheap: 'a buckle of thin plastic', fails: 'the buckle opened at the first pull', rule: 'The booklet that comes with each helmet promises that the buckle holds in a fall.',
    extra: 'slots in the foam that keep the head cool', small: 'children’s helmet',
  },
] as const;

function build(rng: Rng): DeskSheet | null {
  const x = rng.pick(PRODUCTS);
  const costs = [rng.step(140, 260, 10), rng.step(100, 200, 10), rng.step(40, 80, 5), rng.step(50, 90, 5)];
  const total = costs.reduce((a, b) => a + b, 0);
  const worthPct = rng.pick([[55, 35, 10], [50, 35, 15], [55, 30, 15], [50, 40, 10]] as const);
  const cost = functionCosts(costs, x.shares);
  const worth = worthPct.map((w) => (total * w) / 100);
  const over = cost[2]! - worth[2]!;
  const units = rng.step(20_000, 60_000, 5000);
  const years = rng.pick([3, 4, 5]);
  const toolsA = years * rng.step(20_000, 90_000, 10_000);
  const plain = rng.step(5, 20, 5);
  const less = rng.int(4, 15);
  const netA = costs[3]! - plain - less;
  const gainA = units * netA - toolsA / years;
  const [cheapSave, back, repair] = [rng.int(12, 25), rng.pick([2, 3, 4]), rng.step(100, 300, 50)];
  const gainB = units * cheapSave - (units * back * repair) / 100;
  // The idea that adds to the function pays in two of three cases. In the others, buyers give too little for it.
  const adds = rng.pick([true, true, false]);
  const dearer = rng.int(15, 40);
  const more = adds ? rng.int(30, 75) : dearer + rng.int(-6, 3);
  const toolsC = years * rng.step(50_000, 2_00_000, 10_000);
  const gainC = units * (more - dearer) - toolsC / years;
  // The second model earns its tools back in half of the cases.
  const goes = rng.bool();
  const small = goes ? rng.step(4000, 9000, 1000) : rng.step(1000, 2500, 500);
  const adapt = years * Math.round((small * netA * (goes ? rng.pick([0.3, 0.5, 0.7]) : rng.pick([1.4, 1.6, 1.9]))) / 10_000) * 10_000;
  const gainS = small * netA - adapt / years;
  const goS = gainS > 0;
  const sum = gainA + (adds ? gainC : 0) + (goS ? gainS : 0);
  const newCost = total - costs[3]! + plain + (adds ? dearer : 0);
  if (!clean(...cost, ...worth, gainA, gainB, Math.abs(gainC), Math.abs(gainS)) || [...cost, ...worth].some((v) => !Number.isInteger(v))) return null;
  if (cost[0]! > worth[0]! || cost[1]! > worth[1]! || over < 20 || netA < 12 || gainA < 1_00_000 || gainB < 50_000 || (adds ? more - dearer < 8 || gainC < 1_00_000 : gainC > -20_000) || Math.abs(gainS) < 5000 || goS !== goes || adapt <= 0) return null;
  // The numbers of the ideas: the plain part, the cheap part that fails, and the one that does more.
  const [nA, nB, nC] = rng.shuffle([1, 2, 3]) as [number, number, number];
  const listed = <T>(entries: readonly (readonly [no: number, entry: T])[]): T[] => [...entries].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  const two = (a: number, b: number) => `${Math.min(a, b)} and ${Math.max(a, b)}`;
  const chosen = adds ? `Ideas ${two(nA, nC)} are carried out, and idea ${nB} is not.` : `Only idea ${nA} is carried out. Ideas ${two(nB, nC)} are not.`;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${num(units)} ${x.good} a year and sells them all. The parts of a ${x.one} cost ${inr(total)}. A team of five has met for a value analysis. It noted how far each part serves each function (table 1). Buyers were asked how much of the price they pay for each function: ${worthPct[0]}% for “${x.functions[0]}”, ${worthPct[1]}% for “${x.functions[1]}” and ${worthPct[2]}% for “${x.functions[2]}”.\n\nThree ideas were tested:\n${listed([[nA, `- **Idea ${nA}: ${x.plain}.** It costs ${inr(plain)}. Shown both, buyers would pay ${inr(less)} less for a ${x.one} with it. The tools cost ${inr(toolsA)}.`], [nB, `- **Idea ${nB}: ${x.cheap}.** It saves ${inr(cheapSave)} a ${x.one} and needs no tools. In the test, ${x.fails}. The firm would have to take back ${back}% of the ${x.one}s at a cost of ${inr(repair)} each. ${x.rule}`], [nC, `- **Idea ${nC}: ${x.extra}.** It costs ${inr(dearer)} a ${x.one} more. Buyers would pay ${inr(more)} more for it. The tools cost ${inr(toolsC)}.`]]).join('\n')}\n\nThe firm also makes ${num(small)} pieces a year of a ${x.small}. It carries the same ${x.parts[3]!.toLowerCase()} at the same cost, and its buyers think alike about it. To use idea ${nA} there, further tools for ${inr(adapt)} are needed. Idea ${nC} does not fit it.\n\nThe head of the works says: “Idea ${nB} costs nothing, so we do it first. And idea ${nC} makes the ${x.one} dearer. That is the opposite of value analysis.”\n\n(a) What does each function cost, and what is it worth to buyers? Which one should the team study first?\n(b) Judge the three ideas by what they do to the function and by their yearly effect on profit.\n(c) Should idea ${nA} also be used for the ${x.small}? What does the firm gain in a year if it does all that it should do? What do the parts of a ${x.one} cost then?\n(d) Reply to the head of the works. What must the team still do after the choice?`,
      tables: [{
        caption: 'Table 1: what the parts do',
        head: ['Part', 'Cost (₹)', ...x.functions],
        rows: x.parts.map((p, i) => [p, num(costs[i]!), ...x.shares[i]!.map((v) => `${v}%`)]),
      }],
    },
    conventions: [`Tools are bought once, serve for ${years} years, and are spread evenly over them. Interest is left out.`, `The number of pieces sold does not change with ideas ${two(nA, nC)}. Prices follow what buyers would pay.`, 'The three ideas can be used side by side. None of them changes the cost of another.'],
    checkpoints: [
      amount('looks', `Cost of the function “${x.functions[2]}”`, cost[2]!, 'Add what each part spends on this function.'),
      amount('over', 'What this function costs above its worth', over, 'Its worth is a share of the cost of all parts.', (o) => (o.looks ?? 0) - worth[2]!),
      ...listed([
        [nA, amount('gainA', `Idea ${nA}: by how much would the yearly profit change?`, gainA, 'Cost saved, less what buyers pay less, less the tools of a year.')],
        [nC, amount('gainC', `Idea ${nC}: by how much would the yearly profit change?`, Math.abs(gainC), 'What buyers pay more, less the higher cost, less the tools of a year.')],
      ]),
      amount('small', `Idea ${nA} on the ${x.small}: by how much would the yearly profit change?`, Math.abs(gainS), 'The same net saving on fewer pieces, with tools of its own.'),
      amount('sum', 'Yearly gain from all that the firm should do', sum, 'Add only what pays and serves the full function.', (o) => (o.gainA ?? 0) + (adds ? (o.gainC ?? 0) : 0) + (goS ? (o.small ?? 0) : 0)),
    ],
    answer: [
      {
        text: '**(a) What each function costs and is worth**',
        tables: [{
          caption: `Cost of a ${x.one} by function (₹)`,
          head: ['', ...x.functions, 'Total'],
          rows: [
            ...x.parts.map((p, i) => [p, ...x.shares[i]!.map((v) => num((costs[i]! * v) / 100)), num(costs[i]!)]),
            ['**Cost**', ...cost.map(num), num(total)],
            ['**Worth to buyers**', ...worth.map(num), num(total)],
          ],
        }],
      },
      { text: `“${x.functions[2]}” costs ${inr(cost[2]!)} and is worth ${inr(worth[2]!)}: **${inr(over)} too much**. The other two cost no more than they are worth. So the team begins with the looks, and with the ${x.parts[3]!.toLowerCase()}, which does nothing else.` },
      {
        text: [
          '**(b) The three ideas**',
          ...listed([[nA, `- **Idea ${nA}.** The work of the ${x.one} is not touched. Only its looks change, and buyers have put a price on this. ${inr(costs[3]!)} − ${inr(plain)} − ${inr(less)} = ${inr(netA)} a piece. ${num(units)} × ${inr(netA)} − ${inr(toolsA / years)} for tools = **a gain of ${inr(gainA)}**. Do it.`], [nB, `- **Idea ${nB}.** In rupees it would bring ${num(units)} × ${inr(cheapSave)} − ${back}% × ${num(units)} × ${inr(repair)} = ${inr(gainB)}. But in the test, ${x.fails}. It fails the function “${x.functions[1]}”, and the promise in the booklet would be broken. **Reject it, whatever it saves.**`], [nC, adds
            ? `- **Idea ${nC}.** It adds to what the ${x.one} does for its user. ${inr(more)} − ${inr(dearer)} = ${inr(more - dearer)} a piece. ${num(units)} × ${inr(more - dearer)} − ${inr(toolsC / years)} = **a gain of ${inr(gainC)}**. Do it.`
            : `- **Idea ${nC}.** It adds to what the ${x.one} does for its user. ${num(units)} × (${inr(more)} − ${inr(dearer)}) − ${inr(toolsC / years)} for tools = **a loss of ${inr(-gainC)}**. What buyers give for it does not cover its cost and its tools. Leave it out.`]]),
        ].join('\n'),
      },
      {
        text: [
          `**(c) The ${x.small}, and the whole gain**`,
          `${num(small)} × ${inr(netA)} − ${inr(adapt)} ÷ ${years} = ${inr(small * netA)} − ${inr(adapt / years)} = **a ${goS ? 'gain' : 'loss'} of ${inr(Math.abs(gainS))}**. ${goS ? 'One idea serves both models, so it should be used here too.' : 'The idea is good, but there are too few pieces to pay for the tools. So it is not used here.'}`,
          adds || goS ? `Yearly gain: ${[gainA, ...(adds ? [gainC] : []), ...(goS ? [gainS] : [])].map(inr).join(' + ')} = **${inr(sum)}**.` : `Yearly gain: **${inr(sum)}**, from idea ${nA} on the ${x.one} alone.`,
          `Cost of the parts of a ${x.one}: ${num(total)} − ${num(costs[3]!)} + ${num(plain)}${adds ? ` + ${num(dearer)}` : ''} = **${inr(newCost)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Reply to the head of the works**',
          `**${chosen}** Value is function for its cost. Idea ${nB} lowers the cost, but the ${x.one} then fails at “${x.functions[1]}”, which its user needs and was promised. This is no value analysis. It is a worse product.`,
          adds
            ? `Idea ${nC} makes the ${x.one} dearer by ${inr(dearer)}, and yet its value rises, since buyers give ${inr(more)} for what it does more. Value work does not ask for the lowest cost.`
            : `Idea ${nC} is left out as well, but not because it makes the ${x.one} dearer. A dearer product is the better value if buyers give more for the new function than it costs. Here they give ${inr(more)}, and the idea costs ${inr(dearer)} a piece and its tools.`,
          `**What is left to do** is the last phase: change the drawings, order the tools, use up the parts in store if this pays, train the fitters, and after some months compare the real saving and the complaints with what was promised.`,
          `The team should also go on looking for a cheaper way to serve “${x.functions[1]}”. But the new way must pass the test that idea ${nB} has failed.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost of all three functions from the table, with ${inr(cost[2]!)} for the looks`),
      step(0.5, `Worth of the functions, and ${inr(over)} too much for the looks`),
      ...listed([
        [nA, step(1, `Idea ${nA}: a gain of ${inr(gainA)}, with the lower price that buyers would pay`)],
        [nB, step(1, `Idea ${nB} rejected, as the function comes before the saving`)],
        [nC, step(1, `Idea ${nC}: ${adds ? 'a gain' : 'a loss'} of ${inr(Math.abs(gainC))}, and the decision`)],
      ]),
      step(0.5, `The second model: ${goS ? 'a gain' : 'a loss'} of ${inr(Math.abs(gainS))}, and the decision`),
      step(0.5, `Whole gain of ${inr(sum)}`),
      step(1, `Reply: value is function for its cost, shown on ideas ${two(nB, nC)}`),
      step(0.5, 'What is left to do: the change itself and the check of its results'),
    ],
    watch: [
      'Share the cost of a part among its functions. Do not add up percentages of different parts.',
      `Buyers pay less without the ornament. This belongs in the reckoning of idea ${nA}.`,
      'An idea that fails the main test is out, even if it saves money.',
      'Work out the second model by itself, with its own tools.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const rows = s.prompt.tables![0]!.rows;
  const costs = rows.map((_, i) => at(s, 0, i, 1));
  const total = costs.reduce((a, b) => a + b, 0);
  const looks = rows.reduce((t, r, i) => t + (costs[i]! * Number(r[4]!.replace('%', ''))) / 100, 0);
  const over = looks - (total * g(/and (\d+)% for “Looks good”/)) / 100;
  const years = Number(/serve for (\d) years/.exec(s.conventions[0]!)![1]);
  const units = g(/makes ([\d,]+) /);
  const lines = s.prompt.text.split('\n').filter((l) => l.startsWith('- **Idea '));
  const [plain, fails] = [lines.find((l) => l.includes('Shown both'))!, lines.find((l) => l.includes('needs no tools'))!];
  const extra = lines.find((l) => l !== plain && l !== fails)!;
  const no = (l: string) => Number(/Idea (\d)/.exec(l)![1]);
  const tools = (l: string) => Number(/The tools cost ₹ ([\d,]+)/.exec(l)![1]!.replace(/,/g, ''));
  const net = costs[3]! - g(/It costs ₹ ([\d,]+)\. Shown/) - g(/would pay ₹ ([\d,]+) less/);
  const gainA = units * net - tools(plain) / years;
  const gainC = units * (g(/would pay ₹ ([\d,]+) more/) - g(/It costs ₹ ([\d,]+) a/)) - tools(extra) / years;
  const small = g(/also makes ([\d,]+) pieces/) * net - g(/further tools for ₹ ([\d,]+)/) / years;
  const text = s.answer.map((p) => p.text).join('\n');
  if (g(/cost ₹ ([\d,]+)\. A team/) !== total || text.includes('it should be used here too') !== small > 0 || gainA <= 0) return false;
  const both = [no(plain), no(extra)].sort((a, b) => a - b).join(' and ');
  if (!text.includes(gainC > 0 ? `**Ideas ${both} are carried out, and idea ${no(fails)} is not.**` : `**Only idea ${no(plain)} is carried out.`)) return false;
  return agrees(s, { looks, over, gainA, gainC: Math.abs(gainC), small: Math.abs(small), sum: gainA + Math.max(0, gainC) + Math.max(0, small) });
}
export const functionsUnit = unitsFor('K03')(1, 'What it does, and what that costs', 'The cost of three functions set beside their worth, three ideas judged by function and in rupees, a second model, and a reply to a head who wants the cheapest', { build: patient(build, 400), verify });
