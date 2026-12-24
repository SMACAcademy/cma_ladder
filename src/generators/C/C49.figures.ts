/**
 * C49 figure templates: controllable cost, flexed budgets for the manager of a cost centre, reports
 * that climb the levels, segment statements, and what one centre should bear for the acts of another.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickFirm, readNumber, rupees, sum, val, withRetries } from './costing.shared';
import { signedErrors, twoMarks } from './C22.shared';
import { way } from './C25.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const TRIES = 400;
const FLIP = { mistake: 'Read the direction the wrong way round.', why: 'Spending above the allowance is adverse, and spending below it is favourable.' };
const VARIES = 'Variable cost moves in proportion to output.';

// ---------------------------------------------------------------- c3: controllable cost

const controllable = figureTemplate({
  id: 'C49.controllable-cost-in-total',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [shop, wages, stores, power, pay, rent, dep] = [rng.int(150, 700), rng.int(100, 500), rng.int(20, 90), rng.int(15, 80), rng.int(35, 70), rng.int(20, 95), rng.int(25, 120)].map((x) => x * 1000) as [number, number, number, number, number, number, number];
    const answer = shop + wages + stores + power;
    return {
      text: `The machine shop of ${f} is run by a foreman. The foreman decides how material, stores and power are used and how many hours the operators work. The works manager fixes the pay of the foreman and buys the machines. Which total should the foreman’s report show as controllable by the foreman?`,
      tables: [table(['Cost of the machine shop', 'Amount'], rng.shuffle([['Material used', rupees(shop)], ['Wages of operators', rupees(wages)], ['Stores used', rupees(stores)], ['Power used', rupees(power)], ['Salary of the foreman', rupees(pay)], ['Share of factory rent', rupees(rent)], ['Depreciation of machines', rupees(dep)]]))],
      hints: ['Which of these can the foreman change by the way the shop is run?'],
      working: [{ title: 'Controllable by the foreman', text: `${[shop, wages, stores, power].map(rupees).join(' + ')} = ${rupees(answer)}` }, { title: 'Left out', text: 'Salary of the foreman, share of rent, depreciation' }],
      explanation: 'The foreman controls material, operators’ hours, stores and power. Others decide on salary, rent and machines.',
      answer,
      errors: [
        err(answer + pay, 'Included the salary of the foreman.', 'It belongs to the shop alone, but the works manager fixes it.', true),
        err(answer + dep, 'Included the depreciation.', 'The works manager decides which machines are bought.'),
        err(answer - power, 'Left out the power.', 'The foreman decides how the machines are run, and so how much power is used.'),
        err(answer - stores, 'Left out the stores.', 'The foreman decides how they are used.'),
        err(answer - stores - power, 'Took material and wages only.', 'Overheads can be controllable too.'),
        err(answer + pay + rent + dep, 'Added up every cost of the shop.', 'Three of them are decided by others.'),
      ],
    };
  },
  check: (q) => ['Material used', 'Wages of operators', 'Stores used', 'Power used'].reduce((s, l) => s + val(q, l), 0),
});

const blame = figureTemplate({
  id: 'C49.extra-cost-that-stays-with-the-foreman',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const wage = 20 * rng.int(6, 20);
    const [rush, broken, plan] = [rng.int(20, 90), rng.int(15, 70), rng.int(15, 80)];
    const [bad, care] = [rng.int(10, 60), rng.int(10, 60)];
    const cost = 10 * rng.int(20, 90);
    const scrap = 10 * rng.int(2, Math.max(3, Math.floor(cost / 40)));
    const premium = wage / 2;
    const answer = plan * premium + care * (cost - scrap);
    if (bad === care || new Set([rush, broken, plan]).size < 3) return null;
    return {
      text: `In June the assembly shop of ${f} worked overtime and spoiled some units, for the reasons below. Operators earn ${rupees(wage)} an hour and are paid 1½ times this rate for overtime. A unit has cost ${rupees(cost)} when it is spoiled, and is sold as scrap for ${rupees(scrap)}. How much of the overtime premium and of the loss on spoiled units should stay in the report of the assembly foreman?`,
      tables: [
        table(['Reason for overtime', 'Hours'], [['Rush order taken by the sales manager', count(rush)], ['Breakdown after poor work by the repair shop', count(broken)], ['Work wrongly planned by the foreman', count(plan)]]),
        table(['Reason for spoiling', 'Units'], [['Faulty parts bought by the purchase office', count(bad)], ['Careless work in the assembly shop', count(care)]]),
      ],
      conventions: ['The normal pay for the overtime hours is a cost of the units made. Only the premium is an extra cost.'],
      hints: ['Who caused each item?', 'The premium is only the extra half.'],
      working: [
        { title: 'Overtime premium', text: `${plan} hours × ${rupees(premium)} = ${rupees(plan * premium)}` },
        { title: 'Spoiled units', text: `${care} × (${rupees(cost)} − ${rupees(scrap)}) = ${rupees(care * (cost - scrap))}` },
        { title: 'Stays with the foreman', text: rupees(answer) },
      ],
      explanation: 'The foreman answers for wrong planning and careless work. Sales, the repair shop and the purchase office answer for the rest.',
      answer,
      errors: [
        err((rush + broken + plan) * premium + (bad + care) * (cost - scrap), 'Left every extra cost with the shop where it arose.', 'Cost goes to the centre that caused it, not to the place where it was seen.', true),
        err(plan * wage * 1.5 + care * (cost - scrap), 'Took the whole overtime pay as extra cost.', 'Only the extra half is the premium.'),
        err(plan * premium + care * cost, 'Forgot what the scrap brings in.', 'The loss on a unit is its cost less the sale of scrap.'),
        err(plan * premium, 'Left out the units spoiled by careless work.', 'They are the foreman’s responsibility too.'),
        err(care * (cost - scrap), 'Left out the overtime caused by wrong planning.', 'The foreman planned that work.'),
        err(rush * premium + bad * (cost - scrap), 'Took the items that other managers caused.', 'Those are the ones to be taken out of the report.'),
      ],
    };
  },
  check: (q) => {
    const [wage = NaN, cost = NaN, scrap = NaN] = amounts(q);
    return (val(q, 'Work wrongly planned by the foreman') * wage * 3) / 2 - val(q, 'Work wrongly planned by the foreman') * wage + val(q, 'Careless work in the assembly shop') * (cost - scrap);
  },
});

// ---------------------------------------------------------------- c4: the report of a cost centre

const allowance = computedTextTemplate({
  id: 'C49.cost-against-the-allowance',
  conceptId: 'c4',
  difficulty: 'easy',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const plan = 100 * rng.int(20, 80);
    const made = plan + 100 * rng.pick([-12, -10, -8, -6, -5, -4, 4, 5, 6, 8, 10, 12]);
    const rate = rng.int(8, 40);
    const fixed = 1000 * rng.int(20, 90);
    const flexed = rate * made + fixed;
    // Gaps from about half to twice the change in the allowance, on either side.
    const actual = flexed + (rng.bool() ? 100 : -100) * Math.round((Math.abs(made - plan) * rate * rng.int(5, 20)) / 1000);
    const answer = flexed - actual;
    if (made < 0.7 * plan || Math.abs(answer) < 1000) return null;
    const errors = signedErrors(rng, answer, [
      err(rate * plan + fixed - actual, 'Compared the actual cost with the budget for the planned output.', `The shop packed ${count(made)} units, so its variable allowance is for that number.`, true),
      err(((rate * plan + fixed) * made) / plan - actual, 'Changed the fixed cost with output too.', 'Fixed cost stays the same.'),
      err((made - plan) * rate, 'Compared the two budgets.', 'The question is about what was spent.'),
      err(Math.round((rate * plan * plan) / made) + fixed - actual, 'Flexed the variable cost the wrong way.', 'More units allow more variable cost, and fewer units allow less.'),
    ], way, FLIP);
    if (errors === null) return null;
    return {
      text: `The budget of the packing shop of ${f} for June was ${rupees(rate * plan)} of variable cost and ${rupees(fixed)} of fixed cost, for ${count(plan)} units. The shop packed ${count(made)} units and spent ${rupees(actual)}. All of these costs are controllable by the foreman. What variance should the foreman’s report show?`,
      conventions: [VARIES, 'The report uses a budget flexed to the actual output.'],
      hints: ['What should the units actually packed have cost?'],
      working: [
        { title: 'Allowance', text: `${rupees(rate * plan)} ÷ ${count(plan)} × ${count(made)} + ${rupees(fixed)} = ${rupees(flexed)}` },
        { title: 'Variance', text: `${rupees(flexed)} against ${rupees(actual)} = ${way(answer)}` },
      ],
      explanation: `For ${count(made)} units the shop was allowed ${rupees(flexed)} and it spent ${rupees(actual)}.`,
      correct: way(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [v = NaN, fixed = NaN, actual = NaN] = amounts(q);
    return way(Math.round((v * grab(q, /packed ([\d,]+) units/)) / grab(q, /for ([\d,]+) units\./) + fixed - actual));
  },
});

const LINES = ['Direct material (variable)', 'Direct wages (variable)', 'Stores and power (variable)', 'Repairs ordered by the foreman (fixed)', 'Share of factory rent (fixed)'] as const;

const foreman = computedTextTemplate({
  id: 'C49.controllable-variance-of-a-foreman',
  conceptId: 'c4',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const plan = 1000 * rng.int(4, 12);
    const up = rng.pick([-20, -10, 10, 20]);
    const made = (plan * (100 + up)) / 100;
    const rates = [rng.int(12, 40), rng.int(8, 25), rng.int(3, 9)];
    const [repairs, rent] = [1000 * rng.int(10, 40), 1000 * rng.int(20, 60)];
    const budget = [...rates.map((r) => r * plan), repairs, rent];
    const flexed = [...rates.map((r) => r * made), repairs, rent];
    const actual = flexed.map((b, i) => b + 100 * rng.int(i === 4 ? 10 : -60, 60));
    const gap = (xs: readonly number[], n: number) => sum(xs.slice(0, n)) - sum(actual.slice(0, n));
    const answer = gap(flexed, 4);
    if (Math.abs(answer) < 1000 || actual.some((a) => a <= 0)) return null;
    const errors = signedErrors(rng, answer, [
      err(gap(budget, 4), 'Compared the actual cost with the budget for the planned output.', `The shop made ${count(made)} units. Variable cost has to be allowed for that number.`, true),
      err(gap(flexed, 5), 'Included the share of rent.', 'The foreman has no say in the factory rent.'),
      err(gap(flexed, 3), 'Left the repairs out because they are fixed.', 'The foreman orders them. A fixed cost can be controllable.'),
      err(gap(flexed.map((b, i) => (i === 3 ? (b * (100 + up)) / 100 : b)), 4), 'Flexed the repairs as well.', 'Only variable cost moves with output.'),
      err(gap(budget, 5), 'Took the total of the original report.', 'The budget has to be flexed, and the rent left out.'),
    ], way, FLIP);
    if (errors === null) return null;
    return {
      text: `The figures below are for the moulding shop of ${f}. The budget was for ${count(plan)} units, and ${count(made)} units were made. Everything except the rent is controllable by the foreman. What total variance should the foreman answer for?`,
      tables: [table(['Cost', `Budget for ${count(plan)} units`, `Actual for ${count(made)} units`], LINES.map((l, i) => [l, rupees(budget[i] as number), rupees(actual[i] as number)]))],
      conventions: [VARIES, 'The variance is measured against a budget flexed to the actual output.'],
      hints: ['Flex the variable lines only.', 'Which line does not belong in the total?'],
      working: [
        { title: 'Allowance for actual output', text: `${LINES.slice(0, 3).map((_, i) => rupees(flexed[i] as number)).join(' + ')} + ${rupees(repairs)} = ${rupees(sum(flexed.slice(0, 4)))}` },
        { title: 'Actual controllable cost', text: `${actual.slice(0, 4).map(rupees).join(' + ')} = ${rupees(sum(actual.slice(0, 4)))}` },
        { title: 'Variance', text: way(answer) },
      ],
      explanation: `The foreman was allowed ${rupees(sum(flexed.slice(0, 4)))} for ${count(made)} units and spent ${rupees(sum(actual.slice(0, 4)))} on the costs under the foreman’s control.`,
      correct: way(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const ratio = grab(q, /and ([\d,]+) units were made/) / grab(q, /was for ([\d,]+) units/);
    return way(Math.round(sum(LINES.slice(0, 4).map((l, i) => val(q, l, 1) * (i < 3 ? ratio : 1) - val(q, l, 2)))));
  },
});

const usage = computedTextTemplate({
  id: 'C49.material-variance-for-the-foreman',
  conceptId: 'c4',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const plan = 100 * rng.int(15, 60);
    const made = plan + 100 * rng.pick([-5, -4, -3, 3, 4, 5]);
    const per = rng.pick([2, 3, 4, 5]);
    const price = 10 * rng.int(4, 25);
    const paid = price + rng.pick([-6, -5, -4, 4, 5, 6, 8]);
    const allowed = made * per;
    const poor = 10 * rng.int(4, 40);
    const used = allowed + 10 * rng.int(-40, 70);
    const answer = (allowed - (used - poor)) * price;
    if (made < 0.7 * plan || Math.abs(answer) < 1000 || used === allowed) return null;
    const errors = signedErrors(rng, answer, [
      err((allowed - used) * price, 'Left the kilograms spoiled by poor material with the foreman.', 'The purchase office chose that material, so the waste goes to its report.', true),
      err(allowed * price - used * paid, 'Took the whole difference in material cost.', 'It also holds the price paid, which the purchase office controls.'),
      err((allowed - (used - poor)) * paid, 'Valued the kilograms at the price paid.', 'At standard price, the foreman’s figure does not move with the acts of the purchase office.'),
      err((plan * per - (used - poor)) * price, 'Allowed material for the planned output.', `${count(made)} units were made.`),
      err((allowed - used - poor) * price, 'Moved the poor material the wrong way.', 'Taking it out lowers the quantity that the foreman answers for.'),
    ], way, FLIP);
    if (errors === null) return null;
    return {
      text: `At ${f} the foreman controls how material is used, and the purchase office chooses suppliers and prices. A unit should take ${per} kg at ${rupees(price)} a kg. The plan was ${count(plan)} units, and ${count(made)} units were made. The shop used ${count(used)} kg, bought at ${rupees(paid)} a kg. Of these, ${count(poor)} kg were wasted only because the material was of poor quality. What material variance belongs in the foreman’s report?`,
      conventions: ['Usage is valued at the standard price.'],
      hints: ['Leave out price, and leave out waste that the foreman could not prevent.'],
      working: [
        { title: 'Allowed', text: `${count(made)} × ${per} = ${count(allowed)} kg` },
        { title: 'Used under the foreman’s control', text: `${count(used)} − ${count(poor)} = ${count(used - poor)} kg` },
        { title: 'Variance', text: `${count(Math.abs(allowed - used + poor))} kg × ${rupees(price)} = ${way(answer)}` },
      ],
      explanation: `The foreman was allowed ${count(allowed)} kg and answers for ${count(used - poor)} kg. Price and poor quality belong to the purchase office.`,
      correct: way(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const answerable = grab(q, /used ([\d,]+) kg/) - grab(q, /these, ([\d,]+) kg/);
    return way((grab(q, /and ([\d,]+) units were made/) * grab(q, /take (\d+) kg/) - answerable) * (amounts(q)[0] ?? NaN));
  },
});

// ---------------------------------------------------------------- c5: reports that climb the levels

const missing = computedTextTemplate({
  id: 'C49.variance-missing-from-a-report',
  conceptId: 'c5',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const budget = [0, 1, 2, 3].map((i) => 1000 * rng.int(i === 3 ? 40 : 120, i === 3 ? 110 : 480));
    const gaps = [0, 1, 2, 3].map(() => 100 * rng.int(-90, 90));
    const [a, answer, c, own] = gaps as [number, number, number, number];
    const total = sum(gaps);
    if (gaps.some((g) => Math.abs(g) < 800) || Math.abs(total) < 500) return null;
    const actual = sum(budget) - total;
    const errors = signedErrors(rng, answer, [
      err(answer + own, 'Left out the variance of the manager’s own office.', 'The report holds the manager’s own costs beside those of the foremen.', true),
      err(total, 'Gave the variance of the whole report.', 'The other three lines explain part of it.'),
      err(total + a + c + own, 'Added the other variances to the total.', 'They have to be taken away from the total to leave the missing one.'),
      err(total - (Math.abs(a) + Math.abs(c) + Math.abs(own)), 'Took every variance as favourable.', 'Adverse variances have to be set off against favourable ones.'),
      err(total + Math.abs(a) + Math.abs(c) + Math.abs(own), 'Took every variance as adverse.', 'Adverse variances have to be set off against favourable ones.'),
    ], way, FLIP);
    if (errors === null) return null;
    return {
      text: `The report to the production manager of ${f} for June has one line that cannot be read. The total actual cost in the report is ${rupees(actual)}. What was the variance of the assembly shop?`,
      tables: [table(['Controllable cost', 'Budget', 'Variance'], [['Cutting shop', rupees(budget[0] as number), way(a)], ['Assembly shop', rupees(budget[1] as number), '?'], ['Finishing shop', rupees(budget[2] as number), way(c)], ['Production manager’s own office', rupees(budget[3] as number), way(own)]])],
      hints: ['Find the total variance first.', 'Give a sign to each variance.'],
      working: [
        { title: 'Total variance', text: `${rupees(sum(budget))} against ${rupees(actual)} = ${way(total)}` },
        { title: 'Other three lines', text: way(a + c + own) },
        { title: 'Assembly shop', text: way(answer) },
      ],
      explanation: `The variances of the four lines add up to ${way(total)}, so the assembly shop must have ${way(answer)}.`,
      correct: way(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const known = rows.filter((r) => r[2] !== '?').map((r) => (/adverse/.test(r[2] ?? '') ? -1 : 1) * readNumber(r[2]));
    return way(sum(rows.map((r) => readNumber(r[1]))) - (amounts(q)[0] ?? NaN) - sum(known));
  },
});

const corrected = computedTextTemplate({
  id: 'C49.variance-after-corrections',
  conceptId: 'c5',
  difficulty: 'complex',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const budget = 1000 * rng.int(180, 600);
    const shown = 100 * rng.int(-280, 60);
    const [wages, bill, back, office] = [100 * rng.int(20, 90), 100 * rng.int(15, 80), 100 * rng.int(10, 60), 100 * rng.int(30, 120)];
    const answer = shown + wages - bill + back + office;
    if (Math.abs(shown) < 1000 || Math.abs(answer) < 1000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer - office, 'Left the share of head office in the shop’s cost.', 'The foreman cannot control it, and no budget was given for it.', true),
      err(shown - wages + bill - back - office, 'Made every correction in the wrong direction.', 'Taking a cost out of the shop makes its variance better, and adding one makes it worse.'),
      err(answer + 2 * bill, 'Took the power bill out of the cost.', 'It had not been entered, so it has to be added.'),
      err(answer - 2 * back, 'Added the returned material to the cost.', 'Material that went back to the store was not used by the shop.'),
      err(answer - 2 * wages, 'Added the wages of the other shop.', 'They were charged to the grinding shop by mistake and have to come out.'),
      err(shown, 'Left the report as it was.', 'All four points change the cost for which the foreman answers.'),
    ], way, FLIP);
    if (errors === null) return null;
    return {
      text: `The report of the grinding shop of ${f} shows a flexed budget of ${rupees(budget)} and an actual cost of ${rupees(budget - shown)}. The foreman points out four things. Wages of ${rupees(wages)} belong to the drilling shop. A power bill of ${rupees(bill)} for the grinding shop has not been entered. Material of ${rupees(back)} was returned to the store, but the shop got no credit for it. The actual cost includes ${rupees(office)} as a share of head office cost, which the budget does not. What variance should the corrected report show?`,
      hints: ['Correct the actual cost first: what comes out, and what goes in?'],
      working: [
        { title: 'Corrected actual cost', text: `${rupees(budget - shown)} − ${rupees(wages)} + ${rupees(bill)} − ${rupees(back)} − ${rupees(office)} = ${rupees(budget - answer)}` },
        { title: 'Variance', text: `${rupees(budget)} against ${rupees(budget - answer)} = ${way(answer)}` },
      ],
      explanation: `The shop’s own controllable cost was ${rupees(budget - answer)} against an allowance of ${rupees(budget)}.`,
      correct: way(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [budget = NaN, actual = NaN, wages = NaN, bill = NaN, back = NaN, office = NaN] = amounts(q);
    return way(budget + wages + back + office - actual - bill);
  },
});

// ---------------------------------------------------------------- c6: segments

const segment = figureTemplate({
  id: 'C49.controllable-contribution-of-a-branch',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = 10_000 * rng.int(40, 150);
    const v = rng.pick([45, 50, 55, 60, 65]);
    const contribution = (sales * (100 - v)) / 100;
    const [local, set, share] = [1000 * rng.int(20, 90), 1000 * rng.int(25, 100), 1000 * rng.int(15, 70)];
    const answer = contribution - local;
    if (answer - set - share < 10_000) return null;
    return {
      text: `The manager of a branch of ${f} sets prices, hires sales staff and decides on local advertising. Head office owns the building of the branch. On what figure should the **manager** be judged?`,
      tables: [table(['Branch for the year', 'Amount'], [['Sales', rupees(sales)], ['Variable cost', rupees(sales - contribution)], ['Staff and local advertising (fixed)', rupees(local)], ['Depreciation and insurance of the building', rupees(set)], ['Share of head office cost', rupees(share)]])],
      hints: ['Stop at the last cost that the manager decides on.'],
      working: [
        { title: 'Contribution', text: `${rupees(sales)} − ${rupees(sales - contribution)} = ${rupees(contribution)}` },
        { title: 'Controllable contribution', text: `${rupees(contribution)} − ${rupees(local)} = ${rupees(answer)}` },
      ],
      explanation: 'The manager controls sales, variable cost, staff and advertising. The building and head office are matters for others.',
      answer,
      errors: [
        err(answer - set, 'Took the segment margin.', 'It judges the branch as a whole. The building is not in the hands of the manager.', true),
        err(contribution, 'Stopped at contribution.', 'The manager also decides on staff and advertising.'),
        err(answer - set - share, 'Took the net profit of the branch.', 'It holds costs that the manager cannot change.'),
        err(answer - share, 'Took off the share of head office cost.', 'The manager has no control over it.'),
      ],
    };
  },
  check: (q) => val(q, 'Sales') - val(q, 'Variable cost') - val(q, 'Staff and local advertising (fixed)'),
});

const B = ['A', 'B', 'C'] as const;
const topOf = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
const above = (i: number, n: number) => `Branch ${B[i as 0]}, ${rupees(n)} above budget`;

const manager = computedTextTemplate({
  id: 'C49.manager-who-did-best',
  conceptId: 'c6',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const contribution = [0, 1, 2].map(() => 1000 * rng.int(180, 520));
    const local = [0, 1, 2].map(() => 1000 * rng.int(30, 110));
    const set = [0, 1, 2].map(() => 1000 * rng.int(20, 90));
    const own = contribution.map((c, i) => c - (local[i] as number));
    const beat = [0, 1, 2].map(() => 1000 * rng.int(4, 60));
    const target = own.map((x, i) => x - (beat[i] as number));
    const margin = own.map((x, i) => x - (set[i] as number));
    const best = topOf(beat);
    const large = topOf(own);
    const third = [0, 1, 2].find((i) => i !== best && i !== large) as number;
    const order = [...beat].sort((x, y) => y - x) as [number, number, number];
    if (best === large || order[0] - order[1] < 4000 || new Set(beat).size < 3) return null;
    return {
      text: `Each branch manager of ${f} controls the sales, the variable cost and the local fixed cost of the branch. Head office decides on the buildings. Which manager did best against the budget, and by how much?`,
      tables: [table(['Year', 'A', 'B', 'C'], [['Contribution', ...contribution.map(rupees)], ['Local fixed cost', ...local.map(rupees)], ['Cost of the building', ...set.map(rupees)], ['Budgeted controllable contribution', ...target.map(rupees)]])],
      hints: ['Compare like with like: which actual figure matches the budgeted one?'],
      working: B.map((x, i) => ({ title: `Branch ${x}`, text: `${rupees(contribution[i] as number)} − ${rupees(local[i] as number)} = ${rupees(own[i] as number)}; budget ${rupees(target[i] as number)}; ${rupees(beat[i] as number)} above` })),
      explanation: `The manager of Branch ${B[best as 0]} beat the budget for controllable contribution by ${rupees(beat[best] as number)}, the most of the three. The building is not the manager’s concern.`,
      correct: above(best, beat[best] as number),
      errors: [
        err(above(large, beat[large] as number), 'Chose the branch with the largest controllable contribution.', 'A large branch may have had an easy budget. The question is how far the manager beat it.', true),
        rng.bool()
          ? err(above(best, (contribution[best] as number) - (target[best] as number)), 'Compared contribution before local fixed cost.', 'The budget is set after local fixed cost, so the actual figure must be too.')
          : err(above(large, (contribution[large] as number) - (target[large] as number)), 'Compared contribution before local fixed cost.', 'The budget is set after local fixed cost, so the actual figure must be too.'),
        margin[best]! - target[best]! > 0 && margin[best]! !== own[best]!
          ? err(above(best, (margin[best] as number) - (target[best] as number)), 'Took off the cost of the building.', 'Head office decides on it, and the budget does not hold it.')
          : err(above(third, beat[third] as number), 'Chose the wrong branch.', 'This manager beat the budget by less.'),
      ],
    };
  }, TRIES),
  check: (q) => {
    const beat = [1, 2, 3].map((c) => val(q, 'Contribution', c) - val(q, 'Local fixed cost', c) - val(q, 'Budgeted controllable contribution', c));
    return above(topOf(beat), Math.max(...beat));
  },
});

const change = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rupees(Math.abs(n))}`;

const advert = computedTextTemplate({
  id: 'C49.effect-of-a-local-campaign',
  conceptId: 'c6',
  difficulty: 'medium',
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const sales = 20_000 * rng.int(20, 80);
    const [up, v, ho] = [rng.pick([5, 8, 10, 12, 15]), rng.pick([55, 60, 65, 70]), rng.pick([4, 5, 6, 8])];
    const extra = (sales * up) / 100;
    const cost = 1000 * rng.int(8, 70);
    const answer = (extra * (100 - v)) / 100 - cost;
    if (!whole(extra) || Math.abs(answer) < 1500 || Math.abs(answer) > 0.05 * sales) return null;
    const errors = signedErrors(rng, answer, [
      err((extra * (100 - v - ho)) / 100 - cost, 'Took off the share of head office cost.', 'The manager does not control it. A larger share for this branch only means a smaller one for others.', true),
      err(extra - cost, 'Took the whole of the extra sales as gain.', `Variable cost takes ${v}% of them.`),
      err((extra * v) / 100 - cost, 'Took the variable part of the extra sales.', `What is left after variable cost is ${100 - v}%.`),
      err((extra * (100 - v)) / 100, 'Left out the cost of the campaign.', 'The campaign is a local fixed cost that the manager decides on.'),
      err(((sales - cost) * up * (100 - v)) / 10_000 - cost, 'Took the cost of the campaign off the sales first.', 'The rise is worked out on present sales.'),
    ], change, { mistake: 'Turned the effect round.', why: 'The figure rises when the extra contribution is more than the campaign costs.' });
    if (errors === null) return null;
    return {
      text: `A branch of ${f} has yearly sales of ${rupees(sales)}. Variable cost is ${v}% of sales, and head office charges the branch ${ho}% of its sales as a share of head office cost. The branch manager plans a local campaign for ${rupees(cost)} that should raise sales by ${up}%. What happens to the **controllable contribution** of the manager?`,
      conventions: ['The total of head office cost will not change.'],
      hints: ['Find the extra contribution, then the extra cost that the manager decides on.'],
      working: [
        { title: 'Extra sales', text: `${up}% of ${rupees(sales)} = ${rupees(extra)}` },
        { title: 'Extra contribution', text: `${100 - v}% of ${rupees(extra)} = ${rupees((extra * (100 - v)) / 100)}` },
        { title: 'Less campaign', text: `${rupees(cost)}: ${change(answer).toLowerCase()}` },
      ],
      explanation: `The campaign brings in ${rupees((extra * (100 - v)) / 100)} of contribution and costs ${rupees(cost)}. The head office charge is not controllable.`,
      correct: change(answer),
      errors,
    };
  }, TRIES),
  check: (q) => {
    const [sales = NaN, cost = NaN] = amounts(q);
    const p = percents(q);
    return change(Math.round((sales * ((p[2] ?? NaN) / 100)) * (1 - (p[0] ?? NaN) / 100) - cost));
  },
});

const target = figureTemplate({
  id: 'C49.sales-for-a-segment-margin',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const v = rng.pick([40, 50, 60, 64, 70]);
    const comm = rng.pick([4, 5, 6, 10]);
    const [local, set, share, want] = [2000 * rng.int(15, 60), 2000 * rng.int(15, 60), 2000 * rng.int(10, 40), 5000 * rng.int(8, 40)];
    const left = 100 - v - comm;
    const need = local + set + want;
    const answer = (need * 100) / left;
    if (!whole(answer) || answer % 1000 !== 0) return null;
    return {
      text: `The head office of ${f} wants a segment margin of ${rupees(want)} from its northern division. Variable cost before commission is ${v}% of sales, and sales staff get a commission of ${comm}% of sales. The division manager controls fixed cost of ${rupees(local)}. Depreciation and insurance of the division’s own plant, decided by head office, are ${rupees(set)}. The division is also charged ${rupees(share)} as a share of head office cost. What sales are needed?`,
      hints: ['Which costs come before segment margin?', 'What percentage of sales is left to cover them?'],
      working: [
        { title: 'To be covered', text: `${rupees(local)} + ${rupees(set)} + ${rupees(want)} = ${rupees(need)}` },
        { title: 'Contribution ratio', text: `100% − ${v}% − ${comm}% = ${left}%` },
        { title: 'Sales', text: `${rupees(need)} ÷ ${left}% = ${rupees(answer)}` },
      ],
      explanation: `Segment margin comes after all fixed cost that belongs to the division, whoever decides on it, but before any share of common cost. So sales must give ${rupees(need)} of contribution.`,
      answer,
      errors: [
        err(((need + share) * 100) / left, 'Added the share of head office cost.', 'Common cost comes after segment margin.', true),
        err(((need - set) * 100) / left, 'Left out the depreciation and insurance of the division’s plant.', 'That gives controllable contribution. Segment margin also takes off fixed cost that others decide on, if it belongs to the division.'),
        err((need * 100) / (100 - v), 'Forgot the commission.', 'It is paid on every sale.'),
        err((need * 100) / (left - comm), 'Took the commission off twice.', `Variable cost of ${v}% and commission of ${comm}% leave ${left}% of sales.`),
        err(((need + 2 * share) * 100) / left, 'Counted the share of head office cost twice.', 'Common cost comes after segment margin and has no place here.'),
        err((need * 100) / (v + comm), 'Divided by the share of variable cost.', `Only ${left}% of sales is left to cover fixed cost and margin.`),
      ],
    };
  }, TRIES),
  check: (q) => {
    const [want = NaN, local = NaN, set = NaN] = amounts(q);
    return (want + local + set) / (1 - sum(percents(q).slice(0, 2)) / 100);
  },
});

// ---------------------------------------------------------------- c7: charges between centres

const service = figureTemplate({
  id: 'C49.charge-for-a-service-department',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: withRetries((rng) => {
    const f = pickFirm(rng);
    const [ra, rb] = [10 * rng.int(20, 70), 10 * rng.int(20, 70)];
    const [ua, ub] = [ra - 10 * rng.int(1, 15), rb - 10 * rng.int(0, 15)];
    const fixed = (ra + rb) * 10 * rng.int(8, 30);
    const v = 10 * rng.int(6, 30);
    const actual = Math.round(((fixed + v * (ua + ub)) * rng.int(104, 125)) / 100_000) * 1000;
    const answer = (fixed * ra) / (ra + rb) + v * ua;
    if (!whole(answer) || ra === rb || ua < 100 || ub < 100 || ua / (ua + ub) === ra / (ra + rb)) return null;
    return {
      text: `The repair shop of ${f} serves two departments. Its budget for June was ${rupees(fixed)} of fixed cost and ${rupees(v)} for each hour. Fixed cost is charged for the hours that each department asked to have ready, and variable cost at the budgeted rate for the hours used. The repair shop in fact spent ${rupees(actual)}. What should Department A be charged for June?`,
      tables: [table(['Hours of the repair shop', 'Department A', 'Department B'], [['Asked to have ready', count(ra), count(rb)], ['Used in June', count(ua), count(ub)]])],
      hints: ['Two parts: one follows the hours kept ready, the other the hours used.', 'Whose job is it to keep the repair shop within its budget?'],
      working: [
        { title: 'Fixed cost', text: `${rupees(fixed)} × ${count(ra)} ÷ ${count(ra + rb)} = ${rupees((fixed * ra) / (ra + rb))}` },
        { title: 'Variable cost', text: `${count(ua)} × ${rupees(v)} = ${rupees(v * ua)}` },
        { title: 'Charge', text: rupees(answer) },
      ],
      explanation: 'Department A pays for the capacity it asked for and for the hours it used, at budgeted rates. Overspending stays in the report of the repair shop.',
      answer,
      errors: [
        err((actual * ua) / (ua + ub), 'Shared the actual cost by hours used.', 'Department A would then pay for the overspending of the repair shop, and its charge would depend on what B uses.', true),
        err((fixed * ua) / (ua + ub) + v * ua, 'Shared the fixed cost by hours used.', 'It is charged for the hours asked to be kept ready.'),
        err(((fixed + v * (ra + rb)) * ra) / (ra + rb), 'Charged variable cost for the hours kept ready.', `Only ${count(ua)} hours were used.`),
        err(fixed / 2 + v * ua, 'Split the fixed cost equally.', 'The two departments asked for different numbers of hours.'),
        err(v * ua, 'Left the fixed cost out.', 'The department must pay for the capacity kept ready for it.'),
      ],
    };
  }, TRIES),
  check: (q: McqQuestion) => {
    const [fixed = NaN, v = NaN] = amounts(q);
    const ready = val(q, 'Asked to have ready', 1);
    return ready * (fixed / (ready + val(q, 'Asked to have ready', 2))) + v * val(q, 'Used in June', 1);
  },
});

export const figureTemplates: Template[] = [controllable, allowance, segment, foreman, missing, manager, advert, blame, usage, corrected, target, service].map((t) => twoMarks(t as Template) as Template);
