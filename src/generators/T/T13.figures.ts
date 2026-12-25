/**
 * T13 figure templates: the first table, the index row, entering and leaving, one turn, the last table, the dual,
 * shadow prices, and special cases. Each `check` reads the printed table or programme and works the answer again.
 */
import { table } from '@/content/rich';
import type { Fraction } from '@/engine/math/fraction';
import {
  dualOf, entering, frac, hasEqualPlans, indexRow, isNeg, isNil, isPos, leaving, plan, rangeOf, ratios, shadowPrices, solve, total, turn, zj,
  type Programme, type Tableau,
} from '@/engine/operations/simplex';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees } from '../C/costing.shared';
import { whole } from './T12.shared';
import { HOURS, S, X, Y, again, at, cjText, drawProgramme, ft, lineText, namesOf, objective, programmeText, readF, readProgramme, readTableau, tableauTable, twoMarks } from './T13.shared';

const INDEX = 'The index row is Zj − Cj, and Z is to be made as high as possible. Cb is the contribution of the variable in the basis.';
const value = (f: Fraction) => f.toNumber();
const signed = (n: number) => `${n < 0 ? '−' : ''}${count(Math.abs(n))}`;

// ---------------------------------------------------------------- c1: the extra variables

const extraVariable = computedTextTemplate({
  id: 'T13.extra-variable-for-a-limit',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const sense = rng.pick(['<=', '>=', '='] as const);
    const left = [rng.int(2, 9), rng.int(2, 9)];
    const rhs = rng.step(40, 400, 10);
    const line = lineText(left, X, sense, rhs);
    const tail = { slack: ' + s₁', surplus: ' − s₁ + A₁', art: ' + A₁', bare: ' − s₁' };
    const own = sense === '<=' ? 'slack' : sense === '>=' ? 'surplus' : 'art';
    const eq = (t: string) => lineText(left, X, '=', rhs).replace(' =', `${t} =`);
    const why = {
      '<=': 'The plan may use less than there is, so the unused part, s₁, is added. It also gives the first plan a start.',
      '>=': 'The plan may give more than is asked, so the surplus s₁ is taken off. With nothing made, s₁ would then stand below nil, so an artificial variable A₁ gives the start.',
      '=': 'Nothing may be left over or go above, so there is no slack and no surplus. Only an artificial variable is needed, to give the first plan a start.',
    }[sense];
    const slips = {
      slack: 'Added a slack variable.',
      surplus: 'Used a surplus variable with an artificial one.',
      art: 'Used an artificial variable only.',
      bare: 'Took off a surplus variable and gave the first table no start.',
    };
    const others = (Object.keys(tail) as (keyof typeof tail)[]).filter((k) => k !== own);
    const key = sense === '>=' ? 'bare' : sense === '<=' ? 'surplus' : 'slack';
    return {
      text: `A problem has the limit\n${line}\n\nHow does this limit stand in the first simplex table?`,
      conventions: ['s₁ is a slack or surplus variable, and A₁ an artificial variable. All are nil or more.'],
      hints: ['Can the plan stay below the figure on the right, or go above it?', 'Where does the first plan start, if nothing is made yet?'],
      working: [{ title: 'Read the sign', text: why }],
      explanation: why,
      correct: eq(tail[own]),
      errors: others.map((k) => err(eq(tail[k]), slips[k], why, k === key ? true : undefined)),
    };
  },
  check(q) {
    const [, left, sign, rhs] = /\n(.*x₂) (≤|≥|=) ([\d,]+)\n/.exec(q.prompt.text) as RegExpExecArray;
    return `${left}${sign === '≤' ? ' + s₁' : sign === '≥' ? ' − s₁ + A₁' : ' + A₁'} = ${rhs}`;
  },
});

// ---------------------------------------------------------------- c2: the index row

const indexFigure = computedTextTemplate({
  id: 'T13.index-figure-of-a-column',
  conceptId: 'c2',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const d = drawProgramme(rng, rng.bool() ? 3 : 2, 2);
    if (!d) return null;
    const t = at(d.tables, 1);
    const names = namesOf(t);
    const free = names.map((_, j) => j).filter((j) => !t.basis.includes(j) && t.rows.some((r) => !isNil(at(r, j))));
    const j = rng.pick(free);
    const [z, c] = [value(zj(t, j)), value(at(t.worth, j))];
    if (!whole(z) || z === c || z === 0) return null;
    const parts = t.rows.map((r, i) => ({ cb: at(t.worth, at(t.basis, i)), k: at(r, j) }));
    const plainSum = parts.reduce((s, p) => s.add(p.k), frac(0));
    const crossed = value(parts.reduce((s, p, i) => s.add(p.k.mul(at(parts, parts.length - 1 - i).cb)), frac(0)));
    const name = at(names, j);
    return {
      text: `This is a table from the middle of a simplex solution. Its index row has not been filled in.\n${cjText(t)}\n\nWhat is Zj − Cj for the column ${name}?`,
      tables: [tableauTable(t, { index: false })],
      conventions: ['Cb is the contribution of the variable in the basis.'],
      hints: ['Zj: multiply each figure of the column by the Cb of its row, and add.', 'Then take off the Cj of the column.'],
      working: [
        { title: 'Zj', text: `${parts.map((p) => `${ft(p.cb)} × ${ft(p.k).replace(/^−.*/, '($&)')}`).join(' + ')} = ${signed(z)}` },
        { title: 'Zj − Cj', text: `${signed(z)} − ${count(c)} = ${signed(z - c)}` },
      ],
      explanation: `${signed(z - c)}. Each unit of ${name} that enters would ${z < c ? 'raise' : 'lower'} Z by ${rupees(Math.abs(z - c))}${z < c ? ', so this is not the last table' : ', so it should stay out for now'}.`,
      correct: signed(z - c),
      errors: [
        err(signed(c - z), 'Took Cj − Zj.', 'The question asks for Zj − Cj, so Cj is taken off.', true),
        ...(c === 0 ? [] : [err(signed(z), 'Stopped at Zj.', 'The contribution of the column itself still has to come off.')]),
        ...(whole(value(plainSum)) ? [err(signed(value(plainSum) - c), 'Added up the column without the Cb figures.', 'Each figure counts with the contribution of its row.')] : []),
...(whole(crossed) ? [err(signed(crossed - c), 'Used each Cb with the figure of the other row.', 'A Cb belongs to the figure in its own row.')] : []),
        err(signed(z + c), 'Added Cj.', 'Cj is taken off Zj.'),
      ],
    };
  }),
  check(q) {
    const t = readTableau(q);
    const j = namesOf(t).indexOf(/column (\S+)\?/.exec(q.prompt.text)?.[1] ?? '');
    return signed(value(at(indexRow(t), j)));
  },
});

// ---------------------------------------------------------------- c3: entering and leaving

