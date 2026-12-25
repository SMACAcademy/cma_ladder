import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N07';
import { answerOf, build, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace('−', '-').replace(/[₹%,\s]/g, ''));
const say = (v: number) => (v < 0 ? `−${-v}` : String(v));
const grid = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r[0]!);
const cols = (q: McqQuestion) => q.prompt.tables![0]!.head.slice(1);
const turn = (m: number[][]) => m[0]!.map((_, c) => m.map((r) => r[c]!));
/** Names of the two firms, from the caption that says whose gains the table shows. */
const firms = (q: McqQuestion) => /Gain of (.+?) \(rows\) from (.+?) \(columns\)/.exec(q.prompt.tables![0]!.caption!)!.slice(1) as [string, string];
/** Best replies: a pair is stable if the row is a best reply to the column and the column to the row. */
const stable = (m: number[][]) => {
  const down = turn(m);
  return m.flatMap((r, i) => r.flatMap((v, j) => (down[j]!.filter((x) => x > v).length === 0 && r.filter((x) => x < v).length === 0 ? [[i, j, v] as const] : [])));
};
/** Sorting shows the worst case of a line at once. */
const worst = (xs: number[]) => [...xs].sort((a, b) => a - b)[0]!;
/** The line that some other line, or the average of two, matches or beats. High figures are wanted. */
const beaten = (lines: number[][], averages: boolean) => lines.flatMap((x, i) => {
  const rest = lines.filter((_, k) => k !== i);
  const rivals = averages ? rest.flatMap((a, s) => rest.slice(s + 1).map((b) => a.map((v, k) => (v + b[k]!) / 2))) : rest;
  return rivals.some((y) => Math.min(...y.map((v, k) => v - x[k]!)) >= 0) ? [i] : [];
});
const only = (xs: number[]) => { expect(xs).toHaveLength(1); return xs[0]!; };

