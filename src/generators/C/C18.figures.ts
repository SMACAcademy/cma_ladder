/**
 * C18 figure templates: job cost sheets, prices and quotations, spoilage and rework, the cost of a
 * batch, set-up and carrying cost, and the economic batch quantity. The options are the exact results
 * of named slips, and each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import { batchPlan, economicBatch } from '@/engine/costing/batch';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, cell, count, err, figureTemplate, grab, money, percents, pickMonth, readNumber, rupees, val } from './costing.shared';
import { twoMarks } from './C10.shared';
import { EVEN, pickJobNo, pickPart, pickWorkshop } from './C18.shared';

// ---------------------------------------------------------------- c2: the job cost sheet

const machineHours = figureTemplate({
  id: 'C18.works-cost-with-machine-hours',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, job] = [pickWorkshop(rng), pickJobNo(rng)];
    const m = rng.step(8000, 40_000, 500);
    const back = rng.step(600, 2500, 100);
    const hours = rng.step(40, 160, 10);
    const wage = rng.int(90, 160);
    const [machine, rate] = [rng.step(30, 180, 10), rng.int(120, 320)];
    if (machine === hours) return null;
    const answer = m - back + hours * wage + machine * rate;
    return {
      text: `Job ${job} of ${f} took material of ${rupees(m)}, of which ${rupees(back)} was left over and went back to the store. It used ${hours} labour hours at ${rupees(wage)} an hour and ${machine} machine hours. Works overheads are charged at ${rupees(rate)} a machine hour. What is the works cost of the job?`,
      hints: ['The job pays only for the material it used.', 'Which hours carry the overheads?'],
      working: [
        { title: 'Material used', text: `${rupees(m)} − ${rupees(back)} = ${rupees(m - back)}` },
        { title: 'Labour', text: `${hours} × ${rupees(wage)} = ${rupees(hours * wage)}` },
        { title: 'Works overheads', text: `${machine} × ${rupees(rate)} = ${rupees(machine * rate)}` },
        { title: 'Works cost', text: `${rupees(m - back)} + ${rupees(hours * wage)} + ${rupees(machine * rate)} = ${rupees(answer)}` },
      ],
      explanation: `Material used, labour and works overheads on machine hours add up to ${rupees(answer)}.`,
      answer,
      errors: [
        err(m - back + hours * wage + hours * rate, 'Charged the overheads on labour hours.', 'The rate is for a machine hour.', true),
        err(answer + back, 'Did not take off the material returned.', 'It went back to the store, so another job will pay for it.'),
        err(m - back + hours * wage, 'Stopped at prime cost.', 'Works cost includes works overheads.'),
        err(answer + 2 * back, 'Added the material returned.', 'Material that goes back lowers the cost of the job.'),
        err(m - back + (hours + machine) * wage + machine * rate, 'Paid wages for the machine hours as well.', 'Wages follow the labour hours only.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, back = NaN, wage = NaN, rate = NaN] = amounts(q);
    return m - back + grab(q, /used (\d+) labour/) * wage + grab(q, /and (\d+) machine hours/) * rate;
  },
});

interface Dept {
  hours: number;
  wage: number;
  rate: number;
}

const departments = figureTemplate({
  id: 'C18.job-cost-by-department',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, job] = [pickWorkshop(rng), pickJobNo(rng)];
    const m = rng.step(6000, 24_000, 500);
    const dept = (): Dept => ({ hours: rng.step(20, 80, 5), wage: rng.step(80, 160, 10), rate: rng.step(40, 200, 10) });
    const [a, b] = [dept(), dept()];
    if (a.rate === b.rate || a.hours === b.hours || a.wage === b.wage) return null;
    const pct = rng.pick([10, 20, 25]);
    const labour = a.hours * a.wage + b.hours * b.wage;
    const overheads = a.hours * a.rate + b.hours * b.rate;
    const works = m + labour + overheads;
    const answer = (works * (100 + pct)) / 100;
    return {
      text: `Job ${job} of ${f} used direct material of ${rupees(m)} and passed through two departments. Office and selling overheads are charged at ${pct}% of works cost. What is the total cost of the job?`,
      tables: [table(['Particulars', 'Machining', 'Assembly'], [
        ['Labour hours', String(a.hours), String(b.hours)],
        ['Wage rate an hour', rupees(a.wage), rupees(b.wage)],
        ['Works overhead rate a labour hour', rupees(a.rate), rupees(b.rate)],
      ])],
      hints: ['Each department has its own rate of overheads.', 'The last percentage is on works cost, not on prime cost.'],
      working: [
        { title: 'Labour', text: `${a.hours} × ${rupees(a.wage)} + ${b.hours} × ${rupees(b.wage)} = ${rupees(labour)}` },
        { title: 'Works overheads', text: `${a.hours} × ${rupees(a.rate)} + ${b.hours} × ${rupees(b.rate)} = ${rupees(overheads)}` },
        { title: 'Works cost', text: `${rupees(m)} + ${rupees(labour)} + ${rupees(overheads)} = ${rupees(works)}` },
        { title: 'Total cost', text: `${rupees(works)} + ${pct}% = ${rupees(answer)}` },
      ],
      explanation: `Works cost is ${rupees(works)}. With ${pct}% for office and selling overheads the job costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(works + ((m + labour) * pct) / 100, 'Took the last percentage on prime cost.', 'It is charged on works cost, which includes works overheads.', true),
        err(works, 'Stopped at works cost.', 'Total cost includes office and selling overheads.'),
        err(((m + labour + a.hours * b.rate + b.hours * a.rate) * (100 + pct)) / 100, 'Exchanged the overhead rates of the departments.', 'Each department’s hours take its own rate.'),
        err(((m + overheads) * (100 + pct)) / 100, 'Left out the wages.', 'Direct wages are part of prime cost.'),
        err(((m + labour + (a.hours + b.hours) * a.rate) * (100 + pct)) / 100, 'Used one overhead rate for both departments.', 'Assembly has a rate of its own.'),
      ],
    };
  },
  check: (q) => {
    const dept = (col: number) => val(q, 'Labour hours', col) * (val(q, 'Wage rate an hour', col) + val(q, 'Works overhead rate a labour hour', col));
    return ((amounts(q)[0] ?? NaN) + dept(1) + dept(2)) * (1 + (percents(q)[0] ?? NaN) / 100);
  },
});

// ---------------------------------------------------------------- c3: prices and quotations

const priceOnSales = figureTemplate({
  id: 'C18.price-with-profit-on-price',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, job] = [pickWorkshop(rng), pickJobNo(rng)];
    const pct = rng.pick([10, 15, 20, 25, 30]);
    const cost = (100 - pct) * 5 * rng.int(60, 300);
    const price = (cost * 100) / (100 - pct);
    const [w, d] = [Math.round(cost * 0.7 / 100) * 100, cost - Math.round(cost * 0.7 / 100) * 100];
    return {
      text: `${f} estimates the works cost of Job ${job} at ${rupees(w)} and its share of office and selling overheads at ${rupees(d)}. The firm wants a profit of ${pct}% of the selling price. What price should it quote?`,
      hints: ['Let the selling price be 100. What is the cost then?'],
      working: [
        { title: 'Total cost', text: `${rupees(w)} + ${rupees(d)} = ${rupees(cost)}` },
        { title: 'Price', text: `Cost is ${100 - pct}% of the price: ${rupees(cost)} ÷ ${100 - pct}% = ${rupees(price)}` },
      ],
      explanation: `The profit is measured on the price, so cost is ${100 - pct}% of it, and the price is ${rupees(price)}.`,
      answer: price,
      errors: [
        err((cost * (100 + pct)) / 100, 'Took the profit on cost.', 'The firm wants it as a percentage of the selling price.', true),
        err((w * 100) / (100 - pct), 'Left out the office and selling overheads.', 'The price has to cover the total cost.'),
        err((w * 100) / (100 - pct) + d, 'Took the profit on works cost only and added the other overheads after it.', 'The price has to give the profit after all costs.'),
        err((price * 100) / (100 - pct), 'Added the profit twice.', 'Dividing once by the cost share gives the price.'),
      ],
    };
  },
  check: (q) => {
    const [w = NaN, d = NaN] = amounts(q);
    return (w + d) / (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

const primeBackwards = figureTemplate({
  id: 'C18.prime-cost-from-price',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, job] = [pickWorkshop(rng), pickJobNo(rng)];
    const [oh, p] = [rng.pick([20, 25, 40, 50, 60]), rng.pick([10, 15, 20, 25, 30])];
    const prime = 20 * rng.int(300, 2000);
    const total = (prime * (100 + oh)) / 100;
    const price = (total * (100 + p)) / 100;
    if (!Number.isInteger(price)) return null;
    return {
      text: `${f} sets the price of a job by adding ${oh}% of prime cost for overheads and then ${p}% of total cost for profit. Job ${job} was sold on this basis for ${rupees(price)}. What was its prime cost?`,
      hints: ['Undo the last step first.'],
      working: [
        { title: 'Total cost', text: `${rupees(price)} ÷ ${100 + p}% = ${rupees(total)}` },
        { title: 'Prime cost', text: `${rupees(total)} ÷ ${100 + oh}% = ${rupees(prime)}` },
      ],
      explanation: `Taking the profit out leaves ${rupees(total)}, and taking the overheads out of that leaves ${rupees(prime)}.`,
      answer: prime,
      errors: [
        err((price * (100 - p) * (100 - oh)) / 10_000, 'Took each percentage off the higher figure.', 'The percentages were added to the lower figures, so divide.', true),
        err((price * 100) / (100 + oh + p), 'Added the two percentages and undid them together.', 'The profit was added on a figure that already held the overheads.'),
        err(total, 'Stopped at the total cost.', 'The overheads are still in it.'),
        err((price * 100) / (100 + oh), 'Left the profit in.', 'The price holds profit as well as overheads.'),
        err((total * (100 - oh)) / 100, `Took ${oh}% of the total cost off for overheads.`, 'The overheads were added on prime cost, which is the lower figure.'),
        err((price * (100 - p)) / (100 + oh), `Took ${p}% of the price off for profit.`, 'The profit was added on total cost, not on the price.'),
      ],
    };
  },
  check: (q) => {
    const [oh = NaN, p = NaN] = percents(q);
    return (amounts(q)[0] ?? NaN) / (1 + p / 100) / (1 + oh / 100);
  },
});

const quotation = figureTemplate({
  id: 'C18.quotation-from-last-year',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickWorkshop(rng);
    const [oh, office, p] = [rng.pick([40, 50, 60, 75, 80]), rng.pick([10, 15, 20, 25]), rng.pick([10, 20, 25])];
    const [mat, wages] = [100_000 * rng.int(4, 12), 100_000 * rng.int(3, 9)];
    const lastOh = (wages * oh) / 100;
    const lastWorks = mat + wages + lastOh;
    const lastOffice = (lastWorks * office) / 100;
    const [m, w] = [200 * rng.int(100, 400), 200 * rng.int(60, 300)];
    const works = m + w + (w * oh) / 100;
    const total = (works * (100 + office)) / 100;
    const answer = (total * 100) / (100 - p);
    if (!Number.isInteger(answer)) return null;
    return {
      text: `${f} is asked for a quotation. The job should need material of ${rupees(m)} and direct wages of ${rupees(w)}. Overheads are to be charged at last year’s rates: works overheads on direct wages, office overheads on works cost. Last year’s figures are below. The firm wants a profit of ${p}% of the price. What price should it quote?`,
      tables: [money([
        ['Direct material', mat],
        ['Direct wages', wages],
        ['Works overheads', lastOh],
        ['Office overheads', lastOffice],
      ], ['Last year', 'Amount'])],
      hints: ['Turn last year’s two overheads into percentages.', 'The profit is on the price, not on cost.'],
      working: [
        { title: 'Rates', text: `Works overheads ${rupees(lastOh)} ÷ ${rupees(wages)} = ${oh}% of wages; office overheads ${rupees(lastOffice)} ÷ ${rupees(lastWorks)} = ${office}% of works cost` },
        { title: 'Works cost', text: `${rupees(m)} + ${rupees(w)} + ${rupees((w * oh) / 100)} = ${rupees(works)}` },
        { title: 'Total cost', text: `${rupees(works)} + ${office}% = ${rupees(total)}` },
        { title: 'Price', text: `${rupees(total)} ÷ ${100 - p}% = ${rupees(answer)}` },
      ],
      explanation: `At last year’s rates the job costs ${rupees(total)}, which is ${100 - p}% of the price of ${rupees(answer)}.`,
      answer,
      errors: [
        err((total * (100 + p)) / 100, 'Took the profit on cost.', 'The firm wants it as a percentage of the price.', true),
        err((works * 100) / (100 - p), 'Left out the office overheads.', 'The price has to cover all the costs.'),
        err(((m + w) * (100 + office) * 100) / (100 * (100 - p)), 'Left out the works overheads.', `They are ${oh}% of the wages of the job.`),
        err((((m + w) * (100 + oh)) / 100 * (100 + office)) / (100 - p), 'Charged the works overheads on prime cost.', 'Last year’s rate is on direct wages.'),
        err((works + ((m + w) * office) / 100) * (100 / (100 - p)), 'Charged the office overheads on prime cost.', 'They are charged on works cost.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, w = NaN] = amounts(q);
    const [a, b, c, d] = ['Direct material', 'Direct wages', 'Works overheads', 'Office overheads'].map((l) => val(q, l)) as [number, number, number, number];
    const works = m + w * (1 + c / b);
    return (works * (1 + d / (a + b + c))) / (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

// ---------------------------------------------------------------- c4: spoilage and rework

/** A job of units of which some are spoiled; the cost per good unit is a whole number of rupees. */
function spoiled(rng: Rng, abnormal: boolean) {
  const units = 100 * rng.int(4, 20);
  const pct = rng.pick([4, 5, 8, 10]);
  const normal = (units * pct) / 100;
  const extra = abnormal ? rng.int(1, Math.max(2, Math.floor(normal / 3))) * 5 : 0;
  const rate = rng.int(90, 380);
  const scrap = 5 * rng.int(4, Math.max(5, Math.floor(rate / 14)));
  const good = units - normal;
  return { units, pct, normal, extra, rate, scrap, good, cost: rate * good + normal * scrap };
}

