/**
 * K01 figure templates: a rival's cost read from its accounts and a gap found line by line (c5), what range and
 * experience do to cost (c3), the use of plant (c4), links between activities and with a supplier (c6), and the price of
 * something special (c7).
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { experiencedCost, extraPriceNeeded, sharedPrice, loadForCost } from '@/engine/strategic/costChain';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { anyKey, at, dec, often, pickGoods, pickMaker, tidy, twoMarks, whole } from './K01.shared';

// ---------------------------------------------------------------- c5: two firms compared

const dearer = figureTemplate({
  id: 'K01.how-much-dearer-than-the-rival',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.step(20_000, 90_000, 10_000);
    const margin = rng.pick([10, 12, 15, 20, 25]);
    const price = rng.step(400, 3000, 100);
    const rival = (price * (100 - margin)) / 100;
    const over = rng.pick([4, 5, 6, 8, 10, 12, 15]);
    const own = (rival * (100 + over)) / 100;
    if (!whole(rival, own)) return null;
    return {
      text: `The published accounts of a rival show sales of ${rupees(price * units)} for ${count(units)} ${g.many} and a profit of ${margin}% of sales. ${pickMaker(rng)} makes a like ${g.one} at a total cost of ${rupees(own)}. By what percentage does its unit cost lie above that of the rival?`,
      conventions: ['Take the unit cost of the rival as 100%.'],
      hints: ['What is left of the rival’s sales after its profit?', 'Bring this cost down to one unit.'],
      working: [
        { title: 'Price of the rival', text: `${rupees(price * units)} ÷ ${count(units)} = ${rupees(price)}` },
        { title: 'Cost of the rival', text: `${rupees(price)} × ${100 - margin}% = ${rupees(rival)}` },
        { title: 'Gap', text: `(${rupees(own)} − ${rupees(rival)}) ÷ ${rupees(rival)} = ${over}%` },
      ],
      explanation: `A unit of the rival costs ${rupees(rival)}, so the firm is ${over}% dearer. Only the published figures of the rival were needed.`,
      answer: over,
      errors: anyKey(rng, [
        err(((own - rival) * 100) / own, 'Took the firm’s own cost as 100%.', 'The question takes the cost of the rival as the base.'),
        err(((own - rival) * 100) / price, 'Divided the gap by the price.', 'The gap is asked for as a share of the rival’s cost.'),
        err((own * 100) / (price / (1 + margin / 100)) - 100, 'Took the profit as a percentage of cost.', 'The accounts give it as a percentage of sales.'),
        err(margin, 'Gave the profit margin of the rival.', 'The margin leads to its cost. The gap comes after that.'),
      ], 2),
    };
  },
  check: (q) => {
    const [sales = NaN, own = NaN] = amounts(q);
    const cost = (sales * (100 - (percents(q)[0] ?? NaN))) / 100 / grab(q, /for ([\d,]+) /);
    return (own / cost - 1) * 100;
  },
});

const ACTIVITIES = ['Inbound logistics', 'Operations', 'Outbound logistics', 'Marketing and sales', 'Service'] as const;
/** One draw of the two chains; null if the widest gap would show at a glance. */
function widestDrawn(rng: Rng): ReturnType<Parameters<typeof computedTextTemplate>[0]['build']> {
  const [own, rival] = [rng.step(600, 1400, 100), rng.step(400, 1200, 100)];
  if (own - rival < 100 || own - rival > 300) return null;
  const draw = () => {
    const a = [rng.step(8, 24, 1), rng.step(30, 48, 1), rng.step(6, 20, 1), rng.step(8, 24, 1)];
    return [...a, 100 - sum(a)];
  };
  const [p, r] = [draw(), draw()];
  if ([at(p, 4), at(r, 4)].some((x) => x < 3 || x > 20)) return null;
  const gap = ACTIVITIES.map((_, i) => (at(p, i) * own - at(r, i) * rival) / 100);
  const best = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
  const points = p.map((x, i) => x - at(r, i));
  const top = best(gap);
  const [share, point] = [best(p), best(points)];
  const second = [...gap].sort((a, b) => b - a)[1] ?? NaN;
  const spare = ACTIVITIES.map((_, i) => i).filter((i) => ![top, share, point].includes(i));
  // The largest gap in rupees hides behind a percentage that does not stand out.
  if (top === share || top === point || share === point || at(gap, top) - second < 8 || points.filter((x) => x === at(points, point)).length > 1 || spare.length === 0) return null;
  const other = rng.pick(spare);
  return {
    text: `${pickMaker(rng)} and its closest rival sell the same kind of ${pickGoods(rng).one}. A unit costs the firm ${rupees(own)} and the rival ${rupees(rival)}. The table shows how each cost is made up. In which activity does the firm spend **most rupees a unit above the rival**?`,
    tables: [table(['Activity', 'Firm: share of its cost', 'Rival: share of its cost'], ACTIVITIES.map((a, i) => [a, `${p[i]}%`, `${r[i]}%`]))],
    hints: ['The two columns of percentages have different bases.', 'Turn each percentage into rupees.'],
    working: ACTIVITIES.map((a, i) => ({ title: a, text: `${p[i]}% of ${rupees(own)} − ${r[i]}% of ${rupees(rival)} = ₹ ${dec((at(p, i) * own) / 100, 0)} − ₹ ${dec((at(r, i) * rival) / 100, 0)} = ${at(gap, i) < 0 ? '−' : ''}₹ ${dec(Math.abs(at(gap, i)), 0)}` })),
    explanation: `${ACTIVITIES[top]}: ₹ ${dec(at(gap, top), 0)} a unit above the rival. Percentages of two different totals cannot be compared, but rupees can.`,
    correct: at(ACTIVITIES, top),
    errors: [
      err(at(ACTIVITIES, point), 'Compared the percentages.', 'They are shares of two different costs. Only rupees show the gap.', true),
      err(at(ACTIVITIES, share), 'Chose the largest cost of the firm.', 'The rival spends a lot on it too.'),
      err(at(ACTIVITIES, other), 'Compared without turning the shares into rupees.', `The gap here is ${at(gap, other) < 0 ? 'in favour of the firm' : `only ₹ ${dec(at(gap, other), 0)}`}.`),
    ],
  };
}
const widest = computedTextTemplate({
  id: 'K01.widest-gap-behind-the-percentages',
  conceptId: 'c5',
  difficulty: 'medium',
  build: often(widestDrawn, 500),
  check: (q) => {
    const [own = NaN, rival = NaN] = amounts(q);
    const gaps = ACTIVITIES.map((a) => [a, val(q, a) * own - val(q, a, 2) * rival] as const).sort((a, b) => b[1] - a[1]);
    return gaps[0]![0];
  },
});

