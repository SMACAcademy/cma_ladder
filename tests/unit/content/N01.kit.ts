/** Helpers of the tests of N01 to N03: a second way to the best plan, through every corner of a programme in any number of variables. */
export interface Row {
  takes: number[];
  sense: '<=' | '>=' | '=';
  rhs: number;
}
const SIGNS: Record<string, Row['sense']> = { '≤': '<=', '≥': '>=', '=': '=' };

function solve(rows: { takes: number[]; rhs: number }[]): number[] | null {
  const m = rows.map((r) => [...r.takes, r.rhs]);
  const n = m.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c; r < n; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    if (Math.abs(m[p]![c]!) < 1e-9) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let r = 0; r < n; r++) if (r !== c) { const f = m[r]![c]! / m[c]![c]!; m[r] = m[r]!.map((v, k) => v - f * m[c]![k]!); }
  }
  return m.map((r, i) => r[n]! / r[i]!);
}
const choose = <T>(xs: T[], k: number): T[][] => (k === 0 ? [[]] : xs.flatMap((x, i) => choose(xs.slice(i + 1), k - 1).map((r) => [x, ...r])));
export const uses = (takes: number[], x: number[]) => takes.reduce((s, t, i) => s + t * x[i]!, 0);
export const keepsAll = (rows: Row[], x: number[]) =>
  x.every((v) => v >= -1e-7) && rows.every((r) => { const gap = uses(r.takes, x) - r.rhs; return r.sense === '<=' ? gap <= 1e-6 : r.sense === '>=' ? gap >= -1e-6 : Math.abs(gap) <= 1e-6; });

/** All corners: each choice of n lines among the limits and the axes that meets in a feasible point. */
export function cornersOf(rows: Row[]): number[][] {
  const n = rows[0]!.takes.length;
  const axes: Row[] = Array.from({ length: n }, (_, i) => ({ takes: Array.from({ length: n }, (_v, j) => (i === j ? 1 : 0)), sense: '>=', rhs: 0 }));
  const out: number[][] = [];
  for (const pick of choose([...rows, ...axes], n)) {
    const x = solve(pick);
    if (x && keepsAll(rows, x) && !out.some((p) => p.every((v, i) => Math.abs(v - x[i]!) < 1e-6))) out.push(x);
  }
  return out;
}
export function bestOf(rows: Row[], worth: number[], aim: 'max' | 'min'): { value: number; at: number[][] } {
  const points = cornersOf(rows);
  const values = points.map((p) => uses(worth, p));
  const value = points.length === 0 ? NaN : aim === 'max' ? Math.max(...values) : Math.min(...values);
  return { value, at: points.filter((_, i) => Math.abs(values[i]! - value) < 1e-6) };
}
/** With a fence round the region: does the best value grow with the fence? */
export const grows = (rows: Row[], worth: number[], aim: 'max' | 'min'): boolean => {
  const fence = (size: number) => bestOf([...rows, { takes: worth.map(() => 1), sense: '<=', rhs: size }], worth, aim).value;
  return Math.abs(fence(2e4) - fence(1e4)) > 1;
};

/** '−4x₁ + x₂' or '3x − 2y' as figures. */
export function figuresOf(text: string, names: readonly string[]): number[] {
  const t = text.replace(/[,\s]/g, '').replace(/−/g, '-');
  return names.map((name) => {
    const m = new RegExp(`(^|[+-])([\\d./]*)${name}(?![₁₂₃₄\\w])`).exec(t);
    if (!m) return 0;
    const [p, q] = (m[2] || '1').split('/').map(Number);
    return (m[1] === '-' ? -1 : 1) * (p! / (q ?? 1));
  });
}
/** Every line of a text that is a limit in these names. */
export function rowsIn(text: string, names: readonly string[] = ['x', 'y']): Row[] {
  return text.split('\n').flatMap((line) => {
    const m = /^((?:[−\d,./ +]|[a-z][₁₂₃₄]?)+?) ([≤≥=]) (−?[\d,./]+)(?: \(.*\))?$/.exec(line.trim());
    if (!m || m[1]!.includes(', ') || !names.some((n) => m[1]!.includes(n))) return [];
    const [p, q] = m[3]!.replace(/,/g, '').replace('−', '-').split('/').map(Number);
    return [{ takes: figuresOf(m[1]!, names), sense: SIGNS[m[2]!]!, rhs: p! / (q ?? 1) }];
  });
}
/** 'Maximise Z = 3x + 2y' as an aim and figures. */
export function aimIn(text: string, names: readonly string[] = ['x', 'y']): { aim: 'max' | 'min'; worth: number[] } {
  const m = /(Maximise|Minimise)\*{0,2} [A-Z] = ([^\n,]+(?:,\d{3}[^\n,]*)*)/.exec(text)!;
  return { aim: m[1] === 'Maximise' ? 'max' : 'min', worth: figuresOf(m[2]!, names) };
}

/** Faults of a drawing, reckoned at 7 px a letter: words that overlap, lines through words, and words cut off at the edge. */
export function clashes(svg: string): string[] {
  const attr = (s: string, k: string) => new RegExp(` ${k}="([^"]*)"`).exec(s)?.[1] ?? '';
  const [, , W, H] = attr(svg, 'viewBox').split(' ').map(Number) as [number, number, number, number];
  const words = [...svg.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)].map(([, a, s]) => {
    const [x, y, w] = [Number(attr(a!, 'x')), Number(attr(a!, 'y')), s!.length * 7];
    const left = attr(a!, 'text-anchor') === 'middle' ? x - w / 2 : attr(a!, 'text-anchor') === 'end' ? x - w : x;
    return { s: s!, l: left, r: left + w, t: y - 10, b: y + 3 };
  });
  const out = words.filter((w) => w.l < 0 || w.r > W || w.t < 0 || w.b > H).map((w) => `cut off: ${w.s}`);
  words.forEach((v, i) => words.slice(i + 1).forEach((w) => { if (v.l < w.r && w.l < v.r && v.t < w.b && w.t < v.b) out.push(`overlap: ${v.s} / ${w.s}`); }));
  for (const [, a] of svg.matchAll(/<line([^>]*)\/>/g)) {
    if (Number(attr(a!, 'stroke-opacity') || 1) < 0.5) continue;
    const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(attr(a!, k))) as [number, number, number, number];
    for (const w of words) for (let k = 0; k <= 400; k++) {
      const [x, y] = [x1 + ((x2 - x1) * k) / 400, y1 + ((y2 - y1) * k) / 400];
      if (x > w.l - 2 && x < w.r + 2 && y > w.t - 2 && y < w.b + 2) { out.push(`crossed: ${w.s}`); break; }
    }
  }
  return out;
}

/** A factor 1 before an unknown ('1y', '1(…)') or a count of one with a plural ('1 hours'), in any text of a question or a sheet. */
export const printedOnes = (x: unknown): string[] => {
  const found: string[] = [];
  const NAMES = 'hours|units|points|pieces|steps|plans|limits|bags|kg of';
  const SLIP = new RegExp(`(?<![\\d,./])1[xypq](?!\\d)|(?<![\\d,./])1[xsy][₁₂₃]|(?<![\\d,.])1\\((?!\\))|(?<![\\d,.])1 (${NAMES})\\b`);
  JSON.stringify(x, (_, v: unknown) => { if (typeof v === 'string' && SLIP.test(v)) found.push(v); return v; });
  return found;
};
