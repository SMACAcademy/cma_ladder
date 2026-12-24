/**
 * T13 shared pieces: simplex tables printed with fractions ('−2/3') and read back, programmes in x₁, x₂, x₃,
 * and draws that start from the last table, so that plans and shadow prices are whole figures.
 */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { Fraction } from '@/engine/math/fraction';
import { bigIndex, bigTotal, type BigTable, type Need, type Weight } from '@/engine/operations/bigm';
import { frac, indexRow, solve, total, type Programme, type Tableau } from '@/engine/operations/simplex';
import type { Rng } from '../rng';
import { count, readNumber } from '../C/costing.shared';
import { at, SIGN, sumText } from './T12.shared';

export { again, at, twoMarks } from './T12.shared';

const SUB = ['₁', '₂', '₃', '₄'];
export const X = [0, 1, 2, 3].map((i) => `x${at(SUB, i)}`);
export const S = [0, 1, 2, 3].map((i) => `s${at(SUB, i)}`);
export const Y = [0, 1, 2, 3].map((i) => `y${at(SUB, i)}`);

/** '−2/3', '1,240' */
export const ft = (f: Fraction): string => `${f.numerator < 0 ? '−' : ''}${count(Math.abs(f.numerator))}${f.denominator === 1 ? '' : `/${count(f.denominator)}`}`;
export function readF(s: string | undefined): Fraction {
  const m = /^(−?)([\d,]+)(?:\/([\d,]+))?$/.exec((s ?? '').replace(/₹ /, ''));
  if (!m) return frac(0);
  return new Fraction((m[1] ? -1 : 1) * readNumber(m[2]), m[3] ? readNumber(m[3]) : 1);
}
export const sizeOf = (t: Tableau) => ({ n: t.worth.length - t.rows.length, m: t.rows.length });
export const namesOf = (t: Tableau): string[] => [...X.slice(0, sizeOf(t).n), ...S.slice(0, sizeOf(t).m)];

/** A simplex table as it is printed. The index row can be left out for a question that asks for it. */
export function tableauTable(t: Tableau, { index = true, caption }: { index?: boolean; caption?: string } = {}): Table {
  const names = namesOf(t);
  const rows = t.rows.map((r, i) => [at(names, at(t.basis, i)), ft(at(t.worth, at(t.basis, i))), ...r.map(ft), ft(at(t.rhs, i))]);
  if (index) rows.push(['Zj − Cj', '—', ...indexRow(t).map(ft), ft(total(t))]);
  return table(['Basis', 'Cb', ...names, 'Quantity'], rows, caption);
}
/** The printed table read back; the worth of each column comes from the text line 'Cj: …'. */
export function readTableau(q: Pick<McqQuestion, 'prompt'>): Tableau {
  const t = q.prompt.tables?.[0] as Table;
  const names = t.head.slice(2, -1);
  const rows = t.rows.filter((r) => r[0] !== 'Zj − Cj');
  const cj = /Cj: (.*)/.exec(q.prompt.text)?.[1] ?? '';
  return {
    worth: names.map((n) => frac(readNumber(new RegExp(`${n} ₹ (\\d+)`).exec(cj)?.[1] ?? '0'))),
    basis: rows.map((r) => names.indexOf(r[0] as string)),
    rows: rows.map((r) => r.slice(2, -1).map(readF)),
    rhs: rows.map((r) => readF(r[r.length - 1])),
  };
}
/** 'Cj: x₁ ₹ 40, x₂ ₹ 30; nil for each slack' */
export const cjText = (t: Tableau): string => `Cj: ${X.slice(0, sizeOf(t).n).map((x, j) => `${x} ₹ ${ft(at(t.worth, j))}`).join(', ')}; nil for each slack.`;

export const objective = (aim: string, z: string, ks: readonly number[], names: readonly string[]) => `${aim} ${z} = ${sumText(ks, names)}`;
export const lineText = (takes: readonly number[], names: readonly string[], sense: '<=' | '>=' | '=', rhs: number) => `${sumText(takes, names)} ${SIGN[sense]} ${count(rhs)}`;
export function programmeText(p: Programme, names?: readonly string[]): string {
  const xs = X.slice(0, p.worth.length);
  return `${objective('Maximise', 'Z', p.worth, xs)}\nsubject to\n${p.limits.map((l, i) => `${lineText(l.takes, xs, '<=', l.rhs)}${names ? ` (${names[i]})` : ''}`).join('\n')}\n${xs.join(', ')} ≥ 0`;
}
/** The figures before each of these names in an expression. */
export const factorsIn = (s: string, names: readonly string[]): number[] =>
  names.map((n) => {
    const m = new RegExp(`(?:^|([+−]) |(−))([\\d,]*)${n}`).exec(s);
    return m ? (m[1] === '−' || m[2] === '−' ? -1 : 1) * (m[3] ? readNumber(m[3]) : 1) : 0;
  });
export function readProgramme(text: string): Programme & { senses: string[] } {
  const n = (/^(x₁.*) ≥ 0$/m.exec(text)?.[1] ?? '').split(', ').length;
  const xs = X.slice(0, n);
  const lines = text.split('\n');
  const limits = lines.slice(lines.indexOf('subject to') + 1).flatMap((l) => {
    const m = /^(.*x[₁₂₃].*) (≤|≥|=) ([\d,]+)(?: \(.*\))?$/.exec(l);
    return m && !/, /.test(m[1] as string) ? [{ takes: factorsIn(m[1] as string, xs), rhs: readNumber(m[3]), sense: m[2] as string }] : [];
  });
  return { worth: factorsIn(/[ZW] = (.*)/.exec(text)?.[1] ?? '', xs), limits, senses: limits.map((l) => l.sense) };
}