const PARTS = ['the motor', 'the casing', 'the switch', 'the gearbox', 'the frame'] as const;
const likeForLike = figureTemplate({
  id: 'K01.gap-in-the-work-both-firms-do',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const part = rng.pick(PARTS);
    const [pm, pk] = [rng.step(40, 120, 5), rng.step(40, 160, 5)];
    const price = pm + pk + rng.pick([-20, -15, -10, 10, 15, 20, 25]);
    const rest = rng.step(120, 360, 10);
    const gap = rng.pick([15, 20, 25, 30, 35, 40, 45]);
    const [mo, mr] = [rng.step(200, 500, 10), rng.step(200, 500, 10)];
    if (Math.abs(mo - mr) < 15 || Math.abs(mo - mr) > 60) return null;
    return {
      text: `${pickMaker(rng)} makes ${part} of its product itself. Its rival buys ${part} ready-made for ${rupees(price)} and shows this under material. In the firm, material of ${rupees(pm)} and conversion cost of ${rupees(pk)} a unit belong to ${part}. By how much is the conversion cost of the firm higher than that of the rival **for the work that both of them do**?`,
      tables: [table(['Cost of one unit', 'Firm', 'Rival'], [['Material', rupees(mo + pm), rupees(mr + price)], ['Conversion cost', rupees(rest + gap + pk), rupees(rest)]])],
      conventions: ['Conversion cost is all cost of turning material into the product: labour and overheads.'],
      hints: [`Which of the two firms works on ${part}?`],
      working: [
        { title: `Firm without ${part}`, text: `${rupees(rest + gap + pk)} − ${rupees(pk)} = ${rupees(rest + gap)}` },
        { title: 'Gap in the common work', text: `${rupees(rest + gap)} − ${rupees(rest)} = ${rupees(gap)}` },
      ],
      explanation: `Of the ${rupees(gap + pk)} between the two lines, ${rupees(pk)} is work that the rival buys in. The common work costs the firm ${rupees(gap)} more. For ${part} itself, compare ${rupees(pm + pk)} with the price of ${rupees(price)}.`,
      answer: gap,
      errors: anyKey(rng, [
        err(gap + pk, 'Compared the two lines as they stand.', `The line of the firm also holds the work on ${part}.`),
        err(Math.abs(gap + pk - price), `Took the price of ${part} off the conversion cost.`, 'The rival’s price stands under material. The firm’s own conversion cost must be taken off.'),
        err(Math.abs(gap - pm), `Took off the material of ${part} as well.`, 'The material is not in the line of conversion cost.'),
        err(Math.abs(mo + pm + rest + gap + pk - mr - price - rest), 'Gave the gap in total cost.', 'The question asks for the conversion cost of the common work.'),
        err(Math.abs(mo - mr), 'Gave the gap in the other material.', 'The question asks for the work and not for the material.'),
      ]),
    };
  },
  check: (q) => val(q, 'Conversion cost') - (amounts(q)[2] ?? NaN) - val(q, 'Conversion cost', 2),
});

