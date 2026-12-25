/**
 * K29 figure templates: what a manager can control, a basic standard with a revision variance, and what a variance
 * really costs when material or hours are scarce, to spare, or already paid for.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { costOfAScarceUnit, relevantUsage } from '@/engine/strategic/relevantVariance';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickMonth, rupees, sum, val } from '../C/costing.shared';
import { PROFIT_FLIP, anyKey, pickMaker, side, signOf, signedTemplate, twoMarks, way } from './K27.shared';

const GOODS = [
  { goods: 'kitchen pans', one: 'pan', material: 'aluminium' }, { goods: 'school satchels', one: 'satchel', material: 'leather' }, { goods: 'door mats', one: 'mat', material: 'rubber' },
  { goods: 'fruit bowls', one: 'bowl', material: 'glass' }, { goods: 'door locks', one: 'lock', material: 'brass' }, { goods: 'desk lamps', one: 'lamp', material: 'steel' }, { goods: 'tea chests', one: 'chest', material: 'tin plate' },
] as const;

// ---------------------------------------------------------------- a basic standard and its revision (c2)

const revision = signedTemplate({
  id: 'K29.revision-variance',
  conceptId: 'c2',
  difficulty: 'easy',
  build(rng) {
    const basic = rng.step(150, 500, 10);
    const current = basic + signOf(rng) * rng.step(6, 40, 2);
    const planned = rng.step(1000, 4000, 100);
    const made = planned + signOf(rng) * rng.step(100, 500, 50);
    const actual = made * current + signOf(rng) * rng.step(3000, 30_000, 500);
    if (actual === made * basic) return null;
    const answer = (basic - current) * made;
    return {
      text: `${pickMaker(rng)} keeps its basic standard cost of ${rupees(basic)} a unit for the whole year. ${current > basic ? 'Since the pay agreement of March' : 'Since the duty on its material was cut in March'}, a fair standard is ${rupees(current)}. For ${pickMonth(rng)} ${count(planned)} units were planned and ${count(made)} were made, at a cost of ${rupees(actual)}. What is the **revision variance**, which no manager can control?`,
      hints: ['It lies between the two standards.', 'For how many units is a standard cost worked out in a report on costs?'],
      working: [
        { title: 'Revision variance', text: `(${rupees(basic)} − ${rupees(current)}) × ${count(made)} = ${way(answer)}` },
        { title: 'Controllable part', text: `${count(made)} × ${rupees(current)} − ${rupees(actual)} = ${way(made * current - actual)}` },
      ],
      explanation: `The basic standard stays in the books, and the step to the current one is shown by itself: ${way(answer)}. The managers are asked about the other ${way(made * current - actual)}.`,
      answer,
      slips: [
        err((basic - current) * planned, 'Used the units of the plan.', 'Standard costs in a cost report are worked for the units that were made.', true),
        err(made * current - actual, 'Gave the controllable part.', 'It lies between the current standard and the actual cost.'),
        err(made * basic - actual, 'Gave the whole cost variance.', 'It holds the controllable part as well.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) * grab(q, /planned and ([\d,]+) were made/),
});

const afterRevision = signedTemplate({
  id: 'K29.what-is-left-after-the-revision',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const g = rng.pick(GOODS);
    const per = rng.int(2, 5);
    const basic = rng.step(40, 150, 5);
    const current = basic + signOf(rng) * rng.int(2, 8);
    const paid = current + signOf(rng) * rng.int(1, 5);
    const made = rng.step(500, 3000, 100);
    const used = made * per + signOf(rng) * rng.step(50, 400, 25);
    const [sq, answer] = [made * per, made * per * current - used * paid];
    if (paid === basic || Math.abs(answer) < 1000) return null;
    return {
      text: `The books of ${pickMaker(rng)} carry ${g.material} at a basic standard of ${rupees(basic)} a kg. The current standard is ${rupees(current)}, and the step between the two is shown as a revision variance. A ${g.one} should take ${per} kg. In ${pickMonth(rng)} ${count(made)} ${g.goods} were made from ${count(used)} kg, bought at ${rupees(paid)}. What do the price and the usage variance come to **together**, once the revision variance has been taken out?`,
      hints: ['Which standard takes the place of the basic one?', 'Compare the current standard cost of the output with what was paid.'],
      working: [
        { title: 'Current standard cost', text: `${count(sq)} × ${rupees(current)} = ${rupees(sq * current)}` },
        { title: 'Paid', text: `${count(used)} × ${rupees(paid)} = ${rupees(used * paid)}` },
        { title: 'Controllable', text: way(answer) },
        { title: 'Price and usage', text: `${way((current - paid) * used)} and ${way((sq - used) * current)}` },
      ],
      explanation: `${way(answer)} is left for the buyer and the works. The revision variance is ${way((basic - current) * sq)}: standard quantity × the change of the standard price.`,
      answer,
      slips: [
        err(sq * basic - used * paid, 'Kept the basic standard.', 'It holds the revision variance, for which nobody is asked.', true),
        err((basic - current) * sq, 'Gave the revision variance.', 'It is the part that has to be taken out.'),
        err((current - paid) * used, 'Gave the price variance alone.', 'The usage variance is asked for as well.'),
        err((sq - used) * current, 'Gave the usage variance alone.', 'The price variance is asked for as well.'),
      ],
    };
  },
  check: (q) => {
    const [, current = NaN, paid = NaN] = amounts(q);
    return grab(q, /take (\d+) kg/) * grab(q, /20\d\d ([\d,]+) /) * current - grab(q, /from ([\d,]+) kg/) * paid;
  },
});

// ---------------------------------------------------------------- who can control it (c1)

interface Line { name: string; mine: boolean; good: string; bad: string }
const LINES: readonly Line[] = [
  { name: 'Material usage', mine: true, good: 'A new cutting plan of the foreman', bad: 'Careless cutting' },
  { name: 'Labour efficiency', mine: true, good: 'Shifts planned better in the works', bad: 'Shifts planned badly in the works' },
  { name: 'Power used', mine: true, good: 'Machines switched off in the breaks', bad: 'Machines left running at night' },
  { name: 'Small tools', mine: true, good: 'Tools sharpened in time', bad: 'Tools lost in the works' },
  { name: 'Material price', mine: false, good: 'The buyer got a rebate', bad: 'The buyer paid too much' },
  { name: 'Wage rate', mine: false, good: 'The board ended an old allowance', bad: 'The board agreed on higher pay' },
  { name: 'Rent', mine: false, good: 'Head office moved to a cheaper lease', bad: 'Head office signed a dearer lease' },
  { name: 'Power tariff', mine: false, good: 'The state cut the tariff', bad: 'The state raised the tariff' },
];
const ofManager = signedTemplate({
  id: 'K29.controllable-total-of-a-manager',
  conceptId: 'c1',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng: Rng) {
    const pick = (mine: boolean, n: number) => rng.shuffle(LINES.filter((l) => l.mine === mine)).slice(0, n);
    const rows = rng.shuffle([...pick(true, 3), ...pick(false, 2)]).map((l) => ({ ...l, x: signOf(rng) * rng.step(2000, 20_000, 200) }));
    const of = (f: (r: (typeof rows)[number]) => boolean) => sum(rows.filter(f).map((r) => r.x));
    const [mine, all, others, use] = [of((r) => r.mine), of(() => true), of((r) => !r.mine), of((r) => r.mine && r.x < 0)];
    const first = rows.find((r) => !r.mine)!;
    if ([mine, all, others].some((x) => Math.abs(x) < 1000)) return null;
    return {
      text: `The report of a works at ${pickMaker(rng)} for ${pickMonth(rng)} shows the variances below. The works manager decides how material, hours, power and tools are used, but not on prices, pay and rent. What is the total of the variances that the **works manager can control**?`,
      tables: [table(['Variance', 'Amount (₹)', 'Cause'], rows.map((r) => [r.name, `${count(Math.abs(r.x))} ${side(r.x)}`, r.x > 0 ? r.good : r.bad]))],
      hints: ['Read the causes: who took the decision?'],
      working: [
        { title: 'Controllable', text: rows.filter((r) => r.mine).map((r) => `${r.name} ${way(r.x)}`).join('; ') },
        { title: 'Total', text: way(mine) },
        { title: 'Not controllable here', text: rows.filter((r) => !r.mine).map((r) => `${r.name} ${way(r.x)}`).join('; ') },
      ],
      explanation: `Three of the five causes lie in the works: ${way(mine)}. The other two were decided elsewhere. They still belong in a report, but in that of the person who decided.`,
      answer: mine,
      slips: [
        err(all, 'Added all five.', 'Two of them were decided by others.', true),
        err(others, 'Added those that others decided.', 'The question asks for the other three.'),
        err(mine + first.x, `Took in ${first.name.toLowerCase()}.`, 'The cause shows that somebody else decided it.'),
        err(use, 'Took the adverse ones only.', 'A favourable variance that the manager brought about counts too.'),
      ],
    };
  },
  check: (q) => {
    const mine = LINES.filter((l) => l.mine).map((l) => l.name);
    return sum((q.prompt.tables?.[0]?.rows ?? []).filter((r) => mine.includes(r[0] ?? '')).map(([name = '', amount = '']) => (amount.includes('adverse') ? -1 : 1) * val(q, name)));
  },
});

// ---------------------------------------------------------------- scarce material (c3)

const wastedKilo = figureTemplate({
  id: 'K29.what-a-wasted-kilogram-costs',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = rng.pick(GOODS);
    const per = rng.int(2, 5);
    const std = rng.step(20, 90, 5);
    const lost = rng.step(20, 90, 5);
    const other = rng.step(60, 200, 10);
    const contribution = lost * per;
    const price = contribution + other + per * std;
    if (lost === std) return null;
    const answer = costOfAScarceUnit({ standardPrice: std, contribution, perUnit: per });
    return {
      text: `${pickMaker(rng)} can sell more ${g.goods} than it can make, since ${g.material} is hard to get. A ${g.one} sells for ${rupees(price)}. It takes ${per} kg of ${g.material} at ${rupees(std)}, and other variable costs of ${rupees(other)}. What does a kilogram of ${g.material} that is **wasted** cost the firm?`,
      hints: ['What does the firm pay for the kilogram?', 'And what would it have earned with it?'],
      working: [
        { title: `Contribution of a ${g.one}`, text: `${rupees(price)} − ${per} × ${rupees(std)} − ${rupees(other)} = ${rupees(contribution)}` },
        { title: 'Contribution of a kilogram', text: `${rupees(contribution)} ÷ ${per} = ${rupees(lost)}` },
        { title: 'Cost of a wasted kilogram', text: `${rupees(std)} + ${rupees(lost)} = ${rupees(answer)}` },
      ],
      explanation: `The firm loses the ${rupees(std)} that it paid and the ${rupees(lost)} that the kilogram would have earned: ${rupees(answer)}. The usage variance shows only the first.`,
      answer,
      errors: [
        err(std, 'Stopped at the standard price.', 'As the material is scarce, a sale is lost as well.', true),
        err(lost, 'Took the lost contribution only.', 'The kilogram has been paid for too.'),
        err(std + contribution, `Added the contribution of a whole ${g.one}.`, `A ${g.one} takes ${per} kg, so a kilogram loses only its share.`),
        err(Math.round(price / per), 'Took the selling price of a kilogram.', 'The other variable costs are saved when no product is made.'),
        err(Math.abs(lost - std), 'Took one amount off the other.', 'Both are lost.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, , other = NaN] = amounts(q);
    return (price - other) / grab(q, /takes (\d+) kg/);
  },
});

const trueUsage = signedTemplate({
  id: 'K29.usage-variance-at-its-true-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const g = rng.pick(GOODS);
    const per = rng.int(2, 5);
    const [std, lost] = [rng.step(40, 120, 5), rng.step(20, 90, 5)];
    const made = rng.step(500, 3000, 100);
    const used = made * per + signOf(rng) * rng.step(40, 300, 10);
    const x = relevantUsage({ standard: made * per, actual: used, standardPrice: std, contribution: lost * per, perUnit: per });
    const paid = std + signOf(rng) * rng.int(1, 5);
    return {
      text: `${g.material.charAt(0).toUpperCase()}${g.material.slice(1)} is scarce, and ${pickMaker(rng)} could sell every ${g.one} that it makes. A ${g.one} should take ${per} kg at ${rupees(std)} and earns a contribution of ${rupees(lost * per)}. In ${pickMonth(rng)} ${count(made)} ${g.goods} were made from ${count(used)} kg, bought at ${rupees(paid)}. What is the usage variance at its **relevant cost**?`,
      conventions: ['The contribution is after all variable costs at standard.'],
      hints: ['What does a kilogram too many cost in all?', 'The price paid belongs to another variance.'],
      working: [
        { title: 'Kilograms', text: `${count(made * per)} − ${count(used)} = ${count(Math.abs(x.usual / std))} ${x.usual > 0 ? 'saved' : 'too many'}` },
        { title: 'Relevant cost of a kg', text: `${rupees(std)} + ${rupees(lost * per)} ÷ ${per} = ${rupees(std + lost)}` },
        { title: 'Usage variance', text: way(x.relevant) },
      ],
      explanation: `The usual report shows ${way(x.usual)}. With the contribution of the ${g.goods} that ${x.usual > 0 ? 'could be made in addition' : 'could not be made'}, it is ${way(x.relevant)}. The sales volume variance must then leave out these ${g.goods}.`,
      answer: x.relevant,
      slips: [
        err(x.usual, 'Valued the kilograms at the standard price only.', 'Each of them also decides on a part of a sale.', true),
        err(x.contribution, 'Took the contribution only.', 'The price of the kilogram counts as well.'),
        err((made * per - used) * (paid + lost), 'Used the price that was paid.', 'The difference in price belongs to the price variance.'),
        err((made * per - used) * (std + lost * per), `Added the contribution of a whole ${g.one} to each kilogram.`, `A ${g.one} takes ${per} kg.`),
      ],
    };
  },
  check: (q) => {
    const [std = NaN, contribution = NaN] = amounts(q);
    const per = grab(q, /take (\d+) kg/);
    return (grab(q, /20\d\d ([\d,]+) /) * per - grab(q, /from ([\d,]+) kg/)) * (std + contribution / per);
  },
});

// ---------------------------------------------------------------- scarce hours (c4)

const MACHINES = ['the moulding machine', 'the furnace', 'the printing press', 'the paint line', 'the large lathe', 'the packing line'] as const;

const idleHours = figureTemplate({
  id: 'K29.idle-hours-at-the-bottleneck',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const m = rng.pick(MACHINES);
    const per = rng.pick([0.5, 2, 3, 4]);
    const wage = rng.step(60, 180, 10);
    const lost = rng.step(100, 600, 20);
    const contribution = lost * per;
    const idle = rng.step(10, 60, 5);
    const answer = idle * costOfAScarceUnit({ standardPrice: wage, contribution, perUnit: per });
    return {
      text: `At ${pickMaker(rng)} all work waits for ${m}. A unit takes ${per} hours on it and earns a contribution of ${rupees(contribution)}. In ${pickMonth(rng)} ${m} stood still for ${idle} hours, and its crew was paid ${rupees(wage)} for each hour all the same. What did the stop **cost the firm**?`,
      conventions: ['The contribution is after wages. Every unit that is made can be sold.'],
      hints: ['How many units could have been made in an hour?', 'The wages were paid without any work.'],
      working: [
        { title: 'Contribution of an hour', text: `${rupees(contribution)} ÷ ${per} = ${rupees(lost)}` },
        { title: 'Cost of an idle hour', text: `${rupees(wage)} + ${rupees(lost)} = ${rupees(wage + lost)}` },
        { title: 'For the stop', text: `${idle} × ${rupees(wage + lost)} = ${rupees(answer)}` },
      ],
      explanation: `The idle time variance in the books is only ${rupees(idle * wage)}. With the lost sales the stop cost ${rupees(answer)}.`,
      answer,
      errors: [
        err(idle * wage, 'Gave the idle time variance of the books.', 'As all work waits for this machine, sales are lost too.', true),
        err(idle * lost, 'Took the lost contribution only.', 'The contribution is after wages, and here wages were paid for nothing.'),
        err(idle * (wage + contribution), 'Took one unit for each hour.', `A unit takes ${per} hours.`),
        err(idle * Math.abs(lost - wage), 'Took the wages off the lost contribution.', 'They were not saved. They were paid.'),
      ],
    };
  },
  check: (q) => {
    const [contribution = NaN, wage = NaN] = amounts(q);
    return grab(q, /still for (\d+) hours/) * wage + (grab(q, /still for (\d+) hours/) / grab(q, /takes ([\d.]+) hours/)) * contribution;
  },
});

const slowWork = signedTemplate({
  id: 'K29.efficiency-variance-at-the-bottleneck',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const m = rng.pick(MACHINES);
    const per = rng.pick([0.5, 1.5, 2, 2.5, 3, 4]);
    const [wage, lost] = [rng.step(80, 180, 10), rng.step(60, 300, 20)];
    const contribution = lost * per;
    const made = rng.step(400, 2000, 20);
    const std = made * per;
    const [idle, worked] = [rng.step(10, 40, 5), std + signOf(rng) * rng.step(20, 200, 10)];
    const paid = worked + idle;
    const x = relevantUsage({ standard: std, actual: paid, standardPrice: wage, contribution, perUnit: per });
    if (worked <= 0 || Math.abs(std - paid) < 10 || std === worked) return null;
    return {
      text: `At ${pickMaker(rng)} ${m} limits the output, and every unit can be sold. A unit should take ${per} hours at a wage of ${rupees(wage)} and earns a contribution of ${rupees(contribution)} after wages. In ${pickMonth(rng)} ${count(made)} units took ${count(paid)} paid hours, and ${idle} of these were idle. What are the idle time and the efficiency variance **together**, at their relevant cost?`,
      hints: ['Compare the hours that the units should have taken with all the hours paid.', 'What does an hour of this machine cost, with the sales that it makes possible?'],
      working: [
        { title: 'Hours', text: `${count(made)} × ${per} = ${count(std)}, against ${count(paid)} paid` },
        { title: 'Relevant cost of an hour', text: `${rupees(wage)} + ${rupees(contribution)} ÷ ${per} = ${rupees(wage + lost)}` },
        { title: 'Together', text: `(${count(std)} − ${count(paid)}) × ${rupees(wage + lost)} = ${way(x.relevant)}` },
      ],
      explanation: `${count(Math.abs(std - paid))} hours were ${std > paid ? 'saved' : 'lost'} at the place where all work waits: ${way(x.relevant)}. At the wage alone it would be ${way(x.usual)}.`,
      answer: x.relevant,
      slips: [
        err(x.usual, 'Valued the hours at the wage only.', 'Every hour of this machine also decides on sales.', true),
        err((std - worked) * (wage + lost), 'Left out the idle hours.', 'Hours in which the machine stood still are lost as well.'),
        err(x.contribution, 'Took the contribution only.', 'The wage of the hours counts as well, as the contribution is after wages.'),
      ],
    };
  },
  check: (q) => {
    const [wage = NaN, contribution = NaN] = amounts(q);
    const per = grab(q, /take ([\d.]+) hours/);
    return (grab(q, /20\d\d ([\d,]+) units/) * per - grab(q, /took ([\d,]+) paid/)) * (wage + contribution / per);
  },
});

const dearCrew = signedTemplate({
  id: 'K29.a-dearer-crew-at-the-bottleneck',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const m = rng.pick(MACHINES);
    const per = rng.pick([2, 3, 4, 5]);
    const [wage, lost] = [rng.step(80, 160, 10), rng.step(60, 260, 20)];
    const made = rng.step(100, 500, 20);
    const std = made * per;
    const saved = rng.step(20, 120, 10);
    const hours = std - saved;
    const more = rng.step(10, 60, 5);
    if (saved > 0.25 * std) return null;
    const [gain, rate] = [saved * (wage + lost), -hours * more];
    const answer = gain + rate;
    if (Math.abs(answer) < 1000 || saved * wage + rate === 0) return null;
    return {
      text: `At ${pickMaker(rng)} all work waits for ${m}. A unit should take ${per} hours at ${rupees(wage)} an hour, and earns a contribution of ${rupees(lost * per)} after wages. For ${pickMonth(rng)} the works manager put a more skilled crew on it, at ${rupees(wage + more)} an hour. ${count(made)} units were made in ${count(hours)} hours, and the time that was saved was used for further units, all of them sold. What did the change of crew bring, **all in all**?`,
      conventions: ['Set the labour rate variance against the efficiency variance at its relevant cost. There was no idle time.'],
      hints: ['The higher rate is paid on every hour.', 'What is a saved hour worth at this machine?'],
      working: [
        { title: 'Rate variance', text: `${count(hours)} × ${rupees(more)} = ${way(rate)}` },
        { title: 'Hours saved', text: `${count(std)} − ${count(hours)} = ${count(saved)}` },
        { title: 'Efficiency at relevant cost', text: `${count(saved)} × (${rupees(wage)} + ${rupees(lost)}) = ${way(gain)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `At the usual figures the change shows ${way(saved * wage + rate)}. ${Math.sign(saved * wage + rate) === Math.sign(answer) ? 'With the sales that the saved hours made possible, it is' : 'With the sales that the saved hours made possible, the picture turns round:'} ${way(answer)}.`,
      answer,
      slips: [
        err(saved * wage + rate, 'Valued the saved hours at the wage only.', 'Each of them was used to make and sell more.', true),
        err(gain, 'Left out the higher rate.', 'It was paid on all the hours.'),
        err(rate, 'Left out the saved hours.', 'They are the reason for the dearer crew.'),
        err(saved * lost + rate, 'Left the wage out of a saved hour.', 'The further units bring their contribution after wages, so the standard wage of the saved hours counts too.'),
      ],
    };
  },
  check: (q) => {
    const [wage = NaN, contribution = NaN, dear = NaN] = amounts(q);
    const per = grab(q, /take (\d+) hours/);
    const hours = grab(q, /made in ([\d,]+) hours/);
    return (grab(q, /([\d,]+) units were made/) * per - hours) * (wage + contribution / per) - hours * (dear - wage);
  },
});

const spoiled = figureTemplate({
  id: 'K29.spoiled-after-the-bottleneck',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = rng.pick(MACHINES);
    const [material, work, finish, contribution] = [rng.step(60, 200, 10), rng.step(40, 120, 10), rng.step(20, 80, 5), rng.step(80, 250, 10)];
    const price = material + work + finish + contribution;
    const n = rng.step(10, 80, 5);
    return {
      text: `At ${pickMaker(rng)} all work waits for ${m}, and every good unit is sold for ${rupees(price)}. A unit costs ${rupees(material)} for material and ${rupees(work)} for work on this machine. After that it is finished for ${rupees(finish)}. In ${pickMonth(rng)} ${n} units were found to be faulty when they **came off the machine**, before they were finished. They were worthless. What did they cost the firm?`,
      conventions: ['All the costs named are variable. The machine has no time to make the units again.'],
      hints: ['Which money would have come in, and which cost was saved?'],
      working: [
        { title: 'Lost sale of a unit', text: rupees(price) },
        { title: 'Saved', text: `finishing, ${rupees(finish)}` },
        { title: 'Cost of a faulty unit', text: `${rupees(price)} − ${rupees(finish)} = ${rupees(price - finish)}` },
        { title: `${n} units`, text: rupees(n * (price - finish)) },
      ],
      explanation: `Material and work were spent, and the machine time cannot be had again. So the whole price is lost, less the finishing that was saved: ${rupees(n * (price - finish))}. A fault found before this machine would have cost only the material, so check the units before they reach it.`,
      answer: n * (price - finish),
      errors: anyKey(rng, [
        err(n * (material + work), 'Took the cost that was spent.', 'The sales are lost as well, since there is no time to make the units again.'),
        err(n * contribution, 'Took the lost contribution only.', 'Material and work were spent for nothing.'),
        err(n * price, 'Took the whole price.', 'The finishing was saved.'),
        err(n * (material + work + finish), 'Took the full variable cost.', 'Finishing was not done, and the sales are lost.'),
        err(n * (contribution + material), 'Left out the work on the machine.', 'It was done and paid for.'),
      ]),
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[3] ?? NaN)) * grab(q, /20\d\d (\d+) units/),
});

// ---------------------------------------------------------------- hours to spare, stock without a use (c5)

const overtime = figureTemplate({
  id: 'K29.extra-hours-with-time-to-spare',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const wage = rng.step(60, 160, 10);
    const spare = rng.step(40, 200, 10);
    const over = rng.step(20, 160, 10);
    const half = rng.pick([50, 100]);
    const extra = spare + over;
    const answer = over * wage * (1 + half / 100);
    return {
      text: `The finishing shop of ${pickMaker(rng)} took ${count(extra)} hours more than the standard in ${pickMonth(rng)}. Its workers are paid by the month, at ${rupees(wage)} for a standard hour, and had ${count(spare)} paid hours without work to do. The other extra hours were worked in overtime, at ${half === 50 ? 'one and a half times' : 'twice'} the usual rate. No sale was lost. What did the slow work **really cost**?`,
      hints: ['Which hours would have been paid in any case?'],
      working: [
        { title: 'Hours paid in any case', text: `${count(spare)}: nothing extra` },
        { title: 'Overtime', text: `${count(extra)} − ${count(spare)} = ${count(over)} hours` },
        { title: 'Cost', text: `${count(over)} × ${rupees(wage)} × ${half === 50 ? '1.5' : '2'} = ${rupees(answer)}` },
      ],
      explanation: `The efficiency variance in the books is ${rupees(extra * wage)}. But ${count(spare)} of the hours were paid whether or not there was work. Only the overtime cost more: ${rupees(answer)}.`,
      answer,
      errors: anyKey(rng, [
        err(extra * wage, 'Gave the efficiency variance of the books.', 'A part of these hours was paid in any case.'),
        err(over * wage, 'Left out the higher rate for overtime.', 'These hours would not have been paid at all without the slow work.'),
        err(extra * wage * (1 + half / 100), 'Took all the extra hours for overtime.', 'The first of them filled time that was paid anyway.'),
        err((over * wage * half) / 100, 'Took only the extra pay for overtime.', 'The whole overtime hour was paid because of the slow work.'),
        err(spare * wage, 'Took the hours that were paid in any case.', 'They cost nothing extra.'),
      ]),
    };
  },
  check: (q) => (grab(q, /took ([\d,]+) hours more/) - grab(q, /had ([\d,]+) paid/)) * (amounts(q)[0] ?? NaN) * (/twice/.test(q.prompt.text) ? 2 : 1.5),
});

const oldStock = figureTemplate({
  id: 'K29.waste-of-an-old-stock',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = rng.pick(GOODS);
    const std = rng.step(60, 180, 10);
    const bought = std + signOf(rng) * rng.step(5, 40, 5);
    const other = Math.round((std * rng.int(4, 16)) / 50) * 5;
    const per = rng.int(2, 5);
    const made = rng.step(200, 1000, 50);
    const extra = rng.step(40, 300, 10);
    if (other === bought || other === std) return null;
    return {
      text: `For an order of ${count(made)} ${g.goods} ${pickMaker(rng)} used up ${g.material} that was left from a product that is no longer made. The standard is ${per} kg for a ${g.one} at ${rupees(std)}. The old stock had been bought at ${rupees(bought)}, and it will not be bought again. Its only other use is in the repair shop, where each kilogram takes the place of another material at ${rupees(other)} a kg. The order took ${count(made * per + extra)} kg. What did the excess usage **really cost**?`,
      hints: ['What would the firm have done with the kilograms that were wasted?'],
      working: [
        { title: 'Excess', text: `${count(made * per + extra)} − ${count(made * per)} = ${count(extra)} kg` },
        { title: 'Lost with a kg', text: `the ${rupees(other)} that the repair shop would have saved` },
        { title: 'Cost', text: `${count(extra)} × ${rupees(other)} = ${rupees(extra * other)}` },
      ],
      explanation: `The purchase price is spent and does not come back. Each kilogram that was wasted would have saved ${rupees(other)} in the repair shop, so the excess cost ${rupees(extra * other)}, and not the ${rupees(extra * std)} of the usage variance.`,
      answer: extra * other,
      errors: anyKey(rng, [
        err(extra * std, 'Gave the usage variance of the books.', 'The firm will not buy this material again, so the standard price is not what it loses.'),
        err(extra * bought, 'Took the price that was once paid.', 'It is a sunk cost.'),
        err(extra * Math.abs(std - other), 'Took the difference between the standard price and the other use.', 'The standard price plays no part here. The whole saving in the repair shop is lost.'),
        err(extra * (std + other), 'Added the other use to the standard price.', 'The standard price is not lost here.'),
      ]),
    };
  },
  check: (q) => (grab(q, /order took ([\d,]+) kg/) - grab(q, /order of ([\d,]+) /) * grab(q, /standard is (\d+) kg/)) * (amounts(q)[2] ?? NaN),
});

// ---------------------------------------------------------------- the report as a whole (c6)

const SITUATIONS = {
  wait: 'All work waits for it',
  over: 'Lost hours are made up in overtime at double pay',
  hour: 'Has time to spare; workers are hired by the hour',
  month: 'Has time to spare; workers are paid by the month',
} as const;
type Situation = keyof typeof SITUATIONS;
const lossOf = (s: Situation, hours: number, wage: number, earns: number) => (s === 'wait' ? hours * (wage + earns) : s === 'over' ? 2 * hours * wage : s === 'hour' ? hours * wage : 0);

const whichDepartment = computedTextTemplate({
  id: 'K29.where-lost-hours-hurt-most',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng: Rng) {
    const names = rng.shuffle(['Cutting', 'Moulding', 'Painting', 'Fitting', 'Packing', 'Polishing']).slice(0, 4);
    const earns = rng.step(200, 700, 50);
    const kinds: { s: Situation; hours: number; wage: number }[] = [
      { s: 'wait', hours: rng.step(20, 60, 5), wage: rng.step(80, 120, 10) },
      { s: 'over', hours: rng.step(50, 100, 5), wage: rng.step(80, 160, 10) },
      { s: 'hour', hours: rng.step(90, 140, 5), wage: rng.step(110, 180, 10) },
      { s: 'month', hours: rng.step(150, 220, 10), wage: rng.step(60, 80, 10) },
    ];
    const rows = rng.shuffle(kinds).map((k, i) => ({ ...k, name: names[i]!, loss: lossOf(k.s, k.hours, k.wage, earns) }));
    const by = (s: Situation) => rows.find((r) => r.s === s)!;
    const ranked = [...rows].sort((a, b) => b.loss - a.loss);
    const best = ranked[0]!;
    if (best.loss < 1.15 * ranked[1]!.loss) return null;
    const most = [...rows].sort((a, b) => b.hours * b.wage - a.hours * a.wage)[0]!;
    if (most.s !== 'hour') return null;
    const wrong = {
      wait: err(by('wait').name, 'Took the lost sales for the largest loss without a look at the hours.', `There ${by('wait').hours} hours × (${rupees(by('wait').wage)} + ${rupees(earns)}) were lost, which is less.`),
      over: err(by('over').name, 'Took double pay for the largest loss without a look at the lost sales.', `Overtime cost ${rupees(by('over').loss)} there, which is less.`),
      hour: err(by('hour').name, 'Took the largest idle time variance of the books.', 'The books value every hour at its wage, whatever hangs on it.'),
      month: err(by('month').name, 'Took the largest number of hours.', 'These hours were paid in any case, and no sale was lost.'),
    };
    const others = (['hour', 'wait', 'over', 'month'] as const).filter((s) => s !== best.s);
    return {
      text: `Four departments of ${pickMaker(rng)} lost hours in ${pickMonth(rng)} through stops. An hour in the department for which all work waits earns a contribution of ${rupees(earns)}, after wages. There is money to cure the stops in **one** department. In which one did they cost the firm most?`,
      tables: [table(['Department', 'Hours lost', 'Wage an hour', 'Situation'], rows.map((r) => [r.name, String(r.hours), rupees(r.wage), SITUATIONS[r.s]]))],
      conventions: ['In every department the wages of the lost hours were paid. A stop is cured at the same cost everywhere. Where workers are hired by the hour, fewer hours would have been paid without the stops.'],
      hints: ['What would the firm have saved or earned without the stops, department by department?'],
      working: rows.map((r) => ({ title: r.name, text: r.s === 'month' ? 'paid in any case: nothing extra' : `${r.hours} × ${r.s === 'wait' ? `(${rupees(r.wage)} + ${rupees(earns)})` : r.s === 'over' ? `2 × ${rupees(r.wage)}` : rupees(r.wage)} = ${rupees(r.loss)}` })),
      explanation: `The stops in ${best.name} cost ${rupees(best.loss)}, more than anywhere else. The idle time variance of the books, hours × wage, would have pointed to ${most.name}.`,
      correct: best.name,
      errors: others.map((s, i) => (i === 0 ? { ...wrong[s], key: true as const } : wrong[s])),
    };
  },
  check: (q) => {
    const earns = amounts(q)[0] ?? NaN;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map(([name = '', , , text = '']) => ({ name, x: lossOf((Object.keys(SITUATIONS) as Situation[]).find((s) => SITUATIONS[s] === text)!, val(q, name), val(q, name, 2), earns) }));
    return rows.reduce((a, b) => (b.x > a.x ? b : a)).name;
  },
});

const whoseVolume = figureTemplate({
  id: 'K29.whose-volume-variance-is-it',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = rng.pick(MACHINES);
    const per = rng.pick([2, 3, 4, 5]);
    const contribution = per * rng.step(30, 120, 10);
    const wage = rng.step(60, 140, 10);
    const [works, sales] = [per * rng.int(10, 60), per * rng.int(5, 40)];
    const planned = rng.step(400, 1200, 50);
    if (works === sales) return null;
    const units = (works + sales) / per;
    const answer = (works / per) * contribution;
    return {
      text: `${pickMaker(rng)} had planned to make and sell ${count(planned)} units in ${pickMonth(rng)}, with all the hours of ${m}. It sold ${count(planned - units)}. ${m.charAt(0).toUpperCase()}${m.slice(1)} had stood still for ${works} hours after a breakdown that better care would have avoided, and for ${sales} hours because the sales office had sent the drawings of a customer too late. A unit takes ${per} hours, at a wage of ${rupees(wage)} an hour, and earns a contribution of ${rupees(contribution)}. How much of the adverse **sales volume variance** should be moved to the works?`,
      conventions: ['The volume variance is worked at contribution, after wages. The wages of the lost hours are shown apart, as idle time.'],
      hints: ['How many units went missing through the breakdown?'],
      working: [
        { title: 'Volume variance', text: `${count(units)} × ${rupees(contribution)} = ${rupees(units * contribution)} adverse` },
        { title: 'Units lost through the breakdown', text: `${works} ÷ ${per} = ${works / per}` },
        { title: 'To the works', text: `${works / per} × ${rupees(contribution)} = ${rupees(answer)}` },
        { title: 'To the sales office', text: `${sales / per} × ${rupees(contribution)} = ${rupees((sales / per) * contribution)}` },
      ],
      explanation: `${rupees(answer)} of the volume variance goes back to the breakdown. The report should show it there, and not a second time under sales. The works also answer for the wages of the ${works} idle hours.`,
      answer,
      errors: anyKey(rng, [
        err(units * contribution, 'Moved the whole variance.', 'A part of the lost hours goes back to late drawings.'),
        err((sales / per) * contribution, 'Moved the part of the sales office.', 'Late drawings are not a matter of the works.'),
        err(answer + works * wage, 'Added the wages of the idle hours.', 'The works answer for them too, but they are no part of the volume variance.'),
        err(works * wage, 'Gave the idle time variance.', 'It shows the wages, and not the lost sales.'),
        err(works * contribution, 'Took a unit for each hour.', `A unit takes ${per} hours.`),
      ]),
    };
  },
  check: (q) => (grab(q, /still for (\d+) hours/) / grab(q, /takes (\d+) hours/)) * (amounts(q)[1] ?? NaN),
});

export const figureTemplates: Template<McqQuestion>[] = [
  revision, wastedKilo, idleHours, afterRevision, ofManager, trueUsage, slowWork, overtime, dearCrew, spoiled, oldStock, whichDepartment, whoseVolume,
].map(twoMarks);