const normalSpoilage = figureTemplate({
  id: 'C18.unit-cost-with-normal-spoilage',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, job, part] = [pickWorkshop(rng), pickJobNo(rng), pickPart(rng)];
    const c = spoiled(rng, false);
    return {
      text: `For Job ${job}, ${f} started ${count(c.units)} ${part} at a total cost of ${rupees(c.cost)}. The buyer’s design is difficult, and ${c.pct}% were expected to be spoiled. Exactly that number was spoiled, and they were sold at ${rupees(c.scrap)} each. What does each good unit cost?`,
      conventions: ['Spoilage caused by the needs of a job is charged to that job.'],
      hints: ['What does the sale of spoiled units do to the cost of the job?', 'Who bears the cost of units that had to be spoiled?'],
      working: [
        { title: 'Spoiled', text: `${count(c.units)} × ${c.pct}% = ${count(c.normal)} units, sold for ${rupees(c.normal * c.scrap)}` },
        { title: 'Cost of good units', text: `${rupees(c.cost)} − ${rupees(c.normal * c.scrap)} = ${rupees(c.rate * c.good)}` },
        { title: 'Each', text: `${rupees(c.rate * c.good)} ÷ ${count(c.good)} = ${rupees(c.rate)}` },
      ],
      explanation: `The ${count(c.good)} good units bear the cost of the job after the sale of spoiled ones: ${rupees(c.rate)} each.`,
      answer: c.rate,
      errors: [
        err(c.cost / c.good, 'Left out the money from the spoiled units.', 'It is credited to the job, whose needs caused the spoilage.', true),
        err(c.cost / c.units, 'Divided the total cost by all the units started.', 'Spoiled units cannot carry a share of the cost.'),
        err((c.cost - c.normal * c.scrap) / c.units, 'Divided the net cost by all the units started.', 'Only the good units go to the buyer.'),
        err((c.cost + c.normal * c.scrap) / c.good, 'Added the sale money to the cost.', 'Money received lowers the cost of the job.'),
      ],
    };
  },
  check: (q) => {
    const units = grab(q, /started ([\d,]+)/);
    const [cost = NaN, scrap = NaN] = amounts(q);
    const lost = (units * (percents(q)[0] ?? NaN)) / 100;
    return (cost - lost * scrap) / (units - lost);
  },
});

