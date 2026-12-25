/**
 * N02 figure templates: standard form with slack, surplus and artificial variables, tables completed and carried on,
 * least costs and equations by the big M method, and special cases read from a last table.
 */
import type { Fraction } from '@/engine/math/fraction';
import { enter, freeColumns, isArtificial } from '@/engine/operations/programme';
import { frac } from '@/engine/operations/simplex';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, count, err, grab, pickFirm, rupees } from '../C/costing.shared';
import {
  A, GONE, INDEX, S, X, aimText, at, bestByPlans, clean, drawModel, drawTied, figure, fullObjective, ft, gauss, indexOf, lineText, modelLines, nameOf, needLine, planOf, planText, readModel, readStage,
  rule, solveModel, stageTable, sumOfProducts, turnsText, twoMarks, weightOf, weightText, worded, type Model, type Solved, type Stage,
} from './N02.shared';

const FRACTIONS = 'Quantities may be fractions.';
const n0 = (f: Fraction): number => f.toNumber();
/** '1 hour', '4 hours' */
const hours = (n: number): string => `${count(n)} hour${n === 1 ? '' : 's'}`;
const senses = (rng: Rng, k: number) => Array.from({ length: k }, () => rng.pick(['<=', '>=', '='] as const));

// ---------------------------------------------------------------- c1: standard form

const columns = figure({
  id: 'N02.columns-of-the-first-table',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const n = rng.int(2, 8);
    const [a, b, c] = [rng.int(2, 6), rng.int(2, 5), rng.int(2, 5)];
    const right = n + a + 2 * b + c;
    return {
      text: `A linear programme has ${n} products. It has ${a} limits of the kind ≤, ${b} of the kind ≥ and ${c} equations. All right sides are above nil. It is to be solved by the simplex method with artificial variables. How many variables does the first table hold in all?`,
      conventions: ['Count the variables of the products too.'],
      hints: ['What does each kind of limit need: a slack, a surplus, an artificial variable, or two of them?'],
      working: [
        { title: 'Kind ≤', text: `${a} slack variables` },
        { title: 'Kind ≥', text: `${b} surplus and ${b} artificial variables` },
        { title: 'Equations', text: `${c} artificial variables` },
        { title: 'In all', text: `${n} + ${a} + 2 × ${b} + ${c} = ${right}` },
      ],
      explanation: `${right}. A limit ≥ needs two extra variables, because its surplus stands with a minus sign and cannot start the basis.`,
      answer: right,
      errors: [
        err(n + a + b + c, 'Gave each limit one extra variable.', 'A limit of the kind ≥ needs a surplus and an artificial variable.', true),
        err(right - n, 'Left the products out.', 'The products have columns in the table as well.'),
        err(right + a, 'Gave the limits ≤ an artificial variable too.', 'Their slack has +1 and can start the basis by itself.'),
        err(n + 2 * (a + b + c), 'Gave every limit two extra variables.', 'Only a limit ≥ needs two.'),
        err(right - c, 'Gave the equations no extra variable.', 'Without an artificial variable, an equation has nothing to start the basis with.'),
        err(right + c, 'Gave each equation two extra variables.', 'An equation leaves nothing over, so it has no slack and no surplus.'),
      ],
    };
  },
  check(q) {
    const g = (re: RegExp) => grab(q, re);
    const per: Record<string, number> = { a: 1, b: 2, c: 1 };
    return g(/has (\d+) products/) + g(/has (\d+) limits/) * (per.a as number) + g(/≤, (\d+) of/) * (per.b as number) + g(/and (\d+) equations/) * (per.c as number);
  },
});

const turnedLine = worded({
  id: 'N02.line-with-a-negative-right-side',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const least = rng.bool();
    const i = rng.int(0, 2);
    const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
    const r = rng.int(5, 60);
    const minusFirst = rng.bool();
    const given = minusFirst ? [-a, b] : [a, -b];
    const turned = given.map((k) => -k);
    const [s, art] = [at(S, i), at(A, i)];
    const line = (ks: number[], extra: string, rhs: number) => `${lineText(ks, X, '=', 0).replace(' = 0', '')} ${extra} = ${rhs < 0 ? '−' : ''}${Math.abs(rhs)}`;
    // ≤ −r becomes ≥ r, and ≥ −r becomes ≤ r.
    const right = least ? line(turned, `+ ${s}`, r) : line(turned, `− ${s} + ${art}`, r);
    return {
      text: `Limit ${i + 1} of a programme is ${lineText(given, X, least ? '>=' : '<=', 0).replace(/ 0$/, '')} −${r}.\n\nHow does it enter the first simplex table?`,
      conventions: [`${s} is a slack or a surplus and ${art} an artificial variable. No right side may be below nil.`],
      hints: ['Multiply the whole line by −1 first. What happens to the sign ≤ or ≥?'],
      working: [
        { title: 'Times −1', text: `${lineText(turned, X, least ? '<=' : '>=', r)}` },
        { title: 'Extra variables', text: least ? `${s} takes up what is left: ${right}` : `${s} is taken off, and ${art} is added to start the basis: ${right}` },
      ],
      explanation: `${right}. Multiplying by −1 turns every sign, and also ${least ? '≥ into ≤, so a slack is enough' : '≤ into ≥, so an artificial variable is needed'}.`,
      correct: right,
      errors: [
        err(least ? line(turned, `− ${s} + ${art}`, r) : line(turned, `+ ${s}`, r), 'Turned the signs of the figures, but not the direction of the limit.', `After × (−1), the limit reads ${least ? '≤' : '≥'} ${r}.`, true),
        err(line(given, least ? `− ${s} + ${art}` : `+ ${s}`, -r), 'Left the right side below nil.', 'The first plan would then hold a quantity below nil.'),
        err(line(given, `− ${s} + ${art}`, r), 'Turned the sign of the right side only.', 'All figures of the line must be multiplied by −1.'),
        err(line(given, `+ ${s}`, r), 'Turned the sign of the right side only.', 'All figures of the line must be multiplied by −1.'),
      ],
    };
  },
  check(q) {
    // A plan with whole figures that keeps the given line must keep the marked one with nothing below nil, and the other way round.
    const m = /is (.+) ([≤≥]) −(\d+)\./.exec(q.prompt.text);
    const least = m?.[2] === '≥';
    const i = grab(q, /Limit (\d)/) - 1;
    const ks = X.slice(0, 2).map((x) => { const f = new RegExp(`(−|\\+ |− |^)(\\d*)${x}`).exec(m?.[1] ?? ''); return (f?.[1]?.includes('−') ? -1 : 1) * Number(f?.[2] || 1); });
    const body = lineText(ks.map((k) => -k), X, '=', 0).replace(' = 0', '');
    return `${body} ${least ? `+ ${at(S, i)}` : `− ${at(S, i)} + ${at(A, i)}`} = ${m?.[3]}`;
  },
});

const penalties = worded({
  id: 'N02.objective-with-penalties',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const m: Model = {
      aim: rng.pick(['max', 'min'] as const),
      worth: [rng.int(3, 30), rng.int(3, 30)],
      needs: senses(rng, 3).map((sense) => ({ takes: [rng.int(1, 6), rng.int(1, 6)], sense, rhs: rng.step(10, 90, 5) })),
    };
    const kinds = m.needs.map((n) => n.sense);
    if (kinds.every((k) => k === '<=') || kinds.every((k) => k !== '<=')) return null;
    const right = fullObjective(m);
    const other = fullObjective(m, m.aim === 'max' ? '+' : '−');
    const extra = m.needs.map((n, i) => ({ n, i }));
    const slacks = extra.filter(({ n }) => n.sense !== '=').map(({ i }) => ` + 0${at(S, i)}`).join('');
    const sign = m.aim === 'max' ? '−' : '+';
    const every = `${aimText(m)}${slacks}${extra.map(({ i }) => ` ${sign} M${at(A, i)}`).join('')}`;
    const onSlack = `${aimText(m)}${extra.map(({ n, i }) => (n.sense === '<=' ? ` ${sign} M${at(S, i)}` : ` + 0${at(A, i)}`)).join('')}`;
    return {
      text: `${modelLines(m)}\n\nWhat is the objective of the first table in the big M method?`,
      conventions: ['M is a very large number.', 'Extra variables carry the number of their limit: s for slack and surplus, A for artificial.'],
      hints: [`An artificial variable must be unwelcome. Does ${sign === '−' ? 'a large minus' : 'a large plus'} do this in a ${m.aim === 'max' ? 'maximum' : 'minimum'}?`],
      working: extra.map(({ n, i }) => ({ title: `Limit ${i + 1}`, text: n.sense === '<=' ? `≤: slack ${at(S, i)}, worth nil` : n.sense === '>=' ? `≥: surplus ${at(S, i)}, worth nil, and ${at(A, i)} with ${sign}M` : `=: only ${at(A, i)} with ${sign}M` })),
      explanation: `${right}. In a ${m.aim === 'max' ? 'maximum, −M pulls Z far down' : 'minimum, +M pushes the cost far up'} as long as an artificial variable is in the plan.`,
      correct: right,
      errors: [
        err(other, 'Gave the penalty the wrong sign.', `In a ${m.aim === 'max' ? 'maximum, +M' : 'minimum, −M'} would make artificial variables most welcome.`, true),
        err(every, 'Gave every limit an artificial variable.', 'A limit ≤ starts with its slack and needs none.'),
        err(onSlack, 'Put the penalty on the slacks.', 'Unused hours are allowed and cost nothing. Only artificial variables must be driven out.'),
        err(`${aimText(m)}${slacks}`, 'Left the artificial variables out.', 'Without a penalty nothing would drive them out of the plan.'),
      ],
    };
  },
  check: (q) => fullObjective(readModel(q.prompt.text)),
});