// ---------------------------------------------------------------- c3: range and experience

const variants = figureTemplate({
  id: 'K01.gain-from-a-smaller-range',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const all = rng.step(30, 80, 5);
    const go = rng.pick([10, 12, 15, 20, 25]);
    const each = rng.step(30_000, 90_000, 5000);
    const units = rng.step(1000, 6000, 500);
    const contribution = rng.step(80, 400, 20);
    const stay = rng.pick([40, 60, 70, 75]);
    const lost = (units * contribution * (100 - stay)) / 100;
    const answer = go * each - lost;
    if (!whole(lost) || answer < 0.1 * go * each || go >= all / 2) return null;
    return {
      text: `${pickMaker(rng)} offers ${all} variants of a ${g.one}. Each variant causes ${rupees(each)} a year for drawings, set-ups and old stock, whatever its sales. The ${go} slowest variants together sell ${count(units)} units a year, each with a contribution of ${rupees(contribution)}. If they were dropped, ${stay}% of these buyers would take another variant with the same contribution, and the others would be lost. By how much would the yearly profit rise?`,
      conventions: ['Contribution is worked out before the cost of keeping a variant. All other costs stay as they are.'],
      hints: ['How much does the range cost less?', 'Which contribution goes with the buyers who leave?'],
      working: [
        { title: 'Cost of the variants', text: `${go} × ${rupees(each)} = ${rupees(go * each)}` },
        { title: 'Contribution lost', text: `${count(units)} × ${100 - stay}% × ${rupees(contribution)} = ${rupees(lost)}` },
        { title: 'Gain', text: `${rupees(go * each)} − ${rupees(lost)} = ${rupees(answer)}` },
      ],
      explanation: `The width of a range is a cost driver of structure. Here ${go} variants cost ${rupees(go * each)} a year and hold only ${rupees(lost)} of contribution that would really go.`,
      answer,
      errors: anyKey(rng, [
        err(go * each - units * contribution, 'Counted all these buyers as lost.', `${stay}% of them take another variant.`),
        err(go * each, 'Left out the buyers who go.', 'Their contribution is lost.'),
        err(go * each - (units * contribution * stay) / 100, 'Took the buyers who stay for those who go.', `The ${stay}% go on buying from the firm.`),
        err(go * each + lost, 'Added the lost contribution.', 'It is a loss, so it reduces the gain.'),
      ]),
    };
  },
  check: (q) => {
    const [each = NaN, contribution = NaN] = amounts(q);
    return grab(q, /The (\d+) slowest/) * each - grab(q, /sell ([\d,]+) units/) * contribution * (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const TIMES: Record<number, string> = { 1: 'twice', 2: 'four times', 3: 'eight times' };
const experience = figureTemplate({
  id: 'K01.gap-that-experience-does-not-explain',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const k = rng.pick([1, 2, 2, 3]);
    const r = rng.pick([80, 90, 95]);
    const own = rng.step(500, 2500, 100);
    const due = tidy(experiencedCost(own, r, k));
    const rest = rng.step(20, 90, 5);
    const rival = due - rest;
    if (!whole(due) || rival < 0.35 * own) return null;
    const flat = own * (1 - (k * (100 - r)) / 100);
    return {
      text: `A ${g.one} costs ${pickMaker(rng)} ${rupees(own)}. The rival has made ${TIMES[k]} as many up to now, and its unit cost is ${rupees(rival)}. In this trade, unit cost falls to ${r}% of its former level each time the total output ever made doubles. How much of the gap in unit cost is **not** explained by experience?`,
      conventions: ['Apart from experience, the two firms started from the same cost.'],
      hints: [`How often has output doubled if the rival has made ${TIMES[k]} as many?`, 'What would the firm’s cost be with the experience of the rival?'],
      working: [
        { title: 'Doublings', text: `${cap(TIMES[k] ?? '')} as many: ${k === 1 ? '1 doubling' : `${k} doublings`}` },
        { title: 'Cost with that experience', text: `${rupees(own)}${` × ${r}%`.repeat(k)} = ${rupees(due)}` },
        { title: 'Not explained', text: `${rupees(due)} − ${rupees(rival)} = ${rupees(rest)}` },
      ],
      explanation: `The whole gap is ${rupees(own - rival)}. Experience explains ${rupees(own - due)} of it. The other ${rupees(rest)} must come from other drivers, such as the use of the plant or the range, and there the firm can do something at once.`,
      answer: rest,
      errors: anyKey(rng, [
        err(own - rival, 'Gave the whole gap.', 'A part of it comes from the larger experience of the rival.'),
        err(own - due, 'Gave the part that experience explains.', 'The question asks for the other part.'),
        ...(k > 1 ? [err((own * r) / 100 - rival, 'Counted one doubling only.', `${cap(TIMES[k] ?? '')} as many means ${k} doublings.`), err(flat - rival, `Took ${k * (100 - r)}% off at once.`, 'Each doubling works on the cost already lowered by the one before.')] : [err(Math.abs((own * (2 * r - 100)) / 100 - rival), 'Counted two doublings.', 'Twice as many is one doubling.')]),
        err((rest * 100) / r, 'Divided the rest by the rate once more.', 'The rest is the difference between two costs of the same day.'),
      ]),
    };
  },
  check: (q) => {
    const [own = NaN, rival = NaN] = amounts(q);
    const k = Number(Object.entries(TIMES).find(([, t]) => q.prompt.text.includes(`made ${t} as many`))?.[0]);
    return own * ((percents(q)[0] ?? NaN) / 100) ** k - rival;
  },
});

// ---------------------------------------------------------------- c4: use of capacity

const useOfPlant = figureTemplate({
  id: 'K01.use-of-plant-that-matches-the-rival',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const g = pickGoods(rng);
    const capacity = rng.pick([20_000, 25_000, 40_000, 50_000, 80_000, 1_00_000]);
    const now = rng.pick([45, 50, 55, 60, 65]);
    const want = rng.pick([70, 75, 80, 85, 90]);
    const variable = rng.step(200, 900, 20);
    const room = rng.step(60, 300, 10);
    const fixed = (capacity * want * room) / 100;
    const target = variable + room;
    const unitNow = variable + fixed / ((capacity * now) / 100);
    if (fixed % 1_00_000 !== 0 || Math.abs(loadForCost({ target, variable, fixed, capacity }) - want) > 1e-9) return null;
    return {
      text: `${pickMaker(rng)} can make ${count(capacity)} ${g.many} a year and makes ${now}% of this. Its fixed costs are ${rupees(fixed)} a year, and its variable cost is ${rupees(variable)} a unit. A rival has a total unit cost of ${rupees(target)}. At what use of its plant, as a percentage of capacity, would the firm have the same unit cost?`,
      conventions: ['The variable cost of a unit and the total fixed costs do not change with output.'],
      hints: ['How much fixed cost may one unit bear?', 'How many units does this take?'],
      working: [
        { title: 'Room for fixed cost', text: `${rupees(target)} − ${rupees(variable)} = ${rupees(room)} a unit` },
        { title: 'Units needed', text: `${rupees(fixed)} ÷ ${rupees(room)} = ${count((capacity * want) / 100)}` },
        { title: 'Use of the plant', text: `${count((capacity * want) / 100)} ÷ ${count(capacity)} = ${want}%` },
      ],
      explanation: `At ${want}% the firm would match the rival with its present plant. So the gap comes from execution, from idle capacity, and no new plant is needed. The open question is who will buy the extra units.`,
      answer: want,
      errors: anyKey(rng, [
        err((now * unitNow) / target, 'Let the whole unit cost fall with a higher output.', 'Only the fixed part of the unit cost falls.'),
        err((100 * fixed) / target / capacity, 'Divided the fixed costs by the whole unit cost of the rival.', `Only ${rupees(room)} of it is left for fixed cost.`),
        err(want - now, 'Gave the increase.', 'The question asks for the use that is reached, and not for the change.'),
        err((want * 100) / now, 'Took the present output as 100%.', 'The base is the capacity of the plant.'),
      ].filter((e) => e.value <= 100 || e.value === (want * 100) / now), 2),
    };
  },
  check: (q) => {
    const [fixed = NaN, variable = NaN, target = NaN] = amounts(q);
    return (fixed / (target - variable) / grab(q, /can make ([\d,]+)/)) * 100;
  },
});

// ---------------------------------------------------------------- c6: links

const INPUTS = [['steel', 'rusty spots'], ['yarn', 'torn threads'], ['wood', 'cracks'], ['copper wire', 'loose contacts'], ['leather', 'open seams'], ['plastic grain', 'weak edges']] as const;
const betterInput = figureTemplate({
  id: 'K01.net-saving-from-a-better-input',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [input, fault] = rng.pick(INPUTS);
    const units = rng.step(10_000, 60_000, 5000);
    const extra = rng.int(3, 12);
    const [w0, w1] = [rng.pick([6, 8, 10, 12]), rng.pick([1, 2, 3])];
    const [g0, g1] = [rng.pick([3, 4, 5]), rng.pick([1, 2])];
    const [rework, repair] = [rng.step(40, 120, 10), rng.step(150, 500, 50)];
    const a = ((w0 - w1) * rework) / 100;
    const b = ((g0 - g1) * repair) / 100;
    const net = a + b - extra;
    const answer = units * net;
    if (!whole(answer) || net < 1.5 || a >= extra + 2 || b <= a - extra) return null;
    return {
      text: `Better ${input} would cost ${pickMaker(rng)} ${rupees(extra)} more for each unit. At present ${w0}% of all units need rework in the plant because of ${fault}, at ${rupees(rework)} each, and ${g0}% of all units come back later for repair under guarantee, at ${rupees(repair)} each. With the better ${input} it would be ${w1}% and ${g1}%. The firm makes ${count(units)} units a year. What would it gain in a year over the whole chain?`,
      hints: ['Two later activities become cheaper. By how much for one unit?', 'Set the extra price against both.'],
      working: [
        { title: 'Rework saved', text: `${w0 - w1}% of ${rupees(rework)} = ₹ ${dec(a)} a unit` },
        { title: 'Repairs saved', text: `${g0 - g1}% of ${rupees(repair)} = ₹ ${dec(b)} a unit` },
        { title: 'Net gain', text: `₹ ${dec(a)} + ₹ ${dec(b)} − ₹ ${dec(extra)} = ₹ ${dec(net)} a unit, × ${count(units)} = ${rupees(answer)}` },
      ],
      explanation: `${a < extra ? 'Seen from the plant alone, the better input does not pay. With the repairs after the sale it does.' : `After the higher price is paid, the plant itself keeps ${a === extra ? 'nothing' : `only ₹ ${dec(a - extra)} a unit`}. The repairs saved after the sale add ₹ ${dec(b)}.`} The gain of ${rupees(answer)} shows only when the activities are looked at together.`,
      answer,
      errors: anyKey(rng, [
        err(units * (a + b), 'Left out the extra price of the input.', 'It has to be paid for every unit.'),
        err(units * (b - extra), 'Left out the rework.', 'Both later activities become cheaper.'),
        err(units * a, 'Counted the rework alone.', 'The repairs and the extra price belong to the sum as well.'),
        err(units * ((w0 * rework + g0 * repair) / 100 - extra), 'Took all rework and all repairs as saved.', `${w1}% and ${g1}% remain.`),
        err(units * (a - extra), 'Left out the repairs after the sale.', 'Fewer repairs under guarantee are a gain as well.'),
      ]),
    };
  },
  check: (q) => {
    const [extra = NaN, rework = NaN, repair = NaN] = amounts(q);
    const [w0 = NaN, g0 = NaN, w1 = NaN, g1 = NaN] = percents(q);
    return (grab(q, /makes ([\d,]+) units/) * ((w0 - w1) * rework + (g0 - g1) * repair - 100 * extra)) / 100;
  },
});