export interface Drawn {
  p: Programme;
  tables: Tableau[];
  last: Tableau;
}
interface Ranges {
  /** Steps of the quantities of the two products in the best plan. */
  plan?: [number, number, number];
  /** Shadow prices of the two limits that bind. */
  price?: [number, number, number];
  turns?: number;
  /** Highest denominator anywhere in the tables. */
  den?: number;
  /** A third product that is left out earns this much less than its hours are worth; nil gives equal plans. */
  gap?: [number, number];
}
/**
 * n products and m limits, drawn from the last table: two products are made, two limits bind. A third product
 * would earn less than its hours are worth, and a third limit has some hours left.
 */
export function drawProgramme(rng: Rng, n: 2 | 3, m: 2 | 3, { plan = [5, 60, 5], price = [2, 12, 1], turns = 2, den = 6, gap = [2, 9] }: Ranges = {}): Drawn | null {
  for (let i = 0; i < 300; i++) {
    const a = Array.from({ length: 3 }, () => [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)]);
    const x = [rng.step(...plan), rng.step(...plan), 0];
    const u = [rng.step(...price), rng.step(...price), 0];
    const [l, k] = [at(a, 0), at(a, 1)];
    if (at(l, 0) * at(k, 1) === at(l, 1) * at(k, 0)) continue;
    const spare = [0, 0, 5 * rng.int(1, 6)];
    const worth = [0, 1, 2].map((j) => at(l, j) * at(u, 0) + at(k, j) * at(u, 1) - (j === 2 ? rng.int(...gap) : 0));
    if (worth.some((c) => c < 5)) continue;
    const cols = rng.shuffle(n === 3 ? [0, 1, 2] : [0, 1]);
    const lines = rng.shuffle(m === 3 ? [0, 1, 2] : [0, 1]);
    const p: Programme = {
      worth: cols.map((j) => at(worth, j)),
      limits: lines.map((r) => ({ takes: cols.map((j) => at(at(a, r), j)), rhs: at(at(a, r), 0) * at(x, 0) + at(at(a, r), 1) * at(x, 1) + at(spare, r) })),
    };
    const s = solve(p);
    if (s.tie || s.outcome !== 'best' || s.tables.length !== turns + 1) continue;
    const small = s.tables.every((t) => [...t.rows.flat(), ...t.rhs, ...indexRow(t)].every((f) => f.denominator <= den));
    if (small) return { p, tables: s.tables, last: at(s.tables, s.tables.length - 1) };
  }
  return null;
}
export const HOURS = [
  ['cutting hours', 'sewing hours', 'packing hours'],
  ['mixing hours', 'baking hours', 'cooling hours'],
  ['casting hours', 'machine hours', 'polishing hours'],
  ['sawing hours', 'joining hours', 'painting hours'],
  ['weaving hours', 'dyeing hours', 'folding hours'],
] as const;

// ---------------------------------------------------------------- the big M method

/** '−4M + 16', '−5M/3 + 20/3', '−M', '0' */
export function weightText({ m, k }: Weight): string {
  if (m.numerator === 0) return ft(k);
  const n = Math.abs(m.numerator);
  const big = `${m.numerator < 0 ? '−' : ''}${n === 1 ? '' : count(n)}M${m.denominator === 1 ? '' : `/${count(m.denominator)}`}`;
  return k.numerator === 0 ? big : `${big} ${k.numerator < 0 ? '−' : '+'} ${ft(k).replace('−', '')}`;
}
export function bigTableau(t: BigTable, caption?: string): Table {
  return table(['Basis', 'Cb', ...t.names, 'Quantity'], [
    ...t.rows.map((r, i) => [at(t.names, at(t.basis, i)), weightText(at(t.worth, at(t.basis, i))), ...r.map(ft), ft(at(t.rhs, i))]),
    ['Zj − Cj', '—', ...bigIndex(t).map(weightText), weightText(bigTotal(t))],
  ], caption);
}
/** 'Maximise Z = −12x₁ − 16x₂ − MA₁ − MA₂' */
export const penaltyText = (cost: readonly number[], needs: readonly Need[]): string =>
  `Maximise Z = ${sumText(cost.map((c) => -c), X)}${needs.map((n, i) => (n.sense === '<=' ? '' : ` − MA${at(SUB, i)}`)).join('')}`;
export const needText = (n: Need): string => lineText(n.takes, X, n.sense, n.rhs);
/** '2x₁ + x₂ − s₁ + A₁ = 80' */
export const equationText = (n: Need, i: number): string =>
  lineText(n.takes, X, '=', n.rhs).replace(' =', `${n.sense === '=' ? '' : ` ${n.sense === '<=' ? '+' : '−'} s${at(SUB, i)}`}${n.sense === '<=' ? '' : ` + A${at(SUB, i)}`} =`);
/** The limits of a printed least cost problem, read back. */
export function readNeeds(text: string): { cost: number[]; needs: Need[] } {
  const p = readProgramme(text.replace('Minimise C', 'Minimise W'));
  return { cost: [...p.worth], needs: p.limits.map((l, i) => ({ ...l, sense: p.senses[i] === '≤' ? '<=' : p.senses[i] === '≥' ? '>=' : '=' })) };
}