const enter = computedTextTemplate({
  id: 'T13.variable-that-enters',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const d = drawProgramme(rng, 3, 2);
    if (!d) return null;
    const t = at(d.tables, rng.int(0, 1));
    const names = namesOf(t);
    const index = indexRow(t);
    const e = entering(t);
    if (!e) return null;
    const kind = (j: number) => (t.basis.includes(j) ? 'in' : isNeg(at(index, j)) ? 'less' : 'up');
    const rest = names.map((_, j) => j).filter((j) => j !== e.col);
    const second = rest.filter((j) => kind(j) === 'less');
    const highest = [...rest].sort((a, b) => value(at(index, b)) - value(at(index, a)))[0] as number;
    const key = second[0] ?? highest;
    const others = rng.shuffle(rest.filter((j) => j !== key)).slice(0, 2);
    const slip = (j: number) => {
      const f = ft(at(index, j));
      if (kind(j) === 'in') return ['Entered a variable that is in the basis already.', `${at(names, j)} stands in the first column, and its index is nil.`] as const;
      if (kind(j) === 'less') return ['Took a negative figure that is not the lowest.', `${f} would raise Z too, but by less for each unit than ${ft(at(index, e.col))}.`] as const;
      return ['Took a figure above nil.', `With ${f}, each unit of ${at(names, j)} would lower Z.`] as const;
    };
    return {
      text: 'Which variable enters the basis in the next turn?',
      tables: [tableauTable(t)],
      conventions: [INDEX, 'The variable that raises Z the most for each unit enters.'],
      hints: ['Which figures of the index row show that Z can still rise?'],
      working: [{ title: 'Index row', text: names.map((n, j) => `${n}: ${ft(at(index, j))}`).join(', ') }],
      explanation: `${at(names, e.col)} has the most negative figure, ${ft(at(index, e.col))}: each unit raises Z by ${ft(frac(0).sub(at(index, e.col)))}.`,
      correct: at(names, e.col),
      errors: [key, ...others].map((j, i) => {
        const [mistake, why] = slip(j);
        return err(at(names, j), mistake, why, i === 0 ? true : undefined);
      }),
    };
  },
  check(q) {
    const t = q.prompt.tables?.[0];
    const row = t?.rows.find((r) => r[0] === 'Zj − Cj')?.slice(2, -1).map((c) => value(readF(c))) ?? [];
    return t?.head[2 + row.indexOf(Math.min(...row))] ?? '';
  },
});

const leave = computedTextTemplate({
  id: 'T13.variable-that-leaves',
  conceptId: 'c3',
  difficulty: 'easy',
  build: again(40, (rng) => {
    const basis = rng.shuffle([...X.slice(0, 2), ...S.slice(0, 3)]).slice(0, 4);
    const own = rng.pick([...X.slice(0, 3), ...S.slice(0, 3)].filter((v) => !basis.includes(v)));
    const ks = rng.shuffle([rng.int(2, 6), rng.int(1, 6), rng.int(1, 6), rng.pick([-3, -2, -1, 0, 0])]);
    const qs = ks.map((k) => (k > 0 ? k * rng.int(4, 40) : rng.int(5, 30)));
    const rs = ks.map((k, i) => (k > 0 ? at(qs, i) / k : Infinity));
    const low = Math.min(...rs);
    const row = rs.indexOf(low);
    if (new Set(rs).size < 4 || new Set(qs).size < 4) return null;
    const smallest = qs.indexOf(Math.min(...qs));
    const barred = ks.findIndex((k) => k <= 0);
    const highest = rs.indexOf(Math.max(...rs.filter(Number.isFinite)));
    if (smallest === row && rng.bool(0.7)) return null;
    const slip = (i: number) =>
      i === barred
        ? (['Let a row leave whose figure is not above nil.', `The figure is ${signed(at(ks, i))}: a rise of ${own} does not use this row up, so it sets no limit.`] as const)
        : i === smallest
          ? (['Took the lowest quantity without dividing.', `What counts is quantity ÷ figure: ${at(qs, i)} ÷ ${at(ks, i)} = ${count(at(rs, i))}, and another row gives less.`] as const)
          : i === highest
            ? (['Took the highest ratio.', `With ${count(at(rs, i))} units of ${own}, other rows would fall below nil.`] as const)
            : (['Stopped before all ratios were compared.', `Its ratio is ${count(at(rs, i))}, and another row gives less.`] as const);
    const others = [0, 1, 2, 3].filter((i) => i !== row);
    const key = smallest !== row ? smallest : barred;
    return {
      text: `In a simplex table, ${own} has been chosen to enter. The table shows its column and the quantities. Which variable leaves the basis?`,
      tables: [table(['Basis', `Column ${own}`, 'Quantity'], basis.map((b, i) => [b, signed(at(ks, i)), count(at(qs, i))]))],
      hints: ['Divide each quantity by the figure beside it.', 'Which rows set no limit at all?'],
      working: [{ title: 'Ratios', text: basis.map((b, i) => `${b}: ${at(ks, i) > 0 ? `${count(at(qs, i))} ÷ ${at(ks, i)} = ${count(at(rs, i))}` : 'no ratio, as the figure is not above nil'}`).join('; ') }],
      explanation: `${at(basis, row)} has the lowest ratio, ${count(low)}. It is used up first when ${own} rises, so it leaves.`,
      correct: at(basis, row),
      errors: others.map((i) => {
        const [mistake, why] = slip(i);
        return err(at(basis, i), mistake, why, i === key ? true : undefined);
      }),
    };
  }),
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const rs = rows.map((r) => (isPos(readF(r[1])) ? value(readF(r[2]).div(readF(r[1]))) : Infinity));
    return rows[rs.indexOf(Math.min(...rs))]?.[0] ?? '';
  },
});

