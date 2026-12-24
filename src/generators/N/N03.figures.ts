/**
 * N03 figure templates: duals of mixed problems, one best plan from the other, prices with their signs, the ranges of
 * right sides and contributions, and what a further hour, a new product or a price cut is worth.
 */
import type { Template } from '../api';
import { COUNT, RUPEES, count, err, grab, pickFirm, rupees } from '../C/costing.shared';
import { table } from '@/content/rich';
import {
  DEPTS, INDEX, S, X, Y, aimText, at, bestAfter, bestByPlans, drawEnd, drawLast, figure, frac, ft, inBrackets, indexOf, isWholeF, limitEnds, limitReach, lineText, modelLines, n0, needLine, objective, planOf, price,
  readModel, readStage, renamed, slackCol, slackWords, stageTable, twoMarks, worded, worthEnds, type Model, type Stage,
} from './N03.shared';

const LAST = 'This is the last simplex table of a maximum.';
const SIGN = { '<=': '≤', '>=': '≥', '=': '=' } as const;
const units = (n: number): string => `${count(n)} unit${n === 1 ? '' : 's'}`;
const signed = (n: number): string => (n < 0 ? `(−${count(-n)})` : count(n));

// ---------------------------------------------------------------- c1: the dual of a mixed problem

const dualObjective = worded({
  id: 'N03.objective-of-a-mixed-dual',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const aim = rng.pick(['max', 'min'] as const);
    const [good, wrong] = aim === 'max' ? (['<=', '>='] as const) : (['>=', '<='] as const);
    const odd = rng.int(0, 2);
    const m: Model = { aim, worth: [rng.int(5, 60), rng.int(5, 60)], needs: [0, 1, 2].map((i) => ({ takes: [rng.int(1, 7), rng.int(1, 7)], sense: i === odd ? wrong : good, rhs: rng.step(20, 200, 5) })) };
    const b = m.needs.map((n, i) => (i === odd ? -n.rhs : n.rhs));
    const [dual, same] = aim === 'max' ? ['Minimise', 'Maximise'] : ['Maximise', 'Minimise'];
    const right = objective(dual, 'W', b, Y);
    return {
      text: `${modelLines(m)}\n\nWhat is the objective of the dual?`,
      conventions: [`All limits are first brought to the sign ${SIGN[good]}, so that y₁, y₂ and y₃ are nil or more.`],
      hints: [`Limit ${odd + 1} has the other sign. What does multiplying it by −1 do to its right side?`],
      working: [
        { title: `Limit ${odd + 1}`, text: `Times −1, its right side becomes −${count(at(m.needs, odd).rhs)}` },
        { title: 'Aim', text: `The dual of a ${aim === 'max' ? 'maximum is a minimum' : 'minimum is a maximum'}` },
        { title: 'Objective', text: `Right sides × prices: ${right}` },
      ],
      explanation: `${right}. The right sides become the figures of the dual objective, each with the sign it has after all limits read ${SIGN[good]}.`,
      correct: right,
      errors: [
        err(objective(dual, 'W', m.needs.map((n) => n.rhs), Y), `Left limit ${odd + 1} as it stood.`, `It must first be multiplied by −1, so ${at(Y, odd)} has a minus sign here.`, true),
        err(objective(same, 'W', b, Y), 'Kept the aim of the given problem.', `The dual of a ${aim === 'max' ? 'maximum' : 'minimum'} has the other aim.`),
        err(objective(dual, 'W', b.map((k) => -k), Y), 'Turned the signs of the other limits.', `Only limit ${odd + 1} has the unwelcome sign.`),
      ],
    };
  },
  check(q) {
    const m = readModel(q.prompt.text);
    const unwelcome = m.aim === 'max' ? '>=' : '<=';
    return objective(m.aim === 'max' ? 'Minimise' : 'Maximise', 'W', m.needs.map((n) => (n.sense === unwelcome ? 0 - n.rhs : n.rhs)), Y);
  },
});

const signText = (aim: Model['aim'], senses: readonly Model['needs'][number]['sense'][]): string =>
  senses.map((s, i) => `${at(Y, i)} ${s === '=' ? 'free' : (s === '<=') === (aim === 'max') ? '≥ 0' : '≤ 0'}`).join(', ');
const priceSigns = worded({
  id: 'N03.signs-of-the-prices',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const aim = rng.pick(['max', 'min'] as const);
    const senses = rng.shuffle(['<=', '>=', '='] as const);
    const m: Model = { aim, worth: [rng.int(5, 60), rng.int(5, 60)], needs: senses.map((sense) => ({ takes: [rng.int(1, 7), rng.int(1, 7)], sense, rhs: rng.step(20, 200, 5) })) };
    const right = signText(aim, senses);
    const [good, wrong, eq] = [senses.indexOf(aim === 'max' ? '<=' : '>='), senses.indexOf(aim === 'max' ? '>=' : '<='), senses.indexOf('=')];
    return {
      text: `${modelLines(m)}\n\nThe dual is written straight from these lines, and no limit is multiplied by −1. Which signs may its prices have?`,
      conventions: ['“Free” means that the price may lie above or below nil.'],
      hints: [`Take one more unit on the right side of each limit. Would a ${aim === 'max' ? 'higher contribution' : 'higher cost'} follow, a lower one, or can one not say?`],
      working: [
        { title: `Limit ${good + 1}`, text: aim === 'max' ? 'One more unit of a ceiling can only help: price nil or more' : 'One more unit of a need can only add cost: price nil or more' },
        { title: `Limit ${wrong + 1}`, text: aim === 'max' ? 'One more unit of a promise can only hurt: price nil or less' : 'One more unit of a ceiling can only save cost: price nil or less' },
        { title: `Limit ${eq + 1}`, text: 'One more unit of an equation may help or hurt: free' },
      ],
      explanation: `${right}. An equation gives a free price, and a limit with the unwelcome sign a price of nil or less.`,
      correct: right,
      errors: [
        err(signText(aim, senses.map(() => (aim === 'max' ? '<=' : '>='))), 'Gave all prices the same sign.', `This holds only if all limits read ${aim === 'max' ? '≤' : '≥'}.`, true),
        err(signText(aim === 'max' ? 'min' : 'max', senses), 'Turned the two kinds of limits round.', `In a ${aim === 'max' ? 'maximum, a ceiling (≤)' : 'minimum, a need (≥)'} has a price of nil or more.`),
        err(signText(aim, senses.map((s) => (s === '=' ? senses[wrong] as '<=' : s === senses[wrong] ? '=' : s))), 'Mixed up the equation and the limit with the unwelcome sign.', 'The equation is the one with the free price.'),
      ],
    };
  },
  check(q) { const m = readModel(q.prompt.text); return signText(m.aim, m.needs.map((n) => n.sense)); },
});