describe('N07 games with a saddle point: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N07.read-a-cell': (q) => {
        const [A, B] = firms(q);
        const [, r, c] = /takes \*\*(.+?)\*\* and .+? takes \*\*(.+?)\*\*/.exec(q.prompt.text)!;
        const v = grid(q)[rows(q).indexOf(r!)]![cols(q).indexOf(c!)]!;
        return `${A} ${v < 0 ? 'loses' : 'gains'} ${Math.abs(v)}, ${B} ${v < 0 ? 'gains' : 'loses'} ${Math.abs(v)}`;
      },
      'N07.table-of-the-other-player': (q) => {
        const theirs = turn(grid(q)).map((r) => r.map((v) => -v));
        const [, row, col] = /the row \*\*(.+?)\*\* and the column \*\*(.+?)\*\*/.exec(q.prompt.text)!;
        return say(theirs[cols(q).indexOf(row!)]![rows(q).indexOf(col!)]!);
      },
      'N07.maximin-choice': (q) => { const lows = grid(q).map(worst); return rows(q)[only(lows.flatMap((v, i) => (lows.every((x) => x <= v) ? [i] : [])))]!; },
      'N07.minimax-choice': (q) => { const theirs = turn(grid(q)).map((r) => worst(r.map((v) => -v))); return cols(q)[only(theirs.flatMap((v, i) => (theirs.every((x) => x <= v) ? [i] : [])))]!; },
      'N07.limits-of-the-value': (q) => {
        const m = grid(q);
        expect(stable(m)).toEqual([]);
        return `Between ${say(m.map(worst).sort((a, b) => b - a)[0]!)} and ${say(-turn(m).map((r) => worst(r.map((v) => -v))).sort((a, b) => b - a)[0]!)}`;
      },
      'N07.choice-of-the-side-that-pays': (q) => { const theirs = grid(q).map((r) => worst(r.map((v) => -v))); return rows(q)[only(theirs.flatMap((v, i) => (theirs.every((x) => x <= v) ? [i] : [])))]!; },
      'N07.value-of-the-game': (q) => say(stable(grid(q)).map((s) => s[2])[only(stable(grid(q)).map((_, i) => i))]!),
      'N07.pair-at-the-saddle-point': (q) => { const s = stable(grid(q)); expect(s).toHaveLength(1); return `${rows(q)[s[0]![0]]} against ${cols(q)[s[0]![1]]}`; },
      'N07.is-the-game-fair': (q) => {
        const s = stable(grid(q));
        if (s.length === 0) return 'It has no saddle point';
        const v = s[0]![2];
        return v === 0 ? 'It has a saddle point and is fair' : `It has a saddle point and favours ${firms(q)[v > 0 ? 0 : 1]}`;
      },
      'N07.unknown-pay-offs': (q) => {
        const cells = q.prompt.tables![0]!.rows.map((r) => r.slice(1));
        const [, r, c, v] = /\n\n(.+?) against (.+?), with (−?\d+), is/.exec(q.prompt.text)!;
        const [i, j, value] = [rows(q).indexOf(r!), cols(q).indexOf(c!), num(v!)];
        const fits = (p: number, z: number) => stable(cells.map((x) => x.map((s) => (s === 'p' ? p : s === 'q' ? z : num(s))))).some((s) => s[0] === i && s[1] === j);
        // Every p and q from far below to far above: the ones that fit are those the answer names.
        const range = Array.from({ length: 41 }, (_, k) => value - 20 + k);
        const pOk = range.filter((p) => range.some((z) => fits(p, z)));
        const qOk = range.filter((z) => range.some((p) => fits(p, z)));
        for (const p of pOk) for (const z of qOk) expect(fits(p, z)).toBe(true);
        const words = (xs: number[]) => { expect(xs.includes(value)).toBe(true); expect(xs).toHaveLength(21); return `${say(value)} or ${xs.includes(value + 1) ? 'more' : 'less'}`; };
        return `p is ${words(pOk)}, and q is ${words(qOk)}`;
      },
      'N07.row-to-strike-out': (q) => rows(q)[only(beaten(grid(q), false))]!,
      'N07.column-to-strike-out': (q) => cols(q)[only(beaten(turn(grid(q)).map((r) => r.map((v) => -v)), false))]!,
      'N07.size-after-dominance': (q) => {
        // All beaten rows at once, then all beaten columns at once, until nothing moves.
        let m = grid(q);
        for (let before = ''; before !== JSON.stringify(m);) {
          before = JSON.stringify(m);
          const out = beaten(m, false);
          m = m.filter((_, i) => !out.includes(i));
          const gone = beaten(turn(m).map((r) => r.map((v) => -v)), false);
          m = m.map((r) => r.filter((_, k) => !gone.includes(k)));
        }
        const [a, b] = [m.length, m[0]!.length];
        return `${a} ${a === 1 ? 'row' : 'rows'} and ${b} ${b === 1 ? 'column' : 'columns'}`;
      },
      'N07.beaten-by-an-average': (q) => {
        const byRow = q.prompt.text.includes(`one choice of **${firms(q)[0]}**`);
        const lines = byRow ? grid(q) : turn(grid(q)).map((r) => r.map((v) => -v));
        expect(beaten(lines, false)).toEqual([]);
        return (byRow ? rows(q) : cols(q))[only(beaten(lines, true))]!;
      },
      'N07.profit-for-one-pair': (q) => {
        const [, own, his] = /for \*\*(.+?)\*\* against \*\*(.+?)\*\*/.exec(q.prompt.text)!;
        const row = grid(q)[rows(q).indexOf(own!)]!;
        const units = (n(/market of ([\d,]+)/.exec(q.prompt.text)![1]) * row[cols(q).indexOf(his!)]!) / 100;
        const [price, cost] = rs(q) as [number, number];
        return units * price - units * cost - row[3]!;
      },
      'N07.cautious-campaign': (q) => {
        const [price, cost] = rs(q) as [number, number];
        const market = n(/market of ([\d,]+)/.exec(q.prompt.text)![1]);
        const lows = grid(q).map((r) => worst(r.slice(0, 3).map((s) => (market * s * (price - cost)) / 100 - r[3]!)));
        return rows(q)[only(lows.flatMap((v, i) => (lows.every((x) => x <= v) ? [i] : [])))]!;
      },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('every pay-off table says whose gains or payments it shows', () => {
    for (const t of templates) {
      const q = build<McqQuestion>(templates, t.id, 3);
      const first = q.prompt.tables?.[0];
      if (!first || t.id === 'N07.match-terms') continue;
      expect(first.caption, t.id).toMatch(/^(Gain of|Extra cost to|Price paid by|Amount paid by|Market share of)/);
    }
  });

  it('limits of the value: the question asks for those of the best fixed choices, as wider ones hold too', () => {
    for (const q of many('N07.limits-of-the-value')) expect(q.prompt.text).toContain('follow from these two choices');
  });

  it('a note on a wrong kind of game speaks of that kind and not of the case', () => {
    for (const q of many('N07.kind-of-game')) expect(JSON.stringify(q)).not.toMatch(/"Here (there are|more than|only one)/);
  });

  it('answers do not favour one row, one column or one verdict', () => {
    for (const [id, names] of [['N07.maximin-choice', rows], ['N07.minimax-choice', cols], ['N07.choice-of-the-side-that-pays', rows], ['N07.row-to-strike-out', rows], ['N07.column-to-strike-out', cols]] as const) {
      const places = many(id).map((q) => names(q).indexOf(answerOf(q)));
      for (const p of [0, 1, 2, 3]) expect(places.filter((x) => x === p).length, `${id} ${p}`).toBeGreaterThan(20);
    }
    const verdicts = many('N07.is-the-game-fair').map((q) => answerOf(q).replace(/favours .+/, (x) => x));
    expect(verdicts.filter((v) => v.includes('no saddle')).length).toBeGreaterThan(25);
    expect(verdicts.filter((v) => v.includes('is fair')).length).toBeGreaterThan(25);
    const campaigns = many('N07.cautious-campaign').map((q) => rows(q).indexOf(answerOf(q)));
    for (const p of [0, 1, 2]) expect(campaigns.filter((x) => x === p).length, `campaign ${p}`).toBeGreaterThan(20);
  });

  it('a wrong row or column of the saddle question is really worse for the side that would move', () => {
    for (const q of many('N07.pair-at-the-saddle-point')) {
      const m = grid(q);
      const [i, j, v] = stable(m)[0]!;
      expect(m[i]!.filter((x) => x === v)).toHaveLength(1);
      expect(turn(m)[j]!.filter((x) => x === v)).toHaveLength(1);
    }
  });
});