const gain = figureTemplate({
  id: 'T13.rise-of-z-in-one-turn',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 2, 3);
    if (!d) return null;
    const t = at(d.tables, rng.int(0, 1));
    const e = entering(t);
    const l = e && leaving(t, e.col);
    if (!e || !l) return null;
    const names = namesOf(t);
    const rise = -value(at(indexRow(t), e.col));
    const rs = ratios(t, e.col).map((f) => (f ? value(f) : NaN));
    const r = at(rs, l.row);
    const next = value(total(turn(t, l.row, e.col)));
    const own = at(names, e.col);
    // The other product, had it been taken: a lower rise in most tables.
    const second = indexRow(t).map((f, j) => ({ j, f: -value(f) })).filter((x) => x.j !== e.col && x.f > 0).sort((a, b) => b.f - a.f)[0];
    const other = second && leaving(t, second.j);
    const small = second && other ? second.f * value(at(ratios(t, second.j), other.row) ?? frac(0)) : 0;
    const slips = [
      ...(small > 0 && small !== rise * r ? [err(small, 'Entered the variable with the smaller rise for each unit.', 'The question says that the most negative index figure enters.')] : []),
      ...(r > 1 ? [err(value(at(t.rhs, l.row)), 'Read a quantity as rupees.', 'The rise is the units that enter times what each of them adds.')] : []),
      err(rise * Math.max(...rs.filter((x) => !Number.isNaN(x))), 'Used the highest ratio.', 'The row with the lowest ratio is used up first and stops the rise.', true),
      err(rise * value(at(t.rhs, l.row)), 'Took the quantity of the leaving row for the units that enter.', 'The quantity still has to be divided by the figure in the column.'),
      err(value(at(t.worth, e.col)) * r, 'Used the whole contribution of the entering variable.', 'What the new units push out of the plan has to come off. The index row has done this.'),
      err(next, 'Gave the new total and not the rise.', `Z goes from ${rupees(value(total(t)))} to ${rupees(next)}.`),
      err(rise * rs.filter((x) => !Number.isNaN(x)).reduce((s, x) => s + x, 0), 'Added up all the ratios.', 'Only the lowest one counts.'),
    ].filter((x) => whole(x.value));
    if (!whole(rise * r, r)) return null;
    return {
      text: `One more turn follows this table. By how much does Z rise in it, in rupees?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX, 'The most negative index figure enters.'],
      hints: ['How much does one unit of the entering variable add?', 'How many units can enter before a row is used up?'],
      working: [
        { title: 'Entering', text: `${own}, with an index of −${count(rise)}: each unit adds ${rupees(rise)}` },
        { title: 'Units', text: `Lowest ratio: ${ft(at(t.rhs, l.row))} ÷ ${ft(at(at(t.rows, l.row), e.col))} = ${count(r)}` },
        { title: 'Rise', text: `${count(rise)} × ${count(r)} = ${rupees(rise * r)}` },
      ],
      explanation: `The rise is ${rupees(rise * r)}, and Z goes from ${rupees(value(total(t)))} to ${rupees(next)}.`,
      answer: rise * r,
      errors: [...slips.filter((x) => x.key), ...rng.shuffle(slips.filter((x) => !x.key))],
    };
  }),
  check(q) {
    const t = readTableau(q);
    const e = entering(t);
    const l = e && leaving(t, e.col);
    return e && l ? value(total(turn(t, l.row, e.col)).sub(total(t))) : NaN;
  },
});

// ---------------------------------------------------------------- c4: turning the table

const rowText = (fs: readonly Fraction[], q: Fraction) => `${fs.map(ft).join(', ')}; quantity ${ft(q)}`;
const newRow = computedTextTemplate({
  id: 'T13.new-row-of-the-entering-variable',
  conceptId: 'c4',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const d = drawProgramme(rng, 2, 2, { den: 8 });
    if (!d) return null;
    const t = at(d.tables, rng.int(0, 1));
    const names = namesOf(t);
    const e = entering(t);
    const l = e && leaving(t, e.col);
    if (!e || !l) return null;
    const old = at(t.rows, l.row);
    const k = at(old, e.col);
    const oldQ = at(t.rhs, l.row);
    if (k.numerator === k.denominator) return null;
    const next = turn(t, l.row, e.col);
    const [row, qty] = [at(next.rows, l.row), at(next.rhs, l.row)];
    const other = at(t.rows, 1 - l.row);
    return {
      text: `In the table below, ${at(names, e.col)} enters and ${at(names, at(t.basis, l.row))} leaves. What is the new row of ${at(names, e.col)}?`,
      tables: [tableauTable(t)],
      conventions: [`The figures are given in the order ${names.join(', ')}.`, 'The last row of the table is Zj − Cj.'],
      hints: ['The figure where the entering column meets the leaving row must become 1.'],
      working: [
        { title: 'Key figure', text: `Column ${at(names, e.col)}, row ${at(names, at(t.basis, l.row))}: ${ft(k)}` },
        { title: 'Divide the whole row', text: `${names.map((n, j) => `${n}: ${ft(at(old, j))} ÷ ${ft(k)} = ${ft(at(row, j))}`).join('; ')}; quantity: ${ft(oldQ)} ÷ ${ft(k)} = ${ft(qty)}` },
      ],
      explanation: `Every figure of the old row, with the quantity, is divided by the key figure ${ft(k)}.`,
      correct: rowText(row, qty),
      errors: [
        err(rowText(row, oldQ), 'Left the quantity as it was.', 'The quantity belongs to the row and is divided too.', true),
        err(rowText(old, oldQ), 'Copied the old row.', 'A 1 must stand where the entering variable meets its own row.'),
        err(rowText(old, qty), 'Divided the quantity only.', 'Every figure of the row is divided by the key figure.'),
        err(rowText(other, at(t.rhs, 1 - l.row)), 'Copied the row that stays.', 'The entering variable takes the place of the one that leaves.'),
      ],
    };
  }),
  check(q) {
    const t = readTableau(q);
    const m = /, (\S+) enters and (\S+) leaves/.exec(q.prompt.text) as RegExpExecArray;
    const names = namesOf(t);
    const row = t.basis.indexOf(names.indexOf(m[2] as string));
    const n = turn(t, row, names.indexOf(m[1] as string));
    return rowText(at(n.rows, row), at(n.rhs, row));
  },
});

const otherRow = figureTemplate({
  id: 'T13.new-quantity-of-another-row',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build: again(20, (rng) => {
    const key = rng.int(2, 6);
    const ratio = rng.step(5, 60, 5);
    const k = rng.int(2, 6);
    const left = rng.step(5, 120, 5);
    const rows = rng.bool();
    const [q1, q2] = [key * ratio, k * ratio + left];
    const [a, b] = rows ? ['s₁', 's₂'] : ['s₂', 's₁'];
    if (k === key) return null;
    const enters = rng.pick(['x₁', 'x₂', 'x₃']);
    return {
      text: `${enters} enters the basis and ${a} leaves. What is the new quantity in the row of ${b}?`,
      tables: [table(['Basis', `Column ${enters}`, 'Quantity'], (rows ? [[a, key, q1], [b, k, q2]] : [[b, k, q2], [a, key, q1]]).map(([n, x, y]) => [String(n), count(x as number), count(y as number)]))],
      hints: [`How many units of ${enters} enter?`, `How much of ${b} do they take?`],
      working: [
        { title: `Units of ${enters}`, text: `${count(q1)} ÷ ${key} = ${count(ratio)}` },
        { title: `Taken from ${b}`, text: `${k} × ${count(ratio)} = ${count(k * ratio)}` },
        { title: 'New quantity', text: `${count(q2)} − ${count(k * ratio)} = ${count(left)}` },
      ],
      explanation: `New figure = old figure − (figure in the entering column × new row of ${enters}). Here that is ${count(left)}.`,
      answer: left,
      errors: [
        err(q2 - ratio, 'Took off the new row once only.', `Each unit of ${enters} takes ${k} from this row.`, true),
        err(q2 - q1, 'Took off the old quantity of the leaving row.', 'First divide the leaving row by its key figure.'),
        err(k * ratio, `Gave what the new units take from ${b}.`, 'The question asks for what is left.'),
        err(q2 + k * ratio, 'Added in place of taking off.', `Units of ${enters} use this row up.`),
        err(q2 / k, 'Worked out the ratio of the row that stays.', 'The ratio serves only to find the leaving row.'),
      ].filter((x) => whole(x.value)),
    };
  }),
  check(q) {
    const [, a, b] = /and (\S+) leaves.*row of (\S+)\?/.exec(q.prompt.text) as RegExpExecArray;
    const row = (n: string) => (q.prompt.tables?.[0]?.rows.find((r) => r[0] === n) ?? []).slice(1).map((c) => value(readF(c)));
    const [k1, q1] = row(a as string);
    const [k2, q2] = row(b as string);
    return (q2 as number) - ((k2 as number) * (q1 as number)) / (k1 as number);
  },
});

const planText = (t: Tableau): string =>
  [...t.basis.map((b, i) => ({ b, q: at(t.rhs, i) }))].sort((a, b) => a.b - b.b).map(({ b, q }) => `${at(namesOf(t), b)} = ${ft(q)}`).join(', ');
const afterOneTurn = computedTextTemplate({
  id: 'T13.plan-after-the-first-turn',
  conceptId: 'c4',
  difficulty: 'complex',
  build: again(30, (rng) => {
    const d = drawProgramme(rng, 2, 3);
    if (!d) return null;
    const [t, next] = [at(d.tables, 0), at(d.tables, 1)];
    const e = entering(t);
    const l = e && leaving(t, e.col);
    if (!e || !l || next.rhs.some((f) => f.denominator > 1)) return null;
    const other = 1 - e.col;
    const lo = leaving(t, other);
    if (!lo) return null;
    const wrongIn = turn(t, lo.row, other);
    if (wrongIn.rhs.some((f) => f.denominator > 1)) return null;
    const names = namesOf(t);
    const row = l.row;
    const units = at(next.rhs, row);
    const stale = { ...next, rhs: next.rhs.map((f, i) => (i === row ? f : at(t.rhs, i))) };
    const once = { ...next, rhs: next.rhs.map((f, i) => (i === row ? f : at(t.rhs, i).sub(units))) };
    return {
      text: `${programmeText(d.p)}\n\nThe simplex method starts with a plan in which nothing is made. What is the plan after the first turn?`,
      conventions: ['s₁, s₂ and s₃ are the slacks of the three limits, in order.', 'The variable that raises Z the most for each unit enters first. All others not named are nil.'],
      hints: ['Which product has the higher contribution for a unit?', 'How many units of it can be made before a limit is reached?'],
      working: [
        { title: 'Entering', text: `${at(names, e.col)}, with ${rupees(at(d.p.worth, e.col))} for each unit` },
        { title: 'Ratios', text: d.p.limits.map((x, i) => `${at(S, i)}: ${count(x.rhs)} ÷ ${at(x.takes, e.col)} = ${ft(frac(x.rhs, at(x.takes, e.col)))}`).join('; ') },
        { title: 'Slacks left', text: d.p.limits.map((x, i) => `${at(S, i)}: ${count(x.rhs)} − ${at(x.takes, e.col)} × ${ft(units)} = ${ft(frac(x.rhs).sub(units.mul(frac(at(x.takes, e.col)))))}`).join('; ') },
      ],
      explanation: `${at(names, e.col)} rises to ${ft(units)}, where the limit of ${at(names, at(t.basis, row))} is used up. Z is then ${rupees(value(total(next)))}.`,
      correct: planText(next),
      errors: [
        err(planText(stale), 'Left the other slacks at their old figures.', `Making ${ft(units)} units takes from every limit.`, true),
        err(planText(wrongIn), 'Entered the product with the lower contribution.', `Each unit of ${at(names, e.col)} raises Z by more.`),
        ...(once.rhs.every(isPos) ? [err(planText(once), 'Took one hour for each unit from the other limits.', 'Multiply the units by what one unit takes.')] : []),
        err(planText(d.last), 'Went on to the last table.', 'The question stops after one turn.'),
      ],
    };
  }),
  check: (q) => planText(at(solve(readProgramme(q.prompt.text)).tables, 1)),
});

// ---------------------------------------------------------------- c5: the last table

const readLast = computedTextTemplate({
  id: 'T13.plan-in-the-last-table',
  conceptId: 'c5',
  difficulty: 'easy',
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 2, 3);
    if (!d) return null;
    const t = d.last;
    const names = namesOf(t);
    const vars = [...t.basis].sort((a, b) => a - b);
    const right = plan(t);
    const say = (qs: readonly Fraction[]) => vars.map((v, i) => `${at(names, v)} = ${ft(at(qs, i))}`).join(', ');
    const own = vars.map((v) => at(right, v));
    const down = t.rhs;
    if (say(down) === say(own)) return null;
    const swap = (i: number, j: number) => own.map((f, k) => (k === i ? at(own, j) : k === j ? at(own, i) : f));
    const slack = at(names, vars[2] as number);
    const why = 'Each quantity belongs to the variable at the start of its own row.';
    return {
      text: `This is the last table of a problem with two products and three limits. Which plan does it show?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX, 'Variables that are not named in an answer are nil.'],
      hints: ['Read along the rows, from the first column to the last.'],
      working: [{ title: 'Rows', text: t.basis.map((b, i) => `${at(names, b)}: ${ft(at(t.rhs, i))}`).join('; ') }],
      explanation: `The plan is ${say(own)}. ${slack} is the part of its limit that is left over. Z is ${rupees(value(total(t)))}.`,
      correct: say(own),
      errors: [
        err(say(down), 'Read the quantities from top to bottom as x₁, x₂ and slack.', why, true),
        err(say(swap(0, 1)), 'Exchanged the two products.', why),
        err(say(swap(1, 2)), 'Exchanged the second product and the slack.', why),
        err(say(swap(0, 2)), 'Exchanged the first product and the slack.', why),
      ],
    };
  }),
  check(q) {
    const t = readTableau(q);
    return [...t.basis].sort((a, b) => a - b).map((v) => `${at(namesOf(t), v)} = ${ft(at(plan(t), v))}`).join(', ');
  },
});