const abnormalSpoilage = figureTemplate({
  id: 'C18.abnormal-spoilage-written-off',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, job, part] = [pickWorkshop(rng), pickJobNo(rng), pickPart(rng)];
    const c = spoiled(rng, true);
    const net = c.extra * (c.rate - c.scrap);
    return {
      text: `For Job ${job}, ${f} started ${count(c.units)} ${part} at a total cost of ${rupees(c.cost)}. Spoilage of ${c.pct}% is normal for the job, but ${count(c.normal + c.extra)} units were spoiled. The units beyond the normal number were lost because a machine was set wrongly. Every spoiled unit was sold at ${rupees(c.scrap)}. What amount goes to the Costing Profit and Loss Account?`,
      conventions: ['Units spoiled beyond the normal number are valued at the cost of a good unit.', 'The cost of a good unit is worked out on the units expected after normal spoilage.'],
      hints: ['How many units were spoiled beyond the normal number?', 'What does a good unit cost?', 'Take off what the extra spoiled units were sold for.'],
      working: [
        { title: 'Normal spoilage', text: `${count(c.units)} × ${c.pct}% = ${count(c.normal)}, so ${count(c.extra)} units are abnormal` },
        { title: 'Cost of a good unit', text: `(${rupees(c.cost)} − ${count(c.normal)} × ${rupees(c.scrap)}) ÷ ${count(c.good)} = ${rupees(c.rate)}` },
        { title: 'Written off', text: `${count(c.extra)} × (${rupees(c.rate)} − ${rupees(c.scrap)}) = ${rupees(net)}` },
      ],
      explanation: `The ${count(c.extra)} units beyond the normal number cost ${rupees(c.extra * c.rate)} and fetched ${rupees(c.extra * c.scrap)}. The loss of ${rupees(net)} is kept out of the job.`,
      answer: net,
      errors: [
        err(c.extra * c.rate, 'Did not take off the sale money.', 'What these units were sold for makes the loss smaller.', true),
        err((c.normal + c.extra) * (c.rate - c.scrap), 'Wrote off all the spoiled units.', 'Normal spoilage is a cost of the job.'),
        err(c.extra * (c.cost / c.units - c.scrap), 'Used the cost of a unit started.', 'Normal spoilage is borne by the good units, which makes each of them cost more.'),
        err(c.extra * (c.cost / c.good - c.scrap), 'Left the sale of normal spoilage out of the unit cost.', 'It is credited to the job before the unit cost is found.'),
        err(c.normal * (c.rate - c.scrap), 'Wrote off the normal spoilage.', 'It is the units beyond the normal number that are written off.'),
        err(c.extra * (c.rate + c.scrap), 'Added the sale money to the loss.', 'Money received makes the loss smaller.'),
      ],
    };
  },
  check: (q) => {
    const units = grab(q, /started ([\d,]+)/);
    const [cost = NaN, scrap = NaN] = amounts(q);
    const normal = (units * (percents(q)[0] ?? NaN)) / 100;
    const extra = grab(q, /but ([\d,]+) units/) - normal;
    return ((cost - normal * scrap) / (units - normal) - scrap) * extra;
  },
});