const limitOfVariable = worded({
  id: 'N03.limit-for-a-variable',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const aim = rng.pick(['max', 'min'] as const);
    const good = aim === 'max' ? ('<=' as const) : ('>=' as const);
    const back = aim === 'max' ? ('>=' as const) : ('<=' as const);
    const eq = rng.int(0, 2);
    const m: Model = { aim, worth: [rng.int(5, 60), rng.int(5, 60), rng.int(5, 60)], needs: [0, 1, 2].map((i) => ({ takes: [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)], sense: i === eq ? '=' : good, rhs: rng.step(20, 200, 5) })) };
    const free = rng.int(0, 2);
    const j = rng.bool() ? free : rng.int(0, 2);
    const col = m.needs.map((n) => at(n.takes, j));
    const row = [...at(m.needs, j).takes];
    if (col.join() === row.join()) return null;
    const c = at(m.worth, j);
    const right = lineText(col, Y, j === free ? '=' : back, c);
    return {
      text: `${aimText(m)}\nsubject to\n${m.needs.map(needLine).join('\n')}\n${X.slice(0, 3).filter((_, i) => i !== free).join(', ')} ≥ 0, and ${at(X, free)} may have either sign\n\nWhich line of the dual belongs to ${at(X, j)}?`,
      hints: [`Read down the column of ${at(X, j)}. Which sign follows from the sign that ${at(X, j)} may have?`],
      working: [
        { title: 'Left side', text: `Column of ${at(X, j)}: ${col.join(', ')}` },
        { title: 'Right side', text: `Its figure in the objective: ${c}` },
        { title: 'Sign', text: j === free ? `${at(X, j)} may have either sign, so its line is an equation` : `${at(X, j)} is nil or more, so its line reads ${SIGN[back]} in this ${aim === 'max' ? 'minimum' : 'maximum'}` },
      ],
      explanation: `${right}. ${j === free ? 'A variable without a sign gives an equation, just as an equation gives a price without a sign.' : `The equation among the limits changes the sign of ${at(Y, eq)}, but not this line.`}`,
      correct: right,
      errors: [
        err(lineText(col, Y, j === free ? back : '=', c), j === free ? `Treated ${at(X, j)} like the other variables.` : 'Took the equation of the given problem over.', j === free ? 'It may fall below nil, and this makes its line an equation.' : `Only a variable of either sign gives an equation, and ${at(X, j)} is nil or more.`, true),
        err(lineText(row, Y, j === free ? '=' : back, c), 'Read along a row.', `The line of ${at(X, j)} takes the figures of its column.`),
        err(lineText(col, Y, good, c), 'Kept the sign of the given limits.', `The dual of a ${aim === 'max' ? 'maximum has ≥' : 'minimum has ≤'} for a variable of nil or more.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const m = readModel(`${t.slice(0, t.lastIndexOf('\n', t.indexOf('may have')))}\nx₁, x₂, x₃ ≥ 0`);
    const j = X.indexOf(/belongs to (x.)\?/.exec(t)?.[1] ?? '');
    const free = /and (x.) may/.exec(t)?.[1] === at(X, j);
    return lineText(m.needs.map((n) => at(n.takes, j)), Y, free ? '=' : m.aim === 'max' ? '>=' : '<=', at(m.worth, j));
  },
});

// ---------------------------------------------------------------- c2: one plan from the other

/** The equations of the products that are made, for the limits that bind. */
const priceFromPlan = figure({
  id: 'N03.price-from-the-plan',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: 2, senses: ['<=', '<=', '<='], worth: [6, 90, 1], den: 9 }, (g, m) => new Set(m.needs.map((n) => at(n.takes, 0) / at(n.takes, 1))).size === 3 && g.table.basis.filter((b) => b < 2).length === 2 && [0, 1, 2].every((i) => price(g, m, i) !== null));
    if (!d) return null;
    const { m, g } = d;
    const p = [0, 1, 2].map((i) => price(g, m, i) as number);
    const idle = p.indexOf(0);
    const [i, k] = rng.shuffle([0, 1, 2].filter((v) => v !== idle)) as [number, number];
    const [x1, x2] = planOf(g, 2).map(n0) as [number, number];
    const idleNeed = at(m.needs, idle);
    const a = (r: number, j: number) => at(at(m.needs, r).takes, j);
    if ([a(i, 0), a(i, 1), a(k, 0), a(k, 1)].some((v) => v === 0)) return null;
    const line = (j: number) => lineText([a(Math.min(i, k), j), a(Math.max(i, k), j)], [at(Y, Math.min(i, k)), at(Y, Math.max(i, k))], '=', at(m.worth, j));
    return {
      text: `${modelLines(m)}\n\nThe best plan is x₁ = ${count(x1)} and x₂ = ${count(x2)}. Find the shadow price of limit ${i + 1} without a simplex table. What is it, in rupees?`,
      hints: ['Put the plan into the limits. Which limit has something left over?', 'For a product that is made, the worth of its resources equals its contribution.'],
      working: [
        { title: 'Idle limit', text: `Limit ${idle + 1} uses ${at(idleNeed.takes, 0)} × ${count(x1)} + ${at(idleNeed.takes, 1)} × ${count(x2)} = ${count(at(idleNeed.takes, 0) * x1 + at(idleNeed.takes, 1) * x2)} of ${count(idleNeed.rhs)}, so ${at(Y, idle)} = 0` },
        { title: 'x₁ is made', text: line(0) },
        { title: 'x₂ is made', text: line(1) },
        { title: 'Solve', text: `${at(Y, i)} = ${at(p, i)} and ${at(Y, k)} = ${at(p, k)}` },
      ],
      explanation: `${rupees(at(p, i))}. A limit with something left has the price nil, and each product that is made just earns the worth of its resources. These two rules (**complementary slackness**) give the prices from the plan.`,
      answer: at(p, i),
      errors: [
        err(at(p, k), `Gave the price of limit ${k + 1}.`, `The question asks for limit ${i + 1}.`, true),
        err(Math.round(at(m.worth, 0) / a(i, 0)), 'Divided the contribution of x₁ by its use of this limit.', 'Then the other scarce limit would be worth nothing.'),
        err(Math.round(at(m.worth, 1) / a(i, 1)), 'Divided the contribution of x₂ by its use of this limit.', 'Then the other scarce limit would be worth nothing.'),
        err(at(p, i) + at(p, k), 'Added the two prices.', 'Each limit has a price of its own.'),
        err(at(p, i) * 2, 'Counted the price for both products.', 'One more unit of the limit is used once.'),
      ],
    };
  },
  check(q) {
    const m = readModel(q.prompt.text.split('\n\n')[0] as string);
    const i = grab(q, /shadow price of limit (\d)/) - 1;
    const z = (by: number) => bestByPlans({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, rhs: n.rhs + by } : n)) });
    return Math.round((z(0.01) - z(0)) / 0.01);
  },
});

const notMade = worded({
  id: 'N03.product-the-prices-leave-out',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const dept = rng.pick(DEPTS);
    const y = [rng.int(2, 15), rng.int(2, 15)] as [number, number];
    if (y[0] === y[1]) return null;
    const a = [0, 1, 2].map(() => [rng.int(1, 6), rng.int(1, 6)] as [number, number]);
    const out = rng.int(0, 2);
    const loss = rng.int(1, 9);
    const worth = a.map((r) => r[0] * y[0] + r[1] * y[1]);
    const c = worth.map((w, j) => (j === out ? w - loss : w));
    if (at(c, out) < 5 || new Set(c).size < 3 || new Set(a.map((r) => r.join())).size < 3) return null;
    const low = c.indexOf(Math.min(...c));
    // The lowest contribution is a wrong clue in most draws.
    if (low === out && rng.int(1, 4) > 1) return null;
    const name = (j: number) => `Product ${j + 1}`;
    const rest = [0, 1, 2].filter((j) => j !== out);
    return {
      text: `${pickFirm(rng)} makes three products in two departments. All hours are used up. At the best plan, one more ${dept[0]} hour is worth ₹ ${y[0]} and one more ${dept[1]} hour ₹ ${y[1]}. Which product does the best plan leave out?`,
      tables: [table(['A unit of', `${dept[0][0]?.toUpperCase()}${dept[0].slice(1)} hours`, `${dept[1][0]?.toUpperCase()}${dept[1].slice(1)} hours`, 'Contribution'], a.map((r, j) => [name(j), String(r[0]), String(r[1]), rupees(at(c, j))]))],
      hints: ['Value the hours of each product at these prices, and compare with its contribution.'],
      working: a.map((r, j) => ({ title: name(j), text: `Hours worth ${r[0]} × ${y[0]} + ${r[1]} × ${y[1]} = ₹ ${count(at(worth, j))}, contribution ${rupees(at(c, j))}` })),
      explanation: `${name(out)}. Its hours are worth ₹ ${loss} more than it brings. A product that is made brings just what its hours are worth.`,
      correct: name(out),
      errors: [
        ...(low === out ? [] : [err(name(low), 'Chose the lowest contribution.', 'It also takes few hours, and it brings all that they are worth.', true)]),
        ...rest.filter((j) => j !== low).map((j) => err(name(j), 'Took a product that earns the worth of its hours.', `Its hours are worth ₹ ${count(at(worth, j))}, and this is what it brings.`, ...(low === out && j === rest[0] ? [true as const] : []))),
        err('None of the three', 'Took a contribution above nil as a sign that a product is made.', `${name(out)} brings less than its hours are worth.`),
      ].slice(0, 3),
    };
  },
  check(q) {
    const [u, v] = [grab(q, /hour is worth ₹ (\d+) and/), grab(q, /hour ₹ (\d+)\./)];
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/[₹,\s]/g, ''))));
    return `Product ${rows.findIndex((r) => at(r, 0) * u + at(r, 1) * v > at(r, 2)) + 1}`;
  },
});

const fromDualTable = figure({
  id: 'N03.quantity-from-the-dual-table',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const d = drawLast(rng, { aim: 'min', n: 2, senses: ['>=', '>=', '>='], worth: [20, 200, 5], plan: [2, 20, 1], den: 9 }, (g) => g.table.basis.filter((b) => b < 2).length === 2 && g.index.every((w) => w.k.denominator === 1));
    if (!d) return null;
    const { m, g } = d;
    const x = [0, 1, 2].map((i) => price(g, m, i) as number);
    const made = [0, 1, 2].filter((i) => at(x, i) > 0);
    if (made.length !== 2) return null;
    const [i, k] = rng.shuffle(made) as [number, number];
    const y = planOf(g, 2).map(n0) as [number, number];
    const t = (n: number) => `t${['₁', '₂', '₃'][n]}`;
    const show = renamed(stageTable(g), (s) => s.replace(/x/, 'y').replace(/s/, s.startsWith('Basis') ? 's' : 't').replace('Z = ', 'W = '));
    return {
      text: `A planner solved the dual, because the firm has three products but only two scarce resources. y₁ and y₂ are the prices of the two resources, and t₁, t₂ and t₃ are the surpluses of the lines of products 1, 2 and 3. This is the last table of the dual, a minimum. How many units of product ${i + 1} does the best plan of the firm make?`,
      tables: [show],
      conventions: [INDEX],
      hints: ['The quantities of this table are prices. Where do the units of the products stand?'],
      working: [
        { title: 'Where to look', text: `The units of product ${i + 1} stand in the last row, under ${t(i)}` },
        { title: 'Read', text: `Cj − Zj of ${t(i)} is ${count(at(x, i))}` },
        { title: 'Test', text: `Z = W = ${ft(g.z.k)}` },
      ],
      explanation: `${count(at(x, i))} units. The dual of the dual is the first problem, so the “shadow prices” of the dual are the quantities of the plan.`,
      answer: at(x, i),
      errors: [
        err(y[Math.min(i, 1)] as number, 'Read a quantity of the table.', 'y₁ and y₂ are prices in rupees, not units of a product.', true),
        err(at(x, k), `Read the units of product ${k + 1}.`, `Product ${i + 1} belongs to ${t(i)}.`),
        err(y[Math.min(i, 1) === 0 ? 1 : 0] as number, 'Read the price of a resource.', 'The column “Quantity” of a dual holds prices.'),
        err(at(x, i) + at(x, k), 'Added both products.', 'Only one product is asked for.'),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.indexOf(`t${['₁', '₂', '₃'][grab(q, /units of product (\d)/) - 1]}`);
    return n0(indexOf(p, j).k);
  },
});

// ---------------------------------------------------------------- c3: prices and their signs

const oneMore = worded({
  id: 'N03.one-more-unit-of-a-limit',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: 2, senses: ['<=', '<=', '>='], worth: [5, 60, 1], den: 6 }, (g, m) => g.table.basis.filter((b) => b < 2).length === 2 && [0, 1, 2].every((i) => price(g, m, i) !== null));
    if (!d) return null;
    const { m, g } = d;
    const p = [0, 1, 2].map((i) => price(g, m, i) as number);
    const i = rng.pick([0, 1, 2, 2]);
    const v = at(p, i);
    const other = Math.abs(at(p, [0, 1, 2].find((k) => k !== i && at(p, k) !== 0 && Math.abs(at(p, k)) !== Math.abs(v)) ?? i));
    if (other === 0 || other === Math.abs(v)) return null;
    const say = (n: number) => (n === 0 ? 'Z stays as it is' : `Z ${n > 0 ? 'rises' : 'falls'} by ₹ ${count(Math.abs(n))}`);
    const dept = rng.pick(DEPTS);
    const what = i === 2 ? 'The promise is raised by one unit' : `The firm gets one more ${dept[i]} hour`;
    const nil = err(say(0), 'Took the limit for one that does not bind.', `${at(S, i)} is outside the basis, so nothing is left over there.`);
    return {
      text: `${LAST} ${what}. What happens to Z?`,
      tables: [stageTable(g)],
      conventions: [INDEX, `s₁ and s₂ are the slacks of the ${dept[0]} and the ${dept[1]} hours, and s₃ is the surplus of a promise to a buyer.`],
      hints: [i === 2 ? 'Can a higher promise ever help the firm?' : 'Can one more hour ever hurt the firm?'],
      working: [
        { title: 'Column', text: `${at(S, i)} belongs to this limit. Its Cj − Zj is ${ft(at(g.index, slackCol(g, i)).k)}` },
        { title: 'Meaning', text: v === 0 ? `${at(S, i)} is in the basis: something is left over, so one more unit changes nothing` : i === 2 ? 'One unit of surplus is one unit beyond the promise. It changes Z by this figure' : 'One unit of slack is an hour set aside. One hour more has the opposite effect' },
      ],
      explanation: `${say(v)}. ${i === 2 ? 'A tighter promise never raises Z.' : 'A further hour never lowers Z.'} ${v === 0 ? 'Here the limit does not bind.' : 'The size of the change stands in the last row.'}`,
      correct: say(v),
      errors: v === 0
        ? [err(say(i === 2 ? -other : other), 'Took the figure of another limit.', `${at(S, i)} is in the basis, so its own figure is nil.`, true), err(say(i === 2 ? other : -other), 'Took the figure of another limit, with the wrong sign.', `${at(S, i)} is in the basis, so its own figure is nil.`), err(say((i === 2 ? -1 : 1) * n0(at(g.table.rhs, g.table.basis.indexOf(slackCol(g, i))))), `Read the quantity of ${at(S, i)} as rupees.`, 'It says how much is left over, not what it is worth.')]
        : [err(say(-v), 'Got the sign wrong.', i === 2 ? 'A higher promise ties the firm more. Z cannot rise.' : 'The figure under a slack shows an hour set aside. One hour more works the other way.', true), nil, err(say(i === 2 ? -other : other), 'Read the column of another limit.', `This limit belongs to ${at(S, i)}.`)],
    };
  },
  check(q) {
    const p = readStage(q);
    const names: string[] = [...(/of the (\S+) and the (\S+) hours/.exec(q.conventions.join(' ')) ?? [])];
    const dept = /one more (\S+) hour/.exec(q.prompt.text)?.[1];
    const i = dept ? names.indexOf(dept) - 1 : 2;
    const v = Math.round((bestAfter(p, 'max', [{ name: at(S, i), by: i === 2 ? -0.01 : 0.01 }]) - bestAfter(p, 'max', [])) * 100);
    return v === 0 ? 'Z stays as it is' : `Z ${v > 0 ? 'rises' : 'falls'} by ₹ ${count(Math.abs(v))}`;
  },
});

const twoResults = figure({
  id: 'N03.z-from-two-results',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const y = rng.int(4, 35);
    const b = rng.step(60, 240, 10);
    const [d, e] = [rng.int(2, 9), rng.int(10, 24)];
    const z = rng.step(1500, 9000, 50);
    const dept = rng.pick(DEPTS)[rng.int(0, 2)];
    if (z <= b * y) return null;
    const right = z + e * y;
    return {
      text: `${pickFirm(rng)} solved the same programme twice. With ${b} ${dept} hours a week the best contribution is ${rupees(z)}. With ${b + d} hours it is ${rupees(z + d * y)}. What is it with ${b + e} hours?`,
      conventions: ['The same variables stay in the basis for all these hours.'],
      hints: ['What does one hour add?'],
      working: [
        { title: 'One hour', text: `(${count(z + d * y)} − ${count(z)}) ÷ ${d} = ₹ ${y}` },
        { title: `${b + e} hours`, text: `${count(z)} + ${e} × ${y} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)}. As long as the basis stays, Z moves by the shadow price for each hour. It does not grow in step with all the hours, because the other limits stay as they are.`,
      answer: right,
      errors: [
        err(Math.round((z * (b + e)) / b), 'Raised Z in step with the hours.', 'Only the further hours count, each at ₹ ' + y + '.', true),
        err(z + d * y + e * y, `Added the ${e} hours to the second result.`, `The second result already holds ${d} of them.`),
        err(z + e * d * y, `Took the rise for ${d} hours as the rise for one.`, `Divide it by ${d} first.`),
        err(z + y, 'Added one hour only.', `There are ${e} more hours than at first.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const h = [...t.matchAll(/[Ww]ith (\d+)/g)].map((m) => Number(m[1])) as [number, number, number];
    const z = [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number];
    return z[0] + ((z[1] - z[0]) * (h[2] - h[0])) / (h[1] - h[0]);
  },
});