/** Every plan with as many variables above nil as there are limits, found by solving the equations directly. */
const threeProducts = figureTemplate({
  id: 'T13.best-contribution-of-three-products',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 3, 2, { den: 4 });
    if (!d) return null;
    const z = value(total(d.last));
    const middle = value(total(at(d.tables, 1)));
    const alone = d.p.worth.map((c, j) => c * Math.min(...d.p.limits.map((l) => l.rhs / at(l.takes, j))));
    const names = namesOf(d.last);
    const top = d.p.worth.indexOf(Math.max(...d.p.worth));
    const highest = at(d.p.worth, top) * Math.max(...d.p.limits.map((l) => l.rhs / at(l.takes, top)));
    const units = value(d.last.rhs.reduce((s, f) => s.add(f), frac(0)));
    const hours = rng.pick(HOURS);
    return {
      text: `Three products share two kinds of hours. Find the highest contribution by the simplex method, in rupees.\n\n${programmeText(d.p, hours)}`,
      conventions: ['Quantities may take any value from nil upwards.'],
      hints: ['Set up the first table with the slacks s₁ and s₂.', 'Two turns are needed. Stop when no figure of Zj − Cj is negative.'],
      working: d.tables.slice(1).map((t, i) => ({ title: `After turn ${i + 1}`, text: `${planText(t)}; Zj − Cj: ${indexRow(t).map((f, j) => `${at(names, j)} ${ft(f)}`).join(', ')}; Z = ${ft(total(t))}` })),
      explanation: `The best plan is ${planText(d.last)}, with ${rupees(z)}. ${at(X, d.last.basis.reduce((left, b) => left - b, 3))} stays out: its hours earn more in the other two.`,
      answer: z,
      errors: [
        err(middle, 'Stopped after the first turn.', 'A figure in the index row is still negative, so Z can rise.', true),
        ...alone.map((v) => err(v, 'Made one product only.', 'Two products together use both kinds of hours better.')),
        err(highest, 'Divided by one limit and forgot the other.', 'The plan has to keep both limits.'),
        err(units * Math.max(...d.p.worth), 'Used the highest contribution for every unit of the plan.', 'Each product has a contribution of its own.'),
      ].filter((x) => whole(x.value)),
    };
  }),
  check(q) {
    const { tables } = solve(readProgramme(q.prompt.text));
    return value(total(at(tables, tables.length - 1)));
  },
});