const start = worded({
  id: 'N02.first-basis',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const needs = senses(rng, 3).map((sense) => ({ takes: [rng.int(1, 6), rng.int(1, 6)], sense, rhs: rng.step(10, 90, 5) }));
    const m: Model = { aim: rng.pick(['max', 'min'] as const), worth: [rng.int(3, 30), rng.int(3, 30)], needs };
    const kinds = needs.map((n) => n.sense);
    if (!kinds.includes('<=') || !kinds.includes('>=')) return null;
    const list = (f: (s: string, i: number) => string) => kinds.map(f).join(', ');
    const right = list((s, i) => (s === '<=' ? at(S, i) : at(A, i)));
    return {
      text: `${modelLines(m)}\n\nWhich variables form the first basis?`,
      conventions: ['s stands for slack or surplus and A for artificial variables. Each carries the number of its limit.'],
      hints: ['Each row needs a variable that has +1 in this row and nil in the others.'],
      working: kinds.map((s, i) => ({ title: `Limit ${i + 1}`, text: s === '<=' ? `+ ${at(S, i)}: the slack can start` : s === '>=' ? `− ${at(S, i)} + ${at(A, i)}: the surplus has −1, so ${at(A, i)} starts` : `+ ${at(A, i)}: an equation has no slack, so ${at(A, i)} starts` })),
      explanation: `${right}. The products are at nil in the first table, so each row is filled by a slack or by an artificial variable.`,
      correct: right,
      errors: [
        err(list((_, i) => at(S, i)), 'Started with a surplus.', 'With the products at nil, a surplus would have to be below nil.', true),
        err(list((_, i) => at(A, i)), 'Gave every row an artificial variable.', 'A slack has +1 in its row and can start by itself.'),
        err(list((s, i) => (s === '<=' ? at(A, i) : at(S, i))), 'Exchanged the two kinds.', 'The slack of a limit ≤ starts the basis. A limit ≥ needs an artificial variable.'),
        err(['x₁', 'x₂', right.split(', ')[2] as string].join(', '), 'Began with the products in the basis.', 'The method starts at the origin, where no product is made.'),
      ],
    };
  },
  check: (q) => readModel(q.prompt.text).needs.map((n, i) => (n.sense === '<=' ? at(S, i) : at(A, i))).join(', '),
});

// ---------------------------------------------------------------- c2: a table completed

/** A table on the way or at the end, of a maximum with limits ≤ only. */
const drawTable = (rng: Rng, n: 2 | 3, m: 2 | 3, last: boolean, fits: (g: Stage, s: Solved, md: Model) => boolean) => {
  let hit: Stage | null = null;
  const d = drawModel(rng, { aim: 'max', n, senses: Array.from({ length: m }, () => '<=' as const), turns: [2, 4] }, (s, md) => {
    if (!clean(s)) return false;
    const g = last ? s.last : at(s.stages, rng.int(1, s.stages.length - 2));
    if (!fits(g, s, md)) return false;
    hit = g;
    return true;
  });
  return d && hit ? { ...d, g: hit as Stage } : null;
};
const cellsOf = (g: Stage, j: number): Fraction[] => g.table.rows.map((r) => at(r, j));
const cbs = (g: Stage) => g.table.basis.map((b) => ({ cb: { m: frac(0), k: at(g.table.worth, b).k } }));