const NEEDS = [['protein', 'fat'], ['energy', 'fibre'], ['zinc', 'iron'], ['nitrogen', 'potash'], ['starch', 'sugar']] as const;
const tighterNeed = figure({
  id: 'N03.cost-of-a-tighter-need',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'min', n: rng.pick([2, 3] as const), senses: ['>=', '>='], worth: [6, 60, 1], den: 7 }, (g, m) => [0, 1].every((i) => (price(g, m, i) ?? 0) > 0));
    if (!d) return null;
    const { m, g } = d;
    const i = rng.int(0, 1);
    const [y, z] = [price(g, m, i) as number, price(g, m, 1 - i) as number];
    const reach = limitReach(g, m.needs, i).up?.toNumber() ?? 40;
    const by = rng.int(2, 20);
    if (by >= reach || y === z) return null;
    const b = at(m.needs, i).rhs;
    const k = rng.pick(NEEDS);
    return {
      text: `${pickFirm(rng)} mixes a batch at the lowest cost. s₁ and s₂ are the surpluses of the needs for ${k[0]} (at least ${count(at(m.needs, 0).rhs)} units) and ${k[1]} (at least ${count(at(m.needs, 1).rhs)} units). This is the last table. The need for ${k[i]} rises to ${count(b + by)} units. How much more does the cheapest batch cost, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX, 'Quantities may be fractions.'],
      hints: [`What does one more unit of ${k[i]} cost? Look under its surplus.`, 'Test that no quantity falls below nil on the way.'],
      working: [
        { title: 'One unit', text: `Cj − Zj of ${at(S, i)} is ${y}, so each further unit costs ₹ ${y}` },
        { title: 'Further units', text: `${count(b + by)} − ${count(b)} = ${by}` },
        { title: 'Test', text: g.table.basis.map((c, r) => `${at(g.table.names, c)} = ${ft(at(g.table.rhs, r))} − ${inBrackets(at(at(g.table.rows, r), slackCol(g, i)))} × ${by} = ${ft(at(g.table.rhs, r).sub(at(at(g.table.rows, r), slackCol(g, i)).mul(frac(by))))}`).join(', ') },
        { title: 'Added cost', text: `${by} × ${y} = ${rupees(by * y)}` },
      ],
      explanation: `${rupees(by * y)}. No quantity falls below nil, so the price of ₹ ${y} holds for all ${by} units.`,
      answer: by * y,
      errors: [
        err(by * z, `Used the price of ${k[1 - i]}.`, `${k[i]?.[0]?.toUpperCase()}${k[i]?.slice(1)} belongs to ${at(S, i)}.`, true),
        err(y, 'Gave the cost of one unit.', `The need rises by ${by} units.`),
        err(by * (y + z), 'Raised both needs.', `Only the need for ${k[i]} changes.`),
        err((b + by) * y, 'Charged the price for the whole need.', `Only the ${by} further units are new.`),
      ],
    };
  },
  check(q) {
    const names = /needs for (\S+) \(at least ([\d,]+) units\) and (\S+) \(at least ([\d,]+) units\)/.exec(q.prompt.text) ?? [];
    const m = /need for (\S+) rises to ([\d,]+)/.exec(q.prompt.text) ?? [];
    const n = (s?: string) => Number((s ?? '').replace(/,/g, ''));
    const i = m[1] === names[1] ? 0 : 1;
    const p = readStage(q);
    return bestAfter(p, 'min', [{ name: at(S, i), by: n(names[2 * i + 2]) - n(m[2]) }]) - bestAfter(p, 'min', []);
  },
});

// ---------------------------------------------------------------- c4: the range of a limit

const TWO_THREE = (rng: { bool: () => boolean }) => (rng.bool() ? { n: 2 as const, senses: ['<=', '<=', '<='] as const } : { n: 3 as const, senses: ['<=', '<='] as const });
const rowsText = (g: Stage, i: number, d: string): string => g.table.basis.map((c, r) => `${at(g.table.names, c)}: ${ft(at(g.table.rhs, r))} + ${inBrackets(at(at(g.table.rows, r), slackCol(g, i)))} × ${d}`).join('; ');

const hoursRange = worded({
  id: 'N03.range-of-hours',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const i = rng.int(0, 1);
    const d = drawLast(rng, { aim: 'max', ...TWO_THREE(rng), worth: [5, 60, 1], den: 6 }, (g, m) => {
      const r = limitEnds(g, m, i);
      return !g.table.basis.includes(slackCol(g, i)) && r !== null && r.down !== r.up && r.down > 1 && r.up > 1 && r.down < at(m.needs, i).rhs;
    });
    if (!d) return null;
    const { m, g } = d;
    const { down, up } = limitEnds(g, m, i) as { down: number; up: number };
    const b = at(m.needs, i).rhs;
    const names = rng.pick(DEPTS).slice(0, m.needs.length);
    const say = (lo: number, hi: number) => `From ${count(lo)} to ${count(hi)} hours`;
    if (b - up < 0) return null;
    return {
      text: `${LAST} The firm has ${count(b)} ${names[i]} hours. For which ${names[i]} hours in all does the present shadow price hold?`,
      tables: [stageTable(g)],
      conventions: [INDEX, slackWords(names)],
      hints: [`Let the ${names[i]} hours change by d. Each quantity then changes by d × its figure in the column of ${at(S, i)}.`, 'No quantity may fall below nil.'],
      working: [
        { title: 'Quantities after d hours', text: rowsText(g, i, 'd') },
        { title: 'Down', text: `The first quantity reaches nil at d = −${down}` },
        { title: 'Up', text: `The first quantity reaches nil at d = ${up}` },
        { title: 'Range', text: `${count(b)} − ${down} = ${count(b - down)} and ${count(b)} + ${up} = ${count(b + up)}` },
      ],
      explanation: `${say(b - down, b + up)}. Inside this range the same variables stay in the basis, so the price is the same. Outside it, another variable must come in.`,
      correct: say(b - down, b + up),
      errors: [
        err(say(b - up, b + down), 'Exchanged the two directions.', 'A figure above nil lets its quantity fall when hours are lost, one below nil when hours are gained.', true),
        err(say(0, b + up), 'Let the hours fall to nil.', `After ${down} hours less, a quantity is nil already.`),
        err(say(b, b + up), 'Looked at further hours only.', 'The price also holds for some hours less.'),
        ...(down < up ? [err(say(down, up), 'Gave the changes and not the hours in all.', `They start from the ${count(b)} hours that the firm has.`)] : [err(say(b - down, b), 'Looked at fewer hours only.', 'The price also holds for some further hours.')]),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const b = grab(q, /has ([\d,]+) \S+ hours/);
    const dept = /has [\d,]+ (\S+) hours/.exec(q.prompt.text)?.[1] ?? '';
    const listed = (/slacks of the (.+) hours/.exec(q.conventions.join(' '))?.[1] ?? '').split(/, | and /);
    const col = p.names.indexOf(at(S, listed.indexOf(dept)));
    const ok = (d: number) => p.rows.every((r, k) => n0(at(p.rhs, k)) + d * n0(at(r, col)) > -1e-9);
    let [lo, hi] = [0, 0];
    while (ok(lo - 1)) lo -= 1;
    while (ok(hi + 1)) hi += 1;
    return `From ${count(b + lo)} to ${count(b + hi)} hours`;
  },
});

const movedPlan = figure({
  id: 'N03.quantity-after-a-change-of-hours',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const i = rng.int(0, 1);
    const d = drawLast(rng, { aim: 'max', ...TWO_THREE(rng), worth: [5, 60, 1], den: 6 }, (g) => !g.table.basis.includes(slackCol(g, i)));
    if (!d) return null;
    const { m, g } = d;
    const rows = g.table.basis.flatMap((b, r) => (b < m.worth.length && at(at(g.table.rows, r), slackCol(g, i)).numerator !== 0 ? [r] : []));
    if (rows.length === 0) return null;
    const r = rng.pick(rows);
    const f = at(at(g.table.rows, r), slackCol(g, i));
    const by = f.denominator * rng.int(1, 9) * (rng.bool() ? 1 : -1);
    const now = n0(at(g.table.rhs, r));
    const right = now + n0(f) * by;
    if (Math.abs(by) < 2 || right < 2 || g.table.rows.some((row, k) => n0(at(g.table.rhs, k)) + n0(at(row, slackCol(g, i))) * by < 0)) return null;
    const names = rng.pick(DEPTS).slice(0, m.needs.length);
    const x = at(g.table.names, at(g.table.basis, r));
    const j = [0, 1].find((k) => k !== i) as number;
    const g2 = at(at(g.table.rows, r), slackCol(g, j));
    return {
      text: `${LAST} The firm ${by > 0 ? 'gets' : 'loses'} ${Math.abs(by)} ${names[i]} hours. How many units of ${x} are in the new best plan?`,
      tables: [stageTable(g)],
      conventions: [INDEX, slackWords(names)],
      hints: [`Each ${names[i]} hour more changes ${x} by its figure in the column of ${at(S, i)}. ${by > 0 ? '' : 'Here hours are lost.'}`.trim(), 'Then test that no quantity falls below nil.'],
      working: [
        { title: 'Figure', text: `Row of ${x}, column of ${at(S, i)}: ${ft(f)}` },
        { title: 'New quantity', text: `${count(now)} + ${inBrackets(f)} × ${signed(by)} = ${count(right)}` },
        { title: 'Test', text: `${rowsText(g, i, signed(by))}. None is below nil` },
      ],
      explanation: `${count(right)} units. The basis stays, so the new plan can be read from the old table without a new solution.`,
      answer: right,
      errors: [
        err(now - n0(f) * by, 'Moved the quantity the wrong way.', `${x} changes by ${ft(f)} for each hour ${by > 0 ? 'gained, and here hours are gained' : 'gained, and here hours are lost'}.`, true),
        err(now, 'Kept the old plan.', 'All hours of this department are used, so the plan must change with them.'),
        err(now + n0(g2) * by, `Used the column of ${at(S, j)}.`, `The ${names[i]} hours belong to ${at(S, i)}.`),
        err(now + by, 'Changed the units by the number of hours.', `One hour changes ${x} by ${ft(f)}.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const m = /The firm (gets|loses) (\d+) (\S+) hours\. How many units of (\S+) are/.exec(q.prompt.text) ?? [];
    const listed = (/slacks of the (.+) hours/.exec(q.conventions.join(' '))?.[1] ?? '').split(/, | and /);
    const r = p.basis.findIndex((b) => b.name === m[4]);
    return n0(at(p.rhs, r)) + (m[1] === 'gets' ? 1 : -1) * Number(m[2]) * n0(at(at(p.rows, r), p.names.indexOf(at(S, listed.indexOf(m[3] ?? '')))));
  },
});