// ---------------------------------------------------------------- c6: the dual

/** A programme with loose figures, for questions that only write down its dual. */
function loose(rng: Rng, n: number, m: number): Programme {
  return {
    worth: rng.shuffle([15, 20, 25, 30, 35, 40, 45, 50, 60]).slice(0, n),
    limits: rng.shuffle([80, 90, 120, 150, 160, 180, 210, 240]).slice(0, m).map((rhs) => ({ takes: Array.from({ length: n }, () => rng.int(1, 8)), rhs })),
  };
}
const dualAim = computedTextTemplate({
  id: 'T13.objective-of-the-dual',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const k = rng.int(2, 3);
    const p = loose(rng, k, k);
    const ys = Y.slice(0, k);
    const rhs = p.limits.map((l) => l.rhs);
    const right = objective('Minimise', 'W', rhs, ys);
    return {
      text: `${programmeText(p)}\n\nWhat is the objective of the dual?`,
      conventions: ['y₁, y₂ and so on stand for the limits of the given problem, in order.'],
      hints: ['The dual puts a value on each hour or kg. What is the value of all that there is?'],
      working: [{ title: 'Turn the roles round', text: `A maximum becomes a minimum. The right sides ${rhs.map(count).join(', ')} become the figures of the objective.` }],
      explanation: `${right}. The dual looks for the lowest total value of the resources that still covers the contribution of every product.`,
      correct: right,
      errors: [
        err(objective('Minimise', 'W', p.worth, ys), 'Kept the contributions in the objective.', 'In the dual they become the right sides of the limits.', true),
        err(objective('Maximise', 'W', rhs, ys), 'Kept the word “maximise”.', 'The dual of a maximum is a minimum.'),
        err(objective('Maximise', 'W', p.worth, ys), 'Changed the names of the variables only.', 'In the dual, right sides and contributions change places.'),
      ],
    };
  },
  check: (q) => objective('Minimise', 'W', readProgramme(q.prompt.text).limits.map((l) => l.rhs), Y),
});

const dualLimit = computedTextTemplate({
  id: 'T13.limit-of-the-dual',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const k = rng.int(2, 3);
    const p = loose(rng, k, k);
    const j = rng.int(0, k - 1);
    const column = p.limits.map((l) => at(l.takes, j));
    const line = at(p.limits, j).takes;
    if (column.join() === line.join()) return null;
    const [c, rhs] = [at(p.worth, j), at(p.limits, j).rhs];
    const right = lineText(column, Y, '>=', c);
    return {
      text: `${programmeText(p)}\n\nWhich limit of the dual belongs to the product ${at(X, j)}?`,
      conventions: ['y₁, y₂ and so on stand for the limits of the given problem, in order.'],
      hints: [`What does one unit of ${at(X, j)} take from each limit?`],
      working: [{ title: `Column of ${at(X, j)}`, text: `It takes ${column.join(', ')} from the limits, in order, and contributes ${rupees(c)}.` }],
      explanation: `${right}. What one unit takes, valued at the prices y, must come to at least what the unit contributes.`,
      correct: right,
      errors: [
        err(lineText(line, Y, '>=', c), 'Copied a line of the given problem.', `The dual takes the **column** of ${at(X, j)}: ${column.join(', ')}.`, true),
        err(lineText(column, Y, '<=', c), 'Kept the sign of the given problem.', 'In the dual of this maximum the limits read “at least”.'),
        err(lineText(column, Y, '>=', rhs), 'Put the hours on the right side.', 'They belong to the objective of the dual. On the right stands the contribution.'),
      ],
    };
  },
  check(q) {
    const p = readProgramme(q.prompt.text);
    const n = at(dualOf(p).needs, X.indexOf(/product (\S+)\?/.exec(q.prompt.text)?.[1] ?? ''));
    return lineText(n.takes, Y, '>=', n.rhs);
  },
});

const wholeDual = (cost: readonly number[], needs: readonly { takes: readonly number[]; rhs: number }[], aim = 'Minimise') =>
  `${objective(aim, 'W', cost, Y)}, with ${needs.map((n) => lineText(n.takes, Y, '>=', n.rhs)).join(' and ')}`;
const mixedDual = computedTextTemplate({
  id: 'T13.dual-with-a-mixed-sign',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const p = loose(rng, 2, 2);
    const k = rng.int(0, 1);
    const least = rng.step(10, 40, 5);
    const limits = p.limits.map((l, i) => (i === k ? { ...l, rhs: least } : l));
    const [a, b] = [at(limits, 0).takes, at(limits, 1).takes];
    if (at(a, 1) === at(b, 0)) return null;
    const flip = limits.map((l, i) => (i === k ? { takes: l.takes.map((x) => -x), rhs: -l.rhs } : l));
    const of = (ls: readonly { takes: readonly number[]; rhs: number }[]) => dualOf({ worth: p.worth, limits: ls });
    const [right, plain] = [of(flip), of(limits)];
    const half = of(limits.map((l, i) => (i === k ? { ...l, rhs: -l.rhs } : l)));
    const xs = X.slice(0, 2);
    const line = limits.map((l, i) => lineText(l.takes, xs, i === k ? '>=' : '<=', l.rhs));
    const turned = `${sumText(flip, k)} ≤ −${count(least)}`;
    const say = (d: ReturnType<typeof dualOf>, aim?: string) => wholeDual(d.cost, d.needs, aim);
    return {
      text: `${objective('Maximise', 'Z', p.worth, xs)}\nsubject to\n${line.join('\n')}\nx₁, x₂ ≥ 0\n\nWhich of these is the dual?`,
      conventions: ['y₁ and y₂ stand for the two limits in order, and both are nil or more.'],
      hints: ['First write every limit of the maximum with ≤.', 'What happens to a line when both sides are multiplied by −1?'],
      working: [
        { title: 'Turn the odd limit round', text: `Multiply by −1: ${turned}` },
        { title: 'Read the columns', text: `x₁: ${flip.map((l) => signed(at(l.takes, 0))).join(' and ')}, for ₹ ${p.worth[0]}; x₂: ${flip.map((l) => signed(at(l.takes, 1))).join(' and ')}, for ₹ ${p.worth[1]}` },
      ],
      explanation: `The limit with ≥ is first multiplied by −1. Its figures then enter the dual with a minus sign, in the objective and in both limits.`,
      correct: say(right),
      errors: [
        err(say(plain), 'Overlooked that one limit is an “at least” limit.', `It has to read ${turned} before the dual is written.`, true),
        err(say(half), 'Changed the sign of the right side only.', 'Both sides of the line are multiplied by −1.'),
        err(say(right, 'Maximise'), 'Kept the word “maximise”.', 'The dual of a maximum is a minimum.'),
      ],
    };
  },
  check(q) {
    const p = readProgramme(q.prompt.text);
    const d = dualOf({ worth: p.worth, limits: p.limits.map((l, i) => (p.senses[i] === '≥' ? { takes: l.takes.map((x) => -x), rhs: -l.rhs } : l)) });
    return wholeDual(d.cost, d.needs);
  },
});
/** '−3x₁ − 2x₂' */
function sumText(ls: readonly { takes: readonly number[] }[], k: number): string {
  return at(ls, k).takes.map((x, j) => `${j === 0 ? '−' : ' − '}${Math.abs(x) === 1 ? '' : Math.abs(x)}${at(X, j)}`).join('');
}