const rework = figureTemplate({
  id: 'C18.job-cost-with-rework',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, job, part] = [pickWorkshop(rng), pickJobNo(rng), pickPart(rng)];
    const units = 100 * rng.int(3, 12);
    const [usual, fault] = [rng.int(6, 20), rng.int(24, 50)];
    const rw = rng.step(20, 90, 5);
    // The usual rework makes the unit cost a whole number.
    const unit = rng.int(120, 480);
    const base = unit * units - usual * rw;
    return {
      text: `${f} made ${count(units)} ${part} for Job ${job} at a cost of ${rupees(base)}, before any rework. Then ${usual + fault} units had to be put right at ${rupees(rw)} each, and all became good. The nature of the work makes rework of ${usual} units normal for this job. The other ${fault} were faulty because a worker had been given the wrong drawing. What does each unit of the job cost?`,
      conventions: ['Normal rework caused by the needs of a job is charged to that job. Abnormal rework is written off.'],
      hints: ['Which rework is part of the cost of doing this job?'],
      working: [
        { title: 'Normal rework', text: `${usual} × ${rupees(rw)} = ${rupees(usual * rw)}` },
        { title: 'Cost of the job', text: `${rupees(base)} + ${rupees(usual * rw)} = ${rupees(unit * units)}` },
        { title: 'Each', text: `${rupees(unit * units)} ÷ ${count(units)} = ${rupees(unit)}` },
      ],
      explanation: `Only normal rework belongs to the job, so each unit costs ${rupees(unit)}. The ${rupees(fault * rw)} spent on the wrong drawing goes to the Costing Profit and Loss Account.`,
      answer: unit,
      errors: [
        err((base + (usual + fault) * rw) / units, 'Charged all the rework to the job.', 'Rework caused by a mistake is abnormal and is written off.', true),
        err((base + usual * rw) / (units - usual - fault), 'Divided by the units that needed no rework.', 'All the units became good, so all of them share the cost.'),
        err((base + usual * rw) / (units - fault), 'Left the faulty units out of the divisor.', 'They were put right and go to the buyer.'),
        err(unit + rw, 'Added the rework cost of one unit to every unit.', 'Only a few units were reworked; their cost is shared by all.'),
        err((base - usual * rw) / units, 'Took the normal rework off.', 'Rework adds to the cost.'),
        err((base - fault * rw) / units, 'Took the abnormal rework off a cost that never held it.', 'The cost was given before any rework.'),
      ],
    };
  },
  check: (q) => {
    const [base = NaN, rw = NaN] = amounts(q);
    return (base + grab(q, /rework of (\d+) units normal/) * rw) / grab(q, /made ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c5: the cost of a batch

const batchUnit = figureTemplate({
  id: 'C18.unit-cost-in-a-batch',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const units = 100 * rng.int(2, 12);
    const [m, w, oh] = [rng.int(20, 90), rng.int(10, 50), rng.int(8, 40)];
    const share = rng.int(4, 18);
    const setUp = share * units;
    const unit = m + w + oh + share;
    return {
      text: `${f} makes ${part} in batches of ${count(units)}. Setting up the machine for a batch costs ${rupees(setUp)}. Each unit then takes ${rupees(m)} of material, ${rupees(w)} of wages and ${rupees(oh)} of overheads. What is the cost of one unit?`,
      hints: ['The set-up is done once and serves the whole batch.'],
      working: [
        { title: 'Set-up cost of a unit', text: `${rupees(setUp)} ÷ ${count(units)} = ${rupees(share)}` },
        { title: 'Cost of a unit', text: `${rupees(m)} + ${rupees(w)} + ${rupees(oh)} + ${rupees(share)} = ${rupees(unit)}` },
      ],
      explanation: `Each unit bears its running cost of ${rupees(m + w + oh)} and ${rupees(share)} of the set-up: ${rupees(unit)}.`,
      answer: unit,
      errors: [
        err(m + w + oh, 'Left out the set-up cost.', 'It is a cost of the batch and is shared by its units.', true),
        err(m + w + share, 'Left out the overheads.', 'Each unit bears its overheads as well.'),
        err(unit + share, 'Counted the set-up twice.', 'A batch is set up once.'),
        err(w + oh + share, 'Left out the material.', 'Material is part of the cost of each unit.'),
      ],
    };
  },
  check: (q) => {
    const [setUp = NaN, ...unit] = amounts(q);
    return unit.reduce((t, x) => t + x, setUp / grab(q, /batches of ([\d,]+)/));
  },
});

const batchRejects = figureTemplate({
  id: 'C18.batch-cost-after-rejects',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const no = rng.int(11, 98);
    const units = 100 * rng.int(3, 12);
    const pct = rng.pick([4, 5, 8, 10]);
    const good = units - (units * pct) / 100;
    const hours = rng.step(40, 200, 10);
    const [wage, rate] = [rng.step(80, 150, 10), rng.step(60, 180, 10)];
    const setUp = 100 * rng.int(20, 60);
    const unit = rng.int(90, 320);
    const materials = unit * good - setUp - hours * (wage + rate);
    if (materials < 15 * units || wage === rate) return null;
    const cost = unit * good;
    return {
      text: `Batch ${no} of ${f} was for ${count(units)} ${part}. Material cost ${rupees(materials)} and setting up cost ${rupees(setUp)}. The batch took ${hours} labour hours at ${rupees(wage)} an hour, and works overheads are ${rupees(rate)} a labour hour. On inspection ${pct}% of the units were rejected, which is normal, and they have no value. What is the works cost of a good unit?`,
      hints: ['Add up the cost of the whole batch.', 'How many units are left to bear it?'],
      working: [
        { title: 'Labour and overheads', text: `${hours} × (${rupees(wage)} + ${rupees(rate)}) = ${rupees(hours * (wage + rate))}` },
        { title: 'Cost of the batch', text: `${rupees(materials)} + ${rupees(setUp)} + ${rupees(hours * (wage + rate))} = ${rupees(cost)}` },
        { title: 'Good units', text: `${count(units)} less ${pct}% = ${count(good)}` },
        { title: 'Each', text: `${rupees(cost)} ÷ ${count(good)} = ${rupees(unit)}` },
      ],
      explanation: `The batch cost ${rupees(cost)}, and its ${count(good)} good units bear all of it: ${rupees(unit)} each.`,
      answer: unit,
      errors: [
        err(cost / units, 'Divided by all the units made.', 'Rejected units have no value, so the good ones bear the cost.', true),
        err((cost - setUp) / good, 'Left out the set-up cost.', 'It is part of the cost of the batch.'),
        err((cost - hours * rate) / good, 'Left out the works overheads.', 'Works cost includes them.'),
        err((cost * (100 + pct)) / (100 * good), 'Added the cost of the rejected units again.', 'It is already in the cost of the batch.'),
        err(cost / (units * (1 - (2 * pct) / 100)), 'Took the rejected units off twice.', 'They are left out once.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, s = NaN, wage = NaN, rate = NaN] = amounts(q);
    return (m + s + grab(q, /took (\d+) labour/) * (wage + rate)) / (grab(q, /for ([\d,]+) /) * (1 - (percents(q)[0] ?? NaN) / 100));
  },
});

const biggerBatch = figureTemplate({
  id: 'C18.unit-cost-in-a-bigger-batch',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const small = 100 * rng.int(2, 8);
    const times = rng.pick([2, 3, 4]);
    const share = times * rng.int(6, 18);
    const run = rng.int(60, 200);
    const setUp = small * share;
    const unit = run + share;
    const answer = run + share / times;
    return {
      text: `In batches of ${count(small)}, one of the ${part} made by ${f} costs ${rupees(unit)}. This includes a share of the set-up cost, which is ${rupees(setUp)} a batch. What will one unit cost in batches of ${count(small * times)}?`,
      conventions: ['The set-up cost of a batch does not depend on its size, and all other cost is the same for every unit.'],
      hints: ['How much set-up cost is in the present unit cost?', 'Only that part changes with the batch size.'],
      working: [
        { title: 'Set-up in a unit now', text: `${rupees(setUp)} ÷ ${count(small)} = ${rupees(share)}` },
        { title: 'Other cost of a unit', text: `${rupees(unit)} − ${rupees(share)} = ${rupees(run)}` },
        { title: 'In the bigger batch', text: `${rupees(run)} + ${rupees(setUp)} ÷ ${count(small * times)} = ${rupees(answer)}` },
      ],
      explanation: `The set-up is spread over ${times} times as many units, so a unit costs ${rupees(answer)}.`,
      answer,
      errors: [
        err(run, 'Left the set-up cost out altogether.', 'It is smaller for each unit, but it does not vanish.', true),
        err(unit - share / times, 'Took off the new share in place of the change in the share.', `The share falls from ${rupees(share)} to ${rupees(share / times)}.`),
        err(unit + share / times, 'Added the new share to the old unit cost.', 'The old unit cost already holds a share of the set-up.'),
        err(unit, 'Thought the unit cost stays the same.', 'The same set-up cost is spread over more units.'),
        err(run - share / times, 'Took off the new share after taking off the old one.', 'The new share is added to the other cost.'),
        err(run - share, 'Took the old share off twice.', 'It is in the present unit cost only once.'),
      ],
    };
  },
  check: (q) => {
    const [unit = NaN, setUp = NaN] = amounts(q);
    const [a, b] = [grab(q, /^In batches of ([\d,]+)/), grab(q, /cost in batches of ([\d,]+)/)];
    return unit - setUp / a + setUp / b;
  },
});

// ---------------------------------------------------------------- c6 and c7: set-up, carrying cost, economic batch

/** Demand, set-up and carrying cost whose economic batch is a round number that is made a whole number of times a year. */
function ebqCase(rng: Rng) {
  const runs = rng.pick([4, 5, 6, 8, 10, 12, 15, 16, 20]);
  const size = 20 * rng.int(15, 120);
  const carrying = rng.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
  const setUp = (carrying * size) / (2 * runs);
  if (!Number.isInteger(setUp) || setUp < 100) return null;
  return { runs, size, carrying, setUp, demand: runs * size };
}

const setUpsAYear = figureTemplate({
  id: 'C18.set-up-cost-of-a-year',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const batches = rng.pick([6, 8, 10, 12, 15, 16, 20, 24]);
    const size = 100 * rng.int(4, 30);
    const [men, wage, machine] = [rng.int(2, 6), rng.step(90, 180, 10), 50 * rng.int(4, 24)];
    const one = men * wage + machine;
    return {
      text: `${f} needs ${count(batches * size)} ${part} a year and makes them in batches of ${count(size)}. Each set-up takes ${men} hours of a fitter paid ${rupees(wage)} an hour, and trial pieces and machine time worth ${rupees(machine)}. What is the set-up cost of the year?`,
      hints: ['How many batches are made in the year?', 'What does one set-up cost?'],
      working: [
        { title: 'Batches', text: `${count(batches * size)} ÷ ${count(size)} = ${batches}` },
        { title: 'One set-up', text: `${men} × ${rupees(wage)} + ${rupees(machine)} = ${rupees(one)}` },
        { title: 'The year', text: `${batches} × ${rupees(one)} = ${rupees(batches * one)}` },
      ],
      explanation: `${batches} set-ups at ${rupees(one)} cost ${rupees(batches * one)}. Bigger batches would need fewer set-ups.`,
      answer: batches * one,
      errors: [
        err(batches * men * wage, 'Left out the trial pieces and machine time.', 'They are used up in every set-up.', true),
        err(batches * machine, 'Left out the fitter’s wages.', 'The hours spent on the set-up are part of its cost.'),
        err(batches * men * wage + machine, 'Counted the trial pieces and machine time only once in the year.', 'They are used in each set-up.'),
        err((batches + 1) * one, 'Counted one set-up too many.', 'The year’s need divided by the batch size gives the number of set-ups.'),
        err((batches - 1) * one, 'Counted one set-up too few.', 'The first batch needs a set-up too.'),
      ],
    };
  },
  check: (q) => {
    const [wage = NaN, machine = NaN] = amounts(q);
    return (grab(q, /needs ([\d,]+)/) / grab(q, /batches of ([\d,]+)/)) * (grab(q, /takes (\d+) hours/) * wage + machine);
  },
});

const yearlyCost = figureTemplate({
  id: 'C18.set-up-and-carrying-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const batches = rng.pick([4, 5, 6, 8, 10, 12]);
    const size = 100 * rng.int(4, 30);
    const setUp = 50 * rng.int(6, 40);
    const month = rng.pick([0.5, 1, 1.5, 2]);
    const demand = batches * size;
    const p = batchPlan(demand, setUp, month * 12, size);
    const say = month === 0.5 ? '50 paise' : month === 1.5 ? '₹ 1.50' : rupees(month);
    return {
      text: `${f} makes ${part} in batches of ${count(size)} to meet a need of ${count(demand)} a year. A set-up costs ${rupees(setUp)}. Holding one unit in stock costs ${say} a month. What do set-up and carrying together cost in a year?`,
      conventions: [EVEN],
      hints: ['Work out the two costs one at a time.', 'Carrying cost is given for a month.'],
      working: [
        { title: 'Set-up', text: `${count(demand)} ÷ ${count(size)} = ${batches} batches × ${rupees(setUp)} = ${rupees(p.setUp)}` },
        { title: 'Carrying', text: `${count(size)} ÷ 2 = ${count(size / 2)} units × ${rupees(month * 12)} a year = ${rupees(p.carrying)}` },
        { title: 'Together', text: `${rupees(p.setUp)} + ${rupees(p.carrying)} = ${rupees(p.total)}` },
      ],
      explanation: `${batches} set-ups cost ${rupees(p.setUp)}, and an average stock of ${count(size / 2)} units costs ${rupees(p.carrying)} to hold: ${rupees(p.total)}.`,
      answer: p.total,
      errors: [
        err(p.setUp + 2 * p.carrying, 'Took the whole batch as the average stock.', 'Stock falls from a full batch to nothing, so on average half a batch is held.', true),
        err(p.setUp + p.carrying / 12, 'Took the carrying cost of one month.', 'The set-up cost is for a year, so the carrying cost must be too.'),
        err(p.setUp, 'Left out the carrying cost.', 'The units wait in stock and cost money to hold.'),
        err(p.carrying, 'Left out the set-up cost.', 'Every batch needs a set-up.'),
        err(setUp + p.carrying, 'Counted one set-up for the year.', `${batches} batches need ${batches} set-ups.`),
        err(p.total + setUp, 'Counted one set-up too many.', 'The year’s need divided by the batch size gives the number of set-ups.'),
        err(2 * p.setUp + p.carrying, 'Counted two set-ups for each batch.', 'A batch is set up once.'),
      ],
    };
  },
  check: (q) => {
    const [size, demand] = [grab(q, /batches of ([\d,]+)/), grab(q, /need of ([\d,]+)/)];
    const setUp = grab(q, /set-up costs ₹ ([\d,]+)/i);
    const month = q.prompt.text.includes('50 paise') ? 0.5 : grab(q, /in stock costs ₹ ([\d.]+) a month/);
    return (demand / size) * setUp + size * 6 * month;
  },
});