const beyond = figure({
  id: 'N03.gain-beyond-the-range',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const i = rng.int(0, 2);
    const d = drawEnd(rng, i);
    if (!d) return null;
    const { m, g, up, y, next } = d;
    const over = rng.int(2, 24);
    const names = rng.pick(DEPTS);
    const right = up * y + over * next;
    return {
      text: `${pickFirm(rng)} plans two products:\n${modelLines(m, names.map((n) => `${n} hours`))}\n\nThe last simplex table is shown. The firm can have ${up + over} more ${names[i]} hours. By how much does the highest contribution rise if it takes them all, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX, 'Quantities may be fractions.'],
      hints: [`How far does the price of a ${names[i]} hour hold?`, 'Find the plan at the end of the range. What is a further hour worth there?'],
      working: [
        { title: 'Price', text: `Under ${at(S, i)}: ₹ ${y} an hour` },
        { title: 'It holds', text: `${rowsText(g, i, 'd')}. The first one reaches nil at d = ${up}` },
        { title: 'After that', text: next === 0 ? `Further ${names[i]} hours lie idle and add nothing` : `The new basis gives a price of ₹ ${next}` },
        { title: 'Rise', text: `${up} × ${y} + ${over} × ${next} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)}. The shadow price is good for the first ${up} hours only. ${next === 0 ? 'Then other limits hold the plan back.' : 'Then another resource becomes scarcer, and the price falls.'}`,
      answer: right,
      errors: [
        err((up + over) * y, `Used the price of ₹ ${y} for all the hours.`, `It holds for ${up} hours. After that, a quantity would fall below nil.`, true),
        ...rng.shuffle([
        err(over * y, 'Counted only the hours beyond the range.', `The first ${up} hours are the best ones.`),
        next === 0 ? err(y, 'Gave the worth of one hour.', `The price holds for ${up} hours.`) : err(up * y, 'Gave the later hours no worth at all.', `They still add ₹ ${next} each.`),
        err(up * y + over * Math.round((y + next) / 2) + (next === 0 ? 0 : over), 'Let the price fall little by little.', 'It drops in one step at the end of the range.'),
        ]),
      ],
    };
  },
  check(q) {
    const [head, tail] = q.prompt.text.split('\n\n') as [string, string];
    const m = readModel(head);
    const [, by, dept] = /have (\d+) more (\S+) hours/.exec(tail) ?? [];
    const i = [...head.matchAll(/\((\S+) hours\)/g)].findIndex((h) => h[1] === dept);
    return bestByPlans({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, rhs: n.rhs + Number(by) } : n)) }) - bestByPlans(m);
  },
});

// ---------------------------------------------------------------- c5: the range of a contribution

const leftOut = figure({
  id: 'N03.rise-for-a-product-left-out',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: 3, senses: ['<=', '<='], worth: [8, 90, 1], den: 6 }, (g) => g.table.basis.every((b) => b < 3) && isWholeF(at(g.index, [0, 1, 2].find((j) => !g.table.basis.includes(j)) as number).k));
    if (!d) return null;
    const { m, g } = d;
    const j = [0, 1, 2].find((k) => !g.table.basis.includes(k)) as number;
    const [c, gap] = [at(m.worth, j), -n0(at(g.index, j).k)];
    const top = Math.max(...m.worth);
    return {
      text: `${LAST} The best plan leaves ${at(X, j)} out. Which contribution must a unit of ${at(X, j)} reach before it can come into the plan, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX],
      hints: [`Cj − Zj of ${at(X, j)} must rise to nil.`],
      working: [
        { title: 'Now', text: `Cj = ${c}, Cj − Zj = −${gap}` },
        { title: 'Needed', text: `${c} + ${gap} = ${rupees(c + gap)}` },
      ],
      explanation: `${rupees(c + gap)}. This is Zj, the worth of the hours that a unit takes. At this contribution ${at(X, j)} is as good as the present plan, and above it better.`,
      answer: c + gap,
      errors: [
        err(gap, 'Gave the rise that is needed.', `It comes on top of the present ₹ ${c}.`, true),
        err(Math.abs(c - gap), 'Took the figure off.', 'The contribution must rise, not fall.'),
        err(top, 'Wanted the contribution of the best earner.', 'What counts is the worth of the hours that a unit takes.'),
        err(c + 2 * gap, 'Added the gap twice.', 'Once is enough to bring Cj − Zj to nil.'),
        err(top + gap, 'Added the gap to the highest contribution.', `It belongs to ${at(X, j)}.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.indexOf(/leaves (\S+) out/.exec(q.prompt.text)?.[1] ?? '');
    return n0(at(p.cj, j).k.sub(indexOf(p, j).k));
  },
});

const contributionRange = worded({
  id: 'N03.range-of-a-contribution',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    let j = 0;
    const d = drawLast(rng, { aim: 'max', ...TWO_THREE(rng), worth: [10, 90, 1], den: 6 }, (g, m) => {
      j = rng.int(0, m.worth.length - 1);
      const r = g.table.basis.includes(j) ? worthEnds(g, j) : null;
      return r !== null && r.down > 0 && r.up > 0 && r.down !== r.up && r.down < at(m.worth, j) && r.up < at(m.worth, j);
    });
    if (!d) return null;
    const { m, g } = d;
    const { down, up } = worthEnds(g, j) as { down: number; up: number };
    const c = at(m.worth, j);
    const row = at(g.table.rows, g.table.basis.indexOf(j));
    const say = (lo: number, hi: number) => `From ₹ ${count(lo)} to ₹ ${count(hi)}`;
    const free = g.table.names.flatMap((n, k) => (g.table.basis.includes(k) || at(row, k).numerator === 0 ? [] : [`${n}: ${ft(at(g.index, k).k)} − ${inBrackets(at(row, k))} × d`]));
    return {
      text: `${LAST} The contribution of ${at(X, j)} is ₹ ${c} a unit. Between which figures may it move, while the plan stays the best one?`,
      tables: [stageTable(g)],
      conventions: [INDEX, 'All other figures stay as they are.'],
      hints: [`Let Cj of ${at(X, j)} change by d. In the last row, each figure outside the basis then falls by d × its figure in the row of ${at(X, j)}.`, 'None of them may rise above nil.'],
      working: [
        { title: 'Last row after a change of d', text: free.join('; ') },
        { title: 'Down', text: `One of them reaches nil at d = −${down}` },
        { title: 'Up', text: `One of them reaches nil at d = ${up}` },
        { title: 'Range', text: `${c} − ${down} = ${c - down} and ${c} + ${up} = ${c + up}` },
      ],
      explanation: `${say(c - down, c + up)}. Within this range the quantities do not change. Only Z moves, by the units of ${at(X, j)} for each rupee.`,
      correct: say(c - down, c + up),
      errors: [
        err(say(c - up, c + down), 'Exchanged the two directions.', 'Divide each figure of the last row by the figure in the row of the product, and mind the signs.', true),
        err(say(0, c + up), 'Let the contribution fall to nil.', `Below ₹ ${c - down}, another plan is the best one.`),
        err(say(c, c + up), 'Took a higher contribution as the only safe change.', `It may also fall by ₹ ${down}.`),
        ...(down < up ? [err(say(down, up), 'Gave the changes, not the contributions.', `They start from ₹ ${c}.`)] : [err(say(c - down, c), 'Took a lower contribution as the only safe change.', `It may also rise by ₹ ${up}.`)]),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.indexOf(/contribution of (\S+) is/.exec(q.prompt.text)?.[1] ?? '');
    const c = n0(at(p.cj, j).k);
    const m = (d: number): Model => ({ aim: 'max', worth: p.cj.map((w, k) => n0(w.k) + (k === j ? d : 0)), needs: p.rows.map((r, k) => ({ takes: r.map(n0), sense: '=', rhs: n0(at(p.rhs, k)) })) });
    const plan = p.basis.reduce((z, b, k) => z + n0(b.cb.k) * n0(at(p.rhs, k)), 0);
    const units = n0(at(p.rhs, p.basis.findIndex((b) => b.name === at(p.names, j))));
    const best = (d: number) => bestByPlans(m(d)) - (plan + d * units) < 1e-4;
    let [lo, hi] = [0, 0];
    while (lo > -200 && best(lo - 1)) lo -= 1;
    while (hi < 400 && best(hi + 1)) hi += 1;
    return `From ₹ ${count(c + lo)} to ₹ ${count(c + hi)}`;
  },
});

const newZ = figure({
  id: 'N03.z-after-a-changed-contribution',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    let j = 0;
    const d = drawLast(rng, { aim: 'max', ...TWO_THREE(rng), worth: [10, 90, 1], den: 6 }, (g, m) => {
      j = rng.int(0, m.worth.length - 1);
      return g.table.basis.includes(j) && g.table.basis.filter((b) => b < m.worth.length).length === 2;
    });
    if (!d) return null;
    const { m, g } = d;
    const r = worthEnds(g, j);
    const by = rng.int(2, 12) * (rng.bool() ? 1 : -1);
    if (!r || (by > 0 ? by > r.up : -by > r.down)) return null;
    const plan = planOf(g, m.worth.length).map(n0);
    const other = plan.findIndex((v, k) => k !== j && v > 0);
    const z = n0(g.z.k);
    const right = z + by * at(plan, j);
    return {
      text: `${LAST} The contribution of ${at(X, j)} ${by > 0 ? 'rises' : 'falls'} by ₹ ${Math.abs(by)} a unit. What is the highest contribution of the firm now, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX],
      hints: ['First test whether the plan stays the best one. Do all figures of the last row stay at nil or below?', 'If the plan stays, only the units of this product count.'],
      working: [
        { title: 'Plan stays', text: `Outside the basis, no figure of Cj − Zj rises above nil when Cj of ${at(X, j)} is ${count(at(m.worth, j) + by)}` },
        { title: 'Change', text: `${units(at(plan, j))} × ₹ ${Math.abs(by)} = ${rupees(Math.abs(by) * at(plan, j))}` },
        { title: 'New Z', text: `${count(z)} ${by > 0 ? '+' : '−'} ${count(Math.abs(by) * at(plan, j))} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)}. The change is inside the range of this contribution, so the firm makes the same units as before.`,
      answer: right,
      errors: [
        err(z + by * at(plan, other), `Used the units of ${at(X, other)}.`, `The change concerns ${at(X, j)}, with ${units(at(plan, j))}.`, true),
        err(z - by * at(plan, j), 'Moved Z the wrong way.', `Z ${by > 0 ? 'rises' : 'falls'} with the contribution.`),
        err(z, 'Left Z as it was.', 'The plan stays, but each unit now earns another amount.'),
        err(z + by, 'Changed Z for one unit only.', `The plan has ${units(at(plan, j))}.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const m = /contribution of (\S+) (rises|falls) by ₹ (\d+)/.exec(q.prompt.text) ?? [];
    const by = Number(m[3]) * (m[2] === 'rises' ? 1 : -1);
    return bestByPlans({ aim: 'max', worth: p.cj.map((w, k) => n0(w.k) + (at(p.names, k) === m[1] ? by : 0)), needs: p.rows.map((r, k) => ({ takes: r.map(n0), sense: '=', rhs: n0(at(p.rhs, k)) })) });
  },
});

// ---------------------------------------------------------------- c6: decisions

const highestPay = figure({
  id: 'N03.highest-pay-for-an-hour',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: rng.pick([2, 3] as const), senses: ['<=', '<='], worth: [10, 90, 1], den: 6 }, (g, m) => [0, 1].every((i) => (price(g, m, i) ?? 0) > 0));
    if (!d) return null;
    const { m, g } = d;
    const i = rng.int(0, 1);
    const [y, z] = [price(g, m, i) as number, price(g, m, 1 - i) as number];
    const w = rng.step(20, 90, 5);
    const names = rng.pick(DEPTS).slice(0, 2);
    if (y === z) return null;
    return {
      text: `${LAST} The contributions are worked out after wages of ₹ ${w} for each ${names[i]} hour. What is the most that the firm should pay in all for one further ${names[i]} hour, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX, slackWords(names)],
      hints: ['Has the usual wage been taken off already when a contribution is worked out?'],
      working: [
        { title: 'Shadow price', text: `Under ${at(S, i)}: ₹ ${y}. This is what an hour brings after its usual wage` },
        { title: 'Highest pay', text: `${w} + ${y} = ${rupees(w + y)}` },
      ],
      explanation: `${rupees(w + y)}. The usual ₹ ${w} is already in the contributions. So the shadow price is the highest **extra** pay, on top of the wage.`,
      answer: w + y,
      errors: [
        err(y, 'Took the shadow price as the whole pay.', `The usual wage of ₹ ${w} has been taken off before, so it comes on top.`, true),
        err(w, 'Would pay the usual wage only.', `The hour brings ₹ ${y} more than its usual wage.`),
        err(w + z, 'Used the price of the other department.', `The ${names[i]} hours belong to ${at(S, i)}.`),
        err(w + y + z, 'Added the prices of both departments.', 'Only one kind of hour is bought.'),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const dept = /one further (\S+) hour/.exec(q.prompt.text)?.[1] ?? '';
    const listed = (/slacks of the (.+) hours/.exec(q.conventions.join(' '))?.[1] ?? '').split(/, | and /);
    return grab(q, /wages of ₹ (\d+)/) + Math.round((bestAfter(p, 'max', [{ name: at(S, listed.indexOf(dept)), by: 0.01 }]) - bestAfter(p, 'max', [])) * 100);
  },
});

const lowestPrice = figure({
  id: 'N03.lowest-price-for-a-new-product',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: 2, senses: ['<=', '<=', '<='], worth: [10, 90, 1], den: 6 }, (g, m) => [0, 1, 2].every((i) => price(g, m, i) !== null));
    if (!d) return null;
    const { m, g } = d;
    const y = [0, 1, 2].map((i) => price(g, m, i) as number);
    const h = [rng.int(1, 5), rng.int(1, 5), rng.int(2, 5)];
    const v = rng.step(40, 260, 5);
    const worth = h.reduce((s, k, i) => s + k * at(y, i), 0);
    const names = rng.pick(DEPTS);
    const idle = y.indexOf(0);
    if (idle < 0) return null;
    const rest = Math.max(...y);
    return {
      text: `${LAST} A new product would take ${h[0]} ${names[0]}, ${h[1]} ${names[1]} and ${h[2]} ${names[2]} hours a unit. Its variable cost is ${rupees(v)} a unit. From which selling price on does it pay to bring it into the plan, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX, slackWords(names), 'The usual pay for all hours is part of the variable cost.'],
      hints: ['What are its hours worth in the present plan?', 'At least one of the three departments has hours left over.'],
      working: [
        { title: 'Prices of an hour', text: names.map((n, i) => `${n} ₹ ${at(y, i)}`).join(', ') },
        { title: 'Worth of its hours', text: `${h.map((k, i) => `${k} × ${at(y, i)}`).join(' + ')} = ${rupees(worth)}` },
        { title: 'Lowest price', text: `${v} + ${worth} = ${rupees(v + worth)}` },
      ],
      explanation: `${rupees(v + worth)}. The price must cover the variable cost and what its hours earn now. ${y.filter((p) => p === 0).length === 1 ? `The ${names[idle]} hours cost the plan nothing, as some of them are idle.` : 'A kind of hours with the price nil costs the plan nothing, as some of them are idle.'}`,
      answer: v + worth,
      errors: [
        err(v, 'Asked for the variable cost only.', 'The new product takes hours away from products that earn a contribution.', true),
        err(worth, 'Left out the variable cost.', 'The worth of the hours comes on top of the variable cost.'),
        err(v + h.reduce((s, k) => s + k, 0) * rest, 'Valued all hours at the highest price.', 'Each department has its own price.'),
        err(v + worth + at(h, idle) * rest, `Gave the ${names[idle]} hours a price.`, 'This department has hours left over, so its price is nil.'),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const h = (/take (\d+) \S+, (\d+) \S+ and (\d+) /.exec(q.prompt.text) ?? []).slice(1).map(Number);
    // Setting aside the hours of a small batch shows what they earn now.
    const bit = 0.001;
    return Math.round(grab(q, /variable cost is ₹ ([\d,]+)/) + (bestAfter(p, 'max', []) - bestAfter(p, 'max', h.map((k, i) => ({ name: at(S, i), by: -k * bit })))) / bit);
  },
});

const movedHours = figure({
  id: 'N03.gain-from-moving-hours',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = drawLast(rng, { aim: 'max', n: rng.pick([2, 3] as const), senses: ['<=', '<='], worth: [10, 90, 1], den: 6 }, (g, m) => [0, 1].every((i) => (price(g, m, i) ?? 0) > 0));
    if (!d) return null;
    const { m, g } = d;
    const y = [0, 1].map((i) => price(g, m, i) as number) as [number, number];
    const [to, from] = y[0] > y[1] ? [0, 1] : [1, 0];
    const h = rng.int(2, 20);
    const gain = h * (at(y, to) - at(y, from));
    const after = g.table.rows.map((r, k) => at(g.table.rhs, k).add(at(r, slackCol(g, to)).sub(at(r, slackCol(g, from))).mul(frac(h))));
    if (gain <= 0 || after.some((v) => v.numerator < 0)) return null;
    const names = rng.pick(DEPTS).slice(0, 2);
    return {
      text: `${LAST} The workers can do both kinds of work at the same pay. The firm moves ${h} hours a week from ${names[from]} to ${names[to]}. By how much does its highest contribution rise, in rupees a week?`,
      tables: [stageTable(g)],
      conventions: [INDEX, slackWords(names), 'Quantities may be fractions.'],
      hints: ['One department gains hours, the other loses them.', 'Change all quantities for both moves at once, and test that none falls below nil.'],
      working: [
        { title: 'One hour moved', text: `+${at(y, to)} in ${names[to]}, −${at(y, from)} in ${names[from]}: ₹ ${at(y, to) - at(y, from)}` },
        { title: 'Test', text: g.table.basis.map((b, k) => `${at(g.table.names, b)} = ${ft(at(after, k))}`).join(', ') },
        { title: 'Rise', text: `${h} × ${at(y, to) - at(y, from)} = ${rupees(gain)}` },
      ],
      explanation: `${rupees(gain)}. Both changes happen at once, so they are tested together. No quantity falls below nil, and both prices hold.`,
      answer: gain,
      errors: [
        err(h * at(y, to), 'Forgot the hours that the other department loses.', `Each of them is worth ₹ ${at(y, from)} there.`, true),
        err(h * (y[0] + y[1]), 'Added the two prices.', 'One department gains, but the other loses.'),
        err(at(y, to) - at(y, from), 'Gave the gain from one hour.', `The firm moves ${h} hours.`),
        err(h * at(y, from), 'Gave the loss of one department.', `The gain of the other one, ${h} × ${at(y, to)}, is larger.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const m = /moves (\d+) hours a week from (\S+) to (\S+)\./.exec(q.prompt.text) ?? [];
    const listed = (/slacks of the (.+) hours/.exec(q.conventions.join(' '))?.[1] ?? '').split(/, | and /);
    const name = (d?: string) => at(S, listed.indexOf(d ?? ''));
    return bestAfter(p, 'max', [{ name: name(m[2]), by: -Number(m[1]) }, { name: name(m[3]), by: Number(m[1]) }]) - bestAfter(p, 'max', []);
  },
});