const MIXES = [
  { what: 'a feed', kinds: ['Maize', 'Bran', 'Oilcake'], needs: ['protein', 'minerals'] },
  { what: 'a manure', kinds: ['Compost', 'Neem mix', 'Bone meal'], needs: ['nitrogen', 'phosphate'] },
  { what: 'a school meal', kinds: ['Millet', 'Lentils', 'Groundnuts'], needs: ['protein', 'iron'] },
] as const;
const costByDual = figureTemplate({
  id: 'T13.lowest-cost-through-the-dual',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(20, (rng) => {
    // The dual of the mix is the programme drawn here: two needs as products, three kinds as limits.
    const d = drawProgramme(rng, 2, 3, { plan: [2, 9, 1], price: [5, 40, 5], den: 60 });
    if (!d || new Set(d.p.limits.map((l) => l.rhs)).size < 3) return null;
    const g = rng.pick(MIXES);
    const z = value(total(d.last));
    const kg = shadowPrices(d.last);
    const alone = d.p.limits.map((l) => l.rhs * Math.max(...d.p.worth.map((b, j) => b / at(l.takes, j))));
    const one = d.p.limits.map((l) => l.rhs * Math.min(...d.p.worth.map((b, j) => b / at(l.takes, j))));
    const [y1, y2] = [at(plan(d.last), 0), at(plan(d.last), 1)];
    return {
      text: `${pickFirm(rng)} makes ${g.what} from three materials. A batch needs at least ${count(at(d.p.worth, 0))} units of ${g.needs[0]} and ${count(at(d.p.worth, 1))} of ${g.needs[1]}. What is the lowest cost of a batch, in rupees?`,
      tables: [table(['Material', `Units of ${g.needs[0]} in a kg`, `Units of ${g.needs[1]} in a kg`, 'Cost of a kg'], d.p.limits.map((l, i) => [at(g.kinds, i), String(at(l.takes, 0)), String(at(l.takes, 1)), rupees(l.rhs)]))],
      conventions: ['A batch may have any weight.'],
      hints: ['There are three unknown weights but only two needs. How many variables does the dual have?', 'The dual can be drawn on a graph. Its highest value is the lowest cost.'],
      working: [
        { title: 'The dual', text: `Maximise W = ${count(at(d.p.worth, 0))}y₁ + ${count(at(d.p.worth, 1))}y₂, with ${d.p.limits.map((l) => lineText(l.takes, Y, '<=', l.rhs)).join(', ')}` },
        { title: 'Its best corner', text: `y₁ = ${ft(y1)}, y₂ = ${ft(y2)}: W = ${rupees(z)}` },
        { title: 'The mix', text: `Only the materials whose limits are just met are used: ${kg.map((f, i) => (isPos(f) ? `${ft(f)} kg of ${at(g.kinds, i).toLowerCase()}` : '')).filter(Boolean).join(' and ')}, at ${rupees(z)}` },
      ],
      explanation: `The lowest cost of the mix equals the highest value of the dual, ${rupees(z)}.`,
      answer: z,
      errors: [
        err(Math.min(...alone), 'Took the best of the three materials alone.', 'A mix of two materials meets both needs for less.', true),
        err(Math.min(...one), 'Met one need only.', 'A batch must hold enough of both contents.'),
        ...[...alone].map((v) => err(v, 'Used one material that is not the best choice.', 'Compare all materials, and mixes of them.')),
        ...[...one].map((v) => err(v, 'Met one need and left the other unmet.', 'A batch must hold enough of both contents.')),
      ].filter((x) => whole(x.value)),
    };
  }),
  check(q) {
    const worth = [grab(q, /at least ([\d,]+) units/), grab(q, /units of \w+ and ([\d,]+) of/)];
    const limits = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ takes: [value(readF(r[1])), value(readF(r[2]))], rhs: value(readF(r[3])) }));
    const s = solve({ worth, limits });
    return value(total(at(s.tables, s.tables.length - 1)));
  },
});

// ---------------------------------------------------------------- c7: shadow prices

