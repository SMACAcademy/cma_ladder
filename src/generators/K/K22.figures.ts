/**
 * K22 figure templates: a budget built from drivers, posts and overtime, flexing an activity budget, customers ranked, what a charge,
 * a discount or a farewell brings, and who answers for a cost.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, cell, computedTextTemplate, count, err, figureTemplate, grab, percents, readNumber, rupees, sum, val } from '../C/costing.shared';
import { at, changeErrors, dec, keyed, pct, pickFirm, retry, riseFall, signedTemplate, twoMarks } from './K22.shared';

const YEAR = 'People are employed for the whole year only.';

// ---------------------------------------------------------------- a budget from drivers (c1)

const fromPlan = figureTemplate({
  id: 'K22.set-up-budget-from-the-sales-plan',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const lots = [rng.pick([400, 500, 600, 800]), rng.pick([200, 250, 300]), rng.pick([20, 40, 50])];
    const runs = [rng.int(10, 30), rng.int(10, 30), rng.int(10, 40)];
    const plan = lots.map((x, i) => x * at(runs, i));
    const stock = at(lots, 0) * rng.int(1, 4);
    const [each, team] = [rng.step(400, 1600, 100), rng.step(120_000, 480_000, 20_000)];
    const sets = sum(runs);
    const answer = team + sets * each;
    const sales = [at(plan, 0) - stock, at(plan, 1), at(plan, 2)];
    if (at(sales, 0) <= 0) return null;
    return {
      text: `${pickFirm(rng)} plans the cost of setting up for next year. The stock of Product A is to grow by ${count(stock)} units, and the other stocks stay as they are. Each set-up uses up ${rupees(each)} of materials. The set-up team costs ${rupees(team)} a year and has room for all the set-ups that are planned. What is the **budget for setting up**?`,
      tables: [table(['Product', 'Planned sales (units)', 'Units in a lot'], ['A', 'B', 'C'].map((p, i) => [p, count(at(sales, i)), count(at(lots, i))]))],
      hints: ['How many units have to be made, and in how many lots?', 'Which part of the cost follows the lots?'],
      working: [
        { title: 'Units to make', text: `A: ${count(at(sales, 0))} + ${count(stock)} = ${count(at(plan, 0))}; B: ${count(at(plan, 1))}; C: ${count(at(plan, 2))}` },
        { title: 'Set-ups', text: `${plan.map((p, i) => `${count(p)} ÷ ${count(at(lots, i))}`).join(' + ')} = ${runs.join(' + ')} = ${sets}` },
        { title: 'Budget', text: `${rupees(team)} + ${sets} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `The way runs from sales to output, from output to lots, and from lots to money. The budget is ${rupees(answer)}. Last year’s cost is not needed for it.`,
      answer,
      errors: keyed(rng, [
        err(team + (sets - stock / at(lots, 0)) * each, 'Took the lots from the units sold.', 'The rise in stock has to be made as well.'),
        err(sets * each, 'Left out the team.', 'Its pay belongs to the activity and to its budget.'),
        err(team + Math.ceil(sum(plan) / (sum(lots) / 3)) * each, 'Divided all units by the average lot.', 'Each product has its own lot size.'),
        err(team + (sets + stock / at(lots, 0)) * each, 'Counted the rise in stock twice.', `The ${count(stock)} units are made once.`),
      ], 4),
    };
  },
  check: (q) => {
    const [each = NaN, team = NaN] = amounts(q);
    return team + each * (val(q, 'B') / val(q, 'B', 2) + val(q, 'C') / val(q, 'C', 2) + (val(q, 'A') + grab(q, /grow by ([\d,]+) units/)) / val(q, 'A', 2));
  },
});

const leanYear = figureTemplate({
  id: 'K22.budget-that-falls-each-quarter',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [jobs, cost, cut] = [rng.pick([100, 200, 300, 400, 500]), rng.step(800, 3000, 200), rng.pick([5, 10, 20])];
    const f = 1 - cut / 100;
    const quarters = [0, 1, 2, 3].map((i) => jobs * cost * f ** i);
    const answer = sum(quarters);
    if (!quarters.every((x) => isWhole(Math.round(x * 1e6) / 1e6))) return null;
    const show = quarters.map((x) => rupees(Math.round(x)));
    return {
      text: `A repair team at ${pickFirm(rng)} does ${count(jobs)} jobs in each quarter. In the first quarter a job may cost ${rupees(cost)}. The team has agreed to bring this down by ${cut}% in each later quarter, measured against the quarter before. The money it may spend falls with it. What is the team’s budget for the **four quarters together**?`,
      hints: ['What may a job cost in the second quarter, and in the third?', 'Each cut is taken from a smaller figure.'],
      working: [
        { title: 'Quarters', text: show.join('; ') },
        { title: 'Year', text: `${show.join(' + ')} = ${rupees(Math.round(answer))}` },
      ],
      explanation: `The budget is ${rupees(Math.round(answer))}. A budget of this kind has the improvement built in: the team keeps to it only if the work really gets better. This is budgeting for continuous improvement.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(4 * jobs * cost, 'Left the cost of a job unchanged.', 'The agreed cuts belong in the budget from the start.'),
        err(4 * jobs * cost * f, 'Took one cut for the whole year.', 'The first quarter has no cut, and the later ones have more than one.'),
        err(jobs * cost * (1 + f + (1 - (2 * cut) / 100) + (1 - (3 * cut) / 100)), 'Took each cut from the first quarter.', 'Each is measured against the quarter before.'),
        err(4 * at(quarters, 3), 'Used the cost of the last quarter for the whole year.', 'The team gets there step by step.'),
      ], 2),
    };
  },
  check: (q) => {
    let [total, now] = [0, grab(q, /does ([\d,]+) jobs/) * (amounts(q)[0] ?? NaN)];
    for (let i = 0; i < 4; i++) [total, now] = [total + now, (now * (100 - (percents(q)[0] ?? NaN))) / 100];
    return Math.round(total);
  },
});

// ---------------------------------------------------------------- posts and spare hours (c2)

const posts = figureTemplate({
  id: 'K22.posts-that-the-plan-needs',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const jobs = [rng.step(200, 900, 20), rng.step(400, 2000, 50), rng.step(1000, 6000, 100)];
    const hours = [rng.int(4, 8), rng.pick([1.5, 2, 2.5, 3]), rng.pick([0.25, 0.5, 0.75])];
    const names = ['Set-ups', 'Orders received', 'Pallets moved'];
    const need = sum(jobs.map((x, i) => x * at(hours, i)));
    const [each, pay] = [rng.pick([1500, 1600, 1750, 1800]), rng.step(180_000, 360_000, 20_000)];
    const n = Math.ceil(need / each);
    const apart = sum(jobs.map((x, i) => Math.ceil((x * at(hours, i)) / each)));
    if (n < 3 || n > 9 || need % each === 0 || apart === n) return null;
    const answer = n * pay;
    return {
      text: `One crew at ${pickFirm(rng)} does all the work around the machines, and each member can do every job. The plan for next year is in the table. A member works ${count(each)} hours a year and is paid ${rupees(pay)}. What does the crew cost in the **budget**?`,
      tables: [table(['Work', 'Number planned', 'Hours for each'], names.map((x, i) => [x, count(at(jobs, i)), String(at(hours, i))]))],
      conventions: [YEAR, 'There is no overtime, and all planned work has to be done.'],
      hints: ['How many hours does the whole plan need?', 'Can the crew be a fraction of a person?'],
      working: [
        { title: 'Hours', text: `${jobs.map((x, i) => `${count(x)} × ${at(hours, i)}`).join(' + ')} = ${count(need)}` },
        { title: 'Members', text: `${count(need)} ÷ ${count(each)} = ${dec(need / each)}, so ${n}` },
        { title: 'Budget', text: `${n} × ${rupees(pay)} = ${rupees(answer)}` },
      ],
      explanation: `${n} people are needed, and ${count(n * each - need)} hours stay free. The budget should name these hours: more work fits into them at no further pay.`,
      answer,
      errors: keyed(rng, [
        err((need / each) * pay, 'Took a part of a person.', YEAR),
        err((n - 1) * pay, 'Rounded down.', 'Then a part of the plan could not be done.'),
        err(apart * pay, 'Rounded up for each kind of work.', 'Each member can do every job, so the hours are added first.'),
        err((n + 1) * pay, 'Kept one more person in reserve.', `The plan already leaves ${count(n * each - need)} hours free.`),
        err((need / each + 1) * pay, 'Added a whole person to a part of one.', 'The part is replaced by a whole person. It is not kept beside it.'),
        err(Math.ceil((need - at(jobs, 2) * at(hours, 2)) / each) * pay, 'Left out the pallets.', 'They take hours of the same crew.'),
      ], 4),
    };
  },
  check: (q) => {
    const need = sum(['Set-ups', 'Orders received', 'Pallets moved'].map((l) => val(q, l) * parseFloat(cell(q, l, 2) ?? '')));
    return Math.ceil(need / grab(q, /works ([\d,]+) hours/)) * (amounts(q)[0] ?? NaN);
  },
});

const fillGap = figureTemplate({
  id: 'K22.cheapest-way-to-fill-the-hours',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const each = rng.pick([1500, 1600, 1800, 2000]);
    const missing = each * rng.int(1, 2) + rng.step(200, each - 200, 50);
    const pay = rng.step(200_000, 400_000, 20_000);
    const over = rng.step(200, 400, 10);
    const whole = Math.floor(missing / each);
    const rest = missing - whole * each;
    const cost = Array.from({ length: whole + 2 }, (_, k) => k * pay + Math.max(0, missing - k * each) * over);
    const answer = Math.min(...cost);
    const best = cost.indexOf(answer);
    // A post must be cheaper than its hours in overtime, or there would be nothing to weigh.
    if (each * over <= pay * 1.1 || cost.filter((x) => Math.abs(x - answer) < 8000).length > 1) return null;
    return {
      text: `The budget of ${pickFirm(rng)} for next year shows that the packing team is short of ${count(missing)} hours. A further packer costs ${rupees(pay)} a year and works ${count(each)} hours. Overtime costs ${rupees(over)} an hour and can be used for any number of hours. What is the **least** that the missing hours can cost?`,
      conventions: [YEAR, 'Hours that are left over have no other use.'],
      hints: ['Compare a packer with overtime for the same number of hours.', 'The last packer would not be busy all year.'],
      working: [
        { title: 'Full packers', text: `${count(missing)} hours fill ${whole} ${whole === 1 ? 'packer' : 'packers'}, and ${count(rest)} hours are left. A full packer is cheaper than ${count(each)} × ${rupees(over)} = ${rupees(each * over)}.` },
        { title: 'The rest', text: `Overtime: ${count(rest)} × ${rupees(over)} = ${rupees(rest * over)}; one more packer: ${rupees(pay)}` },
        { title: 'Least cost', text: best === whole ? `${whole} × ${rupees(pay)} + ${rupees(rest * over)} = ${rupees(answer)}` : `${best} × ${rupees(pay)} = ${rupees(answer)}` },
      ],
      explanation: best === whole
        ? `Take ${whole === 1 ? 'one packer' : `${whole} packers`} and fill the rest with overtime, for ${rupees(answer)}. One more packer would pay only from ${count(Math.ceil(pay / over))} hours on.`
        : `The last ${count(rest)} hours are more than the ${count(Math.floor(pay / over))} up to which overtime costs no more than a packer. So ${best} packers are cheapest, although the last one is not busy all year.`,
      answer,
      errors: keyed(rng, [
        err(at(cost, 0), 'Used overtime for all the hours.', 'A packer who is busy all year costs less than the same hours in overtime.'),
        err(best === whole ? at(cost, whole + 1) : at(cost, whole), best === whole ? 'Hired one more packer for the last hours.' : 'Used overtime for the last hours.', best === whole ? 'These hours are too few to make a packer worth the pay.' : 'There are so many of them that a packer costs less.'),
        err((missing / each) * pay, 'Took a part of a packer.', YEAR),
        err(whole * pay, 'Left some hours without anybody to work them.', `${count(rest)} hours are still missing.`),
      ], 2),
    };
  },
  check: (q) => {
    const [pay = NaN, over = NaN] = amounts(q);
    const [missing, each] = [grab(q, /short of ([\d,]+) hours/), grab(q, /works ([\d,]+) hours/)];
    return Math.min(...[0, 1, 2, 3].map((k) => k * pay + Math.max(0, missing - k * each) * over));
  },
});

const lotForPost = figureTemplate({
  id: 'K22.lot-size-that-frees-a-post',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build: retry((rng) => {
    const [now, each, h] = [rng.int(3, 5), rng.pick([1500, 1600, 1800]), rng.int(4, 9)];
    const lot = rng.step(40, 100, 10);
    const other = rng.step(400, 1600, 100);
    const answer = rng.step(lot + 10, 3 * lot, 5);
    const room = (now - 1) * each - other;
    const units = (room / h) * answer;
    const nowHours = (units / lot) * h + other;
    if (room <= 0 || !isWhole(room / h) || !isWhole(units / lot) || !isWhole(units / 100) || Math.ceil(nowHours / each) !== now) return null;
    return {
      text: `${pickFirm(rng)} makes ${count(units)} pumps a year in lots of ${lot}. A set-up takes ${h} hours. The setters also spend ${count(other)} hours a year on other work, which stays. There are ${now} setters, and each works ${count(each)} hours a year. From **which lot size** on would ${now - 1} setters be enough?`,
      hints: ['How many hours do the fewer setters have for set-ups?', 'How many lots can be made in them?'],
      working: [
        { title: 'Hours for set-ups', text: `${now - 1} × ${count(each)} − ${count(other)} = ${count(room)}` },
        { title: 'Lots', text: `${count(room)} ÷ ${h} = ${count(room / h)}` },
        { title: 'Lot size', text: `${count(units)} ÷ ${count(room / h)} = ${count(answer)} pumps` },
      ],
      explanation: `With lots of ${count(answer)} there are ${count(room / h)} set-ups, and ${now - 1} setters are just enough. Anything between ${lot} and ${count(answer)} saves hours but no pay. Beside the pay saved, the budget must show the cost of the larger stock.`,
      answer,
      errors: keyed(rng, [
        err((units * h) / ((now - 1) * each), 'Forgot the other work of the setters.', `It takes ${count(other)} hours that are not free for set-ups.`),
        err((lot * now) / (now - 1), 'Raised the lot in the ratio of the setters.', 'The setters are not all busy with set-ups today.'),
        err((units * h) / (now * each - other), 'Used the hours of all present setters.', `Only ${now - 1} are to remain.`),
        err((units * h) / ((now - 1) * each - 2 * other), 'Took the other work off twice.', 'It is done once.'),
      ].map((e) => ({ ...e, value: Math.ceil(e.value - 1e-9) })), 2),
    };
  }),
  check: (q) => (grab(q, /makes ([\d,]+) pumps/) * grab(q, /takes (\d+) hours/)) / ((grab(q, /are (\d+) setters/) - 1) * grab(q, /each works ([\d,]+) hours/) - grab(q, /spend ([\d,]+) hours/)),
});

// ---------------------------------------------------------------- flexing the budget of an activity (c3)

const flexed = signedTemplate({
  id: 'K22.spent-against-the-work-done',
  flip: { mistake: 'Read the direction the wrong way round.', why: 'It is adverse to spend more than the budget for the work allows, and favourable to spend less.' },
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [each, plan] = [rng.step(200, 900, 20), rng.step(200, 900, 20)];
    const fixed = rng.step(60_000, 300_000, 5000);
    const did = plan + rng.pick([-80, -60, -40, 40, 60, 80]);
    const units = rng.step(10_000, 30_000, 1000);
    const output = units + (rng.bool() ? 2000 : -2000);
    const answer = rng.step(4000, 30_000, 1000) * (rng.bool() ? 1 : -1);
    const spent = fixed + did * each - answer;
    const budget = fixed + plan * each;
    if (did <= 100) return null;
    return {
      text: `The inspection section of ${pickFirm(rng)} had a budget of ${rupees(budget)} for ${count(plan)} inspections: ${rupees(fixed)} for staff who are paid by the year, and ${rupees(each)} of materials for each inspection. The plant then made ${count(output)} units and not ${count(units)}, in other lots than planned, and this took ${count(did)} inspections. The section spent ${rupees(spent)}. How well did the section keep to a budget for **the work that it did**?`,
      conventions: ['Adverse means that more was spent than the budget allows.'],
      hints: ['What may this number of inspections cost?', 'Which part of the budget moves with the work?'],
      working: [
        { title: 'Budget for the work done', text: `${rupees(fixed)} + ${count(did)} × ${rupees(each)} = ${rupees(fixed + did * each)}` },
        { title: 'Compared with the spending', text: `${rupees(fixed + did * each)} against ${rupees(spent)}` },
      ],
      explanation: `The section may be judged only on ${rupees(fixed + did * each)}. The step from ${rupees(budget)} to this sum comes from the number of inspections, which the section did not choose. The units made play no part: inspections follow lots.`,
      answer,
      slips: [
        err(budget - spent, 'Compared with the budget for the planned number.', 'Another number of inspections needs another budget.', true),
        err(Math.round((budget * did) / plan) - spent, 'Let the whole budget move with the inspections.', 'The staff are paid by the year.'),
        err(Math.round(fixed + (plan * each * output) / units) - spent, 'Moved the budget with the units made.', 'The driver is the number of inspections, not of units.'),
      ],
    };
  },
  check: (q) => {
    const [, fixed = NaN, each = NaN, spent = NaN] = amounts(q);
    return fixed + grab(q, /this took ([\d,]+) inspections/) * each - spent;
  },
});

const wholeBlame = figureTemplate({
  id: 'K22.part-of-the-overrun-that-sales-caused',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [plan, each] = [rng.step(200, 600, 20), rng.step(300, 900, 50)];
    const [rush, faulty] = [rng.step(20, 90, 5), rng.step(10, 60, 5)];
    const price = rng.step(20, 80, 10);
    const did = plan + rush + faulty;
    const spent = did * (each + price);
    const answer = rush * each;
    if (rush === faulty) return null;
    return {
      text: `Setting up at ${pickFirm(rng)} was to cost ${rupees(plan * each)} for ${count(plan)} set-ups. All of this moves with the number of set-ups. In fact there were ${count(did)}, for ${rupees(spent)}. Of the additional ones, ${rush} came from rush orders that the **sales office** had accepted, and ${faulty} from poor material that the purchase office had bought. How much of the overrun should stand in the report of the **sales office**?`,
      conventions: ['An office that causes more of an activity answers for it at the budgeted rate. The set-up team answers for what a set-up costs beyond this rate.'],
      hints: ['What was a set-up to cost?', 'Who can do something about the cost of one set-up?'],
      working: [
        { title: 'Budgeted rate', text: `${rupees(plan * each)} ÷ ${count(plan)} = ${rupees(each)}` },
        { title: 'Sales office', text: `${rush} × ${rupees(each)} = ${rupees(answer)}` },
        { title: 'The other parts', text: `Purchase office ${faulty} × ${rupees(each)} = ${rupees(faulty * each)}; set-up team ${count(did)} × ${rupees(price)} = ${rupees(did * price)}` },
      ],
      explanation: `The overrun of ${rupees(spent - plan * each)} has three causes in three offices. A report by departments would have laid all of it on the set-up team. The sales office should now see ${rupees(answer)} beside what the rush orders brought in.`,
      answer,
      errors: keyed(rng, [
        err(spent - plan * each, 'Charged the whole overrun to the sales office.', 'The purchase office and the set-up team caused parts of it.'),
        err(rush * (each + price), 'Used the actual cost of a set-up.', `The ${rupees(price)} above the rate lie with the set-up team.`),
        err(((spent - plan * each) * rush) / (rush + faulty), 'Shared the whole overrun by the additional set-ups.', 'A part of it comes from the dearer set-ups, for which the team answers.'),
        err((rush + faulty) * each, 'Charged all additional set-ups to the sales office.', `${faulty} of them come from poor material.`),
        err(faulty * each, 'Gave the part of the purchase office.', `It answers for the ${faulty} set-ups that came from poor material.`),
        err(rush * price, 'Charged only what a set-up cost beyond the rate.', 'This is the part of the set-up team.'),
      ], 6),
    };
  },
  check: (q) => (grab(q, /additional ones, (\d+) came/) * (amounts(q)[0] ?? NaN)) / grab(q, /for ([\d,]+) set-ups\. All/),
});

const ownCosts = figureTemplate({
  id: 'K22.cost-that-the-manager-answers-for',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const own = [
      ['Pay of helpers, hired by the shift manager', rng.step(60_000, 140_000, 5000)], ['Scrap from wrong settings at the machines', rng.step(12_000, 48_000, 1000)], ['Tools drawn from the store', rng.step(8000, 30_000, 1000)],
      ['Overtime agreed by the shift manager', rng.step(10_000, 40_000, 1000)],
    ] as const;
    const other = [
      ['Rent, from a lease signed by the board', rng.step(50_000, 120_000, 5000)], ['Scrap from sheets with faults, bought by the purchase office', rng.step(6000, 24_000, 1000)],
      ['Depreciation of the machines', rng.step(40_000, 90_000, 5000)], ['Share of the pay of the head office', rng.step(20_000, 60_000, 5000)],
    ] as const;
    const [mine, theirs] = [rng.shuffle([...own]).slice(0, 3), rng.shuffle([...other]).slice(0, 3)];
    const rows = rng.shuffle([...mine, ...theirs]);
    const answer = sum(mine.map((x) => x[1]));
    const total = sum(rows.map((x) => x[1]));
    const [near, second] = [theirs[0]!, theirs[1]!];
    return {
      text: `The table shows the monthly cost that the books of ${pickFirm(rng)} place in one shift of the press shop. For how much of it does the **shift manager** answer, if people are held responsible only for what they can decide?`,
      tables: [table(['Cost of the shift', '₹'], rows.map(([l, x]) => [l, count(x)]))],
      hints: ['Ask of each line: who took the decision behind it?'],
      working: [
        { title: 'Decided by the shift manager', text: `${mine.map((x) => rupees(x[1])).join(' + ')} = ${rupees(answer)}` },
        { title: 'Decided by others', text: theirs.map((x) => `${x[0]}: ${rupees(x[1])}`).join('; ') },
      ],
      explanation: `${rupees(answer)} belong in the report of the shift manager. The other ${rupees(total - answer)} arise in the same shop, but other people decided on them. The place of a cost and the person who answers for it are two things.`,
      answer,
      errors: keyed(rng, [
        err(total, 'Took all cost that arises in the shift.', 'Half of the lines were decided by others.'),
        err(answer + near[1], `Added “${near[0]}”.`, 'The shift manager can do nothing about it.'),
        err(answer - mine[2]![1], `Left out “${mine[2]![0]}”.`, 'The shift manager decides on it, or can keep it low.'),
        err(answer + second[1], `Added “${second[0]}”.`, 'Somebody else decided on it.'),
        err(total - answer, 'Added up the cost that others decided on.', 'This is the part for which the shift manager does not answer.'),
      ], 3),
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).filter((r) => /shift manager|at the machines|from the store/.test(r[0] ?? '')).map((r) => readNumber(r[1]))),
});

// ---------------------------------------------------------------- customers (c4, c5)

const NAMES = ['Ashoka Mart', 'Bharani Shops', 'Chandra Stores', 'Dhanush Retail', 'Esha Bazaar'];

const curve = figureTemplate({
  id: 'K22.peak-of-the-profit-curve',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const good = [rng.step(200, 500, 10), rng.step(100, 300, 10), rng.step(20, 90, 5)];
    const bad = [-rng.step(20, 110, 5), -rng.step(30, 160, 5)];
    const all = rng.shuffle([...good, ...bad]).map((x) => x * 1000);
    const [peak, total] = [sum(good) * 1000, sum(all)];
    const answer = (100 * peak) / total;
    if (new Set(all).size < 5 || total < 0.4 * peak) return null;
    const best = (sum(good) - Math.min(...good)) * 1000;
    const serve = all.map((x) => rng.step(60_000, 300_000, 5000) + (x < 0 ? -x : 0));
    return {
      text: `${pickFirm(rng)} ranks its five customers from the best to the worst and adds up their profits one after the other. At its **highest point**, what percentage of the firm’s total profit from customers does this sum reach?`,
      tables: [table(['Customer', 'Contribution before serving (₹)', 'Cost to serve (₹)'], NAMES.map((x, i) => [x, count(at(all, i) + at(serve, i)), count(at(serve, i))]))],
      conventions: ['Give the percentage to two decimal places.'],
      hints: ['Work out the profit from each customer first.', 'The sum goes on rising as long as the next customer brings a profit.'],
      working: [
        { title: 'Profits', text: NAMES.map((x, i) => `${x} ${at(all, i) < 0 ? '−' : ''}${rupees(Math.abs(at(all, i)))}`).join('; ') },
        { title: 'Highest point', text: `The three customers with a profit bring ${rupees(peak)}` },
        { title: 'All five', text: `${rupees(peak)} − ${rupees(peak - total)} = ${rupees(total)}` },
        { title: 'Percentage', text: `${rupees(peak)} ÷ ${rupees(total)} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Three customers earn ${dec(answer)}% of the profit, and two take ${dec(answer - 100)}% away again. The hump in the curve shows what better terms with these two might bring. It does not show what would be saved if they left, as part of the cost to serve would go on.`,
      answer,
      errors: keyed(rng, [
        err((100 * total) / peak, 'Turned the fraction round.', 'The question asks for the highest point as a part of the total.'),
        err((100 * best) / total, 'Stopped after the two best customers.', 'The third brings a profit too, so the sum still rises.'),
        err((100 * peak) / (peak + at(bad, 0) * 1000), 'Took off only one of the two losses to find the total.', 'Two customers show a loss.'),
        err((100 * sum(all.map((x, i) => (x > 0 ? x + at(serve, i) : 0)))) / total, 'Added up the contributions, before the cost to serve.', 'The curve is made of profits.'),
        err((100 * peak) / (2 * total - peak), 'Took the losses off a second time.', 'The total of all five already holds them.'),
        err((100 * (2 * peak - total)) / peak, 'Measured the losses against the highest point.', 'The base is the total profit, which is smaller.'),
      ], 6),
    };
  },
  check: (q) => {
    const p = NAMES.map((x) => val(q, x, 1) - val(q, x, 2));
    return (100 * sum(p.filter((x) => x > 0))) / sum(p);
  },
});

const paysBack = figureTemplate({
  id: 'K22.orders-until-a-customer-has-paid-back',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [win, first] = [rng.step(12_000, 60_000, 1000), rng.pick([4, 5, 6, 8, 10])];
    const order = rng.step(4000, 16_000, 500);
    const margin = rng.pick([20, 25, 30]);
    const cost = rng.step(300, 900, 50);
    const off = rng.pick([5, 10]);
    const full = (order * margin) / 100 - cost;
    const less = full - (order * off) / 100;
    const answer = first + Math.ceil((win - first * less) / full);
    if (less < 100 || first * less >= win || isWhole((win - first * less) / full) || answer > 60) return null;
    return {
      text: `To win a new shop costs ${pickFirm(rng)} ${rupees(win)} for visits, samples and a display. An average order is worth ${rupees(order)} at list price and brings a contribution of ${margin}% of this. To take, pack and send it costs ${rupees(cost)}. On the first ${first} orders the shop gets a discount of ${off}% of the list price. After **how many orders** in all has the shop paid back what it cost to win it?`,
      conventions: ['Interest is left out. Count the order with which the sum is reached.'],
      hints: ['What does an early order leave, and what a later one?', 'What is still open after the early orders?'],
      working: [
        { title: 'Later order', text: `${margin}% of ${rupees(order)} − ${rupees(cost)} = ${rupees(full)}` },
        { title: 'Early order', text: `${rupees(full)} − ${off}% of ${rupees(order)} = ${rupees(less)}` },
        { title: 'Still open', text: `${rupees(win)} − ${first} × ${rupees(less)} = ${rupees(win - first * less)}` },
        { title: 'Orders', text: `${rupees(win - first * less)} ÷ ${rupees(full)} = ${dec((win - first * less) / full)}, so ${answer - first} more, ${answer} in all` },
      ],
      explanation: `The shop has to order ${answer} times. A shop that leaves earlier has cost the firm money, even if each of its orders was profitable. So the firm should ask how long such shops stay before it spends money to win more of them.`,
      answer,
      errors: keyed(rng, [
        err(Math.ceil(win / full), 'Forgot the discount on the first orders.', `Each of the first ${first} leaves only ${rupees(less)}.`),
        err(Math.ceil(win / less), 'Took the discount off all orders.', `It ends after ${first} orders.`),
        err(answer + first, 'Added the early orders a second time.', 'They are already in the number.'),
        err(answer - first, 'Counted only the orders after the discount.', 'The early orders belong to the number asked for.'),
        err(Math.ceil(win / ((order * margin) / 100)), 'Left out the discount and the cost of handling an order.', 'Both reduce what an order leaves.'),
      ], 5),
    };
  },
  check: (q) => {
    const [win = NaN, order = NaN, cost = NaN] = amounts(q);
    const [margin = NaN, off = NaN] = percents(q);
    const first = grab(q, /first (\d+) orders/);
    let [open, n] = [win, 0];
    while (open > 1e-9 && n < 1000) { n += 1; open -= (order * (margin - (n <= first ? off : 0))) / 100 - cost; }
    return n;
  },
});

const onlineOff = figureTemplate({
  id: 'K22.largest-discount-for-orders-by-app',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const order = rng.step(4000, 20_000, 1000);
    const [paper, fee] = [rng.step(60, 200, 10), rng.step(80, 240, 10)];
    const [pay, app] = [rng.step(100, 300, 20), rng.step(10, 40, 5)];
    const saved = paper + fee - app;
    const answer = (100 * saved) / order;
    return {
      text: `A phone order costs ${pickFirm(rng)} ${rupees(paper + fee + pay)}: ${rupees(paper)} for forms and calls, ${rupees(fee)} for an outside desk that charges by the order, and ${rupees(pay)} as a share of the pay of own staff, who stay. An order by app costs ${rupees(app)}. An average order is worth ${rupees(order)}. What is the **largest discount**, as a percentage of the order, that the firm can give for ordering by app without losing money this year?`,
      conventions: ['Customers order as much and as often as before. The own staff have no other work for the time that becomes free. Give the percentage to two decimal places.'],
      hints: ['Which costs end when an order comes by app?', 'Set the saving on an order against its value.'],
      working: [
        { title: 'Saved on an order', text: `${rupees(paper)} + ${rupees(fee)} − ${rupees(app)} = ${rupees(saved)}` },
        { title: 'Discount', text: `${rupees(saved)} ÷ ${rupees(order)} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Up to ${dec(answer)}% the firm does not lose. At this point the whole saving goes to the customer. The ${rupees(pay)} of staff pay counts only when the staff can do something else.`,
      answer,
      errors: keyed(rng, [
        err((100 * (saved + pay)) / order, 'Took the pay of the own staff as saved.', 'They stay, and have no other work.'),
        err((100 * (saved + app)) / order, 'Forgot that an order by app costs something too.', `${rupees(app)} are spent on it.`),
        err((100 * fee) / order, 'Took the fee of the outside desk only.', 'Forms and calls end as well, and the app has a cost.'),
        err((100 * (fee - app)) / order, 'Left out the forms and calls.', 'They are not needed for an order by app.'),
      ], 2),
    };
  },
  check: (q) => {
    const [, paper = NaN, fee = NaN, , app = NaN, order = NaN] = amounts(q);
    return (100 * (paper + fee - app)) / order;
  },
});

const mend = figureTemplate({
  id: 'K22.delivery-charge-that-mends-a-customer',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const drops = rng.step(100, 400, 20);
    const keep = rng.pick([60, 70, 75, 80, 90]);
    const left = (drops * keep) / 100;
    const each = rng.step(500, 1200, 50);
    const loss = rng.step(20_000, 120_000, 5000);
    const target = rng.step(10_000, 60_000, 5000);
    const other = rng.step(40_000, 160_000, 5000);
    const gross = other + drops * each - loss;
    const charge = (target - (gross - other - left * each)) / left;
    if (!isWhole(left) || !isWhole(charge) || charge < 80 || charge > each * 1.2 || gross < other) return null;
    return {
      text: `A customer of ${pickFirm(rng)} brings a contribution of ${rupees(gross)} a year before the cost to serve. It asks for ${count(drops)} small deliveries, which cost ${rupees(each)} each, and causes other service cost of ${rupees(other)}. The firm wants to charge for each delivery. It expects that the customer will then ask for only ${keep}% as many, but buy as much as before. Which **charge for a delivery** brings the yearly profit from this customer to ${rupees(target)}?`,
      conventions: ['The cost of a delivery is saved if it is not made. Other service cost does not change.'],
      hints: ['How many deliveries will remain?', 'What would the profit be with these deliveries and no charge?'],
      working: [
        { title: 'Deliveries that remain', text: `${keep}% of ${count(drops)} = ${count(left)}` },
        { title: 'Result without a charge', text: `${rupees(gross)} − ${rupees(other)} − ${count(left)} × ${rupees(each)} = ${gross - other - left * each < 0 ? '−' : ''}${rupees(Math.abs(gross - other - left * each))}` },
        { title: 'Still needed', text: rupees(target - (gross - other - left * each)) },
        { title: 'Charge', text: `${rupees(target - (gross - other - left * each))} ÷ ${count(left)} = ${rupees(charge)}` },
      ],
      explanation: `Today the customer costs the firm ${rupees(loss)} a year. The charge of ${rupees(charge)} works in two ways: fewer deliveries are made, and those that remain bring money. Many customers mend their orders before they pay.`,
      answer: charge,
      errors: keyed(rng, [
        err((target + loss) / left, 'Forgot that the deliveries not made save cost.', `${count(drops - left)} of them fall away.`),
        err((target + loss) / drops, 'Took the number of deliveries as unchanged.', 'A charge changes what customers ask for.'),
        err((charge * left - target) / left, 'Aimed at a profit of nothing.', `The profit is to be ${rupees(target)}.`),
        err(each, 'Charged just what a delivery costs.', 'The question asks for the charge that brings the profit named.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [gross = NaN, each = NaN, other = NaN, target = NaN] = amounts(q);
    const left = (grab(q, /asks for ([\d,]+) small/) * (percents(q)[0] ?? NaN)) / 100;
    return (target + other - gross) / left + each;
  },
});

const bothLeave = computedTextTemplate({
  id: 'K22.profit-when-two-customers-leave',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [each, pay] = [rng.pick([1500, 1600, 1800]), rng.step(240_000, 420_000, 20_000)];
    const spare = rng.step(0, 400, 50);
    const hours = [rng.step(300, 1300, 50), rng.step(300, 1300, 50)];
    const free = Math.floor((sum(hours) + spare) / each);
    const margin = [rng.step(60_000, 260_000, 5000), rng.step(60_000, 260_000, 5000)];
    const freight = [rng.step(20_000, 90_000, 5000), rng.step(20_000, 90_000, 5000)];
    const rateHour = pay / each;
    const contribution = sum(margin) - sum(freight);
    const answer = free * pay - contribution;
    // Each customer alone frees nobody, and shows a loss when hours are charged at the rate.
    const books = margin.map((m, i) => m - at(freight, i) - at(hours, i) * rateHour);
    if (!isWhole(rateHour * 50) || hours.some((h) => h + spare >= each) || books.some((x) => x > -5000) || contribution < 20_000 || Math.abs(answer) < 8000) return null;
    const errors = changeErrors(rng, answer, [
      err(-sum(books), 'Took the losses in the statement as saved.', 'The statement charges hours. People are saved only as whole posts.'),
      err(free * pay - sum(margin), 'Forgot that the freight is saved.', 'It is paid for each delivery to these customers.'),
      err(free === 0 ? pay - contribution : -contribution, free === 0 ? 'Counted a post that does not become free.' : 'Overlooked that a post becomes free.', free === 0 ? `Only ${count(sum(hours) + spare)} hours would be free, less than one post.` : `${count(sum(hours) + spare)} hours are free then, and a post has ${count(each)}.`),
      err(free * pay + sum(freight), 'Left out the contribution that is lost.', 'The customers would take it with them.'),
    ].map((e) => ({ ...e, value: Math.round(e.value) })));
    if (errors === null) return null;
    return {
      text: `The books of ${pickFirm(rng)} show a loss from two customers. The sales head wants to give up **both**. They are served by a team whose members cost ${rupees(pay)} a year for ${count(each)} hours each. The team has ${spare === 0 ? 'no free hours' : `${count(spare)} free hours`} today. By how much would the yearly profit change?`,
      tables: [table(['Per year', 'First customer', 'Second customer'], [['Contribution before serving', ...margin.map((x) => rupees(x))], ['Freight', ...freight.map((x) => rupees(x))], ['Hours of the team', ...hours.map((x) => count(x))]])],
      conventions: ['A post can be given up only as a whole, and only when a member has no work at all. Free hours have no other use.'],
      hints: ['What would the firm lose, and which cost would end?', 'How many hours would be free, and is this a whole post?'],
      working: [
        { title: 'Lost', text: `${margin.map((m, i) => `${rupees(m)} − ${rupees(at(freight, i))}`).join(', and ')}: together ${rupees(contribution)}` },
        { title: 'Free hours', text: `${spare > 0 ? `${count(spare)} + ` : ''}${hours.map((h) => count(h)).join(' + ')} = ${count(sum(hours) + spare)}, against ${count(each)} for a post` },
        { title: 'Pay saved', text: free === 0 ? 'None' : rupees(pay) },
        { title: 'Profit', text: riseFall(answer) },
      ],
      explanation: `${free === 0 ? `The free hours do not make up a post, so the firm would lose ${rupees(contribution)} and save nothing on pay.` : `Together the two free a post, which neither would do alone. ${answer > 0 ? 'Its pay is more than what they bring.' : 'But they bring more than its pay.'}`} Before giving up a customer, the firm should try better terms: a larger order, fewer calls or a charge.`,
      correct: riseFall(answer),
      errors,
    };
  },
  check: (q) => {
    const [pay = NaN] = amounts(q);
    const each = grab(q, /for ([\d,]+) hours each/);
    const spare = /no free hours/.test(q.prompt.text) ? 0 : grab(q, /has ([\d,]+) free hours/);
    const row = (l: string) => val(q, l, 1) + val(q, l, 2);
    return riseFall(Math.floor((spare + row('Hours of the team')) / each) * pay - row('Contribution before serving') + row('Freight'));
  },
});

export const figureTemplates: Template[] = [
  fromPlan, leanYear, onlineOff, ownCosts, posts, flexed, curve, paysBack, mend, wholeBlame, fillGap, lotForPost, bothLeave,
].map(twoMarks);