const missingWorth = figure({
  id: 'N02.worth-behind-an-index-figure',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const out = (g: Stage) => g.table.names.findIndex((x, j) => x.startsWith('x') && !g.table.basis.includes(j));
    const d = drawTable(rng, 3, 2, rng.bool(), (g) => { const j = out(g); return j >= 0 && at(g.index, j).k.denominator === 1 && cbs(g).filter((b) => b.cb.k.numerator !== 0).length === 2; });
    if (!d) return null;
    const { g } = d;
    const j = out(g);
    const x = nameOf(g, j);
    const t = stageTable(g);
    const k = at(g.index, j).k;
    const answer = n0(at(g.table.worth, j).k);
    const z = answer - n0(k);
    t.rows = t.rows.map((r, i) => (i === 0 ? r.map((v, c) => (c === j + 1 ? '?' : v)) : r));
    const wrong = [
      err(z, 'Gave Zj alone.', `The last row says that Cj differs from Zj by ${ft(k)}.`, true),
      err(z - n0(k), 'Took the index off instead of adding it.', 'Cj − Zj is given, so Cj = Zj + this figure.'),
      ...g.table.basis.map((b, i) => err(n0(at(cbs(g), i).cb.k.mul(at(cellsOf(g, j), i)).add(k)), `Used the row of ${nameOf(g, b)} only.`, 'Zj adds up both rows of the basis.')),
      err(Math.abs(n0(k)), 'Copied the figure of the last row.', 'This is only the difference between Cj and Zj.'),
      err(cbs(g).reduce((s, b) => s + n0(b.cb.k), 0), 'Added up the two Cb.', 'Each Cb must be multiplied by the figure of its row.'),
      err(cbs(g).reduce((s, b) => s + n0(b.cb.k), 0) + n0(k), 'Left out the figures of the column.', 'Each Cb must be multiplied by the figure of its row.'),
    ].filter((e) => e.value > 0 && Number.isInteger(e.value));
    return {
      text: `In this simplex table of a maximum, the contribution of ${x} is smudged. What was it, in rupees a unit?`,
      tables: [t],
      conventions: [INDEX],
      hints: [`Work out Zj for ${x}: each Cb times the figure of its row.`, 'Then Cj = Zj + (Cj − Zj).'],
      working: [
        { title: 'Zj', text: `${sumOfProducts(cbs(g), cellsOf(g, j))} = ${count(z)}` },
        { title: 'Cj', text: `${count(z)} ${n0(k) < 0 ? '−' : '+'} ${ft(k).replace('−', '')} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. Any one figure that is missing in a column can be found from the others, because the last row must be Cj − Zj.`,
      answer,
      errors: wrong,
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.indexOf(/contribution of (\S+) is/.exec(q.prompt.text)?.[1] ?? '');
    return n0(weightOf(p.rows.map((r) => at(r, j)), p.basis).k.add(readStageIndex(p.index, j)));
  },
});
const readStageIndex = (row: readonly string[], j: number): Fraction => { const m = /^(−?)([\d,]+)(?:\/(\d+))?$/.exec(at(row, j)); return m ? frac((m[1] ? -1 : 1) * Number((m[2] as string).replace(/,/g, '')), Number(m[3] ?? 1)) : frac(0); };

const missingQuantity = figure({
  id: 'N02.quantity-behind-the-total',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const d = drawTable(rng, 2, 3, true, (g) => g.table.basis.filter((b) => b < 2).length === 2);
    if (!d) return null;
    const { g } = d;
    const rows = g.table.basis.flatMap((b, i) => (b < 2 ? [i] : []));
    const r = rng.pick(rows);
    const o = rows.find((i) => i !== r) as number;
    const [cr, co] = [at(cbs(g), r).cb.k, at(cbs(g), o).cb.k].map(n0) as [number, number];
    const [qr, qo] = [at(g.table.rhs, r), at(g.table.rhs, o)].map(n0) as [number, number];
    const z = n0(g.z.k);
    const x = nameOf(g, at(g.table.basis, r));
    const t = stageTable(g);
    t.rows = t.rows.map((row, i) => (i === r + 1 ? [...row.slice(0, -1), '?'] : row));
    return {
      text: `This is the last simplex table of a maximum. One quantity cannot be read any more. How many units of ${x} does the best plan make?`,
      tables: [t],
      conventions: [INDEX],
      hints: ['Z is the sum of Cb × quantity over all rows.', 'A slack in the basis adds nothing to Z.'],
      working: [
        { title: 'Z', text: `${count(co)} × ${count(qo)} + ${count(cr)} × ${x} + 0 = ${count(z)}` },
        { title: 'Solve', text: `${count(cr)} × ${x} = ${count(z)} − ${count(co * qo)} = ${count(cr * qr)}, so ${x} = ${count(qr)}` },
      ],
      explanation: `${count(qr)} ${qr === 1 ? 'unit' : 'units'}. The total of the table ties the quantities of the basis to their contributions.`,
      answer: qr,
      errors: [
        ...[
          err((z - co * qo) / co, 'Divided by the contribution of the other product.', `What is left of Z comes from ${x}, at ${rupees(cr)} a unit.`),
          err(z / cr, `Gave the whole of Z to ${x}.`, `${rupees(co * qo)} of it come from the other product.`),
          err((z - co * qo - n0(at(g.table.rhs, 3 - r - o))) / cr, 'Took the slack off as if it were money.', 'Its Cb is nil, so it adds nothing to Z.'),
          err((z + co * qo) / cr, 'Added the worth of the other product instead of taking it off.', 'Both products together make up Z.'),
          err(z / (cr + co), 'Divided by both contributions together.', 'The two products are not made in equal numbers.'),
        ].filter((e) => Number.isInteger(e.value) && e.value > 0).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
        err(qo, 'Read the quantity of the other product.', `The question asks for ${x}.`),
        err(cr, 'Copied the contribution of a unit.', 'The figure in brackets is Cb, in rupees.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0]?.rows ?? [];
    const p = readStage(q);
    const z = readStageIndex([(t[t.length - 1]?.[t[0]?.length ? t[0].length - 1 : 0] ?? '').replace('Z = ', '')], 0);
    const r = t.slice(1, -1).findIndex((row) => row[row.length - 1] === '?');
    const rest = p.basis.reduce((s, b, i) => (i === r ? s : s.add(b.cb.k.mul(at(p.rhs, i)))), frac(0));
    return n0(z.sub(rest).div(at(p.basis, r).cb.k));
  },
});

const hoursBehind = figure({
  id: 'N02.hours-behind-a-last-table',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const d = drawTable(rng, 2, 3, true, (g) => g.table.basis.filter((b) => b < 2).length === 2);
    if (!d) return null;
    const { g, m } = d;
    const free = g.table.basis.find((b) => b >= 2) as number;
    const i = free - 2;
    const [x1, x2] = planOf(g, 2).map(n0) as [number, number];
    const need = at(m.needs, i);
    const [a, b] = need.takes as [number, number];
    const left = n0(at(g.table.rhs, g.table.basis.indexOf(free)));
    const used = a * x1 + b * x2;
    if (a === 0 || b === 0 || a === b || x1 === x2) return null;
    return {
      text: `A clerk has kept only the last simplex table of ${pickFirm(rng)}. The clerk remembers that a unit of x₁ takes ${hours(a)} in department ${i + 1} and a unit of x₂ takes ${b}. How many hours did department ${i + 1} have?`,
      tables: [stageTable(g)],
      conventions: [INDEX, `${at(S, i)} is the slack of department ${i + 1}.`],
      hints: ['Hours there = hours used by the plan + slack.'],
      working: [
        { title: 'Plan', text: `x₁ = ${count(x1)}, x₂ = ${count(x2)}, ${at(S, i)} = ${count(left)}` },
        { title: 'Used', text: `${a} × ${count(x1)} + ${b} × ${count(x2)} = ${count(used)}` },
        { title: 'There were', text: `${count(used)} + ${count(left)} = ${count(need.rhs)}` },
      ],
      explanation: `${count(need.rhs)} hours. This is also a good test of a finished table: put the plan back into the first limits.`,
      answer: need.rhs,
      errors: [
        err(used, 'Left the slack out.', `${at(S, i)} is in the basis, so ${count(left)} hours are not used.`, true),
        err(used - left, 'Took the slack off.', 'Unused hours were there too, so they are added.'),
        err(b * x1 + a * x2 + left, 'Exchanged the hours of the two products.', `A unit of x₁ takes ${hours(a)}, one of x₂ ${b}.`),
        err(x1 + x2 + left, 'Added up units and hours.', 'Units must first be turned into hours.'),
        err(Math.max(a, b) * (x1 + x2) + left, 'Used the higher hours for both products.', `Only a unit of ${a > b ? 'x₁' : 'x₂'} takes ${hours(Math.max(a, b))}.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const i = grab(q, /in department (\d)/) - 1;
    const qty = (name: string) => { const r = p.basis.findIndex((b) => b.name === name); return r < 0 ? 0 : n0(at(p.rhs, r)); };
    return grab(q, /x₁ takes (\d+)/) * qty('x₁') + grab(q, /x₂ takes (\d+)/) * qty('x₂') + qty(at(S, i));
  },
});

const wrongFigure = worded({
  id: 'N02.wrong-figure-in-the-last-row',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const d = drawTable(rng, 3, 2, rng.bool(), (g) => g.index.every((w) => w.k.denominator <= 3));
    if (!d) return null;
    const { g } = d;
    const outside = g.table.names.map((_, j) => j).filter((j) => !g.table.basis.includes(j));
    const bad = rng.pick(outside);
    const slip = rng.pick([-3, -2, -1, 1, 2, 3]);
    const shown = at(g.index, bad).k.add(frac(slip));
    const t = stageTable(g);
    t.rows = t.rows.map((r) => (r[0] === 'Cj − Zj' ? r.map((v, c) => (c === bad + 1 ? ft(shown) : v)) : r));
    const say = (j: number, f: Fraction) => `${nameOf(g, j)}: it should be ${ft(f)}`;
    const right = say(bad, at(g.index, bad).k);
    const others = rng.shuffle(outside.filter((j) => j !== bad));
    const [o1, o2] = others as [number, number];
    const turnedText = at(g.index, bad).k.mul(frac(-1));
    return {
      text: 'In this simplex table of a maximum, one figure of the row Cj − Zj is wrong. All other figures are right. Which one is wrong, and what should it be?',
      tables: [t],
      conventions: [INDEX],
      hints: ['Work out Cj − Zj again for the variables outside the basis. For basic variables it must be nil.'],
      working: outside.map((j) => ({ title: nameOf(g, j), text: `${ft(at(g.table.worth, j).k)} − (${sumOfProducts(cbs(g), cellsOf(g, j))}) = ${ft(at(g.index, j).k)}${j === bad ? `, but the table says ${ft(shown)}` : ''}` })),
      explanation: `${right}. A slip in the last row can bring the wrong variable in, or stop the work too early. A second look costs little.`,
      correct: right,
      errors: [
        err(turnedText.numerator === 0 ? say(bad, frac(slip)) : say(bad, turnedText), 'Worked out Zj − Cj.', 'The row is Cj − Zj, so Zj is taken off Cj.', true),
        err(say(o1, at(g.index, o1).k.add(frac(slip))), 'Slipped in a column that is right.', `Cj − Zj of ${nameOf(g, o1)} is ${ft(at(g.index, o1).k)}, as the table says.`),
        err(say(o2, at(g.index, o2).k.sub(frac(slip))), 'Slipped in a column that is right.', `Cj − Zj of ${nameOf(g, o2)} is ${ft(at(g.index, o2).k)}, as the table says.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.findIndex((_, k) => !indexOf(p, k).k.eq(readStageIndex(p.index, k)));
    return `${at(p.names, j)}: it should be ${ft(indexOf(p, j).k)}`;
  },
});

// ---------------------------------------------------------------- c3: the work carried on

const nextTurn = worded({
  id: 'N02.next-turn',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const d = drawTable(rng, 3, 2, false, (g) => g.turn !== null && g.turn.ratios.every((r) => r !== null));
    if (!d?.g.turn) return null;
    const { g } = d;
    const { col, row, ratios } = d.g.turn;
    const say = (j: number, r: number) => `${nameOf(g, j)} enters, ${nameOf(g, at(g.table.basis, r))} leaves`;
    const outside = g.table.names.map((_, j) => j).filter((j) => !g.table.basis.includes(j) && j !== col);
    const lowest = outside.reduce((a, b) => (n0(at(g.index, b).k) < n0(at(g.index, a).k) ? b : a));
    const [r2, x] = [1 - row, nameOf(g, col)];
    return {
      text: 'This simplex table of a maximum is not yet the last one. What happens in the next turn?',
      tables: [stageTable(g)],
      conventions: [INDEX, rule('max')],
      hints: ['Look for the highest positive figure in the last row.', 'Then divide each quantity by the figure of the entering column.'],
      working: [
        { title: 'Enters', text: `${x}, with ${ft(at(g.index, col).k)}` },
        ...g.table.rhs.map((v, i) => ({ title: `Row ${nameOf(g, at(g.table.basis, i))}`, text: `${ft(v)} ÷ ${ft(at(at(g.table.rows, i), col))} = ${ft(at(ratios, i) as Fraction)}` })),
      ],
      explanation: `${say(col, row)}. The lowest ratio, ${ft(at(ratios, row) as Fraction)}, says how many units of ${x} can come in before the first quantity runs out.`,
      correct: say(col, row),
      errors: [
        err(say(col, r2), 'Took the row with the higher ratio.', `Then ${nameOf(g, at(g.table.basis, row))} would fall below nil.`, true),
        err(say(lowest, row), 'Took the most negative figure of the last row.', 'In a maximum with Cj − Zj, a negative figure means that the variable would lower Z.'),
        err(say(lowest, r2), 'Chose both the column and the row by the wrong rule.', 'The highest positive Cj − Zj enters, and the lowest ratio leaves.'),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const figures = p.names.map((_, j) => n0(indexOf(p, j).k));
    const col = figures.indexOf(Math.max(...figures));
    const ratio = p.rows.map((r, i) => (n0(at(r, col)) > 0 ? n0(at(p.rhs, i)) / n0(at(r, col)) : Infinity));
    return `${at(p.names, col)} enters, ${at(p.basis, ratio.indexOf(Math.min(...ratio))).name} leaves`;
  },
});

const wholeErrors = <E extends { value: number }>(list: readonly E[], right: number): E[] => list.filter((e) => Number.isInteger(e.value) && e.value > 0 && Math.abs(e.value - right) >= 0.005 * right);
/** The first wrong answer of the list becomes the one that is most often made. */
const keyed = <E extends { key?: true }>(list: readonly E[]): E[] => list.map((e, i) => (i === 0 ? { ...e, key: true as const } : e));

const carryOn = figure({
  id: 'N02.highest-z-from-a-middle-table',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = drawTable(rng, 3, 2, false, (g, s) => s.stages.length >= 3 && g === s.stages[s.stages.length - 2] && g.z.k.denominator === 1 && n0(g.z.k) > 0);
    if (!d?.g.turn) return null;
    const { g, s } = d;
    const { col, row, ratios } = d.g.turn;
    const right = n0(s.last.z.k);
    const k = n0(at(g.index, col).k);
    const far = at(ratios, 1 - row);
    const alone = n0(at(g.table.rhs, row));
    const errors = keyed(wholeErrors([
      ...(far ? [err(n0(g.z.k) + k * n0(far), 'Let too much of the new product in.', 'The lowest ratio stops it. With more, another quantity would fall below nil.')] : []),
      err(n0(g.z.k), 'Read Z from a table that is not the last.', 'One figure of Cj − Zj is still positive.'),
      err(n0(g.z.k) + k * alone, 'Took the quantity of the leaving row for the units that enter.', 'Divide it by the figure of the entering column first.'),
      err(n0(g.z.k) + k, 'Let one unit in only.', 'As many units enter as the lowest ratio allows.'),
      err(n0(at(ratios, row) as Fraction) * n0(at(g.table.worth, col).k), 'Counted the new product alone.', 'The other row of the basis still earns its share.'),
      err(right + n0(g.z.k), 'Added the old Z twice.', 'The rise is added to the old Z once.'),
    ], right));
    return {
      text: `${pickFirm(rng)} wants the highest contribution from three products with two scarce resources. This simplex table is not the last one, but the next one is. What is the highest contribution, in rupees?`,
      tables: [stageTable(g)],
      conventions: [INDEX, rule('max')],
      hints: ['Which variable enters, and how many units of it?', 'Z rises by Cj − Zj for each unit that enters.'],
      working: [
        { title: 'Turn', text: `${nameOf(g, col)} enters and ${nameOf(g, at(g.table.basis, row))} leaves. Units: ${ft(at(g.table.rhs, row))} ÷ ${ft(at(at(g.table.rows, row), col))} = ${ft(at(ratios, row) as Fraction)}` },
        { title: 'Rise', text: `${ft(at(ratios, row) as Fraction)} × ${ft(at(g.index, col).k)} = ${count(right - n0(g.z.k))}` },
        { title: 'New Z', text: `${count(n0(g.z.k))} + ${count(right - n0(g.z.k))} = ${rupees(right)}` },
        { title: 'Best plan', text: planText(planOf(s.last, 3)) },
      ],
      explanation: `${rupees(right)}. For Z alone the new table need not be written in full: old Z + units that enter × their Cj − Zj.`,
      answer: right,
      errors,
    };
  },
  check(q) {
    // The rows of a table are equations, so its programme can be solved again by trying all plans.
    const p = readStage(q);
    const cols = p.names.map((_, j) => ({ a: p.rows.map((r) => n0(at(r, j))), c: n0(at(p.cj, j).k) }));
    let best = -Infinity;
    cols.forEach((u, i) => cols.slice(i + 1).forEach((v) => {
      const x = gauss([u.a, v.a], p.rhs.map(n0));
      if (x && x.every((w) => w >= -1e-7)) best = Math.max(best, at(x, 0) * u.c + at(x, 1) * v.c);
    }));
    return Math.round(best * 1e6) / 1e6;
  },
});

// ---------------------------------------------------------------- c4: a lowest cost with artificial variables

const firstIndex = worded({
  id: 'N02.first-index-of-a-material',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const m: Model = {
      aim: 'min',
      worth: [rng.int(5, 60), rng.int(5, 60), rng.int(5, 60)],
      needs: rng.shuffle(['>=', rng.pick(['>=', '='] as const), '<='] as const).map((sense) => ({ takes: [rng.int(1, 8), rng.int(1, 8), rng.int(1, 8)], sense, rhs: rng.step(20, 200, 10) })),
    };
    const j = rng.int(0, 2);
    const c = at(m.worth, j);
    const [inM, all] = [m.needs.filter((n) => n.sense !== '<='), m.needs].map((ns) => ns.reduce((s, n) => s + at(n.takes, j), 0)) as [number, number];
    const say = (k: number, big: number) => weightText({ m: frac(big), k: frac(k) });
    const slack = m.needs.findIndex((n) => n.sense === '<=');
    return {
      text: `${modelLines(m)}\n\nThe big M method is used. What is Cj − Zj of ${at(X, j)} in the first table?`,
      conventions: ['An artificial variable costs +M in a minimum.', 'A term in M is written first: −3M + 8.'],
      hints: ['Which variables form the first basis, and what does each cost?'],
      working: [
        { title: 'First basis', text: m.needs.map((n, i) => (n.sense === '<=' ? `${at(S, i)} (0)` : `${at(A, i)} (M)`)).join(', ') },
        { title: 'Zj', text: `${m.needs.map((n) => `${n.sense === '<=' ? '0' : 'M'} × ${at(n.takes, j)}`).join(' + ')} = ${inM}M` },
        { title: 'Cj − Zj', text: `${c} − ${inM}M, written as ${say(c, -inM)}` },
      ],
      explanation: `${say(c, -inM)}. A unit of ${at(X, j)} costs ${rupees(c)} but drives out ${inM} artificial units at M each. The more M a material drives out, the sooner it enters.`,
      correct: say(c, -inM),
      errors: [
        err(say(c, -all), 'Gave the slack a penalty as well.', `Limit ${slack + 1} is of the kind ≤. Its slack costs nothing.`, true),
        err(say(-c, inM), 'Worked out Zj − Cj.', 'The question asks for Cj − Zj.'),
        err(say(c, inM), 'Used −M for the artificial variables.', 'In a minimum they cost +M, so Zj is positive and is taken off.'),
      ],
    };
  },
  check(q) {
    const m = readModel(q.prompt.text);
    const j = X.indexOf(/Zj of (x.) in/.exec(q.prompt.text)?.[1] ?? '');
    return weightText({ m: frac(-m.needs.reduce((s, n) => s + (n.sense === '<=' ? 0 : at(n.takes, j)), 0)), k: frac(at(m.worth, j)) });
  },
});

const firstTotal = worded({
  id: 'N02.first-total-in-m',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const kinds = rng.shuffle(['>=', '=', '<='] as const);
    const m: Model = { aim: 'min', worth: [rng.int(5, 40), rng.int(5, 40)], needs: kinds.map((sense) => ({ takes: [rng.int(1, 8), rng.int(1, 8)], sense, rhs: rng.step(10, 150, 5) })) };
    const of = (k: string) => at(m.needs, kinds.indexOf(k as '=')).rhs;
    const [g, e, l] = [of('>='), of('='), of('<=')];
    if (new Set([g, e, l]).size < 3 || g + e === l || Math.abs(g - e) === l) return null;
    const say = (k: number) => `${count(k)}M`;
    return {
      text: `${modelLines(m)}\n\nThe big M method is used. What does the plan of the first table cost?`,
      conventions: ['An artificial variable costs +M in a minimum. A slack costs nothing.'],
      hints: ['In the first table no material is bought. Which variables fill the needs instead?'],
      working: [
        { title: 'First plan', text: m.needs.map((n, i) => `${n.sense === '<=' ? at(S, i) : at(A, i)} = ${n.rhs}`).join(', ') },
        { title: 'Cost', text: `${m.needs.map((n) => `${n.sense === '<=' ? '0' : 'M'} × ${n.rhs}`).join(' + ')} = ${say(g + e)}` },
      ],
      explanation: `${say(g + e)}. The first plan buys nothing and leaves all needs to artificial variables. This is why it is so dear, and why the method soon leaves it.`,
      correct: say(g + e),
      errors: [
        err(say(g + e + l), 'Gave the slack a cost too.', 'The slack of a limit ≤ may stand in a plan at no cost.', true),
        err(say(g), 'Forgot the equation.', 'An equation needs an artificial variable as well.'),
        err('0', 'Thought that a plan without materials costs nothing.', 'The needs are not met, and artificial variables stand in at M each.'),
      ],
    };
  },
  check: (q) => `${count(readModel(q.prompt.text).needs.reduce((s, n) => s + (n.sense === '<=' ? 0 : n.rhs), 0))}M`,
});

/** Values of other tables, of plans with limits left out, and of the pieces: the usual wrong answers for a best Z. */
function solvingErrors(m: Model, right: number) {
  const without = (i: number, why: string) => { const s = solveModel({ ...m, needs: m.needs.filter((_, k) => k !== i) }); return s.ending === 'best' ? [err(n0(s.last.z.k), `Left out limit ${i + 1}.`, why)] : []; };
  const looser = (i: number, mistake: string, why: string) => {
    const s = solveModel({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, sense: m.aim === 'max' ? '<=' as const : '>=' as const } : n)) });
    return s.ending === 'best' ? [err(n0(s.last.z.k), mistake, why)] : [];
  };
  const eq = m.needs.findIndex((n) => n.sense === '=');
  return [
    ...(eq < 0 ? [] : looser(eq, `Took the equation for a limit of the kind ${m.aim === 'max' ? '≤' : '≥'}.`, 'It allows neither more nor less.')),
    ...m.needs.flatMap((n, i) => without(i, `The plan would break ${lineText(n.takes, X, n.sense, n.rhs)}.`)),
    ...m.worth.flatMap((c, j) => {
      const one = m.needs.filter((n) => (m.aim === 'max' ? n.sense === '<=' : n.sense === '>=')).map((n) => (at(n.takes, j) === 0 ? (m.aim === 'max' ? Infinity : NaN) : n.rhs / at(n.takes, j)));
      const units = m.aim === 'max' ? Math.min(...one) : Math.max(...one);
      const broken = m.needs.find((n) => { const used = at(n.takes, j) * units; return n.sense === '<=' ? used > n.rhs + 1e-9 : n.sense === '>=' ? used < n.rhs - 1e-9 : Math.abs(used - n.rhs) > 1e-9; });
      return !Number.isInteger(units) ? [] : [err(units * c, `Used ${at(X, j)} alone.`, broken ? `${at(X, j)} = ${ft(frac(units))} would break ${needLine(broken)}.` : `This plan keeps the limits, but a mixture ${m.aim === 'max' ? 'earns more' : 'costs less'}.`)];
    }),
  ].filter((e) => Number.isFinite(e.value) && Math.abs(e.value - right) > 0.01);
}

const leastCost = figure({
  id: 'N02.lowest-cost-with-an-equation',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const kinds = rng.pick([['=', '>='], ['>=', '=']] as const);
    const d = drawModel(rng, { aim: 'min', n: 3, senses: kinds, plan: [5, 40, 5], turns: [2, 3] }, (s) => clean(s));
    if (!d) return null;
    const { m, s } = d;
    const right = n0(s.last.z.k);
    const errors = keyed(wholeErrors(solvingErrors(m, right), right));
    if (errors.length < 3) return null;
    return {
      text: `${pickFirm(rng)} blends three materials at the lowest cost:\n${modelLines(m)}\n\nWhat is the lowest cost, in rupees?`,
      conventions: ['Costs are in rupees a kg, and the unknowns are kg.', FRACTIONS],
      hints: ['Start with an artificial variable in each row, at a cost of M.', 'With two limits, at most two materials are used in a basic plan. You can also test the pairs.'],
      working: [{ title: 'Turns', text: turnsText(s).join('. ') }, { title: 'Last basis', text: `${planText(planOf(s.last, 3))}, and all of Cj − Zj is nil or more` }, { title: 'Cost', text: `${m.worth.map((c, j) => `${c} × ${ft(at(planOf(s.last, 3), j))}`).join(' + ')} = ${rupees(right)}` }],
      explanation: `${rupees(right)}, with ${planText(planOf(s.last, 3))}. Both artificial variables have left the basis, so the plan is real.`,
      answer: right,
      errors: errors.slice(0, 5),
    };
  },
  check: (q) => bestByPlans(readModel(q.prompt.text)),
});

