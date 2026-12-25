/** N02.d4: a last table with a nil outside the basis. The other best plan, a mixture that suits a buyer, and a choice by what the table leaves out. */
import type { DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { enter, freeColumns } from '@/engine/operations/programme';
import { agrees, inr, num, step, unitsFor } from './kit';
import { INDEX, amount, at, drawTied, drawUntil, ft, goodsText, grab, inBrackets, n0, nameOf, plainCheck, readStage, round, stageTable, unitCheck } from './N02.kit';

const CASES = [
  { firm: 'Phulkari House', goods: ['shawls', 'cushions', 'quilts'], extra: 'hours of night work', why: 'Night work tires the staff and costs goodwill' },
  { firm: 'Lakshadip Shells', goods: ['lamps', 'boxes', 'frames'], extra: 'litres of fresh water', why: 'Fresh water is short on the island' },
  { firm: 'Panchavati Papers', goods: ['ledgers', 'albums', 'folders'], extra: 'grams of glue fumes', why: 'The fumes trouble the workers' },
  { firm: 'Tarulata Cane', goods: ['chairs', 'trunks', 'screens'], extra: 'stems of wild cane', why: 'Wild cane grows slowly, and the forest office watches the cutting' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(CASES);
  const d = drawTied(rng, (s) => {
    const [col] = freeColumns(s.last);
    if (s.ending !== 'best' || col === undefined || col > 2 || s.last.table.basis.some((b) => b > 2) || !s.last.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1)) return false;
    const o = enter(s.last, col);
    return o !== null && !o.tieOut && o.table.rhs.every((v) => v.numerator > 0 && v.denominator === 1) && s.last.table.rows.every((r) => at(r, col).numerator !== 0);
  });
  if (!d) return null;
  const g = d.s.last;
  const col = freeColumns(g)[0] as number;
  const next = enter(g, col);
  if (!next) return null;
  const e = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
  const gone = g.table.basis.findIndex((b) => !next.table.basis.includes(b));
  const stay = 1 - gone;
  const [out, kept] = [at(g.table.basis, gone), at(g.table.basis, stay)];
  const f = [0, 1].map((i) => at(at(g.table.rows, i), col));
  const units = n0(amount(next.table, nameOf(g, col)));
  const den = Math.max(at(f, 0).denominator, at(f, 1).denominator);
  const K = den * rng.int(1, 6);
  if (units < 4 || K < 2 || K >= units || !Number.isInteger(n0(at(f, 0)) * K) || !Number.isInteger(n0(at(f, 1)) * K)) return null;
  const q = (i: number, x: number) => n0(at(g.table.rhs, i)) - n0(at(f, i)) * x;
  const plan = (x: number) => [0, 1, 2].map((j) => (j === col ? x : j === out ? q(gone, x) : q(stay, x)));
  const [now, mix, then] = [plan(0), plan(K), plan(units)];
  if ([...now, ...mix, ...then].some((v) => v === 1) || mix.some((v) => v < 1)) return null;
  const water = (p: number[]) => p.reduce((s, v, j) => s + v * at(e, j), 0);
  const [uNow, uThen] = [water(now), water(then)];
  if (Math.abs(uNow - uThen) < 0.1 * Math.max(uNow, uThen)) return null;
  const best = uNow < uThen ? now : then;
  const x = (j: number) => nameOf(g, j);
  const list = (p: number[]) => { const t = p.flatMap((v, j) => (v === 0 ? [] : [goodsText(v, at(k.goods, j))])); return `${t.slice(0, -1).join(', ')} and ${at(t, t.length - 1)}`; };
  const sum = (p: number[]) => p.flatMap((v, j) => (v === 0 ? [] : [`${at(e, j)} × ${num(v)}`])).join(' + ');
  const z = n0(g.z.k);
  const change = (i: number) => `${ft(at(g.table.rhs, i))} − ${inBrackets(at(f, i))} × `;
  return {
    prompt: {
      text: `${k.firm} makes ${k.goods[0]} (x₁), ${k.goods[1]} (x₂) and ${k.goods[2]} (x₃) and wants the highest contribution. This is the last table for one week. One piece also takes some ${k.extra}: ${e[0]} for x₁, ${e[1]} for x₂ and ${e[2]} for x₃. The table does not know this.\n\n(a) Which sign shows that another plan is as good? Find this plan. (3 marks)\n(b) A buyer asks for exactly ${K} ${at(k.goods, col)} and takes all other goods as they come. Which plan serves the buyer at no loss? (2 marks)\n(c) Without this buyer, which of the two basic plans should the firm choose, and why? (2 marks)`,
      tables: [stageTable(g)],
    },
    conventions: [INDEX, 'Contributions are in rupees a piece. s₁ and s₂ are the slacks of two kinds of hours.'],
    checkpoints: [
      unitCheck('units', `${x(col)} in the other best plan`, units, 'Divide each quantity by the figure of this column, where it is above nil. The lowest ratio counts.'),
      unitCheck('kept', `${x(kept)} in the other best plan`, at(then, kept), 'Its row says how it moves with each unit that enters.', (o) => n0(at(g.table.rhs, stay)) - n0(at(f, stay)) * (o.units ?? 0)),
      unitCheck('mix', `${x(out)} in the plan for the buyer`, at(mix, out), `Read its row: the quantity less its figure times the units asked for.`),
      plainCheck('now', `The plan of the table: ${k.extra}`, uNow, 'Pieces times the figure for one piece.'),
      plainCheck('then', `The other best plan: ${k.extra}`, uThen, 'Pieces times the figure for one piece.', (o) => at(e, col) * (o.units ?? 0) + at(e, kept) * (o.kept ?? 0)),
      plainCheck('saved', 'Saved by the better choice', Math.abs(uNow - uThen), 'Compare the two plans.', (o) => Math.abs((o.now ?? 0) - (o.then ?? 0))),
    ],
    answer: [
      {
        text: `**(a) The other best plan**\n${x(col)} is outside the basis, and its Cj − Zj is 0. It can enter without a change of Z.\nRatios: ${[0, 1].map((i) => (at(f, i).numerator > 0 ? `${ft(at(g.table.rhs, i))} ÷ ${ft(at(f, i))} = ${ft(at(g.table.rhs, i).div(at(f, i)))} in the row of ${x(at(g.table.basis, i))}` : `none in the row of ${x(at(g.table.basis, i))}, as its figure is below nil`)).join('; ')}. So **${num(units)}** units of ${x(col)} enter, and ${x(out)} leaves.\n${x(kept)} = ${change(stay)}${num(units)} = **${num(at(then, kept))}**`,
        tables: [stageTable(next, { caption: 'Table of the other best plan' })],
      },
      { text: `The first plan is ${list(now)}. The other is ${list(then)}. Both earn ${inr(z)}.` },
      {
        text: `**(b) The plan for the buyer**\nLet ${K} units of ${x(col)} enter, and not all ${num(units)}:\n${x(out)} = ${change(gone)}${K} = **${num(at(mix, out))}**\n${x(kept)} = ${change(stay)}${K} = ${num(at(mix, kept))}\nThe plan is ${list(mix)}. It is a mixture of the two basic plans and earns ${inr(z)} as well: ${mix.map((v, j) => `${ft(at(g.table.worth, j).k)} × ${num(v)}`).join(' + ')} = ${num(z)}.`,
      },
      {
        text: `**(c) The choice**\nPlan of the table: ${sum(now)} = **${num(uNow)}** ${k.extra}\nOther plan: ${sum(then)} = **${num(uThen)}** ${k.extra}\n\n**Advice:** make ${list(best)}. The contribution is the same, and the firm saves **${num(Math.abs(uNow - uThen))}** ${k.extra} a week. ${k.why}. The model cannot see this, so the planner must say it. If this figure mattered more, it could enter the next model as a limit of its own.`,
      },
    ],
    guide: [
      step(1, `Nil under ${x(col)}, outside the basis, named as the sign`),
      step(1, `Lowest ratio of ${num(units)} found, and ${x(out)} lets go`),
      step(1, `Other plan stated: ${list(then)}`),
      step(1, `${K} units of ${x(col)} put into both rows`),
      step(1, `Plan for the buyer: ${list(mix)}, with the same Z`),
      step(1, `Figures of ${num(uNow)} and ${num(uThen)} for the two plans`),
      step(1, 'Clear advice, with the reason that lies outside the model'),
    ],
    watch: [
      'Basic variables have a nil in the last row too. Only a nil outside the basis shows a second plan.',
      'A figure below nil in the entering column gives no ratio. That quantity rises.',
      'The buyer needs no new solution. Any part of the way from one plan to the other is a best plan.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = readStage({ prompt: s.prompt });
  const rows = t.rows.map((r) => r.map(n0));
  const rhs = t.rhs.map(n0);
  const cb = t.basis.map((b) => n0(b.cb.k));
  const col = t.names.findIndex((x, j) => !t.basis.some((b) => b.name === x) && Math.abs(n0(at(t.cj, j).k) - rows.reduce((z, r, i) => z + at(cb, i) * at(r, j), 0)) < 1e-9);
  const e = (/: (\d+) for x₁, (\d+) for x₂ and (\d+) for x₃/.exec(s.prompt.text) ?? []).slice(1).map(Number);
  const K = grab(s, /exactly (\d+) /);
  let units = 0;
  while (rows.every((r, i) => at(rhs, i) - at(r, col) * (units + 1) > -1e-7)) units += 1;
  const at1 = (i: number, v: number) => round(at(rhs, i) - at(at(rows, i), col) * v);
  const gone = at1(0, units) === 0 ? 0 : 1;
  const water = (v: number) => round([0, 1].reduce((u, i) => u + at1(i, v) * at(e, Number('₁₂₃'.indexOf(at(t.basis, i).name.slice(1)))), 0) + v * at(e, col));
  return agrees(s, { units, kept: at1(1 - gone, units), mix: at1(gone, K), now: water(0), then: water(units), saved: Math.abs(water(0) - water(units)) });
}

export const choiceUnit = unitsFor('N02')(4, 'Two best plans and a buyer', 'The other best plan from a nil in the last row, a mixture for a buyer, and a choice by a factor outside the table', { build: drawUntil(build, 200), verify });