const overtime = figure({
  id: 'N03.overtime-worth-buying',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const i = rng.int(0, 2);
    const d = drawEnd(rng, i);
    if (!d) return null;
    const { m, g, up, y, next } = d;
    if (y - next < 2) return null;
    const rate = rng.int(next + 1, y - 1);
    const offer = up + rng.int(4, 24);
    const names = rng.pick(DEPTS);
    const b = at(m.needs, i).rhs;
    const f = g.table.rows.flatMap((r, k) => { const v = at(r, slackCol(g, i)); return v.numerator === 0 ? [] : [Math.abs(n0(at(g.table.rhs, k).div(v)))]; });
    return {
      text: `${pickFirm(rng)} plans two products:\n${modelLines(m, names.map((n) => `${n} hours`))}\n\nThe last simplex table is shown. The workers offer up to ${offer} further ${names[i]} hours at ₹ ${rate} an hour on top of the usual pay. How many of them should the firm take?`,
      tables: [stageTable(g)],
      conventions: [INDEX, 'The usual pay is already in the contributions.', 'Quantities may be fractions.'],
      hints: ['Compare the extra pay with the shadow price.', 'How many hours can come in before the price falls, and what is an hour worth after that?'],
      working: [
        { title: 'Price now', text: `₹ ${y} an hour, more than ₹ ${rate}` },
        { title: 'It holds', text: `${rowsText(g, i, 'd')}. The first one reaches nil at d = ${up}` },
        { title: 'After that', text: next === 0 ? 'A further hour is worth nothing' : `A further hour is worth ₹ ${next}, less than ₹ ${rate}` },
        { title: 'Take', text: `${up} hours, with a net gain of ${up} × (${y} − ${rate}) = ${rupees(up * (y - rate))}` },
      ],
      explanation: `${up} hours. Up to this point each hour brings more than it costs. From there on, its worth falls below the extra pay.`,
      answer: up,
      errors: [
        err(offer, 'Took all the hours, as the price is above the pay.', `The price holds for ${up} hours only.`, true),
        err(b + up, 'Gave the hours of the week in all.', `The firm has ${count(b)} of them already.`),
        ...f.filter((v) => Number.isInteger(v) && v !== up && v > 1).map((v) => err(v, 'Used the wrong row of the table.', 'Only a quantity that falls as hours come in can stop the price, and the first one to reach nil counts.')),
        err(offer - up, 'Gave the hours that the firm should refuse.', `The first ${up} are the ones that pay.`),
        err(up * 2, 'Went past the end of the range.', `After ${up} hours a quantity is nil.`),
      ],
    };
  },
  check(q) {
    const [head, tail] = q.prompt.text.split('\n\n') as [string, string];
    const m = readModel(head);
    const [, offer, dept, rate] = /up to (\d+) further (\S+) hours at ₹ (\d+)/.exec(tail) ?? [];
    const i = [...head.matchAll(/\((\S+) hours\)/g)].findIndex((h) => h[1] === dept);
    let best = { e: 0, v: -Infinity };
    for (let e = 0; e <= Number(offer); e++) {
      const v = bestByPlans({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, rhs: n.rhs + e } : n)) }) - e * Number(rate);
      if (v > best.v + 1e-4) best = { e, v };
    }
    return best.e;
  },
});