const sharing = figureTemplate({
  id: 'K01.new-price-that-shares-the-gain',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const part = rng.pick(['a bracket', 'a cover plate', 'a handle', 'a bearing seat', 'a hinge']);
    const units = rng.step(10_000, 50_000, 5000);
    const price = rng.step(80, 300, 10);
    // Even figures, so that no half of them ends in 50 paise.
    const [run, tool] = [2 * rng.int(2, 6), 2 * rng.int(1, 4)];
    const extra = run + tool;
    const saved = extra + 2 * rng.int(3, 12);
    const answer = sharedPrice(price, extra, saved);
    return {
      text: `A supplier sells a part to ${pickMaker(rng)} at ${rupees(price)}. If the supplier also welded on ${part}, its cost would rise by ${rupees(run)} a part, and it would need a tool for ${rupees(tool * units)}, which serves for ${count(units)} parts. The firm would save ${rupees(saved)} of its own work on each part. The two agree to share the **net gain** equally. What is the new price of a part?`,
      conventions: ['The supplier pays for the tool. Its cost is spread evenly over the parts.'],
      hints: ['What does the change cost the supplier for one part, with the tool?', 'What is left of the saving when this cost is paid?'],
      working: [
        { title: 'Extra cost of the supplier', text: `${rupees(run)} + ${rupees(tool * units)} ÷ ${count(units)} = ${rupees(extra)}` },
        { title: 'Net gain', text: `${rupees(saved)} − ${rupees(extra)} = ${rupees(saved - extra)}, half of it ${rupees((saved - extra) / 2)}` },
        { title: 'New price', text: `${rupees(price)} + ${rupees(extra)} + ${rupees((saved - extra) / 2)} = ${rupees(answer)}` },
      ],
      explanation: `The supplier gets its extra cost back and gains ${rupees((saved - extra) / 2)}. The firm pays ${rupees(answer - price)} more and saves ${rupees(saved)}, so it gains ${rupees((saved - extra) / 2)} as well. Both have a reason to go on.`,
      answer,
      errors: anyKey(rng, [
        err(price + extra, 'Paid the supplier its extra cost only.', 'Then the firm would keep the whole net gain.'),
        err(price + saved / 2, 'Shared the saving before the extra cost.', 'The supplier must first get its own cost back.'),
        err(price + (saved - extra) / 2, 'Left out the extra cost of the supplier.', 'Its cost has to be paid as well as its share.'),
        err(price + run + (saved - run) / 2, 'Left out the tool.', 'The supplier also has to earn the tool back.'),
        err(price + saved, 'Gave the whole saving to the supplier.', 'Then nothing would be left for the firm.'),
        err(price + extra + saved / 2, 'Paid the extra cost and half of the whole saving.', 'Only what is left of the saving after the extra cost is shared.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, run = NaN, tool = NaN, saved = NaN] = amounts(q);
    const x = run + tool / grab(q, /serves for ([\d,]+) parts/);
    return price + (saved + x) / 2;
  },
});

// ---------------------------------------------------------------- c7: cheap or special

const EXTRAS = ['a guarantee of ten years', 'repair at the door within a day', 'a finish that never rusts', 'any colour that the buyer wishes', 'delivery on the day of the order'] as const;
const special = figureTemplate({
  id: 'K01.gain-from-something-special',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.step(10_000, 40_000, 2000);
    const gone = (units * rng.pick([5, 10])) / 100;
    const [price, variable] = [rng.step(800, 3000, 100), rng.pick([0.6, 0.65, 0.7, 0.75])];
    const cost = price * variable;
    const [more, extra] = [rng.step(60, 240, 10), rng.step(20, 100, 10)];
    const fixed = rng.step(2, 12, 1) * 50_000;
    const old = units * (price - cost);
    const answer = (units - gone) * (price - cost + more - extra) - fixed - old;
    if (!whole(cost) || answer < 1_00_000 || more <= extra) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} ${g.many} a year at ${rupees(price)}. The variable cost is ${rupees(cost)} each. It plans to offer ${rng.pick(EXTRAS)}. This costs ${rupees(extra)} more for each unit sold and ${rupees(fixed)} a year. The price would rise by ${rupees(more)}, and ${count(gone)} buyers a year would be lost. By how much would the yearly profit rise?`,
      hints: ['What does one unit earn after the change?', 'Compare the total with that of today.'],
      working: [
        { title: 'Today', text: `${count(units)} × (${rupees(price)} − ${rupees(cost)}) = ${rupees(old)}` },
        { title: 'After the change', text: `${count(units - gone)} × (${rupees(price - cost)} + ${rupees(more)} − ${rupees(extra)}) − ${rupees(fixed)} = ${rupees(answer + old)}` },
        { title: 'Gain', text: `${rupees(answer + old)} − ${rupees(old)} = ${rupees(answer)}` },
      ],
      explanation: `Each unit earns ${rupees(more - extra)} more. This must first make up for the ${count(gone)} buyers who go, each with ${rupees(price - cost)} of contribution, and for the yearly cost. ${rupees(answer)} is left.`,
      answer,
      errors: anyKey(rng, [
        err(units * (more - extra) - fixed, 'Forgot the buyers who go.', 'Their whole contribution is lost.'),
        err((units - gone) * (more - extra) - fixed, 'Counted the extra earning of those who stay, and nothing for those who go.', 'The old contribution of the lost buyers is missing too.'),
        err(answer + fixed, 'Left out the yearly cost.', 'It is caused by the change.'),
        err((units - gone) * (price - cost + more) - fixed - old, 'Left out the extra variable cost.', 'The special offer costs money for every unit.'),
        err(answer - gone * cost, 'Took the whole price of the lost units as lost.', 'Their variable cost is saved, so only their contribution goes.'),
        err(answer - gone * (extra + more), 'Set the new price and the new cost against the lost units too.', 'They are not sold, so they bring neither.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, cost = NaN, extra = NaN, fixed = NaN, more = NaN] = amounts(q);
    const [units, gone] = [grab(q, /sells ([\d,]+) /), grab(q, /and ([\d,]+) buyers/)];
    return units * (more - extra) - gone * (price - cost + more - extra) - fixed;
  },
});

const leastExtra = figureTemplate({
  id: 'K01.least-extra-price-for-something-special',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.pick([10_000, 12_000, 15_000, 20_000, 25_000]);
    const fall = rng.pick([10, 20, 25]);
    const after = (units * (100 - fall)) / 100;
    const price = rng.step(800, 3000, 100);
    const contribution = rng.step(180, 720, 60);
    const extraUnit = rng.step(20, 120, 10);
    const perUnit = rng.step(10, 60, 5);
    const extraFixed = perUnit * after;
    const answer = extraPriceNeeded({ contribution, units, unitsAfter: after, extraUnit, extraFixed });
    if (!whole(answer) || contribution > 0.45 * price) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} ${g.many} a year at ${rupees(price)}, with a contribution of ${rupees(contribution)} each. It could offer ${rng.pick(EXTRAS)}. This would cost ${rupees(extraUnit)} more for each unit and ${rupees(extraFixed)} a year. At a higher price it expects to sell ${fall}% fewer units. What is the **smallest increase in price** at which the profit does not fall?`,
      conventions: [`The fall of ${fall}% in sales is taken as given, whatever the increase.`],
      hints: ['How much contribution must the smaller number of units bring in all?', 'The new contribution of a unit pays for the higher unit cost only after the price has risen by it.'],
      working: [
        { title: 'Contribution needed', text: `${count(units)} × ${rupees(contribution)} + ${rupees(extraFixed)} = ${rupees(units * contribution + extraFixed)}` },
        { title: 'For each unit sold', text: `${rupees(units * contribution + extraFixed)} ÷ ${count(after)} = ${rupees((units * contribution + extraFixed) / after)}` },
        { title: 'Increase in price', text: `${rupees((units * contribution + extraFixed) / after)} − ${rupees(contribution)} + ${rupees(extraUnit)} = ${rupees(answer)}` },
      ],
      explanation: `Buyers must pay at least ${rupees(answer)} more. Of this, ${rupees(extraUnit + perUnit)} covers the cost of the offer, and ${rupees(answer - extraUnit - perUnit)} makes up for the buyers who go.`,
      answer,
      errors: anyKey(rng, [
        err(extraUnit + extraFixed / units, 'Left the number of units as it is.', 'Fewer units must bring in the same profit.'),
        err(extraUnit + perUnit, 'Covered the cost of the offer only.', 'The contribution of the lost buyers must be made up for as well.'),
        err((units * price + extraFixed) / after - price + extraUnit, 'Kept the sales value in place of the profit.', 'Units that are not sold cost nothing. Only their contribution is missing.'),
        err((units * (contribution + extraUnit) + extraFixed) / after - contribution, 'Charged the higher unit cost for the old number of units.', 'It arises for the units that are sold, and for no others.'),
        err(answer - extraUnit, 'Left out the higher unit cost.', 'It takes away a part of the higher price.'),
        err(extraUnit + perUnit + (contribution * fall) / 100, `Added ${fall}% of the contribution.`, `The lost contribution is shared by the ${100 - fall}% that remain, not by all.`),
      ]),
    };
  },
  check: (q) => {
    const [, contribution = NaN, unit = NaN, fixed = NaN] = amounts(q);
    const units = grab(q, /sells ([\d,]+) /);
    const after = units * (1 - (percents(q)[0] ?? NaN) / 100);
    return unit + (fixed + (units - after) * contribution) / after;
  },
});