// ---------------------------------------------------------------- c5: a maximum with floors and equations

const enterWithM = worded({
  id: 'N02.entering-with-m-in-a-maximum',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const m: Model = {
      aim: 'max',
      worth: [rng.int(5, 60), rng.int(5, 60), rng.int(5, 60)],
      needs: (['<=', '>=', '='] as const).map((sense) => ({ takes: [rng.int(0, 8), rng.int(0, 8), rng.int(0, 8)], sense, rhs: rng.step(20, 200, 10) })),
    };
    const big = m.worth.map((_, j) => at(at(m.needs, 1).takes, j) + at(at(m.needs, 2).takes, j));
    const all = m.worth.map((_, j) => at(big, j) + at(at(m.needs, 0).takes, j));
    const top = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const only = (xs: readonly number[]) => xs.filter((v) => v === Math.max(...xs)).length === 1;
    if (!only(big) || !only(m.worth) || !only(all)) return null;
    const j = top(big);
    if (j === top(m.worth)) return null;
    const say = (k: number) => `${at(X, k)}, with ${weightText({ m: frac(at(big, k)), k: frac(at(m.worth, k)) })}`;
    const third = [0, 1, 2].find((k) => k !== j && k !== top(m.worth)) as number;
    return {
      text: `${modelLines(m)}\n\nThe big M method is used. Which variable enters first, and with which Cj − Zj?`,
      conventions: ['An artificial variable has −M in a maximum.', rule('max')],
      hints: ['Zj is −M times the figures in the rows of the limits ≥ and =.', 'M is far larger than any contribution.'],
      working: X.slice(0, 3).map((x, k) => ({ title: x, text: `${at(m.worth, k)} − (−M × ${at(at(m.needs, 1).takes, k)} − M × ${at(at(m.needs, 2).takes, k)}) = ${weightText({ m: frac(at(big, k)), k: frac(at(m.worth, k)) })}` })),
      explanation: `${say(j)}. The term in M decides. The contribution counts only between equal terms in M.`,
      correct: say(j),
      errors: [
        err(say(top(m.worth)), 'Looked at the contribution and not at M.', 'M is larger than any contribution, so the most M wins.', true),
        err(say(third), 'Compared the figures wrongly.', `${at(X, j)} has more M: ${at(big, j)} against ${at(big, third)}.`),
        err(`s₂, with M`, 'Let the surplus in first.', `s₂ has −1 in its row, so its Cj − Zj is 0 − M = −M.`),
      ],
    };
  },
  check(q) {
    const m = readModel(q.prompt.text);
    const big = m.worth.map((_, j) => m.needs.reduce((s, n) => s + (n.sense === '<=' ? 0 : at(n.takes, j)), 0));
    const j = big.indexOf(Math.max(...big));
    return `${at(X, j)}, with ${weightText({ m: frac(at(big, j)), k: frac(at(m.worth, j)) })}`;
  },
});