const ebq = figureTemplate({
  id: 'C18.economic-batch-quantity',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const c = ebqCase(rng);
    const pct = rng.pick([5, 8, 10, 12, 15, 20]);
    if (c === null) return null;
    const cost = (c.carrying * 100) / pct;
    if (!Number.isInteger(cost)) return null;
    const root = (x: number) => Math.sqrt(x);
    return {
      text: `${f} needs ${count(c.demand)} ${part} a year. Setting up for a batch costs ${rupees(c.setUp)}. A unit costs ${rupees(cost)} to make, and carrying it in stock costs ${pct}% of that a year. What is the economic batch quantity?`,
      conventions: [EVEN],
      hints: ['Find the carrying cost of one unit for a year in rupees.', 'Take the square root of 2 × demand × set-up cost ÷ carrying cost.'],
      working: [
        { title: 'Carrying cost of a unit', text: `${pct}% of ${rupees(cost)} = ${rupees(c.carrying)} a year` },
        { title: 'Under the root', text: `2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.carrying} = ${count(c.size * c.size)}` },
        { title: 'Economic batch', text: `√${count(c.size * c.size)} = ${count(c.size)} units` },
      ],
      explanation: `At ${count(c.size)} units the set-up cost of the year equals the carrying cost, and the two together are at their lowest.`,
      answer: economicBatch(c.demand, c.setUp, c.carrying),
      errors: [
        err(root((c.demand * c.setUp) / c.carrying), 'Left out the 2 in the formula.', 'It comes from the average stock, which is half a batch.', true),
        err(root((2 * c.demand * c.setUp) / cost), 'Used the full cost of a unit as the carrying cost.', `Only ${pct}% of it is the cost of holding a unit for a year.`),
        err(root((4 * c.demand * c.setUp) / c.carrying), 'Doubled the demand twice.', 'The formula holds the 2 once.'),
        err(root((2 * c.demand * c.setUp) / pct), 'Used the percentage as if it were rupees.', `The carrying cost is ${pct}% of the cost of a unit.`),
        err(root((c.demand * c.setUp) / (2 * c.carrying)), 'Divided by 2 in place of multiplying.', 'Demand is doubled in the formula.'),
      ],
    };
  },
  check: (q) => {
    const [setUp = NaN, cost = NaN] = amounts(q);
    return Math.sqrt((200 * grab(q, /needs ([\d,]+)/) * setUp) / (cost * (percents(q)[0] ?? NaN)));
  },
});