const priceWar = figureTemplate({
  id: 'K01.profit-when-the-rival-only-breaks-even',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const [ua, ub] = [rng.step(20_000, 60_000, 5000), rng.step(20_000, 60_000, 5000)];
    const [va, fa, lead] = [rng.step(300, 900, 10), rng.step(60, 200, 10), rng.step(10, 80, 10)];
    const vb = va + rng.pick([-60, -40, -30, -20, 20, 30, 40, 60]);
    const fb = va + fa + lead - vb;
    const price = vb + fb;
    const answer = ua * (price - va - fa);
    if (ua === ub || fb < 40 || fa === fb) return null;
    return {
      text: `${pickMaker(rng)} and its rival sell the same kind of ${g.one} at one price. A price war pushes this price down until the **rival just breaks even**. Both go on selling the units in the table. What yearly profit does the firm still make?`,
      tables: [table(['Item', 'Firm', 'Rival'], [['Units a year', count(ua), count(ub)], ['Variable cost a unit', rupees(va), rupees(vb)], ['Fixed costs a year', rupees(fa * ua), rupees(fb * ub)]])],
      hints: ['At which price does the rival make neither profit nor loss?'],
      working: [
        { title: 'Price at which the rival breaks even', text: `${rupees(vb)} + ${rupees(fb * ub)} ÷ ${count(ub)} = ${rupees(price)}` },
        { title: 'Contribution of the firm', text: `${count(ua)} × (${rupees(price)} − ${rupees(va)}) = ${rupees(ua * (price - va))}` },
        { title: 'Profit', text: `${rupees(ua * (price - va))} − ${rupees(fa * ua)} = ${rupees(answer)}` },
      ],
      explanation: `The unit cost of the firm is ${rupees(va + fa)}, ${rupees(price - va - fa)} below that of the rival. This lead in cost is its protection: it still earns ${rupees(answer)} when the rival earns nothing.`,
      answer,
      errors: anyKey(rng, [
        err(ub * (price - va - fa), 'Used the units of the rival.', 'The firm earns its lead on its own units.'),
        err(ua * (price - va), 'Left out the fixed costs of the firm.', 'They must be paid from the contribution.'),
        err(ua * (vb - va), 'Compared the variable costs only.', 'The rival breaks even when its fixed costs are covered too.'),
        err(ua * (price - va) - fb * ub, 'Took off the fixed costs of the rival.', 'The firm has to pay its own.'),
        err(Math.abs(fb * ub - fa * ua), 'Compared the fixed costs only.', 'The price also has to cover the variable cost.'),
      ]),
    };
  },
  check: (q) => {
    const v = (l: string, c: number) => val(q, l, c);
    const price = v('Variable cost a unit', 2) + v('Fixed costs a year', 2) / v('Units a year', 2);
    return v('Units a year', 1) * (price - v('Variable cost a unit', 1)) - v('Fixed costs a year', 1);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [dearer, widest, variants, useOfPlant, betterInput, special, priceWar, likeForLike, experience, sharing, leastExtra].map(twoMarks);