// ---------------------------------------------------------------- c7: values and bounds

const zFromPrices = figure({
  id: 'N03.z-from-the-prices',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const dept = rng.pick(DEPTS);
    const b = [rng.step(60, 240, 10), rng.step(60, 240, 10)] as [number, number];
    const y = [rng.int(4, 30), rng.int(4, 30)] as [number, number];
    const [P, p] = [rng.step(5, 40, 5), rng.int(2, 15)];
    if (y[0] === y[1]) return null;
    const right = b[0] * y[0] + b[1] * y[1] - P * p;
    if (right < 500) return null;
    const hours = b[0] * y[0] + b[1] * y[1];
    return {
      text: `${pickFirm(rng)} has solved a maximum. The table shows its limits and by how much one more unit of each right side would change the highest contribution. What is this highest contribution?`,
      tables: [table(['Limit', 'Right side', 'Change of Z for one more'], [
        [`${dept[0][0]?.toUpperCase()}${dept[0].slice(1)} hours`, `≤ ${count(b[0])}`, `+₹ ${y[0]}`],
        [`${dept[1][0]?.toUpperCase()}${dept[1].slice(1)} hours`, `≤ ${count(b[1])}`, `+₹ ${y[1]}`],
        ['Units promised to a buyer', `≥ ${count(P)}`, `−₹ ${p}`],
      ])],
      hints: ['The highest Z of a problem equals the lowest W of its dual.', 'W is the sum of right side × price. Which sign has the promise?'],
      working: [
        { title: 'Hours', text: `${b[0]} × ${y[0]} + ${b[1]} × ${y[1]} = ${count(hours)}` },
        { title: 'Promise', text: `${P} × (−${p}) = −${count(P * p)}` },
        { title: 'Z = W', text: `${count(hours)} − ${count(P * p)} = ${rupees(right)}` },
      ],
      explanation: `${rupees(right)}. At the best plan, the worth of all right sides equals the contribution. A promise that binds counts with a minus sign.`,
      answer: right,
      errors: [
        err(hours + P * p, 'Added the promise.', 'It ties the firm, so its worth is taken off.', true),
        ...(rng.int(1, 3) > 1 ? [err(hours, 'Left the promise out.', 'It binds and has a price as well.')] : []),
        err(P * p, 'Gave the worth of the promise only.', 'The hours have prices too.'),
        rng.bool() ? err(b[0] * y[0] - P * p, `Left the ${dept[1]} hours out.`, 'Every limit with a price counts.') : err(b[0] * y[1] + b[1] * y[0] - P * p, 'Exchanged the prices of the hours.', 'Each right side goes with its own price.'),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + Number((r[1] ?? '').replace(/[^\d]/g, '')) * Number((r[2] ?? '').replace(/[^\d]/g, '')) * ((r[2] ?? '').startsWith('−') ? -1 : 1), 0),
});

const ceiling = figure({
  id: 'N03.ceiling-from-trial-prices',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const a = [[rng.int(1, 5), rng.int(1, 5)], [rng.int(1, 5), rng.int(1, 5)]] as [[number, number], [number, number]];
    const y = [rng.int(3, 20), rng.int(3, 20)] as [number, number];
    const c = [0, 1].map((j) => at(a[0], j) * y[0] + at(a[1], j) * y[1] - rng.int(0, 4)) as [number, number];
    const m: Model = { aim: 'max', worth: c, needs: a.map((r) => ({ takes: r, sense: '<=', rhs: rng.step(60, 240, 10) })) };
    const [b1, b2] = m.needs.map((n) => n.rhs) as [number, number];
    if (y[0] === y[1] || b1 === b2 || c[0] === c[1] || c[0] < 6 || c[1] < 6 || a[0][0] * a[1][1] === a[0][1] * a[1][0]) return null;
    const x: [number, number] = [rng.int(5, 30), rng.int(5, 30)];
    if (m.needs.some((n) => at(n.takes, 0) * x[0] + at(n.takes, 1) * x[1] > n.rhs)) return null;
    const [Z, W] = [c[0] * x[0] + c[1] * x[1], b1 * y[0] + b2 * y[1]];
    if (Z > 0.92 * W) return null;
    const cover = (j: number) => `${at(a[0], j)} × ${y[0]} + ${at(a[1], j)} × ${y[1]} = ${at(a[0], j) * y[0] + at(a[1], j) * y[1]} ≥ ${at(c, j)}`;
    return {
      text: `${modelLines(m)}\n\nA planner tries x₁ = ${x[0]} and x₂ = ${x[1]}, and the prices y₁ = ₹ ${y[0]} and y₂ = ₹ ${y[1]}. Which ceiling for the contribution of every plan do these prices give, without solving the problem?`,
      hints: ['Do the prices keep all lines of the dual?', 'No plan earns more than the resources are worth at such prices.'],
      working: [
        { title: 'Prices are allowed', text: `${cover(0)} and ${cover(1)}` },
        { title: 'Worth of the resources', text: `${count(b1)} × ${y[0]} + ${count(b2)} × ${y[1]} = ${rupees(W)}` },
        { title: 'The trial plan', text: `It earns ${rupees(Z)}, so the best Z lies between ${rupees(Z)} and ${rupees(W)}` },
      ],
      explanation: `${rupees(W)}. Any prices that keep the lines of the dual give a ceiling for Z, and any plan that keeps the limits gives a floor.`,
      answer: W,
      errors: [
        err(Z, 'Gave what the trial plan earns.', 'This is a floor. A better plan may exist.', true),
        ...rng.shuffle([
          err(b1 * y[1] + b2 * y[0], 'Exchanged the two prices.', 'y₁ belongs to limit 1, and y₂ to limit 2.'),
          err(W + Z, 'Added the floor and the ceiling.', 'They are two bounds for the same figure.'),
          err(b1 * y[0], 'Valued the first resource only.', 'Both resources have a price.'),
          err(b1 * c[0] + b2 * c[1], 'Multiplied the right sides by contributions.', 'Right sides go with prices, contributions with units.'),
        ]),
      ],
    };
  },
  check(q) {
    const m = readModel(q.prompt.text.split('\n\n')[0] as string);
    const y = [grab(q, /y₁ = ₹ (\d+)/), grab(q, /y₂ = ₹ (\d+)/)];
    return m.worth.every((c, j) => m.needs.reduce((s, n, i) => s + at(n.takes, j) * at(y, i), 0) >= c) ? m.needs.reduce((s, n, i) => s + n.rhs * at(y, i), 0) : NaN;
  },
});

export const figureTemplates: Template[] = [
  dualObjective, priceSigns, limitOfVariable, priceFromPlan, notMade, fromDualTable, oneMore, twoResults, tighterNeed, hoursRange, movedPlan, beyond,
  leftOut, contributionRange, newZ, highestPay, lowestPrice, movedHours, overtime, zFromPrices, ceiling,
].map(twoMarks);
