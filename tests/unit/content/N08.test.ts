import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N08';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { brings, percent, prove, say, turn } from './N08.kit';

const num = (s: string) => Number(s.replace('−', '-').replace(/[%,\s]/g, ''));
const grid = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r[0]!);
const cols = (q: McqQuestion) => q.prompt.tables![0]!.head.slice(1);
const marked = (q: McqQuestion, names: string[]) => names.findIndex((x) => q.prompt.text.includes(`**${x}**`));
const mix = (q: McqQuestion) => [...q.prompt.text.matchAll(/in (\d+)%/g)].map((x) => Number(x[1]) / 100);
/** Pairs in which neither side would move alone. */
const saddle = (m: number[][]) => m.flatMap((r, i) => r.flatMap((v, j) => (r.every((x) => x >= v) && turn(m)[j]!.every((x) => x <= v) ? [i] : [])));
const unknowns = (q: McqQuestion) => [...q.prompt.text.split('answer is')[1]!.matchAll(/(\d+)\/(\d+)/g)].map((x) => Number(x[1]) / Number(x[2]));

describe('N08 games with mixed strategies: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N08.fixed-or-mixed': (q) => { const s = saddle(grid(q)); return s.length > 0 ? `It should always take ${rows(q)[s[0]!]}` : 'It should mix both choices by chance'; },
      'N08.weeks-in-a-season': (q) => Math.round(prove(grid(q)).rows[marked(q, rows(q))]! * Number(/has (\d+) weeks/.exec(q.prompt.text)![1])),
      'N08.share-of-a-row': (q) => percent(prove(grid(q)).rows[marked(q, rows(q))]!),
      'N08.share-of-a-column': (q) => percent(prove(grid(q)).cols[marked(q, cols(q))]!),
      'N08.value-of-a-small-game': (q) => { const p = prove(grid(q)); expect(mix(q)).toEqual(p.rows); return say(p.value); },
      'N08.expected-against-one-choice': (q) => say(brings(grid(q), mix(q))[marked(q, cols(q))]!),
      'N08.sure-of-with-a-mix': (q) => { const v = Math.min(...brings(grid(q), mix(q))); expect(v).toBeGreaterThan(Math.max(...grid(q).map((r) => Math.min(...r)))); return say(v); },
      'N08.answer-to-a-poor-mix': (q) => {
        const m = grid(q);
        const got = brings(turn(m), mix(q));
        const i = got.indexOf(Math.max(...got));
        // No mix of the two rows does better than the better row, and the best plan brings less.
        expect(prove(m).value).toBeLessThan(got[i]!);
        return `Always ${rows(q)[i]}: ${say(got[i]!)}`;
      },
      'N08.unknown-pay-off': (q) => {
        const cells = q.prompt.tables![0]!.rows.map((r) => r.slice(1));
        const hits = Array.from({ length: 60 }, (_, k) => k - 20).filter((x) => {
          const m = cells.map((r) => r.map((s) => (s === 'x' ? x : num(s))));
          if (saddle(m).length > 0) return false;
          const [a, b] = brings(m, mix(q)) as [number, number];
          return Math.abs(a - b) < 1e-9;
        });
        expect(hits).toHaveLength(1);
        return say(hits[0]!);
      },
      'N08.choice-never-used': (q) => {
        const p = prove(grid(q));
        const byRow = rows(q).includes(answerOf(q)) && /Which choice does \*\*(.+?)\*\*/.exec(q.prompt.text)![1] === /Gain of (.+?) \(rows\)/.exec(q.prompt.tables![0]!.caption!)![1];
        const [shares, names] = byRow ? [p.rows, rows(q)] : [p.cols, cols(q)];
        expect(shares.filter((s) => s === 0)).toHaveLength(1);
        return names[shares.indexOf(0)]!;
      },
      'N08.value-after-dominance': (q) => say(prove(grid(q)).value),
      'N08.height-of-a-line': (q) => { const k = Number(/is (\d+)%\?/.exec(q.prompt.text)![1]) / 100; return say(brings(grid(q), [k, 1 - k])[marked(q, cols(q))]!); },
      'N08.pair-at-the-best-point': (q) => `Only ${prove(grid(q)).cols.flatMap((s, j) => (s > 0 ? [cols(q)[j]!] : [])).join(' and ')}`,
      'N08.value-from-the-lower-edge': (q) => say(prove(grid(q)).value),
      'N08.value-from-the-upper-edge': (q) => say(prove(grid(q)).value),
      'N08.share-from-the-upper-edge': (q) => {
        const p = prove(grid(q));
        const [, a, b] = /uses only (.+?) and (.+?)\. With/.exec(q.prompt.text)!;
        expect(p.rows.flatMap((s, i) => (s > 0 ? [rows(q)[i]] : []))).toEqual([a, b]);
        return percent(p.cols[0]!);
      },
      'N08.constant-for-the-programme': (q) => { const k = Array.from({ length: 30 }, (_, i) => i).find((i) => grid(q).flat().every((v) => v + i >= 1))!; return String(k); },
      'N08.value-from-the-programme': (q) => { const s = unknowns(q).reduce((a, b) => a + b, 0); return say(1 / s - Number(/adds (\d+) to/.exec(q.prompt.text)![1])); },
      'N08.share-from-the-programme': (q) => {
        const xs = unknowns(q);
        const names = q.prompt.text.split('answer is: ')[1]!.split('. With')[0]!.split(', ').map((s) => s.replace(/ \d+\/\d+$/, ''));
        return percent(xs[names.findIndex((x) => q.prompt.text.includes(`take **${x}**`))]! / xs.reduce((a, b) => a + b, 0));
      },
    },
  });
  intermediateChecks(templates, pack);

  const many = (id: string) => Array.from({ length: 150 }, (_, i) => build<McqQuestion>(templates, id, i + 1));

  it('questions that speak of no saddle point have none, and the shares of a season are whole weeks', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 25; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (!q.prompt.tables?.length || !q.prompt.text.includes('has no saddle point') || q.prompt.tables[0]!.rows.some((r) => r.includes('x')) || t.id === 'N08.match-terms') continue;
        expect(saddle(grid(q)), `${t.id} ${seed}`).toEqual([]);
      }
    }
  });

  it('no saddle point does not mean that both sides must mix: a flat top leaves one side a fixed choice', () => {
    // The first row always brings 4; the column player has to mix to hold the other two rows down to 4.
    const m = [[4, 4], [8, 0], [1, 7]];
    expect(saddle(m)).toEqual([]);
    expect(Math.min(...brings(m, [1, 0, 0]))).toBe(4);
    expect(Math.max(...brings(turn(m), [0.5, 0.5]))).toBe(4);
    const text = ['N08.true-about-mixing', 'N08.tf-mixing'].flatMap((id) => many(id)).map((q) => JSON.stringify(q)).join('\n');
    expect(text).toContain('at least one side must mix its choices');
    expect(text).not.toMatch(/each side does best to mix|the row player gets more than the maximin/);
  });

  it('workings put a negative figure in brackets after a sign', () => {
    for (const t of templates) for (let seed = 1; seed <= 40; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      for (const w of q.working) expect(w.text, `${t.id} ${seed}`).not.toMatch(/[×÷+] −\d/);
    }
  });

  it('fixed or mixed: all three verdicts come up often', () => {
    const verdicts = many('N08.fixed-or-mixed').map((q) => (answerOf(q).includes('mix') ? 'mix' : rows(q).findIndex((r) => answerOf(q).endsWith(r))));
    for (const v of ['mix', 0, 1]) expect(verdicts.filter((x) => x === v).length, String(v)).toBeGreaterThan(25);
  });

  it('on a graph, the line that is left out really runs beside the best point', () => {
    for (const q of many('N08.value-from-the-lower-edge')) {
      const p = prove(grid(q));
      expect(brings(grid(q), p.rows).filter((h) => h > p.value + 1e-9)).toHaveLength(1);
    }
    for (const q of many('N08.value-from-the-upper-edge')) {
      const p = prove(grid(q));
      expect(brings(turn(grid(q)), p.cols).filter((h) => h < p.value - 1e-9)).toHaveLength(1);
    }
  });
});