const maxWithEquation = figure({
  id: 'N02.highest-z-with-an-equation',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = drawModel(rng, { aim: 'max', n: 3, senses: rng.pick([['<=', '='], ['=', '<=']] as const), plan: [5, 40, 5], worth: [10, 90, 5], turns: [2, 3] }, (s) => clean(s));
    if (!d) return null;
    const { m, s } = d;
    const right = n0(s.last.z.k);
    const errors = keyed(wholeErrors(solvingErrors(m, right), right));
    if (errors.length < 3) return null;
    const eq = m.needs.findIndex((n) => n.sense === '=');
    return {
      text: `${pickFirm(rng)} makes three products. One buyer has fixed limit ${eq + 1} by contract:\n${modelLines(m)}\n\nWhat is the highest contribution, in rupees?`,
      conventions: [FRACTIONS],
      hints: ['The equation starts with an artificial variable at −M, the limit ≤ with its slack.', 'Two limits, so at most two variables are above nil in a basic plan.'],
      working: [{ title: 'Turns', text: turnsText(s).join('. ') }, { title: 'Last basis', text: `${planText(planOf(s.last, 3))}, and no Cj − Zj is positive` }, { title: 'Contribution', text: `${m.worth.map((c, j) => `${c} × ${ft(at(planOf(s.last, 3), j))}`).join(' + ')} = ${rupees(right)}` }],
      explanation: `${rupees(right)}, with ${planText(planOf(s.last, 3))}. The equation is met exactly.`,
      answer: right,
      errors: errors.slice(0, 5),
    };
  },
  check: (q) => bestByPlans(readModel(q.prompt.text)),
});

