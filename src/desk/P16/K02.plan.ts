/** K02.d1, a whole question: four savings on a list. Each judged in rupees and by three tests, the good ones worked together, and a reply to the head who added them up. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, patient } from './K16.kit';
import { agrees, clean, grab, inr, num, pickFirm, step, unitsFor } from './K27.kit';

const TRADES = [
  { goods: 'school shoes', one: 'pair', stuff: 'leather', unit: 'sq ft', cheap: 'a thinner sole', harm: 'soles wear through before the school year ends', way: 'a new way of cutting' },
  { goods: 'raincoats', one: 'coat', stuff: 'cloth', unit: 'm', cheap: 'a cheaper tape for the seams', harm: 'seams let in water', way: 'a new way of laying the pieces' },
  { goods: 'suitcases', one: 'suitcase', stuff: 'sheet', unit: 'kg', cheap: 'a lighter handle', harm: 'handles break on a journey', way: 'a new way of pressing the shells' },
  { goods: 'office chairs', one: 'chair', stuff: 'steel tube', unit: 'kg', cheap: 'smaller castors', harm: 'castors break under heavy users', way: 'a new way of bending the frames' },
  { goods: 'water bottles', one: 'bottle', stuff: 'steel', unit: 'kg', cheap: 'a thinner seal', harm: 'seals leak in the school bag', way: 'a new way of drawing the body' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick(TRADES);
  const units = rng.step(20_000, 60_000, 5000);
  const [q0, less] = [rng.pick([2, 2.4, 2.5, 3]), rng.pick([0.1, 0.15, 0.2, 0.25])];
  const q1 = Math.round((q0 - less) * 100) / 100;
  const k = rng.step(60, 160, 10);
  const c = rng.step(90, 240, 10);
  // 1: a cheaper part.
  const [s1, r0, r1, each, gone] = [rng.int(6, 15), rng.pick([1, 2]), rng.pick([4, 5, 6]), rng.step(150, 400, 50), rng.pick([4, 5, 8])];
  const kept = (units * (100 - gone)) / 100;
  const harmUnit = ((r1 - r0) * each) / 100;
  const loss1 = units * c - kept * (c + s1 - harmUnit);
  // 2: less material, with a tool.
  const [b0, b1] = [Math.round(units * q0 * k), Math.round(units * q1 * k)];
  const years = rng.pick([4, 5]);
  const tool = rng.step(2, 10, 1) * 40_000;
  const gain2 = b0 - b1 - tool / years;
  // 3: an overhaul left out.
  const skipped = rng.step(1_00_000, 3_00_000, 20_000);
  const [hours, hour] = [rng.step(150, 400, 10), rng.step(800, 1600, 100)];
  const loss3 = hours * hour - skipped;
  // 4: cash to the supplier.
  const [d, j] = rng.pick([[4, 2], [5, 2], [5, 3], [3, 1]] as const);
  const rate = d / 100 - ((100 - d) * j) / 10_000;
  const gain4 = Math.round(b0 * rate * 100) / 100;
  const add4 = Math.round(b1 * rate * 100) / 100;
  const both = gain2 + add4;
  const claimed = units * s1 + (b0 - b1) + skipped + (b0 * d) / 100;
  const gap = claimed - both;
  if (!clean(loss1, gain2, loss3, gain4, add4, both, claimed, gap, (b1 * d) / 100, ((b0 - b1) * d) / 100, (b1 * (100 - d) * j) / 10_000, (b0 * (100 - d) * j) / 10_000, b1, b0, kept)) return null;
  if (loss1 < 0.2 * units * s1 || loss3 < 0.2 * skipped || gain2 < 1.5 * (tool / years) || c + s1 - harmUnit < 20 || !Number.isInteger(harmUnit)) return null;
  // The four stand on the list in any order: a cheaper part, less material, no overhaul, cash to the supplier.
  const [part, way, skip, pay] = rng.shuffle([1, 2, 3, 4]) as [number, number, number, number];
  const listed = <T>(entries: readonly (readonly [no: number, entry: T])[]): T[] => [...entries].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  const two = (a: number, b: number) => `${Math.min(a, b)} and ${Math.max(a, b)}`;
  const [good, bad] = [two(way, pay), two(part, skip)];
  const firm = pickFirm(rng);

  return {
    prompt: {
      text: `${firm} makes ${num(units)} ${t.one === 'pair' ? 'pairs of ' : ''}${t.goods} a year and sells them all. ${t.one === 'pair' ? 'A pair' : `Each ${t.one}`} has a contribution of ${inr(c)}. It takes ${q0} ${t.unit} of ${t.stuff} at ${inr(k)} a ${t.unit}. Buyers choose the firm because its goods last.\n\nThe head has collected four proposals for the coming year and writes: “Together they save ${inr(claimed)}. We do all four.”\n\n${listed([[part, `- **${part}. ${t.cheap.charAt(0).toUpperCase()}${t.cheap.slice(1)}.** It saves ${inr(s1)} a ${t.one}. But some ${t.harm}. The share of goods sent back would rise from ${r0}% to ${r1}% of those sold, at ${inr(each)} for each of them. The sales head expects to sell ${gone}% fewer.`], [way, `- **${way}. ${t.way.charAt(0).toUpperCase()}${t.way.slice(1)}.** It needs ${q1} ${t.unit} of ${t.stuff} a ${t.one}. The goods are just as strong. Tools for ${inr(tool)} are bought once and serve for ${years} years.`], [skip, `- **${skip}. No overhaul of the machines this year.** This saves ${inr(skipped)}. The engineer expects ${num(hours)} more hours of breakdown next year, and each of them costs ${inr(hour)}.`], [pay, `- **${pay}. Cash to the supplier.** Whoever pays on delivery gets ${d}% off the price of ${t.stuff}. The firm pays after three months today. It would need a loan. The interest of a year would come to ${j}% of the lower bill.`]]).join('\n')}\n\n(a) What does each proposal, taken alone, add to the profit or take from it? For proposal ${skip}, take both years together.\n(b) Which proposals are true cost reductions? Say for each of the others which test it fails.\n(c) What is the yearly gain if the firm carries out the good proposals together? Why is it not the sum of their gains in part (a)?\n(d) Reply to the head: how much of the promised sum can the firm count on, where does the rest go, and what must follow once the changes are made?`,
    },
    conventions: ['The tools are spread evenly over their years. All other costs stay as they are.', `The contribution of ${inr(c)} is what is left today, after the cost of the goods sent back now.`, 'The price at which the goods are sold does not change with any proposal.'],
    checkpoints: [
      ...listed([
        [part, amount('p1', `Proposal ${part}: yearly fall in profit`, loss1, 'Compare the total contribution before and after, with fewer units and more goods sent back.')],
        [way, amount('p2', `Proposal ${way}: yearly gain`, gain2, `Less ${t.stuff} for all units, less the tools of a year.`)],
        [skip, amount('p3', `Proposal ${skip}: loss over both years`, loss3, 'What do the breakdowns cost, and what was saved?')],
        [pay, amount('p4', `Proposal ${pay}: yearly gain, taken alone`, gain4, 'Discount on the bill of today, less interest on the lower bill.')],
      ]),
      amount('both', 'Yearly gain from the good proposals together', both, 'How large is the bill on which the discount is given now?', (o) => (o.p2 ?? 0) + ((o.p4 ?? 0) * q1) / q0),
      amount('gap', 'Part of the promised sum that the firm cannot count on', gap, 'Compare the sum of the head with your own.', (o) => claimed - (o.both ?? 0)),
    ],
    answer: [
      {
        text: [
          '**(a) Each proposal alone**',
          ...listed([[part, `**${part}.** Units sold: ${num(units)} less ${gone}% = ${num(kept)}. More goods sent back: ${r1 - r0}% × ${inr(each)} = ${inr(harmUnit)} a ${t.one}. New contribution: ${inr(c)} + ${inr(s1)} − ${inr(harmUnit)} = ${inr(c + s1 - harmUnit)}.\n${num(units)} × ${inr(c)} − ${num(kept)} × ${inr(c + s1 - harmUnit)} = ${inr(units * c)} − ${inr(kept * (c + s1 - harmUnit))} = **a fall of ${inr(loss1)}**.`], [way, `**${way}.** ${t.stuff.charAt(0).toUpperCase()}${t.stuff.slice(1)} today: ${num(units)} × ${q0} × ${inr(k)} = ${inr(b0)}. Then: ${num(units)} × ${q1} × ${inr(k)} = ${inr(b1)}. Saved: ${inr(b0 - b1)}. Less tools of ${inr(tool)} ÷ ${years} = ${inr(tool / years)}: **a gain of ${inr(gain2)}**.`], [skip, `**${skip}.** ${num(hours)} × ${inr(hour)} = ${inr(hours * hour)}. Less ${inr(skipped)} saved this year: **a loss of ${inr(loss3)}**.`], [pay, `**${pay}.** ${d}% of ${inr(b0)} = ${inr((b0 * d) / 100)}. Interest: ${j}% of ${inr((b0 * (100 - d)) / 100)} = ${inr((b0 * (100 - d) * j) / 10_000)}. **A gain of ${inr(gain4)}**.`]]),
        ].join('\n'),
      },
      {
        text: [
          '**(b) The three tests: real, lasting, without harm**',
          ...listed([
            [part, `- **Proposal ${part} fails the test of harm.** The goods no longer last, and this is why buyers come. It does not even pay in rupees.`],
            [way, `- **Proposal ${way} passes.** The firm has found a better way, it stays, and the goods are as strong as before.`],
            [skip, `- **Proposal ${skip} does not last.** The cost comes back next year, and larger.`],
            [pay, `- **Proposal ${pay} passes**, as long as the supplier gives the discount and the loan does not become dearer. The goods are not touched by it.`],
          ]),
        ].join('\n'),
      },
      {
        text: [
          `**(c) Proposals ${good} together**`,
          `The bill on which the discount is given is now ${inr(b1)}. Discount: ${inr((b1 * d) / 100)}. Interest: ${j}% of ${inr((b1 * (100 - d)) / 100)} = ${inr((b1 * (100 - d) * j) / 10_000)}. Left: ${inr(add4)}.`,
          `${inr(gain2)} + ${inr(add4)} = **${inr(both)}** a year.`,
          `This is ${inr(gain4 - add4)} less than the sum of the two gains. With less ${t.stuff} bought, there is less on which to get a discount.`,
        ].join('\n'),
      },
      {
        text: [
          '**(d) Reply to the head**',
          `**Carry out proposals ${good} only.** The firm can count on ${inr(both)} a year, and not on ${inr(claimed)}. The other ${inr(gap)} go in this way:`,
          `- ${inr(units * s1)} for proposal ${part} and ${inr(skipped)} for proposal ${skip} fall away. Both would cost more than they save.`,
          `- The sum left out ${inr(tool / years)} a year for the tools and ${inr((b1 * (100 - d) * j) / 10_000)} of interest. It also counted a discount of ${inr(((b0 - b1) * d) / 100)} on ${t.stuff} that will not be bought.`,
          '',
          `**The buyers come because the goods last.** So the parts that make them last, and the care of the machines, are good costs. They are to be spared.`,
          `**What must follow:** lower the standard to ${q1} ${t.unit} a ${t.one}, tell the workers, and report the use each week. Without such control the old use comes back. The loan and the discount should be looked at again each year.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...listed([
        [part, step(1, `Proposal ${part}: a fall of ${inr(loss1)}, with fewer sales and more goods sent back`)],
        [way, step(1, `Proposal ${way}: a gain of ${inr(gain2)} after the tools`)],
        [skip, step(0.5, `Proposal ${skip}: a loss of ${inr(loss3)} over two years`)],
        [pay, step(1, `Proposal ${pay}: a gain of ${inr(gain4)} after interest`)],
      ]),
      step(1, `Proposals ${bad} rejected, each with the test that it fails`),
      step(1, `Proposals ${good} together: ${inr(both)}, worked on the smaller bill`),
      step(0.5, `${inr(gap)} of the promised sum explained`),
      step(0.5, 'The reason why buyers come used in the reply'),
      step(0.5, 'A lower standard, and control that holds it'),
    ],
    watch: [
      `In proposal ${part}, the units that are lost take their old contribution with them.`,
      `Do not add the gains of proposals ${good}. They touch the same bill.`,
      'A proposal that saves money this year and costs more next year is no reduction.',
      'The reply must name which proposals to carry out. A list of figures does not decide anything.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [units, c, q0, k, q1] = [g(/makes ([\d,]+) /), g(/contribution of ₹ ([\d,]+)/), g(/takes ([\d.]+) /), g(/at ₹ ([\d,]+) a (?:sq ft|m|kg)/), g(/needs ([\d.]+) /)];
  const back = ((g(/from \d% to (\d)%/) - g(/rise from (\d)%/)) * g(/sold, at ₹ ([\d,]+) for/)) / 100;
  const s1 = g(/It saves ₹ ([\d,]+) a/);
  const p1 = units * c - units * (1 - g(/to sell (\d+)% fewer/) / 100) * (c + s1 - back);
  const tools = g(/Tools for ₹ ([\d,]+)/) / g(/serve for (\d) years/);
  const p2 = units * (q0 - q1) * k - tools;
  const skipped = g(/This saves ₹ ([\d,]+)\./);
  const p3 = g(/expects ([\d,]+) more hours/) * g(/each of them costs ₹ ([\d,]+)\./) - skipped;
  const [d, j] = [g(/gets (\d)% off/) / 100, g(/come to (\d)% of/) / 100];
  const net = (bill: number) => bill * d - bill * (1 - d) * j;
  const p4 = net(units * q0 * k);
  const both = p2 + net(units * q1 * k);
  const claimed = g(/they save ₹ ([\d,]+)\./);
  const good = [g(/\*\*(\d)\. A new way/), g(/\*\*(\d)\. Cash to/)].sort((a, b) => a - b).join(' and ');
  const whole = units * s1 + units * (q0 - q1) * k + skipped + units * q0 * k * d;
  if (!(p1 > 0 && p2 > 0 && p3 > 0 && p4 > 0) || Math.abs(claimed - whole) > 0.01 || !s.answer.some((p) => p.text.includes(`Carry out proposals ${good} only`))) return false;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return agrees(s, { p1: r(p1), p2: r(p2), p3, p4: r(p4), both: r(both), gap: r(claimed - both) });
}
export const planUnit = unitsFor('K02')(1, 'Four savings on a list', 'Four proposals judged in rupees and by three tests, two of them worked together, and a reply to the head who added them all up', { build: patient(build, 400), verify });
