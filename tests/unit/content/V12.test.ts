import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V12.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V12';
import { build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { lk, sizeChecks, waysOut } from './V10.kit';

const num = (s: string | undefined) => (/^−/.test(s ?? '') ? -1 : 1) * Number((s ?? '').replace(/[−,%]/g, ''));
const rows = (q: McqQuestion, t: number) => q.prompt.tables![t]!.rows;
/** A hundred numbered slips, as many for each value as its chance has per cents. */
const slips = (values: readonly number[], chances: readonly number[]) => values.flatMap((v, i) => Array<number>(chances[i]!).fill(v));
const deck = (q: McqQuestion, t: number, value = 0) => slips(rows(q, t).map((r) => num(r[value])), rows(q, t).map((r) => num(r[1])));
const drawnFor = (q: McqQuestion, t: number) => rows(q, t).map((r) => Number(r[1]));
const col = (q: McqQuestion, c = 1, t = 0) => rows(q, t).map((r) => num(r[c]));
const boldNumbers = (q: McqQuestion) => /\*\*([\d, ]+)\*\*/.exec(q.prompt.text)![1]!.split(', ').map(Number);
const factorIn = (q: McqQuestion) => Number(/worth ₹ ([\d.]+) today/.exec(q.conventions.join(' '))![1]);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => total(xs) / xs.length;
/** Spread from the squares of the figures, not from the distances. */
const sd = (xs: readonly number[], less = 0) => Math.sqrt((total(xs.map((x) => x * x)) - xs.length * mean(xs) ** 2) / (xs.length - less));
const two = (x: number) => (Math.round(x * 100 + 1e-7) / 100).toFixed(2);

describe('V12 Monte Carlo simulation of a project: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V12.cash-of-three-drawn-years': (q) => total(boldNumbers(q).map((n) => deck(q, 0)[n]!)),
      'V12.cash-of-a-run-with-three-factors': (q) => {
        const ns = drawnFor(q, 3);
        const [u, p, c] = [0, 1, 2].map((t) => deck(q, t)[ns[t]!]!) as [number, number, number];
        return (u * p - u * c) / 1e5 - lk(q)[0]!;
      },
      'V12.npv-after-tax-of-a-run': (q) => {
        const ns = drawnFor(q, 2);
        const [out, cash] = [deck(q, 0)[ns[0]!]!, deck(q, 1)[ns[1]!]!];
        const [n, t, A] = [cap(q, /life is (\d+) years/), cap(q, /tax is (\d+)%/) / 100, factorIn(q)];
        // Cash after tax without depreciation, and the tax that depreciation saves.
        return cash * (1 - t) * A + ((out * t) / n) * A - out;
      },
      'V12.npv-of-one-run': (q) => { const ns = drawnFor(q, 2); return deck(q, 1)[ns[1]!]! * factorIn(q) - deck(q, 0)[ns[0]!]!; },
      'V12.npv-of-a-run-with-its-own-life': (q) => { const ns = drawnFor(q, 2); return deck(q, 0)[ns[0]!]! * deck(q, 1, 2)[ns[1]!]! - lk(q)[0]!; },
      'V12.npv-of-a-run-year-by-year': (q) => total(rows(q, 1).map((r) => deck(q, 0)[Number(r[1])]! * Number(r[2]))) - lk(q)[0]!,
      'V12.contribution-when-price-follows-demand': (q) => {
        const [a, b] = drawnFor(q, 2) as [number, number];
        const units = deck(q, 0)[a]!;
        const each = q.prompt.tables![1]!.head.slice(1).map((h) => Number(/₹ (\d+)/.exec(h)![1]));
        return (units * slips(each, rows(q, 1).find((r) => num(r[0]) === units)!.slice(1).map(num))[b]!) / 1e5;
      },
      'V12.npv-when-one-year-leads-to-the-next': (q) => {
        const [y1, y2] = rows(q, 2);
        const a = deck(q, 0)[Number(y1![1])]!;
        const later = q.prompt.tables![1]!.head.slice(1).map((h) => Number(/of (\d+) in/.exec(h)![1]));
        const b = slips(later, rows(q, 1).find((r) => num(r[0]) === a)!.slice(1).map(num))[Number(y2![1])]!;
        return a * Number(y1![2]) + b * Number(y2![2]) - lk(q)[0]!;
      },
      'V12.average-npv-of-six-runs': (q) => mean(col(q)),
      'V12.spread-of-five-runs': (q) => sd(col(q), q.prompt.text.includes('one less') ? 1 : 0),
      'V12.average-loss-when-the-project-loses': (q) => -mean(col(q).filter((x) => x < 0)),
      'V12.plan-that-loses-less-often': (q) => {
        const area = (c: number) => Number(rows(q, 1).find((r) => Number(r[0]) * num(rows(q, 0)[1]![c]) === num(rows(q, 0)[0]![c]))![1]);
        const [p, x] = [area(1), area(2)];
        return `Plan ${p < x ? 'P' : 'Q'}: a loss in ${two(100 * Math.min(p, x))}% of all cases`;
      },
      'V12.steadier-plan-on-the-same-numbers': (q) => {
        const [p, x] = [1, 2].map((c) => sd(col(q, c)) / mean(col(q, c))) as [number, number];
        return `Plan ${p < x ? 'P' : 'Q'}, with ${two(Math.min(p, x))}`;
      },
      'V12.five-runs-against-the-long-run': (q) => {
        const npv = (c: number) => c * factorIn(q) - lk(q)[0]!;
        return Math.abs(mean(boldNumbers(q).map((n) => npv(deck(q, 0)[n]!))) - mean(deck(q, 0).map(npv)));
      },
      'V12.average-npv-at-the-rate-that-fits': (q) => {
        const head = q.prompt.text.includes('from the spread of the NPVs') ? 'Risk-free' : 'Cost of capital';
        return mean(col(q).map((c) => c * Number(rows(q, 1).find((r) => r[0]!.startsWith(head))![1]) - lk(q)[0]!));
      },
      'V12.chance-read-from-1000-runs': (q) => {
        const ns = col(q);
        return (100 * (q.prompt.text.includes('destroys') ? ns[0]! + ns[1]! : ns[3]! + ns[4]!)) / total(ns);
      },
      'V12.npv-that-most-runs-reach': (q) => {
        const xs = q.prompt.text.split('\n')[1]!.split(', ').map(num);
        const share = cap(q, /(\d+)% of the runs/);
        const best = Math.max(...xs.filter((x) => (100 * xs.filter((y) => y >= x).length) / xs.length >= share));
        return `${best < 0 ? '−' : ''}₹ ${Math.abs(best)} lakh`;
      },
    },
  });
  intermediateChecks(templates, pack);
  sizeChecks(templates, 14);
  waysOut(templates, 'V12.plan-that-loses-less-often', ['Plan P', 'Plan Q'], 0.4);
  waysOut(templates, 'V12.steadier-plan-on-the-same-numbers', ['Plan P', 'Plan Q'], 0.4);

  /** How often a slip is offered in 200 seeds. */
  const offered = (id: string, mistake: string) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter((q) => q.errors.some((e) => e.mistake === mistake)).length;
  it('neither the average nor the spread alone points to the better plan', () => {
    expect(offered('V12.plan-that-loses-less-often', 'Went by the smaller spread.')).toBeGreaterThan(50);
    expect(offered('V12.plan-that-loses-less-often', 'Went by the higher average.')).toBeGreaterThan(50);
    expect(offered('V12.steadier-plan-on-the-same-numbers', 'Went by the smaller spread in rupees.')).toBeGreaterThan(50);
    expect(offered('V12.steadier-plan-on-the-same-numbers', 'Went by the higher average.')).toBeGreaterThan(50);
  });
  it('the risk-free rate is not always the right one, and the other rate is always offered', () => {
    const [twice, never] = [offered('V12.average-npv-at-the-rate-that-fits', 'Counted the risk twice.'), offered('V12.average-npv-at-the-rate-that-fits', 'Left the risk out.')];
    expect(Math.min(twice, never)).toBeGreaterThan(50);
    expect(twice + never).toBe(200);
  });
  it('a price per unit belongs to a plant that sells goods', () => {
    for (const id of ['V12.cash-of-a-run-with-three-factors', 'V12.contribution-when-price-follows-demand']) {
      for (let seed = 1; seed <= 100; seed++) expect(build<McqQuestion>(templates, id, seed).prompt.text).not.toMatch(/cable car|solar park|biogas|hatchery/);
    }
  });
});