// ---------------------------------------------------------------- c6: no plan, no end

const ENDS = {
  one: 'There is one best plan',
  many: 'There are many best plans',
  none: 'No plan keeps all limits',
  endless: 'Z can rise without end',
} as const;
type End = keyof typeof ENDS;
const NOTE: Record<End, string> = {
  one: 'No figure of Cj − Zj is positive, and it is nil only in the basis. No artificial variable is left.',
  many: 'No figure of Cj − Zj is positive, but one outside the basis is nil. That variable can enter at no loss.',
  none: 'No figure of Cj − Zj is positive, and yet an artificial variable is above nil. So one limit is not kept.',
  endless: 'A variable should enter, but its column has no figure above nil. No row stops it.',
};
function kindOf(g: Stage): End {
  const short = g.table.basis.some((b, i) => isArtificial(nameOf(g, b)) && at(g.table.rhs, i).numerator !== 0);
  if (g.turn) return 'one';
  const up = g.index.findIndex((w) => w.m.numerator > 0 || (w.m.numerator === 0 && w.k.numerator > 0));
  return short ? 'none' : up >= 0 ? 'endless' : freeColumns(g).length > 0 ? 'many' : 'one';
}
/** How many variables would still raise Z. */
const risers = (g: Stage): number => g.index.filter((w) => w.m.numerator > 0 || (w.m.numerator === 0 && w.k.numerator > 0)).length;
const says = worded({
  id: 'N02.what-the-table-shows',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const want = rng.pick(['one', 'many', 'none', 'endless'] as const);
    const d = drawModel(rng, { aim: 'max', n: want === 'endless' ? 3 : 2, senses: want === 'endless' ? ['<=', '>='] : ['<=', '<=', '>='], turns: [1, 3], worth: [2, 20, 1], takes: want === 'none' ? 6 : 5 }, (s, m) => {
      const g = s.last;
      if (kindOf(g) !== want || (want !== 'none' && g.table.basis.some((b) => isArtificial(nameOf(g, b))))) return false;
      return g.table.rhs.every((v) => v.numerator > 0) && m.needs.length > 0 && (want !== 'endless' || risers(g) === 1);
    }, 1500) ?? (want === 'none' ? drawClash(rng) : want === 'endless' ? drawOpen(rng) : null);
    if (!d) return null;
    const g = d.s.last;
    const kind = kindOf(g);
    const free = freeColumns(g)[0];
    const up = g.index.findIndex((w, j) => !g.table.basis.includes(j) && (w.m.numerator > 0 || (w.m.numerator === 0 && w.k.numerator > 0)));
    const art = g.table.basis.map((b, i) => ({ x: nameOf(g, b), q: at(g.table.rhs, i) })).find(({ x }) => isArtificial(x));
    const seen = kind === 'many' ? `${nameOf(g, free as number)} is outside the basis, and its Cj − Zj is 0` : kind === 'none' ? `${art?.x} is in the basis with ${ft(art?.q as Fraction)}` : kind === 'endless' ? `${nameOf(g, up)} should enter, but its column holds no figure above nil` : 'Cj − Zj is below nil for each variable outside the basis';
    return {
      text: 'A maximum was solved by the big M method, and the work has come to this table. What does it show?',
      tables: [stageTable(g)],
      conventions: [INDEX, GONE, 'A stands for an artificial variable, and M is a very large number.'],
      hints: ['Look at three things: signs in the last row, artificial variables in the basis, and figures of nil outside the basis.'],
      working: [{ title: 'What stands out', text: seen }, { title: 'Meaning', text: NOTE[kind] }],
      explanation: `${ENDS[kind]}. ${NOTE[kind]}`,
      correct: ENDS[kind],
      errors: (Object.keys(ENDS) as End[]).filter((k) => k !== kind).map((k, i) => err(ENDS[k], ({ one: 'Stopped the reading at the signs of the last row.', many: 'Took a nil in the basis for a nil outside it.', none: 'Looked for an artificial variable that is not there.', endless: 'Took a finished table for an open one.' })[k], `${seen}.`, ...(i === 0 ? [true as const] : []))),
    };
  },
  check(q) {
    const p = readStage(q);
    const index = p.names.map((_, j) => indexOf(p, j));
    if (p.basis.some((b, i) => b.name.startsWith('A') && at(p.rhs, i).numerator > 0)) return ENDS.none;
    if (index.some((w) => w.m.numerator > 0 || (w.m.numerator === 0 && w.k.numerator > 0))) return ENDS.endless;
    const nils = p.names.filter((x, j) => !p.basis.some((b) => b.name === x) && at(index, j).k.numerator === 0 && at(index, j).m.numerator === 0);
    return nils.length > 0 ? ENDS.many : ENDS.one;
  },
});
/** Limits that clash: a floor above what the ceilings allow. */
function drawClash(rng: Rng): { m: Model; s: Solved } | null {
  for (let i = 0; i < 300; i++) {
    const m: Model = {
      aim: 'max', worth: [rng.int(3, 20), rng.int(3, 20)],
      needs: [{ takes: [rng.int(1, 5), rng.int(1, 5)], sense: '<=', rhs: rng.step(20, 90, 2) }, { takes: [rng.int(1, 5), rng.int(1, 5)], sense: '<=', rhs: rng.step(20, 90, 2) }, { takes: [rng.int(1, 3), rng.int(1, 3)], sense: '>=', rhs: rng.step(40, 160, 2) }],
    };
    const s = solveModel(m);
    const figures = s.stages.flatMap(({ table: t, index }) => [...t.rows.flat(), ...t.rhs, ...index.flatMap((w) => [w.m, w.k])]);
    if (s.ending === 'none' && !s.tie && s.stages.length > 1 && s.stages.length < 5 && figures.every((f) => f.denominator <= 5) && s.last.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1)) return { m, s };
  }
  return null;
}
/** A region that is open in the direction of the objective. */
function drawOpen(rng: Rng): { m: Model; s: Solved } | null {
  for (let i = 0; i < 400; i++) {
    const m: Model = {
      aim: 'max', worth: [rng.int(2, 20), rng.int(2, 20)],
      needs: [{ takes: [rng.int(1, 4), -rng.int(1, 4)], sense: '<=', rhs: rng.step(4, 60, 2) }, { takes: [rng.int(1, 4), rng.int(-3, 3)], sense: rng.pick(['<=', '>='] as const), rhs: rng.step(4, 60, 2) }],
    };
    const s = solveModel(m);
    const figures = s.stages.flatMap(({ table: t, index }) => [...t.rows.flat(), ...t.rhs, ...index.flatMap((w) => [w.m, w.k])]);
    if (s.ending === 'endless' && risers(s.last) === 1 && !s.tie && s.stages.length > 1 && figures.every((f) => f.denominator <= 5) && s.last.table.basis.every((b) => !isArtificial(nameOf(s.last, b))) && s.last.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1)) return { m, s };
  }
  return null;
}