const hourWorth = figureTemplate({
  id: 'T13.worth-of-one-more-hour',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 2, 3, { price: [3, 30, 1] });
    if (!d) return null;
    const t = d.last;
    const y = shadowPrices(t).map(value);
    const k = rng.pick(y.map((_, i) => i).filter((i) => at(y, i) > 0));
    const other = y.findIndex((v, i) => i !== k && v > 0);
    const j = 2 + k;
    const hours = rng.pick(HOURS);
    const limits = d.p.limits;
    return {
      text: `Below is the last table of a plan for two products. The three limits are ${hours.map((h, i) => `${h} (${at(S, i)})`).join(', ')}. By how much would one more of the ${at(hours, k)} raise the contribution, in rupees?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX],
      hints: ['In which column does the slack of these hours stand?'],
      working: [{ title: 'Index row', text: `Column ${at(S, k)}: Zj − Cj = ${count(at(y, k))}` }],
      explanation: `${rupees(at(y, k))}. This is the shadow price of the ${at(hours, k)}: what the last hour earns in the best plan.`,
      answer: at(y, k),
      errors: [
        err(at(y, other), 'Read the column of another limit.', `The slack of the ${at(hours, k)} is ${at(S, k)}.`, true),
        err(at(d.p.worth, 0), 'Took the contribution of a product.', 'An hour is only a part of what a product needs.'),
        err(at(d.p.worth, 1), 'Took the contribution of a product.', 'An hour is only a part of what a product needs.'),
        err(value(total(t)) / at(limits, k).rhs, 'Divided the contribution by the hours.', 'This is an average. It gives all the credit to one resource.'),
        ...t.rhs.map((f) => err(value(f), 'Read the last column.', 'That column shows quantities, not values.')),
        ...t.rows.map((r) => err(value(at(r, j)), 'Took a figure from inside the table.', 'Values stand in the index row.')),
      ].filter((x) => whole(x.value)),
    };
  }),
  check(q) {
    const t = readTableau(q);
    const m = /one more of the (.*) hours/.exec(q.prompt.text)?.[1] ?? '';
    const s = new RegExp(`${m} hours \\((\\S+)\\)`).exec(q.prompt.text)?.[1] ?? '';
    return value(at(indexRow(t), namesOf(t).indexOf(s)));
  },
});

const moreHours = figureTemplate({
  id: 'T13.gain-from-extra-hours',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 2, 3, { price: [6, 40, 1] });
    if (!d) return null;
    const t = d.last;
    const y = shadowPrices(t).map(value);
    const k = rng.pick(y.map((_, i) => i).filter((i) => at(y, i) > 0));
    const { up } = rangeOf(t, k);
    const extra = rng.step(4, 20, 2);
    if (up && value(up) < extra) return null;
    const price = at(y, k);
    const fee = rng.int(2, price - 2);
    const other = at(y, y.findIndex((v, i) => i !== k && v > 0));
    const hours = rng.pick(HOURS);
    return {
      text: `Below is the last table of a plan for two products. The three limits are ${hours.map((h, i) => `${h} (${at(S, i)})`).join(', ')}. The firm can get ${extra} more ${at(hours, k)} if it pays ${rupees(fee)} an hour above the usual rate. By how much would its profit rise, in rupees?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX, 'The usual rate has been taken into account in the contributions. The shadow price holds for the extra hours.'],
      hints: ['What does one more hour add to the contribution?', 'What does it cost beyond the usual rate?'],
      working: [
        { title: 'Shadow price', text: `Column ${at(S, k)} of the index row: ${rupees(price)} an hour` },
        { title: 'Gain per hour', text: `${count(price)} − ${count(fee)} = ${rupees(price - fee)}` },
        { title: 'In all', text: `${extra} × ${count(price - fee)} = ${rupees(extra * (price - fee))}` },
      ],
      explanation: `Each extra hour adds ${rupees(price)} to the contribution and costs ${rupees(fee)} more than usual, so ${extra} hours bring ${rupees(extra * (price - fee))}.`,
      answer: extra * (price - fee),
      errors: [
        err(extra * price, 'Left out the extra pay.', `Every one of these hours costs ${rupees(fee)} more than usual.`, true),
        err(extra * fee, 'Gave the extra pay.', 'The question asks what is left after it.'),
        err(extra * Math.abs(other - fee), 'Used the shadow price of another limit.', `The slack of the ${at(hours, k)} is ${at(S, k)}.`),
        err(price - fee, 'Gave the gain of one hour.', `There are ${extra} extra hours.`),
        err(extra * (price + fee), 'Added the extra pay.', 'It is a cost, so it comes off.'),
      ],
    };
  }),
  check(q) {
    const t = readTableau(q);
    const [, n, m] = /get (\d+) more (.*) hours if/.exec(q.prompt.text) as RegExpExecArray;
    const s = new RegExp(`${m} hours \\((\\S+)\\)`).exec(q.prompt.text)?.[1] ?? '';
    return Number(n) * (value(at(indexRow(t), namesOf(t).indexOf(s))) - grab(q, /pays ₹ (\d+)/));
  },
});

