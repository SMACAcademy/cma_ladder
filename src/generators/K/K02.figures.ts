/**
 * K02 figure templates: two ways to a lower unit cost (c5), what part of a fall is real (c3), how much control pays (c2),
 * control against reduction (c4), when a programme has earned its cost (c6), and plans judged in rupees (c7).
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { bestControl, fixedForBreakEven, lossThatUndoes, yearlyProfit } from '@/engine/strategic/costProgramme';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { anyKey, often, pickGoods, pickMaker, twoMarks, whole } from './K01.shared';

// ---------------------------------------------------------------- c5: less spend, more output

const bothWays = figureTemplate({
  id: 'K02.unit-cost-with-less-spend-and-more-output',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: often((rng) => {
    const g = pickGoods(rng);
    const units = rng.step(2000, 20_000, 1000);
    const up = rng.pick([10, 20, 25, 40, 50]);
    const less = rng.pick([4, 5, 8, 10, 12]);
    const after = (units * (100 + up)) / 100;
    const answer = rng.step(200, 900, 10) + rng.pick([0, 5]);
    const total = (answer * after * 100) / (100 - less);
    if (!whole(total, total / units) || total % 1000 !== 0) return null;
    return {
      text: `${pickMaker(rng)} spends ${rupees(total)} a year on ${count(units)} ${g.many}. A programme works on both ends. The total spending falls by ${less}%, and the output of good units rises by ${up}%. What does one ${g.one} cost then?`,
      hints: ['What is the new total?', 'By how many units is it divided?'],
      working: [
        { title: 'New total', text: `${rupees(total)} × ${100 - less}% = ${rupees((total * (100 - less)) / 100)}` },
        { title: 'New output', text: `${count(units)} × ${100 + up}% = ${count(after)}` },
        { title: 'Unit cost', text: `${rupees((total * (100 - less)) / 100)} ÷ ${count(after)} = ${rupees(answer)}` },
      ],
      explanation: `The unit cost falls from ${rupees(total / units)} to ${rupees(answer)}. Less spending and more output both lower it.`,
      answer,
      errors: anyKey(rng, [
        err(((total / units) * (100 - less - up)) / 100, 'Added the two percentages.', `${up}% more units do not lower the unit cost by ${up}%, but divide it by ${(100 + up) / 100}.`),
        err((total * (100 - less)) / 100 / units, 'Left out the higher output.', 'The new total is spread over more units.'),
        err(total / after, 'Left out the lower spending.', 'The total falls too.'),
        err(((total / units) * (100 - less) * (100 - up)) / 10_000, `Took ${up}% off the unit cost for the higher output.`, 'More units divide the cost. This lowers it by less.'),
        err((((total / units) * (100 - less)) / 100) * (1 + up / 100), 'Multiplied by the growth of the output.', 'With more units, each one carries less.'),
      ]),
    };
  }),
  check: (q) => {
    const [less = NaN, up = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (1 - less / 100)) / (grab(q, /year on ([\d,]+) /) * (1 + up / 100));
  },
});

const wages = figureTemplate({
  id: 'K02.unit-cost-after-higher-pay-and-output',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const units = rng.step(4000, 20_000, 1000);
    const raise = rng.pick([5, 10, 15, 20]);
    const up = rng.pick([20, 25, 30, 50, 60]);
    const wage = rng.step(40, 200, 10);
    const [material, fixed] = [rng.step(60, 300, 10), rng.step(20, 120, 5)];
    const newWage = (wage * (100 + raise)) / (100 + up);
    const newFixed = (fixed * 100) / (100 + up);
    const answer = material + newWage + newFixed;
    if (!whole(newWage, newFixed, (units * up) / 100)) return null;
    const old = material + wage + fixed;
    return {
      text: `In ${pickMaker(rng)}, one unit costs ${rupees(material)} for material, ${rupees(wage)} for wages and ${rupees(fixed)} for fixed overheads. The firm makes ${count(units)} units a year. After training, it raises all wages by ${raise}%. The same workers in the same hours now make ${up}% more units, and all of them are sold. What does a unit cost then?`,
      conventions: ['Total fixed overheads and the material for a unit do not change.'],
      hints: ['What happens to the wage bill, and over how many units is it spread?', 'What happens to the fixed overheads of a unit?'],
      working: [
        { title: 'Wages of a unit', text: `${rupees(wage)} × ${100 + raise} ÷ ${100 + up} = ${rupees(newWage)}` },
        { title: 'Fixed overheads of a unit', text: `${rupees(fixed)} × 100 ÷ ${100 + up} = ${rupees(newFixed)}` },
        { title: 'Unit cost', text: `${rupees(material)} + ${rupees(newWage)} + ${rupees(newFixed)} = ${rupees(answer)}` },
      ],
      explanation: `The unit cost falls by ${rupees(old - answer)}, although pay has gone up. Higher pay lowers the cost of a unit if output rises by more than pay.`,
      answer,
      errors: anyKey(rng, [
        err(material + newWage + fixed, 'Left the fixed overheads of a unit as they were.', 'The same total is spread over more units.'),
        err(material + (wage * (100 + raise)) / 100 + newFixed, 'Raised the wages of a unit by the higher pay only.', 'The same wage bill now covers more units.'),
        err((material * 100) / (100 + up) + newWage + newFixed, 'Spread the material over more units too.', 'Each unit needs its material as before.'),
        err(material + (wage * (100 + raise - up)) / 100 + newFixed, 'Took one percentage from the other.', 'The wage bill grows, and is divided by the higher output.'),
        err(material + (wage * 100) / (100 + up) + newFixed, 'Left out the higher pay.', 'It is the price of the higher output.'),
      ]),
    };
  },
  check: (q) => {
    const [m = NaN, w = NaN, f = NaN] = amounts(q);
    const [raise = NaN, up = NaN] = percents(q);
    return m + (w * (1 + raise / 100) + f) / (1 + up / 100);
  },
});

// ---------------------------------------------------------------- c3: what part is real

const realPart = figureTemplate({
  id: 'K02.real-part-of-a-lower-unit-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const kg = rng.int(2, 6);
    const drop = rng.int(2, 9);
    const later = rng.int(3, 15);
    const real = rng.int(12, 60);
    const old = rng.step(300, 900, 10);
    const now = old - kg * drop - later - real;
    return {
      text: `The unit cost of ${pickMaker(rng)} has fallen from ${rupees(old)} to ${rupees(now)}. In the same year, the price of its raw material fell by ${rupees(drop)} a kg on the world market. A unit takes ${kg} kg, as before. A further ${rupees(later)} of the fall comes from repairs that were put off. How much of the fall is a true cost reduction, for each unit?`,
      hints: ['Which parts did the firm not bring about, or will not last?'],
      working: [
        { title: 'Whole fall', text: `${rupees(old)} − ${rupees(now)} = ${rupees(old - now)}` },
        { title: 'Lower price of material', text: `${kg} kg × ${rupees(drop)} = ${rupees(kg * drop)}` },
        { title: 'What is left', text: `${rupees(old - now)} − ${rupees(kg * drop)} − ${rupees(later)} = ${rupees(real)}` },
      ],
      explanation: `Only ${rupees(real)} was brought about by the firm and will last. The price of the material can rise again, and the repairs will have to be done.`,
      answer: real,
      errors: anyKey(rng, [
        err(old - now, 'Counted the whole fall.', 'A lower world price and late repairs are no cost reduction.'),
        err(real + later, 'Counted the late repairs as well.', 'They have to be done later, so the saving does not last.'),
        err(real + kg * drop, 'Counted the lower world price as well.', 'The firm did not bring it about.'),
        err(Math.abs(old - now - drop - later), 'Took off the lower price of 1 kg only.', `A unit takes ${kg} kg.`),
        err(kg * drop + later, 'Gave the part that is not real.', 'The question asks for the other part.'),
        err(kg * drop, 'Gave the effect of the world price.', 'The firm did not bring this about.'),
        err(Math.abs(real - later), 'Took off the late repairs twice.', 'They are a part of the fall once.'),
      ]),
    };
  },
  check: (q) => {
    const [old = NaN, now = NaN, drop = NaN, later = NaN] = amounts(q);
    return old - now - drop * grab(q, /takes ([\d,]+) kg/) - later;
  },
});

const putOff = figureTemplate({
  id: 'K02.what-a-cut-costs-in-the-end',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const hours = rng.step(3000, 6000, 500);
    const [c, r] = [rng.step(120, 400, 20), rng.step(60, 200, 10)];
    const [p0, p1] = [rng.pick([2, 3, 4]), rng.pick([6, 7, 8, 9])];
    const years = rng.pick([2, 3]);
    const saved = rng.step(40_000, 2_00_000, 10_000);
    const more = (hours * (p1 - p0)) / 100;
    const harm = more * (c + r) * years;
    const answer = harm - saved;
    if (!whole(more, answer) || answer < 0.15 * saved) return null;
    return {
      text: `To meet its figures, ${pickMaker(rng)} leaves out the big service of its machines this year and saves ${rupees(saved)}. The plant is planned to run ${count(hours)} hours a year. Without the service, breakdowns take ${p1}% of these hours in each of the next ${years} years, and with it ${p0}%. An hour of breakdown loses a contribution of ${rupees(c)} and costs ${rupees(r)} for repairs. How much does the firm **lose in the end** by leaving out the service?`,
      conventions: ['The lost output cannot be made up for. Interest is left out.'],
      hints: ['How many more hours are lost in a year?', 'Set the harm of all years against the saving.'],
      working: [
        { title: 'More breakdowns', text: `${p1 - p0}% of ${count(hours)} = ${count(more)} hours a year` },
        { title: 'Harm', text: `${count(more)} × (${rupees(c)} + ${rupees(r)}) × ${years} years = ${rupees(harm)}` },
        { title: 'Net loss', text: `${rupees(harm)} − ${rupees(saved)} = ${rupees(answer)}` },
      ],
      explanation: `The cut looks like ${rupees(saved)} saved and is a loss of ${rupees(answer)}. It fails the test of a cost reduction, as it does not last.`,
      answer,
      errors: anyKey(rng, [
        err(harm, 'Left out the saving.', 'The service was not paid for. This is set against the harm.'),
        err(Math.abs(harm / years - saved), 'Took the harm of one year only.', `The breakdowns go on for ${years} years.`),
        err(((hours * p1) / 100) * (c + r) * years - saved, 'Counted all breakdowns.', `${p0}% of the hours would have been lost in any case.`),
        err(Math.abs(more * c * years - saved), 'Left out the repairs.', 'Each hour of breakdown costs repairs as well as contribution.'),
        err(harm + saved, 'Added the saving to the harm.', 'It lowers the loss.'),
      ]),
    };
  },
  check: (q) => {
    const [saved = NaN, c = NaN, r = NaN] = amounts(q);
    const [p1 = NaN, p0 = NaN] = percents(q);
    return (grab(q, /run ([\d,]+) hours/) * (p1 - p0) * (c + r) * grab(q, /next (\d) years/)) / 100 - saved;
  },
});

// ---------------------------------------------------------------- c2: how much control pays

const LEVELS = ['Spot checks', 'Weekly checks', 'Daily checks', 'Checks on each lot'] as const;
const howMuch = figureTemplate({
  id: 'K02.spending-on-control-that-pays-best',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const best = rng.int(0, 3);
    const control: number[] = [rng.step(20_000, 60_000, 5000)];
    for (let i = 1; i < 4; i++) control.push((control[i - 1] ?? 0) + rng.step(30_000, 90_000, 5000));
    // Losses fall by more than control rises up to the best level, and by less after it.
    const loss: number[] = [rng.step(4_00_000, 6_00_000, 10_000)];
    for (let i = 1; i < 4; i++) {
      const more = (control[i] ?? 0) - (control[i - 1] ?? 0);
      loss.push((loss[i - 1] ?? 0) - (i <= best ? more + rng.step(10_000, 40_000, 5000) : Math.max(5000, more - rng.step(10_000, 30_000, 5000))));
    }
    const levels = control.map((c, i) => ({ control: c, loss: loss[i] ?? NaN }));
    if ((loss[3] ?? 0) < 20_000 || bestControl(levels) !== best) return null;
    const total = levels.map((x) => x.control + x.loss);
    const WHY = [
      ['Chose the cheapest control.', 'The loss that remains is too high.'],
      ['Stopped too early.', 'The next step would save more than it costs.'],
      ['Went a step too far.', 'The last step cost more than it saved.'],
      ['Chose the tightest control.', 'The last steps save less than they cost.'],
    ] as const;
    const reason = (i: number) => (i === 0 ? WHY[0] : i === 3 ? WHY[3] : i < best ? WHY[1] : WHY[2]);
    return {
      text: `${pickMaker(rng)} loses material by waste and theft. The table shows for four levels of control what the checks cost in a year, and what is still lost. How much should the firm **spend on checks** in a year?`,
      tables: [table(['Level', 'Cost of the checks', 'Material still lost'], LEVELS.map((l, i) => [l, rupees(control[i] ?? 0), rupees(loss[i] ?? 0)]))],
      hints: ['The aim is neither the cheapest control nor the smallest loss.', 'Add up both columns for each level.'],
      working: LEVELS.map((l, i) => ({ title: l, text: `${rupees(control[i] ?? 0)} + ${rupees(loss[i] ?? 0)} = ${rupees(total[i] ?? 0)}` })),
      explanation: `The total is lowest with “${LEVELS[best]}”: ${rupees(total[best] ?? 0)}. A tighter control is worth while only as long as it saves more than it costs.`,
      answer: control[best] ?? NaN,
      errors: anyKey(rng, [0, 1, 2, 3].filter((i) => i !== best).map((i) => err(control[i] ?? NaN, reason(i)[0], reason(i)[1]))),
    };
  },
  check: (q) => {
    const all = LEVELS.map((l) => [val(q, l), val(q, l) + val(q, l, 2)] as const).sort((a, b) => a[1] - b[1]);
    return all[0]![0];
  },
});

// ---------------------------------------------------------------- c4: control or reduction

const split = figureTemplate({
  id: 'K02.saving-from-reduction-and-from-control',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(8000, 40_000, 2000);
    const s0 = rng.step(150, 400, 10);
    const [over0, over1] = [rng.int(8, 24), rng.int(1, 6)];
    const cut = rng.int(6, 24);
    const s1 = s0 - cut;
    const [a0, a1] = [s0 + over0, s1 + over1];
    const byControl = over0 - over1;
    const ask = rng.pick(['reduction', 'control'] as const);
    if (cut === byControl || Math.abs(cut - byControl) < 2) return null;
    const answer = units * (ask === 'reduction' ? cut : byControl);
    return {
      text: `Last year, a unit of ${pickMaker(rng)} cost ${rupees(a0)} against a standard of ${rupees(s0)}. Over the winter, a new method was found, and the standard was lowered to ${rupees(s1)}. This year a unit costs ${rupees(a1)}. The firm makes ${count(units)} units a year. Prices have not changed. How much of the yearly saving is due to **cost ${ask}**?`,
      conventions: ['A lower standard is the work of cost reduction. A smaller gap to the standard is the work of cost control.'],
      hints: ['Which of the two moved the standard, and which one moved the cost towards it?'],
      working: [
        { title: 'Whole saving of a unit', text: `${rupees(a0)} − ${rupees(a1)} = ${rupees(a0 - a1)}` },
        { title: 'Lower standard', text: `${rupees(s0)} − ${rupees(s1)} = ${rupees(cut)}` },
        { title: 'Smaller gap', text: `${rupees(over0)} − ${rupees(over1)} = ${rupees(byControl)}` },
        { title: 'In a year', text: `${rupees(answer / units)} × ${count(units)} = ${rupees(answer)}` },
      ],
      explanation: `Of the ${rupees(a0 - a1)} saved on a unit, ${rupees(cut)} come from a lower standard and ${rupees(byControl)} from keeping closer to it.`,
      answer,
      errors: anyKey(rng, [
        err(units * (ask === 'reduction' ? byControl : cut), `Gave the part due to cost ${ask === 'reduction' ? 'control' : 'reduction'}.`, 'The standard was moved by reduction, and the gap to it by control.'),
        err(units * (a0 - a1), 'Gave the whole saving.', 'Two different efforts have led to it.'),
        err(units * Math.abs(s0 - a1), 'Compared this year’s cost with last year’s standard.', 'This mixes up the two efforts.'),
        err(units * over0, 'Took the whole gap of last year.', `${rupees(over1)} of the gap is still there.`),
      ]),
    };
  },
  check: (q) => {
    const [a0 = NaN, s0 = NaN, s1 = NaN, a1 = NaN] = amounts(q);
    const units = grab(q, /makes ([\d,]+) units/);
    return units * (q.prompt.text.includes('**cost reduction**') ? s0 - s1 : a0 - a1 - (s0 - s1));
  },
});

// ---------------------------------------------------------------- c6: when has the programme earned its cost?

const months = figureTemplate({
  id: 'K02.month-in-which-the-programme-has-paid',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const start = rng.int(3, 6);
    const fee = rng.step(20_000, 60_000, 10_000);
    const saving = rng.step(80_000, 2_40_000, 20_000);
    const run = rng.int(5, 14);
    const once = run * saving - start * fee;
    if (once < 2 * saving || once % 10_000 !== 0) return null;
    const answer = start + run;
    return {
      text: `${pickMaker(rng)} starts a cost programme. It pays ${rupees(once)} once at the beginning, and an adviser ${rupees(fee)} a month for the first ${start} months. During these months nothing is saved. After that, the adviser leaves, and the firm saves ${rupees(saving)} a month. After how many months, **counted from the beginning**, has the programme just earned back its cost?`,
      hints: ['What has been paid by the time the savings begin?'],
      working: [
        { title: 'Paid until the savings begin', text: `${rupees(once)} + ${start} × ${rupees(fee)} = ${rupees(once + start * fee)}` },
        { title: 'Months of saving needed', text: `${rupees(once + start * fee)} ÷ ${rupees(saving)} = ${run}` },
        { title: 'From the beginning', text: `${start} + ${run} = ${answer} months` },
      ],
      explanation: `The cost is earned back after ${answer} months. A plan that counts from the first saving would promise it ${start} months too early.`,
      answer,
      errors: anyKey(rng, [
        err(run, 'Counted from the first saving.', `The first ${start} months count as well.`),
        err(once / saving + start, 'Left out the pay of the adviser.', 'It is a part of the cost.'),
        err((once + saving * start) / (saving - fee), 'Paid the adviser until the end.', `The adviser is paid for ${start} months only.`),
        err(run + 2 * start, 'Counted the first months twice.', 'They come once before the savings.'),
      ]),
    };
  },
  check: (q) => {
    const [once = NaN, fee = NaN, saving = NaN] = amounts(q);
    const start = grab(q, /first (\d+) months/);
    return start + (once + start * fee) / saving;
  },
});

// ---------------------------------------------------------------- c7: plans in rupees

const breakEven = figureTemplate({
  id: 'K02.fixed-cost-cut-for-a-planned-break-even',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const capacity = rng.step(10_000, 50_000, 5000);
    const want = rng.pick([40, 50, 60]);
    const price = rng.step(400, 1500, 50);
    const c = rng.step(100, 400, 20);
    const lower = rng.step(10, 40, 10);
    const units = (capacity * want) / 100;
    const room = fixedForBreakEven(units, c - lower);
    const cut = rng.step(2, 12, 1) * 50_000;
    const fixed = room + cut;
    if (c > 0.45 * price || fixed > capacity * c * 0.95 || cut < 0.08 * fixed) return null;
    return {
      text: `${pickMaker(rng)} can make ${count(capacity)} ${g.many} a year. The price is ${rupees(price)}, the variable cost ${rupees(price - c)} a unit, and the fixed costs are ${rupees(fixed)} a year. A rival forces it to lower the price by ${rupees(lower)}. The firm wants to break even at ${want}% of its capacity all the same. By how much must its yearly fixed costs fall?`,
      hints: ['What does a unit contribute after the cut in price?', 'How much fixed cost can the units at break-even pay for?'],
      working: [
        { title: 'New contribution', text: `${rupees(price)} − ${rupees(lower)} − ${rupees(price - c)} = ${rupees(c - lower)}` },
        { title: 'Fixed costs allowed', text: `${count(units)} × ${rupees(c - lower)} = ${rupees(room)}` },
        { title: 'Cut needed', text: `${rupees(fixed)} − ${rupees(room)} = ${rupees(cut)}` },
      ],
      explanation: `At ${want}% of capacity, ${count(units)} units bring in ${rupees(room)}. So fixed costs must fall by ${rupees(cut)}. The target follows from the market. The next question is which fixed costs carry the strategy and must be spared.`,
      answer: cut,
      errors: anyKey(rng, [
        err(Math.abs(fixed - units * c), 'Used the contribution before the cut in price.', 'Each unit now brings in less.'),
        err(room, 'Gave the fixed costs that may remain.', 'The question asks by how much they must fall.'),
        err(units * lower, 'Made up for the lower price only.', 'The break-even now lies above the planned point as well.'),
        err(Math.abs(capacity * (c - lower) - fixed), 'Took the full capacity.', `The firm wants to break even at ${want}% of it.`),
        err((fixed * (100 - want)) / 100, `Cut the fixed costs down to ${want}%.`, 'The percentage belongs to the capacity, not to the cost.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, lower = NaN] = amounts(q);
    return fixed - (grab(q, /can make ([\d,]+)/) * (percents(q)[0] ?? NaN) * (price - lower - variable)) / 100;
  },
});

const INPUTS = ['a cheaper glue', 'a thinner sheet of steel', 'a cheaper paint', 'a lighter box', 'a plastic gear in place of a metal one'] as const;
const returns = figureTemplate({
  id: 'K02.net-saving-when-more-units-come-back',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const units = rng.step(10_000, 60_000, 5000);
    const saving = rng.int(6, 20);
    const [r0, r1] = [rng.pick([1, 2]), rng.pick([3, 4, 5])];
    const each = rng.step(100, 400, 20);
    const once = rng.step(20_000, 1_00_000, 10_000);
    const years = rng.pick([2, 4, 5]);
    const harm = (units * (r1 - r0) * each) / 100;
    const answer = units * saving - harm - once / years;
    if (!whole(harm, once / years) || answer < 0.12 * units * saving) return null;
    return {
      text: `${pickMaker(rng)} plans to use ${rng.pick(INPUTS)}. This saves ${rupees(saving)} on each of ${count(units)} units a year. The share of units that buyers send back would rise from ${r0}% to ${r1}%, and each of them costs ${rupees(each)}. New tools for ${rupees(once)} are needed, which serve for ${years} years. What is the net saving of a year?`,
      conventions: ['The tools are spread evenly over their years. As many units are sold as before. Interest is left out.'],
      hints: ['How many more units come back?', 'What do the tools cost for a year?'],
      working: [
        { title: 'Saved on the units', text: `${count(units)} × ${rupees(saving)} = ${rupees(units * saving)}` },
        { title: 'More returns', text: `${r1 - r0}% of ${count(units)} × ${rupees(each)} = ${rupees(harm)}` },
        { title: 'Tools', text: `${rupees(once)} ÷ ${years} = ${rupees(once / years)}` },
        { title: 'Net saving', text: `${rupees(units * saving)} − ${rupees(harm)} − ${rupees(once / years)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} a year is left in rupees. But ${r1}% of the buyers now get a unit that fails, up from ${r0}%. If some of them do not come back, the saving can melt away.`,
      answer,
      errors: anyKey(rng, [
        err(units * saving - harm, 'Left out the tools.', 'They belong to the cost of the plan.'),
        err(units * saving - harm - once, 'Charged all of the tools to one year.', `They serve for ${years} years.`),
        err(units * saving - (units * r1 * each) / 100 - once / years, 'Charged all returns to the plan.', `${r0}% come back in any case.`),
        err(units * saving - once / years, 'Left out the returns.', 'They are the price of the cheaper way.'),
        err(units * saving + (units * r0 * each) / 100 - harm - once / years, 'Added the returns of today as a gain.', 'They go on as before.'),
      ]),
    };
  },
  check: (q) => {
    const [saving = NaN, each = NaN, once = NaN] = amounts(q);
    const [r0 = NaN, r1 = NaN] = percents(q);
    const units = grab(q, /each of ([\d,]+) units/);
    return units * (saving - ((r1 - r0) * each) / 100) - once / grab(q, /for (\d) years/);
  },
});

const undone = figureTemplate({
  id: 'K02.fall-in-sales-that-undoes-the-saving',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.step(5000, 40_000, 5000);
    const answer = rng.pick([5, 8, 10, 12, 15, 16, 20, 25]);
    const total = rng.step(100, 600, 20);
    const saving = (total * answer) / 100;
    const c = total - saving;
    const variable = rng.step(400, 1200, 20);
    const price = variable + c;
    if (!whole(saving) || saving < 8 || saving > variable * 0.2 || Math.abs(lossThatUndoes(saving, c) - answer) > 1e-9) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} ${g.many} a year at ${rupees(price)}, with a variable cost of ${rupees(variable)} each. A cheaper material would save ${rupees(saving)} a unit. The price would stay, but some buyers may notice and go. What percentage of its sales can the firm lose before the profit is lower than today?`,
      conventions: ['Fixed costs do not change.'],
      hints: ['What does a unit contribute before and after?', 'At which number of units is the total contribution the same as today?'],
      working: [
        { title: 'Contribution today', text: `${rupees(price)} − ${rupees(variable)} = ${rupees(c)}` },
        { title: 'After the change', text: `${rupees(c)} + ${rupees(saving)} = ${rupees(total)}` },
        { title: 'Units for the same profit', text: `${rupees(c)} ÷ ${rupees(total)} = ${100 - answer}% of today’s units, so ${answer}% may be lost` },
      ],
      explanation: `The plan gives up its gain if ${answer}% of the units are lost. Each lost unit takes the new and higher contribution of ${rupees(total)} with it.`,
      answer,
      errors: anyKey(rng, [
        err((100 * saving) / c, 'Divided the saving by today’s contribution.', 'A lost unit takes the higher contribution of the changed product with it.'),
        err((100 * saving) / variable, 'Gave the saving as a percentage of the variable cost.', 'What counts is contribution.'),
        err((100 * saving) / price, 'Gave the saving as a percentage of the price.', 'The variable cost of a lost unit is not spent. Only its contribution is gone.'),
        err((100 * c) / total, 'Gave the share of units that must remain.', 'The question asks for the share that may be lost.'),
        err((100 * 2 * saving) / (c + saving), 'Counted the saving twice.', 'It raises the contribution of a unit once.'),
      ], 2),
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, saving = NaN] = amounts(q);
    return 100 * (1 - (price - variable) / (price - variable + saving));
  },
});

const together = figureTemplate({
  id: 'K02.gain-of-two-proposals-together',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.step(8000, 40_000, 2000);
    const price = rng.step(500, 1500, 50);
    const c = rng.step(120, 400, 10);
    const [off, up] = [rng.step(10, 50, 5), rng.pick([10, 15, 20, 25, 30])];
    const saving = rng.step(10, 60, 5);
    const once = rng.step(1, 8, 1) * 25_000;
    const more = (units * up) / 100;
    const base = { units, price, variable: price - c, fixed: 0 };
    const gain = (p: Partial<typeof base>) => yearlyProfit({ ...base, ...p }) - yearlyProfit(base);
    const a = gain({ units: units + more, price: price - off });
    const b = gain({ variable: price - c - saving, fixed: once });
    const answer = gain({ units: units + more, price: price - off, variable: price - c - saving, fixed: once });
    if (!whole(more) || c > 0.45 * price || a < 20_000 || b < 20_000) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} ${g.many} a year at ${rupees(price)}, with a contribution of ${rupees(c)} each. Two proposals are on the table:\n\n- **A.** Lower the price by ${rupees(off)}. Sales would rise by ${up}%. The plant has room for this.\n- **B.** Hire a machine for ${rupees(once)} a year. It would save ${rupees(saving)} of variable cost on each unit.\n\nBy how much does the yearly profit rise if the firm takes **both**?`,
      hints: ['How many units will profit from the saving of B?', 'Work out the new contribution and the new units, and compare the totals.'],
      working: [
        { title: 'New contribution', text: `${rupees(c)} − ${rupees(off)} + ${rupees(saving)} = ${rupees(c - off + saving)}` },
        { title: 'New total, less the hire', text: `${count(units + more)} × ${rupees(c - off + saving)} − ${rupees(once)} = ${rupees((units + more) * (c - off + saving) - once)}` },
        { title: 'Gain', text: `less ${count(units)} × ${rupees(c)} = ${rupees(units * c)}: ${rupees(answer)}` },
      ],
      explanation: `Alone, A brings ${rupees(a)} and B ${rupees(b)}. Together they bring ${rupees(answer - a - b)} more than this, as the machine also saves on the ${count(more)} units that the lower price adds.`,
      answer,
      errors: anyKey(rng, [
        err(a + b, 'Added the two gains.', 'With A, the saving of B falls on more units.'),
        err(answer + once, 'Left out the hire of the machine.', 'It has to be paid each year.'),
        err(answer - more * (c - off + saving), 'Left out the additional units.', 'Proposal A brings them.'),
        err(answer + units * off, 'Lowered the price for the additional units only.', 'All buyers get the lower price.'),
        err((units + more) * (saving - off) - once, 'Counted the change in contribution only.', 'The additional units also bring in the old contribution.'),
        err(answer - more * c, 'Left out the old contribution of the additional units.', 'Each of them brings in the whole new contribution.'),
      ]),
    };
  },
  check: (q) => {
    const [, c = NaN, off = NaN, once = NaN, saving = NaN] = amounts(q);
    const units = grab(q, /sells ([\d,]+) /);
    return (units * (100 + (percents(q)[0] ?? NaN)) * (c - off + saving)) / 100 - once - units * c;
  },
});

export const figureTemplates: Template<McqQuestion>[] = [bothWays, realPart, howMuch, split, months, breakEven, returns, wages, putOff, undone, together].map(twoMarks);