const shortfall = figure({
  id: 'N02.most-that-can-be-promised',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const d = drawClash(rng);
    if (!d) return null;
    const g = d.s.last;
    const r = g.table.basis.findIndex((b) => isArtificial(nameOf(g, b)));
    const a = n0(at(g.table.rhs, r));
    const promise = at(d.m.needs, 2);
    const right = promise.rhs - a;
    const [x1, x2] = planOf(g, 2).map(n0) as [number, number];
    if (right <= 0) return null;
    return {
      text: `${pickFirm(rng)} has promised a dealer at least ${count(promise.rhs)} points of goods, where ${lineText(promise.takes, X, '>=', promise.rhs)}. This is the last table of its maximum. What is the highest promise, in points, that the firm could keep with its present hours?`,
      tables: [stageTable(g, { index: false })],
      conventions: ['The figure in brackets is Cb. A₃ is the artificial variable of the promise, and M is a very large number.', GONE, 'No figure of Cj − Zj is positive in this table.'],
      hints: ['An artificial variable that stays above nil measures what is missing.'],
      working: [
        { title: 'Missing', text: `A₃ = ${count(a)}` },
        { title: 'Highest promise', text: `${count(promise.rhs)} − ${count(a)} = ${count(right)}` },
        { title: 'Test', text: `${lineText(promise.takes, X, '=', right)} with ${planText([x1, x2])}` },
      ],
      explanation: `${count(right)} points. The method has pushed A₃ as low as the hours allow, because each unit of it costs M. So ${count(a)} points are out of reach.`,
      answer: right,
      errors: [
        err(a, 'Gave what is missing.', `The firm falls short by ${count(a)}. It can keep the rest.`, true),
        err(promise.rhs + a, 'Added the artificial variable to the promise.', 'It stands for points that are not made.'),
        err(x1 + x2, 'Added up the units.', 'Units count with the figures of the promise.'),
        err(promise.rhs, 'Took the promise for possible.', 'An artificial variable above nil in the last table means that no plan keeps it.'),
        ...wholeErrors([err(promise.rhs - 2 * a, 'Took the shortfall off twice.', 'It is missing once.'), err(right - 1, 'Took off one point too many.', 'The promise minus the shortfall can just be kept.')], right),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const plan = (x: string) => n0(readStageIndex([rows.find((r) => r[0]?.startsWith(x))?.at(-1) ?? '0'], 0));
    const m = /where (.+) ≥/.exec(q.prompt.text)?.[1] ?? '';
    const k = X.slice(0, 2).map((x) => { const f = new RegExp(`(\\d*)${x}`).exec(m); return f ? Number(f[1] || 1) : 0; });
    return at(k, 0) * plan('x₁') + at(k, 1) * plan('x₂');
  },
});

const alongTheWay = figure({
  id: 'N02.plan-on-the-open-side',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const d = drawOpen(rng);
    if (!d) return null;
    const g = d.s.last;
    const col = g.index.findIndex((w, j) => !g.table.basis.includes(j) && w.k.numerator > 0 && w.m.numerator === 0);
    const r = g.table.basis.findIndex((b, i) => b < 2 && at(at(g.table.rows, i), col).numerator < 0);
    if (col < 0 || r < 0) return null;
    const f = at(at(g.table.rows, r), col);
    const k = f.denominator * rng.int(2, 6);
    const now = n0(at(g.table.rhs, r));
    const add = -n0(f) * k;
    const right = now + add;
    const [x, e] = [nameOf(g, at(g.table.basis, r)), nameOf(g, col)];
    return {
      text: `In this table of a maximum, Z can rise without end. How large is ${x} when ${k} units of ${e} have entered?`,
      tables: [stageTable(g)],
      conventions: [INDEX, GONE],
      hints: [`Read the row of ${x}: ${x} + (figure of ${e}) × ${e} = quantity.`],
      working: [
        { title: `Row of ${x}`, text: `${x} ${f.numerator < 0 ? '−' : '+'} ${ft(f).replace('−', '')} × ${e} = ${count(now)}` },
        { title: `With ${e} = ${k}`, text: `${x} = ${count(now)} + ${ft(f).replace('−', '')} × ${k} = ${count(right)}` },
      ],
      explanation: `${count(right)}. A figure below nil in the entering column means that the basic variable grows too. As no row falls, nothing ever stops ${e}.`,
      answer: right,
      errors: wholeErrors([
        { ...err(now - add, 'Let the basic variable fall.', `The figure of ${e} in this row is below nil, so ${x} rises with it.`) },
        err(now + k, 'Added the units themselves.', `Each unit of ${e} moves ${x} by ${ft(f).replace('−', '')}.`),
        err(now, `Left ${x} as it was.`, `${x} moves with ${e} unless its figure in the column is nil.`),
        err(add, 'Gave the change only.', `${count(now)} were there before.`),
        err(now * k, 'Multiplied the quantity by the units.', 'The change is the figure of the column times the units.'),
        err(now + 2 * add, 'Counted the change twice.', 'It is added once.'),
      ], right).map((v, i) => (i === 0 ? { ...v, key: true as const } : v)),
    };
  },
  check(q) {
    const p = readStage(q);
    const m = /large is (\S+) when (\d+) units of (\S+) have/.exec(q.prompt.text);
    const r = p.basis.findIndex((b) => b.name === m?.[1]);
    return n0(at(p.rhs, r).sub(at(at(p.rows, r), p.names.indexOf(m?.[3] ?? '')).mul(frac(Number(m?.[2])))));
  },
});

// ---------------------------------------------------------------- c7: several best plans and ties

