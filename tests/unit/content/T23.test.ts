import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T23.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T23';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const many = (id: string, count = 200) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));
const rows = (q: Question) => q.prompt.tables![0]!.rows;
/** 'A', 'A and B', 'A, B and C' */
const together = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** Dates by trial: the only start from 0 to 200 at which the point named by the link lies where the link wants it. */
function finishes(tasks: { id: string; days: number; link: string }[]): Map<string, { start: number; end: number }> {
  const at = new Map<string, { start: number; end: number }>();
  for (const t of tasks) {
    if (t.link === 'None') { at.set(t.id, { start: 0, end: t.days }); continue; }
    const [, from, one, two, lag] = /^([A-Z]) ([FS])([FS])(?: \+ (\d+))?$/.exec(t.link)!;
    const p = at.get(from!)!;
    const fit = Array.from({ length: 201 }, (_, s) => ({ start: s, end: s + t.days })).filter((x) => (two === 'S' ? x.start : x.end) - (one === 'S' ? p.start : p.end) === Number(lag ?? 0));
    expect(fit, `${t.id} ${t.link}`).toHaveLength(1);
    at.set(t.id, fit[0]!);
  }
  return at;
}

describe('T23 project planning: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T23.bars-in-a-week': (q) => {
        const k = cap(q, /\*\*week (\d+)\*\*/);
        return together(rows(q).filter((r) => r[k] === 'W').map((r) => r[0]!));
      },
      'T23.furthest-behind': (q) => {
        const k = cap(q, /end of week (\d+)/);
        const gaps = rows(q).map((r) => {
          const due = r.slice(1, k + 1).filter((c) => c !== '–').length;
          return { id: r[0]!, gap: due - r.filter((c) => c === 'D').length };
        }).sort((a, b) => b.gap - a.gap);
        expect(gaps[0]!.gap).toBeGreaterThan(gaps[1]!.gap);
        return `${gaps[0]!.id}, by ${gaps[0]!.gap} weeks`;
      },
      'T23.hours-over-capacity': (q) => rows(q).reduce((s, r) => s + r.slice(2).reduce((a, h) => a + (Number(h) > Number(r[1]) ? Number(h) - Number(r[1]) : 0), 0), 0),
      'T23.start-from-a-link': (q) => {
        const [s, a, b] = [cap(q, /starts after (\d+)/), cap(q, /and takes (\d+)/), cap(q, /” takes (\d+)/)];
        const [, type, lag] = /\*\*([A-Z]{2}) \+ (\d+) days/.exec(q.prompt.text)!;
        return finishes([{ id: 'X', days: s, link: 'None' }, { id: 'P', days: a, link: 'X FS' }, { id: 'Q', days: b, link: `P ${type} + ${lag}` }]).get('Q')!.start;
      },
      'T23.end-of-a-linked-plan': (q) => Math.max(...[...finishes(rows(q).map((r) => ({ id: r[0]!, days: Number(r[1]), link: r[2]! }))).values()].map((x) => x.end)),
      'T23.cost-of-a-task': (q) => rows(q).reduce((s, r) => s + Number(r[1]) * n(r[2]!), 0),
      'T23.cost-on-the-summary-line': (q) => {
        const [, no, name] = /\*\*(\d) ([A-Z][a-z]+)\*\*/.exec(q.prompt.text)!;
        const start = rows(q).findIndex((r) => r[0] === no);
        expect(rows(q)[start]![1]).toBe(name);
        let total = 0;
        for (const r of rows(q).slice(start + 1)) { if (!r[0]!.includes('.')) break; total += Number(r[2]) * n(r[3]!); }
        return total;
      },
      'T23.second-person': (q) => {
        const [work, alone] = [cap(q, /estimated at (\d+)/), cap(q, /After (\d+) days/)];
        const more = /half of each day/.test(q.prompt.text) ? 12 : 16;
        return alone + (work - alone * 8) / more;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('bars are whole: one stretch, with the finished part in front', () => {
    for (const q of many('T23.bars-in-a-week')) for (const r of rows(q)) expect(r.slice(1).join('')).toMatch(/^–*W+–*$/);
    for (const q of many('T23.furthest-behind')) for (const r of rows(q)) expect(r.slice(1).join('')).toMatch(/^–*D*T*–*$/);
  });

  it('a bar chart fits a phone, uses letters only, and has a key for each of them', () => {
    for (const id of ['T23.bars-in-a-week', 'T23.furthest-behind']) for (const q of many(id)) {
      expect(q.prompt.tables![0]!.head.length).toBeLessThanOrEqual(9);
      for (const mark of new Set(rows(q).flatMap((r) => r.slice(1)))) expect(q.conventions!.join(' ')).toMatch(new RegExp(`(^| )${mark}(:| and T mark)`));
      expect(rows(q).map((r) => r[0]).filter((x) => ['D', 'T', 'W'].includes(x!) && id.endsWith('behind'))).toEqual([]);
    }
  });

  it('a plan with links says that the tasks are scheduled automatically', () => {
    for (const q of many('T23.end-of-a-linked-plan', 40)) expect(q.conventions!.join(' ')).toMatch(/scheduled automatically, each as early as/);  });

  it('all three kinds of links come up', () => {
    const seen = many('T23.start-from-a-link').map((q) => /\*\*([A-Z]{2})/.exec(q.prompt.text)![1]!);
    for (const t of ['FS', 'SS', 'FF']) expect(seen.filter((x) => x === t).length).toBeGreaterThan(30);
  });

  it('word banks are wide enough', () => {
    for (const id of ['which-is-a-project', 'which-constraint', 'which-phase', 'which-document', 'which-quality-process', 'which-link', 'manager-decides', 'what-the-chart-tells']) {
      expect(new Set(many(`T23.${id}`, 300).map((q) => `${q.prompt.text}${answerOf(q)}`)).size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