const extraCost = figureTemplate({
  id: 'C18.extra-cost-of-another-batch-size',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, part] = [pickWorkshop(rng), pickPart(rng)];
    const c = ebqCase(rng);
    // At twice or half the best size, one of the two costs alone changes by exactly the saving.
    const times = rng.pick([2.5, 3, 4, 0.25, 0.4]);
    if (c === null || !Number.isInteger(Math.round((c.runs / times) * 1e6) / 1e6)) return null;
    const other = Math.round(c.size * times);
    const best = batchPlan(c.demand, c.setUp, c.carrying, c.size);
    const now = batchPlan(c.demand, c.setUp, c.carrying, other);
    const answer = now.total - best.total;
    return {
      text: `${f} needs ${count(c.demand)} ${part} a year and makes them in batches of ${count(other)}. A set-up costs ${rupees(c.setUp)}, and holding a unit in stock costs ${rupees(c.carrying)} a year. How much could the firm save in a year by moving to the economic batch quantity?`,
      conventions: [EVEN],
      hints: ['Find the economic batch quantity first.', 'Compare set-up and carrying cost together at the two sizes.'],
      working: [
        { title: 'Economic batch', text: `√(2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.carrying}) = ${count(c.size)} units` },
        { title: `At ${count(other)} units`, text: `${count(now.batches)} set-ups ${rupees(now.setUp)} + carrying ${rupees(now.carrying)} = ${rupees(now.total)}` },
        { title: `At ${count(c.size)} units`, text: `${count(best.batches)} set-ups ${rupees(best.setUp)} + carrying ${rupees(best.carrying)} = ${rupees(best.total)}` },
        { title: 'Saving', text: `${rupees(now.total)} − ${rupees(best.total)} = ${rupees(answer)}` },
      ],
      explanation: `The present size costs ${rupees(now.total)} a year and the economic batch ${rupees(best.total)}, so ${rupees(answer)} can be saved.`,
      answer,
      errors: [
        err(Math.abs(now.carrying - best.carrying), 'Compared only the carrying cost.', 'The set-up cost changes as well, in the other direction.', true),
        err(Math.abs(now.setUp - best.setUp), 'Compared only the set-up cost.', 'The carrying cost changes as well, in the other direction.'),
        err(best.total, 'Gave the yearly cost at the economic batch.', 'The saving is the difference between the two totals.'),
        err(now.total, 'Gave the yearly cost at the present size.', 'The saving is the difference between the two totals.'),
        err(Math.abs(now.setUp + 2 * now.carrying - best.setUp - 2 * best.carrying), 'Took the whole batch as the average stock.', 'On average half a batch is in stock.'),
      ],
    };
  },
  check: (q) => {
    const [demand, size] = [grab(q, /needs ([\d,]+)/), grab(q, /batches of ([\d,]+)/)];
    const [setUp = NaN, hold = NaN] = amounts(q);
    // At the economic batch the two costs together are √(2 × demand × set-up × carrying).
    return (demand / size) * setUp + (size * hold) / 2 - Math.sqrt(2 * demand * setUp * hold);
  },
});