const otherPlan = figure({
  id: 'N02.other-best-plan',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    let other: Stage | null = null;
    const d = drawTied(rng, (s) => {
      const [col] = freeColumns(s.last);
      if (s.ending !== 'best' || col === undefined || col > 2 || s.last.table.basis.some((b) => b > 2) || !s.last.table.rhs.every((v) => v.numerator > 0)) return false;
      other = enter(s.last, col);
      return other !== null && !other.tieOut && other.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1) && s.last.table.rhs.every((v) => v.denominator === 1) && s.last.table.rows.every((r) => at(r, col).numerator !== 0);
    });
    if (!d || !other) return null;
    const next = other as Stage;
    const g = d.s.last;
    const col = freeColumns(g)[0] as number;
    const x = nameOf(g, col);
    const ratios = g.table.rows.map((r, i) => at(g.table.rhs, i).div(at(r, col)));
    const right = n0(at(planOf(next, 3), col));
    const [now, then] = [planOf(g, 3), planOf(next, 3)];
    return {
      text: `This is the last simplex table of a maximum. Another basic plan earns just as much. How many units of ${x} does it make?`,
      tables: [stageTable(g)],
      conventions: [INDEX],
      hints: [`Which variable outside the basis has a nil in the last row?`, 'Let it enter, and use the lowest ratio above nil.'],
      working: [
        { title: 'Sign', text: `Cj − Zj of ${x} is 0, and ${x} is outside the basis` },
        ...ratios.map((f, i) => ({ title: `Row ${nameOf(g, at(g.table.basis, i))}`, text: f.numerator < 0 ? `figure of ${x} below nil, no limit` : `${ft(at(g.table.rhs, i))} ÷ ${ft(at(at(g.table.rows, i), col))} = ${ft(f)}` })),
        { title: 'Other plan', text: `${planText(then)}, with the same Z of ${ft(next.z.k)}` },
      ],
      explanation: `${count(right)} ${right === 1 ? 'unit' : 'units'}. The two plans are ${planText(now)}, and ${planText(then)}. Every mixture of them is as good.`,
      answer: right,
      errors: wholeErrors([
        ...ratios.filter((f) => f.numerator > 0 && n0(f) !== right).map((f) => err(n0(f), 'Took the higher ratio.', 'With so many units, another quantity would fall below nil.')),
        ...g.table.rhs.map((v) => err(n0(v), 'Read a quantity of the present plan.', `${x} is outside the basis of this plan. It must first enter.`)),
        ...ratios.filter((f) => f.numerator < 0).map((f) => err(-n0(f), 'Used a figure below nil for the ratio.', 'Such a row does not limit the entering variable.')),
        err(n0(at(g.table.rhs, 0)) + n0(at(g.table.rhs, 1)), 'Added the quantities up.', 'Divide each by the figure of the entering column and take the lowest.'),
        err(2 * right, 'Let twice as many in.', 'The lowest ratio is the limit.'),
      ], right).map((v, i) => (i === 0 ? { ...v, key: true as const } : v)),
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.findIndex((x, k) => !p.basis.some((b) => b.name === x) && indexOf(p, k).k.numerator === 0);
    return Math.min(...p.rows.flatMap((r, i) => (n0(at(r, j)) > 0 ? [n0(at(p.rhs, i)) / n0(at(r, j))] : [])));
  },
});

const mixture = figure({
  id: 'N02.mixture-of-two-best-plans',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const k = rng.pick([2, 3, 4, 5]);
    const part = rng.int(1, k - 1);
    const P = [k * rng.int(2, 15), k * rng.int(2, 15), 0];
    const Q = [k * rng.int(2, 15), 0, k * rng.int(2, 15)];
    // The mixture has part/k of plan Q.
    const x = P.map((v, i) => v + ((at(Q, i) - v) * part) / k);
    if (at(P, 0) === at(Q, 0) || 2 * part === k) return null;
    const right = at(x, 1);
    const total = rng.step(3000, 9000, 100);
    const plan = (v: number[]) => `(${v.map(count).join(', ')})`;
    return {
      text: `Two basic plans of a maximum tie, each with a contribution of ${rupees(total)}:\nPlan P: ${plan(P)}\nPlan Q: ${plan(Q)}\nThe firm wants to earn the same, but to make exactly ${count(at(x, 2))} units of x₃. How many units of x₂ does it then make?`,
      conventions: ['A plan is written (x₁, x₂, x₃). The two plans are the only best basic plans.', 'Every best plan is a mixture of the two.'],
      hints: [`Which part of plan Q gives ${count(at(x, 2))} units of x₃?`],
      working: [
        { title: 'Part of Q', text: `${count(at(x, 2))} ÷ ${count(at(Q, 2))} = ${part}/${k}` },
        { title: 'Part of P', text: `1 − ${part}/${k} = ${k - part}/${k}` },
        { title: 'x₂', text: `${k - part}/${k} × ${count(at(P, 1))} + ${part}/${k} × 0 = ${count(right)}` },
      ],
      explanation: `${count(right)} ${right === 1 ? 'unit' : 'units'}. The whole mixture is ${plan(x)}, and it earns ${rupees(total)} too.`,
      answer: right,
      errors: [
        err((at(P, 1) * part) / k, 'Exchanged the parts of the two plans.', `The part ${part}/${k} belongs to plan Q, which makes no x₂.`, true),
        err(at(P, 1), 'Kept x₂ of plan P.', `As x₃ comes in, x₂ falls in step.`),
        err(Math.abs(at(P, 1) - at(x, 2)), 'Exchanged unit for unit.', `From P to Q, x₂ falls by ${count(at(P, 1))} while x₃ rises by ${count(at(Q, 2))}.`),
        err(at(x, 0), 'Gave x₁ of the mixture.', 'The question asks for x₂.'),
        err(right + at(x, 2), 'Added the units of x₃.', 'x₃ takes the place of some x₂. It is not made on top.'),
      ].filter((e) => e.value > 0),
    };
  },
  check(q) {
    const [P, Q] = [...q.prompt.text.matchAll(/Plan [PQ]: \(([\d,]+), ([\d,]+), ([\d,]+)\)/g)].map((m) => m.slice(1).map((v) => Number(v.replace(/,/g, '')))) as [number[], number[]];
    const t = grab(q, /exactly ([\d,]+) units/);
    // The line through both plans, at the height wanted for x₃.
    return at(P, 1) + ((at(Q, 1) - at(P, 1)) * (t - at(P, 2))) / (at(Q, 2) - at(P, 2));
  },
});

const tieOut = worded({
  id: 'N02.tie-of-two-rows',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const col = rng.int(0, 1);
    const ratio = rng.int(3, 20);
    const a = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    const tied = rng.shuffle([0, 1, 2]).slice(0, 2);
    const rhs = a.map((k, i) => k * (tied.includes(i) ? ratio : ratio + rng.int(2, 8)));
    const b = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
    const c = [rng.int(3, 20), rng.int(3, 20)];
    if (at(c, col) <= at(c, 1 - col)) return null;
    const m: Model = { aim: 'max', worth: c, needs: rhs.map((r, i) => ({ takes: col === 0 ? [at(a, i), at(b, i)] : [at(b, i), at(a, i)], sense: '<=', rhs: r })) };
    const g = at(solveModel(m).stages, 0);
    // Either of the two may leave.
    const [r, s] = tied as [number, number];
    const third = 3 - r - s;
    const x = at(X, col);
    const right = `${at(S, s)} stays in the basis at nil`;
    return {
      text: `In this first simplex table, ${x} enters. Two rows tie for the lowest ratio, and ${at(S, r)} is chosen to leave. What does the next table show?`,
      tables: [stageTable(g)],
      conventions: [INDEX],
      hints: [`Work out ${at(S, s)} after ${ratio} units of ${x} have entered.`],
      working: [
        { title: 'Ratios', text: rhs.map((v, i) => `${at(S, i)}: ${v} ÷ ${at(a, i)} = ${ft(frac(v, at(a, i)))}`).join(', ') },
        { title: at(S, s), text: `${at(rhs, s)} − ${at(a, s)} × ${ratio} = 0` },
        { title: at(S, third), text: `${at(rhs, third)} − ${at(a, third)} × ${ratio} = ${at(rhs, third) - at(a, third) * ratio}` },
      ],
      explanation: `${right}. The plan is **degenerate**: it uses up two resources at once. The next turn may then change the basis without a change of Z. The work still goes on as usual.`,
      correct: right,
      errors: [
        err(`${at(S, s)} leaves the basis as well`, 'Let two variables leave at once.', 'One variable enters, so only one leaves. The basis always has as many variables as there are limits.', true),
        err(`${at(S, third)} stays in the basis at nil`, 'Looked at the row that does not tie.', `${at(S, third)} still has ${at(rhs, third) - at(a, third) * ratio}.`),
        err(`${x} enters with ${2 * ratio} units`, 'Added the two equal ratios.', `Each row by itself allows ${ratio} units.`),
      ],
    };
  },
  check(q) {
    const p = readStage(q);
    const j = p.names.indexOf(/table, (\S+) enters/.exec(q.prompt.text)?.[1] ?? '');
    const out = /and (\S+) is chosen/.exec(q.prompt.text)?.[1];
    const ratios = p.rows.map((r, i) => n0(at(p.rhs, i)) / n0(at(r, j)));
    const i = p.basis.findIndex((b, k) => b.name !== out && at(ratios, k) === Math.min(...ratios));
    return `${at(p.basis, i).name} stays in the basis at nil`;
  },
});

export const figureTemplates: Template[] = [
  columns, turnedLine, penalties, start, missingWorth, missingQuantity, hoursBehind, wrongFigure, nextTurn, carryOn, firstIndex, firstTotal, leastCost, enterWithM, maxWithEquation,
  says, shortfall, alongTheWay, otherPlan, mixture, tieOut,
].map(twoMarks);