const newProduct = computedTextTemplate({
  id: 'T13.test-of-a-new-product',
  conceptId: 'c7',
  difficulty: 'complex',
  build: again(20, (rng) => {
    const d = drawProgramme(rng, 2, 2, { price: [4, 25, 1] });
    if (!d) return null;
    const t = d.last;
    const y = shadowPrices(t).map(value);
    const takes = [rng.int(1, 6), rng.int(1, 6)];
    const need = at(y, 0) * at(takes, 0) + at(y, 1) * at(takes, 1);
    const gap = rng.int(2, 12) * (rng.bool() ? 1 : -1);
    const c = need + gap;
    const swapped = c - (at(y, 0) * at(takes, 1) + at(y, 1) * at(takes, 0));
    if (c < 10 || takes[0] === takes[1]) return null;
    const hours = rng.pick(HOURS).slice(0, 2);
    const say = (n: number) => (n > 0 ? `Yes: each unit would raise Z by ${rupees(n)}` : `No: each unit would lower Z by ${rupees(-n)}`);
    const average = Math.round(c / 2);
    return {
      text: `Below is the last table of a plan for two products. The limits are ${hours[0]} (s₁) and ${hours[1]} (s₂). A new product, x₃, would take ${takes[0]} of the ${hours[0]} and ${takes[1]} of the ${hours[1]} for a unit, and contribute ${rupees(c)}. Should some of it be made?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX, 'No further hours can be had.'],
      hints: ['The hours for x₃ must be taken from the plan. What are they worth there?'],
      working: [
        { title: 'Shadow prices', text: `${hours[0]} ${rupees(at(y, 0))}, ${hours[1]} ${rupees(at(y, 1))}` },
        { title: 'Hours of one unit', text: `${takes[0]} × ${at(y, 0)} + ${takes[1]} × ${at(y, 1)} = ${rupees(need)}` },
        { title: 'Compare', text: `${count(c)} − ${count(need)} = ${signed(gap)}` },
      ],
      explanation: `The hours for one unit of x₃ earn ${rupees(need)} in the present plan, and x₃ would bring ${rupees(c)}. ${gap > 0 ? 'It pays to make some.' : 'It is better to leave it out.'}`,
      correct: say(gap),
      errors: [
        err(say(-gap), 'Took the difference the wrong way round.', `x₃ brings ${rupees(c)}, and its hours are worth ${rupees(need)}.`, gap < 0 ? undefined : true),
        err(say(c), 'Overlooked what the hours earn now.', 'There are no free hours, so every unit of x₃ pushes other products out.', gap < 0 ? true : undefined),
        err(say(-need), 'Overlooked what x₃ brings.', 'Set its contribution against the worth of the hours.'),
        ...(swapped !== 0 ? [err(say(swapped), 'Exchanged the two kinds of hours.', `x₃ takes ${takes[0]} of the ${hours[0]}.`)] : []),
        err(say(average), 'Halved the contribution.', 'The hours have to be valued at their shadow prices.'),
      ],
    };
  }),
  check(q) {
    const t = readTableau(q);
    const m = /take (\d+) of the .*? and (\d+) of the .*?contribute ₹ (\d+)/.exec(q.prompt.text) as RegExpExecArray;
    const y = shadowPrices(t).map(value);
    const g = Number(m[3]) - Number(m[1]) * at(y, 0) - Number(m[2]) * at(y, 1);
    return g > 0 ? `Yes: each unit would raise Z by ${rupees(g)}` : `No: each unit would lower Z by ${rupees(-g)}`;
  },
});

const howFar = figureTemplate({
  id: 'T13.how-far-the-hours-may-rise',
  conceptId: 'c7',
  difficulty: 'complex',
  format: COUNT,
  build: again(30, (rng) => {
    const d = drawProgramme(rng, 2, 3);
    if (!d) return null;
    const t = d.last;
    const y = shadowPrices(t);
    const k = rng.pick(y.map((_, i) => i).filter((i) => isPos(at(y, i))));
    const { up, down } = rangeOf(t, k);
    if (!up || !down || up.denominator > 1 || up.eq(down)) return null;
    const names = namesOf(t);
    const col = 2 + k;
    const limit = at(d.p.limits, k).rhs;
    const steps = t.rows.map((r, i) => ({ v: at(t.basis, i), k: at(r, col), q: at(t.rhs, i) }));
    const ups = steps.filter((s) => isNeg(s.k)).map((s) => -value(s.q.div(s.k)));
    return {
      text: `Below is the last table of a plan for two products. The first of the limits stands under s₁, the second under s₂ and the third under s₃. At present limit ${k + 1} allows ${count(limit)} hours. By how many hours can it be raised before its shadow price changes?\n${cjText(t)}`,
      tables: [tableauTable(t)],
      conventions: [INDEX, 'The other limits stay as they are.'],
      hints: [`The column ${at(S, k)} shows how each quantity changes with one more hour.`, 'Which quantity falls, and when does it reach nil?'],
      working: [
        { title: `Column ${at(S, k)}`, text: steps.map((s) => `${at(names, s.v)} ${isNeg(s.k) ? `falls by ${ft(frac(0).sub(s.k))}` : isPos(s.k) ? `rises by ${ft(s.k)}` : 'does not change'}`).join('; ') + ' for each extra hour' },
        { title: 'Where a quantity reaches nil', text: steps.filter((s) => isNeg(s.k)).map((s) => `${at(names, s.v)}: ${ft(s.q)} ÷ ${ft(frac(0).sub(s.k))} = ${ft(frac(0).sub(s.q.div(s.k)))}`).join('; ') },
      ],
      explanation: `After ${ft(up)} more ${ft(up) === '1' ? 'hour' : 'hours'} one variable of the plan falls to nil. Beyond that point another plan takes over, and an hour is worth less.`,
      answer: value(up),
      errors: [
        err(value(down), 'Used the figures above nil.', 'Those quantities rise with more hours. They tell how far the hours may fall.', true),
        err(limit + value(up), 'Gave the new number of hours.', 'The question asks for the increase.'),
        ...ups.map((u) => err(u, 'Took the quantity that reaches nil later.', 'The first quantity to reach nil sets the end.')),
        ...steps.map((s) => err(value(s.q), 'Read a quantity without dividing it.', 'Divide it by the change for each hour.')),
        err(value(at(y, k)), 'Gave the shadow price.', 'It tells what an hour is worth, not how long this holds.'),
      ].filter((x) => whole(x.value)),
    };
  }),
  check(q) {
    const t = readTableau(q);
    const { up } = rangeOf(t, grab(q, /present limit (\d)/) - 1);
    return up ? value(up) : NaN;
  },
});

// ---------------------------------------------------------------- c8: special cases

const CASES = {
  one: 'It is the best plan, and no other plan earns as much',
  many: 'It is the best plan, but other plans earn just as much',
  more: 'It is not yet the best plan; one more turn is possible',
  endless: 'It is not the best plan, and Z can rise without end',
} as const;
type Case = keyof typeof CASES;
const caseOf = (t: Tableau): Case => {
  const e = entering(t);
  if (e) return leaving(t, e.col) ? 'more' : 'endless';
  return hasEqualPlans(t) ? 'many' : 'one';
};
function drawEndless(rng: Rng): Tableau | null {
  for (let i = 0; i < 100; i++) {
    const s = solve({ worth: [rng.int(3, 20), rng.int(3, 20)], limits: [0, 1].map(() => ({ takes: [rng.int(1, 4), rng.int(-4, 1)], rhs: rng.step(10, 60, 5) })) });
    const t = at(s.tables, s.tables.length - 1);
    if (s.outcome === 'endless' && !s.tie && s.tables.length > 1 && t.rhs.every((f) => f.numerator > 0 && f.denominator === 1) && t.rows.flat().every((f) => f.denominator <= 4)) return t;
  }
  return null;
}
const caseOfTable = computedTextTemplate({
  id: 'T13.what-a-table-says',
  conceptId: 'c8',
  difficulty: 'complex',
  build: again(10, (rng) => {
    const want = rng.pick(['one', 'many', 'more', 'endless'] as const);
    const t =
      want === 'endless' ? drawEndless(rng)
      : want === 'many' ? drawProgramme(rng, 3, 2, { gap: [0, 0] })?.last
      : want === 'one' ? drawProgramme(rng, 3, 2)?.last
      : drawProgramme(rng, 3, 2)?.tables[1];
    if (!t || caseOf(t) !== want) return null;
    const names = namesOf(t);
    const index = indexRow(t);
    const e = entering(t);
    const nil = names.filter((_, j) => isNil(at(index, j)) && !t.basis.includes(j));
    const facts: Record<Case, string> = {
      one: 'No index figure is negative, and only the variables in the basis have an index of nil.',
      many: `No index figure is negative, but ${nil.join(' and ')} stands outside the basis with an index of nil. It could enter without changing Z.`,
      more: e ? `${at(names, e.col)} has the index ${ft(at(index, e.col))}, and its column has a figure above nil. So it can enter.` : '',
      endless: e ? `${at(names, e.col)} has the index ${ft(at(index, e.col))}, but no figure of its column is above nil. No row stops it, so it can rise for ever.` : '',
    };
    const slips: Record<Case, string> = {
      one: want === 'many' ? 'Overlooked an index of nil outside the basis.' : 'Overlooked a negative figure in the index row.',
      many: want === 'one' ? 'Counted the nil figures of the basis itself.' : 'Overlooked a negative figure in the index row.',
      more: want === 'endless' ? 'Did not look at the column of the entering variable.' : 'Took positive or nil figures for a sign that Z can rise.',
      endless: want === 'more' ? 'Did not look for a row that stops the rise.' : 'Saw a rise without end where no index figure is negative.',
    };
    const near: Record<Case, Case> = { one: 'many', many: 'one', more: 'endless', endless: 'more' };
    const others = (Object.keys(CASES) as Case[]).filter((k) => k !== want);
    return {
      text: 'What can be said of the plan in this table?',
      tables: [tableauTable(t)],
      conventions: [INDEX],
      hints: ['Look at the index row first. Is any figure negative?', 'Then look at the columns outside the basis.'],
      working: [{ title: 'Index row and columns', text: facts[want] }],
      explanation: facts[want],
      correct: CASES[want],
      errors: others.map((k) => err(CASES[k], slips[k], facts[want], k === near[want] ? true : undefined)),
    };
  }),
  check(q) {
    // Work from the printed index row, without the contributions.
    const t = q.prompt.tables?.[0];
    const rows = t?.rows ?? [];
    const index = (rows.find((r) => r[0] === 'Zj − Cj') ?? []).slice(2, -1).map((c) => value(readF(c)));
    const body = rows.filter((r) => r[0] !== 'Zj − Cj');
    const names = t?.head.slice(2, -1) ?? [];
    const low = index.indexOf(Math.min(...index));
    if ((index[low] ?? 0) < 0) return body.some((r) => isPos(readF(r[2 + low]))) ? CASES.more : CASES.endless;
    return index.some((v, j) => v === 0 && !body.some((r) => r[0] === names[j])) ? CASES.many : CASES.one;
  },
});

export const figureTemplates: Template[] = [
  extraVariable, indexFigure, enter, leave, gain, newRow, otherRow, afterOneTurn, readLast, threeProducts,
  dualAim, dualLimit, mixedDual, costByDual, hourWorth, moreHours, newProduct, howFar, caseOfTable,
].map((t) => twoMarks(t));
