/**
 * C37 figure templates: the yearly cost of a machine, keeping it one more year, ranges of three methods,
 * ways to expand and what they must earn, closing for a time, and choosing among several plans.
 * Paper 8 (C24) has the simple cases. Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { signedErrors, twoMarks } from './C22.shared';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, rupees, val } from './costing.shared';

const at = (xs: readonly number[], i: number) => xs[i] as number;
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);
const either = (yes: string, no: string) => (n: number) => `${n > 0 ? yes : no} by ${rupees(Math.abs(n))}`;
const PROFIT = either('Yearly profit rises', 'Yearly profit falls');
const turned = (why: string) => ({ mistake: 'Worked out the difference but turned its direction round.', why });

// ---------------------------------------------------------------- c2: replace

const yearlyCost = figureTemplate({
  id: 'C37.yearly-cost-of-a-machine',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([4, 5, 8, 10]);
    const fall = life * rng.step(6000, 30_000, 1000);
    const scrap = rng.step(10_000, 60_000, 5000);
    const price = fall + scrap;
    const pct = rng.pick([8, 10, 12, 15]);
    const running = rng.step(20_000, 90_000, 5000);
    const interest = (price * pct) / 100;
    const answer = fall / life + interest + running;
    if (!whole(interest)) return null;
    return {
      text: `${pickFirm(rng)} compares machines by their cost for a year. The table is for one of them. What does this machine cost for a year?`,
      tables: [table(['Particulars', 'Amount'], [
        ['Price', rupees(price)],
        ['Life', `${life} years`],
        ['Sale value at the end', rupees(scrap)],
        ['Running cost for a year', rupees(running)],
      ])],
      conventions: [`Depreciation is by equal amounts. Interest is ${pct}% a year on the full price.`],
      hints: ['Three costs: depreciation, interest and running cost.'],
      working: [
        { title: 'Depreciation', text: `(${rupees(price)} − ${rupees(scrap)}) ÷ ${life} = ${rupees(fall / life)}` },
        { title: 'Interest', text: `${pct}% of ${rupees(price)} = ${rupees(interest)}` },
        { title: 'Cost for a year', text: `${rupees(fall / life)} + ${rupees(interest)} + ${rupees(running)} = ${rupees(answer)}` },
      ],
      explanation: `The firm gives up ${rupees(fall)} of value over ${life} years, and its money is tied up as well. With running cost, a year costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(price / life + interest + running, 'Left out the sale value at the end.', `Only ${rupees(fall)} of the price is lost over the life.`, true),
        err(fall / life + running, 'Left out the interest.', 'The money in the machine could earn something elsewhere.'),
        err(interest + running, 'Left out the depreciation.', 'The machine loses value each year.'),
        err((price + scrap) / life + interest + running, 'Added the sale value to the price.', 'It comes back at the end, so it is taken off.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const price = val(q, 'Price');
    const pct = Number(/Interest is (\d+)%/.exec((q.conventions ?? []).join(' '))?.[1]);
    return (price - val(q, 'Sale value at the end')) / Number.parseInt(q.prompt.tables?.[0]?.rows[1]?.[1] ?? '', 10) + (price * pct) / 100 + val(q, 'Running cost for a year');
  },
});

const KEEP = either('Keeping it costs less', 'Keeping it costs more');
const oneMoreYear = computedTextTemplate({
  id: 'C37.keep-a-machine-one-more-year',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const now = rng.step(40_000, 120_000, 5000);
    const fall = rng.step(10_000, 35_000, 5000);
    const run = rng.step(50_000, 120_000, 5000);
    const repair = rng.step(8000, 30_000, 1000);
    const yearly = rng.step(80_000, 180_000, 5000);
    const book = now + rng.step(15_000, 60_000, 5000);
    const net = yearly - (run + repair + fall);
    if (Math.abs(net) < 3000) return null;
    const options = signedErrors(rng, net, [
      err(yearly - run - repair, 'Left out the fall in the sale value of the old machine.', `Waiting a year loses ${rupees(fall)} of it.`, true),
      err(yearly - run - fall, 'Left out the repair.', 'It is needed only if the machine is kept.'),
      err(yearly - run - repair - (book - now + fall), 'Used the book value.', 'What was paid in the past does not change with the choice.'),
      err(yearly - run - repair - now, 'Charged the whole sale value to one year.', `${rupees(now - fall)} can still be had a year later.`),
    ], KEEP, turned('Compare the cost of the old machine for the year with that of the new one.'));
    if (options === null) return null;
    return {
      text: `${pickFirm(rng)} may replace a machine now or one year later. The old machine stands in the books at ${rupees(book)}. It could be sold for ${rupees(now)} now and for ${rupees(now - fall)} a year later. If it is kept, it needs a repair of ${rupees(repair)}, and running it costs ${rupees(run)} for the year. A new machine would cost ${rupees(yearly)} for a year, with depreciation, interest and running cost. Which is right for the coming year?`,
      conventions: ['Both machines do the same work. Interest on the sale value of the old machine is left out.'],
      hints: ['What does the firm lose by selling the old machine a year later?'],
      working: [
        { title: 'Old machine', text: `${rupees(run)} + ${rupees(repair)} + (${rupees(now)} − ${rupees(now - fall)}) = ${rupees(run + repair + fall)}` },
        { title: 'New machine', text: rupees(yearly) },
        { title: 'Difference', text: `${rupees(Math.max(yearly, run + repair + fall))} − ${rupees(Math.min(yearly, run + repair + fall))} = ${rupees(Math.abs(net))}` },
      ],
      explanation: `${KEEP(net)}. The year with the old machine costs ${rupees(run + repair + fall)}, and with the new one ${rupees(yearly)}.`,
      correct: KEEP(net),
      errors: options,
    };
  },
  check: (q) => {
    const [, now = NaN, later = NaN, repair = NaN, run = NaN, yearly = NaN] = amounts(q);
    return KEEP(yearly - run - repair - now + later);
  },
});

const largerMachine = computedTextTemplate({
  id: 'C37.machine-that-also-makes-more',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const units = rng.step(4000, 12_000, 1000);
    const more = rng.step(1000, 4000, 500);
    const old = rng.step(80, 200, 5);
    const cut = rng.step(5, 20, 5);
    const each = rng.step(30, 70, 5);
    const price = old + each;
    const fixed = 10_000 * rng.int(8, 40);
    const net = units * cut + more * (each + cut) - fixed;
    if (Math.abs(net) < 5000) return null;
    const options = signedErrors(rng, net, [
      err(units * cut - fixed, 'Left out the extra units.', `They bring a contribution of ${rupees(each + cut)} each.`, true),
      err(more * (each + cut) - fixed, 'Left out the saving on the present units.', 'The new machine makes them more cheaply as well.'),
      err(units * cut + more * each - fixed, 'Took the old contribution for the extra units.', 'They are made at the new variable cost.'),
      err(units * cut + more * (each + cut), 'Left out the extra fixed cost.', 'It is paid every year.'),
    ], PROFIT, turned('Set the saving and the new contribution against the extra fixed cost.'));
    if (options === null) return null;
    return {
      text: `${pickFirm(rng)} makes and sells ${count(units)} units a year at ${rupees(price)}, with a variable cost of ${rupees(old)}. It cannot make more. A new machine would cut the variable cost to ${rupees(old - cut)}, and ${count(more)} more units a year could be made and sold at the same price. The new machine would add ${rupees(fixed)} a year to fixed cost, for its own depreciation and interest. The old machine could not be sold for anything. What is the effect of the new machine?`,
      hints: ['There are two gains: one on the present units, and one on the extra units.'],
      working: [
        { title: 'Saving on present units', text: `${count(units)} × ${rupees(cut)} = ${rupees(units * cut)}` },
        { title: 'Contribution of extra units', text: `${count(more)} × (${rupees(price)} − ${rupees(old - cut)}) = ${rupees(more * (each + cut))}` },
        { title: 'Net effect', text: `${rupees(units * cut + more * (each + cut))} against ${rupees(fixed)}: ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${PROFIT(net)}. The two gains come to ${rupees(units * cut + more * (each + cut))}, and the extra fixed cost to ${rupees(fixed)}.`,
      correct: PROFIT(net),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, old = NaN, now = NaN, fixed = NaN] = amounts(q);
    const [units, more] = [grab(q, /sells ([\d,]+) units/), grab(q, /and ([\d,]+) more units/)];
    return PROFIT((units + more) * (price - now) - units * (price - old) - fixed);
  },
});

// ---------------------------------------------------------------- c3: three methods

const NEVER = 'At no output';
const span = (lo: number, hi: number) => `From ${count(lo)} to ${count(hi)} units`;
const middleMethod = computedTextTemplate({
  id: 'C37.range-of-the-middle-method',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [d1, d2] = [rng.step(10, 50, 5), rng.step(10, 50, 5)];
    const [low, high] = [rng.step(500, 6000, 500), rng.step(500, 6000, 500)];
    const [f1, v3] = [10_000 * rng.int(2, 9), rng.step(30, 90, 5)];
    const [f2, f3] = [f1 + low * d1, f1 + low * d1 + high * d2];
    const outer = (f3 - f1) / (d1 + d2);
    if (Math.abs(low - high) < 1000 || !whole(outer) || outer % 10 !== 0) return null;
    if (low > high && rng.next() < 0.4) return null;
    const correct = low < high ? span(low, high) : NEVER;
    const [a, b] = [Math.min(low, high), Math.max(low, high)];
    const why = `B and A cost the same at ${count(low)} units, and B and C at ${count(high)}.`;
    return {
      text: `${pickFirm(rng)} can make a product by any of three methods. For which yearly outputs is Method B the cheapest of the three?`,
      tables: [table(['Particulars', 'A', 'B', 'C'], [
        ['Fixed cost for a year', rupees(f1), rupees(f2), rupees(f3)],
        ['Variable cost per unit', rupees(v3 + d1 + d2), rupees(v3 + d2), rupees(v3)],
      ])],
      hints: ['Compare B with A, and then B with C.'],
      working: [
        { title: 'B against A', text: `(${rupees(f2)} − ${rupees(f1)}) ÷ ${rupees(d1)} = ${count(low)}. B is cheaper above this` },
        { title: 'B against C', text: `(${rupees(f3)} − ${rupees(f2)}) ÷ ${rupees(d2)} = ${count(high)}. B is cheaper below this` },
      ],
      explanation: low < high ? `${why} Between the two, B beats both.` : `${why} B would have to be above the first and below the second at once, so either A or C is always cheaper.`,
      correct,
      errors: [
        low < high
          ? err(NEVER, 'Took it that the middle method can never win.', why, true)
          : err(span(a, b), 'Joined the two points into a range without testing it.', `Between them, B costs more than A and more than C.`, true),
        err(span(Math.min(low, outer), Math.max(low, outer)), 'Used the point where A and C cost the same.', `That point, ${count(outer)} units, says nothing about B.`),
        err(span(Math.min(high, outer), Math.max(high, outer)), 'Compared A with C in place of B with A.', `That point, ${count(outer)} units, says nothing about B.`),
      ],
    };
  },
  check: (q) => {
    const [f, v] = ['Fixed cost for a year', 'Variable cost per unit'].map((l) => [1, 2, 3].map((c) => val(q, l, c))) as [number[], number[]];
    const low = (at(f, 1) - at(f, 0)) / (at(v, 0) - at(v, 1));
    const high = (at(f, 2) - at(f, 1)) / (at(v, 1) - at(v, 2));
    return low < high ? span(low, high) : NEVER;
  },
});

// ---------------------------------------------------------------- c4: ways to expand

const fromOutside = figureTemplate({
  id: 'C37.gain-from-subcontracted-units',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const units = rng.step(1000, 5000, 500);
    const own = rng.step(80, 200, 10);
    const sub = own + rng.step(10, 50, 5);
    const selling = rng.step(5, 25, 5);
    const each = rng.step(15, 60, 5);
    const price = sub + selling + each;
    const fixed = 1000 * rng.int(5, 20);
    const answer = units * each - fixed;
    if (answer < 5000) return null;
    return {
      text: `${pickFirm(rng)} works at full capacity and makes its product at a variable cost of ${rupees(own)}. Customers want ${count(units)} more units a year at ${rupees(price)} each. A subcontractor would make them for ${rupees(sub)} each. Selling them would cost ${rupees(selling)} a unit, and fixed selling cost would rise by ${rupees(fixed)} a year. By how much would yearly profit rise?`,
      hints: ['What does each extra unit cost the firm? It does not make these units itself.'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(price)} − ${rupees(sub)} − ${rupees(selling)} = ${rupees(each)}` },
        { title: 'For all the units', text: `${count(units)} × ${rupees(each)} = ${rupees(units * each)}` },
        { title: 'Rise in profit', text: `${rupees(units * each)} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The subcontractor costs more than making, but the plant is full. The extra units still leave ${rupees(each)} each.`,
      answer,
      errors: [
        err(units * (price - own - selling) - fixed, 'Used the firm’s own variable cost.', 'The plant is full, so the extra units are bought from the subcontractor.', true),
        err(units * each, 'Left out the extra fixed selling cost.', 'It arises only because of the extra units.'),
        err(units * (price - sub) - fixed, 'Left out the selling cost per unit.', 'Bought units have to be sold as well.'),
        err(units * (sub - own), 'Compared the subcontractor with making.', 'These units cannot be made, so that is not the choice.'),
      ],
    };
  },
  check: (q) => {
    const [, price = NaN, sub = NaN, selling = NaN, fixed = NaN] = amounts(q);
    return grab(q, /want ([\d,]+) more/) * (price - sub - selling) - fixed;
  },
});

const ownPlant = figureTemplate({
  id: 'C37.units-at-which-own-plant-pays',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const price = life * rng.step(10_000, 40_000, 5000);
    const pct = rng.pick([10, 12, 15]);
    const wages = rng.step(20_000, 90_000, 5000);
    const own = rng.step(60, 180, 10);
    const gap = rng.pick([10, 15, 20, 25, 30, 40, 50]);
    const interest = (price * pct) / 100;
    const fixed = price / life + interest + wages;
    const answer = fixed / gap;
    if (!whole(answer, interest) || answer % 10 !== 0) return null;
    return {
      text: `${pickFirm(rng)} needs more units than it can make. A subcontractor asks ${rupees(own + gap)} a unit. The firm could buy a machine for ${rupees(price)} and make the units itself at a variable cost of ${rupees(own)}. The machine lasts ${life} years, with no value at the end, and needs a supervisor at ${rupees(wages)} a year. At how many extra units a year do the two ways cost the same?`,
      conventions: [`Depreciation is by equal amounts. Interest is ${pct}% a year on the full price.`],
      hints: ['Find the fixed cost of the machine for a year, and the saving on each unit.'],
      working: [
        { title: 'Fixed cost for a year', text: `${rupees(price / life)} + ${rupees(interest)} + ${rupees(wages)} = ${rupees(fixed)}` },
        { title: 'Saved on each unit', text: `${rupees(own + gap)} − ${rupees(own)} = ${rupees(gap)}` },
        { title: 'Units', text: `${rupees(fixed)} ÷ ${rupees(gap)} = ${count(answer)}` },
      ],
      explanation: `Above ${count(answer)} units a year the firm’s own machine is cheaper. Below that, the subcontractor is.`,
      answer,
      errors: [
        err((fixed - interest) / gap, 'Left out the interest.', 'Money put into the machine has a cost.', true),
        err((fixed - wages) / gap, 'Left out the supervisor.', 'The supervisor is needed only for the machine.'),
        err((price + interest + wages) / gap, 'Charged the whole price to one year.', `The machine lasts ${life} years.`),
        err(fixed / (own + gap), 'Divided by the subcontractor’s price.', 'The firm saves only the gap between the two costs.'),
        err(price / gap, 'Divided the price of the machine by the saving.', 'Compare the costs of one year.'),
      ],
    };
  },
  check: (q) => {
    const [sub = NaN, price = NaN, own = NaN, wages = NaN] = amounts(q);
    const pct = Number(/Interest is (\d+)%/.exec((q.conventions ?? []).join(' '))?.[1]);
    return (price / grab(q, /lasts (\d+) years/) + (price * pct) / 100 + wages) / (sub - own);
  },
});

const WAY = either('The second shift is cheaper', 'The new machine is cheaper');
const shiftOrMachine = computedTextTemplate({
  id: 'C37.second-shift-or-new-machine',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const units = rng.step(3000, 12_000, 1000);
    const wage = rng.step(20, 60, 10);
    const pct = rng.pick([10, 20, 25, 30, 50]);
    const lights = 1000 * rng.int(10, 50);
    const life = rng.pick([5, 8, 10]);
    const price = life * rng.step(15_000, 90_000, 1000);
    const rate = rng.pick([10, 12, 15]);
    const extra = (wage * pct) / 100;
    const interest = (price * rate) / 100;
    const shift = units * extra + lights;
    const machine = price / life + interest;
    const net = machine - shift;
    if (!whole(extra, interest) || Math.abs(net) < 3000) return null;
    const options = signedErrors(rng, net, [
      err(price / life - shift, 'Left out the interest on the machine.', 'The money tied up in it has a cost.', true),
      err(machine - units * (wage + extra) - lights, 'Charged the whole wage to the second shift.', 'The normal wage is paid in both plans. Only the extra differs.'),
      err(machine - units * extra, 'Left out the supervision and lighting.', 'They arise only with the second shift.'),
      err(price - shift, 'Charged the whole price of the machine to one year.', `It lasts ${life} years.`),
    ], WAY, turned('Compare the extra cost of each plan for a year.'));
    if (options === null) return null;
    return {
      text: `${pickFirm(rng)} needs ${count(units)} more units a year. A second shift would raise the wage of ${rupees(wage)} a unit by ${pct}% for these units and cost ${rupees(lights)} a year for supervision and lighting. Or a new machine at ${rupees(price)} could make them in the day shift. It would last ${life} years, with no value at the end. Which plan is cheaper for a year?`,
      conventions: [`Depreciation is by equal amounts. Interest is ${rate}% a year on the full price.`, 'All other costs are the same in both plans.'],
      hints: ['Leave out what is the same in both plans.'],
      working: [
        { title: 'Second shift', text: `${count(units)} × ${rupees(extra)} + ${rupees(lights)} = ${rupees(shift)}` },
        { title: 'New machine', text: `${rupees(price / life)} + ${rupees(interest)} = ${rupees(machine)}` },
        { title: 'Difference', text: `${rupees(Math.max(shift, machine))} − ${rupees(Math.min(shift, machine))} = ${rupees(Math.abs(net))}` },
      ],
      explanation: `${WAY(net)}. Only the extra wage, supervision, depreciation and interest differ between the plans.`,
      correct: WAY(net),
      errors: options,
    };
  },
  check: (q) => {
    const [wage = NaN, lights = NaN, price = NaN] = amounts(q);
    const rate = Number(/Interest is (\d+)%/.exec((q.conventions ?? []).join(' '))?.[1]);
    const pct = grab(q, /a unit by (\d+)%/);
    return WAY(price / grab(q, /last (\d+) years/) + (price * rate) / 100 - (grab(q, /needs ([\d,]+) more/) * wage * pct) / 100 - lights);
  },
});

// ---------------------------------------------------------------- c5: what an expansion must earn

const salesNeeded = figureTemplate({
  id: 'C37.extra-sales-an-expansion-needs',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const ratio = rng.pick([20, 25, 30, 40, 50]);
    const fixed = 1000 * rng.int(40, 200);
    const invest = 100_000 * rng.int(2, 10);
    const pct = rng.pick([10, 12, 15, 20]);
    const wanted = (invest * pct) / 100;
    const answer = ((fixed + wanted) * 100) / ratio;
    if (!whole(answer) || fixed === wanted) return null;
    return {
      text: `${pickFirm(rng)} plans to put ${rupees(invest)} into a larger plant. Fixed cost would rise by ${rupees(fixed)} a year, and variable cost would stay at ${100 - ratio}% of sales. The owner wants the plant to earn ${pct}% a year on the money put in. What extra sales a year are needed?`,
      conventions: ['The rise in fixed cost has depreciation in it, but no interest or profit on the money put in.'],
      hints: ['The extra contribution must cover two things.'],
      working: [
        { title: 'Profit wanted', text: `${pct}% of ${rupees(invest)} = ${rupees(wanted)}` },
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${rupees(wanted)} = ${rupees(fixed + wanted)}` },
        { title: 'Extra sales', text: `${rupees(fixed + wanted)} ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `Each rupee of sales leaves ${ratio} paise. So ${rupees(answer)} of extra sales cover the new fixed cost and the profit wanted.`,
      answer,
      errors: [
        err((fixed * 100) / ratio, 'Left out the profit wanted.', 'At these sales the plant would only cover its own fixed cost.', true),
        err(((fixed + wanted) * 100) / (100 - ratio), 'Divided by the share of variable cost.', `Contribution is ${ratio}% of sales.`),
        err((wanted * 100) / ratio, 'Left out the extra fixed cost.', 'It has to be covered before there is a profit.'),
        err(fixed + wanted, 'Gave the contribution needed.', `Only ${ratio}% of sales is contribution.`),
        err(((fixed + invest) * 100) / ratio, 'Asked for the whole investment back in a year.', `The owner wants ${pct}% on it.`),
      ],
    };
  },
  check: (q) => {
    const [invest = NaN, fixed = NaN] = amounts(q);
    const [variable = NaN, pct = NaN] = percents(q);
    return (fixed + (invest * pct) / 100) / (1 - variable / 100);
  },
});

const samePro = figureTemplate({
  id: 'C37.units-to-keep-the-same-profit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const units = rng.step(5000, 15_000, 1000);
    const variable = rng.step(60, 180, 10);
    const each = rng.step(30, 80, 5);
    const cut = rng.pick([5, 10, 15]);
    const more = 1000 * rng.int(20, 120);
    const answer = (units * each + more) / (each - cut);
    if (!whole(answer) || each - cut < 15) return null;
    const fixed = 10_000 * Math.max(2, Math.round((units * each * 0.6) / 10_000));
    const profit = units * each - fixed;
    return {
      text: `${pickFirm(rng)} sells ${count(units)} units a year at ${rupees(variable + each)}. Variable cost is ${rupees(variable)} a unit, and fixed cost is ${rupees(fixed)}. It plans a larger plant that adds ${rupees(more)} a year to fixed cost. To sell more, it would cut the price of every unit by ${rupees(cut)}. How many units a year must it sell to earn the same profit as now?`,
      hints: ['Find the present profit first.', 'The new contribution per unit is lower.'],
      working: [
        { title: 'Present profit', text: `${count(units)} × ${rupees(each)} − ${rupees(fixed)} = ${rupees(profit)}` },
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${rupees(more)} + ${rupees(profit)} = ${rupees(units * each + more)}` },
        { title: 'Units', text: `${rupees(units * each + more)} ÷ (${rupees(each)} − ${rupees(cut)}) = ${count(answer)}` },
      ],
      explanation: `The firm must sell ${count(answer - units)} more units only to stand where it stands now. The plan pays if sales go beyond ${count(answer)}.`,
      answer,
      errors: [
        err((units * each + more) / each, 'Used the old contribution per unit.', `The price is ${rupees(cut)} lower on every unit.`, true),
        err((units * each) / (each - cut), 'Left out the extra fixed cost.', `The plant adds ${rupees(more)} a year.`),
        err(units + more / (each - cut), 'Forgot that the present units also lose on price.', 'The price cut applies to all the units.'),
        err((units * each + more + fixed) / (each - cut), 'Added the present fixed cost to the present contribution.', 'That contribution covers the present fixed cost already.'),
        err((units * each + more + profit) / (each - cut), 'Added the present profit to the present contribution.', 'The profit is a part of that contribution already.'),
        err((fixed + more) / (each - cut), 'Found the new break-even point.', 'The present profit has to be earned as well.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, , more = NaN, cut = NaN] = amounts(q);
    return (grab(q, /sells ([\d,]+) units/) * (price - variable) + more) / (price - cut - variable);
  },
});

// ---------------------------------------------------------------- c6: several plans, and what if

const VANS = ['One van', 'Two vans', 'Three vans', 'Four vans'] as const;
const bestPlan = computedTextTemplate({
  id: 'C37.best-of-four-plans',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const each = rng.step(20, 60, 5);
    const first = rng.step(2000, 5000, 100);
    const drop = rng.step(300, 900, 100);
    const units = [0, 1, 2, 3].map((k) => [0, 1, 2, 3].slice(0, k + 1).reduce((s, i) => s + first - i * drop, 0));
    const van = 5000 * rng.int(6, 30);
    const gains = units.map((u, k) => u * each - van * (k + 1));
    const top = gains.indexOf(Math.max(...gains));
    if (first - 3 * drop < 100 || new Set(gains).size < 4 || at(gains, top) <= 0 || (top === 0 && rng.next() < 0.5) || (top === 3 && rng.next() < 0.6)) return null;
    const why = `The gains are ${gains.map((g) => (g < 0 ? `a loss of ${rupees(-g)}` : rupees(g))).join(', ')}.`;
    const key = top === 3 ? 0 : 3;
    return {
      text: `${pickFirm(rng)} thinks of delivering to shops with vans of its own. More vans bring more sales, but each further van adds less. Each unit contributes ${rupees(each)} before the cost of vans, and a van costs ${rupees(van)} a year. How many vans earn the most?`,
      tables: [table(['Plan', 'Extra units sold in a year'], VANS.map((v, i) => [v, count(at(units, i))]))],
      hints: ['Work out the extra contribution less the cost of the vans for each plan.'],
      working: VANS.map((v, i) => ({ title: v, text: `${count(at(units, i))} × ${rupees(each)} − ${rupees(van * (i + 1))} = ${at(gains, i) < 0 ? '−' : ''}${rupees(Math.abs(at(gains, i)))}` })),
      explanation: `${VANS[top]}. ${why}`,
      correct: VANS[top] as string,
      errors: VANS.flatMap((v, i) => (i === top ? [] : [err(v as string, i === 3 ? 'Chose the plan with the highest sales.' : i === 0 ? 'Chose the plan with the lowest cost.' : 'Did not compare all four plans.', why, i === key ? true : undefined)])),
    };
  },
  check: (q) => {
    const [each = NaN, van = NaN] = amounts(q);
    const gains = VANS.map((v, i) => val(q, v) * each - van * (i + 1));
    return VANS[gains.indexOf(Math.max(...gains))] as string;
  },
});

const halfOnly = computedTextTemplate({
  id: 'C37.if-only-half-the-sales-come',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const units = rng.step(5000, 15_000, 1000);
    const more = rng.step(2000, 10_000, 1000);
    const variable = rng.step(60, 180, 10);
    const each = rng.step(30, 80, 5);
    const cut = rng.pick([2, 3, 4, 5]);
    const fixed = 1000 * rng.int(20, 150);
    const net = (k: number) => k * (each - cut) - units * cut - fixed;
    const half = net(more / 2);
    if (net(more) <= 0 || Math.abs(half) < 5000) return null;
    const options = signedErrors(rng, half, [
      err(net(more), 'Used all the extra sales that were hoped for.', 'The question asks what happens if only half of them come.', true),
      err(net(more) / 2, 'Halved the gain of the full plan.', 'The price cut and the fixed cost stay, however few units come.'),
      err((more / 2) * (each - cut) - fixed, 'Left out the price cut on the present units.', 'All the units are sold at the lower price.'),
      err((more / 2) * (each - cut) - units * cut, 'Left out the extra fixed cost.', 'It is paid whether or not the sales come.'),
    ], PROFIT, turned('Set the contribution of the extra units against the price cut and the fixed cost.'));
    if (options === null) return null;
    return {
      text: `${pickFirm(rng)} sells ${count(units)} units a year at ${rupees(variable + each)}, with a variable cost of ${rupees(variable)}. It plans to expand and to cut the price of all units by ${rupees(cut)}. It hopes to sell ${count(more)} more units. Fixed cost would rise by ${rupees(fixed)} a year. Rivals may cut their prices too. What is the effect, against the present, if only half of the extra units are sold?`,
      hints: ['Which parts of the plan do not shrink when sales are half of what was hoped?'],
      working: [
        { title: 'Extra units', text: `${count(more / 2)} × (${rupees(each)} − ${rupees(cut)}) = ${rupees((more / 2) * (each - cut))}` },
        { title: 'Price cut on present units', text: `${count(units)} × ${rupees(cut)} = ${rupees(units * cut)}` },
        { title: 'Net effect', text: `${rupees((more / 2) * (each - cut))} against ${rupees(units * cut)} + ${rupees(fixed)}: ${rupees(Math.abs(half))}, a ${half > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${PROFIT(half)}. With all the extra sales, profit would rise by ${rupees(net(more))}. ${half > 0 ? 'The plan pays even at half the sales.' : `The plan pays only if at least ${count(Math.floor((units * cut + fixed) / (each - cut)) + 1)} of the ${count(more)} extra units are sold.`}`,
      correct: PROFIT(half),
      errors: options,
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, cut = NaN, fixed = NaN] = amounts(q);
    const [units, more] = [grab(q, /sells ([\d,]+) units/), grab(q, /sell ([\d,]+) more/)];
    return PROFIT((units + more / 2) * (price - cut - variable) - units * (price - variable) - fixed);
  },
});

// ---------------------------------------------------------------- c7: closing for a time

const closedCost = figureTemplate({
  id: 'C37.cost-of-a-closed-factory',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const months = rng.int(3, 9);
    const goes = 1000 * rng.int(10, 60);
    const fixed = goes + 1000 * rng.int(15, 80);
    const [pay, open] = [1000 * rng.int(10, 70), 1000 * rng.int(10, 60)];
    if (pay === open) return null;
    const answer = months * goes + pay + open;
    return {
      text: `${pickFirm(rng)} thinks of closing its factory for ${months} months. Fixed cost is now ${rupees(fixed)} a month, and ${rupees(goes)} a month of it would go on. Workers would get ${rupees(pay)} when the factory closes, and it would cost ${rupees(open)} to clean the machines and open again. What would the closure cost in all?`,
      conventions: ['There are no sales while the factory is closed.'],
      hints: ['Some costs are paid each month and others only once.'],
      working: [
        { title: 'Monthly costs that go on', text: `${months} × ${rupees(goes)} = ${rupees(months * goes)}` },
        { title: 'Paid once', text: `${rupees(pay)} + ${rupees(open)} = ${rupees(pay + open)}` },
        { title: 'In all', text: rupees(answer) },
      ],
      explanation: `A closed factory still costs ${rupees(answer)}. Working on is better if it would lose less than this over the ${months} months.`,
      answer,
      errors: [
        err(months * goes, 'Left out the costs that are paid once.', 'They arise only because the factory closes.', true),
        err(months * fixed + pay + open, 'Took the whole fixed cost.', `Only ${rupees(goes)} a month goes on.`),
        err(months * (fixed - goes) + pay + open, 'Took the fixed cost that stops.', 'That part is saved by closing.'),
        err(months * goes + pay, 'Left out the cost of opening again.', 'The factory is to open after the closure.'),
        err(months * (goes + pay + open), 'Charged the one-time costs every month.', 'They are paid once.'),
      ],
    };
  },
  check: (q) => {
    const [, goes = NaN, pay = NaN, open = NaN] = amounts(q);
    return grab(q, /for (\d+) months/) * goes + pay + open;
  },
});

const salesToWorkOn = figureTemplate({
  id: 'C37.monthly-sales-below-which-closing-pays',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const months = rng.pick([3, 4, 5, 6, 8]);
    const each = rng.step(10, 40, 5);
    const answer = rng.step(600, 3000, 100);
    const once = months * 1000 * rng.int(4, 20);
    const saved = answer * each + once / months;
    const goes = 1000 * rng.int(10, 40);
    const variable = rng.step(60, 160, 10);
    if (goes === once / months) return null;
    return {
      text: `${pickFirm(rng)} expects a slump of ${months} months. Its product will sell at only ${rupees(variable + each)}, with a variable cost of ${rupees(variable)}. Fixed cost is ${rupees(saved + goes)} a month, of which ${rupees(goes)} a month would go on if the works were closed. Closing and opening again would cost ${rupees(once)} in all. Below how many units a month would it be cheaper to close for the slump?`,
      hints: ['Spread the cost of closing and opening over the months of the slump.'],
      working: [
        { title: 'Fixed cost saved in a month', text: `${rupees(saved + goes)} − ${rupees(goes)} = ${rupees(saved)}` },
        { title: 'Cost of closing and opening, for a month', text: `${rupees(once)} ÷ ${months} = ${rupees(once / months)}` },
        { title: 'Units', text: `(${rupees(saved)} − ${rupees(once / months)}) ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `Closing saves a net ${rupees(answer * each)} a month. ${count(answer)} units bring the same sum as contribution, so the firm should work on if it can sell more than that.`,
      answer,
      errors: [
        err(saved / each, 'Left out the cost of closing and opening again.', `It takes ${rupees(once / months)} a month off the saving.`, true),
        err((saved + once / months) / each, 'Added the cost of closing to the saving.', 'It makes closing less attractive, so it is taken off.'),
        err((saved + goes - once / months) / each, 'Took the whole fixed cost as saved.', `${rupees(goes)} a month goes on.`),
        err((saved * months - once) / each, 'Gave the units for the whole slump.', 'The question asks for a month.'),
        err(Math.round((saved - once / months) / (variable + each)), 'Divided by the selling price.', `Each unit leaves only ${rupees(each)} after its variable cost.`),
        err(Math.round(once / months / each), 'Covered only the cost of closing and opening.', 'The fixed cost that closing saves has to be set against it.'),
        err((saved - once) / each, 'Charged the whole cost of closing to one month.', `It covers ${months} months.`),
      ].filter((e) => e.value > 0 && e.value !== answer),
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, goes = NaN, once = NaN] = amounts(q);
    return (fixed - goes - once / grab(q, /slump of (\d+) months/)) / (price - variable);
  },
});

const smallestLoss = figureTemplate({
  id: 'C37.smallest-loss-of-three-choices',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const variable = rng.step(60, 160, 10);
    const half = rng.step(2000, 6000, 500);
    const [low, good] = [rng.step(5, 25, 5), rng.step(15, 50, 5)];
    const fixed = 10_000 * rng.int(15, 50);
    const halfSaved = 5000 * rng.int(2, 10);
    const closed = 10_000 * rng.int(5, 30);
    const losses = [fixed - 2 * half * low, fixed - halfSaved - half * good, closed];
    if (Math.min(...losses) < 10_000 || new Set(losses).size < 3 || good <= low || closed >= fixed) return null;
    // A smaller figure is needed among the slips, or the lowest option would nearly always be right.
    const mixed = fixed - 2 * half * good;
    const lower = mixed > 0 && mixed < Math.min(...losses) && rng.next() < 0.5;
    if (mixed <= 0 && rng.next() < 0.6) return null;
    const answer = Math.min(...losses);
    const top = losses.indexOf(answer);
    // Each of the three choices should come up often enough.
    if (top !== 0 && rng.next() < 0.5) return null;
    const names = ['Chose to work at full capacity.', 'Chose to work at half capacity.', 'Chose to close.'];
    const rest = [0, 1, 2].filter((i) => i !== top).sort((a, b) => at(losses, a) - at(losses, b)) as [number, number];
    const why = `The three losses are ${losses.map(rupees).join(', ')}. Take the lowest.`;
    return {
      text: `Trade is poor for the next season, and ${pickFirm(rng)} has three choices. The variable cost is ${rupees(variable)} a unit. What is the smallest loss it can make in the season?`,
      tables: [table(['Particulars', 'Work at full capacity', 'Work at half capacity', 'Close'], [
        ['Units sold', count(2 * half), count(half), 'None'],
        ['Selling price', rupees(variable + low), rupees(variable + good), 'None'],
        ['Fixed cost for the season', rupees(fixed), rupees(fixed - halfSaved), rupees(closed)],
      ])],
      conventions: ['The fixed cost shown for closing has all costs of closing and opening again in it.'],
      hints: ['Find the contribution of each choice and take it from the fixed cost.'],
      working: [
        { title: 'Full capacity', text: `${rupees(fixed)} − ${count(2 * half)} × ${rupees(low)} = ${rupees(at(losses, 0))}` },
        { title: 'Half capacity', text: `${rupees(fixed - halfSaved)} − ${count(half)} × ${rupees(good)} = ${rupees(at(losses, 1))}` },
        { title: 'Close', text: rupees(closed) },
      ],
      explanation: `${['Working at full capacity', 'Working at half capacity', 'Closing'][top]} loses the least, ${rupees(answer)}.`,
      answer,
      errors: [
        err(at(losses, rest[0]), names[rest[0]] as string, why, lower ? undefined : true),
        err(at(losses, rest[1]), names[rest[1]] as string, why),
        err(fixed - halfSaved, 'Gave the fixed cost of working at half capacity.', 'The units sold bring a contribution towards it.'),
        err(mixed, 'Took the higher price for all the units.', 'The full output can be sold only at the lower price.', lower ? true : undefined),
        err(fixed - halfSaved - 2 * half * low, 'Took the fixed cost of half capacity for the full output.', 'Working at full capacity brings the full fixed cost.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const v = amounts(q)[0] ?? NaN;
    const loss = (c: number) => val(q, 'Fixed cost for the season', c) - val(q, 'Units sold', c) * (val(q, 'Selling price', c) - v);
    return Math.min(loss(1), loss(2), val(q, 'Fixed cost for the season', 3));
  },
});

// ---------------------------------------------------------------- c1: everything that changes

const closeBranch = computedTextTemplate({
  id: 'C37.closing-a-branch-that-helps-another',
  conceptId: 'c1',
  difficulty: 'complex',
  build(rng) {
    const own = 5000 * rng.int(20, 60);
    const saved = 5000 * rng.int(10, 60);
    const shared = 5000 * rng.int(4, 20);
    const rent = 5000 * rng.int(4, 16);
    const other = 50_000 * rng.int(10, 24);
    const pct = rng.pick([4, 5, 6, 8, 10]);
    const lost = (other * pct) / 100;
    const net = saved + rent - own - lost;
    if (!whole(lost) || Math.abs(net) < 5000 || own >= saved + shared) return null;
    const options = signedErrors(rng, net, [
      err(saved + rent - own, 'Left out the loss of the main shop.', 'Some of its customers come because of the branch.', true),
      err(saved + shared + rent - own - lost, 'Counted the share of head office cost as saved.', 'The head office costs the same without the branch.'),
      err(saved - own - lost, 'Left out the rent.', 'The building can be let only if the branch is closed.'),
      err(saved + rent + lost - own, 'Added the loss of the main shop as a gain.', 'It is contribution given up.'),
    ], PROFIT, turned('Set what is saved and earned against what is given up.'));
    if (options === null) return null;
    return {
      text: `${pickFirm(rng)} may close a branch that shows a loss. The branch brings a contribution of ${rupees(own)} a year. Its own fixed cost of ${rupees(saved)} would stop. It is also charged ${rupees(shared)} of head office cost, which would go on. The building could be let for ${rupees(rent)} a year. The main shop, with a contribution of ${rupees(other)}, would lose ${pct}% of it. What is the effect of closing the branch?`,
      hints: ['List what stops, what starts and what goes on.'],
      working: [
        { title: 'Saved and earned', text: `${rupees(saved)} + ${rupees(rent)} = ${rupees(saved + rent)}` },
        { title: 'Given up', text: `${rupees(own)} + ${pct}% of ${rupees(other)} = ${rupees(own + lost)}` },
        { title: 'Net effect', text: `${rupees(Math.max(saved + rent, own + lost))} − ${rupees(Math.min(saved + rent, own + lost))} = ${rupees(Math.abs(net))}, a ${net > 0 ? 'gain' : 'loss'}` },
      ],
      explanation: `${PROFIT(net)}. The head office cost of ${rupees(shared)} is the same either way and has no place in the choice.`,
      correct: PROFIT(net),
      errors: options,
    };
  },
  check: (q) => {
    const [own = NaN, saved = NaN, , rent = NaN, other = NaN] = amounts(q);
    return PROFIT(saved + rent - own - (other * (percents(q)[0] ?? NaN)) / 100);
  },
});

export const figureTemplates: Template[] = [
  ...[yearlyCost, oneMoreYear, largerMachine, middleMethod, fromOutside, ownPlant, shiftOrMachine, salesNeeded, samePro, bestPlan, halfOnly, closedCost, salesToWorkOn, smallestLoss, closeBranch].map((t) => twoMarks(t)),
];
