/** N02.d2: a table with three gaps is completed, carried on to the best plan, and used to answer a wish of the sales team. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEX, RULE_MAX, amount, at, clean, drawModel, drawUntil, ft, goodsText, inBrackets, n0, nameOf, plainCheck, readStage, round, rupeeCheck, stageTable, turnWords, unitCheck } from './N02.kit';

const CASES = [
  { firm: 'Shilpgram Pottery', goods: ['jars', 'plates', 'lamps'], hours: ['wheel hours', 'kiln hours'] },
  { firm: 'Suryamukhi Oils', goods: ['cans', 'jugs', 'bottles'], hours: ['pressing hours', 'filling hours'] },
  { firm: 'Jamini Prints', goods: ['posters', 'cards', 'calendars'], hours: ['press hours', 'cutting hours'] },
  { firm: 'Kokilam Radios', goods: ['radios', 'clocks', 'speakers'], hours: ['wiring hours', 'testing hours'] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const d = drawModel(rng, { aim: 'max', n: 3, senses: ['<=', '<='], worth: [10, 90, 1], plan: [3, 30, 1], turns: [2, 2], den: 5 }, (s) => clean(s), 60);
  if (!d) return null;
  const [g, last] = [at(d.s.stages, 1), d.s.last];
  if (!g.turn) return null;
  const { col, row, ratios } = g.turn;
  const names = g.table.names;
  // One product is in the basis, one enters, and the third stays out: its contribution is the first gap.
  const out = names.findIndex((x, j) => x.startsWith('x') && j !== col && !g.table.basis.includes(j));
  if (col > 2 || out < 0 || last.table.basis.includes(out)) return null;
  const stay = 1 - row;
  const kept = at(g.table.basis, stay);
  if (kept > 2) return null;
  const [p, q, r] = [n0(at(g.table.worth, out).k), n0(at(g.index, col).k), n0(g.z.k)];
  const units = n0(at(ratios, row) ?? at(g.table.rhs, 0));
  const keep = n0(amount(last.table, at(names, kept)));
  const best = n0(last.z.k);
  const loss = -n0(at(last.index, out).k);
  if (![q, r, units, keep, loss].every((v) => Number.isInteger(v) && v > 0) || q < 2) return null;
  const table = stageTable(g);
  table.rows = table.rows.map((cells) => cells.map((v, c) => (cells[0] === 'Cj' && c === out + 1 ? 'p' : cells[0] === 'Cj − Zj' && c === col + 1 ? 'q' : cells[0] === 'Cj − Zj' && c === cells.length - 1 ? 'Z = r' : v)));
  const good = (j: number) => at(k.goods, j);
  const cb = g.table.basis.map((b) => at(g.table.worth, b).k);
  const zj = (j: number) => cb.map((c, i) => `${ft(c)} × ${inBrackets(at(at(g.table.rows, i), j))}`).join(' + ');
  const zOut = at(g.table.worth, out).k.sub(at(g.index, out).k);
  const zCol = at(g.table.worth, col).k.sub(at(g.index, col).k);
  const zLast = p + loss;
  return {
    prompt: {
      text: `${k.firm} makes ${good(0)} (x₁), ${good(1)} (x₂) and ${good(2)} (x₃). It wants the highest contribution. Its two scarce resources are ${k.hours[0]} (slack s₁) and ${k.hours[1]} (slack s₂). A trainee has left this simplex table with three gaps, p, q and r.\n\n(a) Find p, q and r, and say why this is not the last table. (3 marks)\n(b) Work out the next table, and show that it is the last one. State the best plan. (3 marks)\n(c) The sales team would like some ${good(out)} in the plan. What would each of them cost the firm? (1 mark)`,
      tables: [table],
    },
    conventions: [INDEX, 'Contributions are in rupees a unit.', RULE_MAX],
    checkpoints: [
      rupeeCheck('p', `p, the contribution of ${at(names, out)}`, p, 'Work out Zj of this column, and add the figure of the last row.'),
      rupeeCheck('q', `q, Cj − Zj of ${at(names, col)}`, q, 'Take Zj of this column off its Cj.'),
      rupeeCheck('r', 'r, the contribution of the plan in this table', r, 'Sum of Cb times quantity. The slack adds nothing.'),
      unitCheck('units', `Units of ${at(names, col)} in the best plan`, units, 'Divide each quantity by the figure of the entering column, and take the lowest ratio.'),
      rupeeCheck('best', 'Highest contribution', best, 'Old Z and the units that enter times q.', (o) => (o.r ?? 0) + (o.units ?? 0) * (o.q ?? 0)),
      plainCheck('loss', `Loss of contribution for each unit of ${at(names, out)} (₹)`, loss, 'Read Cj − Zj of this product in the last table.', (o) => zLast - (o.p ?? 0)),
    ],
    answer: [
      {
        text: `**(a) The three gaps**\nZj of ${at(names, out)}: ${zj(out)} = ${ft(zOut)}. So p = ${ft(zOut)} ${n0(at(g.index, out).k) < 0 ? '−' : '+'} ${ft(at(g.index, out).k).replace('−', '')} = **${inr(p)}**\nZj of ${at(names, col)}: ${zj(col)} = ${ft(zCol)}. So q = ${ft(at(g.table.worth, col).k)} − ${inBrackets(zCol)} = **${inr(q)}**\nr = ${cb.map((c, i) => `${ft(c)} × ${ft(at(g.table.rhs, i))}`).join(' + ')} = **${inr(r)}**\n\nq is positive, so each unit of ${at(names, col)} would still raise Z. The table is not the last one.`,
      },
      { text: `**(b) The next table**\n${turnWords(g)}\nThe leaving row is divided by the pivot ${ft(at(at(g.table.rows, row), col))}. ${at(at(g.table.rows, stay), col).numerator === 0 ? 'The other row has 0 in this column and stays as it is.' : `From the other row, ${ft(at(at(g.table.rows, stay), col))} times the new row is taken off.`}`, tables: [stageTable(last)] },
      {
        text: `No figure of Cj − Zj is positive, so this is the last table. The best plan is **${goodsText(units, good(col))} and ${goodsText(keep, good(kept))}**, with no ${good(out)}.\nZ = ${num(r)} + ${num(units)} × ${num(q)} = **${inr(best)}**. Both kinds of hours are used up.`,
      },
      { text: `**(c) The wish of the sales team**\nCj − Zj of ${at(names, out)} is −${num(loss)} in the last table. Each of the ${good(out)} brings ${inr(p)}, but takes hours that earn ${inr(zLast)} in the other goods. So each one costs the firm **${inr(loss)}** of contribution. This holds for a few units, as long as no other quantity falls below nil. The sales team should show what the firm gains from them in another way.` },
    ],
    guide: [
      step(1, `p = ${inr(p)} from Zj and the last row`),
      step(1, `q = ${inr(q)} from Cj and Zj`),
      step(1, `r = ${inr(r)}, and the positive q named as the sign that work remains`),
      step(1, `Lowest ratio of ${num(units)} found, and ${nameOf(g, at(g.table.basis, row))} chosen to leave`),
      step(1, 'New rows and a new last row without a positive figure'),
      step(1, `Best plan stated, with ${inr(best)}`),
      step(1, `Loss of ${inr(loss)} for each of the ${good(out)}, read from the last table`),
    ],
    watch: [
      'Cj − Zj is given, not Zj − Cj. A slip in the sign changes p.',
      'Ratios use the figures of the entering column, not those of the pivot row.',
      `Do not answer (c) with p. The ${good(out)} earn p, but they also take hours from other goods.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = readStage({ prompt: s.prompt });
  const cells = s.prompt.tables?.[0]?.rows ?? [];
  const out = at(cells, 0).indexOf('p') - 1;
  const col = at(cells, cells.length - 1).indexOf('q') - 1;
  const rows = t.rows.map((r) => r.map(n0));
  const rhs = t.rhs.map(n0);
  const cb = t.basis.map((b) => n0(b.cb.k));
  const zj = (j: number) => rows.reduce((z, r, i) => z + at(cb, i) * at(r, j), 0);
  const index = (j: number) => { const v = at(cells, cells.length - 1)[j + 1] ?? ''; const m = /^(−?)(\d+)(?:\/(\d+))?$/.exec(v.replace(/,/g, '')); return ((m?.[1] ? -1 : 1) * Number(m?.[2])) / Number(m?.[3] ?? 1); };
  const cj = t.names.map((_, j) => (j === out ? zj(out) + index(out) : n0(at(t.cj, j).k)));
  // Best plan and loss by trying all pairs of columns; the loss is the fall of Z when one unit is forced in.
  const solve = (r1: number, r2: number) => {
    let best = -Infinity;
    let units = 0;
    t.names.forEach((_, i) => t.names.forEach((_n, j) => {
      if (j <= i) return;
      const [a, b, c, d] = [at(at(rows, 0), i), at(at(rows, 0), j), at(at(rows, 1), i), at(at(rows, 1), j)];
      const det = a * d - b * c;
      if (Math.abs(det) < 1e-9) return;
      const [u, v] = [(r1 * d - b * r2) / det, (a * r2 - c * r1) / det];
      const z = u * at(cj, i) + v * at(cj, j);
      if (u > -1e-7 && v > -1e-7 && z > best + 1e-7) { best = z; units = i === col ? u : j === col ? v : 0; }
    }));
    return { best, units };
  };
  const one = solve(at(rhs, 0), at(rhs, 1));
  const bit = 0.001;
  const forced = solve(at(rhs, 0) - bit * at(at(rows, 0), out), at(rhs, 1) - bit * at(at(rows, 1), out)).best + bit * at(cj, out);
  return agrees(s, { p: round(at(cj, out)), q: round(at(cj, col) - zj(col)), r: round(rhs.reduce((z, v, i) => z + v * at(cb, i), 0)), units: round(one.units), best: round(one.best), loss: Math.round((one.best - forced) / bit) });
}

export const gapsUnit = unitsFor('N02')(2, 'A table with gaps, carried on', 'Three missing figures, the next and last table, and the price of a wish', { build: drawUntil(build, 1500), verify });