// ---------------------------------------------------------------- c8: jobs in progress

const jobsInProgress = figureTemplate({
  id: 'C18.work-in-progress-of-jobs',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickWorkshop(rng), pickMonth(rng)];
    const first = rng.int(201, 880);
    const jobs = [0, 1, 2].map((i) => ({ no: first + i, brought: i === 2 ? 0 : 500 * rng.int(6, 30), material: 500 * rng.int(8, 40), wages: 500 * rng.int(6, 30) }));
    const oh = rng.pick([40, 60, 80, 120]);
    const open = rng.pick([1, 2]);
    const of = (j: (typeof jobs)[number]) => j.brought + j.material + (j.wages * (100 + oh)) / 100;
    const left = jobs.filter((_, i) => i >= open);
    const done = jobs.filter((_, i) => i < open);
    const answer = left.reduce((t, j) => t + of(j), 0);
    const list = (xs: typeof jobs) => xs.map((j) => String(j.no)).join(' and ');
    return {
      text: `${f} worked on three jobs in ${m}. Works overheads are charged at ${oh}% of direct wages. ${done.length === 1 ? `Only Job ${list(done)} was` : `Jobs ${list(done)} were`} finished by the end of the month. What is the value of work in progress at that date?`,
      tables: [table(['Particulars', ...jobs.map((j) => `Job ${j.no}`)], [
        ['Cost brought forward', ...jobs.map((j) => (j.brought === 0 ? 'Nil' : rupees(j.brought)))],
        ['Material in the month', ...jobs.map((j) => rupees(j.material))],
        ['Direct wages in the month', ...jobs.map((j) => rupees(j.wages))],
      ])],
      conventions: ['The cost brought forward already includes overheads.', 'Work in progress is valued at works cost.'],
      hints: ['Which cost sheets are still open?'],
      working: left.map((j) => ({ title: `Job ${j.no}`, text: `${j.brought > 0 ? `${rupees(j.brought)} + ` : ''}${rupees(j.material)} + ${rupees(j.wages)} + ${oh}% of wages ${rupees((j.wages * oh) / 100)} = ${rupees(of(j))}` })),
      explanation: `The cost sheets still open add up to ${rupees(answer)}. The cost of finished jobs has moved to finished goods.`,
      answer,
      errors: [
        err(answer - left.reduce((t, j) => t + (j.wages * oh) / 100, 0), 'Left out the works overheads of the month.', 'They are part of works cost, though the job is not finished.', true),
        err(done.reduce((t, j) => t + of(j), 0), 'Valued the finished jobs.', 'They have left work in progress.'),
        err(jobs.reduce((t, j) => t + of(j), 0), 'Took all three jobs.', 'Finished jobs are no longer in progress.'),
        err(answer - left.reduce((t, j) => t + j.wages, 0), 'Added the overheads but not the wages.', 'Direct wages are part of prime cost.'),
        err(answer - left.reduce((t, j) => t + j.brought, 0), 'Left out the cost brought forward.', 'Cost of earlier months stays with the job until it is finished.'),
        err(answer + left.reduce((t, j) => t + (j.brought * oh) / 100, 0), 'Charged overheads again on the cost brought forward.', 'That cost already includes overheads.'),
      ],
    };
  },
  check: (q) => {
    const head = q.prompt.tables?.[0]?.head ?? [];
    const finished = [...(/(?:Only Job|Jobs) ([\d and]+) (?:was|were) finished/.exec(q.prompt.text)?.[1] ?? '').matchAll(/\d+/g)].map((m) => `Job ${m[0]}`);
    const rate = 1 + (percents(q)[0] ?? NaN) / 100;
    return [1, 2, 3].filter((c) => !finished.includes(head[c] ?? '')).reduce((t, c) => {
      const brought = cell(q, 'Cost brought forward', c) === 'Nil' ? 0 : readNumber(cell(q, 'Cost brought forward', c));
      return t + brought + val(q, 'Material in the month', c) + val(q, 'Direct wages in the month', c) * rate;
    }, 0);
  },
});

export const figureTemplates: Template[] = [
  machineHours, departments, priceOnSales, primeBackwards, quotation, normalSpoilage, abnormalSpoilage, rework,
  batchUnit, batchRejects, biggerBatch, setUpsAYear, yearlyCost, ebq, extraCost, jobsInProgress,
].map((t) => twoMarks(t));
